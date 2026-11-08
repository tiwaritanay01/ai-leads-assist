package com.aileads.assistant.quotations;

import com.aileads.assistant.leads.Lead;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "quotations")
public class Quotation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String quotationNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lead_id")
    @JsonIgnore
    private Lead lead;

    @Column(nullable = false)
    private String clientName;

    private String clientEmail;
    private String clientCompany;

    @Column(nullable = false)
    private String projectTitle;

    @Column(nullable = false, length = 3000)
    private String executiveSummary;

    @Column(length = 3000)
    private String functionalRequirements;

    @Column(length = 2000)
    private String nonFunctionalRequirements;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private QuotationStatus status = QuotationStatus.DRAFT;

    @Column(nullable = false)
    private BigDecimal totalAmount = BigDecimal.ZERO;

    @Column(nullable = false)
    private String currency = "USD";

    @Column(nullable = false)
    private int estimatedWeeks = 4;

    @Column(nullable = false)
    private int totalEstimatedHours = 100;

    @Column(nullable = false)
    private String pricingModel = "MILESTONE";

    @Column(length = 1500)
    private String paymentTerms = "25% Kickoff, 35% Core MVP, 25% Integration, 15% Final Handover";

    @Column(length = 1500)
    private String exclusions = "Third-party API subscription costs, native app store developer account fees.";

    @Column(length = 1500)
    private String assumptions = "Client will provide timely milestone reviews within 3 business days.";

    @Column(length = 3000)
    private String termsAndConditions = "Payment due upon milestone deliverable acceptance. Additional out-of-scope revisions billed at hourly rate card.";

    @Column(nullable = false)
    private Instant issueDate = Instant.now();

    @Column(nullable = false)
    private Instant validUntil = Instant.now().plusSeconds(86400 * 30); // 30 days validity

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    @OneToMany(mappedBy = "quotation", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<QuotationItem> items = new ArrayList<>();

    public Quotation() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getQuotationNumber() { return quotationNumber; }
    public void setQuotationNumber(String quotationNumber) { this.quotationNumber = quotationNumber; }
    public Lead getLead() { return lead; }
    public void setLead(Lead lead) { this.lead = lead; }
    public String getClientName() { return clientName; }
    public void setClientName(String clientName) { this.clientName = clientName; }
    public String getClientEmail() { return clientEmail; }
    public void setClientEmail(String clientEmail) { this.clientEmail = clientEmail; }
    public String getClientCompany() { return clientCompany; }
    public void setClientCompany(String clientCompany) { this.clientCompany = clientCompany; }
    public String getProjectTitle() { return projectTitle; }
    public void setProjectTitle(String projectTitle) { this.projectTitle = projectTitle; }
    public String getExecutiveSummary() { return executiveSummary; }
    public void setExecutiveSummary(String executiveSummary) { this.executiveSummary = executiveSummary; }
    public String getFunctionalRequirements() { return functionalRequirements; }
    public void setFunctionalRequirements(String functionalRequirements) { this.functionalRequirements = functionalRequirements; }
    public String getNonFunctionalRequirements() { return nonFunctionalRequirements; }
    public void setNonFunctionalRequirements(String nonFunctionalRequirements) { this.nonFunctionalRequirements = nonFunctionalRequirements; }
    public QuotationStatus getStatus() { return status; }
    public void setStatus(QuotationStatus status) { this.status = status; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }
    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
    public int getEstimatedWeeks() { return estimatedWeeks; }
    public void setEstimatedWeeks(int estimatedWeeks) { this.estimatedWeeks = estimatedWeeks; }
    public int getTotalEstimatedHours() { return totalEstimatedHours; }
    public void setTotalEstimatedHours(int totalEstimatedHours) { this.totalEstimatedHours = totalEstimatedHours; }
    public String getPricingModel() { return pricingModel; }
    public void setPricingModel(String pricingModel) { this.pricingModel = pricingModel; }
    public String getPaymentTerms() { return paymentTerms; }
    public void setPaymentTerms(String paymentTerms) { this.paymentTerms = paymentTerms; }
    public String getExclusions() { return exclusions; }
    public void setExclusions(String exclusions) { this.exclusions = exclusions; }
    public String getAssumptions() { return assumptions; }
    public void setAssumptions(String assumptions) { this.assumptions = assumptions; }
    public String getTermsAndConditions() { return termsAndConditions; }
    public void setTermsAndConditions(String termsAndConditions) { this.termsAndConditions = termsAndConditions; }
    public Instant getIssueDate() { return issueDate; }
    public void setIssueDate(Instant issueDate) { this.issueDate = issueDate; }
    public Instant getValidUntil() { return validUntil; }
    public void setValidUntil(Instant validUntil) { this.validUntil = validUntil; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public List<QuotationItem> getItems() { return items; }
    public void setItems(List<QuotationItem> items) { this.items = items; }
}

