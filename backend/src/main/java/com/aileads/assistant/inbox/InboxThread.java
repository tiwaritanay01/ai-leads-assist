package com.aileads.assistant.inbox;

import com.aileads.assistant.leads.Lead;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "email_threads")
public class InboxThread {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lead_id")
    @JsonIgnore
    private Lead lead;

    @Column(nullable = false)
    private String threadId;

    @Column(nullable = false)
    private String subject;

    @Column(nullable = false)
    private String senderEmail;

    @Column(length = 2000)
    private String snippet;

    @Column(nullable = false)
    private String aiCategory = "UNCLEAR"; // INTERESTED, MORE_INFO, PRICING, NOT_INTERESTED, REFERRAL, OUT_OF_OFFICE, UNSUBSCRIBE, UNCLEAR

    @Column(nullable = false)
    private double confidence = 0.85;

    @Column(length = 1000)
    private String aiReasoning;

    @Column(length = 3000)
    private String suggestedReplyDraft;

    @Column(nullable = false)
    private boolean isRead = false;

    @Column(nullable = false)
    private Instant lastMessageTimestamp = Instant.now();

    public InboxThread() {}

    public InboxThread(Lead lead, String threadId, String subject, String senderEmail, String snippet) {
        this.lead = lead;
        this.threadId = threadId;
        this.subject = subject;
        this.senderEmail = senderEmail;
        this.snippet = snippet;
        this.lastMessageTimestamp = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Lead getLead() { return lead; }
    public void setLead(Lead lead) { this.lead = lead; }
    public String getThreadId() { return threadId; }
    public void setThreadId(String threadId) { this.threadId = threadId; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public String getSenderEmail() { return senderEmail; }
    public void setSenderEmail(String senderEmail) { this.senderEmail = senderEmail; }
    public String getSnippet() { return snippet; }
    public void setSnippet(String snippet) { this.snippet = snippet; }
    public String getAiCategory() { return aiCategory; }
    public void setAiCategory(String aiCategory) { this.aiCategory = aiCategory; }
    public double getConfidence() { return confidence; }
    public void setConfidence(double confidence) { this.confidence = confidence; }
    public String getAiReasoning() { return aiReasoning; }
    public void setAiReasoning(String aiReasoning) { this.aiReasoning = aiReasoning; }
    public String getSuggestedReplyDraft() { return suggestedReplyDraft; }
    public void setSuggestedReplyDraft(String suggestedReplyDraft) { this.suggestedReplyDraft = suggestedReplyDraft; }
    public boolean isRead() { return isRead; }
    public void setRead(boolean read) { isRead = read; }
    public Instant getLastMessageTimestamp() { return lastMessageTimestamp; }
    public void setLastMessageTimestamp(Instant lastMessageTimestamp) { this.lastMessageTimestamp = lastMessageTimestamp; }
}

