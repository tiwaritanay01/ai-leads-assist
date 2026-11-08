package com.aileads.assistant.campaigns;

import com.aileads.assistant.common.ApiResponse;
import com.aileads.assistant.common.Exceptions;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/campaigns")
public class CampaignController {

    private final CampaignRepository campaignRepository;

    public CampaignController(CampaignRepository campaignRepository) {
        this.campaignRepository = campaignRepository;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Campaign>>> getAllCampaigns() {
        return ResponseEntity.ok(ApiResponse.ok(campaignRepository.findAll()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Campaign>> createCampaign(@RequestBody Campaign campaign) {
        Campaign saved = campaignRepository.save(campaign);
        return ResponseEntity.ok(ApiResponse.ok("Campaign created", saved));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<Campaign>> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new Exceptions.ResourceNotFoundException("Campaign not found: " + id));

        String statusStr = body.get("status");
        campaign.setStatus(Campaign.CampaignStatus.valueOf(statusStr.toUpperCase()));
        return ResponseEntity.ok(ApiResponse.ok("Campaign status updated", campaignRepository.save(campaign)));
    }
}

