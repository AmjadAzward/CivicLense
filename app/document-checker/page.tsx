'use client'

import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { CitizenGate } from '@/components/auth/citizen-gate'
import { LocalizedText } from '@/components/ui/localized-text'

const maxFileSize = 4 * 1024 * 1024
const supportedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp']

export default function DocumentChecker() {
  return <CitizenGate><DocumentCheckerContent /></CitizenGate>
}

function DocumentCheckerContent() {
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)

  function selectFile(selected: File | undefined) {
    setError('')
    setResult('')
    if (!selected) {
      setFile(null)
      return
    }
    if (!supportedTypes.includes(selected.type)) {
      setFile(null)
      setError('Choose a PDF, PNG, JPG, or WEBP file.')
      return
    }
    if (selected.size > maxFileSize) {
      setFile(null)
      setError('This file is larger than 4 MB. Choose a smaller file and try again.')
      return
    }
    setFile(selected)
  }

  async function analyze(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!file || busy) return
    setBusy(true)
    setResult('')
    setError('')
    const body = new FormData()
    body.append('file', file)
    try {
      const response = await fetch('/api/analyze', { method: 'POST', body })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) setError(data.error || 'We could not analyze this file. Please try again.')
      else { setResult(data.analysis || 'No readable content was identified.'); setSaved(Boolean(data.saved)) }
    } catch {
      setError('Unable to connect. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="shell">
        <Link className="page-back-link" href="/checklist"><ArrowLeft size={15} /> <LocalizedText text="Passport checklist" /></Link>
        <div className="page-title">
          <span className="pill"><LocalizedText text="OPTIONAL PREPARATION TOOL" /></span>
          <h1><LocalizedText text="Review a sample document" /></h1>
          <p><LocalizedText text="Get help spotting visible blank fields or unclear text before you prepare an application." /></p>
        </div>
        <section className="panel document-checker-panel" aria-labelledby="upload-title">
          <form onSubmit={analyze}>
            <h2 id="upload-title"><LocalizedText text="Choose a document" /></h2>
            <p className="muted"><LocalizedText text="PDF, PNG, JPG, or WEBP · up to 4 MB" /></p>
            <label className="upload" htmlFor="document-file"><LocalizedText text="Select a file from your device" />
              <input id="document-file" style={{ display: 'block', marginTop: 12 }} type="file" accept=".pdf,application/pdf,image/png,image/jpeg,image/webp" onChange={(event) => selectFile(event.target.files?.[0])} />
            </label>
            {file && <p className="selected-file"><LocalizedText text="Selected:" /> <strong>{file.name}</strong> · {(file.size / 1024 / 1024).toFixed(2)} MB</p>}
            {error && <p className="form-error" role="alert"><LocalizedText text={error} /></p>}
            <button className="primary" type="submit" disabled={!file || busy} aria-busy={busy}>
              <LocalizedText text={busy ? 'Reviewing document…' : 'Review document'} />
            </button>
          </form>
          {result && <section className="analysis-result" aria-labelledby="result-title" aria-live="polite"><h2 id="result-title"><LocalizedText text="Review notes" /></h2><div>{result}</div><p><LocalizedText text="Check each item yourself and confirm requirements with the department." /> <LocalizedText text={saved ? 'This review is saved in your account history; the file itself is not saved.' : 'Sign in to save this review in your account history.'} /></p><Link className="source" href="/checklist"><LocalizedText text="Return to your checklist" /> <ArrowRight size={14} /></Link></section>}
          <div className="notice" role="note"><LocalizedText text="Use a fabricated sample form. Do not upload a real passport, National Identity Card, birth certificate, or other sensitive personal document. The file is sent to the configured AI service for analysis and is processed in memory by CivicLens. For signed-in users, the analysis result and filename are saved to private account history; the file itself is not saved. The result is not official validation." /></div>
        </section>
        <SiteFooter />
      </main>
    </>
  )
}
