package com.aileads.assistant.config;

import com.aileads.assistant.common.ApiResponse;
import com.aileads.assistant.outreach.SendingPolicyValidator;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/settings")
public class SettingsController {

    private final SendingPolicyValidator policyValidator;

    @Value("${app.ai-service.base-url:http://localhost:8001}")
    private String aiServiceUrl;

    public SettingsController(SendingPolicyValidator policyValidator) {
        this.policyValidator = policyValidator;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSettings() {
        Map<String, Object> data = new HashMap<>();
        data.put("dailyOutreachLimit", policyValidator.getDailyLimit());
        data.put("sendingMode", policyValidator.getDefaultMode());
        data.put("aiServiceUrl", aiServiceUrl);
        data.put("version", "1.0.0");
        data.put("environment", "production-ready");
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateSettings(@RequestBody Map<String, Object> body) {
        if (body.containsKey("dailyOutreachLimit")) {
            int limit = ((Number) body.get("dailyOutreachLimit")).intValue();
            policyValidator.setDailyLimit(limit);
        }
        if (body.containsKey("sendingMode")) {
            policyValidator.setDefaultMode((String) body.get("sendingMode"));
        }
        return getSettings();
    }
}

