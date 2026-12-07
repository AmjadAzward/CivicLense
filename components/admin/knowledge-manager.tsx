'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { BookOpenText, Plus, Trash2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

type DocumentRow = { id: string; title: string; service_slug: string; source_url: string; status: string; language: string; verified_at: string | null; created_at: string }
type ServiceOption = { slug: string; title: string }
type SourceOption = { id: string; service_slug: string; title: string }
const initialForm = { serviceSlug: '', sourceId: '', title: '', sourceUrl: '', language: 'English', publicationDate: '', verifiedAt: '', status: 'draft', content: '' }

export function KnowledgeManager({ initialDocs, services, sources, geminiConfigured, loadIssues }: { initialDocs: DocumentRow[]; services: ServiceOption[]; sources: SourceOption[]; geminiConfigured: boolean; loadIssues: { documents: boolean; services: boolean; sources: boolean } }) {
  const [documents, setDocuments] = useState(initialDocs)
  const [form, setForm] = useState({ ...initialForm, serviceSlug: services[0]?.slug ?? '' })
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  useEffect(() => setDocuments(initialDocs), [initialDocs])
  const relatedSources = sources.filter((source) => source.service_slug === form.serviceSlug)
  async function refresh() {
    const supabase = createClient(); if (!supabase) return
    const { data } = await supabase.from('knowledge_documents').select('id,title,service_slug,source_url,status,language,verified_at,created_at').order('created_at', { ascending: false })
    if (data) setDocuments(data as DocumentRow[])
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return
    setBusy(true); setNotice('Processing document text…')
    try {
      const response = await fetch('/api/admin/knowledge', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, sourceId: form.sourceId || null, publicationDate: form.publicationDate || null, verifiedAt: form.verifiedAt || null }) })
      const result = await response.json()
      if (!response.ok) { setNotice(result.error ?? 'Could not save this knowledge document.'); return }
      setNotice(`${result.status === 'published' ? 'Published' : 'Saved as draft'} with ${result.chunks} text chunks${result.embedded ? ' and search embeddings.' : '. Add a Gemini key before publishing it for assistant search.'}`)
      setForm({ ...initialForm, serviceSlug: services[0]?.slug ?? '' }); await refresh()
    } catch { setNotice('Could not connect to the admin API. Check the server and try again.') }
    finally { setBusy(false) }
  }
  async function remove(document: DocumentRow) {
    if (!window.confirm(`Delete “${document.title}” and its searchable text?`)) return
    const supabase = createClient(); if (!supabase) return
    const { error } = await supabase.from('knowledge_documents').delete().eq('id', document.id)
    setNotice(error ? error.message : 'Knowledge document deleted.')
    if (!error) await refresh()
  }
  return <div className="admin-knowledge-grid">
    <section className="panel admin-form-panel"><div className="admin-panel-title"><div><span className="section-kicker">REVIEWED SOURCE TEXT</span><h2>Add to knowledge library</h2></div><BookOpenText size={19} aria-hidden="true" /></div>
      {loadIssues.services && <div className="notice" role="alert">CivicLens could not load the service list from Supabase. Check the project connection and database setup before adding source text.</div>}
      <form className="admin-form" onSubmit={submit}>
        <label className="label" htmlFor="knowledge-service">Service</label><select className="field" id="knowledge-service" required value={form.serviceSlug} onChange={(e) => setForm({ ...form, serviceSlug: e.target.value, sourceId: '' })}>{services.map((service) => <option value={service.slug} key={service.slug}>{service.title}</option>)}</select>
        <label className="label" htmlFor="knowledge-source">Linked source record (optional)</label><select className="field" id="knowledge-source" value={form.sourceId} onChange={(e) => setForm({ ...form, sourceId: e.target.value })}><option value="">No linked source record</option>{relatedSources.map((source) => <option key={source.id} value={source.id}>{source.title}</option>)}</select>
        {loadIssues.sources ? <div className="notice" role="alert">CivicLens could not load source records from Supabase. Check that the latest schema has been applied and that the staff account can read <code>service_sources</code>. <Link href="/admin/sources">Open Official sources</Link>.</div> : relatedSources.length === 0 && <div className="notice" role="note">There are no active official-source records for this service. Add a link in Official sources, or rerun the latest <code>supabase/schema.sql</code> to seed the built-in links. You can still enter the official URL below. <Link href="/admin/sources">Manage official sources</Link>.</div>}
        <label className="label" htmlFor="knowledge-title">Document or page title</label><input className="field" id="knowledge-title" required maxLength={180} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <label className="label" htmlFor="knowledge-url">Official source URL</label><input className="field" id="knowledge-url" type="url" required value={form.sourceUrl} onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })} placeholder="https://government.gov.lk/..." />
        <div className="admin-form-two-col"><div><label className="label" htmlFor="knowledge-language">Content language</label><select className="field" id="knowledge-language" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}><option>English</option><option>Sinhala</option><option>Tamil</option><option>Mixed</option></select></div><div><label className="label" htmlFor="knowledge-status">Save as</label><select className="field" id="knowledge-status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="draft">Draft</option><option value="published">Publish for assistant search</option></select></div></div>
        <div className="admin-form-two-col"><div><label className="label" htmlFor="knowledge-publication-date">Publication date (if listed)</label><input className="field" id="knowledge-publication-date" type="date" value={form.publicationDate} onChange={(e) => setForm({ ...form, publicationDate: e.target.value })} /></div><div><label className="label" htmlFor="knowledge-verified-date">Date staff checked source</label><input className="field" id="knowledge-verified-date" type="date" value={form.verifiedAt} onChange={(e) => setForm({ ...form, verifiedAt: e.target.value })} /></div></div>
        <label className="label" htmlFor="knowledge-content">Reviewed text from the official source</label><textarea className="field admin-textarea admin-knowledge-content" id="knowledge-content" required minLength={40} maxLength={120000} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Paste the relevant source text here. Check it against the official page before publishing." /><small className="admin-field-hint">Text only · up to 120,000 characters · split large sources into focused sections.</small>
        {!geminiConfigured && <div className="notice">GEMINI_API_KEY is not configured. Draft text can be saved, but publishing and embeddings require the key on the server.</div>}
        {notice && <p className="admin-form-notice" role="status">{notice}</p>}<button className="primary" type="submit" disabled={busy || services.length === 0}>{busy ? 'Preparing…' : <><Plus size={15} /> Save knowledge text</>}</button>
      </form>
    </section>
    <section className="admin-record-list" aria-label="Knowledge documents"><div className="admin-list-heading"><div><span className="section-kicker">KNOWLEDGE RECORDS</span><h2>{loadIssues.documents ? 'Unavailable' : `${documents.length} documents`}</h2></div></div>
      {loadIssues.documents ? <div className="panel admin-empty" role="alert">CivicLens could not load knowledge documents from Supabase. Check that the latest schema has been applied and review the Supabase project logs.</div> : documents.length ? documents.map((doc) => <article className="panel admin-record" key={doc.id}><div className="admin-record-copy"><div className="admin-record-heading"><h3>{doc.title}</h3><span className={`admin-status is-${doc.status}`}>{doc.status}</span></div><p>{doc.service_slug} · {doc.language}{doc.verified_at ? ` · checked ${doc.verified_at}` : ' · no check date recorded'}</p><a href={doc.source_url} target="_blank" rel="noreferrer">Open original source</a></div><button type="button" className="admin-icon-button is-danger" onClick={() => void remove(doc)} aria-label={`Delete ${doc.title}`}><Trash2 size={15} /></button></article>) : <div className="panel admin-empty">There are no knowledge documents yet. Official source links do not appear here automatically. Paste reviewed source text in the form to create a record. For government URLs only, open <Link href="/admin/sources">Official sources</Link>.</div>}
    </section>
  </div>
}
