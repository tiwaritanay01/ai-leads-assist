from .enrichment import EnrichmentRequest, EnrichmentResponse, EnrichmentObservation
from .qualification import QualificationRequest, QualificationResponse, CriterionScore
from .outreach import OutreachRequest, OutreachResponse
from .inbox import ClassificationRequest, ClassificationResponse
from .quotation import QuotationExtractionRequest, QuotationExtractionResponse, QuotationScopeModule, MilestoneProposal

__all__ = [
    "EnrichmentRequest", "EnrichmentResponse", "EnrichmentObservation",
    "QualificationRequest", "QualificationResponse", "CriterionScore",
    "OutreachRequest", "OutreachResponse",
    "ClassificationRequest", "ClassificationResponse",
    "QuotationExtractionRequest", "QuotationExtractionResponse", "QuotationScopeModule", "MilestoneProposal"
]

