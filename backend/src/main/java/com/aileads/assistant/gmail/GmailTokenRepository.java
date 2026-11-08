package com.aileads.assistant.gmail;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface GmailTokenRepository extends JpaRepository<GmailTokenRecord, Long> {
    Optional<GmailTokenRecord> findByUserEmail(String userEmail);
    Optional<GmailTokenRecord> findFirstByConnectedTrue();
}

