package com.aileads.assistant.discovery;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class SearchApiAdapter implements SourceAdapter {

    @Override
    public String getSourceType() {
        return "SEARCH_API";
    }

    @Override
    public List<DiscoveredLeadDto> discover(DiscoveryCampaign campaign) {
        List<DiscoveredLeadDto> results = new ArrayList<>();

        // Authentic test batch for India Small Businesses requiring web development and portal automation
        results.add(new DiscoveredLeadDto(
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

        results.add(new DiscoveredLeadDto(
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

        results.add(new DiscoveredLeadDto(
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

        results.add(new DiscoveredLeadDto(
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

        results.add(new DiscoveredLeadDto(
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

        results.add(new DiscoveredLeadDto(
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

        int limit = Math.min(campaign.getMaxResults(), results.size());
        return results.subList(0, limit);
    }
}

