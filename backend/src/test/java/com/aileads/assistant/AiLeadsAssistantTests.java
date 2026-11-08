package com.aileads.assistant;

import com.aileads.assistant.auth.AuthDTOs;
import com.aileads.assistant.auth.AuthService;
import com.aileads.assistant.business.BusinessProfile;
import com.aileads.assistant.business.BusinessService;
import com.aileads.assistant.business.ProjectPortfolio;
import com.aileads.assistant.business.ServiceOffering;
import com.aileads.assistant.common.Exceptions;
import com.aileads.assistant.discovery.DiscoveryCampaign;
import com.aileads.assistant.discovery.DiscoveryService;
import com.aileads.assistant.leads.Lead;
import com.aileads.assistant.leads.LeadRepository;
import com.aileads.assistant.leads.LeadStatus;
import com.aileads.assistant.outreach.EmailMessage;
import com.aileads.assistant.outreach.OutreachService;
import com.aileads.assistant.outreach.SendingPolicyValidator;
import com.aileads.assistant.quotations.Quotation;
import com.aileads.assistant.quotations.QuotationService;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@SpringBootTest
@ActiveProfiles("test")
public class AiLeadsAssistantTests {

    @Autowired
    private AuthService authService;

    @Autowired
    private BusinessService businessService;

    @Autowired
    private LeadRepository leadRepository;

    @Autowired
    private DiscoveryService discoveryService;

    @Autowired
    private OutreachService outreachService;

    @Autowired
    private SendingPolicyValidator policyValidator;

    @Autowired
    private QuotationService quotationService;

    @Test
    public void testAuthenticationLifecycle() {
        AuthDTOs.RegisterRequest reg = new AuthDTOs.RegisterRequest();
        reg.setEmail("consultant@studio-tiwari.dev");
        reg.setFullName("Studio Consultant");
        reg.setPassword("Password@123");

        AuthDTOs.AuthResponse res = authService.register(reg);
        Assertions.assertNotNull(res.getAccessToken());
        Assertions.assertNotNull(res.getRefreshToken());
        Assertions.assertEquals("consultant@studio-tiwari.dev", res.getUser().getEmail());

        // Test Login
        AuthDTOs.LoginRequest login = new AuthDTOs.LoginRequest();
        login.setEmail("consultant@studio-tiwari.dev");
        login.setPassword("Password@123");
        AuthDTOs.AuthResponse loginRes = authService.login(login);
        Assertions.assertNotNull(loginRes.getAccessToken());

        // Test Token Refresh
        AuthDTOs.TokenRefreshRequest ref = new AuthDTOs.TokenRefreshRequest();
        ref.setRefreshToken(loginRes.getRefreshToken());
        AuthDTOs.AuthResponse refRes = authService.refreshToken(ref);
        Assertions.assertNotNull(refRes.getAccessToken());
    }

    @Test
    public void testBusinessKnowledgeBaseSeed() {
        BusinessProfile profile = businessService.getProfile();
        Assertions.assertNotNull(profile);
        Assertions.assertEquals("Tanay Tiwari", profile.getDeveloperName());
        Assertions.assertEquals("Studio Tiwari", profile.getBusinessName());
        Assertions.assertTrue(profile.getCorePositioning().contains("digital products"));

        List<ServiceOffering> services = businessService.getAllServices();
        Assertions.assertTrue(services.size() >= 7, "Should seed at least 7 service records");

        List<ProjectPortfolio> projects = businessService.getAllProjects();
        Assertions.assertTrue(projects.size() >= 4, "Should seed 4 verified projects");
        Assertions.assertTrue(projects.stream().anyMatch(p -> p.getTitle().contains("Telehealth")));
        Assertions.assertTrue(projects.stream().anyMatch(p -> p.getTitle().contains("OCR")));
        Assertions.assertTrue(projects.stream().anyMatch(p -> p.getTitle().contains("Quantitative")));
    }

    @Test
    @Transactional
    public void testDiscoveryCampaignExecution() {
        DiscoveryCampaign campaign = new DiscoveryCampaign(
                "National Medical Diagnostic Centers",
                "Healthcare & Diagnostics",
                "India",
                "Full-stack web development",
                "diagnostics pathology appointments portal",
                5
        );

        DiscoveryCampaign executed = discoveryService.executeCampaign(campaign);
        Assertions.assertEquals(DiscoveryCampaign.CampaignStatus.COMPLETED, executed.getStatus());
        Assertions.assertTrue(executed.getLeadsFound() > 0, "Should discover verified test leads");

        List<Lead> leads = leadRepository.findAll();
        Assertions.assertTrue(leads.size() > 0);
        Assertions.assertTrue(leads.stream().anyMatch(l -> l.getBusinessName().contains("Apex Diagnostic")));
    }

    @Test
    @Transactional
    public void testSendingPolicySuppressionAndQuota() {
        String testEmail = "blocked@unsub-example.com";

        // Suppress email
        outreachService.suppressRecipient(testEmail, "UNSUBSCRIBE");

        // Validate that policy blocks sending
        Assertions.assertThrows(Exceptions.PolicyViolationException.class, () -> {
            policyValidator.validateCanSend(testEmail);
        });

        // Test daily quota
        int originalLimit = policyValidator.getDailyLimit();
        try {
            policyValidator.setDailyLimit(0); // Quota exhausted immediately
            Assertions.assertThrows(Exceptions.PolicyViolationException.class, () -> {
                policyValidator.validateCanSend("allowed@fresh-domain.com");
            });
        } finally {
            policyValidator.setDailyLimit(originalLimit);
        }
    }

    @Test
    @Transactional
    public void testQuotationGenerationAndPdfExport() throws Exception {
        Lead lead = new Lead("Apex Diagnostic Centers", "https://apexdiagnostics.in", "Healthcare", "contact@apexdiagnostics.in", "SEARCH_API");
        lead = leadRepository.save(lead);

        String brief = "We require a complete patient diagnostics portal with JWT authentication, test appointment scheduling with calendar slots, and online payment processing.";
        Quotation quotation = quotationService.createFromBrief(lead.getId(), "Apex Diagnostics Management", brief, "Full-stack web development");

        Assertions.assertNotNull(quotation.getQuotationNumber());
        Assertions.assertTrue(quotation.getTotalAmount().doubleValue() > 0);
        Assertions.assertTrue(quotation.getItems().size() >= 3);
        Assertions.assertEquals(LeadStatus.QUOTATION_SENT, lead.getLeadStatus());

        // Test PDF generation
        byte[] pdfBytes = quotationService.getPdf(quotation.getId());
        Assertions.assertNotNull(pdfBytes);
        Assertions.assertTrue(pdfBytes.length > 1000, "PDF should be a substantial binary document");

        String pdfHeader = new String(pdfBytes, 0, 4);
        Assertions.assertEquals("%PDF", pdfHeader, "Must be valid PDF document starting with %PDF");
    }
}

