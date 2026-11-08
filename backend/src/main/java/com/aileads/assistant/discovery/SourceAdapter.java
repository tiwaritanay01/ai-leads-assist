package com.aileads.assistant.discovery;

import java.util.List;

public interface SourceAdapter {
    String getSourceType();
    List<DiscoveredLeadDto> discover(DiscoveryCampaign campaign);
}

