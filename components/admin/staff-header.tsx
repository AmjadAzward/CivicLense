'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { CivicLensLogo } from '@/components/branding/civic-lens-logo'
import { LocalizedText } from '@/components/ui/localized-text'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { useCivicLanguage } from '@/components/providers/civic-language-provider'
import { translate } from '@/lib/translations'
import { createClient } from '@/lib/supabase/client'

const staffLinks = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/services', label: 'Services' },
  { href: '/admin/sources', label: 'Official sources' },
  { href: '/admin/knowledge', label: 'Knowledge library' },
  { href: '/admin/analytics', label: 'Usage stats' },
  { href: '/services', label: 'Public service guides' },
]

export function StaffHeader({ email, role }: { email: string; role: 'admin' | 'editor' }) {
  const router = useRouter()
  const pathname = usePathname()
  const { language } = useCivicLanguage()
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
    <div className="admin-topbar-account"><ThemeToggle className="admin-theme-toggle" /><span className="admin-role-badge"><LocalizedText text={role} /></span><span className="admin-topbar-email">{email}</span><button type="button" className="admin-signout" onClick={signOut} disabled={busy}><LogOut size={15} aria-hidden="true" /><LocalizedText text={busy ? 'Signing out…' : 'Sign out'} /></button></div>
  </div><nav className="admin-topnav" aria-label={translate('Staff workspace navigation', language)}>{staffLinks.map((item) => <Link key={item.href} href={item.href} aria-current={pathname === item.href ? 'page' : undefined}><LocalizedText text={item.label} /></Link>)}</nav></header>
}
