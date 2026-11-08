package com.aileads.assistant.inbox;

import com.aileads.assistant.common.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/inbox")
public class InboxController {

    private final InboxService inboxService;

    public InboxController(InboxService inboxService) {
        this.inboxService = inboxService;
    }

    @GetMapping("/threads")
    public ResponseEntity<ApiResponse<List<InboxThread>>> getAllThreads() {
        return ResponseEntity.ok(ApiResponse.ok(inboxService.getAllThreads()));
    }

    @PostMapping("/simulate-reply")
    public ResponseEntity<ApiResponse<InboxThread>> simulateIncomingReply(@RequestBody Map<String, String> body) {
        String threadId = body.getOrDefault("threadId", "thread_" + System.currentTimeMillis());
        String senderEmail = body.get("senderEmail");
        String subject = body.get("subject");
        String messageBody = body.get("body");

        InboxThread processed = inboxService.processIncomingReply(threadId, senderEmail, subject, messageBody);
        return ResponseEntity.ok(ApiResponse.ok("Reply processed and classified", processed));
    }

    @PatchMapping("/threads/{id}/read")
    public ResponseEntity<ApiResponse<InboxThread>> markRead(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(inboxService.markAsRead(id)));
    }
}

