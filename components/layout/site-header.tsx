'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Check, ChevronDown, Globe2, Languages, Menu, X } from 'lucide-react'
import { CivicLensLogo } from '@/components/branding/civic-lens-logo'
import { useCivicLanguage, type CivicLanguage } from '@/components/providers/civic-language-provider'

const links = [
  { href: '/', label: 'Overview' },
  { href: '/services', label: 'Services' },
  { href: '/assistant', label: 'AI assistant' },
  { href: '/checklist', label: 'My checklist' },
  { href: '/document-checker', label: 'Document checker' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/sources', label: 'Official sources' },
  { href: '/auth', label: 'Account' },
]
const languages: { label: CivicLanguage; value: CivicLanguage }[] = [
  { label: 'English', value: 'English' },
  { label: 'සිංහල', value: 'Sinhala' },
  { label: 'தமிழ்', value: 'Tamil' },
]

export function SiteHeader() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [languageOpen, setLanguageOpen] = useState(false)
  const { language, setLanguage } = useCivicLanguage()

  return (
    <header className="service-topbar" onKeyDown={(event) => { if (event.key === 'Escape') { setMenuOpen(false); setLanguageOpen(false) } }}>
      <CivicLensLogo className="service-brand" />
      <button
        className="service-mobile-toggle"
        type="button"
        aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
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
            {label}
          </Link>
        ))}
        <div className="service-nav-language language-wrap">
          <button className="language-button" type="button" onClick={() => setLanguageOpen((open) => !open)} aria-expanded={languageOpen} aria-controls="language-options" aria-haspopup="true" aria-label={`Assistant response language: ${languages.find((item) => item.value === language)?.label}`}>
            <Globe2 size={16} /><span>{languages.find((item) => item.value === language)?.label}</span><ChevronDown size={14} />
          </button>
          {languageOpen && <div className="language-menu" id="language-options" aria-label="Choose assistant response language">{languages.map((item) => <button key={item.value} type="button" aria-pressed={language === item.value} onClick={() => { setLanguage(item.value); setLanguageOpen(false) }}><Languages size={15} />{item.label}{language === item.value && <Check size={14} />}</button>)}</div>}
        </div>
      </nav>
    </header>
  )
}
