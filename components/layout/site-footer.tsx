import Link from 'next/link'
import { Compass, ShieldCheck, UserRound, UsersRound } from 'lucide-react'
import { LocalizedText } from '@/components/ui/localized-text'

export function SiteFooter() {
  return <footer className="footer">
    <section className="footer-features" aria-label="CivicLens features">
      <article className="footer-feature"><Compass size={18} aria-hidden="true" /><div><strong><LocalizedText text="Explore as a guest" /></strong><span><LocalizedText text="Guest browsing is always open." /></span></div></article>
      <article className="footer-feature"><ShieldCheck size={18} aria-hidden="true" /><div><strong><LocalizedText text="Official sources" /></strong><span><LocalizedText text="Check official source links" /></span></div></article>
      <article className="footer-feature"><UserRound size={18} aria-hidden="true" /><div><strong><LocalizedText text="Citizen account" /></strong><span><LocalizedText text="Use your account to keep your preparation and saved guidance together." /></span></div></article>
      <article className="footer-feature"><UsersRound size={18} aria-hidden="true" /><div><strong><LocalizedText text="Staff workspace" /></strong><span><LocalizedText text="Available only to assigned staff" /></span></div></article>
    </section>
    <div className="footer-main">
      <div className="footer-brand"><strong>CivicLens</strong><span><LocalizedText text="Understand public services." /></span></div>
      <nav className="footer-links" aria-label="Footer navigation">
        <Link href="/about"><LocalizedText text="About us" /></Link>
        <Link href="/services"><LocalizedText text="Services" /></Link>
        <Link href="/sources"><LocalizedText text="Official sources" /></Link>
      </nav>
    </div>
    <div className="footer-bottom">
      <span>CivicLens · Sri Lanka</span>
      <p><LocalizedText text="CivicLens prototype · Always verify current requirements with the relevant Sri Lankan government department." /></p>
    </div>
  </footer>
}
