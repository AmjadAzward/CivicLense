-- CivicLens Supabase foundation. Run in a new Supabase project SQL Editor.
-- Review before applying to a production database. Never expose service-role keys.
create extension if not exists pgcrypto with schema extensions;
create extension if not exists vector with schema extensions;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

-- Roles are separate from profile fields; users cannot grant themselves admin.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  preferred_language text not null default 'English'
    check (preferred_language in ('English','Sinhala','Tamil')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','editor')),
  created_at timestamptz not null default now(),
  primary key(user_id, role)
);
create or replace function public.has_staff_role(required_roles text[])
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles r
    where r.user_id = (select auth.uid()) and r.role = any(required_roles))
$$;
revoke all on function public.has_staff_role(text[]) from public;
grant execute on function public.has_staff_role(text[]) to authenticated;

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, title text not null, summary text not null default '',
  authority text not null default '', official_url text,
  status text not null default 'link_only'
    check (status in ('draft','link_only','published','archived')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.service_sources (
  id uuid primary key default gen_random_uuid(),
  service_slug text not null references public.services(slug) on update cascade on delete cascade,
  title text not null, url text not null,
  source_type text not null default 'official_page'
    check (source_type in ('official_page','official_pdf','law','other')),
  section_reference text, publication_date date, verified_at date, verification_note text,
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(service_slug,url)
);
-- Upgrade the starter schema in place when it has already been applied.
alter table public.profiles add column if not exists updated_at timestamptz not null default now();
alter table public.service_sources add column if not exists source_type text not null default 'official_page';
alter table public.service_sources add column if not exists section_reference text;
alter table public.service_sources add column if not exists publication_date date;
alter table public.service_sources add column if not exists verification_note text;
alter table public.service_sources add column if not exists created_by uuid references auth.users(id) on delete set null;
alter table public.service_sources add column if not exists updated_at timestamptz not null default now();
create unique index if not exists service_sources_service_url_uidx on public.service_sources(service_slug,url);
create table if not exists public.knowledge_documents (
  id uuid primary key default gen_random_uuid(),
  service_slug text not null references public.services(slug) on update cascade on delete cascade,
  source_id uuid references public.service_sources(id) on delete set null,
  title text not null, source_url text not null,
  storage_path text, original_file_name text,
  language text not null default 'English' check (language in ('English','Sinhala','Tamil','Mixed')),
  publication_date date, verified_at date, version_label text,
  status text not null default 'draft' check (status in ('draft','published','superseded','archived')),
  content_hash text, uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
-- Embedding dimension is 768: ingestion must request Gemini output_dimensionality=768.
create table if not exists public.document_chunks (
  id bigint generated always as identity primary key,
  document_id uuid not null references public.knowledge_documents(id) on delete cascade,
  chunk_index integer not null check(chunk_index >= 0), heading text, content text not null,
  page_number integer, language text not null default 'English'
    check (language in ('English','Sinhala','Tamil','Mixed')),
  embedding extensions.vector(768), embedding_model text,
  metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now(),
  unique(document_id,chunk_index)
);
create index if not exists document_chunks_embedding_hnsw_idx
  on public.document_chunks using hnsw (embedding extensions.vector_cosine_ops) where embedding is not null;
create index if not exists document_chunks_document_idx on public.document_chunks(document_id);
create index if not exists knowledge_documents_service_status_idx
  on public.knowledge_documents(service_slug,status,verified_at desc);

create table if not exists public.saved_services (
  user_id uuid not null references auth.users(id) on delete cascade,
  service_slug text not null references public.services(slug) on update cascade on delete cascade,
  created_at timestamptz not null default now(), primary key(user_id,service_slug)
);
create table if not exists public.checklists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  service_slug text not null references public.services(slug) on update cascade on delete restrict,
  title text not null default 'Preparation checklist', answers jsonb not null default '{}'::jsonb,
  status text not null default 'active' check(status in ('active','completed','archived')),
  item_states jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.checklists add column if not exists title text not null default 'Preparation checklist';
alter table public.checklists add column if not exists answers jsonb not null default '{}'::jsonb;
alter table public.checklists add column if not exists status text not null default 'active';
alter table public.checklists add column if not exists created_at timestamptz not null default now();
alter table public.checklists add column if not exists updated_at timestamptz not null default now();
do $$ begin
  if not exists (select 1 from pg_constraint where conname='checklists_status_check' and conrelid='public.checklists'::regclass) then
    alter table public.checklists add constraint checklists_status_check check(status in ('active','completed','archived'));
  end if;
end $$;
create table if not exists public.checklist_items (
  id uuid primary key default gen_random_uuid(),
  checklist_id uuid not null references public.checklists(id) on delete cascade,
  title text not null, description text, is_conditional boolean not null default false,
  condition_key text, sort_order integer not null default 0,
  is_completed boolean not null default false, completed_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists checklists_user_updated_idx on public.checklists(user_id,updated_at desc);
create index if not exists checklist_items_checklist_sort_idx on public.checklist_items(checklist_id,sort_order);

create table if not exists public.chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  service_slug text references public.services(slug) on update cascade on delete set null,
  title text not null default 'New conversation',
  language text not null default 'English' check(language in ('English','Sinhala','Tamil')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.chat_messages (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.chat_sessions(id) on delete cascade,
  role text not null check(role in ('user','assistant','system')),
  content text not null, sources jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists chat_sessions_user_updated_idx on public.chat_sessions(user_id,updated_at desc);
create index if not exists chat_messages_session_created_idx on public.chat_messages(session_id,created_at);

-- Uploaded file metadata/analyses are private per user. Retention cleanup is
-- application/cron work; do not upload real identity records in the prototype.
create table if not exists public.uploaded_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text, original_filename text not null,
  mime_type text not null check(mime_type in ('application/pdf','image/png','image/jpeg','image/webp')),
  size_bytes bigint not null check(size_bytes > 0 and size_bytes <= 10485760),
  status text not null default 'uploaded'
    check(status in ('uploaded','processing','completed','failed','deleted')),
  expires_at timestamptz, created_at timestamptz not null default now()
);
create table if not exists public.document_analyses (
  id uuid primary key default gen_random_uuid(),
  uploaded_document_id uuid not null references public.uploaded_documents(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  result jsonb not null default '{}'::jsonb, model text, created_at timestamptz not null default now()
);
create index if not exists uploaded_documents_user_created_idx on public.uploaded_documents(user_id,created_at desc);
create index if not exists document_analyses_user_created_idx on public.document_analyses(user_id,created_at desc);

-- No user id, message text, filename, or IP: keep analytics anonymized.
create table if not exists public.usage_events (
  id bigint generated always as identity primary key,
  event_name text not null check(event_name in ('service_viewed','checklist_created','checklist_completed','assistant_question','document_analysis','source_opened')),
  service_slug text references public.services(slug) on update cascade on delete set null,
  language text check(language is null or language in ('English','Sinhala','Tamil')),
  attributes jsonb not null default '{}'::jsonb check(attributes='{}'::jsonb),
  created_at timestamptz not null default now()
);
create index if not exists usage_events_created_idx on public.usage_events(created_at desc);

-- Auth profile bootstrap trigger. Role assignment remains a separate SQL action.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id,display_name)
  values(new.id,coalesce(new.raw_user_meta_data ->> 'display_name',''))
  on conflict(id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
insert into public.profiles(id,display_name)
select id,coalesce(raw_user_meta_data ->> 'display_name','') from auth.users
on conflict(id) do nothing;

-- updated_at triggers
do $$
declare t text;
begin
  foreach t in array array['profiles','services','service_sources','knowledge_documents','checklists','checklist_items','chat_sessions'] loop
    execute format('drop trigger if exists %I on public.%I',t||'_set_updated_at',t);
    execute format('create trigger %I before update on public.%I for each row execute function public.set_updated_at()',t||'_set_updated_at',t);
  end loop;
end $$;

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.services enable row level security;
alter table public.service_sources enable row level security;
alter table public.knowledge_documents enable row level security;
alter table public.document_chunks enable row level security;
alter table public.saved_services enable row level security;
alter table public.checklists enable row level security;
alter table public.checklist_items enable row level security;
alter table public.chat_sessions enable row level security;
alter table public.chat_messages enable row level security;
alter table public.uploaded_documents enable row level security;
alter table public.document_analyses enable row level security;
alter table public.usage_events enable row level security;

-- The Data API requires SQL grants in addition to RLS policies.
grant usage on schema public to anon,authenticated;
grant select on public.services,public.service_sources,public.knowledge_documents,public.document_chunks to anon,authenticated;
grant select,insert,update,delete on public.profiles,public.services,public.service_sources,
  public.knowledge_documents,public.document_chunks,public.saved_services,public.checklists,
  public.checklist_items,public.chat_sessions,public.chat_messages,public.uploaded_documents to authenticated;
grant select,insert on public.document_analyses to authenticated;
grant select on public.user_roles to authenticated;
grant select,insert on public.usage_events to authenticated;
grant usage,select on all sequences in schema public to authenticated;

-- Rerunnable policy definitions
drop policy if exists "Users read own profile" on public.profiles;
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users read own profile" on public.profiles for select to authenticated
  using(id=(select auth.uid()) or public.has_staff_role(array['admin']));
create policy "Users update own profile" on public.profiles for update to authenticated
  using(id=(select auth.uid())) with check(id=(select auth.uid()));

drop policy if exists "Users read own roles" on public.user_roles;
create policy "Users read own roles" on public.user_roles for select to authenticated
  using(user_id=(select auth.uid()) or public.has_staff_role(array['admin']));

drop policy if exists "Public read visible services" on public.services;
drop policy if exists "Anon read visible services" on public.services;
drop policy if exists "Authenticated read visible services" on public.services;
drop policy if exists "Staff manage services" on public.services;
create policy "Anon read visible services" on public.services for select to anon
  using(status in ('link_only','published'));
create policy "Authenticated read visible services" on public.services for select to authenticated
  using(status in ('link_only','published') or public.has_staff_role(array['admin','editor']));
create policy "Staff manage services" on public.services for all to authenticated
  using(public.has_staff_role(array['admin','editor'])) with check(public.has_staff_role(array['admin','editor']));

drop policy if exists "Public read active sources" on public.service_sources;
drop policy if exists "Anon read active sources" on public.service_sources;
drop policy if exists "Authenticated read active sources" on public.service_sources;
drop policy if exists "Staff manage sources" on public.service_sources;
create policy "Anon read active sources" on public.service_sources for select to anon
  using(is_active);
create policy "Authenticated read active sources" on public.service_sources for select to authenticated
  using(is_active or public.has_staff_role(array['admin','editor']));
create policy "Staff manage sources" on public.service_sources for all to authenticated
  using(public.has_staff_role(array['admin','editor'])) with check(public.has_staff_role(array['admin','editor']));

drop policy if exists "Public read published knowledge" on public.knowledge_documents;
drop policy if exists "Anon read published knowledge" on public.knowledge_documents;
drop policy if exists "Authenticated read published knowledge" on public.knowledge_documents;
drop policy if exists "Staff manage knowledge documents" on public.knowledge_documents;
create policy "Anon read published knowledge" on public.knowledge_documents for select to anon
  using(status='published');
create policy "Authenticated read published knowledge" on public.knowledge_documents for select to authenticated
  using(status='published' or public.has_staff_role(array['admin','editor']));
create policy "Staff manage knowledge documents" on public.knowledge_documents for all to authenticated
  using(public.has_staff_role(array['admin','editor'])) with check(public.has_staff_role(array['admin','editor']));

drop policy if exists "Public read published chunks" on public.document_chunks;
drop policy if exists "Anon read published chunks" on public.document_chunks;
drop policy if exists "Authenticated read published chunks" on public.document_chunks;
drop policy if exists "Staff manage chunks" on public.document_chunks;
create policy "Anon read published chunks" on public.document_chunks for select to anon
  using(exists(select 1 from public.knowledge_documents d where d.id=document_id and d.status='published'));
create policy "Authenticated read published chunks" on public.document_chunks for select to authenticated
  using(exists(select 1 from public.knowledge_documents d where d.id=document_id
    and (d.status='published' or public.has_staff_role(array['admin','editor']))));
create policy "Staff manage chunks" on public.document_chunks for all to authenticated
  using(public.has_staff_role(array['admin','editor'])) with check(public.has_staff_role(array['admin','editor']));

drop policy if exists "Users manage own saved services" on public.saved_services;
create policy "Users manage own saved services" on public.saved_services for all to authenticated
  using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
drop policy if exists "Users manage own checklists" on public.checklists;
create policy "Users manage own checklists" on public.checklists for all to authenticated
  using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
drop policy if exists "Users manage own checklist items" on public.checklist_items;
create policy "Users manage own checklist items" on public.checklist_items for all to authenticated
  using(exists(select 1 from public.checklists c where c.id=checklist_id and c.user_id=(select auth.uid())))
  with check(exists(select 1 from public.checklists c where c.id=checklist_id and c.user_id=(select auth.uid())));

drop policy if exists "Users manage own chat sessions" on public.chat_sessions;
create policy "Users manage own chat sessions" on public.chat_sessions for all to authenticated
  using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
drop policy if exists "Users manage own chat messages" on public.chat_messages;
create policy "Users manage own chat messages" on public.chat_messages for all to authenticated
  using(exists(select 1 from public.chat_sessions s where s.id=session_id and s.user_id=(select auth.uid())))
  with check(exists(select 1 from public.chat_sessions s where s.id=session_id and s.user_id=(select auth.uid())));

drop policy if exists "Users manage own uploaded documents" on public.uploaded_documents;
create policy "Users manage own uploaded documents" on public.uploaded_documents for all to authenticated
  using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
drop policy if exists "Users read own analyses" on public.document_analyses;
drop policy if exists "Users insert own analyses" on public.document_analyses;
create policy "Users read own analyses" on public.document_analyses for select to authenticated
  using(user_id=(select auth.uid()));
create policy "Users insert own analyses" on public.document_analyses for insert to authenticated
  with check(user_id=(select auth.uid()) and exists(select 1 from public.uploaded_documents d
    where d.id=uploaded_document_id and d.user_id=(select auth.uid())));

drop policy if exists "Admins read usage events" on public.usage_events;
drop policy if exists "App records usage events" on public.usage_events;
create policy "Admins read usage events" on public.usage_events for select to authenticated
  using(public.has_staff_role(array['admin']));
create policy "App records usage events" on public.usage_events for insert to authenticated with check(true);

-- Private bucket; citizen files are not accessible to admins by default.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('civic-uploads','civic-uploads',false,10485760,
  array['application/pdf','image/png','image/jpeg','image/webp'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "Users read own civic uploads" on storage.objects;
drop policy if exists "Users upload own civic files" on storage.objects;
drop policy if exists "Users delete own civic files" on storage.objects;
create policy "Users read own civic uploads" on storage.objects for select to authenticated
  using(bucket_id='civic-uploads' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "Users upload own civic files" on storage.objects for insert to authenticated
  with check(bucket_id='civic-uploads' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "Users delete own civic files" on storage.objects for delete to authenticated
  using(bucket_id='civic-uploads' and (storage.foldername(name))[1]=(select auth.uid())::text);

-- Separate private bucket for staff-managed source files; citizens cannot read it.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('civic-guidelines','civic-guidelines',false,20971520,
  array['application/pdf','image/png','image/jpeg','image/webp'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "Staff read civic guidelines" on storage.objects;
drop policy if exists "Staff upload civic guidelines" on storage.objects;
drop policy if exists "Staff update civic guidelines" on storage.objects;
drop policy if exists "Staff delete civic guidelines" on storage.objects;
create policy "Staff read civic guidelines" on storage.objects for select to authenticated
  using(bucket_id='civic-guidelines' and public.has_staff_role(array['admin','editor']));
create policy "Staff upload civic guidelines" on storage.objects for insert to authenticated
  with check(bucket_id='civic-guidelines' and public.has_staff_role(array['admin','editor']));
create policy "Staff update civic guidelines" on storage.objects for update to authenticated
  using(bucket_id='civic-guidelines' and public.has_staff_role(array['admin','editor']))
  with check(bucket_id='civic-guidelines' and public.has_staff_role(array['admin','editor']));
create policy "Staff delete civic guidelines" on storage.objects for delete to authenticated
  using(bucket_id='civic-guidelines' and public.has_staff_role(array['admin','editor']));

-- Seed current project services and publish the researched public guides.
insert into public.services(slug,title,summary,authority,official_url,status) values
 ('passport','Passport services','New passport, renewal and replacement guidance','Department of Immigration and Emigration','https://www.immigration.gov.lk/pages_e.php?id=8','published'),
 ('nic','National Identity Card','NIC application and related services','Department for Registration of Persons','https://drp.gov.lk/','link_only'),
 ('driving-licence','Driving licence','First-time light-vehicle licence and renewal guidance','Department of Motor Traffic','https://dmt.gov.lk/index.php?id=48&lang=en&option=com_content&view=article','published'),
 ('birth-certificate','Birth certificates','Local birth registration and certified copy guidance','Registrar General''s Department','https://www.rgd.gov.lk/web/index.php/en/e-services/e-bmd/request-certified-copies-of-birth-marriage-and-death-certificates-online','published')
on conflict(slug) do nothing;
update public.services
set status = 'published',
    summary = 'First-time National Identity Card application guidance'
where slug = 'nic' and status = 'link_only';
update public.services
set status = 'published', summary = 'First-time light-vehicle licence and renewal guidance',
    official_url = 'https://dmt.gov.lk/index.php?id=48&lang=en&option=com_content&view=article'
where slug = 'driving-licence' and status <> 'archived';
update public.services
set status = 'published', summary = 'Local birth registration and certified copy guidance',
    official_url = 'https://www.rgd.gov.lk/web/index.php/en/e-services/e-bmd/request-certified-copies-of-birth-marriage-and-death-certificates-online'
where slug = 'birth-certificate' and status <> 'archived';
do $$ begin
  if not exists (select 1 from pg_constraint where conname='service_sources_service_slug_fkey' and conrelid='public.service_sources'::regclass) then
    alter table public.service_sources add constraint service_sources_service_slug_fkey
      foreign key(service_slug) references public.services(slug) on update cascade on delete cascade;
  end if;
end $$;
insert into public.service_sources(service_slug,title,url,source_type) values
 ('passport','Department of Immigration – Passport requirements','https://www.immigration.gov.lk/pages_e.php?id=8','official_page'),
 ('passport','Department of Immigration – Application forms','https://www.immigration.gov.lk/pages_e.php?id=24','official_page'),
 ('passport','Department of Immigration – General instructions','https://www.immigration.gov.lk/pages_e.php?id=7','official_page'),
 ('nic','Department for Registration of Persons','https://drp.gov.lk/','official_page'),
 ('nic','DRP – Obtaining a National Identity Card','https://drp.gov.lk/en/normal.php','official_page'),
 ('nic','DRP – ICAO photographs','https://drp.gov.lk/en/icao.php','official_page'),
 ('driving-licence','DMT – New driving licence','https://dmt.gov.lk/index.php?id=48&lang=en&option=com_content&view=article','official_page'),
 ('driving-licence','DMT – Renewal and extension','https://dmt.gov.lk/index.php?Itemid=180&id=49&lang=en&option=com_content&view=article','official_page'),
 ('birth-certificate','RGD – Online certified copies','https://www.rgd.gov.lk/web/index.php/en/e-services/e-bmd/request-certified-copies-of-birth-marriage-and-death-certificates-online','official_page'),
 ('birth-certificate','RGD – Birth registration','https://www.rgd.gov.lk/web/index.php/en/component/content/article/birth-registration?Itemid=135&catid=10%3Abirth','official_page'),
 ('birth-certificate','RGD – Late or unregistered births','https://www.rgd.gov.lk/web/index.php/en/services/civil-registration/birth/registration-of-unregistered-birth','official_page'),
 ('birth-certificate','RGD – Birth application forms','https://www.rgd.gov.lk/web/index.php/en/application-form1/birth','official_page')
on conflict(service_slug,url) do nothing;
update public.service_sources
set is_active = false, updated_at = now()
where (service_slug = 'driving-licence' and url = 'https://dmt.gov.lk/')
   or (service_slug = 'birth-certificate' and url = 'https://www.rgd.gov.lk/');
update public.service_sources
set verified_at = date '2026-12-03',
    verification_note = case url
      when 'https://www.immigration.gov.lk/pages_e.php?id=8'
        then 'Ordinary-passport requirements page reviewed. The Department page shows no publication or revision date.'
      when 'https://www.immigration.gov.lk/pages_e.php?id=24'
        then 'Forms index reviewed; Form K-35A is listed. The Department page shows no publication or revision date.'
      when 'https://www.immigration.gov.lk/pages_e.php?id=7'
        then 'General passport instructions reviewed. The Department page shows no publication or revision date.'
    end
where service_slug = 'passport'
  and url in (
    'https://www.immigration.gov.lk/pages_e.php?id=8',
    'https://www.immigration.gov.lk/pages_e.php?id=24',
    'https://www.immigration.gov.lk/pages_e.php?id=7'
  );
update public.service_sources
set verified_at = date '2026-12-03',
    verification_note = case url
      when 'https://drp.gov.lk/en/normal.php'
        then 'First-time NIC requirements reviewed. The Department page shows no publication or revision date.'
      when 'https://drp.gov.lk/en/icao.php'
        then 'Photo requirements reviewed. The Department page shows no publication or revision date.'
    end
where service_slug = 'nic'
  and url in ('https://drp.gov.lk/en/normal.php','https://drp.gov.lk/en/icao.php');
update public.service_sources
set verified_at = date '2026-12-07',
    verification_note = case url
      when 'https://dmt.gov.lk/index.php?id=48&lang=en&option=com_content&view=article'
        then 'First-time light-vehicle application requirements reviewed. Check DMT for current appointments, fees, and office availability.'
      when 'https://dmt.gov.lk/index.php?Itemid=180&id=49&lang=en&option=com_content&view=article'
        then 'Renewal document requirements reviewed. Confirm current service details with DMT.'
      when 'https://www.rgd.gov.lk/web/index.php/en/e-services/e-bmd/request-certified-copies-of-birth-marriage-and-death-certificates-online'
        then 'Local eBMD copy request process reviewed. Confirm the current process and availability with RGD.'
      when 'https://www.rgd.gov.lk/web/index.php/en/component/content/article/birth-registration?Itemid=135&catid=10%3Abirth'
        then 'Hospital and home birth registration information reviewed. Late, overseas, and special cases use separate procedures.'
      when 'https://www.rgd.gov.lk/web/index.php/en/services/civil-registration/birth/registration-of-unregistered-birth'
        then 'Separate late-registration procedure reviewed; applicants should confirm case-specific documents with RGD.'
      when 'https://www.rgd.gov.lk/web/index.php/en/application-form1/birth'
        then 'RGD birth registration forms page reviewed.'
    end
where url in (
  'https://dmt.gov.lk/index.php?id=48&lang=en&option=com_content&view=article',
  'https://dmt.gov.lk/index.php?Itemid=180&id=49&lang=en&option=com_content&view=article',
  'https://www.rgd.gov.lk/web/index.php/en/e-services/e-bmd/request-certified-copies-of-birth-marriage-and-death-certificates-online',
  'https://www.rgd.gov.lk/web/index.php/en/component/content/article/birth-registration?Itemid=135&catid=10%3Abirth',
  'https://www.rgd.gov.lk/web/index.php/en/services/civil-registration/birth/registration-of-unregistered-birth',
  'https://www.rgd.gov.lk/web/index.php/en/application-form1/birth'
);

-- Bootstrap the first admin after signup using the account UUID:
-- insert into public.user_roles(user_id,role) values ('AUTH-USER-UUID','admin');
-- Add staff roles only from SQL Editor/dashboard, never from a client app.
