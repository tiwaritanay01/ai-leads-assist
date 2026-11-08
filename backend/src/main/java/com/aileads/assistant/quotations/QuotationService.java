package com.aileads.assistant.quotations;

import com.aileads.assistant.business.ServiceOffering;
import com.aileads.assistant.business.ServiceOfferingRepository;
import com.aileads.assistant.business.ServicePricing;
import com.aileads.assistant.common.Exceptions;
import com.aileads.assistant.crm.LeadActivity;
import com.aileads.assistant.crm.LeadActivityRepository;
import com.aileads.assistant.enrichment.AiServiceClient;
import com.aileads.assistant.leads.Lead;
import com.aileads.assistant.leads.LeadRepository;
import com.aileads.assistant.leads.LeadStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Year;
import java.util.*;

@Service
public class QuotationService {

    private final QuotationRepository quotationRepository;
    private final LeadRepository leadRepository;
    private final LeadActivityRepository activityRepository;
    private final ServiceOfferingRepository serviceOfferingRepository;
    private final AiServiceClient aiClient;
    private final PdfGenerationService pdfGenerationService;

    public QuotationService(
            QuotationRepository quotationRepository,
            LeadRepository leadRepository,
            LeadActivityRepository activityRepository,
            ServiceOfferingRepository serviceOfferingRepository,
            AiServiceClient aiClient,
            PdfGenerationService pdfGenerationService
    ) {
        this.quotationRepository = quotationRepository;
        this.leadRepository = leadRepository;
        this.activityRepository = activityRepository;
        this.serviceOfferingRepository = serviceOfferingRepository;
        this.aiClient = aiClient;
        this.pdfGenerationService = pdfGenerationService;
    }

    @Transactional
    public Quotation createFromBrief(Long leadId, String clientName, String projectBrief, String serviceType) {
        Lead lead = null;
        if (leadId != null) {
            lead = leadRepository.findById(leadId).orElse(null);
        }

        Map<String, Object> payload = Map.of(
                "client_name", clientName,
                "project_brief", projectBrief,
                "service_type", serviceType != null ? serviceType : "Full-stack web development"
        );

        Map<String, Object> aiResult = aiClient.extractQuotationScope(payload);

        // Fetch configured rate card hourly rate
        BigDecimal hourlyRate = BigDecimal.valueOf(75.0);
        Optional<ServiceOffering> serviceOpt = serviceOfferingRepository.findByName(serviceType);
        if (serviceOpt.isPresent() && serviceOpt.get().getPricing() != null) {
            hourlyRate = serviceOpt.get().getPricing().getHourlyRevisionRate();
        }

        Quotation quotation = new Quotation();
        quotation.setQuotationNumber("QT-" + Year.now().getValue() + "-" + String.format("%04d", quotationRepository.count() + 1));
        quotation.setLead(lead);
        quotation.setClientName(clientName);
        quotation.setClientCompany(lead != null ? lead.getBusinessName() : clientName);
        quotation.setClientEmail(lead != null ? lead.getPrimaryEmail() : null);
        quotation.setProjectTitle((String) aiResult.getOrDefault("project_title", "Custom Digital Solution"));
        quotation.setExecutiveSummary((String) aiResult.getOrDefault("executive_summary", "Turnkey software development."));

        List<String> funcReqs = (List<String>) aiResult.getOrDefault("functional_requirements", List.of());
        quotation.setFunctionalRequirements(String.join("\n• ", funcReqs));

        List<String> nonFuncReqs = (List<String>) aiResult.getOrDefault("non_functional_requirements", List.of());
        quotation.setNonFunctionalRequirements(String.join("\n• ", nonFuncReqs));

        int totalHours = ((Number) aiResult.getOrDefault("total_estimated_hours", 100)).intValue();
        int weeks = ((Number) aiResult.getOrDefault("estimated_duration_weeks", 4)).intValue();
        quotation.setTotalEstimatedHours(totalHours);
        quotation.setEstimatedWeeks(weeks);

        quotation.setStatus(QuotationStatus.DRAFT);
        quotation = quotationRepository.save(quotation);

        // Process module line items
        BigDecimal totalAmount = BigDecimal.ZERO;
        List<Map<String, Object>> modules = (List<Map<String, Object>>) aiResult.getOrDefault("modules", List.of());

        for (Map<String, Object> mod : modules) {
            String modName = (String) mod.get("module_name");
            String modDesc = (String) mod.get("description");
            int hours = ((Number) mod.getOrDefault("estimated_hours", 30)).intValue();
            String comp = (String) mod.getOrDefault("complexity", "MEDIUM");

            QuotationItem item = new QuotationItem(quotation, modName, modDesc, hours, hourlyRate, comp);
            quotation.getItems().add(item);
            totalAmount = totalAmount.add(item.getLineTotal());
        }

        quotation.setTotalAmount(totalAmount);
        quotation = quotationRepository.save(quotation);

        if (lead != null) {
            lead.setEstimatedPipelineValue(totalAmount);
            lead.setLeadStatus(LeadStatus.QUOTATION_SENT);
            leadRepository.save(lead);

            LeadActivity activity = new LeadActivity(
                    lead,
                    "QUOTATION_GENERATED",
                    "Generated proposal " + quotation.getQuotationNumber() + " with total amount $" + totalAmount + " (" + totalHours + " hours)"
            );
            activityRepository.save(activity);
        }

        return quotation;
    }

    @Transactional
    public Quotation updateStatus(Long id, QuotationStatus newStatus) {
        Quotation quotation = quotationRepository.findById(id)
                .orElseThrow(() -> new Exceptions.ResourceNotFoundException("Quotation not found: " + id));

        quotation.setStatus(newStatus);
        quotation = quotationRepository.save(quotation);

        if (quotation.getLead() != null) {
            if (newStatus == QuotationStatus.ACCEPTED) {
                quotation.getLead().setLeadStatus(LeadStatus.WON);
            } else if (newStatus == QuotationStatus.REJECTED) {
                quotation.getLead().setLeadStatus(LeadStatus.LOST);
            }
            leadRepository.save(quotation.getLead());
        }

        return quotation;
    }

    public byte[] getPdf(Long id) throws Exception {
        Quotation quotation = quotationRepository.findById(id)
                .orElseThrow(() -> new Exceptions.ResourceNotFoundException("Quotation not found: " + id));
        return pdfGenerationService.generateQuotationPdf(quotation);
    }

    public List<Quotation> getAllQuotations() {
        return quotationRepository.findAllByOrderByCreatedAtDesc();
    }

    public Quotation getById(Long id) {
        return quotationRepository.findById(id)
                .orElseThrow(() -> new Exceptions.ResourceNotFoundException("Quotation not found: " + id));
    }
}
