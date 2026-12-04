'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { Pencil, Plus, Save, Trash2, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export type SourceRow = { id: string; service_slug: string; title: string; url: string; source_type: 'official_page' | 'official_pdf' | 'law' | 'other'; section_reference: string | null; publication_date: string | null; verified_at: string | null; verification_note: string | null; is_active: boolean }
type Option = { slug: string; title: string }
const empty = { service_slug: '', title: '', url: '', source_type: 'official_page' as SourceRow['source_type'], section_reference: '', publication_date: '', verified_at: '', verification_note: '', is_active: true }

export function SourceManager({ initialRows, services }: { initialRows: SourceRow[]; services: Option[] }) {
  const [rows, setRows] = useState(initialRows)
  const [form, setForm] = useState({ ...empty, service_slug: services[0]?.slug ?? '' })
  const [editing, setEditing] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  useEffect(() => setRows(initialRows), [initialRows])
  function reset() { setEditing(null); setForm({ ...empty, service_slug: services[0]?.slug ?? '' }) }
  async function refresh() {
    const supabase = createClient()
    if (!supabase) return
    const { data } = await supabase.from('service_sources').select('id,service_slug,title,url,source_type,section_reference,publication_date,verified_at,verification_note,is_active').order('service_slug').order('title')
    if (data) setRows(data as SourceRow[])
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const supabase = createClient()
    if (!supabase || busy) return
    setBusy(true); setNotice('')
    const payload = { ...form, title: form.title.trim(), url: form.url.trim(), section_reference: form.section_reference.trim() || null, publication_date: form.publication_date || null, verified_at: form.verified_at || null, verification_note: form.verification_note.trim() || null }
    const result = editing ? await supabase.from('service_sources').update(payload).eq('id', editing) : await supabase.from('service_sources').insert({ ...payload, created_by: (await supabase.auth.getUser()).data.user?.id })
    setBusy(false)
    if (result.error) { setNotice(result.error.message); return }
    setNotice(editing ? 'Source updated.' : 'Source added.')
    reset(); await refresh()
  }
  async function remove(row: SourceRow) {
    if (!window.confirm(`Delete source “${row.title}”?`)) return
    const supabase = createClient(); if (!supabase) return
    const { error } = await supabase.from('service_sources').delete().eq('id', row.id)
    setNotice(error ? error.message : 'Source deleted.')
    if (!error) await refresh()
  }
  return <div className="admin-management-grid">
    <section className="panel admin-form-panel"><div className="admin-panel-title"><div><span className="section-kicker">SOURCE REGISTER</span><h2>{editing ? 'Edit source' : 'Add an official source'}</h2></div>{editing && <button className="admin-icon-button" type="button" onClick={reset} aria-label="Cancel editing"><X size={17} /></button>}</div>
      <form className="admin-form" onSubmit={submit}>
        <label className="label" htmlFor="source-service">Service</label><select className="field" id="source-service" required value={form.service_slug} onChange={(e) => setForm({ ...form, service_slug: e.target.value })}>{services.map((service) => <option key={service.slug} value={service.slug}>{service.title}</option>)}</select>
        <label className="label" htmlFor="source-title">Source title</label><input className="field" id="source-title" maxLength={180} required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <label className="label" htmlFor="source-url">Official URL</label><input className="field" id="source-url" type="url" required value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://..." />
        <label className="label" htmlFor="source-type">Source type</label><select className="field" id="source-type" value={form.source_type} onChange={(e) => setForm({ ...form, source_type: e.target.value as SourceRow['source_type'] })}><option value="official_page">Official webpage</option><option value="official_pdf">Official PDF</option><option value="law">Law or regulation</option><option value="other">Other</option></select>
        <label className="label" htmlFor="source-section">Relevant section or page</label><input className="field" id="source-section" maxLength={180} value={form.section_reference} onChange={(e) => setForm({ ...form, section_reference: e.target.value })} />
        <div className="admin-form-two-col"><div><label className="label" htmlFor="source-publication-date">Publication date</label><input className="field" id="source-publication-date" type="date" value={form.publication_date} onChange={(e) => setForm({ ...form, publication_date: e.target.value })} /></div><div><label className="label" htmlFor="source-verified-date">Checked by staff on</label><input className="field" id="source-verified-date" type="date" value={form.verified_at} onChange={(e) => setForm({ ...form, verified_at: e.target.value })} /></div></div>
        <label className="label" htmlFor="source-note">Verification note</label><textarea className="field admin-textarea" id="source-note" maxLength={1000} value={form.verification_note} onChange={(e) => setForm({ ...form, verification_note: e.target.value })} placeholder="What was checked, and any limits?" />
        <label className="admin-checkbox"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Show this source on citizen pages</label>
        {notice && <p className="admin-form-notice" role="status">{notice}</p>}<button className="primary" type="submit" disabled={busy || services.length === 0}>{busy ? 'Saving…' : editing ? <><Save size={15} /> Save source</> : <><Plus size={15} /> Add source</>}</button>{!services.length && <p className="muted">Add a service before registering sources.</p>}
      </form>
    </section>
    <section className="admin-record-list" aria-label="Official source records"><div className="admin-list-heading"><div><span className="section-kicker">CURRENT RECORDS</span><h2>{rows.length} sources</h2></div></div>
      {rows.length ? rows.map((row) => <article className="panel admin-record" key={row.id}><div className="admin-record-copy"><div className="admin-record-heading"><h3>{row.title}</h3><span className={`admin-status ${row.verified_at ? 'is-published' : 'is-draft'}`}>{row.verified_at ? `checked ${row.verified_at}` : 'not checked'}</span></div><p>{row.service_slug} · {row.source_type.replace('_', ' ')}{row.section_reference ? ` · ${row.section_reference}` : ''}</p><small>{row.is_active ? 'Visible to citizens' : 'Hidden from citizens'}{row.verification_note ? ` · ${row.verification_note}` : ''}</small><a href={row.url} target="_blank" rel="noreferrer">{row.url}</a></div><div className="admin-record-actions"><button type="button" className="admin-icon-button" onClick={() => { setEditing(row.id); setForm({ ...row, section_reference: row.section_reference ?? '', publication_date: row.publication_date ?? '', verified_at: row.verified_at ?? '', verification_note: row.verification_note ?? '' }); setNotice('') }} aria-label={`Edit ${row.title}`}><Pencil size={15} /></button><button type="button" className="admin-icon-button is-danger" onClick={() => void remove(row)} aria-label={`Delete ${row.title}`}><Trash2 size={15} /></button></div></article>) : <div className="panel admin-empty">No sources recorded yet.</div>}
    </section>
  </div>
}
