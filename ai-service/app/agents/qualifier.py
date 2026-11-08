from typing import Dict, List, Optional
from ..schemas.qualification import QualificationRequest, QualificationResponse, CriterionScore
from ..schemas.enrichment import EnrichmentObservation
from ..providers.base import BaseAIProvider
from ..providers.factory import get_ai_provider

DEFAULT_WEIGHTS = {
    "service_compatibility": 30,
    "identified_opportunity": 25,
    "industry_relevance": 15,
    "business_maturity": 15,
    "verified_contact": 15
}

class LeadQualifier:
    def __init__(self, ai_provider: Optional[BaseAIProvider] = None):
        self.ai = ai_provider or get_ai_provider()

    async def qualify(self, req: QualificationRequest) -> QualificationResponse:
        weights = req.custom_weights or DEFAULT_WEIGHTS
        total_weight = sum(weights.values())
        if total_weight != 100:
            # Normalize if weights deviate
            scale = 100.0 / total_weight
            weights = {k: int(round(v * scale)) for k, v in weights.items()}

        # 1. Deterministic Baseline Scoring Heuristics
        
        # Service Compatibility (Max: weights["service_compatibility"])
        has_tech_obs = any(o.category == "TECH_STACK" for o in req.observations)
        has_resp_obs = any(o.category == "RESPONSIVENESS" for o in req.observations)
        if has_tech_obs and has_resp_obs:
            score_service = int(weights["service_compatibility"] * 0.90)
            rat_service = "Strong compatibility with modern full-stack redevelopment and cloud architecture."
        elif has_tech_obs or has_resp_obs:
            score_service = int(weights["service_compatibility"] * 0.75)
            rat_service = "Moderate compatibility with web development and system integration offerings."
        else:
            score_service = int(weights["service_compatibility"] * 0.50)
            rat_service = "General compatibility with custom software and automation consulting."

        # Identified Business Opportunity (Max: weights["identified_opportunity"])
        opp_obs = [o for o in req.observations if o.category in ["OPPORTUNITY", "RESPONSIVENESS", "TECH_STACK"]]
        if len(opp_obs) >= 2:
            score_opp = int(weights["identified_opportunity"] * 0.92)
            rat_opp = f"Found {len(opp_obs)} tangible modernization opportunities from verified website evidence."
        elif len(opp_obs) == 1:
            score_opp = int(weights["identified_opportunity"] * 0.70)
            rat_opp = "Found 1 clear opportunity signal from initial web inspection."
        else:
            score_opp = int(weights["identified_opportunity"] * 0.40)
            rat_opp = "Limited explicit opportunity signals detected; requires discovery interview."

        # Industry Relevance (Max: weights["industry_relevance"])
        high_relevance_industries = ["healthcare", "finance", "legal", "logistics", "technology", "saas", "ecommerce", "professional services"]
        ind = (req.industry or "").lower()
        if any(h in ind for h in high_relevance_industries):
            score_ind = int(weights["industry_relevance"] * 0.90)
            rat_ind = f"Industry '{req.industry}' has high demand for custom workflows and automation."
        elif req.industry:
            score_ind = int(weights["industry_relevance"] * 0.70)
            rat_ind = f"Industry '{req.industry}' represents a standard commercial target."
        else:
            score_ind = int(weights["industry_relevance"] * 0.50)
            rat_ind = "Industry not explicitly specified; evaluated on general business profile."

        # Business Maturity (Max: weights["business_maturity"])
        has_website = bool(req.website and len(req.website) > 4)
        has_desc = bool(req.description and len(req.description) > 30)
        if has_website and has_desc:
            score_mat = int(weights["business_maturity"] * 0.85)
            rat_mat = "Active commercial web presence with established business offerings."
        elif has_website or has_desc:
            score_mat = int(weights["business_maturity"] * 0.65)
            rat_mat = "Emerging web presence or partial commercial profile."
        else:
            score_mat = int(weights["business_maturity"] * 0.35)
            rat_mat = "Minimal digital maturity records available."

        # Verified Contact Availability (Max: weights["verified_contact"])
        num_emails = len(req.contact_emails)
        num_phones = len(req.contact_phones)
        if num_emails > 0 and num_phones > 0:
            score_con = weights["verified_contact"]
            rat_con = f"High contact reachability ({req.contact_emails[0]}): {num_emails} verified public email(s) and {num_phones} phone number(s)."
        elif num_emails > 0:
            score_con = int(weights["verified_contact"] * 0.85)
            rat_con = f"Direct email reachability verified: {req.contact_emails[0]}"
        elif num_phones > 0:
            score_con = int(weights["verified_contact"] * 0.60)
            rat_con = f"Public phone reachability found: {req.contact_phones[0]}"
        else:
            score_con = int(weights["verified_contact"] * 0.20)
            rat_con = "No direct verified email or phone discovered; contact form outreach recommended."

        # Total Calculation
        total = score_service + score_opp + score_ind + score_mat + score_con
        total = min(100, max(0, total))

        if total >= 80:
            priority = "HIGH"
        elif total >= 60:
            priority = "MEDIUM"
        else:
            priority = "LOW"

        criteria_list = [
            CriterionScore(
                criterion="Service compatibility",
                weight=weights["service_compatibility"],
                score=score_service,
                weighted_score=float(score_service),
                rationale=rat_service
            ),
            CriterionScore(
                criterion="Identified business opportunity",
                weight=weights["identified_opportunity"],
                score=score_opp,
                weighted_score=float(score_opp),
                rationale=rat_opp
            ),
            CriterionScore(
                criterion="Industry relevance",
                weight=weights["industry_relevance"],
                score=score_ind,
                weighted_score=float(score_ind),
                rationale=rat_ind
            ),
            CriterionScore(
                criterion="Business maturity",
                weight=weights["business_maturity"],
                score=score_mat,
                weighted_score=float(score_mat),
                rationale=rat_mat
            ),
            CriterionScore(
                criterion="Verified contact availability",
                weight=weights["verified_contact"],
                score=score_con,
                weighted_score=float(score_con),
                rationale=rat_con
            ),
        ]

        # Determine suggested service
        suggested_service = req.target_service or "Full-stack web development"
        for o in req.observations:
            if o.suggested_service:
                suggested_service = o.suggested_service
                break

        missing_info = []
        if not req.contact_emails:
            missing_info.append("Verified business email")
        if not req.industry:
            missing_info.append("Specific primary industry classification")
        if not req.description:
            missing_info.append("Detailed commercial description")

        outreach_angle = f"Focus on {suggested_service.lower()} addressing {rat_opp.lower()}"

        return QualificationResponse(
            business_name=req.business_name,
            total_score=total,
            priority=priority,
            criteria_breakdown=criteria_list,
            summary=f"Qualified as {priority} priority ({total}/100). {rat_service} {rat_opp}",
            suggested_service=suggested_service,
            outreach_angle=outreach_angle,
            missing_information=missing_info,
            confidence="HIGH" if len(req.observations) > 0 else "MEDIUM"
        )
