'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { LocalizedText } from '@/components/ui/localized-text'
import { createClient } from '@/lib/supabase/client'

export function SaveServiceButton({ slug }: { slug: string }) {
  const [userId, setUserId] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    let active = true
    async function load() {
      const supabase = createClient()
      if (!supabase) return
      const { data: { user } } = await supabase.auth.getUser()
      if (!user || !active) return
      setUserId(user.id)
      const { data } = await supabase.from('saved_services').select('service_slug').eq('user_id', user.id).eq('service_slug', slug).maybeSingle()
      if (active) setSaved(Boolean(data))
    }
    void load()
    return () => { active = false }
  }, [slug])
  async function toggle() {
    const supabase = createClient()
    if (!supabase || !userId || busy) return
    setBusy(true)
    const result = saved
      ? await supabase.from('saved_services').delete().eq('user_id', userId).eq('service_slug', slug)
      : await supabase.from('saved_services').insert({ user_id: userId, service_slug: slug })
    setBusy(false)
    if (result.error) setMessage('Could not update saved services. Please try again.')
    else { setSaved(!saved); setMessage(saved ? 'Removed from your saved services.' : 'Saved to your dashboard.') }
  }
  return <div className="save-service-control">{userId ? <button type="button" className="subtle-button" onClick={toggle} disabled={busy}><LocalizedText text={busy ? 'Saving…' : saved ? 'Remove saved service' : 'Save this service'} /></button> : <Link className="source" href="/auth"><LocalizedText text="Sign in to save this service" /></Link>}{message && <span role="status" className="muted"><LocalizedText text={message} /></span>}</div>
}
