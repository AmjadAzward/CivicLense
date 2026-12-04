<div align="center">

# CivicLens

### Clearer paths through Sri Lankan public services

<a href="https://nextjs.org"><img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-111827?logo=next.js"></a>
<a href="https://www.typescriptlang.org"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white"></a>
<a href="https://supabase.com"><img alt="Supabase" src="https://img.shields.io/badge/Supabase-auth%20and%20data-3ECF8E?logo=supabase&logoColor=white"></a>
<img alt="Prototype" src="https://img.shields.io/badge/status-prototype-E7A23B">
<img alt="Languages" src="https://img.shields.io/badge/languages-English%20%7C%20Sinhala%20%7C%20Tamil-6B63C8">

**A public-service guidance prototype for guests, citizens, and authorized staff.**

[Local setup](#run-locally) · [Current progress](#project-progress) · [Safety and limits](#safety-and-privacy)

</div>

---

## What CivicLens does

CivicLens helps people find official Sri Lankan public-service information, prepare for a service, and follow links back to the responsible department.

| Access path | What is available |
|---|---|
| **Guest** | About page, public service catalogue, service guide, and official sources |
| **Citizen** | Saved services, a personalized passport checklist, assistant history, and private document-review history |
| **Staff** | Role-protected tools for service listings, official sources, reviewed knowledge, and admin analytics |

Passport guidance and a narrowly scoped **first-time NIC guide** are available. Driving-licence and birth-certificate entries remain official links only.

## Project progress

| Work area | Status |
|---|---|
| Public, citizen, and staff access paths | Implemented; account and role flows still need manual verification |
| Passport and first-time NIC source desk review | Checked on **2026-12-03** against official department pages; the pages show no publication or revision date |
| Passport checklist | Personalized questions and conditional items implemented; test local and account sync before demo |
| English, Sinhala, and Tamil assistant replies | Supported by the language preference; response quality has not yet been reviewed |
| Interface translation | First-pass translations cover core public pages, account flows, checklist, dashboard, assistant, document review, and staff navigation; admin forms and some dynamic content remain English, and all translations need native review |
| Hosted Supabase schema | Updated SQL includes NIC source dates and publication status; it has not been rerun or verified in the hosted project |
| Other service guides and verified knowledge | Not complete; research and human review are required |
| Privacy, roles, and release checks | Not complete; follow [the manual test plan](docs/TEST_PLAN.md) with the configured Supabase project |

The date above records a CivicLens page check, **not** a government publication date or a guarantee that requirements remain current. Recheck live instructions with the Department before relying on them.

> **Prototype notice:** CivicLens does not submit applications, verify identity, authenticate documents, or guarantee that an application is complete. It is not an official government service.

## Run locally

### Requirements

- Node.js 20.9 or later
- Corepack and pnpm (the project pins pnpm 12.3.4)
- A Supabase project for accounts and citizen features
- A Gemini API key for live assistant answers, document review, and knowledge embeddings

### Setup

1. Install the locked dependencies:

   ```bash
   corepack pnpm install
   ```

2. Copy `.env.example` to `.env.local`.
3. Set the Supabase project URL and publishable key:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_publishable_key
   ```

4. Add a Gemini key for AI features. The key must remain server-side:

   ```env
   GEMINI_API_KEY=your_key
   GEMINI_MODEL=gemini-2.5-flash
   ```

5. Start the development server and open http://localhost:3000:

   ```bash
   corepack pnpm dev
   ```

Public browsing works without Gemini. Live AI features require `GEMINI_API_KEY`. Keep all credentials out of source control, screenshots, and browser-exposed variables.

## Supabase setup

1. Create a Supabase project and configure its Auth redirect allowlist for your local URL.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor.
3. Run [`supabase/rag.sql`](supabase/rag.sql) to add semantic search.
4. Assign `admin` or `editor` roles only to trusted staff using the SQL instructions at the bottom of `schema.sql`.
5. Configure the public environment variables in `.env.local`. Never use a service-role or secret key in browser code.

The schema creates database tables, row-level security policies, and private buckets. Reapplying the updated schema records the 2026-12-03 source check for the three passport references; the hosted database is not changed by a Git push. See [the Supabase handoff](docs/SUPABASE_HANDOFF.md) for role, privacy, and setup details.

## Main pages

| Path | Purpose |
|---|---|
| `/` | Welcome page and access choices |
| `/about` | About CivicLens |
| `/services` | Public service catalogue |
| `/services/passport` | Passport preparation guide |
| `/sources` | Official source register and recorded check dates |
| `/auth` | Citizen sign-in, account creation, and recovery |
| `/dashboard` | Citizen's saved services and history |
| `/checklist` | Personalized passport checklist |
| `/assistant` | Signed-in assistant |
| `/document-checker` | Signed-in document review |
| `/staff` | Staff entry |
| `/admin` | Role-protected staff console |

## Passport source review

The source pages were opened on **2026-12-03**:

- [Passport information](https://www.immigration.gov.lk/pages_e.php?id=8)
- [Application forms](https://www.immigration.gov.lk/pages_e.php?id=24)
- [General passport instructions](https://www.immigration.gov.lk/pages_e.php?id=7)

The pages list Form K-35A and supporting documents for ordinary passports, including the birth certificate, NIC, photo-studio acknowledgement, and conditional documents. General instructions describe photo-studio digital photographs and fingerprint requirements.

The [Department for Registration of Persons' NIC page](https://drp.gov.lk/en/normal.php) and its [ICAO photo information](https://drp.gov.lk/en/icao.php) were also reviewed on **2026-12-03**. CivicLens now covers first-time NIC applications only: age 15+, listed documents, and the certifying-officer route. Lost cards, amendments, late applications, dual citizenship, and special cases are not covered by this guide.

None of these pages show a publication or revision date; treat the contents as dated snapshots and confirm exact procedures directly with the responsible Department. The assistant is instructed not to treat listed fees or processing times as verified current guidance.

## Safety and privacy

- Use fabricated, non-identifying files for demonstrations. Do not upload real passports, NICs, birth certificates, or other identity records.
- Document bytes are sent to Gemini for review and are not stored by CivicLens. For signed-in citizens, the filename and analysis result are stored in private account history. Provider-side handling is governed by Google's terms and settings.
- Assistant guidance is not legal advice. It must not invent fees, deadlines, office hours, appointments, or eligibility rules.
- Document review is preliminary and does not authenticate a document or determine government acceptance.
- The database schema is present in the repository, but hosted RLS, role, and account behavior must still be validated against the configured project.
- Before public release, add and verify the consent, retention, privacy, rate-limiting, abuse-protection, file-scanning, audit, monitoring, and security-review measures documented in the handoff.

## Project documents

- [`START_HERE.txt`](START_HERE.txt) — short setup instructions
- [`docs/SUPABASE_HANDOFF.md`](docs/SUPABASE_HANDOFF.md) — schema, roles, and privacy notes
- [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md) — manual checks required before a demo or release

---

<div align="center">

**CivicLens is a prototype. Verify requirements with the responsible government department.**

</div>
