'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'

const links = [
  { href: '/services', label: 'Services' },
  { href: '/assistant', label: 'AI assistant' },
  { href: '/checklist', label: 'My checklist' },
  { href: '/document-checker', label: 'Document checker' },
  { href: '/sources', label: 'Official sources' },
]

export function SiteHeader() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="service-topbar">
      <Link href="/" className="service-brand" aria-label="CivicLens home">
        <span className="service-brandmark" aria-hidden="true">C</span>
        <span>CivicLens</span>
      </Link>
      <button
        className="service-mobile-toggle"
        type="button"
        aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
      <nav className={`service-nav ${menuOpen ? 'service-nav-open' : ''}`} aria-label="Main navigation">
        {links.map(({ href, label }) => (
          <Link
            href={href}
            key={href}
            aria-current={pathname === href || pathname.startsWith(`${href}/`) ? 'page' : undefined}
            onClick={() => setMenuOpen(false)}
          >
            {label}
          </Link>
        ))}
      </nav>
      <Link className="service-header-cta" href="/dashboard">My workspace</Link>
    </header>
  )
}
