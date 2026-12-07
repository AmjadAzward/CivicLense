'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, FileCheck2, MessageCircle, ShieldCheck } from 'lucide-react'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { CitizenGate } from '@/components/auth/citizen-gate'
import { LocalizedText } from '@/components/ui/localized-text'
import { useCivicLanguage } from '@/components/providers/civic-language-provider'
import { translate } from '@/lib/translations'
import { createClient } from '@/lib/supabase/client'

type Answer = 'yes' | 'no' | 'unsure' | null
type AnswerKey = 'validPassport' | 'nameChangedAfterMarriage' | 'professionalDocuments'
type Answers = Record<AnswerKey, Answer>

const storageKey = 'civiclens.passport-checklist'
const emptyAnswers: Answers = {
  validPassport: null,
  nameChangedAfterMarriage: null,
  professionalDocuments: null,
}
const questions: { key: AnswerKey; label: string }[] = [
  { key: 'validPassport', label: 'Do you currently have a valid passport?' },
  { key: 'nameChangedAfterMarriage', label: 'Are you confirming a name change after marriage?' },
  { key: 'professionalDocuments', label: 'Are professional or educational documents relevant to your application?' },
]
const items: { id: string; text: string; note: string; condition?: AnswerKey }[] = [
  { id: 'birth-certificate', text: 'Birth certificate', note: 'Original and photocopy.' },
  { id: 'national-identity-card', text: 'National Identity Card', note: 'Original and photocopy.' },
  { id: 'photo-studio-acknowledgement', text: 'Photo studio acknowledgement', note: 'The Department describes digital photos submitted through an authorized studio; confirm the latest process.' },
  { id: 'valid-passport', text: 'Current valid passport', note: 'The Department says to submit it with a photocopy of the biodata page.', condition: 'validPassport' },
  { id: 'marriage-certificate', text: 'Marriage certificate', note: 'Original and photocopy where needed to confirm the name after marriage.', condition: 'nameChangedAfterMarriage' },
  { id: 'professional-documents', text: 'Professional or educational documents', note: 'The Department lists related educational and service documents where applicable.', condition: 'professionalDocuments' },
]

function isAnswer(value: unknown): value is Answer {
  return value === 'yes' || value === 'no' || value === 'unsure' || value === null
}

function readAnswers(value: unknown): Answers {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return emptyAnswers
  const record = value as Record<string, unknown>
  return {
    validPassport: isAnswer(record.validPassport) ? record.validPassport : null,
    nameChangedAfterMarriage: isAnswer(record.nameChangedAfterMarriage) ? record.nameChangedAfterMarriage : null,
    professionalDocuments: isAnswer(record.professionalDocuments) ? record.professionalDocuments : null,
  }
}

function readChecked(value: unknown): Record<string, boolean> {
  if (Array.isArray(value)) {
    return Object.fromEntries(items.map((item, index) => [item.id, value[index] === true]))
  }
  if (!value || typeof value !== 'object') return {}
  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, boolean] => typeof entry[1] === 'boolean'),
  )
}

function saveOnDevice(userId: string, checked: Record<string, boolean>, answers: Answers, showNotice: (notice: string) => void) {
  try {
    window.localStorage.setItem(`${storageKey}:${userId}`, JSON.stringify({ checked, answers }))
  } catch {
    showNotice('Device storage is unavailable. Checklist changes will remain only for this visit.')
  }
}

function ChecklistContent() {
  const { language } = useCivicLanguage()
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [answers, setAnswers] = useState<Answers>(emptyAnswers)
  const [loaded, setLoaded] = useState(false)
  const [signedIn, setSignedIn] = useState(false)
  const [accountUserId, setAccountUserId] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const visibleItems = useMemo(
    () => items.filter((item) => !item.condition || answers[item.condition] !== 'no'),
    [answers],
  )
  const done = visibleItems.filter((item) => checked[item.id]).length
  const progress = visibleItems.length ? Math.round((done / visibleItems.length) * 100) : 0

  function updateAnswer(key: AnswerKey, answer: Answer) {
    const nextAnswers = { ...answers, [key]: answer }
    setAnswers(nextAnswers)
    if (accountUserId) saveOnDevice(accountUserId, checked, nextAnswers, setNotice)
  }

  function updateChecked(id: string, value: boolean) {
    const nextChecked = { ...checked, [id]: value }
    setChecked(nextChecked)
    if (accountUserId) saveOnDevice(accountUserId, nextChecked, answers, setNotice)
  }

  useEffect(() => {
    let active = true
    async function load() {
      const supabase = createClient()
      if (supabase) {
        const { data: { user } } = await supabase.auth.getUser()
        if (!active) return
        if (user && active) {
          setSignedIn(true)
          setAccountUserId(user.id)
          let localProgress: unknown = null
          try {
            const local = window.localStorage.getItem(`${storageKey}:${user.id}`)
            if (local) localProgress = JSON.parse(local)
          } catch {
            setNotice('Saved on this device could not be read. You can continue with a fresh checklist.')
          }

          const { data, error } = await supabase.from('checklists')
            .select('id,item_states,answers')
            .eq('user_id', user.id)
            .eq('service_slug', 'passport')
            .neq('status', 'archived')
            .order('updated_at', { ascending: false })
            .limit(1)
            .maybeSingle()
          if (!active) return
          if (error) {
            setNotice('Your account checklist could not be loaded. Device progress is still available.')
            if (localProgress && typeof localProgress === 'object') {
              const record = localProgress as Record<string, unknown>
              setChecked(readChecked(record.checked))
              setAnswers(readAnswers(record.answers))
            }
          } else if (data && active) {
            const states = readChecked(data.item_states)
            setChecked(Object.fromEntries(items.map((item, index) => [
              item.id,
              states[item.id] ?? states[String(index)] ?? false,
            ])))
            setAnswers(readAnswers(data.answers))
          } else if (localProgress && typeof localProgress === 'object') {
            const record = localProgress as Record<string, unknown>
            setChecked(readChecked(record.checked))
            setAnswers(readAnswers(record.answers))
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
    if (!signedIn || !accountUserId) return
    const timer = window.setTimeout(() => { void saveProgress() }, 350)
    async function saveProgress() {
      const supabase = createClient()
      if (!supabase) return
      const { data: { user } } = await supabase.auth.getUser()
      if (!user || user.id !== accountUserId) return
      const { data: existing, error: loadError } = await supabase.from('checklists')
        .select('id,status')
        .eq('user_id', user.id)
        .eq('service_slug', 'passport')
        .neq('status', 'archived')
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle()
      if (loadError) {
        setNotice('Saved on this device; account sync is temporarily unavailable.')
        return
      }
      const item_states = Object.fromEntries(items.map((item) => [item.id, checked[item.id] === true]))
      const payload = {
        user_id: user.id,
        service_slug: 'passport',
        title: 'Passport preparation checklist',
        answers,
        item_states,
        status: done === visibleItems.length ? 'completed' : 'active',
      }
      const result = existing
        ? await supabase.from('checklists').update(payload).eq('id', existing.id)
        : await supabase.from('checklists').insert(payload)
      if (!result.error && !existing) {
        await supabase.from('usage_events').insert({ event_name: 'checklist_created', service_slug: 'passport' })
      }
      if (!result.error && done === visibleItems.length && existing?.status !== 'completed') {
        await supabase.from('usage_events').insert({ event_name: 'checklist_completed', service_slug: 'passport' })
      }
      setNotice(result.error ? 'Saved on this device; account sync is temporarily unavailable.' : 'Progress saved to your account.')
    }
    return () => window.clearTimeout(timer)
  }, [accountUserId, answers, checked, done, loaded, signedIn, visibleItems])

  return <><SiteHeader /><main className="shell">
    <Link className="page-back-link" href="/services/passport"><ArrowLeft size={15} /> Passport guide</Link>
    <div className="page-title service-detail-title"><span className="pill pill-available"><LocalizedText text="STEP 2 · PREPARE" /></span><h1><LocalizedText text="Your passport checklist" /></h1><p><LocalizedText text="Answer a few optional questions to hide items that do not apply. If you are unsure, keep the item visible and check the Department&apos;s instructions." /></p></div>
    <section className="panel checklist-panel" aria-labelledby="checklist-heading">
      <h2 id="checklist-heading"><LocalizedText text="About your application" /></h2>
      <div className="checklist-questions">{questions.map((question) => <label className="label" key={question.key}><LocalizedText text={question.label} /><select className="field" disabled={!loaded} value={answers[question.key] ?? ''} onChange={(event) => {
        const value = event.target.value
        updateAnswer(question.key, value === 'yes' || value === 'no' || value === 'unsure' ? value : null)
      }}><option value=""><LocalizedText text="Choose one" /></option><option value="yes"><LocalizedText text="Yes" /></option><option value="no"><LocalizedText text="No" /></option><option value="unsure"><LocalizedText text="Not sure" /></option></select></label>)}</div>
      <div className="checklist-progress-heading"><h2><LocalizedText text="Preparation progress" /></h2><strong aria-live="polite"><LocalizedText text="{done} of {total} ready · {progress}%" values={{ done, total: visibleItems.length, progress }} /></strong></div>
      <div className="checklist-progress-track" role="progressbar" aria-label={translate('Preparation progress', language)} aria-valuemin={0} aria-valuemax={visibleItems.length} aria-valuenow={done}><span style={{ width: `${progress}%` }} /></div>
      <div className="checklist-items">{visibleItems.map((item) => <label className="checkitem" key={item.id}><input type="checkbox" disabled={!loaded} checked={checked[item.id] === true} onChange={(event) => updateChecked(item.id, event.target.checked)} /><span><strong><LocalizedText text={item.text} /></strong><small><LocalizedText text={item.note} /></small></span></label>)}</div>
      <div className="notice" role="note"><LocalizedText text="This is a planning aid, not confirmation that your application is complete. These source pages do not show a publication or revision date. Verify current requirements with the Department of Immigration and Emigration." /></div>
      {notice && <p className="muted" role="status"><LocalizedText text={notice} /></p>}
      {!signedIn && <p className="muted"><LocalizedText text="Progress is saved on this device." /> <Link href="/auth"><LocalizedText text="Sign in" /></Link> <LocalizedText text="to sync it with your account." /></p>}
      <div className="checklist-actions"><a className="source" href="https://www.immigration.gov.lk/pages_e.php?id=8" target="_blank" rel="noreferrer"><ShieldCheck size={15} /> <LocalizedText text="Verify official requirements" /></a><button className="subtle-button" type="button" disabled={!loaded || (done === 0 && Object.values(answers).every((answer) => answer === null))} onClick={() => { if (window.confirm(translate('Clear your answers and checklist progress?', language))) { setChecked({}); setAnswers(emptyAnswers); if (accountUserId) saveOnDevice(accountUserId, {}, emptyAnswers, setNotice) } }}><LocalizedText text="Clear progress" /></button></div>
    </section>
    <section className="checklist-next-actions" aria-label={translate('Continue preparing', language)}><Link href="/document-checker"><FileCheck2 size={17} /><span><strong><LocalizedText text="Review a sample form" /></strong><small><LocalizedText text="Use a fabricated sample only." /></small></span><ArrowRight size={15} /></Link><Link href="/assistant"><MessageCircle size={17} /><span><strong><LocalizedText text="Ask CivicLens" /></strong><small><LocalizedText text="Get help understanding a step." /></small></span><ArrowRight size={15} /></Link></section><SiteFooter />
  </main></>
}

export default function ChecklistPage() {
  return <CitizenGate><ChecklistContent /></CitizenGate>
}
