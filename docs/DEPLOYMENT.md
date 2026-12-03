# AI Leads Assistant — Deployment Guide (Local & ₹0 Cloud Architecture)

This document provides complete instructions for running **AI Leads Assistant** locally via Docker Compose or deploying it to production using high-reliability free-tier infrastructure.

---

## 1. Quick Local Launch (Docker Compose)

### Prerequisites
- Docker & Docker Compose
- (Optional) System Python 3.13, Java 25 / OpenJDK 21, Node.js 20+

### Steps
1. Clone / Navigate to project repository:
   ```bash
   cd C:\dev\ai-leads-assistant
   ```
2. Copy environment variables template:
   ```bash
   cp .env.example .env
   ```
3. Spin up all 4 containerized services:
   ```bash
   docker compose up --build -d
   ```
4. Access endpoints:
   - **Frontend Dashboard**: [http://localhost:3000](http://localhost:3000)
   - **Backend REST API**: [http://localhost:8080/api/v1](http://localhost:8080/api/v1)
   - **AI Microservice**: [http://localhost:8001/docs](http://localhost:8001/docs)
   - **Default Admin Account**: `admin@studio-tiwari.dev` / `Admin@123456`

---

## 2. Running Services Locally Without Docker

### Terminal 1: AI Microservice (FastAPI)
```bash
cd C:\dev\ai-leads-assistant\ai-service
py -m pip install -r requirements.txt
py -m uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload
```
Test with pytest:
```bash
py -m pytest tests/ -v
```

### Terminal 2: Backend Core (Spring Boot)
```bash
cd C:\dev\ai-leads-assistant\backend
mvn clean spring-boot:run
```
To run tests:
```bash
mvn test
```

### Terminal 3: Frontend Client (Next.js)
```bash
cd C:\dev\ai-leads-assistant\frontend
npm install
npm run dev
```

---

## 3. Production ₹0 / Low-Cost Cloud Deployment

You can deploy the full application with high availability across managed services without initial infrastructure costs:

```
                      +-----------------------------+
                      |   Vercel / Cloudflare Pages |
                      |    (Next.js 15 Frontend)    |
                      +--------------+--------------+
                                     |
                                     v HTTPS
                      +-----------------------------+
                      |     Render / Railway Free   |
                      |   (Spring Boot 3.4 Backend) |
                      +-------+--------------+------+
                              |              |
                Internal HTTP |              | JDBC SSL
                              v              v
        +-------------------------+    +-----------------------+
        |   Render / Fly.io Free  |    |  Supabase / Neon      |
        |   (FastAPI AI Service)  |    |  (PostgreSQL Database)|
        +-------------------------+    +-----------------------+
```

### Step 1: Managed PostgreSQL (Supabase or Neon)
1. Create a free project on [Supabase](https://supabase.com) or [Neon](https://neon.tech).
2. Copy the Connection Pooling URL (`postgres://...` with port 5432 or 6543).
3. Set Spring Boot environment variables:
   ```env
   SPRING_DATASOURCE_URL=jdbc:postgresql://<neon-host>:5432/ai_leads_assistant?sslmode=require
   SPRING_DATASOURCE_USERNAME=<db-user>
   SPRING_DATASOURCE_PASSWORD=<db-password>
   ```

### Step 2: FastAPI AI Service (Render / Railway / Fly.io)
1. Deploy `ai-service` using its `Dockerfile` or Python runtime.
2. Set Environment Variables:
   ```env
   PORT=8001
   AI_PROVIDER=gemini (or mock)
   GEMINI_API_KEY=<your-key>
   ```
3. Confirm health check responds at `https://<your-ai-service>.onrender.com/health`.

### Step 3: Spring Boot Backend (Render / Railway)
1. Build from `backend/Dockerfile` or as a Maven Web Service.
2. Configure Environment Variables:
   ```env
   SPRING_PROFILES_ACTIVE=prod
   SPRING_DATASOURCE_URL=jdbc:postgresql://<supabase-host>:5432/postgres?sslmode=require
   SPRING_DATASOURCE_USERNAME=postgres
   SPRING_DATASOURCE_PASSWORD=<password>
   AI_SERVICE_URL=https://<your-ai-service>.onrender.com
   JWT_SECRET=<secure-random-512bit-hex>
   GOOGLE_CLIENT_ID=<optional-oauth-client-id>
   GOOGLE_CLIENT_SECRET=<optional-oauth-client-secret>
   ```

### Step 4: Single-Platform Auto-Deploy
Use **Render** (`render.yaml`) as the single platform for both `ai-leads-ai-service` and `ai-leads-frontend` — both services have `autoDeploy: true` enabled and redeploy automatically on every `git push`.

---

## 3B. One-Click Render Blueprint (`render.yaml`) — Standalone Python + Next.js

If you want `ai-service` and `/agent-hub` running in the cloud while your desktop is asleep (no Java backend required):

1. Push `C:\dev\ai-leads-assistant` to a private GitHub repository.
2. In the [Render Dashboard](https://dashboard.render.com), click **New + -> Blueprint** and select your repository.
3. Render reads [`render.yaml`](../render.yaml) and creates two services:
   - `ai-leads-ai-service` (FastAPI Python service with `/health` check)
   - `ai-leads-frontend` (Next.js frontend automatically wired to `ai-leads-ai-service` via `NEXT_PUBLIC_AI_SERVICE_URL`)
4. When prompted for `sync: false` secrets in Render, enter:
   - `GROQ_API_KEY` and/or `GEMINI_API_KEY` / `OPENROUTER_API_KEY`
   - `SENDER_EMAIL` and `GMAIL_APP_PASSWORD` (for Gmail SMTP sending)
5. **Important Notes for Render Free Tier:**
   - Render's free web services sleep after ~15 minutes of inactivity, and `/tmp/hub-data` resets on redeploy/restart.
   - To keep drafts and quotas persistent across deploys, upgrade `ai-leads-ai-service` to a Starter plan with a **Render Persistent Disk** mounted at `/var/data` and set `HUB_DATA_DIR=/var/data`.

---

## 4. Verification Checklist
- [x] Admin login functional on `/login`
- [x] Discovery engine creates and enriches leads
- [x] 100-point AI evaluation and human score override works
- [x] Outreach draft generation references verified case studies
- [x] Gmail OAuth or Mock mode sends emails within 5/day limit
- [x] Inbound response classification triggers follow-up cancellation
- [x] AI quotation generator produces rate-card calculations and binary PDF downloads

