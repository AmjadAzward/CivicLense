'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { LocalizedText } from '@/components/ui/localized-text'

export default function ResetPasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [ready, setReady] = useState(false)
  const [message, setMessage] = useState('Checking your reset link…')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    const supabase = createClient()
    if (!supabase) {
      setMessage('Supabase is not configured for this app.')
      return
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return
      if (session && (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN')) {
        setReady(true)
        setMessage('')
      }
    })

    async function checkSession() {
      if (!supabase) return
      const params = new URLSearchParams(window.location.search)
      const code = params.get('code')
      const existing = await supabase.auth.getSession()
      if (!existing.data.session && code) {
        await supabase.auth.exchangeCodeForSession(code).catch(() => null)
      }
      const { data, error } = await supabase.auth.getSession()
      if (!active) return
      if (error || !data.session) {
        setMessage('This password-reset link is invalid or expired. Request a new one from the sign-in page.')
      } else {
        setReady(true)
        setMessage('')
      }
    }
    void checkSession()
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  async function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const supabase = createClient()
    if (!supabase || password.length < 6) return
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password })
    setMessage(error?.message ?? 'Password updated. Opening your dashboard…')
    setBusy(false)
    if (!error) {
      window.setTimeout(() => router.replace('/dashboard'), 700)
    }
  }

  return (
    <main className="shell">
      <section className="panel account-panel">
        <h1><LocalizedText text="Choose a new password" /></h1>
        {ready ? (
          <form onSubmit={updatePassword}>
            <label className="label" htmlFor="new-password"><LocalizedText text="New password" /></label>
            <input id="new-password" className="field" type="password" autoComplete="new-password" minLength={6} required value={password} onChange={(event) => setPassword(event.target.value)} />
            <button className="primary" type="submit" disabled={busy || password.length < 6}><LocalizedText text={busy ? 'Saving…' : 'Update password'} /></button>
          </form>
        ) : null}
        {message && <p className="muted" role="status"><LocalizedText text={message} /></p>}
        <Link className="source" href="/auth"><LocalizedText text="Back to sign in" /></Link>
      </section>
    </main>
  )
}
