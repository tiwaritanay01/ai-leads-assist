package com.aileads.assistant.quotations;

import com.aileads.assistant.leads.Lead;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface QuotationRepository extends JpaRepository<Quotation, Long> {
    Optional<Quotation> findByQuotationNumber(String quotationNumber);
    List<Quotation> findByLeadOrderByCreatedAtDesc(Lead lead);
    List<Quotation> findAllByOrderByCreatedAtDesc();

    @Query("SELECT COALESCE(SUM(q.totalAmount), 0) FROM Quotation q WHERE q.status = 'ACCEPTED'")
    BigDecimal sumWonRevenue();

    @Query("SELECT COALESCE(SUM(q.totalAmount), 0) FROM Quotation q WHERE q.status IN ('APPROVED', 'SENT', 'REVIEW_REQUIRED')")
    BigDecimal sumPipelineValue();
}

