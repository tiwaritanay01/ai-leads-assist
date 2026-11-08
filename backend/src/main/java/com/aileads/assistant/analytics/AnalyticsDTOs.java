package com.aileads.assistant.analytics;

import java.math.BigDecimal;
import java.util.Map;

public class AnalyticsDTOs {
    public static class DashboardOverview {
        private long totalLeads;
        private long qualifiedLeads;
        private long highPriorityLeads;
        private long outreachSent;
        private long repliesReceived;
        private long interestedProspects;
        private long activeQuotations;
        private long wonOpportunities;
        private BigDecimal estimatedPipelineValue;
        private BigDecimal wonRevenue;

        private Map<String, Long> statusDistribution;
        private Map<String, Long> priorityDistribution;

        public DashboardOverview() {}

        public long getTotalLeads() { return totalLeads; }
        public void setTotalLeads(long totalLeads) { this.totalLeads = totalLeads; }
        public long getQualifiedLeads() { return qualifiedLeads; }
        public void setQualifiedLeads(long qualifiedLeads) { this.qualifiedLeads = qualifiedLeads; }
        public long getHighPriorityLeads() { return highPriorityLeads; }
        public void setHighPriorityLeads(long highPriorityLeads) { this.highPriorityLeads = highPriorityLeads; }
        public long getOutreachSent() { return outreachSent; }
        public void setOutreachSent(long outreachSent) { this.outreachSent = outreachSent; }
        public long getRepliesReceived() { return repliesReceived; }
        public void setRepliesReceived(long repliesReceived) { this.repliesReceived = repliesReceived; }
        public long getInterestedProspects() { return interestedProspects; }
        public void setInterestedProspects(long interestedProspects) { this.interestedProspects = interestedProspects; }
        public long getActiveQuotations() { return activeQuotations; }
        public void setActiveQuotations(long activeQuotations) { this.activeQuotations = activeQuotations; }
        public long getWonOpportunities() { return wonOpportunities; }
        public void setWonOpportunities(long wonOpportunities) { this.wonOpportunities = wonOpportunities; }
        public BigDecimal getEstimatedPipelineValue() { return estimatedPipelineValue; }
        public void setEstimatedPipelineValue(BigDecimal estimatedPipelineValue) { this.estimatedPipelineValue = estimatedPipelineValue; }
        public BigDecimal getWonRevenue() { return wonRevenue; }
        public void setWonRevenue(BigDecimal wonRevenue) { this.wonRevenue = wonRevenue; }
        public Map<String, Long> getStatusDistribution() { return statusDistribution; }
        public void setStatusDistribution(Map<String, Long> statusDistribution) { this.statusDistribution = statusDistribution; }
        public Map<String, Long> getPriorityDistribution() { return priorityDistribution; }
        public void setPriorityDistribution(Map<String, Long> priorityDistribution) { this.priorityDistribution = priorityDistribution; }
    }
}

