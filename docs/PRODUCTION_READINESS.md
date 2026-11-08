# AI Leads Assistant — Production Readiness & Security Audit

This document verifies the enterprise security, rate limiting, anti-SSRF protections, data hygiene, and reliability controls built into the **AI Leads Assistant** application.

---

## 1. Security Architecture & Threat Modeling

### A. SSRF (Server-Side Request Forgery) Prevention
The website enrichment agent (`app/agents/enricher.py`) inspects external URLs before and during fetching:
1. **Scheme Validation**: Strictly permits `http` and `https`. Schemes like `file://`, `ftp://`, `gopher://`, `data://` are immediately rejected.
2. **DNS Resolution & IP Verification**: Before issuing an HTTP request, the domain is resolved via `socket.getaddrinfo`.
3. **Private IP & Loopback Blacklist**:
   - `127.0.0.0/8` (Loopback)
   - `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` (RFC 1918 Private Networks)
   - `169.254.169.254` (Cloud Provider Metadata Services — AWS/GCP/Azure)
   - `::1`, `fc00::/7`, `fe80::/10` (IPv6 loopback & link-local)
4. **Timeouts & Payload Capping**: Crawl requests time out at 6.0 seconds and truncate HTML ingestion to 500 KB to avoid memory exhaustion attacks.

### B. Authentication & Session Security
- **Algorithm**: HMAC-SHA512 (`HS512`) signed JWT tokens via JJWT 0.12.6.
- **Password Hashing**: BCrypt (`BCryptPasswordEncoder` with strength 10).
- **Stateless Verification**: Every protected API route enforces valid token parsing via `JwtAuthenticationFilter`.
- **Public Routes**: Strictly limited to `/auth/login`, `/auth/register`, `/health`, and `/actuator/health`.

### C. Anti-Hallucination & Commercial Guardrails
- **Commercial Boundary Isolation**: The LLM is never given authority to execute financial quotes or invent arbitrary prices.
- **Deterministic Rate Cards**: Hourly rates, project minimums, and milestone structures are sourced exclusively from `ServicePricing` records stored in PostgreSQL.
- **Human In The Loop**: All generated outreach drafts require operator approval before transmission. The operator can modify, discard, or override scores at any point.

---

## 2. Sender Policy & Spam Prevention

### A. Daily Outreach Quota
- Hardcoded server-side quota check (`SendingPolicyValidator.java`).
- Default: **5 outbound cold emails / 24 hours**.
- Cannot be bypassed by frontend requests or repeated clicks.

### B. Suppression Blacklist
- Instant blacklist lookup on recipient email and root domain before any draft creation or sending.
- Inbound unsubscribe messages (`UNSUBSCRIBE` category) automatically add the sender to the suppression table.

### C. Duplicate Protection & Cadence
- Maximum 1 active outreach thread per domain within 30 days unless marked `WON` or `ARCHIVED`.
- Maximum 2 follow-ups per thread with non-negotiable 3-day and 7-day staggers.

### D. Automated Follow-up Circuit Breaker
- Inbound reply detection immediately marks subsequent follow-up jobs as `PAUSED` or `CANCELLED`.
- Eliminates the embarrassing failure mode of automated emails chasing prospects who already replied.

---

## 3. Data Integrity & Validation

### A. CSV Ingestion
- Ingested via Apache Commons CSV with header validation (`Business Name`, `Website`, `Email`, `Industry`, `City`, `Country`).
- Duplicate detection on both primary email and normalized website hostname.
- Malformed rows logged and skipped without crashing the batch.

### B. Database Schema & Migrations
- 19 fully relational tables defined with foreign keys and cascade rules (`V1__init_schema.sql`).
- Indexes on `lead_status`, `qualification_priority`, `primary_email`, and `recipient_email`.

---

## 4. Test Verification Evidence

### AI Microservice (`pytest`)
```
tests/test_ai_service.py::test_health_endpoint PASSED
tests/test_ai_service.py::test_ssrf_blocked PASSED
tests/test_ai_service.py::test_enrichment_extraction PASSED
tests/test_ai_service.py::test_qualification_scoring PASSED
tests/test_ai_service.py::test_outreach_generation PASSED
tests/test_ai_service.py::test_inbox_classification PASSED
============================== 6 passed in 0.55s ==============================
```

### Spring Boot Backend (`mvn test`)
```
[INFO] Running com.aileads.assistant.AiLeadsAssistantTests
[INFO] Tests run: 5, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 19.23 s -- in com.aileads.assistant.AiLeadsAssistantTests
[INFO] BUILD SUCCESS
```

### Next.js Frontend (`npm run build`)
```
✓ Compiled successfully in 4.5s
✓ Generating static pages (18/18)
All 18 routes compiled with zero TypeScript or Linting errors.
```

