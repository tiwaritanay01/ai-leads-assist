package com.aileads.assistant.leads;

import com.aileads.assistant.crm.LeadActivity;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "leads")
public class Lead {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String businessName;

    private String website;
    private String industry;
    private String country = "India";
    private String city;

    @Column(length = 2000)
    private String businessDescription;

    private String primaryEmail;
    private String primaryPhone;
    private String contactPageUrl;

    @Column(nullable = false)
    private String source = "MANUAL"; // SEARCH_API, DIRECTORY, CSV_IMPORT, MANUAL

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LeadStatus leadStatus = LeadStatus.NEW;

    private Integer qualificationScore = 0;
    private String qualificationPriority = "LOW"; // HIGH, MEDIUM, LOW
    private boolean scoreOverridden = false;
    private Integer originalAiScore;

    private String suggestedService;

    @Column(length = 1000)
    private String outreachAngle;

    private String tags; // Comma-separated

    @Column(length = 2000)
    private String notes;

    private BigDecimal estimatedPipelineValue = BigDecimal.ZERO;

    @Column(nullable = false)
    private Instant discoveryTimestamp = Instant.now();

    private Instant lastEnrichmentTimestamp;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    @Column(nullable = false)
    private Instant updatedAt = Instant.now();

    @OneToMany(mappedBy = "lead", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<LeadContact> contacts = new ArrayList<>();

    @OneToMany(mappedBy = "lead", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<LeadEvidence> evidence = new ArrayList<>();

    @OneToMany(mappedBy = "lead", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<LeadScoreBreakdown> scoreBreakdown = new ArrayList<>();

    @OneToMany(mappedBy = "lead", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<LeadActivity> activities = new ArrayList<>();

    public Lead() {}

    public Lead(String businessName, String website, String industry, String email, String source) {
        this.businessName = businessName;
        this.website = website;
        this.industry = industry;
        this.primaryEmail = email;
        this.source = source != null ? source : "MANUAL";
        this.leadStatus = LeadStatus.NEW;
        this.discoveryTimestamp = Instant.now();
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getBusinessName() { return businessName; }
    public void setBusinessName(String businessName) { this.businessName = businessName; }
    public String getWebsite() { return website; }
    public void setWebsite(String website) { this.website = website; }
    public String getIndustry() { return industry; }
    public void setIndustry(String industry) { this.industry = industry; }
    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getBusinessDescription() { return businessDescription; }
    public void setBusinessDescription(String businessDescription) { this.businessDescription = businessDescription; }
    public String getPrimaryEmail() { return primaryEmail; }
    public void setPrimaryEmail(String primaryEmail) { this.primaryEmail = primaryEmail; }
    public String getPrimaryPhone() { return primaryPhone; }
    public void setPrimaryPhone(String primaryPhone) { this.primaryPhone = primaryPhone; }
    public String getContactPageUrl() { return contactPageUrl; }
    public void setContactPageUrl(String contactPageUrl) { this.contactPageUrl = contactPageUrl; }
    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }
    public LeadStatus getLeadStatus() { return leadStatus; }
    public void setLeadStatus(LeadStatus leadStatus) { this.leadStatus = leadStatus; }
    public Integer getQualificationScore() { return qualificationScore; }
    public void setQualificationScore(Integer qualificationScore) { this.qualificationScore = qualificationScore; }
    public String getQualificationPriority() { return qualificationPriority; }
    public void setQualificationPriority(String qualificationPriority) { this.qualificationPriority = qualificationPriority; }
    public boolean isScoreOverridden() { return scoreOverridden; }
    public void setScoreOverridden(boolean scoreOverridden) { this.scoreOverridden = scoreOverridden; }
    public Integer getOriginalAiScore() { return originalAiScore; }
    public void setOriginalAiScore(Integer originalAiScore) { this.originalAiScore = originalAiScore; }
    public String getSuggestedService() { return suggestedService; }
    public void setSuggestedService(String suggestedService) { this.suggestedService = suggestedService; }
    public String getOutreachAngle() { return outreachAngle; }
    public void setOutreachAngle(String outreachAngle) { this.outreachAngle = outreachAngle; }
    public String getTags() { return tags; }
    public void setTags(String tags) { this.tags = tags; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public BigDecimal getEstimatedPipelineValue() { return estimatedPipelineValue; }
    public void setEstimatedPipelineValue(BigDecimal estimatedPipelineValue) { this.estimatedPipelineValue = estimatedPipelineValue; }
    public Instant getDiscoveryTimestamp() { return discoveryTimestamp; }
    public void setDiscoveryTimestamp(Instant discoveryTimestamp) { this.discoveryTimestamp = discoveryTimestamp; }
    public Instant getLastEnrichmentTimestamp() { return lastEnrichmentTimestamp; }
    public void setLastEnrichmentTimestamp(Instant lastEnrichmentTimestamp) { this.lastEnrichmentTimestamp = lastEnrichmentTimestamp; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }

    public List<LeadContact> getContacts() { return contacts; }
    public void setContacts(List<LeadContact> contacts) { this.contacts = contacts; }
    public List<LeadEvidence> getEvidence() { return evidence; }
    public void setEvidence(List<LeadEvidence> evidence) { this.evidence = evidence; }
    public List<LeadScoreBreakdown> getScoreBreakdown() { return scoreBreakdown; }
    public void setScoreBreakdown(List<LeadScoreBreakdown> scoreBreakdown) { this.scoreBreakdown = scoreBreakdown; }
    public List<LeadActivity> getActivities() { return activities; }
    public void setActivities(List<LeadActivity> activities) { this.activities = activities; }
}

