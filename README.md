# CivicLens — Government Service Navigator

**Tagline:** Your guide to public access.

CivicLens is a Sri Lankan public-service guide. It helps people understand a service, prepare documents, and confirm requirements with the responsible government department. The passport guide is the only step-by-step guide currently researched.

## Citizen flow

1. Browse the service catalogue and choose passport guidance.
2. Review the general document list and conditional requirements.
3. Track preparation in a checklist saved on the current device.
4. Optionally review a fabricated sample form or ask the assistant a question.
5. Confirm current instructions through official Department links.

Other services are marked as official links only until their guides are researched.

> This is a hackathon MVP starter, not a production government service. It does not submit applications, verify identity, authenticate documents, or guarantee that an application is complete.

## 1. Requirements
- Node.js 20.9 or later
- Node.js package manager via Corepack/pnpm
- A Google Gemini API key (for live AI features)
- Optional: Supabase project (for authentication and future persistent data)

## 2. Run locally
1. Open the project folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:
   ```bash
   corepack pnpm install
   ```
5. Copy `.env.example` to `.env.local`.
6. Add your Gemini key:
   ```env
   GEMINI_API_KEY=your_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```
7. Start:
   ```bash
   corepack pnpm dev
   ```
8. Visit http://localhost:3000

Without a Gemini key, the UI and static passport guide still work. The assistant returns a setup message and document analysis is disabled.

## 3. Gemini API key
Get a key from Google AI Studio: https://aistudio.google.com/app/apikey

Keep the key only in `.env.local`. Never put it in a client component, GitHub repository, screenshot, or public frontend variable. Restart `corepack pnpm dev` after changing environment variables.

## 4. Optional Supabase setup
1. Create a Supabase project: https://supabase.com/
2. Copy Project URL and anon/public key into `.env.local`.
3. Run `supabase/schema.sql` in Supabase SQL Editor.
4. If you want admin tools, sign up the intended administrator and follow the role bootstrap instructions at the bottom of `supabase/schema.sql`.
5. Visit `/auth` to test sign-up/sign-in.

Supabase auth is a starter integration. Check email confirmation and redirect URL settings in Supabase. The schema includes tables and RLS for the planned database features, but the application interfaces are not connected to most of them yet. See [docs/SUPABASE_HANDOFF.md](docs/SUPABASE_HANDOFF.md) for the table map and integration notes. Checklist progress currently saves in local browser storage on this device until a frontend/backend integration connects it.

## 5. Pages and API
| Path | Purpose |
|---|---|
| `/` | Public-service overview and search |
| `/dashboard` | Redirects to the overview |
| `/services` | Service catalogue |
| `/services/passport` | Passport guide |
| `/assistant` | Gemini Q&A |
| `/checklist` | Interactive checklist |
| `/document-checker` | PDF/image analysis |
| `/sources` | Official information links |
| `/auth` | Optional Supabase auth |
| `/api/assistant` | Server-side Gemini text endpoint |
| `/api/analyze` | Server-side Gemini document endpoint |

## 6. Project structure

The `app` directory defines the Next.js routes. For example, `/assistant` is the assistant screen, while `app/api/assistant/route.ts` is its server endpoint. The matching `assistant` names are intentional: one is the page, the other is the API it calls.

Supabase appears in two places for different responsibilities: `lib/supabase/` contains the browser and server connection helpers; the top-level `supabase/schema.sql` is the database schema to apply in Supabase. They are related, not duplicate copies.

```text
CivicLens/
├── app/
│   ├── api/
│   │   ├── assistant/route.ts     # POST /api/assistant
│   │   └── analyze/route.ts        # POST /api/analyze
│   ├── assistant/page.tsx
│   ├── auth/page.tsx
│   ├── checklist/page.tsx
│   ├── dashboard/page.tsx         # Redirects to the overview
│   ├── document-checker/page.tsx
│   ├── services/[slug]/page.tsx
│   ├── services/page.tsx
│   ├── sources/page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── assistant/
│   ├── branding/
│   ├── layout/
│   ├── overview/
│   ├── providers/
│   └── ui/
├── lib/
│   ├── supabase/client.ts         # Browser connection helper
│   ├── supabase/server.ts         # Server connection helper
│   ├── knowledge.ts
│   └── services.ts
├── supabase/schema.sql            # Database schema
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
- The document endpoint sends the selected file to Gemini for analysis. The app code does not persist the file, but upstream provider processing is subject to Google's terms and settings.
- The assistant must not invent fees, deadlines, office hours, appointments, eligibility rules or legal advice.
- Document analysis is preliminary; it does not authenticate a document or determine government acceptance.
- Before public launch add request rate limiting, abuse protection, file scanning, audit logging, consent and retention policy, privacy notice, stronger auth flows, monitoring, automated tests and a security review.
- Add a verified retrieval pipeline (e.g. approved official documents indexed with source URL, publication/verification date and relevant excerpts) before broadening beyond passport guidance.

## 9. Team handoff
The green frontend flow is in place. See [docs/TEAM_PLAN.md](docs/TEAM_PLAN.md) for the database and source-verification tasks to take next.

## 10. 3-minute demo
1. (0:00–0:25) Introduce the citizen problem and CivicLens.
2. (0:25–1:05) Ask the assistant about passport renewal in Sinhala or English.
3. (1:05–1:35) Open passport guide and checklist; tick prepared documents.
4. (1:35–2:20) Upload a fabricated sample form and show Gemini's blank-field review.
5. (2:20–3:00) Open official source links; explain how verified-source retrieval and saved checklists can expand the platform.
