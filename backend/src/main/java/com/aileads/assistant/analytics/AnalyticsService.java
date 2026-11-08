package com.aileads.assistant.analytics;

import com.aileads.assistant.inbox.InboxRepository;
import com.aileads.assistant.leads.Lead;
import com.aileads.assistant.leads.LeadRepository;
import com.aileads.assistant.leads.LeadStatus;
import com.aileads.assistant.outreach.EmailMessageRepository;
import com.aileads.assistant.outreach.OutreachStatus;
import com.aileads.assistant.quotations.QuotationRepository;
import com.aileads.assistant.quotations.QuotationStatus;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    private final LeadRepository leadRepository;
    private final EmailMessageRepository messageRepository;
    private final InboxRepository inboxRepository;
    private final QuotationRepository quotationRepository;

    public AnalyticsService(
            LeadRepository leadRepository,
            EmailMessageRepository messageRepository,
            InboxRepository inboxRepository,
            QuotationRepository quotationRepository
    ) {
        this.leadRepository = leadRepository;
        this.messageRepository = messageRepository;
        this.inboxRepository = inboxRepository;
        this.quotationRepository = quotationRepository;
    }

    public AnalyticsDTOs.DashboardOverview getOverviewMetrics() {
        AnalyticsDTOs.DashboardOverview overview = new AnalyticsDTOs.DashboardOverview();

        List<Lead> leads = leadRepository.findAll();
        overview.setTotalLeads(leads.size());

        long qualified = leads.stream().filter(l -> l.getQualificationScore() != null && l.getQualificationScore() >= 60).count();
        overview.setQualifiedLeads(qualified);

        long highPriority = leads.stream().filter(l -> "HIGH".equalsIgnoreCase(l.getQualificationPriority())).count();
        overview.setHighPriorityLeads(highPriority);

        long sent = messageRepository.countSentSince(OutreachStatus.SENT, Instant.now().minus(365, ChronoUnit.DAYS));
        overview.setOutreachSent(sent);

        long replies = inboxRepository.count();
        overview.setRepliesReceived(replies);

        long interested = leads.stream().filter(l -> l.getLeadStatus() == LeadStatus.INTERESTED).count();
        overview.setInterestedProspects(interested);

        long activeQuotations = quotationRepository.findAll().stream()
                .filter(q -> q.getStatus() != QuotationStatus.EXPIRED && q.getStatus() != QuotationStatus.REJECTED)
                .count();
        overview.setActiveQuotations(activeQuotations);

        long won = leads.stream().filter(l -> l.getLeadStatus() == LeadStatus.WON).count();
        overview.setWonOpportunities(won);

        BigDecimal wonRevenue = quotationRepository.sumWonRevenue();
        overview.setWonRevenue(wonRevenue);

        BigDecimal pipeline = quotationRepository.sumPipelineValue();
        overview.setEstimatedPipelineValue(pipeline);

        // Distributions
        Map<String, Long> statusDist = leads.stream()
                .collect(Collectors.groupingBy(l -> l.getLeadStatus().name(), Collectors.counting()));
        overview.setStatusDistribution(statusDist);

        Map<String, Long> priorityDist = leads.stream()
                .collect(Collectors.groupingBy(Lead::getQualificationPriority, Collectors.counting()));
        overview.setPriorityDistribution(priorityDist);

        return overview;
    }
}
