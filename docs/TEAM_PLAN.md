# CivicLens team plan

## Product goal

Help Sri Lankan residents understand a public-service process, prepare the documents they may need, and confirm current requirements with the responsible department. Passport is the first complete guide; other services stay link-only until verified.

## Frontend — you

The main green user flow is in place:

`Landing → Service catalogue → Passport guide → Checklist → Optional form review → Official sources`

The assistant is an optional path from the dashboard, landing page, guide, and checklist. Keep new UI work inside this flow and use the shared `lib/services.ts` catalogue.

Remaining frontend work after backend integration:

- Connect signed-in checklist state to the database, retaining local progress for guests.
- Show clear save, loading, and error states when syncing.
- Check the flow on mobile and keyboard-only navigation.
- Do not show a service guide as available until its content is verified.

## Member 2 — database and accounts

**Goal:** make accounts and checklist progress reliable without exposing one user's data to another.

- Review and apply `supabase/schema.sql`; add any needed profile/checklist fields and indexes.
- Set up and document Supabase authentication, redirect URLs, and account recovery.
- Add row-level security policies and verify that users can only read or change their own profile and checklist.
- Connect signed-in users&apos; passport checklist to Supabase; keep the current local-storage behavior for guests and decide how to reconcile it after sign-in.
- Seed official-source records with verification dates only after Member 3 checks them.
- Document required environment variables and a clean local setup.

**Deliverable:** schema/migrations, working authenticated checklist persistence, and setup notes. Do not store uploaded identity documents in the database.

## Member 3 — official information and AI

**Goal:** make the passport guidance accurate, traceable, and safe in English, Sinhala, and Tamil.

- Compare `lib/knowledge.ts` with the current official passport requirements and application forms.
- Record the source URL and verification date for each confirmed requirement; label conditional documents clearly.
- Review the assistant prompt and answers for unknown fees, timelines, eligibility, and unrelated service questions.
- Test the same common and edge-case questions in English, Sinhala, and Tamil; note mistranslations and unsupported claims.
- Review the sample-form checker with fabricated files only; ensure it never claims authenticity or government acceptance.
- Propose the next service guide only when its official source material is verified.

**Deliverable:** reviewed passport snapshot, dated source register, and a short multilingual AI review log. Do not add unverified requirements.

## Integration checkpoints

1. Member 3 supplies verified source records and content.
2. Member 2 supplies the schema, access rules, and persistence interface.
3. Frontend connects the interface and checks the complete citizen flow.
4. All three rehearse the demo with a fabricated form and confirm that official sources are easy to reach.

## Acceptance criteria

- A resident can find the passport guide, mark checklist items, and reach current official instructions.
- Checklist progress remains on the device for guests and syncs for signed-in users after integration.
- Conditional requirements are visibly labelled.
- AI says when it cannot verify something and points to an appropriate official source.
- No real identity documents are requested for a demo.
