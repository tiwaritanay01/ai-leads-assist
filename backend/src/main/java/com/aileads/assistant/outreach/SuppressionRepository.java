package com.aileads.assistant.outreach;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface SuppressionRepository extends JpaRepository<SuppressionRecord, Long> {
    boolean existsByEmail(String email);
    Optional<SuppressionRecord> findByEmail(String email);
}

