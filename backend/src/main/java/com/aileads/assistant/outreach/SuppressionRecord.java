package com.aileads.assistant.outreach;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "suppression_list")
public class SuppressionRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String reason; // UNSUBSCRIBE, BOUNCE, OPT_OUT, MANUAL_BLOCK

    @Column(nullable = false)
    private Instant suppressedAt = Instant.now();

    public SuppressionRecord() {}

    public SuppressionRecord(String email, String reason) {
        this.email = email.toLowerCase().trim();
        this.reason = reason;
        this.suppressedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public Instant getSuppressedAt() { return suppressedAt; }
    public void setSuppressedAt(Instant suppressedAt) { this.suppressedAt = suppressedAt; }
}

