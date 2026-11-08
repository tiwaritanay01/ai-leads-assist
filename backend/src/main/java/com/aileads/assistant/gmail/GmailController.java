package com.aileads.assistant.gmail;

import com.aileads.assistant.common.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/integrations/google")
public class GmailController {

    private final GmailService gmailService;

    public GmailController(GmailService gmailService) {
        this.gmailService = gmailService;
    }

    @GetMapping("/connect-url")
    public ResponseEntity<ApiResponse<Map<String, String>>> getConnectUrl() {
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "url", gmailService.getAuthorizationUrl(),
                "mockMode", String.valueOf(gmailService.isMockMode())
        )));
    }

    @GetMapping("/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStatus() {
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "connected", gmailService.isConnected(),
                "mockMode", gmailService.isMockMode(),
                "provider", "Gmail API (OAuth 2.0)"
        )));
    }

    @GetMapping("/callback")
    public ResponseEntity<ApiResponse<Map<String, Object>>> handleCallback(@RequestParam(required = false, defaultValue = "mock_code") String code) {
        GmailTokenRecord token = gmailService.handleOAuthCallback(code);
        return ResponseEntity.ok(ApiResponse.ok("Google account successfully connected", Map.of(
                "connected", true,
                "userEmail", token.getUserEmail()
        )));
    }

    @PostMapping("/disconnect")
    public ResponseEntity<ApiResponse<Void>> disconnect() {
        gmailService.disconnect();
        return ResponseEntity.ok(ApiResponse.ok("Gmail integration disconnected", null));
    }
}

