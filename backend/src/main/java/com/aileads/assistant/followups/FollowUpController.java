package com.aileads.assistant.followups;

import com.aileads.assistant.common.ApiResponse;
import com.aileads.assistant.common.Exceptions;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/followups")
public class FollowUpController {

    private final FollowUpRepository followUpRepository;

    public FollowUpController(FollowUpRepository followUpRepository) {
        this.followUpRepository = followUpRepository;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<FollowUpJob>>> getAllFollowUps() {
        return ResponseEntity.ok(ApiResponse.ok(followUpRepository.findAllByOrderByScheduledForAsc()));
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<FollowUpJob>> cancelFollowUp(@PathVariable Long id) {
        FollowUpJob job = followUpRepository.findById(id)
                .orElseThrow(() -> new Exceptions.ResourceNotFoundException("Follow-up job not found: " + id));
        job.setStatus(FollowUpJob.FollowUpStatus.CANCELLED);
        return ResponseEntity.ok(ApiResponse.ok("Follow-up cancelled", followUpRepository.save(job)));
    }
}

