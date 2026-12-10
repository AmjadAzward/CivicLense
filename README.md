<div align="center">

# CivicLens

### Clearer paths through Sri Lankan public services

<a href="https://nextjs.org"><img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16.4-000000?style=for-the-badge&logo=next.js&logoColor=white"></a>
<a href="https://react.dev"><img alt="React 19" src="https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white"></a>
<a href="https://www.typescriptlang.org"><img alt="TypeScript 5.7" src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white"></a>
<a href="https://tailwindcss.com"><img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white"></a>
<br/>
<a href="https://supabase.com"><img alt="Supabase Auth and Postgres" src="https://img.shields.io/badge/Supabase-Auth_%2B_pgvector-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white"></a>
<a href="https://ai.google.dev"><img alt="Google Gemini" src="https://img.shields.io/badge/Google_Gemini-3.5_Flash-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white"></a>
<a href="https://vercel.com"><img alt="Vercel" src="https://img.shields.io/badge/Vercel-Hosted-111827?style=for-the-badge&logo=vercel&logoColor=white"></a>
<img alt="Languages" src="https://img.shields.io/badge/Languages-English_%7C_Sinhala_%7C_Tamil-6B63C8?style=for-the-badge">
<img alt="Status" src="https://img.shields.io/badge/Status-Prototype-D97706?style=for-the-badge">

**A trilingual public-service guidance prototype for guests, citizens, and authorized staff.**

[Overview](#overview) | [Architecture](#architecture) | [Service Guides](#covered-service-guides) | [Routes and APIs](#application-routes-and-apis) | [Database and Security](#database-and-security) | [Run Locally](#run-locally) | [Deploy on Vercel](#deploy-on-vercel) | [Safety and Privacy](#safety-and-privacy)

</div>

---

## Overview

**CivicLens** helps people navigate Sri Lankan public services without wading through scattered instructions. Guests can read scoped preparation guides and official department links immediately with no sign-in required; signed-in citizens can sync checklists, save services, chat with a guided trilingual assistant, and run preliminary form reviews on sample documents; and authorized staff can curate services, source verification dates, and searchable knowledge chunks.

> [!IMPORTANT]
> **Prototype notice:** CivicLens is not an official government service. It does not submit applications, verify identity, authenticate documents, or guarantee that an application is complete. Always confirm current fees, forms, and office rules directly with the responsible department.

---

## Project Report & Demonstration

Explore the complete project documentation and watch the demonstration of CivicLens.

### 📄 Project Report
Access the full project report, including the project background, objectives, system design, implementation, and evaluation.

[**View CivicLens Project Report (PDF)**](https://drive.google.com/file/d/1YbWbcftm5i1zKm5LnSpPEBIx_d0TIcXm/view?usp=drive_link)

### 🎥 Project Demonstration Video
Watch the project demonstration to explore the system features, user interfaces, and key functionalities.

[**Watch CivicLens Project Demonstration**](https://drive.google.com/file/d/19C2ViRwBI7B863FZfO9ByBVDnzKhiOAM/view?usp=drive_link)

---
### Access Tiers

| Tier | Who it is for | Capabilities |
|---|---|---|
| **Guest** | Any visitor | Welcome portal, About page, public service catalogue, all 4 scoped service guides, local passport checklist, and verified official source register. |
| **Citizen** | Authenticated users | Saved services, cloud-synced passport checklist and dashboard, guided trilingual assistant (`English`, `Sinhala`, `Tamil`) with session history, and private document-review history. |
| **Staff (`editor` / `admin`)** | Role-assigned team | Role-protected `/admin` console to manage services, track official source checks, publish chunked and embedded knowledge documents, and view coarse `admin`-only usage analytics. |

---

## Architecture

CivicLens is built on **Next.js 16 (App Router)** with server-rendered pages, route handlers in Node.js runtime, **Supabase** (Auth, PostgreSQL, Row-Level Security, `pgvector` HNSW semantic search, and private Storage buckets), and **Google Gemini** (`gemini-3.5-flash` for generation and `gemini-embedding-001` for 768-dimension embeddings).

```mermaid
flowchart LR
    classDef client fill:#EEF2FF,stroke:#4F46E5,color:#1E1B4B,stroke-width:2px
    classDef app fill:#ECFDF5,stroke:#059669,color:#064E3B,stroke-width:2px
    classDef data fill:#EFF6FF,stroke:#2563EB,color:#1E3A8A,stroke-width:2px
    classDef ai fill:#FEF3C7,stroke:#D97706,color:#78350F,stroke-width:2px

    G["Guest Visitor<br/>Public guides & sources"]:::client
    C["Signed-In Citizen<br/>Checklists, chat & doc review"]:::client
    S["Authorized Staff<br/>Admin & editor console"]:::client

    NX["Next.js 16 App Router<br/>SSR pages & Node.js APIs"]:::app
    SB["Supabase<br/>Auth + Postgres RLS + pgvector"]:::data
    GM["Google Gemini API<br/>gemini-3.5-flash & gemini-embedding-001"]:::ai

    G --> NX
    C --> NX
    S --> NX
    NX --> SB
    NX --> GM
    SB -. "768-dim cosine retrieval<br/>(match_document_chunks)" .-> NX
```

### AI & Semantic Retrieval Flows

```mermaid
flowchart TD
    classDef staff fill:#F3E8FF,stroke:#7C3AED,color:#3B0764,stroke-width:2px
    classDef citizen fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px
    classDef store fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:2px
    classDef model fill:#FFEDD5,stroke:#EA580C,color:#7C2D12,stroke-width:2px

    K1["Staff submits reviewed source text<br/>POST /api/admin/knowledge"]:::staff --> K2["Chunk text (~1,200 chars)<br/>Generate 768-dim embeddings"]:::model
    K2 --> K3["Store in knowledge_documents<br/>& document_chunks (HNSW)"]:::store

    A1["Citizen asks question<br/>POST /api/assistant"]:::citizen --> A2["Embed query & run RPC<br/>match_document_chunks"]:::store
    A2 --> A3["Structured JSON answer<br/>in English, Sinhala, or Tamil"]:::model

    D1["Citizen uploads sample PDF/image<br/>POST /api/analyze (max 4 MB)"]:::citizen --> D2["In-memory Gemini review<br/>(raw file bytes not persisted)"]:::model
    D2 --> D3["Save metadata & analysis result<br/>to citizen history"]:::store
```

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Framework | Next.js `16.4.6` (App Router, Turbopack) | SSR/prerendered pages, layouts, and API route handlers |
| UI & Styling | React `19`, Tailwind CSS `4.3.3`, `lucide-react` | Responsive portal, localized UI components, and iconography |
| Language | TypeScript `5.7.3`, `zod` `4.1.0` | End-to-end type safety and strict API request validation |
| Backend & Auth | `@supabase/ssr`, `@supabase/supabase-js` | Cookie-based SSR sessions, Postgres RLS, `pgvector` HNSW search |
| AI & Embeddings | `@google/genai` (`gemini-3.5-flash`, `gemini-embedding-001`) | Structured trilingual Q&A, form-readiness review, and 768-dim RAG |
| Package Manager | `pnpm` `12.3.4` via Corepack | Locked dependency resolution (`pnpm-lock.yaml`) |
| Hosting | Vercel | Production hosting and serverless Node.js API execution |

---

## Covered Service Guides

All public guides are scoped strictly to researched procedures and explicitly route special cases back to the responsible Sri Lankan government authority.

| Service | Route | Authority | Scope & Exclusions | Desk Check |
|---|---|---|---|---|
| **Passport services** | `/services/passport` | Department of Immigration and Emigration | Ordinary passport new applications, renewals, replacements, and Form K-35A preparation. Diplomatic, official, and special cases refer to the Department. | `2026-12-03` |
| **National Identity Card** | `/services/nic` | Department for Registration of Persons (DRP) | **First-time NIC only** (age 15+, Form D.R.P/1,7,8, ICAO photo, certifying-officer route). Excludes lost cards, amendments, late applications, and dual citizenship. | `2026-12-03` |
| **Driving licence** | `/services/driving-licence` | Department of Motor Traffic (DMT) | **First-time light-vehicle licence** (written test age 17+, learner's permit, 3-month wait, practical age 18+, NTMI medical) and standard renewal. Excludes heavy vehicles, conversions, and duplicates. | `2026-12-07` |
| **Birth certificate** | `/services/birth-certificate` | Registrar General's Department (RGD) | **Local certified copy requests** via eBMD and **new hospital/home birth registration** (CR01). Excludes late registrations (over 3 months), overseas births, and amendments. | `2026-12-07` |

> [!NOTE]
> The recorded dates (`2026-12-03` and `2026-12-07`) reflect **CivicLens source desk reviews**, not government publication or revision dates. Official department pages reviewed did not display revision dates.

### Official Reference Links

- **Department of Immigration and Emigration:** [Passport requirements](https://www.immigration.gov.lk/pages_e.php?id=8) | [Application forms](https://www.immigration.gov.lk/pages_e.php?id=24) | [General instructions](https://www.immigration.gov.lk/pages_e.php?id=7)
- **Department for Registration of Persons:** [Obtaining a NIC](https://drp.gov.lk/en/normal.php) | [ICAO photographs](https://drp.gov.lk/en/icao.php)
- **Department of Motor Traffic:** [New driving licence](https://dmt.gov.lk/index.php?id=48&lang=en&option=com_content&view=article) | [Renewal and extension](https://dmt.gov.lk/index.php?Itemid=180&id=49&lang=en&option=com_content&view=article)
- **Registrar General's Department:** [Online certified copies (eBMD)](https://www.rgd.gov.lk/web/index.php/en/e-services/e-bmd/request-certified-copies-of-birth-marriage-and-death-certificates-online) | [Birth registration](https://www.rgd.gov.lk/web/index.php/en/component/content/article/birth-registration?Itemid=135&catid=10%3Abirth) | [Late or unregistered births](https://www.rgd.gov.lk/web/index.php/en/services/civil-registration/birth/registration-of-unregistered-birth)

---

## Application Routes and APIs

### Pages

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Welcome portal with Guest, Citizen, and Staff entry cards |
| `/about` | Public | Project overview, scope boundaries, and safety principles |
| `/services` | Public | Public service catalogue with live database sync and static fallback |
| `/services/[slug]` | Public | Detailed guide for `passport`, `nic`, `driving-licence`, and `birth-certificate` |
| `/sources` | Public | Official source register with recorded CivicLens check dates and notes |
| `/checklist` | Public + Sync | Interactive personalized passport preparation checklist (`localStorage` + account sync) |
| `/auth` | Public | Citizen/staff sign-in, sign-up, and password-reset request |
| `/auth/callback` | Public | Supabase email confirmation and auth callback handler |
| `/auth/reset-password` | Public | Password reset completion page |
| `/dashboard` | Citizen | Saved services, checklist sync status, chat history, and document review history |
| `/assistant` | Citizen | Guided trilingual AI assistant with structured responses and citations |
| `/document-checker` | Citizen | Sample form reviewer (`PDF`, `PNG`, `JPG`, `WEBP` up to 4 MB) |
| `/staff` | Public | Staff workspace sign-in entry page |
| `/admin` | Staff | Staff dashboard summary (services, sources, knowledge docs, chunks, usage count) |
| `/admin/services` | Staff | Manage service listings, summaries, authorities, and publication status |
| `/admin/sources` | Staff | Maintain official department URLs, source types, and verification dates |
| `/admin/knowledge` | Staff | Publish reviewed source text and generate 768-dim Gemini embeddings |
| `/admin/analytics` | Admin only | View anonymized coarse `usage_events` counters |

### API Endpoints

| Endpoint | Method | Auth Required | Purpose |
|---|---|---|---|
| `/api/assistant` | `POST` | Citizen (`401` if unauthenticated) | Validates prompt (`1..3,000` chars) and language (`English` \| `Sinhala` \| `Tamil`), embeds non-passport queries via Gemini, searches `match_document_chunks`, and returns structured JSON guidance. |
| `/api/analyze` | `POST` | Citizen (`401` if unauthenticated) | Accepts `multipart/form-data` (`PDF`, `PNG`, `JPG`, `WEBP`, `<= 4 MB`), reviews blank/unclear fields via Gemini without storing file bytes, and logs analysis summary for the user. |
| `/api/admin/knowledge` | `POST` | Staff `admin` or `editor` (`401`/`403`) | Splits reviewed source text into chunks, embeds batches of 8 with `gemini-embedding-001` (`768` dims), and persists `knowledge_documents` + `document_chunks`. |

---

## Database and Security

All SQL definitions live in [`supabase/schema.sql`](supabase/schema.sql) and [`supabase/rag.sql`](supabase/rag.sql). Row-Level Security (RLS) is enabled across every table, and anonymous (`anon`) read policies are isolated from staff role checks (`public.has_staff_role(...)`) so guest queries work cleanly without elevating `anon` privileges.

| Component | Objects | Purpose |
|---|---|---|
| **Identity & Roles** | `profiles`, `user_roles`, `has_staff_role()` | Separates user preferences (`preferred_language`) from `admin`/`editor` role grants. |
| **Catalogue & Sources** | `services`, `service_sources` | Stores public services (`draft`, `link_only`, `published`, `archived`) and verified source URLs. |
| **RAG Knowledge Base** | `knowledge_documents`, `document_chunks`, `match_document_chunks()` | Stores reviewed text and 768-dim `vector` embeddings with HNSW cosine index. |
| **Citizen Activity** | `saved_services`, `checklists`, `checklist_items`, `chat_sessions`, `chat_messages` | Private per-user persistence enforced by `auth.uid()` RLS policies. |
| **Document Review** | `uploaded_documents`, `document_analyses` | Private metadata and analysis JSON results; raw uploaded bytes are not saved by the API. |
| **Analytics** | `usage_events` | Coarse anonymized event counters (`service_viewed`, `assistant_question`, `document_analysis`, etc.); readable by `admin` only. |
| **Private Storage** | `civic-uploads`, `civic-guidelines` | Non-public buckets (`10 MB` user cap / `20 MB` staff cap, strict MIME allowlist). |

---

## Project Progress

| Work Area | Current Status |
|---|---|
| Public, citizen, and staff routes | Implemented; full role and account E2E checks tracked in [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md) |
| Passport & first-time NIC desk review | Checked `2026-12-03` against official DIE / DRP pages |
| Driving licence & birth certificate guides | Checked `2026-12-07` against official DMT / RGD pages |
| Personalized passport checklist | Interactive conditional items with `localStorage` and Supabase account sync |
| Trilingual UI & assistant | `English`, `Sinhala`, and `Tamil` UI translations + assistant language preference; native-speaker review pending |
| Semantic knowledge library | Schema, embedding ingestion, and RPC wired; populate reviewed source texts via `/admin/knowledge` |
| Security & release verification | Complete the manual checks in [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md) and [`docs/SUPABASE_HANDOFF.md`](docs/SUPABASE_HANDOFF.md) |

---

## Run Locally

### Prerequisites

- **Node.js** `20.9` or later
- **Corepack** and **pnpm** `12.3.4` (`corepack enable`)
- A **Supabase** project (for accounts, checklists, and knowledge search; guest browsing works without it)
- A **Google Gemini API key** (for assistant replies, document review, and embeddings)

### 1. Install Dependencies

```bash
corepack pnpm install
```

### 2. Configure Environment Variables

Copy [`.env.example`](.env.example) to `.env.local` (already gitignored):

```env
# Google Gemini (server-side only)
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash
GEMINI_EMBEDDING_MODEL=gemini-embedding-001

# Supabase (required for auth, saved data, and admin tools)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_your_key
```

> [!WARNING]
> Never commit `.env.local`, and never expose `GEMINI_API_KEY` or a Supabase `service_role` / secret key in `NEXT_PUBLIC_*` variables or client components.

### 3. Set Up Supabase

1. Run [`supabase/schema.sql`](supabase/schema.sql) in the **Supabase SQL Editor** (creates tables, RLS policies, private buckets, and seeds services/sources).
2. Run [`supabase/rag.sql`](supabase/rag.sql) in the **SQL Editor** to create the `match_document_chunks` semantic search RPC.
3. Under **Authentication -> URL Configuration -> Redirect URLs**, add `http://localhost:3000/**` (and your production URL).
4. Grant staff roles (`admin` or `editor`) only to trusted accounts using the SQL snippet in [`docs/SUPABASE_HANDOFF.md`](docs/SUPABASE_HANDOFF.md).

### 4. Start the Development Server

```bash
corepack pnpm dev
```

Open `http://localhost:3000`.

### Available Scripts

| Command | Description |
|---|---|
| `corepack pnpm dev` | Start Next.js development server |
| `corepack pnpm build` | Build production application |
| `corepack pnpm start` | Start production server |
| `corepack pnpm lint` | Run ESLint across the repository |

---

## Deploy on Vercel

1. Import the repository into **Vercel** (framework preset: **Next.js**).
2. In **Project Settings -> Environment Variables**, add all 5 variables (`GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_EMBEDDING_MODEL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) for **Production** and **Preview**.
3. Add `https://<your-vercel-domain>/**` to **Supabase Authentication -> Redirect URLs**.
4. Redeploy without build cache so `NEXT_PUBLIC_*` values are compiled into the client bundle.

---

## Safety and Privacy

- **Sample files only:** Do not upload real passports, NICs, birth certificates, or personal records during prototype testing.
- **Transient file handling:** `/api/analyze` caps uploads at **4 MB**, sends file bytes directly to Gemini for analysis, and does not persist raw files in storage; only filename, MIME metadata, and the analysis text are stored for signed-in citizens.
- **No fabricated legal rules:** The assistant is instructed not to invent fees, deadlines, office hours, appointments, or eligibility criteria.
- **Pre-release requirements:** Before any public launch, complete consent, retention cleanup, rate limiting, abuse protection, malware scanning, audit logging, and security verification as outlined in [`docs/SUPABASE_HANDOFF.md`](docs/SUPABASE_HANDOFF.md) and [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md).

---

## Repository Structure

```text
CivicLense/
├── app/                     # App Router pages and API route handlers
│   ├── about/               # Public about page
│   ├── admin/               # Staff console (services, sources, knowledge, analytics)
│   ├── api/                 # Node.js APIs (/assistant, /analyze, /admin/knowledge)
│   ├── assistant/           # Signed-in trilingual AI assistant page
│   ├── auth/                # Sign-in, callback, and password-reset pages
│   ├── checklist/           # Interactive passport preparation checklist
│   ├── dashboard/           # Citizen dashboard
│   ├── document-checker/    # Sample document review page
│   ├── services/            # Service catalogue and dynamic [slug] guide pages
│   ├── sources/             # Official department source register
│   └── staff/               # Staff entry page
├── components/              # Shared UI, layout, auth gates, and admin components
├── docs/                    # Supabase handoff and manual test plan
├── lib/                     # Knowledge snapshot, translations, service data, Supabase clients
├── public/                  # Static background assets and credits
├── supabase/                # Database schema, RLS policies, and pgvector RAG RPC
├── .env.example             # Environment variable template
└── package.json             # Dependencies and scripts
```

### Related Documentation

- [`START_HERE.txt`](START_HERE.txt) — Quick setup summary
- [`docs/SUPABASE_HANDOFF.md`](docs/SUPABASE_HANDOFF.md) — Schema design, staff roles, RLS, and privacy checklist
- [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md) — Manual verification steps before demo or release

---

<div align="center">

**CivicLens Prototype — Built for clearer public-service preparation in Sri Lanka. Always verify current requirements with the responsible government department.**

</div>
