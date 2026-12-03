import Link from 'next/link'
import { ArrowRight, Check, Compass, ShieldCheck } from 'lucide-react'
import { SiteHeader } from '@/components/layout/site-header'
import { SiteFooter } from '@/components/layout/site-footer'

export default function AboutPage() {
  return <><SiteHeader /><main className="shell about-page">
    <div className="page-title"><span className="pill">ABOUT CIVICLENS</span><h1>Public-service information, made easier to understand.</h1><p>CivicLens is a Sri Lankan project designed to help people find service information, understand preparation steps, and reach the responsible official source.</p></div>
    <section className="about-purpose-grid"><article className="panel"><span className="about-icon"><Compass size={20} /></span><h2>Our purpose</h2><p>Government service instructions can be difficult to find and follow. CivicLens organizes public information into clearer guides and practical next steps.</p></article><article className="panel"><span className="about-icon"><ShieldCheck size={20} /></span><h2>Check the official source</h2><p>CivicLens is an information guide, not a government agency. Always confirm current requirements with the department responsible for your service.</p></article><article className="panel"><span className="about-icon"><Check size={20} /></span><h2>Current prototype</h2><p>Passport preparation is the first detailed guide. Other service pages currently point visitors to their responsible departments while more guidance is reviewed.</p></article></section>
    <div className="notice about-notice">CivicLens does not decide eligibility, accept applications, validate identity documents, or replace official government instructions.</div>
    <div className="about-actions"><Link className="primary" href="/services">Explore services <ArrowRight size={15} /></Link><Link className="source" href="/sources">View official sources <ArrowRight size={14} /></Link></div><SiteFooter />
  </main></>
}
