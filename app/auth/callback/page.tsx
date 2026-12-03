'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { LocalizedText } from '@/components/ui/localized-text'

export default function AuthCallbackPage() {
  const router = useRouter()
  const [message, setMessage] = useState('Completing your sign-in…')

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
        return
      }
      const code = new URLSearchParams(window.location.search).get('code')
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        if (error) {
          setMessage(error.message)
          return
        }
      }
      const { data, error } = await supabase.auth.getUser()
      if (error || !data.user) {
        setMessage('This link may have expired. Request a fresh confirmation email or sign in.')
        return
      }
      const requestedPath = new URLSearchParams(window.location.search).get('next')
      const destination = requestedPath?.startsWith('/') && !requestedPath.startsWith('//') ? requestedPath : '/dashboard'
      if (active) router.replace(destination)
    }
    void complete()
    return () => { active = false }
  }, [router])

  return (
    <main className="shell">
      <section className="panel account-panel">
        <h1><LocalizedText text="Account confirmation" /></h1>
        <p role="status"><LocalizedText text={message} /></p>
        <Link className="source" href="/auth"><LocalizedText text="Go to sign in" /></Link>
      </section>
    </main>
  )
}

