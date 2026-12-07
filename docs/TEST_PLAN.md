# CivicLens manual test checklist

Use this checklist before a demo or release. It describes checks to perform; it does not mean they have already passed. Use fictional sample documents only.

## Public visitor flow

- Open `/` and confirm the page offers guest, citizen, and staff paths.
- Browse `/about`, `/services`, a service detail page, and `/sources` while signed out.
- Open `/services/nic` and confirm the first-time-only scope, certifying-officer route, dated DRP sources, and live-verification caveat are visible.
- Open `/services/driving-licence` and `/services/birth-certificate`; confirm their scope limits, official sources, and current-requirements caveats are visible.
- Switch the site language to Sinhala and Tamil on both routes; confirm guide instructions, caveats, source labels, and catalogue summaries are translated. Have fluent speakers review these translations before release.
- Confirm guests can read all service guides without signing in. Sign in as a citizen and confirm the same guides load and can be saved. Sign in as an authorized staff member and open **Public service guides** from the staff navigation.
- Confirm the public header has Home, About, Services, Official sources, and Sign in.
- Confirm no citizen data or staff controls appear in guest browsing.

## Citizen account and benefits

- Create or sign in to a citizen account, complete email confirmation when enabled, and verify password recovery.
- Confirm the header exposes citizen tools after sign-in.
- Confirm `/assistant`, `/checklist`, and `/document-checker` send signed-out visitors to sign-in and return them to the requested page after signing in.
- On `/checklist`, set each situation answer to Yes, No, and Not sure; confirm No hides only its related item and Not sure keeps it visible. Check progress, reload, and confirm answers and checked items persist.
- Confirm legacy local checklist progress and existing account rows with numeric item keys still load without losing checked items.
- Ask a passport question in English, Sinhala, and Tamil. Confirm the assistant links to official sources and says when it cannot verify an answer.
- With Supabase configured, save a service and checklist progress; reload and confirm they persist.
- With Gemini configured, review a fabricated form. Confirm the result is saved to the signed-in account, while the uploaded file itself is not stored by CivicLens.
- Confirm the dashboard only shows the signed-in user's saved items and history.

## Database privacy and account flows

These are live-project checks and remain incomplete until run against the configured Supabase project:

- Create two citizen test accounts. Save a service, checklist answers/progress, a chat, and a document-review result as account A; confirm account B and a signed-out browser cannot read or modify them.
- Sign out and back in as account A; confirm only A's records return. Delete a test record and confirm it is gone.
- Confirm a citizen cannot grant themselves a staff role or read staff-only records.
- Confirm an unassigned account cannot access staff pages, staff APIs, or staff source/knowledge CRUD.
- Confirm an editor can manage allowed content but cannot read usage analytics; confirm an admin can read analytics but does not gain access to citizens' private records.
- Confirm private storage policies restrict user files to their owner and staff guideline files to authorized staff.
- Verify email confirmation, sign-in, sign-out, password recovery, invalid credentials, expired recovery link, and redirect destinations.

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

## Interface translation and accessibility

- A first translation pass covers core public pages, account flows, the passport checklist, dashboard, assistant, document review, staff navigation, and the new driving-licence and birth-certificate guides. Admin forms, some dynamic messages, and other content remain English.
- Selecting Sinhala or Tamil also changes the assistant response preference. Review the interface translations with native speakers before describing the product as multilingual.
- Complete coverage for forms, errors, empty states, consent/privacy text, and staff tools in English, Sinhala, and Tamil.
- Check Sinhala and Tamil font rendering, keyboard navigation, focus visibility, labels, and narrow-screen layouts after translation.

## Demo file and privacy

Use only a fabricated, non-identifying sample application form. Never use a real citizen's passport, NIC, birth certificate, or other identity record. The file is sent to the configured AI provider for review; signed-in users' result text and filename are stored in private history.
