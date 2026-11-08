package com.aileads.assistant.enrichment;

import com.aileads.assistant.common.Exceptions;
import com.aileads.assistant.crm.LeadActivity;
import com.aileads.assistant.crm.LeadActivityRepository;
import com.aileads.assistant.leads.*;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Service
public class EnrichmentService {

    private final LeadRepository leadRepository;
    private final LeadActivityRepository activityRepository;
    private final AiServiceClient aiClient;
    private final com.aileads.assistant.qualification.QualificationService qualificationService;

    public EnrichmentService(
            LeadRepository leadRepository,
            LeadActivityRepository activityRepository,
            AiServiceClient aiClient,
            @Lazy com.aileads.assistant.qualification.QualificationService qualificationService
    ) {
        this.leadRepository = leadRepository;
        this.activityRepository = activityRepository;
        this.aiClient = aiClient;
        this.qualificationService = qualificationService;
    }

    @Transactional
    public Lead enrichLead(Long leadId) {
        Lead lead = leadRepository.findById(leadId)
                .orElseThrow(() -> new Exceptions.ResourceNotFoundException("Lead not found with id: " + leadId));

        String url = lead.getWebsite();
        if (url == null || url.isBlank()) {
            throw new Exceptions.PolicyViolationException("Cannot enrich lead without a website URL.");
        }

        Map<String, Object> result = aiClient.enrichWebsite(url, lead.getBusinessName());

        // Update description if present
        String desc = (String) result.get("description");
        if (desc != null && !desc.isBlank() && (lead.getBusinessDescription() == null || lead.getBusinessDescription().isBlank())) {
            lead.setBusinessDescription(desc);
        }

        // Process observations
        List<Map<String, Object>> observations = (List<Map<String, Object>>) result.getOrDefault("observations", List.of());
        lead.getEvidence().clear();

        for (Map<String, Object> obs : observations) {
            LeadEvidence ev = new LeadEvidence(
                    lead,
                    (String) obs.getOrDefault("category", "GENERAL"),
                    (String) obs.getOrDefault("title", "Observation"),
                    (String) obs.getOrDefault("observation", ""),
                    (String) obs.getOrDefault("evidence_url", url),
                    (String) obs.getOrDefault("confidence", "HIGH"),
                    (String) obs.get("suggested_service")
            );
            lead.getEvidence().add(ev);
        }

        // Add contacts discovered
        List<String> emails = (List<String>) result.getOrDefault("contact_emails", List.of());
        List<String> phones = (List<String>) result.getOrDefault("contact_phones", List.of());

        for (String email : emails) {
            boolean exists = lead.getContacts().stream().anyMatch(c -> email.equalsIgnoreCase(c.getEmail()));
            if (!exists) {
                LeadContact contact = new LeadContact(lead, lead.getBusinessName() + " Contact", email, phones.isEmpty() ? null : phones.get(0), "Website Enrichment", false);
                lead.getContacts().add(contact);
            }
        }

        if (lead.getPrimaryEmail() == null && !emails.isEmpty()) {
            lead.setPrimaryEmail(emails.get(0));
        }

        lead.setLastEnrichmentTimestamp(Instant.now());
        lead = leadRepository.save(lead);

        LeadActivity activity = new LeadActivity(
                lead,
                "ENRICHED",
                "Extracted " + observations.size() + " technical observation(s) and " + emails.size() + " contact email(s) from " + url
        );
        activityRepository.save(activity);

        // Auto-qualify enriched lead
        return qualificationService.qualifyLead(lead.getId());
    }
}

