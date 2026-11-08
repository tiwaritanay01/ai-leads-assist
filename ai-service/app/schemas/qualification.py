from pydantic import BaseModel, Field
from typing import List, Optional, Dict
from .enrichment import EnrichmentObservation

class QualificationRequest(BaseModel):
    business_name: str
    website: Optional[str] = None
    industry: Optional[str] = None
    description: Optional[str] = None
    observations: List[EnrichmentObservation] = []
    contact_emails: List[str] = []
    contact_phones: List[str] = []
    target_service: Optional[str] = None
    custom_weights: Optional[Dict[str, int]] = None

class CriterionScore(BaseModel):
    criterion: str
    weight: int
    score: int
    weighted_score: float
    rationale: str

class QualificationResponse(BaseModel):
    business_name: str
    total_score: int
    priority: str  # "HIGH", "MEDIUM", "LOW"
    criteria_breakdown: List[CriterionScore]
    summary: str
    suggested_service: str
    outreach_angle: str
    missing_information: List[str]
    confidence: str  # "HIGH", "MEDIUM", "LOW"

