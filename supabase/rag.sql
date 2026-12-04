-- Semantic search RPC for CivicLens official knowledge.
-- Run once in Supabase SQL Editor after schema.sql.
-- SECURITY INVOKER keeps document/chunk RLS policies in force.
create or replace function public.match_document_chunks(
  query_embedding extensions.vector(768),
  match_count integer default 5,
  filter_service_slug text default null
)
returns table (
  chunk_id bigint,
  document_id uuid,
  service_slug text,
  title text,
  source_url text,
  section_reference text,
  verified_at date,
  content text,
  similarity real
)
language sql
stable
set search_path = public, extensions
as $$
  select
    c.id,
    d.id,
    d.service_slug,
    d.title,
    d.source_url,
    s.section_reference,
    d.verified_at,
    c.content,
    (1 - (c.embedding <=> query_embedding))::real
  from public.document_chunks c
  join public.knowledge_documents d on d.id = c.document_id
  left join public.service_sources s on s.id = d.source_id
  where d.status = 'published'
    and c.embedding is not null
    and (filter_service_slug is null or d.service_slug = filter_service_slug)
  order by c.embedding <=> query_embedding
  limit least(greatest(coalesce(match_count, 5), 1), 10);
$$;

grant execute on function public.match_document_chunks(extensions.vector, integer, text) to anon, authenticated;

