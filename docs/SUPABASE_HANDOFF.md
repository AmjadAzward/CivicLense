# Supabase database handoff

`supabase/schema.sql` creates the database foundation for citizen features and the admin knowledge workflow. It also upgrades the earlier starter tables (`profiles`, `checklists`, and `service_sources`) when they already exist.

## Apply it

1. Create a Supabase project and open **SQL Editor**.
2. Run the full `supabase/schema.sql` file.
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
| Document review history | `uploaded_documents`, `document_analyses`, private `civic-uploads` bucket | Private per-user files and analysis records. Retention/deletion still needs an application or scheduled cleanup job. |
| Admin guideline uploads | `knowledge_documents`, private `civic-guidelines` bucket | Staff-only official source files linked through `storage_path`; published text/chunks power public retrieval. |
| Admin analytics | `usage_events` | Coarse event, service, language and safe attributes without user ID, prompt text, filename or IP. |

Public users can read visible services, active source links, and published knowledge. Each user's profile, checklist, chat, saved services, file metadata, and analysis history is restricted by RLS. Staff can manage the catalogue, source register, and knowledge content. Only admins can read usage events. Admins do not get blanket access to citizens' uploaded files.

## Integration notes for the UI/backend member

- Use `services.slug` as the stable service key; initial seeded values include `passport`, `nic`, `driving-licence`, and `birth-certificate`.
- The citizen checklist syncs progress to a `checklists` row for signed-in users and keeps a local-storage fallback for guests. Personalized answers and per-item rows can be added when the service questionnaire is implemented.
- Assistant sessions and messages are saved only for signed-in users. Responses include official source links and save them in `chat_messages.sources`. Semantic search uses the `match_document_chunks` RPC only when published documents with 768-dimensional embeddings have been ingested; otherwise the assistant falls back to the local passport snapshot and official links.
- Citizen uploads go in `civic-uploads/<auth-user-uuid>/<generated-file-name>`, never a public bucket. File size is capped at 10 MiB. Staff guideline PDFs/images go in the separate private `civic-guidelines` bucket, capped at 20 MiB.
- `document_analyses` requires an `uploaded_documents` row. The current app sends file bytes in-memory to Gemini and does not upload them to Supabase Storage. For signed-in accounts, it saves the analysis text and filename as private history; guests do not get saved history. Do not use real identity documents in the prototype.
- The knowledge index uses `extensions.vector(768)`. Embedding generation must use the same 768 output dimensions for every document and query. The schema stores chunks and vectors but does not itself extract PDF text, generate embeddings, or implement the retrieval RPC/API.
- Do not mark content `published` or set `verified_at` until a human has checked the live official source. The UI should show source and verification date, and clearly flag missing dates.
- Account profile rows are created on Supabase Auth signup. Role grants happen manually in SQL Editor; don't add a client-side role editor.
- The staff console lives at `/admin`; the server layout checks the current user and `user_roles`, and database RLS remains the data authorization layer. Service/source CRUD uses the normal authenticated client. Knowledge text is submitted to a server route that checks the staff role, chunks the reviewed text, and creates 768-dimensional Gemini embeddings before publish. Do not put the service-role/secret key in the browser.
- The current knowledge entry workflow accepts reviewed text pasted from a source page and stores the source URL with it. It does not upload/parse PDFs. Add `GEMINI_API_KEY` to server environment before publishing searchable knowledge. Editors can manage content; only admins can read usage events.

## Current scope limits

This is a schema and access-control starting point, not a deployed Supabase project. No hosted database has been provisioned or modified from this workspace. This workspace now has citizen features, a role-guarded admin console for services/sources/knowledge text, and an admin-only usage view. Staff still need to verify live sources and decide which reviewed text to publish. Usage events are collected only for authenticated assistant questions, checklist starts/completions, and document reviews; other event types are reserved. If production use is planned, review the retention period and privacy approach for saved analysis and chat history first.
