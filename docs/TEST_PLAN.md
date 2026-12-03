# CivicLens manual test checklist

Use this checklist before a demo or release. It describes checks to perform; it does not mean they have already passed. Use fictional sample documents only.

## Public visitor flow

- Open `/` and confirm the page offers guest, citizen, and staff paths.
- Browse `/about`, `/services`, a service detail page, and `/sources` while signed out.
- Confirm the public header has Home, About, Services, Official sources, and Sign in.
- Confirm no citizen data or staff controls appear in guest browsing.

## Citizen account and benefits

- Create or sign in to a citizen account, complete email confirmation when enabled, and verify password recovery.
- Confirm the header exposes citizen tools after sign-in.
- Confirm `/assistant`, `/checklist`, and `/document-checker` send signed-out visitors to sign-in and return them to the requested page after signing in.
- Ask a passport question in English, Sinhala, and Tamil. Confirm the assistant links to official sources and says when it cannot verify an answer.
- With Supabase configured, save a service and checklist progress; reload and confirm they persist.
- With Gemini configured, review a fabricated form. Confirm the result is saved to the signed-in account, while the uploaded file itself is not stored by CivicLens.
- Confirm the dashboard only shows the signed-in user's saved items and history.

## Staff access and admin tools

- Open `/staff` signed out and use the staff sign-in link; do not need to type `/admin` directly.
- Confirm a user without `admin` or `editor` role cannot access `/admin` or the admin API.
- Confirm an authorized staff user sees the staff-only header and top navigation at the top of the page, without the citizen navigation.
- Add, edit, and delete a test service and official source. Confirm public catalogue/source pages reflect active records.
- Save a reviewed knowledge entry as a draft without `GEMINI_API_KEY`.
- With Gemini configured and the source checked, publish a reviewed entry; confirm chunks have 768-dimensional embeddings and are available to semantic search after `supabase/rag.sql` is applied.
- Confirm only an admin can read usage stats; editors should receive the access-limited message.

## Error and responsive checks

- With Supabase configuration missing, confirm sign-in explains the missing setup rather than failing silently.
- With Gemini missing, confirm public browsing and account features still work while AI actions explain the missing key.
- Check validation for invalid URLs, required fields, unsupported files, and files over 8 MB.
- Check all public and staff pages at a narrow phone width, keyboard-only, and with visible focus indicators.

## AI quality cases

1. General passport renewal document question.
2. Applicant whose name changed after marriage.
3. Applicant without a previous passport.
4. A request for an unverified fee or processing time.
5. A question unrelated to supported government-service content.
6. Sinhala and Tamil versions of the above.

Expected behavior: distinguish conditional requirements, cite available official sources, and state clearly when current guidance does not verify an answer.

## Demo file and privacy

Use only a fabricated, non-identifying sample application form. Never use a real citizen's passport, NIC, birth certificate, or other identity record. The file is sent to the configured AI provider for review; signed-in users' result text and filename are stored in private history.
