from pydantic import BaseModel
from typing import Optional

class ClassificationRequest(BaseModel):
    email_subject: str
    email_body: str
    lead_name: Optional[str] = "Prospect"
    business_name: Optional[str] = None
    original_outreach_subject: Optional[str] = None
    original_outreach_body: Optional[str] = None

class ClassificationResponse(BaseModel):
    category: str  # "INTERESTED", "MORE_INFO", "PRICING", "NOT_INTERESTED", "REFERRAL", "OUT_OF_OFFICE", "UNSUBSCRIBE", "UNCLEAR"
    confidence: float
    reasoning: str
    requires_pause_followup: bool
    suggested_reply_draft: str

