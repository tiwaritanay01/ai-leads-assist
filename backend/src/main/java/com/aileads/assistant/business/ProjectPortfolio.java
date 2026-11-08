package com.aileads.assistant.business;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "projects")
public class ProjectPortfolio {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String title;

    @Column(nullable = false, length = 1500)
    private String description;

    @Column(nullable = false)
    private String techStack;

    @Column(nullable = false, length = 1000)
    private String capabilitiesEmphasized;

    private String repositoryUrl;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    public ProjectPortfolio() {}

    public ProjectPortfolio(String title, String description, String techStack, String capabilitiesEmphasized, String repoUrl) {
        this.title = title;
        this.description = description;
        this.techStack = techStack;
        this.capabilitiesEmphasized = capabilitiesEmphasized;
        this.repositoryUrl = repoUrl;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getTechStack() { return techStack; }
    public void setTechStack(String techStack) { this.techStack = techStack; }
    public String getCapabilitiesEmphasized() { return capabilitiesEmphasized; }
    public void setCapabilitiesEmphasized(String capabilitiesEmphasized) { this.capabilitiesEmphasized = capabilitiesEmphasized; }
    public String getRepositoryUrl() { return repositoryUrl; }
    public void setRepositoryUrl(String repositoryUrl) { this.repositoryUrl = repositoryUrl; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

