import Link from 'next/link'
import { ArrowRight, BookOpenText, Compass, FileCheck2, MessageCircle, ShieldCheck, UserRound } from 'lucide-react'
import { SiteHeader } from '@/components/layout/site-header'
import { SiteFooter } from '@/components/layout/site-footer'
import { LocalizedText } from '@/components/ui/localized-text'

export default function WelcomePage() {
  return <><SiteHeader /><main className="shell portal-page">
    <section className="portal-intro"><span className="pill"><LocalizedText text="CIVICLENS · SRI LANKA" /></span><h1><LocalizedText text="Understand public services." /><br /><em><LocalizedText text="Choose your way in." /></em></h1><p><LocalizedText text="Explore official service information without an account, sign in for citizen tools, or open the staff workspace if you have an assigned staff role." /></p></section>
    <section className="portal-choices" aria-label="Choose how to use CivicLens">
      <article className="panel portal-choice portal-guest"><div className="portal-choice-icon"><Compass size={21} aria-hidden="true" /></div><span className="section-kicker"><LocalizedText text="NO ACCOUNT NEEDED" /></span><h2><LocalizedText text="Explore as a guest" /></h2><p><LocalizedText text="Read about CivicLens, browse service guides, and open official government sources." /></p><ul><li><BookOpenText size={15} /> <LocalizedText text="Browse the service catalogue" /></li><li><ShieldCheck size={15} /> <LocalizedText text="Check official source links" /></li></ul><Link className="portal-choice-link is-secondary" href="/services"><LocalizedText text="Browse public services" /> <ArrowRight size={16} /></Link></article>
      <article className="panel portal-choice portal-citizen"><div className="portal-choice-icon"><UserRound size={21} aria-hidden="true" /></div><span className="section-kicker"><LocalizedText text="CITIZEN ACCOUNT" /></span><h2><LocalizedText text="Sign in to CivicLens" /></h2><p><LocalizedText text="Use your account to keep your preparation and saved guidance together." /></p><ul><li><FileCheck2 size={15} /> <LocalizedText text="Sync checklists and saved services" /></li><li><MessageCircle size={15} /> <LocalizedText text="Keep assistant and review history" /></li></ul><Link className="portal-choice-link is-primary" href="/auth"><LocalizedText text="Sign in or create an account" /> <ArrowRight size={16} /></Link></article>
      <article className="panel portal-choice portal-staff"><div className="portal-choice-icon"><ShieldCheck size={21} aria-hidden="true" /></div><span className="section-kicker"><LocalizedText text="AUTHORIZED STAFF" /></span><h2><LocalizedText text="Staff workspace" /></h2><p><LocalizedText text="Manage service listings, source records, reviewed knowledge, and usage summaries." /></p><ul><li><ShieldCheck size={15} /> <LocalizedText text="Available only to assigned staff" /></li><li><BookOpenText size={15} /> <LocalizedText text="Admin or editor role required" /></li></ul><Link className="portal-choice-link is-secondary" href="/staff"><LocalizedText text="Continue as staff" /> <ArrowRight size={16} /></Link></article>
    </section>
    <SiteFooter />
  </main></>
}
