from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class QuotationExtractionRequest(BaseModel):
    client_name: str
    business_name: Optional[str] = None
    project_brief: str
    service_type: Optional[str] = "Full-stack web development"
    target_budget_tier: Optional[str] = "STANDARD"  # "ECONOMY", "STANDARD", "ENTERPRISE"

class QuotationScopeModule(BaseModel):
    module_name: str
    description: str
    estimated_hours: int
    complexity: str  # "LOW", "MEDIUM", "HIGH"
    recommended_tech: List[str]
    suggested_features: List[str]

class MilestoneProposal(BaseModel):
    name: str
    percentage: int
    deliverables: str

class QuotationExtractionResponse(BaseModel):
    project_title: str
    executive_summary: str
    functional_requirements: List[str]
    non_functional_requirements: List[str]
    modules: List[QuotationScopeModule]
    total_estimated_hours: int
    estimated_duration_weeks: int
    recommended_tech_stack: List[str]
    suggested_milestones: List[MilestoneProposal]
    exclusions: List[str]
    potential_risks: List[str]
    assumptions: List[str]
    clarifying_questions: List[str]

