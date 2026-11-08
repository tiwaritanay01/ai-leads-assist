from typing import Optional
from ..schemas.outreach import OutreachRequest, OutreachResponse
from ..providers.base import BaseAIProvider
from ..providers.factory import get_ai_provider

PORTFOLIO_CREDIBILITY_MAP = {
    "Full-stack web development": "Recently engineered an institutional document verification portal with sub-second scrutiny workflows and strict role-based access.",
    "SaaS product development": "Built a scalable multi-tenant ledger service with Prisma, PostgreSQL, and automated statement reconciliation.",
    "Backend and API engineering": "Designed high-throughput REST APIs and WebSocket real-time communication systems in Spring Boot and Python.",
    "AI and automation": "Architected intelligent document processing pipelines using OpenCV, OCR extraction, and multi-agent validation workflows.",
    "Data analytics": "Developed quantitative research and simulation tooling automating financial AST lag validation and cluster evaluation.",
    "Business automation": "Created automated OCR-to-SMTP batch dispatch systems processing tabular business documents with zero manual intervention."
}

class OutreachGenerator:
    def __init__(self, ai_provider: Optional[BaseAIProvider] = None):
        self.ai = ai_provider or get_ai_provider()

    async def generate(self, req: OutreachRequest) -> OutreachResponse:
        # Credibility match
        credibility = PORTFOLIO_CREDIBILITY_MAP.get(
            req.suggested_service,
            "Recently engineered complete full-stack platforms and automated data systems for businesses requiring reliable digital infrastructure."
        )
        if req.portfolio_project:
            credibility = f"Engineered {req.portfolio_project} solving similar operational bottlenecks."

        # Concrete observation
        if req.observations:
            observation = req.observations[0]
        elif req.opportunity_summary:
            observation = req.opportunity_summary
        else:
            observation = f"I was reviewing {req.business_name}'s digital presence and identified opportunities to streamline client interactions."

        # Problem statement
        problem = f"Manual workflows and outdated interfaces often create friction for customers and increase operational overhead."

        # Proposed solution
        solution = f"I build custom {req.suggested_service.lower()} systems that eliminate manual bottlenecks and turn operational challenges into working software."

        # Subject Line
        subject = f"{req.suggested_service} for {req.business_name}"

        # Salutation & Opening
        lead_target = req.lead_name if req.lead_name and req.lead_name != "Hiring Manager" else f"the {req.business_name} team"
        opening = f"Hi {lead_target},"

        # Call to Action
        cta = "Would you be open to a 10-minute introductory conversation next week to see if this aligns with your current priorities?"

        # Signature
        signature = "Best regards,\nTanay Tiwari\nFull-Stack Software Engineer & AI Solutions\nhttps://github.com/tiwaritanay01"

        # Full email body assembly
        body = (
            f"{opening}\n\n"
            f"I was reviewing {req.business_name}'s web presence and noticed: {observation}\n\n"
            f"{problem} {solution} {credibility}\n\n"
            f"{cta}\n\n"
            f"{signature}"
        )

        # If configured with LLM, we can refine tone and nuance
        if hasattr(self.ai, "model"):
            try:
                system_prompt = (
                    "You are a professional software engineer crafting a bespoke, concise B2B introductory email. "
                    "Do NOT use fake enthusiasm, buzzwords, or generic sales talk. Maintain an authentic engineering tone."
                )
                prompt = (
                    f"Write a 4-paragraph personalized outreach email for {req.business_name}.\n"
                    f"Recipient: {lead_target}\n"
                    f"Observation: {observation}\n"
                    f"Offered Service: {req.suggested_service}\n"
                    f"Credibility proof point: {credibility}\n"
                    f"Desired CTA: {cta}\n"
                )
                refined = await self.ai.generate_structured(prompt, OutreachResponse, system_prompt=system_prompt)
                return refined
            except Exception:
                pass  # Fallback to deterministic template

        return OutreachResponse(
            subject=subject,
            opening_line=opening,
            observation=observation,
            problem_statement=problem,
            proposed_solution=solution,
            credibility_point=credibility,
            call_to_action=cta,
            signature=signature,
            full_email_body=body
        )

