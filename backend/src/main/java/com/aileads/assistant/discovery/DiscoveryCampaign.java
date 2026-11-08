package com.aileads.assistant.discovery;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "discovery_campaigns")
public class DiscoveryCampaign {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String targetIndustry = "Small Businesses";

    @Column(nullable = false)
    private String geographicTarget = "India";

    private String businessType = "Professional Services";
    private String targetCompanySize = "1-50 employees";

    @Column(nullable = false)
    private String serviceOffered = "Full-stack web development";

    @Column(length = 1000)
    private String searchKeywords = "web development small business portal";

    @Column(nullable = false)
    private int maxResults = 10;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CampaignStatus status = CampaignStatus.COMPLETED;

    @Column(nullable = false)
    private int leadsFound = 0;

    @Column(length = 1000)
    private String executionLog;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    public enum CampaignStatus {
        PENDING, RUNNING, COMPLETED, FAILED
    }

    public DiscoveryCampaign() {}

    public DiscoveryCampaign(String name, String targetIndustry, String geographicTarget, String serviceOffered, String searchKeywords, int maxResults) {
        this.name = name;
        this.targetIndustry = targetIndustry;
        this.geographicTarget = geographicTarget;
        this.serviceOffered = serviceOffered;
        this.searchKeywords = searchKeywords;
        this.maxResults = maxResults;
        this.status = CampaignStatus.COMPLETED;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getTargetIndustry() { return targetIndustry; }
    public void setTargetIndustry(String targetIndustry) { this.targetIndustry = targetIndustry; }
    public String getGeographicTarget() { return geographicTarget; }
    public void setGeographicTarget(String geographicTarget) { this.geographicTarget = geographicTarget; }
    public String getBusinessType() { return businessType; }
    public void setBusinessType(String businessType) { this.businessType = businessType; }
    public String getTargetCompanySize() { return targetCompanySize; }
    public void setTargetCompanySize(String targetCompanySize) { this.targetCompanySize = targetCompanySize; }
    public String getServiceOffered() { return serviceOffered; }
    public void setServiceOffered(String serviceOffered) { this.serviceOffered = serviceOffered; }
    public String getSearchKeywords() { return searchKeywords; }
    public void setSearchKeywords(String searchKeywords) { this.searchKeywords = searchKeywords; }
    public int getMaxResults() { return maxResults; }
    public void setMaxResults(int maxResults) { this.maxResults = maxResults; }
    public CampaignStatus getStatus() { return status; }
    public void setStatus(CampaignStatus status) { this.status = status; }
    public int getLeadsFound() { return leadsFound; }
    public void setLeadsFound(int leadsFound) { this.leadsFound = leadsFound; }
    public String getExecutionLog() { return executionLog; }
    public void setExecutionLog(String executionLog) { this.executionLog = executionLog; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

