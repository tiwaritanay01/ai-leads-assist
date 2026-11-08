package com.aileads.assistant.outreach;

import com.aileads.assistant.common.Exceptions;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Component
public class SendingPolicyValidator {

    private final EmailMessageRepository messageRepository;
    private final SuppressionRepository suppressionRepository;

    @Value("${app.email-policy.default-daily-limit:5}")
    private int dailyLimit;

    @Value("${app.email-policy.default-mode:DRAFT_ONLY}")
    private String defaultMode;

    public SendingPolicyValidator(
            EmailMessageRepository messageRepository,
            SuppressionRepository suppressionRepository
    ) {
        this.messageRepository = messageRepository;
        this.suppressionRepository = suppressionRepository;
    }

    public void validateCanSend(String recipientEmail) {
        String cleanEmail = recipientEmail.toLowerCase().trim();

        // 1. Suppression check
        if (suppressionRepository.existsByEmail(cleanEmail)) {
            throw new Exceptions.PolicyViolationException("Recipient " + cleanEmail + " is in the suppression list (opted out or bounced).");
        }

        // 2. Duplicate check
        if (messageRepository.existsByRecipientEmailAndStatus(cleanEmail, OutreachStatus.SENT)) {
            throw new Exceptions.PolicyViolationException("Duplicate outreach blocked: an outreach email has already been sent to " + cleanEmail);
        }

        // 3. Daily quota check (24h window)
        Instant oneDayAgo = Instant.now().minus(24, ChronoUnit.HOURS);
        long sentLast24h = messageRepository.countSentSince(OutreachStatus.SENT, oneDayAgo);
        if (sentLast24h >= dailyLimit) {
            throw new Exceptions.PolicyViolationException("Daily sending limit reached (" + sentLast24h + "/" + dailyLimit + " emails sent in the last 24h). Configure limit in Settings.");
        }

        // 4. Per-domain rate limit (max 2 per domain per 24h)
        String domain = cleanEmail.substring(cleanEmail.indexOf("@") + 1);
        long sentToDomain = messageRepository.countSentToDomainSince(OutreachStatus.SENT, domain, oneDayAgo);
        if (sentToDomain >= 2) {
            throw new Exceptions.PolicyViolationException("Per-domain rate limit reached: already sent 2 emails to @" + domain + " in the last 24h.");
        }
    }

    public int getDailyLimit() { return dailyLimit; }
    public void setDailyLimit(int dailyLimit) { this.dailyLimit = dailyLimit; }
    public String getDefaultMode() { return defaultMode; }
    public void setDefaultMode(String defaultMode) { this.defaultMode = defaultMode; }
}
