from pydantic import BaseModel, HttpUrl
from typing import List, Optional

class EnrichmentRequest(BaseModel):
    url: str
    business_name: str

class EnrichmentObservation(BaseModel):
    category: str  # e.g. "RESPONSIVENESS", "TECH_STACK", "OFFERING", "CONTACT", "OPPORTUNITY"
    title: str
    observation: str
    evidence_url: str
    confidence: str  # "HIGH", "MEDIUM", "LOW"
    suggested_service: Optional[str] = None

class EnrichmentResponse(BaseModel):
    business_name: str
    url: str
    status_code: int
    title: Optional[str] = None
    description: Optional[str] = None
    detected_technologies: List[str] = []
    mobile_responsive: bool = True
    observations: List[EnrichmentObservation] = []
    contact_emails: List[str] = []
    contact_phones: List[str] = []
    contact_page_url: Optional[str] = None

