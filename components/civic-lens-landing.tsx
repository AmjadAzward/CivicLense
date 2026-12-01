import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  FileCheck2,
  FileText,
  Landmark,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { services as serviceCatalog } from '@/lib/services'
import { CivicLensLogo } from '@/components/civic-lens-logo'
import { SiteHeader } from '@/components/site-header'

const serviceIcons: Record<string, typeof FileText> = {
  passport: FileText,
  nic: UserRound,
  'driving-licence': Landmark,
  'birth-certificate': FileCheck2,
}
const services = serviceCatalog.map((service) => ({
  href: `/services/${service.slug}`,
  category: service.slug === 'driving-licence' ? 'TRANSPORT' : 'IDENTITY & TRAVEL',
  icon: serviceIcons[service.slug] ?? FileText,
  title: service.title,
  description: service.short,
  status: service.status,
}))

export function CivicLensLanding() {
  return (
    <main className="landing-page">
      <SiteHeader />

      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="landing-hero-copy">
          <div className="landing-eyebrow"><span /> PUBLIC SERVICES, MADE CLEAR</div>
          <h1 id="landing-title">Your next step, <em>made clearer.</em></h1>
          <p>Understand public services, get organized, and feel more prepared before you begin.</p>
          <div className="landing-actions">
            <Link className="landing-primary-cta" href="/services">Browse services <ArrowRight size={17} /></Link>
            <a className="landing-secondary-cta" href="#how-it-works">See how it works</a>
          </div>
          <div className="landing-trust-note"><ShieldCheck size={16} /> Plain-language guidance. You stay in control.</div>
        </div>
        <div className="landing-hero-visual" aria-label="A preview of the CivicLens service preparation workspace">
          <div className="landing-visual-topline"><span><span className="landing-status-dot" /> YOUR CIVICLENS WORKSPACE</span><span>01 / 03</span></div>
          <div className="landing-visual-heading"><div className="landing-visual-icon"><FileCheck2 size={19} /></div><div><span>GET READY WITH CONFIDENCE</span><strong>Passport renewal</strong></div></div>
          <div className="landing-checklist">
            <div className="landing-check-step is-complete"><span><Check size={14} /></span><div><strong>Understand your next steps</strong><small>Guidance tailored to your situation</small></div></div>
            <div className="landing-check-step is-current"><span>02</span><div><strong>Prepare your documents</strong><small>Keep important files together</small></div></div>
            <div className="landing-check-step"><span>03</span><div><strong>Confirm with the official source</strong><small>Check current requirements</small></div></div>
          </div>
          <div className="landing-visual-footer"><Sparkles size={15} /><span>A little clarity goes a long way.</span><BadgeCheck size={16} /></div>
          <div className="landing-floating-note"><ShieldCheck size={16} /><span>Guidance you can verify</span></div>
        </div>
      </section>

      <section className="landing-proof-row" aria-label="CivicLens principles">
        <div><span className="landing-proof-icon"><FileText size={17} /></span><span><strong>Understand</strong><small>Plain-language service guidance</small></span></div>
        <div><span className="landing-proof-icon"><Sparkles size={17} /></span><span><strong>Prepare</strong><small>Organize your next steps</small></span></div>
        <div><span className="landing-proof-icon"><ShieldCheck size={17} /></span><span><strong>Stay informed</strong><small>Know where to verify details</small></span></div>
      </section>

      <section className="landing-services" id="services" aria-labelledby="landing-services-title">
        <div className="landing-section-heading"><div><div className="landing-eyebrow">A GOOD PLACE TO BEGIN</div><h2 id="landing-services-title">Guidance for life&apos;s paperwork.</h2></div><Link href="/services">Browse all services <ArrowRight size={15} /></Link></div>
        <div className="landing-service-grid">
          {services.map(({ icon: Icon, href, category, title, description, status }) => (
            <Link className="landing-service-card" href={href} key={title}>
              <span className="landing-service-icon"><Icon size={19} /></span>
              <span className="landing-service-category">{category}</span>
              <span className={`landing-service-status ${status === 'Available now' ? 'is-available' : ''}`}>{status === 'Available now' ? 'Guide available' : 'Official links only'}</span>
              <strong>{title}</strong>
              <span className="landing-service-description">{description}</span>
              <span className="landing-service-link">{status === 'Available now' ? 'Open guide' : 'View department'} <ArrowUpRight size={15} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="landing-steps" id="how-it-works" aria-labelledby="landing-steps-title">
        <div className="landing-steps-heading"><div className="landing-eyebrow">A MORE HUMAN WAY TO GET READY</div><h2 id="landing-steps-title">Start with a question.<br /><em>Leave with a next step.</em></h2><p>Public services can feel complicated. CivicLens helps you break them down into manageable pieces.</p></div>
        <div className="landing-step-list">
          <article><span>01</span><div><strong>Tell us what you need</strong><p>Describe the service or life event in your own words.</p></div></article>
          <article><span>02</span><div><strong>Get organized</strong><p>Use a guided conversation and a document workspace to prepare.</p></div></article>
          <article><span>03</span><div><strong>Verify before you go</strong><p>Use the relevant official department to confirm current requirements.</p></div></article>
        </div>
      </section>

      <section className="landing-bottom-cta">
        <div><span className="landing-bottom-icon"><Sparkles size={18} /></span><div><div className="landing-eyebrow">YOUR NEXT STEP STARTS HERE</div><h2>Let&apos;s make it a little simpler.</h2><p>Open your workspace to explore services, ask a question, or gather your documents.</p></div></div>
        <Link href="/services">Browse services <ArrowRight size={16} /></Link>
      </section>

      <footer className="landing-footer"><CivicLensLogo className="landing-brand" /><span>Built to make public services more human.</span><span>Always confirm current requirements with the official department.</span></footer>
    </main>
  )
}
