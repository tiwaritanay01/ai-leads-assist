package com.aileads.assistant.business;

import com.aileads.assistant.common.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/business")
public class BusinessController {

    private final BusinessService businessService;

    public BusinessController(BusinessService businessService) {
        this.businessService = businessService;
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<BusinessProfile>> getProfile() {
        return ResponseEntity.ok(ApiResponse.ok(businessService.getProfile()));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<BusinessProfile>> updateProfile(@RequestBody BusinessProfile profile) {
        return ResponseEntity.ok(ApiResponse.ok("Profile updated successfully", businessService.updateProfile(profile)));
    }

    @GetMapping("/services")
    public ResponseEntity<ApiResponse<List<ServiceOffering>>> getAllServices() {
        return ResponseEntity.ok(ApiResponse.ok(businessService.getAllServices()));
    }

    @GetMapping("/services/{id}")
    public ResponseEntity<ApiResponse<ServiceOffering>> getService(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(businessService.getServiceById(id)));
    }

    @PutMapping("/services/{id}")
    public ResponseEntity<ApiResponse<ServiceOffering>> updateService(@PathVariable Long id, @RequestBody ServiceOffering service) {
        return ResponseEntity.ok(ApiResponse.ok("Service updated", businessService.updateService(id, service)));
    }

    @PutMapping("/pricing/{serviceId}")
    public ResponseEntity<ApiResponse<ServicePricing>> updatePricing(@PathVariable Long serviceId, @RequestBody ServicePricing pricing) {
        return ResponseEntity.ok(ApiResponse.ok("Pricing updated", businessService.updatePricing(serviceId, pricing)));
    }

    @GetMapping("/projects")
    public ResponseEntity<ApiResponse<List<ProjectPortfolio>>> getAllProjects() {
        return ResponseEntity.ok(ApiResponse.ok(businessService.getAllProjects()));
    }
}

