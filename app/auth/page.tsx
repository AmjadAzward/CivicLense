'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { SiteHeader } from '@/components/layout/site-header'
import { createClient } from '@/lib/supabase/client'
import { LocalizedText } from '@/components/ui/localized-text'
import { SiteFooter } from '@/components/layout/site-footer'
import { useCivicLanguage } from '@/components/providers/civic-language-provider'
import { translate } from '@/lib/translations'

export default function AuthPage() {
  const router = useRouter()
  const { language } = useCivicLanguage()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null)
  const [returnPath, setReturnPath] = useState('/dashboard')

  useEffect(() => {
    const requestedPath = new URLSearchParams(window.location.search).get('next')
    if (requestedPath?.startsWith('/') && !requestedPath.startsWith('//')) setReturnPath(requestedPath)
    const supabase = createClient()
    if (!supabase) return
    void supabase.auth.getUser().then(({ data }) => setSignedInEmail(data.user?.email ?? null))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedInEmail(session?.user.email ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  async function signIn() {
    const supabase = createClient()
    if (!supabase) {
      setMessage('Connect Supabase first: add the project URL and publishable/anon key to .env.local.')
      return
    }
    setBusy(true)
    setMessage('')
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) setMessage(error.message)
    else {
      setMessage('Signed in. Opening your dashboard…')
      router.push(returnPath)
      router.refresh()
    }
    setBusy(false)
  }

  async function signUp() {
    const supabase = createClient()
    if (!supabase) {
      setMessage('Connect Supabase first: add the project URL and publishable/anon key to .env.local.')
      return
    }
    setBusy(true)
    setMessage('')
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: window.location.origin + '/auth/callback?next=' + encodeURIComponent(returnPath) },
    })
    if (error) {
      setMessage(error.message)
    } else if (data.user && data.user.identities?.length === 0) {
      setMessage('This email already has an account. Sign in or request a password reset.')
    } else if (data.session) {
      setMessage('Account created. Opening your dashboard…')
      router.push(returnPath)
      router.refresh()
    } else {
      setMessage('Account created. Check your email and open the newest confirmation link.')
    }
    setBusy(false)
  }

  async function requestPasswordReset() {
    const supabase = createClient()
    if (!supabase) {
      setMessage('Connect Supabase first: add the project URL and publishable/anon key to .env.local.')
      return
    }
    if (!email.trim()) {
      setMessage('Enter your email address first.')
      return
    }
    setBusy(true)
    setMessage('')
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin + '/auth/reset-password',
    })
    setMessage(error?.message ?? 'If an account exists for that email, Supabase will send a password-reset link.')
    setBusy(false)
  }

  async function signOut() {
    const supabase = createClient()
    if (!supabase) return
    setBusy(true)
    const { error } = await supabase.auth.signOut()
    setMessage(error?.message ?? 'Signed out.')
    setSignedInEmail(null)
    setBusy(false)
  }

  return (
    <>
      <SiteHeader />
      <main className="shell">
        <div className="page-title">
          <h1><LocalizedText text="Citizen account" /></h1>
          <p><LocalizedText text="Sign in to sync checklists and view your saved services, conversations, and document reviews." /></p>
        </div>
        {signedInEmail ? (
          <section className="panel account-panel">
            <h2><LocalizedText text="You’re signed in" /></h2>
            <p className="muted">{signedInEmail}</p>
            <div className="checklist-actions">
              <Link className="primary" href="/dashboard"><LocalizedText text="Open my dashboard" /></Link>
              <button className="subtle-button" type="button" disabled={busy} onClick={signOut}><LocalizedText text="Sign out" /></button>
            </div>
          </section>
        ) : (
          <section className="panel account-panel">
            <label className="label" htmlFor="account-email"><LocalizedText text="Email address" /></label>
            <input id="account-email" className="field" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
            <label className="label" htmlFor="account-password" style={{ marginTop: 14 }}><LocalizedText text="Password" /></label>
            <input id="account-password" className="field" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder={translate('At least 6 characters', language)} />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9, marginTop: 17 }}>
              <button className="primary" type="button" disabled={busy || !email || !password} onClick={signIn}><LocalizedText text={busy ? 'Please wait…' : 'Sign in'} /></button>
              <button className="primary" type="button" disabled={busy || !email || password.length < 6} onClick={signUp}><LocalizedText text="Create account" /></button>
              <button className="subtle-button" type="button" disabled={busy || !email} onClick={requestPasswordReset}><LocalizedText text="Forgot password?" /></button>
            </div>
            {message && <p className="muted" role="status"><LocalizedText text={message} /></p>}
            <div className="notice"><LocalizedText text="You can use CivicLens as a guest. Accounts sync data through your Supabase project. Use fabricated sample documents only." /></div>
          </section>
        )}
        <p><Link className="source" href="/">← <LocalizedText text="Back to CivicLens" /></Link></p>
        <SiteFooter />
      </main>
    </>
  )
}

