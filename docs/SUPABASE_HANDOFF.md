# Supabase database handoff

`supabase/schema.sql` creates the database foundation for citizen features and the admin knowledge workflow. It also upgrades the earlier starter tables (`profiles`, `checklists`, and `service_sources`) when they already exist.

## Apply it

1. Create a Supabase project and open **SQL Editor**.
2. Run the full `supabase/schema.sql` file. The latest version publishes the driving-licence and birth-certificate guides and records the DMT/RGD source checks dated 2026-12-07, alongside existing passport and NIC sources. This repository cannot access the hosted project, so verify the source rows and statuses in the intended project after running it.
3. Confirm the tables and private `civic-uploads` bucket exist.
4. Run `supabase/rag.sql` in SQL Editor to add the published-document semantic search function.
5. Put the project URL and anon/publishable key into `.env.local` as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Never put the service-role/secret key in browser code. Add `GEMINI_API_KEY` to enable assistant and document review; optionally set `GEMINI_EMBEDDING_MODEL` (defaults to `gemini-embedding-001`). Restart the dev server after changing environment variables.
6. Create the first administrator with Supabase Auth, copy that user's UUID from **Authentication → Users**, then run the admin bootstrap SQL at the bottom of `schema.sql` with that UUID. Admin pages are now available at `/admin` to users with the `admin` or `editor` role.

The SQL file can be rerun for this project's schema. It does not grant anyone an admin role automatically. Only trusted staff should get `admin` or `editor` roles. Admin pages must still check the signed-in role; database RLS is the enforcement layer, not a substitute for hiding/guarding admin routes.

## Table map

| Area | Tables | Intended use |
|---|---|---|
| Accounts and language | `profiles`, `user_roles` | Supabase Auth profile and English/Sinhala/Tamil preference; separate staff role assignment. |
| Services and trust | `services`, `service_sources` | Catalogue, official links, section references, and actual verification dates/notes. |
| Admin knowledge base and RAG | `knowledge_documents`, `document_chunks` | Upload/track official content, publish versions, store chunk text and 768-dimensional vectors for semantic retrieval. |
| Citizen dashboard | `saved_services`, `checklists`, `checklist_items` | Saved services, personalization answers, checklist tasks, conditions, and progress. |
| Assistant history | `chat_sessions`, `chat_messages` | User-owned conversations with response sources and language. |
| Document review history | `uploaded_documents`, `document_analyses`, private `civic-uploads` bucket | The current app stores the analysis result and filename for signed-in citizens; it does not upload file bytes to this bucket. Retention/deletion still needs a cleanup policy. |
| Admin guideline content | `knowledge_documents`, `document_chunks`, private `civic-guidelines` bucket | The current staff form accepts reviewed text pasted from an official page and generates chunks/embeddings. The private file bucket exists for a future upload/extraction workflow. |
| Admin analytics | `usage_events` | Coarse event, service, language and safe attributes without user ID, prompt text, filename or IP. |

Public users can read visible services, active source links, and published knowledge. Each user's profile, checklist, chat, saved services, file metadata, and analysis history is restricted by RLS. Staff can manage the catalogue, source register, and knowledge content. Only admins can read usage events. Admins do not get blanket access to citizens' uploaded files.

## Integration notes for the UI/backend member

- Use `services.slug` as the stable service key; initial seeded values include `passport`, `nic`, `driving-licence`, and `birth-certificate`.
- The passport checklist stores situation answers in `checklists.answers` and checkbox states under stable task IDs in `checklists.item_states`. Explicit "No" answers hide relevant conditional tasks; "Not sure" keeps them visible. Older numeric task-state keys and the previous local boolean-array format are still read for continuity. This is a passport-only starter questionnaire, not an eligibility decision.
- CivicLens includes a first-time NIC guide based on DRP's `normal.php` and `icao.php` pages, checked on 2026-12-03. Re-run `supabase/schema.sql` in the hosted project to publish the NIC service and record its checked source links. Lost-card, amendment, late, dual-citizen, and other special NIC cases are not covered.
- Public guide routes are available without signing in; citizens can save those services, and the staff navigation links to the same public guide catalogue. Current scope includes first light-vehicle licence and renewal steps plus local birth registration and certified-copy requests. After rerunning the latest schema, verify DMT/RGD source rows and `published` service statuses in Supabase. Other licence classes and late, overseas, amended, or complex birth cases are not covered.
- Assistant sessions and messages are saved only for signed-in users. Responses include official source links and save them in `chat_messages.sources`. Semantic search uses the `match_document_chunks` RPC only when published documents with 768-dimensional embeddings have been ingested; otherwise the assistant falls back to the local passport snapshot and official links.
- The buckets are provisioned for a future storage workflow. The current document-review form sends file bytes to Gemini in memory and does not upload them to Supabase Storage. For signed-in accounts, it saves the analysis text and filename as private history. Do not use real identity documents in the prototype.
- The knowledge index uses `extensions.vector(768)`. The staff text-entry API splits pasted text into chunks and, when Gemini is configured, generates matching embeddings for documents it publishes. It does not extract text from PDFs. Query embeddings use the same 768 output dimensions.
- Do not mark content `published` or set `verified_at` until a human has checked the live official source. The UI should show source and verification date, and clearly flag missing dates.
- Account profile rows are created on Supabase Auth signup. Role grants happen manually in SQL Editor; don't add a client-side role editor.
- The staff console lives at `/admin`; the server layout checks the current user and `user_roles`, and database RLS remains the data authorization layer. Service/source CRUD uses the normal authenticated client. Knowledge text is submitted to a server route that checks the staff role, chunks the reviewed text, and creates 768-dimensional Gemini embeddings before publish. Do not put the service-role/secret key in the browser.
- The current knowledge entry workflow accepts reviewed text pasted from a source page and stores the source URL with it. It does not upload/parse PDFs. Add `GEMINI_API_KEY` to server environment before publishing searchable knowledge. Editors can manage content; only admins can read usage events.
- `service_sources` records are official links; they do not automatically become knowledge documents. The knowledge page lists rows from `knowledge_documents`, which only appear after staff paste and save reviewed source text. The source dropdown reads active `service_sources` rows from Supabase; hardcoded fallback links on the public `/sources` page do not populate that dropdown. If the dropdown is empty, rerun the latest schema or add active source rows through **Admin → Official sources**. Publishing a knowledge entry requires a check date and `GEMINI_API_KEY` so its chunks receive embeddings.

## Current scope limits

The repository contains the schema and access-control setup; hosted database changes are applied manually in the Supabase dashboard, so this workspace cannot independently confirm the live project state. The app now has citizen features, a role-guarded admin console for services/sources/knowledge text, and an admin-only usage view. Staff still need to verify live sources and decide which reviewed text to publish. Usage events are collected only for authenticated assistant questions, checklist starts/completions, and document reviews; other event types are reserved. If production use is planned, review the retention period and privacy approach for saved analysis and chat history first.

The interface remains primarily English. First-pass Sinhala and Tamil translations cover core public pages, account flows, the passport checklist, dashboard, assistant, document review, and staff navigation. The new driving-licence and birth certificate guide content is currently in English; admin forms, some dynamic messages, and other content also remain English. Native-language review is still required. The language preference also selects the assistant response language and sets document language metadata. Do not describe the product as fully multilingual yet.
