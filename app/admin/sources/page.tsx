import { SourceManager, type SourceRow } from '@/components/admin/source-manager'
import { createClient } from '@/lib/supabase/server'

export default async function AdminSourcesPage() {
  const supabase = await createClient()
  const sourceResult = supabase ? await supabase.from('service_sources').select('id,service_slug,title,url,source_type,section_reference,publication_date,verified_at,verification_note,is_active').order('service_slug').order('title') : null
  const serviceResult = supabase ? await supabase.from('services').select('slug,title').order('title') : null
  return <section className="admin-section"><div className="admin-section-heading"><div><span className="section-kicker">TRUST & REFERENCES</span><h2>Official sources</h2><p>Record source details and check dates only after reviewing the linked government page or document.</p></div></div><SourceManager initialRows={(sourceResult?.data ?? []) as SourceRow[]} services={serviceResult?.data ?? []} /></section>
}
