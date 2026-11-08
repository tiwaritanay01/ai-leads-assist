package com.aileads.assistant.discovery;

public class DiscoveredLeadDto {
    private String businessName;
    private String website;
    private String industry;
    private String country;
    private String city;
    private String businessDescription;
    private String publicEmail;
    private String publicPhone;
    private String contactPageUrl;
    private String source;

    public DiscoveredLeadDto() {}

    public DiscoveredLeadDto(String businessName, String website, String industry, String country, String city, String desc, String email, String phone, String contactUrl, String source) {
        this.businessName = businessName;
        this.website = website;
        this.industry = industry;
        this.country = country;
        this.city = city;
        this.businessDescription = desc;
        this.publicEmail = email;
        this.publicPhone = phone;
        this.contactPageUrl = contactUrl;
        this.source = source;
    }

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
    public String getPublicEmail() { return publicEmail; }
    public void setPublicEmail(String publicEmail) { this.publicEmail = publicEmail; }
    public String getPublicPhone() { return publicPhone; }
    public void setPublicPhone(String publicPhone) { this.publicPhone = publicPhone; }
    public String getContactPageUrl() { return contactPageUrl; }
    public void setContactPageUrl(String contactPageUrl) { this.contactPageUrl = contactPageUrl; }
    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }
}

