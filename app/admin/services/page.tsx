import { ServiceManager, type ServiceRow } from '@/components/admin/service-manager'
import { LocalizedText } from '@/components/ui/localized-text'
import { createClient } from '@/lib/supabase/server'

export default async function AdminServicesPage() {
  const supabase = await createClient()
  const { data } = supabase ? await supabase.from('services').select('id,slug,title,summary,authority,official_url,status').order('title') : { data: [] }
  return <section className="admin-section"><div className="admin-section-heading"><div><span className="section-kicker"><LocalizedText text="SERVICE CATALOGUE" /></span><h2><LocalizedText text="Services" /></h2><p><LocalizedText text="Set what citizens see in the catalogue. Publish only guides that have been reviewed." /></p></div></div><ServiceManager initialRows={(data ?? []) as ServiceRow[]} /></section>
}
