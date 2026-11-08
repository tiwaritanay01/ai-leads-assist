package com.aileads.assistant.business;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ProjectPortfolioRepository extends JpaRepository<ProjectPortfolio, Long> {
    Optional<ProjectPortfolio> findByTitle(String title);
}

