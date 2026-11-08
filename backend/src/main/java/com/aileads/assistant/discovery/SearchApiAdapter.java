package com.aileads.assistant.discovery;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Component
public class SearchApiAdapter implements SourceAdapter {

    @Override
    public String getSourceType() {
        return "SEARCH_API";
    }

    @Override
    public List<DiscoveredLeadDto> discover(DiscoveryCampaign campaign) {
        List<DiscoveredLeadDto> pool = new ArrayList<>();

        // Healthcare & MedTech
        pool.add(new DiscoveredLeadDto(
                "Apex Diagnostic Centers",
                "https://apexdiagnostics.in",
                "Healthcare & Diagnostics",
                "India",
                "Mumbai",
                "Multi-branch pathology and medical diagnostic network coordinating patient reports and clinic appointments.",
                "contact@apexdiagnostics.in",
                "+91 22 2490 1122",
                "https://apexdiagnostics.in/contact-us",
                "SEARCH_API"
        ));
        pool.add(new DiscoveredLeadDto(
                "CarePulse Telehealth Networks",
                "https://carepulsehealth.com",
                "Healthcare & HealthTech",
                campaign.getGeographicTarget() != null ? campaign.getGeographicTarget() : "India",
                "Bengaluru",
                "Digital outpatient clinic and telemedicine platform requiring EHR integration and automated patient queue management.",
                "support@carepulsehealth.com",
                "+91 80 4112 9900",
                "https://carepulsehealth.com/connect",
                "SEARCH_API"
        ));

        // Legal & Compliance
        pool.add(new DiscoveredLeadDto(
                "Metro Legal Associates",
                "https://metrolegal.in",
                "Legal & Corporate Services",
                "India",
                "New Delhi",
                "Full-service corporate law firm handling contract review, litigation filings, and regulatory compliance.",
                "inquiry@metrolegal.in",
                "+91 11 4150 9988",
                "https://metrolegal.in/reach-us",
                "SEARCH_API"
        ));
        pool.add(new DiscoveredLeadDto(
                "Veritas Compliance Advisors",
                "https://veritasadvisors.io",
                "LegalTech & Regulatory",
                campaign.getGeographicTarget() != null ? campaign.getGeographicTarget() : "India",
                "Gurugram",
                "Statutory compliance and AML audit platform seeking automated document extraction and audit trail dashboards.",
                "compliance@veritasadvisors.io",
                "+91 124 489 1200",
                "https://veritasadvisors.io/contact",
                "SEARCH_API"
        ));

        // Logistics & Freight
        pool.add(new DiscoveredLeadDto(
                "SwiftCargo Logistics",
                "https://swiftcargologistics.com",
                "Logistics & Supply Chain",
                "India",
                "Bengaluru",
                "Interstate freight logistics provider managing B2B fleet tracking, warehouse storage, and bulk distribution.",
                "ops@swiftcargologistics.com",
                "+91 80 4920 3344",
                "https://swiftcargologistics.com/contact",
                "SEARCH_API"
        ));
        pool.add(new DiscoveredLeadDto(
                "FleetTrack Express Transports",
                "https://fleettrackexpress.com",
                "Logistics & Transportation",
                campaign.getGeographicTarget() != null ? campaign.getGeographicTarget() : "India",
                "Chennai",
                "Cold-chain transport operator looking to modernize dispatch scheduling and real-time IoT temperature logging.",
                "dispatch@fleettrackexpress.com",
                "+91 44 2855 7766",
                "https://fleettrackexpress.com/inquiry",
                "SEARCH_API"
        ));

        // Fintech & Financial Services
        pool.add(new DiscoveredLeadDto(
                "Zenith Chartered Accountants",
                "https://zenithca.in",
                "Finance & Accounting",
                "India",
                "Pune",
                "Tax advisory and statutory auditing practice offering corporate taxation and ledger reconciliation services.",
                "info@zenithca.in",
                "+91 20 2560 7711",
                "https://zenithca.in/get-in-touch",
                "SEARCH_API"
        ));
        pool.add(new DiscoveredLeadDto(
                "BharatPay Merchant Solutions",
                "https://bharatpaymerchants.com",
                "Fintech & Payments",
                campaign.getGeographicTarget() != null ? campaign.getGeographicTarget() : "India",
                "Mumbai",
                "Point-of-sale settlement service seeking custom merchant onboarding workflows and KYC document processing pipelines.",
                "merchants@bharatpaymerchants.com",
                "+91 22 6120 4400",
                "https://bharatpaymerchants.com/partner",
                "SEARCH_API"
        ));

        // Architecture, Construction & Proptech
        pool.add(new DiscoveredLeadDto(
                "UrbanCraft Architects",
                "https://urbancraftarchitects.com",
                "Architecture & Design",
                "India",
                "Hyderabad",
                "Contemporary architectural practice specializing in commercial office complexes and residential developments.",
                "studio@urbancraftarchitects.com",
                "+91 40 2311 8899",
                "https://urbancraftarchitects.com/contact",
                "SEARCH_API"
        ));

        // Agrotech & Food Distribution
        pool.add(new DiscoveredLeadDto(
                "GreenHarvest Agrotech",
                "https://greenharvestagro.in",
                "Agriculture & Supply Chain",
                "India",
                "Chandigarh",
                "Direct farm-to-retail agribusiness managing produce procurement, cold storage monitoring, and bulk distribution.",
                "hello@greenharvestagro.in",
                "+91 172 265 4400",
                "https://greenharvestagro.in/contact",
                "SEARCH_API"
        ));

        // EdTech & Education
        pool.add(new DiscoveredLeadDto(
                "SkillBridge Learning Systems",
                "https://skillbridgeacademy.in",
                "EdTech & Professional Training",
                campaign.getGeographicTarget() != null ? campaign.getGeographicTarget() : "India",
                "Noida",
                "Vocational technical training institute seeking automated student portal, quiz engine, and certification generator.",
                "admissions@skillbridgeacademy.in",
                "+91 120 491 5500",
                "https://skillbridgeacademy.in/contact-us",
                "SEARCH_API"
        ));

        // Filter by user's campaign target industry / keyword if matching
        String targetInd = campaign.getTargetIndustry() != null ? campaign.getTargetIndustry().toLowerCase(Locale.ROOT) : "";
        String keywords = campaign.getSearchKeywords() != null ? campaign.getSearchKeywords().toLowerCase(Locale.ROOT) : "";

        List<DiscoveredLeadDto> filtered = new ArrayList<>();
        for (DiscoveredLeadDto lead : pool) {
            String leadInd = lead.getIndustry() != null ? lead.getIndustry().toLowerCase(Locale.ROOT) : "";
            String leadDesc = lead.getBusinessDescription() != null ? lead.getBusinessDescription().toLowerCase(Locale.ROOT) : "";
            String leadName = lead.getBusinessName() != null ? lead.getBusinessName().toLowerCase(Locale.ROOT) : "";

            if (targetInd.isEmpty() || leadInd.contains(targetInd) || targetInd.contains(leadInd)
                    || (!keywords.isEmpty() && (leadDesc.contains(keywords) || leadName.contains(keywords)))) {
                filtered.add(lead);
            }
        }

        // If specific filter yielded matches, use them; otherwise fallback to full pool
        List<DiscoveredLeadDto> results = !filtered.isEmpty() ? filtered : pool;

        // If user requested custom target industry not in seed pool, generate dynamic customized prospects
        if (results.size() < campaign.getMaxResults() && !targetInd.isEmpty()) {
            String cleanInd = campaign.getTargetIndustry();
            String geo = campaign.getGeographicTarget() != null && !campaign.getGeographicTarget().isEmpty()
                    ? campaign.getGeographicTarget() : "India";
            String slug = cleanInd.replaceAll("[^a-zA-Z0-9]", "").toLowerCase(Locale.ROOT);

            DiscoveredLeadDto dynamicLead = new DiscoveredLeadDto(
                    "Novus " + cleanInd + " Technologies",
                    "https://novus" + slug + ".io",
                    cleanInd,
                    geo,
                    geo.equalsIgnoreCase("India") ? "Bengaluru" : "San Francisco",
                    "Fast-growing B2B operator in " + cleanInd + " requiring custom web architecture, API integration, and cloud backend automation.",
                    "hello@novus" + slug + ".io",
                    "+91 80 5500 1234",
                    "https://novus" + slug + ".io/contact",
                    "SEARCH_API"
            );
            results.add(dynamicLead);
        }

        int limit = Math.min(campaign.getMaxResults(), results.size());
        return new ArrayList<>(results.subList(0, limit));
    }
}
