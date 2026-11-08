package com.aileads.assistant.business;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "service_pricing")
public class ServicePricing {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_id", nullable = false)
    @JsonIgnore
    private ServiceOffering service;

    @Column(nullable = false)
    private BigDecimal minPrice;

    @Column(nullable = false)
    private BigDecimal maxPrice;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PricingModel pricingModel = PricingModel.MILESTONE;

    @Column(nullable = false)
    private String estimatedDuration = "3-5 weeks";

    @Column(nullable = false)
    private double complexityMultiplier = 1.0;

    @Column(length = 2000)
    private String includedDeliverables;

    @Column(length = 1000)
    private String exclusions;

    @Column(length = 1000)
    private String paymentMilestones = "25% Kickoff, 35% Core MVP, 25% Integration, 15% Handover";

    @Column(nullable = false)
    private BigDecimal hourlyRevisionRate = BigDecimal.valueOf(75.0);

    @Column(nullable = false)
    private Instant updatedAt = Instant.now();

    public enum PricingModel {
        FIXED, HOURLY, MILESTONE
    }

    public ServicePricing() {}

    public ServicePricing(ServiceOffering service, BigDecimal minPrice, BigDecimal maxPrice, PricingModel model, String duration, String deliverables) {
        this.service = service;
        this.minPrice = minPrice;
        this.maxPrice = maxPrice;
        this.pricingModel = model;
        this.estimatedDuration = duration;
        this.includedDeliverables = deliverables;
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public ServiceOffering getService() { return service; }
    public void setService(ServiceOffering service) { this.service = service; }
    public BigDecimal getMinPrice() { return minPrice; }
    public void setMinPrice(BigDecimal minPrice) { this.minPrice = minPrice; }
    public BigDecimal getMaxPrice() { return maxPrice; }
    public void setMaxPrice(BigDecimal maxPrice) { this.maxPrice = maxPrice; }
    public PricingModel getPricingModel() { return pricingModel; }
    public void setPricingModel(PricingModel pricingModel) { this.pricingModel = pricingModel; }
    public String getEstimatedDuration() { return estimatedDuration; }
    public void setEstimatedDuration(String estimatedDuration) { this.estimatedDuration = estimatedDuration; }
    public double getComplexityMultiplier() { return complexityMultiplier; }
    public void setComplexityMultiplier(double complexityMultiplier) { this.complexityMultiplier = complexityMultiplier; }
    public String getIncludedDeliverables() { return includedDeliverables; }
    public void setIncludedDeliverables(String includedDeliverables) { this.includedDeliverables = includedDeliverables; }
    public String getExclusions() { return exclusions; }
    public void setExclusions(String exclusions) { this.exclusions = exclusions; }
    public String getPaymentMilestones() { return paymentMilestones; }
    public void setPaymentMilestones(String paymentMilestones) { this.paymentMilestones = paymentMilestones; }
    public BigDecimal getHourlyRevisionRate() { return hourlyRevisionRate; }
    public void setHourlyRevisionRate(BigDecimal hourlyRevisionRate) { this.hourlyRevisionRate = hourlyRevisionRate; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}

