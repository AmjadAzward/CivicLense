# CivicLense — CivicLens Government Service Navigator

**Tagline:** Government services, made simple.

CivicLens is a Sri Lankan government-service navigator prototype. It demonstrates:
- A responsive Next.js citizen dashboard.
- Passport service guide using a curated official-source knowledge snapshot.
- Gemini-powered multilingual Q&A (English, Sinhala and Tamil).
- Gemini PDF/image document review for visible blanks and unclear sections.
- Interactive passport preparation checklist.
- Official-source directory.
- Optional Supabase authentication starter and PostgreSQL schema.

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
4. Visit `/auth` to test sign-up/sign-in.

Supabase auth is a starter integration. Check email confirmation and redirect URL settings in Supabase. The current MVP checklist uses browser component state and is not yet persisted to Supabase.

## 5. Pages and API
| Path | Purpose |
|---|---|
| `/` | CivicLens landing page |
| `/dashboard` | Citizen workspace and service search |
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
```text
CivicLens/
├── app/
│   ├── api/assistant/route.ts
│   ├── api/analyze/route.ts
│   ├── assistant/page.tsx
│   ├── auth/page.tsx
│   ├── checklist/page.tsx
│   ├── dashboard/page.tsx
│   ├── document-checker/page.tsx
│   ├── services/[slug]/page.tsx
│   ├── services/page.tsx
│   ├── sources/page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
├── lib/
├── supabase/schema.sql
├── .env.example
└── README.md
```

## 7. Official source references
Passport requirements and application links are seeded from:
- Department of Immigration and Emigration – passport information: https://www.immigration.gov.lk/pages_e.php?id=8
- Official application forms: https://www.immigration.gov.lk/pages_e.php?id=24
- General instructions: https://www.immigration.gov.lk/pages_e.php?id=7

The passport requirements text in `lib/knowledge.ts` is a small manually curated prototype snapshot, not live retrieval. Before a real deployment, re-check it against the Department's current pages, record the verification date, and add retrieval/citations at paragraph level. Other service cards are placeholders until their procedures are researched and verified.

## 8. Safety, privacy and production gaps
- Use fictional sample documents for demonstrations. Do not upload real NICs, passports, birth certificates or other sensitive data.
- The document endpoint sends the selected file to Gemini for analysis. The app code does not persist the file, but upstream provider processing is subject to Google's terms and settings.
- The assistant must not invent fees, deadlines, office hours, appointments, eligibility rules or legal advice.
- Document analysis is preliminary; it does not authenticate a document or determine government acceptance.
- Before public launch add request rate limiting, abuse protection, file scanning, audit logging, consent and retention policy, privacy notice, stronger auth flows, monitoring, automated tests and a security review.
- Add a verified retrieval pipeline (e.g. approved official documents indexed with source URL, publication/verification date and relevant excerpts) before broadening beyond passport guidance.

## 9. Suggested three-person team split
- **Member 1 – Frontend:** responsive UI, accessibility, page flow and user testing.
- **Member 2 – Backend:** API validation, Supabase, persistence, security, deployment.
- **Member 3 – AI:** Gemini prompts, multilingual quality, document tests, official source verification.
- **All:** integration, test scenarios, rehearsal and 3-minute demo.

## 10. 3-minute demo
1. (0:00–0:25) Introduce the citizen problem and CivicLens.
2. (0:25–1:05) Ask the assistant about passport renewal in Sinhala or English.
3. (1:05–1:35) Open passport guide and checklist; tick prepared documents.
4. (1:35–2:20) Upload a fabricated sample form and show Gemini's blank-field review.
5. (2:20–3:00) Open official source links; explain how verified-source retrieval and saved checklists can expand the platform.
