package com.aileads.assistant.outreach;

import com.aileads.assistant.leads.Lead;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "email_messages")
public class EmailMessage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lead_id", nullable = false)
    @JsonIgnore
    private Lead lead;

    @Column(nullable = false)
    private String recipientEmail;

    @Column(nullable = false)
    private String subject;

    @Column(nullable = false, length = 4000)
    private String bodyText;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OutreachStatus status = OutreachStatus.DRAFT;

    private String gmailDraftId;
    private String gmailMessageId;
    private String gmailThreadId;

    @Column(nullable = false)
    private int followUpNumber = 0; // 0 = initial, 1 = first follow-up, 2 = second follow-up

    private Instant sentAt;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    public EmailMessage() {}

    public EmailMessage(Lead lead, String recipientEmail, String subject, String bodyText) {
        this.lead = lead;
        this.recipientEmail = recipientEmail;
        this.subject = subject;
        this.bodyText = bodyText;
        this.status = OutreachStatus.DRAFT;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Lead getLead() { return lead; }
    public void setLead(Lead lead) { this.lead = lead; }
    public String getRecipientEmail() { return recipientEmail; }
    public void setRecipientEmail(String recipientEmail) { this.recipientEmail = recipientEmail; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public String getBodyText() { return bodyText; }
    public void setBodyText(String bodyText) { this.bodyText = bodyText; }
    public OutreachStatus getStatus() { return status; }
    public void setStatus(OutreachStatus status) { this.status = status; }
    public String getGmailDraftId() { return gmailDraftId; }
    public void setGmailDraftId(String gmailDraftId) { this.gmailDraftId = gmailDraftId; }
    public String getGmailMessageId() { return gmailMessageId; }
    public void setGmailMessageId(String gmailMessageId) { this.gmailMessageId = gmailMessageId; }
    public String getGmailThreadId() { return gmailThreadId; }
    public void setGmailThreadId(String gmailThreadId) { this.gmailThreadId = gmailThreadId; }
    public int getFollowUpNumber() { return followUpNumber; }
    public void setFollowUpNumber(int followUpNumber) { this.followUpNumber = followUpNumber; }
    public Instant getSentAt() { return sentAt; }
    public void setSentAt(Instant sentAt) { this.sentAt = sentAt; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

