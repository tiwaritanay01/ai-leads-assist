package com.aileads.assistant.quotations;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "quotation_items")
public class QuotationItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "quotation_id", nullable = false)
    @JsonIgnore
    private Quotation quotation;

    @Column(nullable = false)
    private String moduleName;

    @Column(nullable = false, length = 1000)
    private String description;

    @Column(nullable = false)
    private int estimatedHours;

    @Column(nullable = false)
    private BigDecimal hourlyRate;

    @Column(nullable = false)
    private BigDecimal lineTotal;

    @Column(nullable = false)
    private String complexity = "MEDIUM";

    public QuotationItem() {}

    public QuotationItem(Quotation quotation, String moduleName, String description, int estimatedHours, BigDecimal hourlyRate, String complexity) {
        this.quotation = quotation;
        this.moduleName = moduleName;
        this.description = description;
        this.estimatedHours = estimatedHours;
        this.hourlyRate = hourlyRate;
        this.lineTotal = hourlyRate.multiply(BigDecimal.valueOf(estimatedHours));
        this.complexity = complexity;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Quotation getQuotation() { return quotation; }
    public void setQuotation(Quotation quotation) { this.quotation = quotation; }
    public String getModuleName() { return moduleName; }
    public void setModuleName(String moduleName) { this.moduleName = moduleName; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public int getEstimatedHours() { return estimatedHours; }
    public void setEstimatedHours(int estimatedHours) { this.estimatedHours = estimatedHours; }
    public BigDecimal getHourlyRate() { return hourlyRate; }
    public void setHourlyRate(BigDecimal hourlyRate) { this.hourlyRate = hourlyRate; }
    public BigDecimal getLineTotal() { return lineTotal; }
    public void setLineTotal(BigDecimal lineTotal) { this.lineTotal = lineTotal; }
    public String getComplexity() { return complexity; }
    public void setComplexity(String complexity) { this.complexity = complexity; }
}

