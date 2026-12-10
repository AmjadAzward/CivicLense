'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Check, ChevronDown, Globe2, Languages, Menu, UserRound, X } from 'lucide-react'
import { CivicLensLogo } from '@/components/branding/civic-lens-logo'
import { useCivicLanguage, type CivicLanguage } from '@/components/providers/civic-language-provider'
import { LocalizedText } from '@/components/ui/localized-text'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { translate } from '@/lib/translations'
import { createClient } from '@/lib/supabase/client'

const publicLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About us' },
  { href: '/services', label: 'Services' },
  { href: '/sources', label: 'Official sources' },
]
const citizenLinks = [
  { href: '/assistant', label: 'AI assistant' },
  { href: '/checklist', label: 'My checklist' },
  { href: '/document-checker', label: 'Document review' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/auth', label: 'Account' },
]
const languages: { label: string; value: CivicLanguage }[] = [
  { label: 'English', value: 'English' },
  { label: 'සිංහල', value: 'Sinhala' },
  { label: 'தமிழ்', value: 'Tamil' },
]

export function SiteHeader() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [languageOpen, setLanguageOpen] = useState(false)
  const [signedIn, setSignedIn] = useState(false)
  const { language, setLanguage } = useCivicLanguage()
  useEffect(() => {
    const supabase = createClient()
    if (!supabase) return
    void supabase.auth.getUser().then(({ data }) => setSignedIn(Boolean(data.user)))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setSignedIn(Boolean(session?.user)))
    return () => subscription.unsubscribe()
  }, [])
  const links = signedIn ? [...publicLinks, ...citizenLinks.filter(({ href }) => href !== '/auth')] : publicLinks

  return (
    <header className="service-topbar" onKeyDown={(event) => { if (event.key === 'Escape') { setMenuOpen(false); setLanguageOpen(false) } }}>
      <CivicLensLogo className="service-brand" />
      <button
        className="service-mobile-toggle"
        type="button"
        aria-label={translate(menuOpen ? 'Close navigation' : 'Open navigation', language)}
        aria-controls="primary-navigation"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
      <nav id="primary-navigation" className={`service-nav ${menuOpen ? 'service-nav-open' : ''}`} aria-label="Main navigation">
        {links.map(({ href, label }) => (
          <Link
            href={href}
            key={href}
            aria-current={pathname === href || pathname.startsWith(`${href}/`) ? 'page' : undefined}
            onClick={() => { setMenuOpen(false); setLanguageOpen(false) }}
          >
            <LocalizedText text={label} />
          </Link>
        ))}
        <div className="service-nav-tools">
          <Link className="service-nav-account" href="/auth" aria-current={pathname === '/auth' ? 'page' : undefined} onClick={() => { setMenuOpen(false); setLanguageOpen(false) }}>
            <UserRound size={16} aria-hidden="true" />
            <LocalizedText text={signedIn ? 'Account' : 'Sign in'} />
          </Link>
          <div className="service-nav-language language-wrap">
            <button className="language-button" type="button" onClick={() => setLanguageOpen((open) => !open)} aria-expanded={languageOpen} aria-controls="language-options" aria-haspopup="true" aria-label={`${translate('Assistant response language', language)}: ${languages.find((item) => item.value === language)?.label}`}>
              <Globe2 size={16} /><span>{languages.find((item) => item.value === language)?.label}</span><ChevronDown size={14} />
            </button>
            {languageOpen && <div className="language-menu" id="language-options" aria-label={translate('Choose assistant response language', language)}>{languages.map((item) => <button key={item.value} type="button" aria-pressed={language === item.value} onClick={() => { setLanguage(item.value); setLanguageOpen(false) }}><Languages size={15} />{item.label}{language === item.value && <Check size={14} />}</button>)}</div>}
          </div>
          <ThemeToggle className="theme-toggle-button" showLabel />
        </div>
      </nav>
    </header>
  )
}
