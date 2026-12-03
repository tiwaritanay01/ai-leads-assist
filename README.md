# Premium Independent Software Engineering Studio

> "I turn complex ideas into working digital products."  
> *From full-stack applications and scalable backend systems to AI-powered automation and intelligent data solutions, I help businesses turn ideas into reliable software.*

An editorial, high-performance independent software studio portfolio built with **Next.js 15 App Router**, **TypeScript** (Strict Mode), **Modern CSS / CSS Modules**, and **Playwright / Vitest** testing suites.

Designed from the ground up to establish credibility, demonstrate concrete engineering capabilities, and convert prospective clients seeking single-source technical ownership.

---

## 🏛 Architecture & Tech Stack

- **Framework**: [Next.js 15 (App Router)](https://nextjs.org/)
- **Core Engine**: React 19 + TypeScript (Strict Mode)
- **Styling Architecture**: Modern CSS Variables & Scoped CSS Modules (Zero runtime styling bloat)
- **Visual & Icons**: [Lucide React](https://lucide.dev/) + Custom Technical SVG Architectural Schemas
- **Validation**: [Zod](https://zod.dev/) Schema Definition
- **Forms**: [React Hook Form](https://react-hook-form.com/) with Zod Resolver
- **Testing**:
  - Unit Tests: [Vitest](https://vitest.dev/)
  - End-to-End Tests: [Playwright](https://playwright.dev/)
- **Deployment**: Vercel (Optimized for Free Tier)

---

## 🗂 Directory Layout

```
freelance-studio/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root HTML, SEO meta, JSON-LD Schema
│   │   ├── page.tsx                # Homepage conversion flow
│   │   ├── not-found.tsx           # Custom 404 handler
│   │   ├── sitemap.ts              # Dynamic sitemap (all 20+ routes)
│   │   ├── robots.ts               # Robots.txt crawler directives
│   │   ├── about/page.tsx          # Developer profile & philosophy
│   │   ├── contact/page.tsx        # Direct scoping & inquiry form
│   │   ├── services/
│   │   │   ├── page.tsx            # Service catalogue overview
│   │   │   ├── saas-development/   # Dedicated SaaS service page
│   │   │   ├── web-development/    # Dedicated Web Dev service page
│   │   │   ├── ai-automation/      # Dedicated AI/Ollama service page
│   │   │   ├── data-analytics/     # Dedicated OCR & analytics page
│   │   │   └── backend-development/# Dedicated Spring/FastAPI backend page
│   │   ├── work/
│   │   │   ├── page.tsx            # Project showcase
│   │   │   └── [slug]/page.tsx     # Dynamic case study pre-rendering
│   │   └── api/
│   │       └── contact/route.ts    # Server-side validated contact endpoint
│   ├── components/
│   │   ├── layout/                 # Navbar, Footer, JsonLd schema wrapper
│   │   ├── home/                   # Hero, SelectedWork, Services, Capabilities, Process, CTAs
│   │   ├── services/               # Reusable ServiceDetailView & process blocks
│   │   ├── work/                   # Reusable CaseStudyView, code blocks, layers
│   │   └── contact/                # Accessible React Hook Form + alerts
│   ├── content/
│   │   ├── siteConfig.ts           # Centralized configuration (Tanay Tiwari, GitHub, socials)
│   │   ├── services.ts             # Typed data for 5 engineering services
│   │   ├── projects.ts             # 6 verified GitHub repositories (GovTech, Quant, OCR, Regulatory, News, FinTech)
│   │   ├── capabilities.ts         # Grouped technical proficiencies
│   │   └── process.ts              # 6-stage engineering delivery framework
│   ├── lib/
│   │   ├── schema.ts               # Zod validation schemas
│   │   ├── seo.ts                  # Schema.org JSON-LD generators
│   │   └── utils.ts                # Class merging & formatters
│   └── styles/
│       ├── tokens.css              # Design tokens (charcoal palette, borders, accents)
│       └── globals.css             # CSS reset, typography, responsive utilities
├── tests/
│   ├── unit/validation.test.ts     # Vitest schema & content integrity tests
│   └── e2e/portfolio.spec.ts       # Playwright E2E cross-browser & viewport tests
├── playwright.config.ts
├── vitest.config.ts
├── vercel.json                     # Production security headers & caching
└── package.json
```

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js `v18+` or `v20+` (Tested on `v24`)
- npm, pnpm or yarn

### 2. Installation
```bash
# Clone and install dependencies
git clone <repository-url>
cd freelance-studio
npm install
```

### 3. Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Configure your values:
- `NEXT_PUBLIC_SITE_URL`: Set your production domain (e.g. `https://your-studio.vercel.app`)
- `RESEND_API_KEY`: *(Optional)* Your Resend API key for automated lead emails. If not provided, inquiries are logged server-side and an honest direct contact fallback is displayed.
- `CONTACT_NOTIFICATION_EMAIL`: *(Optional)* Your email to receive inquiry notifications.

### 4. Running Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Testing Suite

### Unit & Schema Tests
Run the Vitest test suite:
```bash
npm run test:unit
```

### End-to-End Tests (Playwright)
Run the Playwright test suite (starts a production preview server automatically):
```bash
npm run test:e2e
```

---

## 🔍 SEO & Schema.org Implementation

This portfolio includes end-to-end technical SEO:
1. **Semantic HTML5 & Canonical URLs**: Every route generates canonical link tags.
2. **Schema.org Structured Data**:
   - `Person`
   - `WebSite`
   - `ProfessionalService`
   - `Service` (on each service page)
   - `SoftwareApplication` / `CreativeWork` (on each case study)
   - `BreadcrumbList` (on all inner pages)
3. **Dynamic XML Sitemap & Robots.txt**:
   - Generated dynamically at `/sitemap.xml` and `/robots.txt`
4. **Open Graph & Twitter Cards**: Pre-configured with dynamic image references and metadata templates.

---

## 🚢 Vercel Deployment Instructions (Free Tier)

This application is fully optimized for **Vercel's Free Hobby Tier** with zero external database dependencies.

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "feat: initial studio portfolio build"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo-name>.git
   git push -u origin main
   ```

2. **Connect to Vercel**:
   - Log into [Vercel](https://vercel.com).
   - Click **Add New...** -> **Project**.
   - Import your GitHub repository.
   - Vercel automatically detects Next.js.
   - In **Environment Variables**, add:
     - `NEXT_PUBLIC_SITE_URL` = `https://<your-custom-domain-or-vercel-subdomain>`
     - `RESEND_API_KEY` = `<your-resend-key>` *(optional)*
     - `CONTACT_NOTIFICATION_EMAIL` = `<your-email>` *(optional)*
   - Click **Deploy**.

3. **Domain & Google Search Console Verification**:
   - In Vercel Project Settings -> **Domains**, assign your custom domain.
   - Go to [Google Search Console](https://search.google.com/search-console).
   - Add your domain and submit your sitemap: `https://your-domain.com/sitemap.xml`.

---

## 📋 Customization Checklist & Honest Placeholders

All information requiring personal verification is centralized in `src/content/siteConfig.ts`:
- [ ] `developerName`: Replace `A. Tiwari` with your preferred public name.
- [ ] `email`: Update `contact@example.com` to your verified business email.
- [ ] `githubUrl`: Replace `placeholder-dev` with your active GitHub handle.
- [ ] `linkedinUrl`: Replace `placeholder-dev` with your active LinkedIn handle.
- [ ] `location`: Update city/timezone (default: Remote / India).
- [ ] `projectsData`: Add real production screenshots into `/public/images/projects/` once commercial releases are finalized.

---

## 📜 License
MIT License. Free to use and customize for your own independent software engineering studio.

# ai-leads-assist
