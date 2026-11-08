import json
from typing import Optional, Type, TypeVar
from pydantic import BaseModel
from .base import BaseAIProvider

T = TypeVar("T", bound=BaseModel)

class MockAIProvider(BaseAIProvider):
    async def generate_text(self, prompt: str, system_prompt: Optional[str] = None) -> str:
        return f"Mock response for prompt: {prompt[:100]}..."

    async def generate_structured(self, prompt: str, schema: Type[T], system_prompt: Optional[str] = None) -> T:
        schema_name = schema.__name__
        
        if schema_name == "QualificationResponse":
            data = {
                "business_name": "Target Business",
                "total_score": 84,
                "priority": "HIGH",
                "criteria_breakdown": [
                    {
                        "criterion": "Service compatibility",
                        "weight": 30,
                        "score": 27,
                        "weighted_score": 27.0,
                        "rationale": "Strong fit with Next.js web application and backend automation capabilities."
                    },
                    {
                        "criterion": "Identified business opportunity",
                        "weight": 25,
                        "score": 22,
                        "weighted_score": 22.0,
                        "rationale": "Observed missing client portal and slow mobile responsiveness."
                    },
                    {
                        "criterion": "Industry relevance",
                        "weight": 15,
                        "score": 13,
                        "weighted_score": 13.0,
                        "rationale": "High-margin professional services sector with ongoing tech modernization needs."
                    },
                    {
                        "criterion": "Business maturity",
                        "weight": 15,
                        "score": 11,
                        "weighted_score": 11.0,
                        "rationale": "Active commercial presence with visible client roster."
                    },
                    {
                        "criterion": "Verified contact availability",
                        "weight": 15,
                        "score": 11,
                        "weighted_score": 11.0,
                        "rationale": "Direct public business contact email and phone number available."
                    }
                ],
                "summary": "High-priority prospect with an outdated web application and manual client intake workflows.",
                "suggested_service": "Full-stack web development",
                "outreach_angle": "Modernization of client intake workflow to reduce onboarding latency",
                "missing_information": ["Internal tech lead contact", "Specific cloud budget"],
                "confidence": "HIGH"
            }
            return schema.model_validate(data)

        elif schema_name == "OutreachResponse":
            data = {
                "subject": "Modernizing Client Intake at Target Business",
                "opening_line": "Hi Team,",
                "observation": "I noticed while reviewing your client portal that account onboarding still relies on multi-step manual forms.",
                "problem_statement": "Manual customer onboarding creates friction and increases drop-off during peak intake periods.",
                "proposed_solution": "I build responsive, full-stack web applications that automate client verification and streamline data intake.",
                "credibility_point": "Recently engineered an institutional verification platform handling multi-step document scrutiny with zero drop-off.",
                "call_to_action": "Would you be open to a 10-minute introductory call next Tuesday to see if this fits your current roadmap?",
                "signature": "Best regards,\nTanay Tiwari\nFull-Stack Software Engineer & AI Solutions",
                "full_email_body": (
                    "Hi Team,\n\n"
                    "I noticed while reviewing your client portal that account onboarding still relies on multi-step manual forms. "
                    "Manual customer onboarding often creates friction and increases drop-off during peak intake periods.\n\n"
                    "I build responsive, full-stack web applications and backend automation systems that streamline client verification and data intake. "
                    "Recently, I engineered an institutional verification platform handling multi-step document scrutiny with robust security and zero data loss.\n\n"
                    "Would you be open to a 10-minute introductory call next Tuesday to explore whether modernizing your intake portal makes sense right now?\n\n"
                    "Best regards,\nTanay Tiwari\nFull-Stack Software Engineer & AI Solutions"
                )
            }
            return schema.model_validate(data)

        elif schema_name == "ClassificationResponse":
            data = {
                "category": "INTERESTED",
                "confidence": 0.92,
                "reasoning": "Prospect expressed interest in discussing the client portal architecture and suggested meeting next week.",
                "requires_pause_followup": True,
                "suggested_reply_draft": (
                    "Hi,\n\n"
                    "Thank you for getting back to me! I would be delighted to connect. "
                    "Does Thursday at 3:00 PM IST work for a brief 15-minute call, or would Friday morning suit your schedule better?\n\n"
                    "Looking forward to speaking.\n\n"
                    "Best regards,\nTanay Tiwari"
                )
            }
            return schema.model_validate(data)

        elif schema_name == "QuotationExtractionResponse":
            data = {
                "project_title": "Custom Client Portal & Automated Workflow Engine",
                "executive_summary": "Design and development of a secure, responsive client management portal with automated intake, role-based access, and document verification.",
                "functional_requirements": [
                    "User authentication with JWT and role-based permissions (Admin, Client, Reviewer)",
                    "Interactive client onboarding wizard with live field validation",
                    "Document upload and automated verification status tracking",
                    "Real-time notifications and audit log timeline",
                    "Admin management dashboard with CSV export and filtering"
                ],
                "non_functional_requirements": [
                    "Sub-200ms API response latency for dashboard operations",
                    "OWASP top-10 security compliance and encrypted storage",
                    "100% responsive interface across desktop, tablet, and mobile"
                ],
                "modules": [
                    {
                        "module_name": "Authentication & RBAC Core",
                        "description": "Secure registration, login, JWT token rotation, and permission enforcement.",
                        "estimated_hours": 30,
                        "complexity": "MEDIUM",
                        "recommended_tech": ["Next.js", "Spring Boot", "JWT", "PostgreSQL"],
                        "suggested_features": ["Password hashing", "Session management", "Role guardrails"]
                    },
                    {
                        "module_name": "Client Onboarding & Intake Engine",
                        "description": "Multi-step form wizard with real-time schema validation and draft auto-saving.",
                        "estimated_hours": 45,
                        "complexity": "HIGH",
                        "recommended_tech": ["React", "Zod", "Tailwind CSS"],
                        "suggested_features": ["Draft autosave", "Field validation", "File attachment processing"]
                    },
                    {
                        "module_name": "Administrative Command Dashboard",
                        "description": "Centralized oversight console with multi-criteria filtering, search, and audit history.",
                        "estimated_hours": 40,
                        "complexity": "MEDIUM",
                        "recommended_tech": ["Next.js", "Spring Data JPA", "PostgreSQL"],
                        "suggested_features": ["Paginated data table", "Export engine", "Activity timeline"]
                    }
                ],
                "total_estimated_hours": 115,
                "estimated_duration_weeks": 4,
                "recommended_tech_stack": ["Next.js 15", "TypeScript", "Spring Boot 3.4", "PostgreSQL", "Docker"],
                "suggested_milestones": [
                    {"name": "Architecture Design & Core DB Setup", "percentage": 25, "deliverables": "Schema migrations, base APIs, and project scaffolding."},
                    {"name": "Authentication & Client Portal MVP", "percentage": 35, "deliverables": "Working onboarding wizard and client auth."},
                    {"name": "Admin Dashboard & Integrations", "percentage": 25, "deliverables": "Review console, audit logging, and export."},
                    {"name": "Final QA, Testing & Deployment", "percentage": 15, "deliverables": "End-to-end testing, security audits, and production handover."}
                ],
                "exclusions": [
                    "Third-party SMS gateway subscription fees",
                    "Custom mobile app store publishing (native iOS/Android)"
                ],
                "potential_risks": [
                    "Delayed third-party API credentials for document verification"
                ],
                "assumptions": [
                    "Client will provide production server credentials and branding assets prior to milestone 2."
                ],
                "clarifying_questions": [
                    "Do you require multi-language support (i18n) for the client onboarding portal?"
                ]
            }
            return schema.model_validate(data)

        # Fallback empty model instantiation
        return schema.model_construct()

