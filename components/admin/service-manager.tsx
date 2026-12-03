'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { Pencil, Plus, Save, Trash2, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export type ServiceRow = { id: string; slug: string; title: string; summary: string; authority: string; official_url: string | null; status: 'draft' | 'link_only' | 'published' | 'archived' }
const empty = { slug: '', title: '', summary: '', authority: '', official_url: '', status: 'link_only' as ServiceRow['status'] }

export function ServiceManager({ initialRows }: { initialRows: ServiceRow[] }) {
  const [rows, setRows] = useState(initialRows)
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => { setRows(initialRows) }, [initialRows])
  function reset() { setEditing(null); setForm(empty) }
  async function refresh() {
    const supabase = createClient()
    if (!supabase) return
    const { data } = await supabase.from('services').select('id,slug,title,summary,authority,official_url,status').order('title')
    if (data) setRows(data as ServiceRow[])
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const supabase = createClient()
    if (!supabase || busy) return
    setBusy(true); setNotice('')
    const values = { ...form, slug: form.slug.trim().toLowerCase(), title: form.title.trim(), summary: form.summary.trim(), authority: form.authority.trim(), official_url: form.official_url.trim() || null }
    const result = editing
      ? await supabase.from('services').update(values).eq('id', editing)
      : await supabase.from('services').insert({ ...values, created_by: (await supabase.auth.getUser()).data.user?.id })
    setBusy(false)
    if (result.error) { setNotice(result.error.message); return }
    setNotice(editing ? 'Service updated.' : 'Service added.')
    reset(); await refresh()
  }
  async function remove(row: ServiceRow) {
    if (!window.confirm(`Delete “${row.title}”? Linked sources will also be deleted; existing checklist references may prevent deletion.`)) return
    const supabase = createClient()
    if (!supabase) return
    const { error } = await supabase.from('services').delete().eq('id', row.id)
    setNotice(error ? error.message : 'Service deleted.')
    if (!error) await refresh()
  }

  return <div className="admin-management-grid">
    <section className="panel admin-form-panel"><div className="admin-panel-title"><div><span className="section-kicker">CATALOGUE</span><h2>{editing ? 'Edit service' : 'Add a service'}</h2></div>{editing && <button className="admin-icon-button" type="button" onClick={reset} aria-label="Cancel editing"><X size={17} /></button>}</div>
      <form className="admin-form" onSubmit={submit}>
        <label className="label" htmlFor="service-slug">Service key</label><input className="field" id="service-slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" title="Use lowercase letters, numbers, and hyphens" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="e.g. passport" disabled={Boolean(editing)} />
        <label className="label" htmlFor="service-title">Title</label><input className="field" id="service-title" required maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <label className="label" htmlFor="service-summary">Summary</label><textarea className="field admin-textarea" id="service-summary" maxLength={500} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
        <label className="label" htmlFor="service-authority">Responsible authority</label><input className="field" id="service-authority" maxLength={180} value={form.authority} onChange={(e) => setForm({ ...form, authority: e.target.value })} />
        <label className="label" htmlFor="service-url">Official website</label><input className="field" id="service-url" type="url" value={form.official_url} onChange={(e) => setForm({ ...form, official_url: e.target.value })} placeholder="https://..." />
        <label className="label" htmlFor="service-status">Catalogue status</label><select className="field" id="service-status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ServiceRow['status'] })}><option value="draft">Draft (staff only)</option><option value="link_only">Official links only</option><option value="published">Guide available</option><option value="archived">Archived (staff only)</option></select>
        {notice && <p className="admin-form-notice" role="status">{notice}</p>}<button className="primary" type="submit" disabled={busy}>{busy ? 'Saving…' : editing ? <><Save size={15} /> Save changes</> : <><Plus size={15} /> Add service</>}</button>
      </form>
    </section>
    <section className="admin-record-list" aria-label="Services in the catalogue"><div className="admin-list-heading"><div><span className="section-kicker">CURRENT RECORDS</span><h2>{rows.length} services</h2></div></div>
      {rows.length ? rows.map((row) => <article className="panel admin-record" key={row.id}><div className="admin-record-copy"><div className="admin-record-heading"><h3>{row.title}</h3><span className={`admin-status is-${row.status}`}>{row.status.replace('_', ' ')}</span></div><p>{row.summary || 'No summary yet.'}</p><small><code>{row.slug}</code>{row.authority ? ` · ${row.authority}` : ''}</small>{row.official_url && <a href={row.official_url} target="_blank" rel="noreferrer">{row.official_url}</a>}</div><div className="admin-record-actions"><button type="button" className="admin-icon-button" onClick={() => { setEditing(row.id); setForm({ ...row, official_url: row.official_url ?? '' }); setNotice('') }} aria-label={`Edit ${row.title}`}><Pencil size={15} /></button><button type="button" className="admin-icon-button is-danger" onClick={() => void remove(row)} aria-label={`Delete ${row.title}`}><Trash2 size={15} /></button></div></article>) : <div className="panel admin-empty">No services found.</div>}
    </section>
  </div>
}
