package com.aileads.assistant.leads;

import com.aileads.assistant.common.ApiResponse;
import com.aileads.assistant.common.Exceptions;
import com.aileads.assistant.crm.LeadActivity;
import com.aileads.assistant.crm.LeadActivityRepository;
import com.aileads.assistant.enrichment.EnrichmentService;
import com.aileads.assistant.qualification.QualificationService;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.io.StringWriter;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/leads")
public class LeadController {

    private final LeadRepository leadRepository;
    private final LeadActivityRepository activityRepository;
    private final EnrichmentService enrichmentService;
    private final QualificationService qualificationService;

    public LeadController(
            LeadRepository leadRepository,
            LeadActivityRepository activityRepository,
            EnrichmentService enrichmentService,
            QualificationService qualificationService
    ) {
        this.leadRepository = leadRepository;
        this.activityRepository = activityRepository;
        this.enrichmentService = enrichmentService;
        this.qualificationService = qualificationService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<Lead>>> searchLeads(
            @RequestParam(required = false) LeadStatus status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String source,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "updatedAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction
    ) {
        Sort sort = direction.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Lead> leads = leadRepository.searchLeads(status, priority, source, search, pageable);
        return ResponseEntity.ok(ApiResponse.ok(leads));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Lead>> getLead(@PathVariable Long id) {
        Lead lead = leadRepository.findById(id)
                .orElseThrow(() -> new Exceptions.ResourceNotFoundException("Lead not found: " + id));
        return ResponseEntity.ok(ApiResponse.ok(lead));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<Lead>> createLead(@RequestBody Lead req) {
        if (req.getBusinessName() == null || req.getBusinessName().isBlank()) {
            throw new Exceptions.PolicyViolationException("Business name is required");
        }

        Lead lead = new Lead(
                req.getBusinessName(),
                req.getWebsite(),
                req.getIndustry(),
                req.getPrimaryEmail(),
                req.getSource() != null ? req.getSource() : "MANUAL"
        );
        lead.setCountry(req.getCountry() != null ? req.getCountry() : "India");
        lead.setCity(req.getCity());
        lead.setBusinessDescription(req.getBusinessDescription());
        lead.setPrimaryPhone(req.getPrimaryPhone());
        lead.setContactPageUrl(req.getContactPageUrl());
        lead.setSuggestedService(req.getSuggestedService() != null ? req.getSuggestedService() : "Full-stack web development");
        lead.setTags(req.getTags());
        lead.setNotes(req.getNotes());

        lead = leadRepository.save(lead);

        if (req.getPrimaryEmail() != null && !req.getPrimaryEmail().isBlank()) {
            LeadContact contact = new LeadContact(lead, req.getBusinessName() + " Contact", req.getPrimaryEmail(), req.getPrimaryPhone(), "Manual Entry", true);
            lead.getContacts().add(contact);
        }

        LeadActivity activity = new LeadActivity(lead, "DISCOVERED", "Manually created in CRM");
        activityRepository.save(activity);

        return ResponseEntity.ok(ApiResponse.ok("Lead created successfully", lead));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Lead>> updateLead(@PathVariable Long id, @RequestBody Lead req) {
        Lead lead = leadRepository.findById(id)
                .orElseThrow(() -> new Exceptions.ResourceNotFoundException("Lead not found: " + id));

        lead.setBusinessName(req.getBusinessName());
        lead.setWebsite(req.getWebsite());
        lead.setIndustry(req.getIndustry());
        lead.setCity(req.getCity());
        lead.setCountry(req.getCountry());
        lead.setBusinessDescription(req.getBusinessDescription());
        lead.setPrimaryEmail(req.getPrimaryEmail());
        lead.setPrimaryPhone(req.getPrimaryPhone());
        lead.setContactPageUrl(req.getContactPageUrl());
        lead.setSuggestedService(req.getSuggestedService());
        lead.setOutreachAngle(req.getOutreachAngle());
        lead.setTags(req.getTags());
        lead.setNotes(req.getNotes());
        lead.setEstimatedPipelineValue(req.getEstimatedPipelineValue() != null ? req.getEstimatedPipelineValue() : BigDecimal.ZERO);
        lead.setUpdatedAt(Instant.now());

        lead = leadRepository.save(lead);
        return ResponseEntity.ok(ApiResponse.ok("Lead updated successfully", lead));
    }

    @PatchMapping("/{id}/status")
    @Transactional
    public ResponseEntity<ApiResponse<Lead>> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        Lead lead = leadRepository.findById(id)
                .orElseThrow(() -> new Exceptions.ResourceNotFoundException("Lead not found: " + id));

        String statusStr = payload.get("status");
        if (statusStr == null) {
            throw new Exceptions.PolicyViolationException("Status parameter is required");
        }

        LeadStatus oldStatus = lead.getLeadStatus();
        LeadStatus newStatus = LeadStatus.valueOf(statusStr.toUpperCase());
        lead.setLeadStatus(newStatus);
        lead.setUpdatedAt(Instant.now());
        lead = leadRepository.save(lead);

        LeadActivity activity = new LeadActivity(lead, "STATUS_CHANGED", "Pipeline status changed from " + oldStatus + " to " + newStatus);
        activityRepository.save(activity);

        return ResponseEntity.ok(ApiResponse.ok("Status updated to " + newStatus, lead));
    }

    @PostMapping("/{id}/enrich")
    public ResponseEntity<ApiResponse<Lead>> enrichLead(@PathVariable Long id) {
        Lead enriched = enrichmentService.enrichLead(id);
        return ResponseEntity.ok(ApiResponse.ok("Website enriched and qualified successfully", enriched));
    }

    @PostMapping("/{id}/qualify")
    public ResponseEntity<ApiResponse<Lead>> qualifyLead(@PathVariable Long id) {
        Lead qualified = qualificationService.qualifyLead(id);
        return ResponseEntity.ok(ApiResponse.ok("Lead qualified successfully", qualified));
    }

    @PostMapping("/{id}/override-score")
    public ResponseEntity<ApiResponse<Lead>> overrideScore(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        int newScore = ((Number) body.get("score")).intValue();
        String priority = (String) body.getOrDefault("priority", "HIGH");
        String rationale = (String) body.getOrDefault("rationale", "User manual override");

        Lead overridden = qualificationService.overrideScore(id, newScore, priority, rationale);
        return ResponseEntity.ok(ApiResponse.ok("Score overridden successfully", overridden));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> deleteLead(@PathVariable Long id) {
        Lead lead = leadRepository.findById(id)
                .orElseThrow(() -> new Exceptions.ResourceNotFoundException("Lead not found: " + id));
        leadRepository.delete(lead);
        return ResponseEntity.ok(ApiResponse.ok("Lead deleted successfully", null));
    }

    @GetMapping("/export/csv")
    public ResponseEntity<byte[]> exportLeadsCsv() throws Exception {
        List<Lead> leads = leadRepository.findAll();
        StringWriter sw = new StringWriter();
        CSVFormat format = CSVFormat.DEFAULT.builder()
                .setHeader("ID", "Business Name", "Website", "Industry", "Status", "Priority", "Score", "Email", "Phone", "Suggested Service", "Pipeline Value")
                .build();

        try (CSVPrinter printer = new CSVPrinter(sw, format)) {
            for (Lead l : leads) {
                printer.printRecord(
                        l.getId(),
                        l.getBusinessName(),
                        l.getWebsite(),
                        l.getIndustry(),
                        l.getLeadStatus().name(),
                        l.getQualificationPriority(),
                        l.getQualificationScore(),
                        l.getPrimaryEmail(),
                        l.getPrimaryPhone(),
                        l.getSuggestedService(),
                        l.getEstimatedPipelineValue()
                );
            }
        }

        byte[] csvBytes = sw.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"leads-export.csv\"")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csvBytes);
    }
}

