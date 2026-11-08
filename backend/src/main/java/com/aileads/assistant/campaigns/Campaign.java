package com.aileads.assistant.campaigns;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "outreach_campaigns")
public class Campaign {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String targetService = "Full-stack web development";

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CampaignStatus status = CampaignStatus.DRAFT;

    @Column(nullable = false)
    private int dailyLimit = 5;

    @Column(nullable = false)
    private int leadsCount = 0;

    @Column(nullable = false)
    private int emailsSent = 0;

    @Column(nullable = false)
    private int repliesReceived = 0;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    public enum CampaignStatus {
        DRAFT, READY, ACTIVE, PAUSED, COMPLETED, CANCELLED
    }

    public Campaign() {}

    public Campaign(String name, String targetService, int dailyLimit) {
        this.name = name;
        this.targetService = targetService;
        this.dailyLimit = dailyLimit;
        this.status = CampaignStatus.READY;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getTargetService() { return targetService; }
    public void setTargetService(String targetService) { this.targetService = targetService; }
    public CampaignStatus getStatus() { return status; }
    public void setStatus(CampaignStatus status) { this.status = status; }
    public int getDailyLimit() { return dailyLimit; }
    public void setDailyLimit(int dailyLimit) { this.dailyLimit = dailyLimit; }
    public int getLeadsCount() { return leadsCount; }
    public void setLeadsCount(int leadsCount) { this.leadsCount = leadsCount; }
    public int getEmailsSent() { return emailsSent; }
    public void setEmailsSent(int emailsSent) { this.emailsSent = emailsSent; }
    public int getRepliesReceived() { return repliesReceived; }
    public void setRepliesReceived(int repliesReceived) { this.repliesReceived = repliesReceived; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

