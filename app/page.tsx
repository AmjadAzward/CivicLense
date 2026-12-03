import Link from 'next/link'
import { ArrowRight, BookOpenText, Compass, FileCheck2, MessageCircle, ShieldCheck, UserRound } from 'lucide-react'
import { SiteHeader } from '@/components/layout/site-header'
import { SiteFooter } from '@/components/layout/site-footer'

export default function WelcomePage() {
  return <><SiteHeader /><main className="shell portal-page">
    <section className="portal-intro"><span className="pill">CIVICLENS · SRI LANKA</span><h1>Understand public services.<br /><em>Choose your way in.</em></h1><p>Explore official service information without an account, sign in for citizen tools, or open the staff workspace if you have an assigned staff role.</p></section>
    <section className="portal-choices" aria-label="Choose how to use CivicLens">
      <article className="panel portal-choice portal-guest"><div className="portal-choice-icon"><Compass size={21} aria-hidden="true" /></div><span className="section-kicker">NO ACCOUNT NEEDED</span><h2>Explore as a guest</h2><p>Read about CivicLens, browse service guides, and open official government sources.</p><ul><li><BookOpenText size={15} /> Browse the service catalogue</li><li><ShieldCheck size={15} /> Check official source links</li></ul><Link className="portal-choice-link is-secondary" href="/services">Browse public services <ArrowRight size={16} /></Link></article>
      <article className="panel portal-choice portal-citizen"><div className="portal-choice-icon"><UserRound size={21} aria-hidden="true" /></div><span className="section-kicker">CITIZEN ACCOUNT</span><h2>Sign in to CivicLens</h2><p>Use your account to keep your preparation and saved guidance together.</p><ul><li><FileCheck2 size={15} /> Sync checklists and saved services</li><li><MessageCircle size={15} /> Keep assistant and review history</li></ul><Link className="portal-choice-link is-primary" href="/auth">Sign in or create an account <ArrowRight size={16} /></Link></article>
      <article className="panel portal-choice portal-staff"><div className="portal-choice-icon"><ShieldCheck size={21} aria-hidden="true" /></div><span className="section-kicker">AUTHORIZED STAFF</span><h2>Staff workspace</h2><p>Manage service listings, source records, reviewed knowledge, and usage summaries.</p><ul><li><ShieldCheck size={15} /> Available only to assigned staff</li><li><BookOpenText size={15} /> Admin or editor role required</li></ul><Link className="portal-choice-link is-secondary" href="/staff">Continue as staff <ArrowRight size={16} /></Link></article>
    </section>
    <section className="portal-public-links"><div><strong>Just looking around?</strong><span>Guest browsing is always open.</span></div><Link href="/about">About us <ArrowRight size={14} /></Link><Link href="/services">Services <ArrowRight size={14} /></Link><Link href="/sources">Official sources <ArrowRight size={14} /></Link></section>
    <SiteFooter />
  </main></>
}
