package com.aileads.assistant.followups;

import com.aileads.assistant.leads.Lead;
import com.aileads.assistant.outreach.EmailMessage;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "follow_up_jobs")
public class FollowUpJob {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lead_id", nullable = false)
    @JsonIgnore
    private Lead lead;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "original_message_id")
    @JsonIgnore
    private EmailMessage originalMessage;

    @Column(nullable = false)
    private int followUpNumber = 1; // 1 = first, 2 = second

    @Column(nullable = false)
    private Instant scheduledFor;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private FollowUpStatus status = FollowUpStatus.SCHEDULED;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    public enum FollowUpStatus {
        SCHEDULED,
        COMPLETED,
        PAUSED_REPLY,
        CANCELLED,
        SUPPRESSED
    }

    public FollowUpJob() {}

    public FollowUpJob(Lead lead, EmailMessage originalMessage, int followUpNumber, Instant scheduledFor) {
        this.lead = lead;
        this.originalMessage = originalMessage;
        this.followUpNumber = followUpNumber;
        this.scheduledFor = scheduledFor;
        this.status = FollowUpStatus.SCHEDULED;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Lead getLead() { return lead; }
    public void setLead(Lead lead) { this.lead = lead; }
    public EmailMessage getOriginalMessage() { return originalMessage; }
    public void setOriginalMessage(EmailMessage originalMessage) { this.originalMessage = originalMessage; }
    public int getFollowUpNumber() { return followUpNumber; }
    public void setFollowUpNumber(int followUpNumber) { this.followUpNumber = followUpNumber; }
    public Instant getScheduledFor() { return scheduledFor; }
    public void setScheduledFor(Instant scheduledFor) { this.scheduledFor = scheduledFor; }
    public FollowUpStatus getStatus() { return status; }
    public void setStatus(FollowUpStatus status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

