package com.aileads.assistant.leads;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface LeadRepository extends JpaRepository<Lead, Long> {
    Optional<Lead> findByWebsite(String website);
    Optional<Lead> findByPrimaryEmail(String primaryEmail);
    boolean existsByWebsite(String website);
    boolean existsByPrimaryEmail(String primaryEmail);

    @Query("SELECT l FROM Lead l WHERE " +
           "(:status IS NULL OR l.leadStatus = :status) AND " +
           "(:priority IS NULL OR l.qualificationPriority = :priority) AND " +
           "(:source IS NULL OR l.source = :source) AND " +
           "(:search IS NULL OR LOWER(l.businessName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           " LOWER(l.industry) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           " LOWER(l.primaryEmail) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Lead> searchLeads(
            @Param("status") LeadStatus status,
            @Param("priority") String priority,
            @Param("source") String source,
            @Param("search") String search,
            Pageable pageable
    );

    List<Lead> findByLeadStatus(LeadStatus status);
    List<Lead> findByQualificationPriority(String priority);

    long countByLeadStatus(LeadStatus status);
}

