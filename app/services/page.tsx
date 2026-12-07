import Link from 'next/link'
import { ArrowRight, CarFront, FileText, IdCard } from 'lucide-react'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { services } from '@/lib/services'
import { createClient } from '@/lib/supabase/server'
import { LocalizedText } from '@/components/ui/localized-text'

const serviceIcons = [FileText, IdCard, CarFront, FileText]

export default async function ServicesPage() {
  const supabase = await createClient()
  const { data: databaseServices } = supabase ? await supabase.from('services').select('slug,title,summary,status').in('status', ['link_only', 'published']).order('title') : { data: null }
  const availableGuides = new Set(services.filter((service) => service.status === 'Available now').map((service) => service.slug))
  const catalogue = databaseServices?.length ? databaseServices.map((service) => ({ slug: service.slug, title: service.title, short: service.summary, status: service.status === 'published' || availableGuides.has(service.slug) ? 'Available now' as const : 'Coming next' as const })) : services
  return (
    <>
      <SiteHeader />
      <main className="shell">
        <div className="page-title">
          <span className="pill"><LocalizedText text="SERVICE CATALOGUE" /></span>
          <h1><LocalizedText text="What do you need help with?" /></h1>
          <p><LocalizedText text="Choose a service to see practical next steps, available guidance, and the official department to contact." /></p>
        </div>
        <div className="grid service-catalogue-grid">
          {catalogue.map((service, index) => {
            const Icon = serviceIcons[index % serviceIcons.length]
            const available = service.status === 'Available now'

            return (
              <Link className="service" href={`/services/${service.slug}`} key={service.slug}>
                <div className="service-icon"><Icon size={21} aria-hidden="true" /></div>
                <span className={`pill ${available ? 'pill-available' : 'pill-planned'}`}>
                  <LocalizedText text={available ? 'Guide available' : 'Official links only'} />
                </span>
                <strong><LocalizedText text={service.title} /></strong>
                <small><LocalizedText text={service.short} /></small>
                <span className="service-card-action"><LocalizedText text={available ? 'View guide' : 'View department'} /> <ArrowRight size={15} /></span>
              </Link>
            )
          })}
        </div>
        <div className="notice" role="note">
          <LocalizedText text="Passport, first-time NIC, driving licence, and birth certificate guides are available. Each guide has a defined scope; check the linked official instructions for other situations." />
        </div>
        <SiteFooter />
      </main>
    </>
  )
}
