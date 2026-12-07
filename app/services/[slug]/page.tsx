import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, ExternalLink, FileCheck2, MessageCircle, ShieldCheck } from 'lucide-react'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { SaveServiceButton } from '@/components/services/save-service-button'
import { BirthCertificateGuide, DrivingLicenceGuide } from '@/components/services/additional-service-guides'
import { LocalizedText } from '@/components/ui/localized-text'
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

  if (service.slug === 'nic') {
    return (
      <>
        <SiteHeader />
        <main className="shell">
          <Link className="page-back-link" href="/services"><ArrowLeft size={15} /> <LocalizedText text="All services" /></Link>
          <div className="page-title service-detail-title">
            <span className="pill pill-available"><LocalizedText text="FIRST-TIME NIC GUIDE" /></span>
            <h1><LocalizedText text="Applying for a National Identity Card" /></h1>
            <p><LocalizedText text="A starting guide for first-time applicants, based on the Department for Registration of Persons website. Other situations need separate instructions." /></p>
            <SaveServiceButton slug={service.slug} />
          </div>
          <div className="contentgrid service-guide-grid">
            <section className="panel service-guide-panel" aria-labelledby="nic-documents-title">
              <div className="service-panel-heading"><span className="service-panel-icon"><FileCheck2 size={18} /></span><div><h2 id="nic-documents-title"><LocalizedText text="First-time application basics" /></h2><p className="muted"><LocalizedText text="The Department says Sri Lankan citizens who have attained, or attain, age 15 should apply for a NIC." /></p></div></div>
              <ol className="service-document-list">
                <li><span>1</span><div><strong><LocalizedText text="Completed application" /></strong><p><LocalizedText text="The Department lists Form D.R.P/1,7,8. Confirm the latest form on the official page." /></p></div></li>
                <li><span>2</span><div><strong><LocalizedText text="Birth record" /></strong><p><LocalizedText text="Birth certificate or birth-register extract certified by the Additional District Registrar." /></p></div></li>
                <li><span>3</span><div><strong><LocalizedText text="ICAO-standard photograph" /></strong><p><LocalizedText text="The Department says to obtain it from a registered studio; the page states a six-month validity period." /></p></div></li>
                <li><span>4</span><div><strong><LocalizedText text="Application-fee receipt" /></strong><p><LocalizedText text="Confirm the current fee and payment method with the certifying officer or Department." /></p></div></li>
              </ol>
              <div className="conditional-documents"><strong><LocalizedText text="Submit through the relevant certifying officer" /></strong><p><LocalizedText text="School applicants: principal or Parivenadhipathi. Other applicants: Grama Niladhari, with Divisional Secretary countersignature. Estate residents: Estate Superintendent. The Department says applications must be forwarded through the relevant officer." /></p></div>
              <div className="notice" role="note"><LocalizedText text="This guide covers first-time applications only. It does not cover lost cards, amendments, late applications, dual citizenship, or complex missing-birth-record cases. The Department pages show no publication or revision date; confirm your situation and current procedure directly with DRP." /></div>
            </section>
            <aside className="panel service-next-panel" aria-labelledby="nic-next-title">
              <div className="section-kicker"><LocalizedText text="Verify before applying" /></div>
              <h2 id="nic-next-title"><LocalizedText text="Check the current instructions." /></h2>
              <p className="muted"><LocalizedText text="The Department also describes one-day service at its Head Office in Battaramulla and Galle Provincial Office. Confirm availability, documents, fees, and service hours before travelling." /></p>
              <div className="service-authority-links">
                <strong><LocalizedText text="Official information sources" /></strong>
                <a href={service.source} target="_blank" rel="noreferrer"><LocalizedText text="DRP: Obtaining a NIC" /> <ExternalLink size={14} /></a>
                <a href="https://drp.gov.lk/en/icao.php" target="_blank" rel="noreferrer"><LocalizedText text="DRP: ICAO photographs" /> <ExternalLink size={14} /></a>
              </div>
              <p className="muted"><LocalizedText text="CivicLens checked these pages on 2026-12-03. No publication or revision date was shown." /></p>
            </aside>
          </div>
          <SiteFooter />
        </main>
      </>
    )
  }

  if (service.slug === 'driving-licence') return <DrivingLicenceGuide service={service} />
  if (service.slug === 'birth-certificate') return <BirthCertificateGuide service={service} />

  if (service.slug !== 'passport') {
    return (
      <>
        <SiteHeader />
        <main className="shell">
          <Link className="page-back-link" href="/services"><ArrowLeft size={15} /> <LocalizedText text="All services" /></Link>
          <div className="page-title service-detail-title">
            <span className="pill pill-planned"><LocalizedText text="Official links only" /></span>
            <h1>{service.title}</h1>
            <p><LocalizedText text="This CivicLens guide is not available yet. Use the responsible department&apos;s website for current instructions." /></p>
          </div>
          <section className="panel service-official-panel">
            <ShieldCheck size={22} aria-hidden="true" />
            <div><h2>{service.authority}</h2><p className="muted"><LocalizedText text="CivicLens has not verified a step-by-step guide for this service yet." /></p></div>
            <a className="primary" href={service.source} target="_blank" rel="noreferrer"><LocalizedText text="Visit department" /> <ExternalLink size={15} /></a>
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
        <Link className="page-back-link" href="/services"><ArrowLeft size={15} /> <LocalizedText text="All services" /></Link>
        <div className="page-title service-detail-title">
          <span className="pill pill-available"><LocalizedText text="Passport guide" /></span>
          <h1><LocalizedText text="Passport application or renewal" /></h1>
          <p><LocalizedText text="A general preparation guide. Check the Department&apos;s latest instructions for your circumstances before applying." /></p>
          <SaveServiceButton slug={service.slug} />
        </div>

        <div className="service-flow-steps" aria-label="Preparation flow">
          <span className="is-current"><b>1</b> <LocalizedText text="Understand" /></span><span><b>2</b> <LocalizedText text="Prepare" /></span><span><b>3</b> <LocalizedText text="Verify" /></span>
        </div>

        <div className="contentgrid service-guide-grid">
          <section className="panel service-guide-panel" aria-labelledby="documents-title">
            <div className="service-panel-heading"><span className="service-panel-icon"><FileCheck2 size={18} /></span><div><h2 id="documents-title"><LocalizedText text="Documents to prepare" /></h2><p className="muted"><LocalizedText text="These items are listed in the Department&apos;s general passport guidance." /></p></div></div>
            <ol className="service-document-list">
              <li><span>1</span><div><strong><LocalizedText text="Birth certificate" /></strong><p><LocalizedText text="Original and photocopy." /></p></div></li>
              <li><span>2</span><div><strong><LocalizedText text="National Identity Card" /></strong><p><LocalizedText text="Original and photocopy." /></p></div></li>
              <li><span>3</span><div><strong><LocalizedText text="Photo studio acknowledgement" /></strong><p><LocalizedText text="Bring the acknowledgement provided by the photo studio." /></p></div></li>
            </ol>
            <div className="conditional-documents"><strong><LocalizedText text="May apply to your situation" /></strong><p><LocalizedText text="Previous passport, marriage certificate, or professional and educational documents may be required depending on your circumstances. Review the Department&apos;s instructions for details." /></p></div>
            <div className="notice" role="note"><LocalizedText text="This is a general checklist, not an eligibility decision. Requirements can vary. Confirm the latest instructions with the Department before applying." /></div>
          </section>

          <aside className="panel service-next-panel" aria-labelledby="next-step-title">
            <div className="section-kicker"><LocalizedText text="YOUR NEXT STEP" /></div>
            <h2 id="next-step-title"><LocalizedText text="Get ready at your own pace." /></h2>
            <p className="muted"><LocalizedText text="Use the checklist to track preparation, ask a question, or review a fabricated sample form." /></p>
            <Link className="service-next-action is-primary" href="/checklist"><span><FileCheck2 size={17} /></span><div><strong><LocalizedText text="Open passport checklist" /></strong><small><LocalizedText text="Progress saves on this device." /></small></div><ArrowRight size={16} /></Link>
            <Link className="service-next-action" href="/assistant"><span><MessageCircle size={17} /></span><div><strong><LocalizedText text="Ask CivicLens" /></strong><small><LocalizedText text="Ask in English, Sinhala, or Tamil." /></small></div><ArrowRight size={16} /></Link>
            <Link className="service-next-action" href="/document-checker"><span><ShieldCheck size={17} /></span><div><strong><LocalizedText text="Review a sample form" /></strong><small><LocalizedText text="Use fabricated documents only." /></small></div><ArrowRight size={16} /></Link>
            <div className="service-authority-links">
              <strong><LocalizedText text="Official information sources" /></strong>
              <a href={service.source} target="_blank" rel="noreferrer"><LocalizedText text="Passport requirements" /> <ExternalLink size={14} /></a>
              {service.formSource && <a href={service.formSource} target="_blank" rel="noreferrer"><LocalizedText text="Application forms" /> <ExternalLink size={14} /></a>}
            </div>
          </aside>
        </div>
        <SiteFooter />
      </main>
    </>
  )
}
