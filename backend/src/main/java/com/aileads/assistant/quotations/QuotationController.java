package com.aileads.assistant.quotations;

import com.aileads.assistant.common.ApiResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/quotations")
public class QuotationController {

    private final QuotationService quotationService;

    public QuotationController(QuotationService quotationService) {
        this.quotationService = quotationService;
    }

    @PostMapping("/generate")
    public ResponseEntity<ApiResponse<Quotation>> generateQuotation(@RequestBody Map<String, Object> body) {
        Long leadId = body.get("leadId") != null ? ((Number) body.get("leadId")).longValue() : null;
        String clientName = (String) body.getOrDefault("clientName", "Prospective Client");
        String brief = (String) body.getOrDefault("projectBrief", "Web application redevelopment with client portal.");
        String serviceType = (String) body.getOrDefault("serviceType", "Full-stack web development");

        Quotation quotation = quotationService.createFromBrief(leadId, clientName, brief, serviceType);
        return ResponseEntity.ok(ApiResponse.ok("Quotation generated successfully", quotation));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Quotation>>> getAllQuotations() {
        return ResponseEntity.ok(ApiResponse.ok(quotationService.getAllQuotations()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Quotation>> getQuotation(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(quotationService.getById(id)));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<Quotation>> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String statusStr = body.get("status");
        QuotationStatus status = QuotationStatus.valueOf(statusStr.toUpperCase());
        return ResponseEntity.ok(ApiResponse.ok("Quotation status updated", quotationService.updateStatus(id, status)));
    }

    @GetMapping("/{id}/pdf")
    public ResponseEntity<byte[]> downloadPdf(@PathVariable Long id) throws Exception {
        Quotation quotation = quotationService.getById(id);
        byte[] pdfBytes = quotationService.getPdf(id);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + quotation.getQuotationNumber() + ".pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }
}

