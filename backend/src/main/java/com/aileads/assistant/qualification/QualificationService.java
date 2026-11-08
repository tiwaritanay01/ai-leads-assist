package com.aileads.assistant.qualification;

import com.aileads.assistant.common.Exceptions;
import com.aileads.assistant.crm.LeadActivity;
import com.aileads.assistant.crm.LeadActivityRepository;
import com.aileads.assistant.enrichment.AiServiceClient;
import com.aileads.assistant.leads.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class QualificationService {

    private final LeadRepository leadRepository;
    private final LeadActivityRepository activityRepository;
    private final AiServiceClient aiClient;

    public QualificationService(
            LeadRepository leadRepository,
            LeadActivityRepository activityRepository,
            AiServiceClient aiClient
    ) {
        this.leadRepository = leadRepository;
        this.activityRepository = activityRepository;
        this.aiClient = aiClient;
    }

    @Transactional
    public Lead qualifyLead(Long leadId) {
        Lead lead = leadRepository.findById(leadId)
                .orElseThrow(() -> new Exceptions.ResourceNotFoundException("Lead not found: " + leadId));

        Map<String, Object> payload = new HashMap<>();
        payload.put("business_name", lead.getBusinessName());
        payload.put("website", lead.getWebsite());
        payload.put("industry", lead.getIndustry());
        payload.put("description", lead.getBusinessDescription());
        payload.put("target_service", lead.getSuggestedService());

        List<Map<String, String>> obsList = new ArrayList<>();
        for (LeadEvidence ev : lead.getEvidence()) {
            obsList.add(Map.of(
                    "category", ev.getCategory(),
                    "title", ev.getTitle(),
                    "observation", ev.getObservation(),
                    "evidence_url", ev.getEvidenceUrl() != null ? ev.getEvidenceUrl() : "",
                    "confidence", ev.getConfidence()
            ));
        }
        payload.put("observations", obsList);

        List<String> emails = lead.getContacts().stream().map(LeadContact::getEmail).filter(Objects::nonNull).toList();
        List<String> phones = lead.getContacts().stream().map(LeadContact::getPhone).filter(Objects::nonNull).toList();
        payload.put("contact_emails", emails);
        payload.put("contact_phones", phones);

        Map<String, Object> aiResult = aiClient.qualifyLead(payload);

        int totalScore = ((Number) aiResult.getOrDefault("total_score", 60)).intValue();
        String priority = (String) aiResult.getOrDefault("priority", "MEDIUM");
        String service = (String) aiResult.getOrDefault("suggested_service", "Full-stack web development");
        String outreachAngle = (String) aiResult.getOrDefault("outreach_angle", "Modernization of client intake workflow");

        lead.setQualificationScore(totalScore);
        lead.setQualificationPriority(priority);
        lead.setSuggestedService(service);
        lead.setOutreachAngle(outreachAngle);

        if (!lead.isScoreOverridden()) {
            lead.setOriginalAiScore(totalScore);
        }

        if (lead.getLeadStatus() == LeadStatus.NEW) {
            lead.setLeadStatus(LeadStatus.QUALIFIED);
        }

        // Process score breakdown
        lead.getScoreBreakdown().clear();
        List<Map<String, Object>> criteria = (List<Map<String, Object>>) aiResult.getOrDefault("criteria_breakdown", List.of());
        for (Map<String, Object> crit : criteria) {
            LeadScoreBreakdown sb = new LeadScoreBreakdown(
                    lead,
                    (String) crit.get("criterion"),
                    ((Number) crit.get("weight")).intValue(),
                    ((Number) crit.get("score")).intValue(),
                    ((Number) crit.get("weighted_score")).doubleValue(),
                    (String) crit.get("rationale")
            );
            lead.getScoreBreakdown().add(sb);
        }

        lead = leadRepository.save(lead);

        LeadActivity activity = new LeadActivity(
                lead,
                "QUALIFIED",
                "Qualified with score " + totalScore + "/100 (" + priority + " priority). " + aiResult.get("summary")
        );
        activityRepository.save(activity);

        return lead;
    }

    @Transactional
    public Lead overrideScore(Long leadId, int newScore, String priority, String rationale) {
        Lead lead = leadRepository.findById(leadId)
                .orElseThrow(() -> new Exceptions.ResourceNotFoundException("Lead not found: " + leadId));

        if (!lead.isScoreOverridden()) {
            lead.setOriginalAiScore(lead.getQualificationScore());
        }
        lead.setScoreOverridden(true);
        lead.setQualificationScore(newScore);
        lead.setQualificationPriority(priority);

        lead = leadRepository.save(lead);

        LeadActivity activity = new LeadActivity(
                lead,
                "OVERRIDDEN",
                "Human override: score changed from " + lead.getOriginalAiScore() + " to " + newScore + " (" + priority + "). Reason: " + rationale
        );
        activityRepository.save(activity);

        return lead;
    }
}

