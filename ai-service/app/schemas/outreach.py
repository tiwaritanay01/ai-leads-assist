from pydantic import BaseModel
from typing import List, Optional

class OutreachRequest(BaseModel):
    lead_name: Optional[str] = "Hiring Manager"
    business_name: str
    website: Optional[str] = None
    industry: Optional[str] = None
    suggested_service: str
    observations: List[str] = []
    opportunity_summary: Optional[str] = None
    portfolio_project: Optional[str] = None
    tone: Optional[str] = "professional"  # "professional", "direct", "consultative"

class OutreachResponse(BaseModel):
    subject: str
    opening_line: str
    observation: str
    problem_statement: str
    proposed_solution: str
    credibility_point: str
    call_to_action: str
    signature: str
    full_email_body: str

