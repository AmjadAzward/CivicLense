'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, FileCheck2, MessageCircle, ShieldCheck } from 'lucide-react'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'

const storageKey = 'civiclens.passport-checklist'
const items = [
  { text: 'Birth certificate', note: 'Original and photocopy.' },
  { text: 'National Identity Card', note: 'Original and photocopy.' },
  { text: 'Photo studio acknowledgement', note: 'Bring the acknowledgement from the photo studio.' },
  { text: 'Current or previous passport', note: 'If you have one; check the Department’s instructions.' },
  { text: 'Marriage certificate', note: 'If needed to confirm a name change after marriage.' },
  { text: 'Professional or educational documents', note: 'Where applicable; confirm details with the Department.' },
]

export default function ChecklistPage() {
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false))
  const [loaded, setLoaded] = useState(false)
  const done = checked.filter(Boolean).length
  const progress = Math.round((done / items.length) * 100)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey)
      if (saved) {
        const parsed: unknown = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length === items.length && parsed.every((value) => typeof value === 'boolean')) {
          setChecked(parsed)
        }
      }
    } catch {
      // The checklist remains usable when browser storage is unavailable.
    }
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(checked))
    } catch {
      // Keep the current checklist usable for this visit.
    }
  }, [checked, loaded])

  return (
    <>
      <SiteHeader />
      <main className="shell">
        <Link className="page-back-link" href="/services/passport"><ArrowLeft size={15} /> Passport guide</Link>
        <div className="page-title service-detail-title">
          <span className="pill pill-available">STEP 2 · PREPARE</span>
          <h1>Your passport checklist</h1>
          <p>Mark the items you have prepared. Conditional documents may depend on your situation.</p>
        </div>

        <section className="panel checklist-panel" aria-labelledby="checklist-heading">
          <div className="checklist-progress-heading"><h2 id="checklist-heading">Preparation progress</h2><strong aria-live="polite">{done} of {items.length} ready · {progress}%</strong></div>
          <div className="checklist-progress-track" role="progressbar" aria-label="Checklist progress" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={done}><span style={{ width: `${progress}%` }} /></div>
          <div className="checklist-items">
            {items.map((item, index) => (
              <label className="checkitem" key={item.text}>
                <input type="checkbox" checked={checked[index]} onChange={(event) => setChecked((current) => current.map((value, itemIndex) => itemIndex === index ? event.target.checked : value))} />
                <span><strong>{item.text}</strong><small>{item.note}</small></span>
              </label>
            ))}
          </div>
          <div className="notice" role="note">This is a planning aid, not confirmation that your application is complete or will be accepted. Confirm current and conditional requirements with the Department.</div>
          <div className="checklist-actions">
            <a className="source" href="https://www.immigration.gov.lk/pages_e.php?id=8" target="_blank" rel="noreferrer"><ShieldCheck size={15} /> Verify official requirements</a>
            <button className="subtle-button" type="button" disabled={done === 0} onClick={() => { if (window.confirm('Clear the checklist saved on this device?')) setChecked(items.map(() => false)) }}>Clear progress</button>
          </div>
        </section>

        <section className="checklist-next-actions" aria-label="Continue preparing">
          <Link href="/document-checker"><FileCheck2 size={17} /><span><strong>Review a sample form</strong><small>Use a fabricated sample only.</small></span><ArrowRight size={15} /></Link>
          <Link href="/assistant"><MessageCircle size={17} /><span><strong>Ask CivicLens</strong><small>Get help understanding a step.</small></span><ArrowRight size={15} /></Link>
        </section>
        <SiteFooter />
      </main>
    </>
  )
}
