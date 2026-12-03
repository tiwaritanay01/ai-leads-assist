from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .schemas.enrichment import EnrichmentRequest, EnrichmentResponse
from .schemas.qualification import QualificationRequest, QualificationResponse
from .schemas.outreach import OutreachRequest, OutreachResponse
from .schemas.inbox import ClassificationRequest, ClassificationResponse
from .schemas.quotation import QuotationExtractionRequest, QuotationExtractionResponse
from .agents.enricher import WebsiteEnricher
from .agents.qualifier import LeadQualifier
from .agents.outreach_generator import OutreachGenerator
from .agents.inbox_classifier import InboxClassifier
from .agents.quotation_extractor import QuotationExtractor
from .api.agent_hub import router as agent_hub_router, ensure_omniroute_registered, seed_env_credentials
from .services.outreach_queue import outreach_queue


@asynccontextmanager
async def lifespan(app: FastAPI):
    outreach_queue.recover_stale_sending()
    seed_env_credentials()
    try:
        await ensure_omniroute_registered()
    except Exception:
        pass
    yield


app = FastAPI(
    title="AI Leads Assistant — AI Microservice",
    description="Microservice powering website enrichment, lead qualification, outreach copy, inbox classification, and quotation extraction.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(agent_hub_router)

# Instantiate agents
enricher = WebsiteEnricher()
qualifier = LeadQualifier()
outreach_gen = OutreachGenerator()
inbox_clf = InboxClassifier()
quote_ext = QuotationExtractor()

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "ai-leads-assistant-ai-service",
        "provider": settings.AI_PROVIDER,
        "model": settings.OLLAMA_MODEL if settings.AI_PROVIDER == "ollama" else settings.CLOUD_AI_MODEL
    }

@app.post("/api/v1/enrich", response_model=EnrichmentResponse)
async def enrich_website(req: EnrichmentRequest):
    return await enricher.enrich(url=req.url, business_name=req.business_name)

@app.post("/api/v1/qualify", response_model=QualificationResponse)
async def qualify_lead(req: QualificationRequest):
    return await qualifier.qualify(req)

@app.post("/api/v1/outreach/generate", response_model=OutreachResponse)
async def generate_outreach(req: OutreachRequest):
    return await outreach_gen.generate(req)

@app.post("/api/v1/inbox/classify", response_model=ClassificationResponse)
async def classify_inbox_reply(req: ClassificationRequest):
    return await inbox_clf.classify(req)

@app.post("/api/v1/quotations/extract", response_model=QuotationExtractionResponse)
async def extract_quotation_scope(req: QuotationExtractionRequest):
    return await quote_ext.extract(req)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8001, reload=True)

