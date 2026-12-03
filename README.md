# CivicLens — Government Service Navigator

**Tagline:** Your guide to public access.

CivicLens is a Sri Lankan public-service guide. It helps people understand a service, prepare documents, and confirm requirements with the responsible government department. The passport guide is the only step-by-step guide currently researched.

## Visitor, citizen, and staff access

1. Start at `/` and choose guest browsing, a citizen account, or staff access.
2. Guests can read the About page, service catalogue, public guides, and official links without signing in.
3. Citizens sign in to use the assistant, sync their checklist, save services, and retain private document-review history.
4. Staff sign in through `/staff`. The staff workspace at `/admin` requires an assigned `admin` or `editor` role.
5. Confirm current instructions through official Department links.

Other services are marked as official links only until their guides are researched.

> This is a hackathon MVP starter, not a production government service. It does not submit applications, verify identity, authenticate documents, or guarantee that an application is complete.

## 1. Requirements
- Node.js 20.9 or later
- Node.js package manager via Corepack/pnpm
- Supabase project (required for accounts and citizen benefits)
- Optional: Gemini API key (required for live AI and publishing searchable knowledge)

## 2. Run locally
1. Open the project folder in VS Code.
2. Open Terminal → New Terminal.
3. Install dependencies:
   ```bash
   corepack pnpm install
   ```
4. Copy `.env.example` to `.env.local`.
5. Add your Supabase Project URL and publishable key to `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_publishable_key
   ```
6. When ready, add a Gemini key (otherwise leave `GEMINI_API_KEY` blank):
   ```env
   GEMINI_API_KEY=your_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```
7. Start the app:
   ```bash
   corepack pnpm dev
   ```
8. Visit http://localhost:3000

Without a Gemini key, public browsing and account-backed features still work. Live assistant answers and document analysis are unavailable, and knowledge can be saved as a draft but not published for semantic search.

## 3. Gemini API key
Get a key from Google AI Studio: https://aistudio.google.com/app/apikey

Keep the key only in `.env.local`. Never put it in a client component, GitHub repository, screenshot, or public frontend variable. Restart `corepack pnpm dev` after changing environment variables.

## 4. Supabase setup
1. Create a Supabase project: https://supabase.com/
2. Copy the Project URL and publishable key into `.env.local`.
3. Run `supabase/schema.sql` in Supabase SQL Editor.
4. Run `supabase/rag.sql` once to add semantic search.
5. Assign the trusted staff account its `admin` role using the SQL instructions at the bottom of `supabase/schema.sql`.
6. Visit `/` to choose an access path, `/auth` for citizen sign-in, or `/staff` for staff access.

Supabase auth is a starter integration. Add `http://localhost:3000/**` to the Supabase Auth redirect URL allowlist. Never add a Supabase secret/service-role key to `.env.local` or browser code. See [docs/SUPABASE_HANDOFF.md](docs/SUPABASE_HANDOFF.md) for the table map, role setup, and privacy notes.

## 5. Pages and API
| Path | Purpose |
|---|---|
| `/` | Visitor, citizen, and staff entry page |
| `/about` | Public About CivicLens page |
| `/staff` | Staff sign-in and role entry |
| `/admin` | Role-protected staff console |
| `/dashboard` | Citizen account dashboard |
| `/services` | Service catalogue |
| `/services/passport` | Passport guide |
| `/assistant` | Signed-in citizen assistant |
| `/checklist` | Signed-in citizen checklist |
| `/document-checker` | Signed-in citizen PDF/image review |
| `/sources` | Official information links |
| `/auth` | Supabase citizen/staff sign-in and account creation |
| `/api/assistant` | Server-side Gemini text endpoint |
| `/api/analyze` | Server-side Gemini document endpoint |

## Project documents

- [`START_HERE.txt`](START_HERE.txt) — short local setup steps.
- [`docs/SUPABASE_HANDOFF.md`](docs/SUPABASE_HANDOFF.md) — database tables, roles, and integration notes.
- [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md) — manual checks to complete before a demo or release.

## 6. Project structure

The `app` directory defines the Next.js routes. Public pages include `/`, `/about`, `/services`, and `/sources`. Citizen benefits require authentication. Staff pages live under `/admin` and require an `admin` or `editor` role.

Supabase appears in two places for different responsibilities: `lib/supabase/` contains browser and server connection helpers; the top-level `supabase/` directory contains SQL to apply in Supabase. They are related, not duplicate copies.

```text
CivicLens/
├── app/
│   ├── about/                      # Public About page
│   ├── admin/                      # Role-guarded staff console
│   ├── api/                        # Assistant, analysis, and admin APIs
│   ├── assistant/                  # Citizen-only assistant
│   ├── auth/                       # Sign-in and recovery flows
│   ├── checklist/                  # Citizen-only checklist
│   ├── dashboard/                  # Citizen account dashboard
│   ├── document-checker/            # Citizen-only document review
│   ├── services/                   # Public catalogue and guides
│   ├── sources/                    # Public source register
│   ├── staff/                      # Staff entry page
│   └── page.tsx                    # Guest/citizen/staff welcome page
├── components/
│   ├── admin/                      # Staff header and content managers
│   ├── assistant/
│   ├── auth/                       # Citizen access gate
│   ├── branding/
│   ├── layout/
│   ├── providers/
│   └── ui/
├── lib/
│   ├── supabase/client.ts         # Browser connection helper
│   ├── supabase/server.ts         # Server connection helper
│   ├── knowledge.ts
│   └── services.ts
├── supabase/schema.sql            # Database schema and row-level security
├── supabase/rag.sql               # Semantic-search function
├── docs/
│   ├── SUPABASE_HANDOFF.md
│   └── TEST_PLAN.md
├── START_HERE.txt
├── .env.example
└── README.md
```

## 7. Official source references
Passport requirements and application links are seeded from:
- Department of Immigration and Emigration – passport information: https://www.immigration.gov.lk/pages_e.php?id=8
- Official application forms: https://www.immigration.gov.lk/pages_e.php?id=24
- General instructions: https://www.immigration.gov.lk/pages_e.php?id=7

The passport requirements text in `lib/knowledge.ts` is a small manually curated prototype snapshot, not live retrieval. Re-check it against the Department's current pages and record a verification date before relying on it. Other service cards are link-only until their procedures are researched and verified.

## 8. Safety, privacy and production gaps
- Use fictional sample documents for demonstrations. Do not upload real NICs, passports, birth certificates or other sensitive data.
- The document endpoint sends the selected file to Gemini for analysis. CivicLens does not store the file itself; signed-in users' analysis text and filename are saved to private account history. Upstream provider processing is subject to Google's terms and settings.
- The assistant must not invent fees, deadlines, office hours, appointments, eligibility rules or legal advice.
- Document analysis is preliminary; it does not authenticate a document or determine government acceptance.
- Before public launch add request rate limiting, abuse protection, file scanning, audit logging, consent and retention policy, privacy notice, stronger auth flows, monitoring, automated tests and a security review.
- Populate the knowledge library with human-verified official content and recorded verification dates before relying on semantic retrieval or broadening beyond passport guidance.

## 9. Team handoff
Before release, validate account privacy and role permissions, verify official passport content, review multilingual AI responses, and complete the manual checks in [docs/TEST_PLAN.md](docs/TEST_PLAN.md).

## 10. 3-minute demo
1. (0:00–0:25) Introduce the citizen problem and CivicLens.
2. (0:25–1:05) Choose the citizen path, sign in, then ask the assistant about passport renewal in Sinhala or English.
3. (1:05–1:35) Open passport guide and checklist; tick prepared documents.
4. (1:35–2:20) Upload a fabricated sample form and show Gemini's blank-field review.
5. (2:20–3:00) Open official source links; explain how verified-source retrieval and saved checklists can expand the platform.
