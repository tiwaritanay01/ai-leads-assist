package com.aileads.assistant.inbox;

import com.aileads.assistant.common.Exceptions;
import com.aileads.assistant.crm.LeadActivity;
import com.aileads.assistant.crm.LeadActivityRepository;
import com.aileads.assistant.enrichment.AiServiceClient;
import com.aileads.assistant.followups.FollowUpJob;
import com.aileads.assistant.followups.FollowUpRepository;
import com.aileads.assistant.leads.Lead;
import com.aileads.assistant.leads.LeadRepository;
import com.aileads.assistant.leads.LeadStatus;
import com.aileads.assistant.outreach.OutreachService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Service
public class InboxService {

    private final InboxRepository inboxRepository;
    private final LeadRepository leadRepository;
    private final FollowUpRepository followUpRepository;
    private final LeadActivityRepository activityRepository;
    private final OutreachService outreachService;
    private final AiServiceClient aiClient;

    public InboxService(
            InboxRepository inboxRepository,
            LeadRepository leadRepository,
            FollowUpRepository followUpRepository,
            LeadActivityRepository activityRepository,
            OutreachService outreachService,
            AiServiceClient aiClient
    ) {
        this.inboxRepository = inboxRepository;
        this.leadRepository = leadRepository;
        this.followUpRepository = followUpRepository;
        this.activityRepository = activityRepository;
        this.outreachService = outreachService;
        this.aiClient = aiClient;
    }

    @Transactional
    public InboxThread processIncomingReply(String threadId, String senderEmail, String subject, String body) {
        Lead lead = leadRepository.findByPrimaryEmail(senderEmail)
                .orElse(null);

        Map<String, Object> payload = Map.of(
                "email_subject", subject,
                "email_body", body,
                "lead_name", lead != null ? lead.getBusinessName() : "Prospect"
        );

        Map<String, Object> classification = aiClient.classifyInboxReply(payload);
        String category = (String) classification.getOrDefault("category", "UNCLEAR");
        double confidence = ((Number) classification.getOrDefault("confidence", 0.8)).doubleValue();
        String reasoning = (String) classification.getOrDefault("reasoning", "Processed intent");
        String draftReply = (String) classification.getOrDefault("suggested_reply_draft", "");
        boolean pauseFollowups = (Boolean) classification.getOrDefault("requires_pause_followup", true);

        InboxThread thread = inboxRepository.findByThreadId(threadId)
                .orElseGet(() -> new InboxThread(lead, threadId, subject, senderEmail, body.length() > 150 ? body.substring(0, 150) + "..." : body));

        thread.setAiCategory(category);
        thread.setConfidence(confidence);
        thread.setAiReasoning(reasoning);
        thread.setSuggestedReplyDraft(draftReply);
        thread.setLastMessageTimestamp(Instant.now());
        thread = inboxRepository.save(thread);

        if (lead != null) {
            // Update followups
            if (pauseFollowups) {
                List<FollowUpJob> activeJobs = followUpRepository.findByLeadAndStatus(lead, FollowUpJob.FollowUpStatus.SCHEDULED);
                for (FollowUpJob job : activeJobs) {
                    job.setStatus(FollowUpJob.FollowUpStatus.PAUSED_REPLY);
                    followUpRepository.save(job);
                }
            }

            // Handle Unsubscribe
            if ("UNSUBSCRIBE".equalsIgnoreCase(category)) {
                outreachService.suppressRecipient(senderEmail, "Unsubscribe request in email");
                lead.setLeadStatus(LeadStatus.UNQUALIFIED);
            } else if ("INTERESTED".equalsIgnoreCase(category)) {
                lead.setLeadStatus(LeadStatus.INTERESTED);
            } else if ("NOT_INTERESTED".equalsIgnoreCase(category)) {
                lead.setLeadStatus(LeadStatus.LOST);
            } else {
                lead.setLeadStatus(LeadStatus.RESPONDED);
            }
            lead.setUpdatedAt(Instant.now());
            leadRepository.save(lead);

            LeadActivity activity = new LeadActivity(
                    lead,
                    "REPLY_RECEIVED",
                    "Received reply classified as " + category + " (Confidence: " + (int)(confidence * 100) + "%). " + reasoning
            );
            activityRepository.save(activity);
        }

        return thread;
    }

    public List<InboxThread> getAllThreads() {
        return inboxRepository.findAllByOrderByLastMessageTimestampDesc();
    }

    @Transactional
    public InboxThread markAsRead(Long id) {
        InboxThread thread = inboxRepository.findById(id)
                .orElseThrow(() -> new Exceptions.ResourceNotFoundException("Thread not found: " + id));
        thread.setRead(true);
        return inboxRepository.save(thread);
    }
}

