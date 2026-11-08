package com.aileads.assistant.followups;

import com.aileads.assistant.leads.Lead;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.List;

public interface FollowUpRepository extends JpaRepository<FollowUpJob, Long> {
    List<FollowUpJob> findByStatusAndScheduledForBefore(FollowUpJob.FollowUpStatus status, Instant before);
    List<FollowUpJob> findByLeadAndStatus(Lead lead, FollowUpJob.FollowUpStatus status);
    List<FollowUpJob> findAllByOrderByScheduledForAsc();
}

