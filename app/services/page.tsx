import Link from 'next/link'
import { ArrowRight, CarFront, FileText, IdCard } from 'lucide-react'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { services } from '@/lib/services'

const serviceIcons = [FileText, IdCard, CarFront, FileText]

export default function ServicesPage() {
  return (
    <>
      <SiteHeader />
      <main className="shell">
        <div className="page-title">
          <span className="pill">SERVICE CATALOGUE</span>
          <h1>What do you need help with?</h1>
          <p>Choose a service to see practical next steps, available guidance, and the official department to contact.</p>
        </div>
        <div className="grid service-catalogue-grid">
          {services.map((service, index) => {
            const Icon = serviceIcons[index % serviceIcons.length]
            const available = service.status === 'Available now'

            return (
              <Link className="service" href={`/services/${service.slug}`} key={service.slug}>
                <div className="service-icon"><Icon size={21} aria-hidden="true" /></div>
                <span className={`pill ${available ? 'pill-available' : 'pill-planned'}`}>
                  {available ? 'Guide available' : 'Official links only'}
                </span>
                <strong>{service.title}</strong>
                <small>{service.short}</small>
                <span className="service-card-action">{available ? 'View guide' : 'View department'} <ArrowRight size={15} /></span>
              </Link>
            )
          })}
        </div>
        <div className="notice" role="note">
          Only passport guidance is currently available in CivicLens. Other services link to their responsible department while their guides are being reviewed.
        </div>
        <SiteFooter />
      </main>
    </>
  )
}
