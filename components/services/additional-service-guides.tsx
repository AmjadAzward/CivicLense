import Link from 'next/link'
import { ArrowLeft, ExternalLink, FileCheck2, ShieldCheck } from 'lucide-react'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { SaveServiceButton } from '@/components/services/save-service-button'
import { LocalizedText } from '@/components/ui/localized-text'
import type { Service } from '@/lib/services'

function GuideSources({ links }: { links: { label: string; href: string }[] }) {
  return <div className="service-authority-links">
    <strong><LocalizedText text="Official information sources" /></strong>
    {links.map((link) => <a key={link.href} href={link.href} target="_blank" rel="noreferrer"><LocalizedText text={link.label} /> <ExternalLink size={14} aria-hidden="true" /></a>)}
    <p className="muted"><LocalizedText text="CivicLens checked these official pages on 2026-12-07. Government requirements can change; confirm current details with the responsible department before applying." /></p>
  </div>
}

export function DrivingLicenceGuide({ service }: { service: Service }) {
  return <>
    <SiteHeader />
    <main className="shell">
      <Link className="page-back-link" href="/services"><ArrowLeft size={15} /> <LocalizedText text="All services" /></Link>
      <div className="page-title service-detail-title">
        <span className="pill pill-available"><LocalizedText text="DRIVING LICENCE GUIDE" /></span>
        <h1><LocalizedText text="Getting or renewing a driving licence" /></h1>
        <p><LocalizedText text="A practical guide to a first light-vehicle licence and licence renewal. Other vehicle classes and special cases have different requirements." /></p>
        <SaveServiceButton slug={service.slug} />
      </div>
      <div className="contentgrid service-guide-grid">
        <section className="panel service-guide-panel" aria-labelledby="driving-new-title">
          <div className="service-panel-heading"><span className="service-panel-icon"><FileCheck2 size={18} aria-hidden="true" /></span><div><h2 id="driving-new-title"><LocalizedText text="First-time light-vehicle licence" /></h2><p className="muted"><LocalizedText text="The DMT lists these steps for a new light-vehicle licence." /></p></div></div>
          <ol className="service-document-list">
            <li><span>1</span><div><strong><LocalizedText text="Check your age and prepare documents" /></strong><p><LocalizedText text="You can sit the written test from age 17. Bring your NIC, or a valid passport showing your NIC number, and the original birth certificate. You must apply in person." /></p></div></li>
            <li><span>2</span><div><strong><LocalizedText text="Pass the written test" /></strong><p><LocalizedText text="After passing, the DMT issues a learner’s permit. The permit can be valid for up to 18 months." /></p></div></li>
            <li><span>3</span><div><strong><LocalizedText text="Practice and complete the waiting period" /></strong><p><LocalizedText text="You may practice while holding the learner’s permit. At least three months must pass after it is issued before you take the practical test." /></p></div></li>
            <li><span>4</span><div><strong><LocalizedText text="Take the practical test" /></strong><p><LocalizedText text="You must be 18 or older, pass the practical test, and have an aptitude medical certificate from the National Transport Medical Institution dated within the previous six months." /></p></div></li>
            <li><span>5</span><div><strong><LocalizedText text="Check photo and office requirements" /></strong><p><LocalizedText text="At DMT online-service offices your photograph is taken during processing. Offline-service offices require two passport-size black-and-white photographs on a white background. Confirm the method at your selected office." /></p></div></li>
          </ol>
          <div className="notice" role="note"><LocalizedText text="This section covers first-time light-vehicle applications only. Heavy-vehicle classes, foreign licence conversions, duplicates, and other cases have different rules." /></div>
        </section>
        <aside className="panel service-next-panel" aria-labelledby="driving-renew-title">
          <div className="section-kicker"><LocalizedText text="LICENCE RENEWAL" /></div>
          <h2 id="driving-renew-title"><LocalizedText text="Prepare for renewal." /></h2>
          <ol className="service-document-list">
            <li><span>1</span><div><strong><LocalizedText text="Bring your current licence" /></strong><p><LocalizedText text="The DMT lists the current driving licence as a required document." /></p></div></li>
            <li><span>2</span><div><strong><LocalizedText text="Bring identity documents" /></strong><p><LocalizedText text="Bring your NIC, or a valid passport with your NIC number." /></p></div></li>
            <li><span>3</span><div><strong><LocalizedText text="Obtain a recent medical certificate" /></strong><p><LocalizedText text="The DMT lists a medical fitness certificate from the National Transport Medical Institution issued within the previous six months." /></p></div></li>
          </ol>
          <div className="notice" role="note"><ShieldCheck size={16} aria-hidden="true" /> <LocalizedText text="Check the DMT page for current office locations, appointments, fees, and your specific licence category before travelling." /></div>
          <GuideSources links={[
            { label: 'DMT: New driving licence', href: 'https://dmt.gov.lk/index.php?id=48&lang=en&option=com_content&view=article' },
            { label: 'DMT: Renewal and extension', href: 'https://dmt.gov.lk/index.php?Itemid=180&id=49&lang=en&option=com_content&view=article' },
            { label: 'DMT: Driving licence appointments', href: 'https://dmtappointments.dmt.gov.lk/' },
          ]} />
        </aside>
      </div>
      <SiteFooter />
    </main>
  </>
}

export function BirthCertificateGuide({ service }: { service: Service }) {
  return <>
    <SiteHeader />
    <main className="shell">
      <Link className="page-back-link" href="/services"><ArrowLeft size={15} /> <LocalizedText text="All services" /></Link>
      <div className="page-title service-detail-title">
        <span className="pill pill-available"><LocalizedText text="BIRTH CERTIFICATE GUIDE" /></span>
        <h1><LocalizedText text="Registering a birth or requesting a certificate copy" /></h1>
        <p><LocalizedText text="Choose the section that matches your situation. Late, overseas, unregistered, and amended records follow separate procedures." /></p>
        <SaveServiceButton slug={service.slug} />
      </div>
      <div className="contentgrid service-guide-grid">
        <section className="panel service-guide-panel" aria-labelledby="birth-copy-title">
          <div className="service-panel-heading"><span className="service-panel-icon"><FileCheck2 size={18} aria-hidden="true" /></span><div><h2 id="birth-copy-title"><LocalizedText text="Request a certified copy of an existing certificate" /></h2><p className="muted"><LocalizedText text="Use this if the birth has already been registered and you need another official copy." /></p></div></div>
          <ol className="service-document-list">
            <li><span>1</span><div><strong><LocalizedText text="Check whether the record is in eBMD" /></strong><p><LocalizedText text="Open the Registrar General’s eBMD portal and enter accurate details about the birth and certificate requested." /></p></div></li>
            <li><span>2</span><div><strong><LocalizedText text="Submit the request" /></strong><p><LocalizedText text="The local online service lets you request a certified copy and checks whether the record is available. Keep access to the email address and phone number you provide." /></p></div></li>
            <li><span>3</span><div><strong><LocalizedText text="Pay after availability is confirmed" /></strong><p><LocalizedText text="For local applicants, the RGD says a payment link is sent by email and phone after review. Pay through the link using an accepted bank card." /></p></div></li>
            <li><span>4</span><div><strong><LocalizedText text="Choose delivery or collection" /></strong><p><LocalizedText text="The RGD describes registered post or collection from the relevant Divisional Secretariat Registrar Division. Its current online guidance estimates five working days for local applications." /></p></div></li>
          </ol>
          <div className="conditional-documents"><strong><LocalizedText text="If the certificate is not found online" /></strong><p><LocalizedText text="Apply through the Registrar Division of the Divisional Secretariat where the birth was originally registered, or direct the online application to that office. Check availability and required details with that office." /></p></div>
          <a className="primary" href="https://online.ebmd.rgd.gov.lk/" target="_blank" rel="noreferrer"><LocalizedText text="Open the official eBMD portal" /> <ExternalLink size={15} aria-hidden="true" /></a>
        </section>
        <aside className="panel service-next-panel" aria-labelledby="birth-register-title">
          <div className="section-kicker"><LocalizedText text="NEW LOCAL BIRTH" /></div>
          <h2 id="birth-register-title"><LocalizedText text="Registering a hospital or home birth." /></h2>
          <p className="muted"><LocalizedText text="For a hospital birth, contact the Births and Deaths Registrar responsible for that hospital or area. For a home birth, notify the Grama Niladhari within seven days and contact the registrar for the place of birth." /></p>
          <ul className="service-document-list">
            <li><span>1</span><div><strong><LocalizedText text="Complete the CR01 registration form" /></strong><p><LocalizedText text="Get the form from the relevant registrar or the RGD forms page." /></p></div></li>
            <li><span>2</span><div><strong><LocalizedText text="Prepare supporting documents" /></strong><p><LocalizedText text="For a hospital birth, include the hospital birth report. The RGD also lists copies of the parents’ birth certificates and marriage certificate, plus the original and a copy of the parents’ NICs." /></p></div></li>
            <li><span>3</span><div><strong><LocalizedText text="Submit to the correct registrar" /></strong><p><LocalizedText text="The RGD says a copy of the birth register is issued free to the informant after registration. Check the entry carefully when it is issued." /></p></div></li>
          </ul>
          <div className="notice" role="note"><LocalizedText text="The RGD says parents must both meet the registrar to include the father’s details when they are unmarried. Births registered after three months, births abroad, corrections, and other special cases need a separate RGD process." /></div>
          <GuideSources links={[
            { label: 'RGD: Request certified copies online', href: 'https://www.rgd.gov.lk/web/index.php/en/e-services/e-bmd/request-certified-copies-of-birth-marriage-and-death-certificates-online' },
            { label: 'RGD: Birth registration by place of occurrence', href: 'https://www.rgd.gov.lk/web/index.php/en/component/content/article/birth-registration?Itemid=135&catid=10%3Abirth' },
            { label: 'RGD: Late or unregistered births', href: 'https://www.rgd.gov.lk/web/index.php/en/services/civil-registration/birth/registration-of-unregistered-birth' },
            { label: 'RGD: Birth application forms', href: 'https://www.rgd.gov.lk/web/index.php/en/application-form1/birth' },
          ]} />
        </aside>
      </div>
      <SiteFooter />
    </main>
  </>
}
