# AI Leads Assistant — API Reference & OpenAPI Specification

## Base URLs
- **Production Backend**: `https://api.leads.studio-tiwari.dev/api/v1`
- **Local Spring Boot API**: `http://localhost:8080/api/v1`
- **FastAPI AI Microservice**: `http://localhost:8000`

---

## 1. Authentication (`/auth`)

### `POST /auth/login`
Authenticates an operator and returns a signed JWT access token and user profile.
- **Request Body**:
  ```json
  {
    "email": "admin@studio-tiwari.dev",
    "password": "Admin@12345"
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "success": true,
    "data": {
      "accessToken": "eyJhbGciOiJIUzUxMiJ9...",
      "tokenType": "Bearer",
      "user": {
        "id": 1,
        "email": "admin@studio-tiwari.dev",
        "fullName": "Studio Tiwari Admin",
        "role": "ADMIN"
      }
    }
  }
  ```

### `POST /auth/register`
Creates a new operator account.
- **Request Body**:
  ```json
  {
    "email": "operator@studio-tiwari.dev",
    "password": "SecurePassword123",
    "fullName": "Tanay Tiwari"
  }
  ```

### `GET /auth/me`
Retrieves current authenticated operator context. Requires `Authorization: Bearer <token>`.

---

## 2. Lead Discovery & CRM (`/leads`, `/discovery`)

### `GET /leads`
Search and paginate leads with status and keyword filters.
- **Query Params**: `page` (default 0), `size` (default 20), `status`, `keyword`, `priority`
- **Response**: Paginated `Lead` array.

### `POST /leads`
Manually create a new lead prospect.
- **Request Body**:
  ```json
  {
    "businessName": "Acme Health Technologies",
    "website": "acmehealth.io",
    "industry": "Healthcare",
    "primaryEmail": "contact@acmehealth.io",
    "estimatedPipelineValue": 250000
  }
  ```

### `POST /leads/{id}/enrich`
Triggers technical website crawling via the AI microservice with anti-SSRF protections.
- Extracts meta tags, tech stack (Next.js, FastAPI, Spring Boot, etc.), observations, and recommended services.

### `POST /leads/{id}/qualify`
Executes the transparent 100-point AI qualification model.
- Evaluates:
  1. Service Match (30%)
  2. Opportunity Clarity (25%)
  3. Industry Relevance (15%)
  4. Business Maturity (15%)
  5. Contact Quality (15%)

### `POST /leads/{id}/override-score`
Allows human operators to override the AI score and priority.
- **Request Body**:
  ```json
  {
    "score": 90,
    "priority": "HIGH",
    "rationale": "High value warm referral from previous consulting engagement."
  }
  ```

### `POST /discovery/campaigns`
Initiates an automated lead discovery campaign across configured search adapters.
- **Request Body**:
  ```json
  {
    "name": "Q4 Fintech Automation",
    "targetIndustry": "Fintech",
    "geographicTarget": "India",
    "serviceOffered": "Backend Systems & Distributed Architecture",
    "maxResults": 10
  }
  ```

### `POST /discovery/import-csv`
Uploads a CSV of leads (`file` multipart form-data) with deduplication on domain and email.

---

## 3. Cold Outreach & Gmail Integration (`/outreach`, `/integrations/google`)

### `POST /outreach/leads/{leadId}/generate`
Generates personalized outreach copy grounded in technical observations and verified GitHub portfolio case studies.
- **Request Body**:
  ```json
  {
    "tone": "problem-solver",
    "portfolio_project": "aarogyaNow"
  }
  ```

### `POST /outreach/messages/{msgId}/create-draft`
Syncs the generated email to the user's Gmail Drafts folder via Gmail API.

### `POST /outreach/messages/{msgId}/send`
Dispatches the email message directly via Gmail API.
- **Guardrails Checked**:
  - Daily sending quota (< 5 emails/day default)
  - Suppression blacklist
  - Duplicate recipient prevention
  - Opt-out footer enforcement

### `POST /outreach/suppress`
Adds an email address to the strict suppression blacklist.

### `GET /integrations/google/connect-url`
Returns Google OAuth 2.0 authorization URL or activates sandbox mock mode.

---

## 4. Inbox Intelligence & Follow-ups (`/inbox`, `/followups`)

### `GET /inbox/threads`
Lists synchronized email threads with AI intent classification (`INTERESTED`, `MEETING_REQUEST`, `PRICE_QUERY`, `TECHNICAL_QUESTION`, `NOT_INTERESTED`, `OUT_OF_OFFICE`, `UNSUBSCRIBE`, `NEUTRAL`).

### `POST /inbox/simulate-reply`
Tests inbound parsing and triggers automated follow-up cancellation.

### `GET /followups`
Lists scheduled follow-up sequence jobs (+3d and +7d stagger).

### `PATCH /followups/{id}/cancel`
Cancels a scheduled follow-up job.

---

## 5. Commercial Quotations & Proposals (`/quotations`)

### `POST /quotations/generate`
Decomposes an unstructured client brief into modular line items, applies deterministic rate cards, and computes delivery timelines.
- **Request Body**:
  ```json
  {
    "leadId": 1,
    "clientName": "Acme Health",
    "projectBrief": "Need a FHIR medical records platform with OCR extraction and doctor dashboard.",
    "serviceType": "Full-Stack Web & SaaS Application Engineering"
  }
  ```

### `GET /quotations/{id}/pdf`
Streams a binary branded executive PDF proposal generated via OpenPDF with clean typography, tables, milestones, and payment terms.

### `PATCH /quotations/{id}/status`
Updates proposal commercial status (`DRAFT`, `SENT`, `ACCEPTED`, `REJECTED`, `EXPIRED`).

---

## 6. Business Knowledge Base & Analytics (`/business`, `/analytics`)

### `GET /business/profile` & `PUT /business/profile`
Reads and updates developer name, positioning statements, and public contact info.

### `GET /business/services` & `PUT /business/pricing/{serviceId}`
Reads and updates the 7 service offerings and deterministic rate cards.

### `GET /business/projects`
Reads verified portfolio projects (`aarogyaNow`, `ocr_Scanned_pdf`, `alpha_mining_IQC`, `WaterFlow_OS`).

### `GET /analytics/overview`
Retrieves live database metrics: pipeline values, won revenue, status distribution, priority distribution.

