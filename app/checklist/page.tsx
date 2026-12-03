'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, FileCheck2, MessageCircle, ShieldCheck } from 'lucide-react'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { CitizenGate } from '@/components/auth/citizen-gate'
import { createClient } from '@/lib/supabase/client'

const storageKey = 'civiclens.passport-checklist'
const items = [
  { text: 'Birth certificate', note: 'Check the Department’s current instructions for your application.' },
  { text: 'National Identity Card', note: 'Check the Department’s current instructions for your application.' },
  { text: 'Photo studio acknowledgement', note: 'If required for your application type.' },
  { text: 'Current or previous passport', note: 'If you have one; confirm the current instructions.' },
  { text: 'Marriage or name-change evidence', note: 'If relevant to the name on your application.' },
  { text: 'Professional or educational documents', note: 'Only where applicable; confirm with the Department.' },
]

export default function ChecklistPage() {
  return <CitizenGate><ChecklistContent /></CitizenGate>
}

function ChecklistContent() {
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false))
  const [loaded, setLoaded] = useState(false)
  const [signedIn, setSignedIn] = useState(false)
  const [notice, setNotice] = useState('')
  const done = checked.filter(Boolean).length
  const progress = Math.round((done / items.length) * 100)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const local = window.localStorage.getItem(storageKey)
        if (local) {
          const value: unknown = JSON.parse(local)
          if (Array.isArray(value) && value.length === items.length && value.every((v) => typeof v === 'boolean')) setChecked(value)
        }
      } catch { /* Local fallback remains optional. */ }
      const supabase = createClient()
      if (supabase) {
        const { data: { user } } = await supabase.auth.getUser()
        if (user && active) {
          setSignedIn(true)
          const { data, error } = await supabase.from('checklists').select('id,item_states').eq('user_id', user.id).eq('service_slug', 'passport').neq('status', 'archived').order('updated_at', { ascending: false }).limit(1).maybeSingle()
          if (!error && data && active) {
            const states = data.item_states as Record<string, unknown>
            setChecked(items.map((_, i) => states?.[String(i)] === true))
          }
        }
      }
      if (active) setLoaded(true)
    }
    void load()
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!loaded) return
    try { window.localStorage.setItem(storageKey, JSON.stringify(checked)) } catch { /* Continue in memory. */ }
    if (!signedIn) return
    const timer = window.setTimeout(() => { void saveProgress() }, 350)
    async function saveProgress() {
      const supabase = createClient()
      if (!supabase) return
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: existing } = await supabase.from('checklists').select('id,status').eq('user_id', user.id).eq('service_slug', 'passport').neq('status', 'archived').order('updated_at', { ascending: false }).limit(1).maybeSingle()
      const item_states = Object.fromEntries(checked.map((value, index) => [String(index), value]))
      const payload = { user_id: user.id, service_slug: 'passport', title: 'Passport preparation checklist', item_states, status: done === items.length ? 'completed' : 'active' }
      const result = existing
        ? await supabase.from('checklists').update(payload).eq('id', existing.id)
        : await supabase.from('checklists').insert(payload)
      if (!result.error && !existing) await supabase.from('usage_events').insert({ event_name: 'checklist_created', service_slug: 'passport' })
      if (!result.error && done === items.length && existing?.status !== 'completed') await supabase.from('usage_events').insert({ event_name: 'checklist_completed', service_slug: 'passport' })
      setNotice(result.error ? 'Saved on this device; cloud save is temporarily unavailable.' : 'Progress saved to your account.')
    }
    return () => window.clearTimeout(timer)
  }, [checked, done, loaded, signedIn])

  return <><SiteHeader /><main className="shell">
    <Link className="page-back-link" href="/services/passport"><ArrowLeft size={15} /> Passport guide</Link>
    <div className="page-title service-detail-title"><span className="pill pill-available">STEP 2 · PREPARE</span><h1>Your passport checklist</h1><p>Track items you may need. Some requirements depend on your situation and application type.</p></div>
    <section className="panel checklist-panel" aria-labelledby="checklist-heading">
      <div className="checklist-progress-heading"><h2 id="checklist-heading">Preparation progress</h2><strong aria-live="polite">{done} of {items.length} ready · {progress}%</strong></div>
      <div className="checklist-progress-track" role="progressbar" aria-label="Checklist progress" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={done}><span style={{ width: `${progress}%` }} /></div>
      <div className="checklist-items">{items.map((item, index) => <label className="checkitem" key={item.text}><input type="checkbox" checked={checked[index]} onChange={(event) => setChecked((current) => current.map((value, itemIndex) => itemIndex === index ? event.target.checked : value))} /><span><strong>{item.text}</strong><small>{item.note}</small></span></label>)}</div>
      <div className="notice" role="note">This is a planning aid, not confirmation that your application is complete. Verify live requirements with the Department of Immigration and Emigration.</div>
      {notice && <p className="muted" role="status">{notice}</p>}
      {!signedIn && <p className="muted">Progress is saved on this device. <Link href="/auth">Sign in</Link> to sync it with your account.</p>}
      <div className="checklist-actions"><a className="source" href="https://www.immigration.gov.lk/pages_e.php?id=8" target="_blank" rel="noreferrer"><ShieldCheck size={15} /> Verify official requirements</a><button className="subtle-button" type="button" disabled={done === 0} onClick={() => { if (window.confirm('Clear the checklist progress?')) setChecked(items.map(() => false)) }}>Clear progress</button></div>
    </section>
    <section className="checklist-next-actions" aria-label="Continue preparing"><Link href="/document-checker"><FileCheck2 size={17} /><span><strong>Review a sample form</strong><small>Use a fabricated sample only.</small></span><ArrowRight size={15} /></Link><Link href="/assistant"><MessageCircle size={17} /><span><strong>Ask CivicLens</strong><small>Get help understanding a step.</small></span><ArrowRight size={15} /></Link></section><SiteFooter />
  </main></>
}
