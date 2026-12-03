import Link from 'next/link'
import { ArrowRight, Check, Compass, ShieldCheck } from 'lucide-react'
import { SiteHeader } from '@/components/layout/site-header'
import { SiteFooter } from '@/components/layout/site-footer'
import { LocalizedText } from '@/components/ui/localized-text'

export default function AboutPage() {
  return <><SiteHeader /><main className="shell about-page">
    <div className="page-title"><span className="pill"><LocalizedText text="ABOUT CIVICLENS" /></span><h1><LocalizedText text="Public-service information, made easier to understand." /></h1><p><LocalizedText text="CivicLens is a Sri Lankan project designed to help people find service information, understand preparation steps, and reach the responsible official source." /></p></div>
    <section className="about-purpose-grid"><article className="panel"><span className="about-icon"><Compass size={20} /></span><h2><LocalizedText text="Our purpose" /></h2><p><LocalizedText text="Government service instructions can be difficult to find and follow. CivicLens organizes public information into clearer guides and practical next steps." /></p></article><article className="panel"><span className="about-icon"><ShieldCheck size={20} /></span><h2><LocalizedText text="Check the official source" /></h2><p><LocalizedText text="CivicLens is an information guide, not a government agency. Always confirm current requirements with the department responsible for your service." /></p></article><article className="panel"><span className="about-icon"><Check size={20} /></span><h2><LocalizedText text="Current prototype" /></h2><p><LocalizedText text="Passport and first-time NIC guides are available. Other service pages link to their responsible departments while more guidance is reviewed." /></p></article></section>
    <div className="notice about-notice"><LocalizedText text="CivicLens does not decide eligibility, accept applications, validate identity documents, or replace official government instructions." /></div>
    <div className="about-actions"><Link className="primary" href="/services"><LocalizedText text="Explore services" /> <ArrowRight size={15} /></Link><Link className="source" href="/sources"><LocalizedText text="View official sources" /> <ArrowRight size={14} /></Link></div><SiteFooter />
  </main></>
}
