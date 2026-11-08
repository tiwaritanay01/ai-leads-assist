import re
from typing import Optional, List
from ..schemas.quotation import QuotationExtractionRequest, QuotationExtractionResponse, QuotationScopeModule, MilestoneProposal
from ..providers.base import BaseAIProvider
from ..providers.factory import get_ai_provider

class QuotationExtractor:
    def __init__(self, ai_provider: Optional[BaseAIProvider] = None):
        self.ai = ai_provider or get_ai_provider()

    async def extract(self, req: QuotationExtractionRequest) -> QuotationExtractionResponse:
        brief = req.project_brief.strip()
        lower_brief = brief.lower()

        # Heuristic Feature Breakdown
        modules: List[QuotationScopeModule] = []
        func_reqs: List[str] = []
        non_func_reqs: List[str] = [
            "Sub-200ms API response latency for dashboard operations",
            "Encrypted session storage and OWASP Top-10 compliance",
            "Responsive layout across desktop, tablet, and mobile browsers"
        ]

        # Check for Auth requirement
        if any(term in lower_brief for term in ["login", "auth", "account", "user", "admin", "role", "permission"]):
            modules.append(QuotationScopeModule(
                module_name="Authentication & Role-Based Access Control",
                description="Secure JWT authentication, password hashing, session tokens, and granular permission enforcement.",
                estimated_hours=28,
                complexity="MEDIUM",
                recommended_tech=["Next.js", "Spring Security", "JWT", "PostgreSQL"],
                suggested_features=["User registration & login", "Role permissions", "Password recovery"]
            ))
            func_reqs.append("Secure multi-role authentication (Admin, Staff, Client)")

        # Check for Appointment / Booking requirement
        if any(term in lower_brief for term in ["booking", "appointment", "schedule", "calendar", "reservation"]):
            modules.append(QuotationScopeModule(
                module_name="Scheduling & Booking Engine",
                description="Interactive calendar availability management, conflict prevention, time slot reservation, and automated confirmations.",
                estimated_hours=42,
                complexity="HIGH",
                recommended_tech=["React Big Calendar", "Spring Boot", "PostgreSQL"],
                suggested_features=["Time-slot locking", "Rescheduling flow", "Automated email reminders"]
            ))
            func_reqs.append("Interactive appointment booking and scheduling with real-time slot conflict resolution")

        # Check for Payment requirement
        if any(term in lower_brief for term in ["payment", "stripe", "razorpay", "checkout", "billing", "invoice", "subscription"]):
            modules.append(QuotationScopeModule(
                module_name="Payment Gateway & Invoicing Integration",
                description="Stripe/Razorpay webhook processing, secure checkout flows, payment state verification, and automated invoice generation.",
                estimated_hours=35,
                complexity="HIGH",
                recommended_tech=["Stripe SDK", "Spring Boot Webhooks", "PostgreSQL"],
                suggested_features=["Checkout session creation", "Webhook idempotency", "PDF receipt delivery"]
            ))
            func_reqs.append("Secure online payment processing and automated transaction ledger tracking")

        # Check for Document / OCR requirement
        if any(term in lower_brief for term in ["ocr", "document", "pdf", "scan", "extract", "upload", "verification"]):
            modules.append(QuotationScopeModule(
                module_name="Intelligent Document Processing & OCR Engine",
                description="Automated document upload, OCR text extraction, morphological coordinate analysis, and verification validation.",
                estimated_hours=45,
                complexity="HIGH",
                recommended_tech=["Python", "FastAPI", "OpenCV", "Tesseract / Vision AI"],
                suggested_features=["Multi-format upload (PDF/PNG)", "Field extraction", "Scrutiny comparison"]
            ))
            func_reqs.append("Automated document processing with OCR extraction and validation")

        # Check for Dashboard / Admin requirement
        if any(term in lower_brief for term in ["dashboard", "admin", "panel", "analytics", "reporting", "overview", "crm"]):
            modules.append(QuotationScopeModule(
                module_name="Administrative Command & Analytics Console",
                description="Data management portal featuring live search, multi-criteria filtering, paginated records, and CSV export.",
                estimated_hours=36,
                complexity="MEDIUM",
                recommended_tech=["Next.js 15", "Tailwind CSS", "Spring Data JPA"],
                suggested_features=["Paginated tables", "Real-time metrics", "CSV report export"]
            ))
            func_reqs.append("Comprehensive admin oversight console with real-time reporting")

        # Fallback Core Module if brief was very brief
        if not modules:
            modules.append(QuotationScopeModule(
                module_name="Custom Software Application Core",
                description="End-to-end full-stack software development tailored to the client's operational workflow.",
                estimated_hours=50,
                complexity="MEDIUM",
                recommended_tech=["Next.js", "Spring Boot", "PostgreSQL"],
                suggested_features=["Frontend responsive views", "REST API architecture", "Database schema"]
            ))
            func_reqs.append("Core application workflows and user interfaces")

        total_hours = sum(m.estimated_hours for m in modules)
        estimated_weeks = max(2, (total_hours + 25) // 30)

        title = f"{req.service_type or 'Custom Software'} for {req.client_name}"
        summary = f"Complete turnkey implementation of a scalable, production-ready solution based on client specifications: '{brief[:120]}...'"

        milestones = [
            MilestoneProposal(name="Phase 1: Architecture, Scaffolding & DB Modeling", percentage=25, deliverables="System design, database migrations, base API endpoints, and authentication setup."),
            MilestoneProposal(name="Phase 2: Core Functional Modules & Business Logic", percentage=35, deliverables="Implementation of primary application features and user-facing workflows."),
            MilestoneProposal(name="Phase 3: Integration, Dashboard & Reporting", percentage=25, deliverables="Admin controls, third-party service integration, and telemetry."),
            MilestoneProposal(name="Phase 4: QA, Security Hardening & Deployment Handover", percentage=15, deliverables="End-to-end testing, production deployment, and client handover.")
        ]

        exclusions = [
            "Third-party API subscription costs (e.g., Stripe merchant fees, SMS credits, Cloud hosting)",
            "Native mobile app publishing (iOS App Store / Google Play Store) unless explicitly commissioned"
        ]

        risks = [
            "Delays in acquiring third-party API credentials or domain DNS configuration",
            "Scope creep during feedback iterations without formal change orders"
        ]

        assumptions = [
            "Client will provide timely milestone feedback within 3 business days to maintain project schedule.",
            "Production cloud hosting environment (Render, Vercel, Supabase, or AWS) provided or funded by client."
        ]

        questions = [
            "Do you have existing brand guidelines, color palettes, or UI design mockups?",
            "What is your target launch date or go-live deadline?"
        ]

        return QuotationExtractionResponse(
            project_title=title,
            executive_summary=summary,
            functional_requirements=func_reqs,
            non_functional_requirements=non_func_reqs,
            modules=modules,
            total_estimated_hours=total_hours,
            estimated_duration_weeks=estimated_weeks,
            recommended_tech_stack=["Next.js 15", "TypeScript", "Java Spring Boot", "PostgreSQL", "Docker"],
            suggested_milestones=milestones,
            exclusions=exclusions,
            potential_risks=risks,
            assumptions=assumptions,
            clarifying_questions=questions
        )

