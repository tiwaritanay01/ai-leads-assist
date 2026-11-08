package com.aileads.assistant.discovery;

import com.aileads.assistant.common.ApiResponse;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/discovery")
public class DiscoveryController {

    private final DiscoveryService discoveryService;
    private final CsvImportService csvImportService;

    public DiscoveryController(DiscoveryService discoveryService, CsvImportService csvImportService) {
        this.discoveryService = discoveryService;
        this.csvImportService = csvImportService;
    }

    @PostMapping("/campaigns")
    public ResponseEntity<ApiResponse<DiscoveryCampaign>> runCampaign(@RequestBody DiscoveryCampaign campaign) {
        DiscoveryCampaign executed = discoveryService.executeCampaign(campaign);
        return ResponseEntity.ok(ApiResponse.ok("Discovery campaign completed", executed));
    }

    @GetMapping("/campaigns")
    public ResponseEntity<ApiResponse<List<DiscoveryCampaign>>> listCampaigns() {
        return ResponseEntity.ok(ApiResponse.ok(discoveryService.getAllCampaigns()));
    }

    @PostMapping(value = "/import-csv", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<CsvImportService.CsvImportResult>> importCsv(@RequestParam("file") MultipartFile file) {
        try {
            CsvImportService.CsvImportResult result = csvImportService.importCsv(file.getInputStream());
            return ResponseEntity.ok(ApiResponse.ok("CSV processed: " + result.getImportedCount() + " leads imported", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to read CSV: " + e.getMessage()));
        }
    }
}

