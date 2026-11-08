import re
from typing import Optional
from ..schemas.inbox import ClassificationRequest, ClassificationResponse
from ..providers.base import BaseAIProvider
from ..providers.factory import get_ai_provider

class InboxClassifier:
    def __init__(self, ai_provider: Optional[BaseAIProvider] = None):
        self.ai = ai_provider or get_ai_provider()

    async def classify(self, req: ClassificationRequest) -> ClassificationResponse:
        body = req.email_body.lower()
        subject = req.email_subject.lower()

        # 1. Out of Office
        if any(term in subject or term in body for term in ["out of office", "auto-reply", "autoreply", "automatic reply", "on leave", "vacation"]):
            return ClassificationResponse(
                category="OUT_OF_OFFICE",
                confidence=0.95,
                reasoning="Automated out-of-office notification detected in subject or body.",
                requires_pause_followup=False,
                suggested_reply_draft="[System Notice: Out of office detected. Automated follow-up may continue after return date.]"
            )

        # 2. Unsubscribe / Opt-Out
        if any(term in body for term in ["unsubscribe", "remove me", "stop emailing", "take me off", "do not contact"]):
            return ClassificationResponse(
                category="UNSUBSCRIBE",
                confidence=0.98,
                reasoning="Prospect explicitly requested removal or unsubscribe.",
                requires_pause_followup=True,
                suggested_reply_draft="Understood. I have updated our records and will not reach out again. Thank you for your time."
            )

        # 3. Not Interested
        if any(term in body for term in ["not interested", "not looking", "no need", "we already have", "pass on this", "no thank"]):
            return ClassificationResponse(
                category="NOT_INTERESTED",
                confidence=0.88,
                reasoning="Prospect politely or directly declined services.",
                requires_pause_followup=True,
                suggested_reply_draft="Thank you for letting me know! Best of luck with your current initiatives, and feel free to reach out if priorities change."
            )

        # 4. Referral
        if any(term in body for term in ["reach out to", "contact my colleague", "speaking with", "loop in", "forwarded this to"]):
            return ClassificationResponse(
                category="REFERRAL",
                confidence=0.85,
                reasoning="Prospect referred inquiry to a colleague or internal contact.",
                requires_pause_followup=True,
                suggested_reply_draft="Thank you for directing me to the right team member! I will reach out to them directly."
            )

        # 5. Pricing Inquiries
        if any(term in body for term in ["how much", "rate", "cost", "pricing", "budget", "quote", "charges"]):
            return ClassificationResponse(
                category="PRICING",
                confidence=0.90,
                reasoning="Prospect is asking for pricing, estimates, or commercial terms.",
                requires_pause_followup=True,
                suggested_reply_draft=(
                    "Hi,\n\n"
                    "Thanks for asking! Our projects are typically structured around modular milestones or fixed deliverables based on scope. "
                    "To provide an accurate estimate, could you share a brief overview of your required features or target timeline?\n\n"
                    "Alternatively, I would be happy to hop on a quick 15-minute call.\n\n"
                    "Best regards,\nTanay Tiwari"
                )
            )

        # 6. Requesting More Information
        if any(term in body for term in ["tell me more", "more information", "send details", "case studies", "portfolio", "examples"]):
            return ClassificationResponse(
                category="MORE_INFO",
                confidence=0.86,
                reasoning="Prospect requested additional technical details, case studies, or portfolio references.",
                requires_pause_followup=True,
                suggested_reply_draft=(
                    "Hi,\n\n"
                    "Gladly! You can view my verified technical work and case studies at https://github.com/tiwaritanay01. "
                    "I specialize in full-stack web platforms, backend systems, and automated data pipelines.\n\n"
                    "Would you like to schedule a 10-minute walkthrough to discuss how this applies to your current systems?\n\n"
                    "Best regards,\nTanay Tiwari"
                )
            )

        # 7. Interested / Meeting Proposed
        if any(term in body for term in ["interested", "let's talk", "hop on a call", "free on", "available on", "schedule", "calendar", "sounds good", "let's connect"]):
            return ClassificationResponse(
                category="INTERESTED",
                confidence=0.92,
                reasoning="Prospect expressed clear interest in connecting or exploring a collaboration.",
                requires_pause_followup=True,
                suggested_reply_draft=(
                    "Hi,\n\n"
                    "Thank you for getting back to me! I would be delighted to connect. "
                    "Does Thursday at 3:00 PM IST work for a brief 15-minute call, or would another day suit you better?\n\n"
                    "Looking forward to speaking.\n\n"
                    "Best regards,\nTanay Tiwari"
                )
            )

        # Fallback: Unclear
        return ClassificationResponse(
            category="UNCLEAR",
            confidence=0.50,
            reasoning="Message content does not match common intent signals; human review recommended.",
            requires_pause_followup=True,
            suggested_reply_draft="Hi,\n\nThank you for your reply! Could you clarify how you would prefer to proceed?\n\nBest regards,\nTanay Tiwari"
        )

