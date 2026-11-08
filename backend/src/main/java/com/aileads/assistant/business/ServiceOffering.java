package com.aileads.assistant.business;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "services")
public class ServiceOffering {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(nullable = false, length = 1000)
    private String description;

    @Column(nullable = false, length = 1000)
    private String technologies; // comma-separated

    @Column(nullable = false)
    private boolean active = true;

    @OneToOne(mappedBy = "service", cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    private ServicePricing pricing;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    public ServiceOffering() {}

    public ServiceOffering(String name, String description, String technologies) {
        this.name = name;
        this.description = description;
        this.technologies = technologies;
        this.active = true;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getTechnologies() { return technologies; }
    public void setTechnologies(String technologies) { this.technologies = technologies; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public ServicePricing getPricing() { return pricing; }
    public void setPricing(ServicePricing pricing) { this.pricing = pricing; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

