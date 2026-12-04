'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export function CitizenGate({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [allowed, setAllowed] = useState(false)
  useEffect(() => {
    let active = true
    async function check() {
      const supabase = createClient()
      if (!supabase) { router.replace(`/auth?next=${encodeURIComponent(pathname)}`); return }
      const { data: { user } } = await supabase.auth.getUser()
      if (!active) return
      if (user) setAllowed(true)
      else router.replace(`/auth?next=${encodeURIComponent(pathname)}`)
    }
    void check()
    return () => { active = false }
  }, [pathname, router])
  if (!allowed) return <main className="shell access-pending"><section className="panel"><span className="pill">CITIZEN ACCOUNT</span><h1>Checking your access</h1><p className="muted">Sign in to use saved checklists, assistant history, and document review benefits.</p></section></main>
  return <>{children}</>
}
