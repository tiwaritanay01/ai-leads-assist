import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.agents.enricher import validate_safe_url

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "ai-leads-assistant" in data["service"]

def test_ssrf_protection_guardrails():
    # Loopback
    is_safe, reason = validate_safe_url("http://127.0.0.1:8080/admin")
    assert not is_safe
    assert "forbidden" in reason.lower() or "restricted" in reason.lower() or "private" in reason.lower()

    # Localhost string
    is_safe, reason = validate_safe_url("http://localhost:3000/api")
    assert not is_safe

    # Cloud metadata
    is_safe, reason = validate_safe_url("http://169.254.169.254/latest/meta-data/")
    assert not is_safe

    # API response on SSRF attempt
    resp = client.post("/api/v1/enrich", json={"url": "http://127.0.0.1/secret", "business_name": "Internal Corp"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["status_code"] == 400
    assert any("SSRF" in o["title"] or "forbidden" in o["observation"].lower() for o in data["observations"])

def test_qualification_scoring():
    payload = {
        "business_name": "Apex Healthcare Partners",
        "website": "https://apexhealthcare.example.com",
        "industry": "Healthcare",
        "description": "Multi-clinic healthcare network providing patient diagnostics and appointment coordination.",
        "observations": [
            {
                "category": "RESPONSIVENESS",
                "title": "Missing Mobile Viewport Meta Tag",
                "observation": "Horizontal overflow on mobile viewports.",
                "evidence_url": "https://apexhealthcare.example.com",
                "confidence": "HIGH",
                "suggested_service": "Full-stack web development"
            },
            {
                "category": "TECH_STACK",
                "title": "Legacy jQuery Architecture",
                "observation": "Lacks modern reactive frameworks.",
                "evidence_url": "https://apexhealthcare.example.com",
                "confidence": "HIGH",
                "suggested_service": "Full-stack web development"
            }
        ],
        "contact_emails": ["contact@apexhealthcare.example.com"],
        "contact_phones": ["+1-555-019-2834"]
    }
    resp = client.post("/api/v1/qualify", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["total_score"] >= 80
    assert data["priority"] == "HIGH"
    assert len(data["criteria_breakdown"]) == 5
    assert data["suggested_service"] == "Full-stack web development"
    assert "contact@apexhealthcare.example.com" in [c["rationale"] for c in data["criteria_breakdown"] if "contact" in c["criterion"].lower()][0]

def test_outreach_generation():
    payload = {
        "lead_name": "Dr. Sarah Jenkins",
        "business_name": "Apex Healthcare Partners",
        "website": "https://apexhealthcare.example.com",
        "industry": "Healthcare",
        "suggested_service": "Full-stack web development",
        "observations": ["Missing responsive mobile patient intake portal."],
        "portfolio_project": "Telehealth consultation platform"
    }
    resp = client.post("/api/v1/outreach/generate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert "Full-stack web development" in data["subject"] or "Apex Healthcare" in data["subject"]
    assert "Sarah" in data["opening_line"]
    assert "Missing responsive mobile" in data["observation"] or "intake" in data["full_email_body"].lower()
    assert "Tanay Tiwari" in data["signature"]
    assert len(data["full_email_body"]) > 100

def test_inbox_classification():
    # 1. Interested
    resp = client.post("/api/v1/inbox/classify", json={
        "email_subject": "Re: Web Development for Apex Healthcare",
        "email_body": "Hi Tanay, thanks for reaching out. We are actually looking to rebuild our intake portal. Let's hop on a call next Thursday at 3 PM.",
        "lead_name": "Sarah"
    })
    assert resp.status_code == 200
    data = resp.json()
    assert data["category"] == "INTERESTED"
    assert data["requires_pause_followup"] is True
    assert "Thursday" in data["suggested_reply_draft"]

    # 2. Unsubscribe
    resp = client.post("/api/v1/inbox/classify", json={
        "email_subject": "Re: Partnership",
        "email_body": "Please remove me from your mailing list and unsubscribe this address.",
        "lead_name": "User"
    })
    assert resp.status_code == 200
    assert resp.json()["category"] == "UNSUBSCRIBE"
    assert resp.json()["requires_pause_followup"] is True

    # 3. Pricing
    resp = client.post("/api/v1/inbox/classify", json={
        "email_subject": "Re: Inquiry",
        "email_body": "What are your standard hourly rates and pricing packages for full-stack projects?",
        "lead_name": "User"
    })
    assert resp.status_code == 200
    assert resp.json()["category"] == "PRICING"
    assert resp.json()["requires_pause_followup"] is True

def test_quotation_extraction():
    payload = {
        "client_name": "Apex Healthcare Partners",
        "project_brief": "We need a secure patient portal with JWT authentication, appointment booking with doctor calendar slots, and online Stripe credit card payments.",
        "service_type": "Full-stack web development"
    }
    resp = client.post("/api/v1/quotations/extract", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert "Apex Healthcare" in data["project_title"]
    assert data["total_estimated_hours"] > 50
    assert len(data["modules"]) >= 3
    # Check that modules include Auth, Booking, and Payment
    module_names = [m["module_name"].lower() for m in data["modules"]]
    assert any("auth" in n for n in module_names)
    assert any("booking" in n or "scheduling" in n for n in module_names)
    assert any("payment" in n for n in module_names)
    assert len(data["suggested_milestones"]) == 4
    assert len(data["exclusions"]) > 0

