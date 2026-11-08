package com.aileads.assistant.leads;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "lead_evidence")
public class LeadEvidence {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lead_id", nullable = false)
    @JsonIgnore
    private Lead lead;

    @Column(nullable = false)
    private String category; // RESPONSIVENESS, TECH_STACK, OFFERING, CONTACT, OPPORTUNITY

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, length = 1500)
    private String observation;

    private String evidenceUrl;

    @Column(nullable = false)
    private String confidence; // HIGH, MEDIUM, LOW

    private String suggestedService;

    @Column(nullable = false)
    private Instant observedAt = Instant.now();

    public LeadEvidence() {}

    public LeadEvidence(Lead lead, String category, String title, String observation, String evidenceUrl, String confidence, String suggestedService) {
        this.lead = lead;
        this.category = category;
        this.title = title;
        this.observation = observation;
        this.evidenceUrl = evidenceUrl;
        this.confidence = confidence;
        this.suggestedService = suggestedService;
        this.observedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Lead getLead() { return lead; }
    public void setLead(Lead lead) { this.lead = lead; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getObservation() { return observation; }
    public void setObservation(String observation) { this.observation = observation; }
    public String getEvidenceUrl() { return evidenceUrl; }
    public void setEvidenceUrl(String evidenceUrl) { this.evidenceUrl = evidenceUrl; }
    public String getConfidence() { return confidence; }
    public void setConfidence(String confidence) { this.confidence = confidence; }
    public String getSuggestedService() { return suggestedService; }
    public void setSuggestedService(String suggestedService) { this.suggestedService = suggestedService; }
    public Instant getObservedAt() { return observedAt; }
    public void setObservedAt(Instant observedAt) { this.observedAt = observedAt; }
}

