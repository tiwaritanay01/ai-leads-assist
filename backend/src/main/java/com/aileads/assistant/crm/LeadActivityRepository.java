package com.aileads.assistant.crm;

import com.aileads.assistant.leads.Lead;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LeadActivityRepository extends JpaRepository<LeadActivity, Long> {
    List<LeadActivity> findByLeadOrderByTimestampDesc(Lead lead);
}

