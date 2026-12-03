import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, ExternalLink, FileCheck2, MessageCircle, ShieldCheck } from 'lucide-react'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { SaveServiceButton } from '@/components/services/save-service-button'
import { services } from '@/lib/services'

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const service = services.find((entry) => entry.slug === slug)
  return { title: service ? `${service.title} | CivicLens` : 'Service guide | CivicLens' }
}

export default async function ServiceDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const service = services.find((entry) => entry.slug === slug)
  if (!service) notFound()

  if (service.slug !== 'passport') {
    return (
      <>
        <SiteHeader />
        <main className="shell">
          <Link className="page-back-link" href="/services"><ArrowLeft size={15} /> All services</Link>
          <div className="page-title service-detail-title">
            <span className="pill pill-planned">Official links only</span>
            <h1>{service.title}</h1>
            <p>This CivicLens guide is not available yet. Use the responsible department&apos;s website for current instructions.</p>
          </div>
          <section className="panel service-official-panel">
            <ShieldCheck size={22} aria-hidden="true" />
            <div><h2>{service.authority}</h2><p className="muted">CivicLens has not verified a step-by-step guide for this service yet.</p></div>
            <a className="primary" href={service.source} target="_blank" rel="noreferrer">Visit department <ExternalLink size={15} /></a>
          </section>
          <SiteFooter />
        </main>
      </>
    )
  }

  return (
    <>
      <SiteHeader />
      <main className="shell">
        <Link className="page-back-link" href="/services"><ArrowLeft size={15} /> All services</Link>
        <div className="page-title service-detail-title">
          <span className="pill pill-available">Passport guide</span>
          <h1>Passport application or renewal</h1>
          <p>A general preparation guide. Check the Department&apos;s latest instructions for your circumstances before applying.</p>
          <SaveServiceButton slug={service.slug} />
        </div>

        <div className="service-flow-steps" aria-label="Preparation flow">
          <span className="is-current"><b>1</b> Understand</span><span><b>2</b> Prepare</span><span><b>3</b> Verify</span>
        </div>

        <div className="contentgrid service-guide-grid">
          <section className="panel service-guide-panel" aria-labelledby="documents-title">
            <div className="service-panel-heading"><span className="service-panel-icon"><FileCheck2 size={18} /></span><div><h2 id="documents-title">Documents to prepare</h2><p className="muted">These items are listed in the Department&apos;s general passport guidance.</p></div></div>
            <ol className="service-document-list">
              <li><span>1</span><div><strong>Birth certificate</strong><p>Original and photocopy.</p></div></li>
              <li><span>2</span><div><strong>National Identity Card</strong><p>Original and photocopy.</p></div></li>
              <li><span>3</span><div><strong>Photo studio acknowledgement</strong><p>Bring the acknowledgement provided by the photo studio.</p></div></li>
            </ol>
            <div className="conditional-documents"><strong>May apply to your situation</strong><p>Previous passport, marriage certificate, or professional and educational documents may be required depending on your circumstances. Review the Department&apos;s instructions for details.</p></div>
            <div className="notice" role="note">This is a general checklist, not an eligibility decision. Requirements can vary. Confirm the latest instructions with the Department before applying.</div>
          </section>

          <aside className="panel service-next-panel" aria-labelledby="next-step-title">
            <div className="section-kicker">YOUR NEXT STEP</div>
            <h2 id="next-step-title">Get ready at your own pace.</h2>
            <p className="muted">Use the checklist to track preparation, ask a question, or review a fabricated sample form.</p>
            <Link className="service-next-action is-primary" href="/checklist"><span><FileCheck2 size={17} /></span><div><strong>Open passport checklist</strong><small>Progress saves on this device.</small></div><ArrowRight size={16} /></Link>
            <Link className="service-next-action" href="/assistant"><span><MessageCircle size={17} /></span><div><strong>Ask CivicLens</strong><small>Ask in English, Sinhala, or Tamil.</small></div><ArrowRight size={16} /></Link>
            <Link className="service-next-action" href="/document-checker"><span><ShieldCheck size={17} /></span><div><strong>Review a sample form</strong><small>Use fabricated documents only.</small></div><ArrowRight size={16} /></Link>
            <div className="service-authority-links">
              <strong>Official information</strong>
              <a href={service.source} target="_blank" rel="noreferrer">Passport requirements <ExternalLink size={14} /></a>
              {service.formSource && <a href={service.formSource} target="_blank" rel="noreferrer">Application forms <ExternalLink size={14} /></a>}
            </div>
          </aside>
        </div>
        <SiteFooter />
      </main>
    </>
  )
}
