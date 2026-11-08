package com.aileads.assistant.outreach;

import com.aileads.assistant.leads.Lead;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface EmailMessageRepository extends JpaRepository<EmailMessage, Long> {
    List<EmailMessage> findByLeadOrderByCreatedAtDesc(Lead lead);
    Optional<EmailMessage> findByGmailMessageId(String messageId);
    Optional<EmailMessage> findByGmailThreadId(String threadId);
    boolean existsByRecipientEmailAndStatus(String recipientEmail, OutreachStatus status);

    @Query("SELECT COUNT(m) FROM EmailMessage m WHERE m.status = :status AND m.sentAt >= :since")
    long countSentSince(@Param("status") OutreachStatus status, @Param("since") Instant since);

    @Query("SELECT COUNT(m) FROM EmailMessage m WHERE m.status = :status AND m.recipientEmail LIKE %:domain% AND m.sentAt >= :since")
    long countSentToDomainSince(@Param("status") OutreachStatus status, @Param("domain") String domain, @Param("since") Instant since);
}

