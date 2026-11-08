package com.aileads.assistant.business;

import com.aileads.assistant.common.Exceptions;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Service
public class BusinessService {

    private final BusinessProfileRepository profileRepo;
    private final ServiceOfferingRepository serviceRepo;
    private final ServicePricingRepository pricingRepo;
    private final ProjectPortfolioRepository projectRepo;

    public BusinessService(
            BusinessProfileRepository profileRepo,
            ServiceOfferingRepository serviceRepo,
            ServicePricingRepository pricingRepo,
            ProjectPortfolioRepository projectRepo
    ) {
        this.profileRepo = profileRepo;
        this.serviceRepo = serviceRepo;
        this.pricingRepo = pricingRepo;
        this.projectRepo = projectRepo;
    }

    @PostConstruct
    public void seedInitialKnowledgeBase() {
        // 1. Seed Business Profile
        if (profileRepo.count() == 0) {
            BusinessProfile profile = new BusinessProfile();
            profileRepo.save(profile);
        }

        // 2. Seed 7 Service Catalogue Records
        if (serviceRepo.count() == 0) {
            createServiceWithPricing(
                    "Full-stack web development",
                    "React & Next.js, Angular 15-20, responsive business applications, admin dashboards, customer portals, authentication & complete integration.",
                    "React, Next.js, Angular, TypeScript, Tailwind CSS, REST APIs",
                    BigDecimal.valueOf(2500),
                    BigDecimal.valueOf(8500),
                    ServicePricing.PricingModel.MILESTONE,
                    "3-5 weeks",
                    "Custom responsive UI, JWT auth, database integration, admin dashboard, deployment setup."
            );

            createServiceWithPricing(
                    "SaaS product development",
                    "MVP development, multi-role applications, subscription-ready architecture, product dashboards, database design, deployment & maintenance.",
                    "Next.js, Spring Boot, PostgreSQL, Docker, Stripe, Redis",
                    BigDecimal.valueOf(4500),
                    BigDecimal.valueOf(15000),
                    ServicePricing.PricingModel.MILESTONE,
                    "6-10 weeks",
                    "Multi-tenant data models, billing webhooks, role-based controls, analytics telemetry, CI/CD pipeline."
            );

            createServiceWithPricing(
                    "Backend and API engineering",
                    "Java, Spring Boot, Python, FastAPI, Node.js, REST APIs, JWT authentication, RBAC, WebSocket communication, database architecture.",
                    "Java, Spring Boot, Python, FastAPI, Node.js, PostgreSQL, WebSockets",
                    BigDecimal.valueOf(2000),
                    BigDecimal.valueOf(7000),
                    ServicePricing.PricingModel.MILESTONE,
                    "2-4 weeks",
                    "High-performance REST APIs, database migrations, connection pooling, OpenAPI spec, unit & integration tests."
            );

            createServiceWithPricing(
                    "AI and automation",
                    "LLM integration, Ollama & local LLM workflows, intelligent document processing, OCR automation, workflow automation, AI-assisted business apps.",
                    "Python, Ollama, LangChain, OpenCV, Tesseract, FastAPI",
                    BigDecimal.valueOf(3000),
                    BigDecimal.valueOf(9500),
                    ServicePricing.PricingModel.MILESTONE,
                    "3-6 weeks",
                    "Custom RAG pipelines, local LLM orchestration, structured document parsers, automated processing queues."
            );

            createServiceWithPricing(
                    "Data analytics",
                    "Python, Pandas, NumPy, OpenCV, Tesseract, machine learning workflows, data extraction and automated reporting.",
                    "Python, Pandas, NumPy, Scikit-learn, OpenCV, Matplotlib",
                    BigDecimal.valueOf(1800),
                    BigDecimal.valueOf(6000),
                    ServicePricing.PricingModel.FIXED,
                    "2-4 weeks",
                    "ETL pipelines, data cleaning scripts, statistical models, interactive visual dashboards."
            );

            createServiceWithPricing(
                    "Business automation",
                    "Document processing, reporting systems, operational dashboards, process optimization, third-party API integrations.",
                    "Node.js, Python, PostgreSQL, Webhooks, Cron schedulers",
                    BigDecimal.valueOf(1500),
                    BigDecimal.valueOf(5000),
                    ServicePricing.PricingModel.FIXED,
                    "1-3 weeks",
                    "End-to-end task automation, error notification webhooks, automated PDF/Excel reports, CRM integrations."
            );

            createServiceWithPricing(
                    "Technical consulting and documentation",
                    "Software architecture, technical research, project proposals, business presentations, technical documentation, product planning.",
                    "System Architecture, UML, OpenAPI, Markdown, Tech Strategy",
                    BigDecimal.valueOf(1200),
                    BigDecimal.valueOf(4000),
                    ServicePricing.PricingModel.HOURLY,
                    "1-2 weeks",
                    "Architecture decision records (ADRs), interactive system diagrams, technical audit report, sprint execution roadmap."
            );
        }

        // 3. Seed 4 Verified Projects
        if (projectRepo.count() == 0) {
            projectRepo.save(new ProjectPortfolio(
                    "Telehealth Application",
                    "Full-featured telemedicine consultation platform featuring patient records, real-time consultation rooms, and doctor scheduling.",
                    "Angular, Spring Boot, JWT, WebSockets, LiveKit, PostgreSQL",
                    "Real-time bidirectional video streaming, encrypted patient records, WebSockets chat, AI-assisted consultation notes.",
                    "https://github.com/tiwaritanay01/aarogyaNow"
            ));

            projectRepo.save(new ProjectPortfolio(
                    "OCR Result Analytics Platform",
                    "Intelligent tabular document processing and analytics engine parsing complex examination and score transcripts.",
                    "Python, Tesseract, OpenCV, Pandas, NumPy, FastAPI",
                    "Morphological text coordinate segmentation, noise filtering, tabular data alignment, automated statistical reporting.",
                    "https://github.com/tiwaritanay01/ocr_Scanned_pdf_extract-text-and-smtp"
            ));

            projectRepo.save(new ProjectPortfolio(
                    "Quantitative Finance Research Tool",
                    "Alpha discovery and backtesting simulation suite for mathematical hypothesis evaluation and financial signal processing.",
                    "Python, SQLite, SQLAlchemy, Typer, Ollama, WorldQuant BRAIN APIs",
                    "AST lag validation, financial data simulation cluster polling, alpha lineage tracking, local LLM hypothesis exploration.",
                    "https://github.com/tiwaritanay01/alpha_mining_IQC"
            ));

            projectRepo.save(new ProjectPortfolio(
                    "WaterFlow OS",
                    "Municipal water distribution optimization and hydraulic routing network management platform.",
                    "React, Node.js, FastAPI, Google OR-Tools, PostGIS",
                    "Geospatial network mapping, constrained route optimization, valve scheduling, and pressure anomaly alerts.",
                    "https://github.com/tiwaritanay01/WaterFlow_OS"
            ));
        }
    }

    private void createServiceWithPricing(
            String name, String desc, String tech,
            BigDecimal minPrice, BigDecimal maxPrice,
            ServicePricing.PricingModel model, String duration, String deliverables
    ) {
        ServiceOffering service = new ServiceOffering(name, desc, tech);
        service = serviceRepo.save(service);

        ServicePricing pricing = new ServicePricing(service, minPrice, maxPrice, model, duration, deliverables);
        pricing = pricingRepo.save(pricing);

        service.setPricing(pricing);
        serviceRepo.save(service);
    }

    public BusinessProfile getProfile() {
        return profileRepo.findAll().stream().findFirst()
                .orElseGet(() -> profileRepo.save(new BusinessProfile()));
    }

    @Transactional
    public BusinessProfile updateProfile(BusinessProfile updated) {
        BusinessProfile existing = getProfile();
        existing.setDeveloperName(updated.getDeveloperName());
        existing.setBusinessName(updated.getBusinessName());
        existing.setCorePositioning(updated.getCorePositioning());
        existing.setSupportingPositioning(updated.getSupportingPositioning());
        existing.setPublicEmail(updated.getPublicEmail());
        existing.setPublicPhone(updated.getPublicPhone());
        existing.setWebsiteUrl(updated.getWebsiteUrl());
        existing.setGithubUrl(updated.getGithubUrl());
        existing.setLinkedinUrl(updated.getLinkedinUrl());
        existing.setCurrency(updated.getCurrency());
        existing.setUpdatedAt(Instant.now());
        return profileRepo.save(existing);
    }

    public List<ServiceOffering> getAllServices() {
        return serviceRepo.findAll();
    }

    public ServiceOffering getServiceById(Long id) {
        return serviceRepo.findById(id)
                .orElseThrow(() -> new Exceptions.ResourceNotFoundException("Service not found with id: " + id));
    }

    @Transactional
    public ServiceOffering updateService(Long id, ServiceOffering updated) {
        ServiceOffering existing = getServiceById(id);
        existing.setName(updated.getName());
        existing.setDescription(updated.getDescription());
        existing.setTechnologies(updated.getTechnologies());
        existing.setActive(updated.isActive());
        return serviceRepo.save(existing);
    }

    @Transactional
    public ServicePricing updatePricing(Long serviceId, ServicePricing updated) {
        ServiceOffering service = getServiceById(serviceId);
        ServicePricing pricing = service.getPricing();
        if (pricing == null) {
            pricing = new ServicePricing();
            pricing.setService(service);
        }
        pricing.setMinPrice(updated.getMinPrice());
        pricing.setMaxPrice(updated.getMaxPrice());
        pricing.setPricingModel(updated.getPricingModel());
        pricing.setEstimatedDuration(updated.getEstimatedDuration());
        pricing.setComplexityMultiplier(updated.getComplexityMultiplier());
        pricing.setIncludedDeliverables(updated.getIncludedDeliverables());
        pricing.setExclusions(updated.getExclusions());
        pricing.setPaymentMilestones(updated.getPaymentMilestones());
        pricing.setHourlyRevisionRate(updated.getHourlyRevisionRate());
        pricing.setUpdatedAt(Instant.now());
        return pricingRepo.save(pricing);
    }

    public List<ProjectPortfolio> getAllProjects() {
        return projectRepo.findAll();
    }
}
