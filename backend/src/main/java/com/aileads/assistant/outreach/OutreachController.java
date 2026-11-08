package com.aileads.assistant.outreach;

import com.aileads.assistant.common.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/outreach")
public class OutreachController {

    private final OutreachService outreachService;

    public OutreachController(OutreachService outreachService) {
        this.outreachService = outreachService;
    }

    @PostMapping("/leads/{leadId}/generate")
    public ResponseEntity<ApiResponse<EmailMessage>> generateDraft(
            @PathVariable Long leadId,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String tone = body != null ? body.get("tone") : "professional";
        String project = body != null ? body.get("portfolio_project") : null;
        EmailMessage msg = outreachService.generateDraft(leadId, tone, project);
        return ResponseEntity.ok(ApiResponse.ok("Outreach draft generated successfully", msg));
    }

    @PostMapping("/messages/{id}/create-draft")
    public ResponseEntity<ApiResponse<EmailMessage>> createGmailDraft(@PathVariable Long id) {
        EmailMessage msg = outreachService.syncToGmailDraft(id);
        return ResponseEntity.ok(ApiResponse.ok("Gmail draft created", msg));
    }

    @PostMapping("/messages/{id}/send")
    public ResponseEntity<ApiResponse<EmailMessage>> sendEmail(@PathVariable Long id) {
        EmailMessage msg = outreachService.sendEmail(id);
        return ResponseEntity.ok(ApiResponse.ok("Email sent successfully via Gmail API", msg));
    }

    @GetMapping("/messages")
    public ResponseEntity<ApiResponse<List<EmailMessage>>> getAllMessages() {
        return ResponseEntity.ok(ApiResponse.ok(outreachService.getAllMessages()));
    }

    @GetMapping("/leads/{leadId}/messages")
    public ResponseEntity<ApiResponse<List<EmailMessage>>> getLeadMessages(@PathVariable Long leadId) {
        return ResponseEntity.ok(ApiResponse.ok(outreachService.getMessagesForLead(leadId)));
    }

    @PostMapping("/suppress")
    public ResponseEntity<ApiResponse<Void>> suppressEmail(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String reason = body.getOrDefault("reason", "MANUAL_BLOCK");
        outreachService.suppressRecipient(email, reason);
        return ResponseEntity.ok(ApiResponse.ok("Recipient added to suppression list", null));
    }
}

