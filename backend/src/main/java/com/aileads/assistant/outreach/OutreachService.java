package com.aileads.assistant.outreach;

import com.aileads.assistant.common.Exceptions;
import com.aileads.assistant.crm.LeadActivity;
import com.aileads.assistant.crm.LeadActivityRepository;
import com.aileads.assistant.enrichment.AiServiceClient;
import com.aileads.assistant.gmail.GmailService;
import com.aileads.assistant.leads.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;

@Service
public class OutreachService {

    private final LeadRepository leadRepository;
    private final EmailMessageRepository messageRepository;
    private final SuppressionRepository suppressionRepository;
    private final LeadActivityRepository activityRepository;
    private final SendingPolicyValidator policyValidator;
    private final GmailService gmailService;
    private final AiServiceClient aiClient;

    public OutreachService(
            LeadRepository leadRepository,
            EmailMessageRepository messageRepository,
            SuppressionRepository suppressionRepository,
            LeadActivityRepository activityRepository,
            SendingPolicyValidator policyValidator,
            GmailService gmailService,
            AiServiceClient aiClient
    ) {
        this.leadRepository = leadRepository;
        this.messageRepository = messageRepository;
        this.suppressionRepository = suppressionRepository;
        this.activityRepository = activityRepository;
        this.policyValidator = policyValidator;
        this.gmailService = gmailService;
        this.aiClient = aiClient;
    }

    @Transactional
    public EmailMessage generateDraft(Long leadId, String tone, String portfolioProject) {
        Lead lead = leadRepository.findById(leadId)
                .orElseThrow(() -> new Exceptions.ResourceNotFoundException("Lead not found: " + leadId));

        String recipientEmail = lead.getPrimaryEmail();
        if (recipientEmail == null || recipientEmail.isBlank()) {
            throw new Exceptions.PolicyViolationException("Cannot generate outreach: Lead has no verified email address.");
        }

        Map<String, Object> payload = new HashMap<>();
        payload.put("lead_name", lead.getBusinessName() + " Team");
        payload.put("business_name", lead.getBusinessName());
        payload.put("website", lead.getWebsite());
        payload.put("industry", lead.getIndustry());
        payload.put("suggested_service", lead.getSuggestedService() != null ? lead.getSuggestedService() : "Full-stack web development");

        List<String> obsList = lead.getEvidence().stream().map(LeadEvidence::getObservation).toList();
        payload.put("observations", obsList);
        payload.put("opportunity_summary", lead.getOutreachAngle());
        payload.put("portfolio_project", portfolioProject);
        payload.put("tone", tone != null ? tone : "professional");

        Map<String, Object> generated = aiClient.generateOutreach(payload);

        String subject = (String) generated.getOrDefault("subject", "Modernization for " + lead.getBusinessName());
        String body = (String) generated.getOrDefault("full_email_body", "Hello Team,\n\nI noticed opportunities to streamline your web systems.");

        EmailMessage message = new EmailMessage(lead, recipientEmail, subject, body);
        message.setStatus(OutreachStatus.DRAFT);
        message = messageRepository.save(message);

        LeadActivity activity = new LeadActivity(
                lead,
                "OUTREACH_DRAFTED",
                "Generated tailored email draft: '" + subject + "'"
        );
        activityRepository.save(activity);

        return message;
    }

    @Transactional
    public EmailMessage syncToGmailDraft(Long messageId) {
        EmailMessage message = messageRepository.findById(messageId)
                .orElseThrow(() -> new Exceptions.ResourceNotFoundException("Message not found: " + messageId));

        Map<String, String> draftInfo = gmailService.createDraft(
                message.getRecipientEmail(),
                message.getSubject(),
                message.getBodyText()
        );

        message.setGmailDraftId(draftInfo.get("draftId"));
        message.setStatus(OutreachStatus.PENDING_APPROVAL);
        message = messageRepository.save(message);

        LeadActivity activity = new LeadActivity(
                message.getLead(),
                "OUTREACH_DRAFTED",
                "Created Gmail draft with ID: " + draftInfo.get("draftId")
        );
        activityRepository.save(activity);

        return message;
    }

    @Transactional
    public EmailMessage sendEmail(Long messageId) {
        EmailMessage message = messageRepository.findById(messageId)
                .orElseThrow(() -> new Exceptions.ResourceNotFoundException("Message not found: " + messageId));

        // Enforce strict sending policies
        policyValidator.validateCanSend(message.getRecipientEmail());

        Map<String, String> sendInfo = gmailService.sendMessage(
                message.getRecipientEmail(),
                message.getSubject(),
                message.getBodyText()
        );

        message.setGmailMessageId(sendInfo.get("messageId"));
        message.setGmailThreadId(sendInfo.get("threadId"));
        message.setStatus(OutreachStatus.SENT);
        message.setSentAt(Instant.now());
        message = messageRepository.save(message);

        // Update lead status
        Lead lead = message.getLead();
        lead.setLeadStatus(LeadStatus.CONTACTED);
        lead.setUpdatedAt(Instant.now());
        leadRepository.save(lead);

        LeadActivity activity = new LeadActivity(
                lead,
                "OUTREACH_SENT",
                "Sent email via Gmail API [Message ID: " + sendInfo.get("messageId") + "]"
        );
        activityRepository.save(activity);

        return message;
    }

    @Transactional
    public void suppressRecipient(String email, String reason) {
        String clean = email.toLowerCase().trim();
        if (!suppressionRepository.existsByEmail(clean)) {
            suppressionRepository.save(new SuppressionRecord(clean, reason));
        }
    }

    public List<EmailMessage> getMessagesForLead(Long leadId) {
        Lead lead = leadRepository.findById(leadId)
                .orElseThrow(() -> new Exceptions.ResourceNotFoundException("Lead not found: " + leadId));
        return messageRepository.findByLeadOrderByCreatedAtDesc(lead);
    }

    public List<EmailMessage> getAllMessages() {
        return messageRepository.findAll();
    }
}
