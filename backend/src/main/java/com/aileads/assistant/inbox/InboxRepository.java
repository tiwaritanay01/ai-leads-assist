package com.aileads.assistant.inbox;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface InboxRepository extends JpaRepository<InboxThread, Long> {
    Optional<InboxThread> findByThreadId(String threadId);
    List<InboxThread> findAllByOrderByLastMessageTimestampDesc();
}

