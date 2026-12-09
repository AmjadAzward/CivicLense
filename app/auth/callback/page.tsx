'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { EmailOtpType } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { LocalizedText } from '@/components/ui/localized-text'

const handledCodes = new Set<string>()

export default function AuthCallbackPage() {
  const router = useRouter()
  const [message, setMessage] = useState('Completing your sign-in…')
  const [needsSignIn, setNeedsSignIn] = useState(false)

  useEffect(() => {
    let active = true
    async function complete() {
      const supabase = createClient()
      if (!supabase) {
        setMessage('Supabase is not configured for this app.')
        return
      }

      const fragment = new URLSearchParams(window.location.hash.slice(1))
      const fragmentError = fragment.get('error_description') || fragment.get('error')
      if (fragmentError) {
        setMessage(decodeURIComponent(fragmentError.replace(/\+/g, ' ')))
        setNeedsSignIn(true)
        return
      }

      const params = new URLSearchParams(window.location.search)
      const requestedPath = params.get('next')
      const destination =
        requestedPath?.startsWith('/') && !requestedPath.startsWith('//')
          ? requestedPath
          : '/dashboard'

      // Check whether the browser client already exchanged the URL code during init.
      const initial = await supabase.auth.getUser()
      if (initial.data.user) {
        if (active) router.replace(destination)
        return
      }

      const tokenHash = params.get('token_hash')
      const otpType = params.get('type') as EmailOtpType | null
      if (tokenHash && otpType) {
        const { error } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: otpType,
        })
        if (!error) {
          if (active) router.replace(otpType === 'recovery' ? '/auth/reset-password' : destination)
          return
        }
      }

      const code = params.get('code')
      if (code && !handledCodes.has(code)) {
        handledCodes.add(code)
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        if (error) {
          // Wait briefly in case detectSessionInUrl finished concurrently.
          const retry = await supabase.auth.getUser()
          if (retry.data.user) {
            if (active) router.replace(destination)
            return
          }
          if (!active) return
          if (/code verifier|pkce/i.test(error.message)) {
            setMessage(
              'Your email link was opened in a different browser or after storage was cleared. If your email is already confirmed, sign in below with your email and password.'
            )
          } else {
            setMessage(error.message)
          }
          setNeedsSignIn(true)
          return
        }
      }

      const { data, error } = await supabase.auth.getUser()
      if (!active) return
      if (error || !data.user) {
        setMessage('This link may have expired. Request a fresh confirmation email or sign in.')
        setNeedsSignIn(true)
        return
      }

      router.replace(destination)
    }
    void complete()
    return () => { active = false }
  }, [router])

  return (
    <main className="shell">
      <section className="panel account-panel">
        <h1><LocalizedText text="Account confirmation" /></h1>
        <p role="status"><LocalizedText text={message} /></p>
        <div className="checklist-actions">
          <Link className={needsSignIn ? 'primary' : 'source'} href="/auth">
            <LocalizedText text="Go to sign in" />
          </Link>
        </div>
      </section>
    </main>
  )
}
