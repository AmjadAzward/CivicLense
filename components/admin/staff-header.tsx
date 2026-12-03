'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { CivicLensLogo } from '@/components/branding/civic-lens-logo'
import { createClient } from '@/lib/supabase/client'

const staffLinks = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/services', label: 'Services' },
  { href: '/admin/sources', label: 'Official sources' },
  { href: '/admin/knowledge', label: 'Knowledge library' },
  { href: '/admin/analytics', label: 'Usage stats' },
]

export function StaffHeader({ email, role }: { email: string; role: 'admin' | 'editor' }) {
  const router = useRouter()
  const pathname = usePathname()
  const [busy, setBusy] = useState(false)
  async function signOut() {
    const supabase = createClient()
    if (!supabase || busy) return
    setBusy(true)
    await supabase.auth.signOut()
    router.replace('/auth')
    router.refresh()
  }
  return <header className="admin-topbar"><div className="admin-topbar-inner">
    <CivicLensLogo className="admin-brand" />
    <div className="admin-topbar-account"><span className="admin-role-badge">{role}</span><span className="admin-topbar-email">{email}</span><button type="button" className="admin-signout" onClick={signOut} disabled={busy}><LogOut size={15} aria-hidden="true" />{busy ? 'Signing out…' : 'Sign out'}</button></div>
  </div><nav className="admin-topnav" aria-label="Staff workspace navigation">{staffLinks.map((item) => <Link key={item.href} href={item.href} aria-current={pathname === item.href ? 'page' : undefined}>{item.label}</Link>)}</nav></header>
}
