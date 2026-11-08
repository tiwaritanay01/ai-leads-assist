package com.aileads.assistant.crm;

import com.aileads.assistant.leads.Lead;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "activities")
public class LeadActivity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lead_id", nullable = false)
    @JsonIgnore
    private Lead lead;

    @Column(nullable = false)
    private String action; // DISCOVERED, ENRICHED, QUALIFIED, OVERRIDDEN, OUTREACH_DRAFTED, OUTREACH_SENT, REPLY_RECEIVED, QUOTATION_GENERATED, STATUS_CHANGED

    @Column(nullable = false, length = 1500)
    private String description;

    @Column(nullable = false)
    private Instant timestamp = Instant.now();

    public LeadActivity() {}

    public LeadActivity(Lead lead, String action, String description) {
        this.lead = lead;
        this.action = action;
        this.description = description;
        this.timestamp = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Lead getLead() { return lead; }
    public void setLead(Lead lead) { this.lead = lead; }
    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Instant getTimestamp() { return timestamp; }
    public void setTimestamp(Instant timestamp) { this.timestamp = timestamp; }
}

