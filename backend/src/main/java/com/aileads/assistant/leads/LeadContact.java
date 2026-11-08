package com.aileads.assistant.leads;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "lead_contacts")
public class LeadContact {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lead_id", nullable = false)
    @JsonIgnore
    private Lead lead;

    private String contactName;
    private String contactTitle;
    private String email;
    private String phone;
    private String provenance; // e.g. "Homepage mailto", "Contact page", "CSV row 4"

    @Column(nullable = false)
    private boolean primaryContact = false;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    public LeadContact() {}

    public LeadContact(Lead lead, String name, String email, String phone, String provenance, boolean isPrimary) {
        this.lead = lead;
        this.contactName = name;
        this.email = email;
        this.phone = phone;
        this.provenance = provenance;
        this.primaryContact = isPrimary;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Lead getLead() { return lead; }
    public void setLead(Lead lead) { this.lead = lead; }
    public String getContactName() { return contactName; }
    public void setContactName(String contactName) { this.contactName = contactName; }
    public String getContactTitle() { return contactTitle; }
    public void setContactTitle(String contactTitle) { this.contactTitle = contactTitle; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getProvenance() { return provenance; }
    public void setProvenance(String provenance) { this.provenance = provenance; }
    public boolean isPrimaryContact() { return primaryContact; }
    public void setPrimaryContact(boolean primaryContact) { this.primaryContact = primaryContact; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

