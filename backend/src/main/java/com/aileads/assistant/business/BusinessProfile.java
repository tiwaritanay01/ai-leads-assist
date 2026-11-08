package com.aileads.assistant.business;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "business_profiles")
public class BusinessProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String developerName = "Tanay Tiwari";

    @Column(nullable = false)
    private String businessName = "Studio Tiwari";

    @Column(nullable = false, length = 1000)
    private String corePositioning = "I build complete digital products, business software and intelligent automation systems.";

    @Column(nullable = false, length = 2000)
    private String supportingPositioning = "From SaaS applications and full-stack platforms to AI integrations, backend systems and data-driven automation, I help businesses turn operational problems into working software.";

    @Column(nullable = false)
    private String publicEmail = "tanay@studio-tiwari.dev";

    private String publicPhone = "+91 98765 43210";
    private String websiteUrl = "https://tiwaritanay.dev";
    private String githubUrl = "https://github.com/tiwaritanay01";
    private String linkedinUrl = "https://linkedin.com/in/tiwaritanay01";

    @Column(nullable = false)
    private String currency = "USD";

    @Column(nullable = false)
    private Instant updatedAt = Instant.now();

    public BusinessProfile() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getDeveloperName() { return developerName; }
    public void setDeveloperName(String developerName) { this.developerName = developerName; }
    public String getBusinessName() { return businessName; }
    public void setBusinessName(String businessName) { this.businessName = businessName; }
    public String getCorePositioning() { return corePositioning; }
    public void setCorePositioning(String corePositioning) { this.corePositioning = corePositioning; }
    public String getSupportingPositioning() { return supportingPositioning; }
    public void setSupportingPositioning(String supportingPositioning) { this.supportingPositioning = supportingPositioning; }
    public String getPublicEmail() { return publicEmail; }
    public void setPublicEmail(String publicEmail) { this.publicEmail = publicEmail; }
    public String getPublicPhone() { return publicPhone; }
    public void setPublicPhone(String publicPhone) { this.publicPhone = publicPhone; }
    public String getWebsiteUrl() { return websiteUrl; }
    public void setWebsiteUrl(String websiteUrl) { this.websiteUrl = websiteUrl; }
    public String getGithubUrl() { return githubUrl; }
    public void setGithubUrl(String githubUrl) { this.githubUrl = githubUrl; }
    public String getLinkedinUrl() { return linkedinUrl; }
    public void setLinkedinUrl(String linkedinUrl) { this.linkedinUrl = linkedinUrl; }
    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}

