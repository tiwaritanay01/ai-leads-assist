package com.aileads.assistant.discovery;

import com.aileads.assistant.crm.LeadActivity;
import com.aileads.assistant.crm.LeadActivityRepository;
import com.aileads.assistant.leads.Lead;
import com.aileads.assistant.leads.LeadContact;
import com.aileads.assistant.leads.LeadRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class DiscoveryService {

    private final DiscoveryCampaignRepository campaignRepo;
    private final LeadRepository leadRepo;
    private final LeadActivityRepository activityRepo;
    private final List<SourceAdapter> sourceAdapters;

    public DiscoveryService(
            DiscoveryCampaignRepository campaignRepo,
            LeadRepository leadRepo,
            LeadActivityRepository activityRepo,
            List<SourceAdapter> sourceAdapters
    ) {
        this.campaignRepo = campaignRepo;
        this.leadRepo = leadRepo;
        this.activityRepo = activityRepo;
        this.sourceAdapters = sourceAdapters;
    }

    @Transactional
    public DiscoveryCampaign executeCampaign(DiscoveryCampaign campaign) {
        campaign.setStatus(DiscoveryCampaign.CampaignStatus.RUNNING);
        campaign = campaignRepo.save(campaign);

        SourceAdapter adapter = sourceAdapters.stream()
                .filter(a -> a.getSourceType().equalsIgnoreCase("SEARCH_API"))
                .findFirst()
                .orElse(sourceAdapters.get(0));

        List<DiscoveredLeadDto> discovered = adapter.discover(campaign);
        List<Lead> savedLeads = new ArrayList<>();

        for (DiscoveredLeadDto dto : discovered) {
            // Deduplicate
            if (dto.getWebsite() != null && leadRepo.existsByWebsite(dto.getWebsite())) {
                continue;
            }
            if (dto.getPublicEmail() != null && leadRepo.existsByPrimaryEmail(dto.getPublicEmail())) {
                continue;
            }

            Lead lead = new Lead(
                    dto.getBusinessName(),
                    dto.getWebsite(),
                    dto.getIndustry(),
                    dto.getPublicEmail(),
                    adapter.getSourceType()
            );
            lead.setCountry(dto.getCountry());
            lead.setCity(dto.getCity());
            lead.setBusinessDescription(dto.getBusinessDescription());
            lead.setPrimaryPhone(dto.getPublicPhone());
            lead.setContactPageUrl(dto.getContactPageUrl());
            lead.setSuggestedService(campaign.getServiceOffered());

            lead = leadRepo.save(lead);

            // Add contact record
            if (dto.getPublicEmail() != null) {
                LeadContact contact = new LeadContact(
                        lead,
                        dto.getBusinessName() + " Contact",
                        dto.getPublicEmail(),
                        dto.getPublicPhone(),
                        adapter.getSourceType() + " Discovery",
                        true
                );
                lead.getContacts().add(contact);
            }

            // Add activity record
            LeadActivity activity = new LeadActivity(
                    lead,
                    "DISCOVERED",
                    "Discovered via campaign '" + campaign.getName() + "' (" + adapter.getSourceType() + ")"
            );
            activityRepo.save(activity);

            savedLeads.add(lead);
        }

        campaign.setLeadsFound(savedLeads.size());
        campaign.setStatus(DiscoveryCampaign.CampaignStatus.COMPLETED);
        campaign.setExecutionLog("Successfully discovered " + savedLeads.size() + " unique prospects across " + campaign.getGeographicTarget());
        return campaignRepo.save(campaign);
    }

    public List<DiscoveryCampaign> getAllCampaigns() {
        return campaignRepo.findAll();
    }
}

