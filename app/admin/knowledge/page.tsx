import { KnowledgeManager } from '@/components/admin/knowledge-manager'
import { LocalizedText } from '@/components/ui/localized-text'
import { createClient } from '@/lib/supabase/server'

export default async function AdminKnowledgePage() {
  const supabase = await createClient()
  const documentResult = supabase ? await supabase.from('knowledge_documents').select('id,title,service_slug,source_url,status,language,verified_at,created_at').order('created_at', { ascending: false }) : null
  const serviceResult = supabase ? await supabase.from('services').select('slug,title').order('title') : null
  const sourceResult = supabase ? await supabase.from('service_sources').select('id,service_slug,title').eq('is_active', true).order('title') : null
  return <section className="admin-section"><div className="admin-section-heading"><div><span className="section-kicker"><LocalizedText text="ASSISTANT KNOWLEDGE" /></span><h2><LocalizedText text="Knowledge library" /></h2><p><LocalizedText text="This library stores official page text that staff have checked and pasted into CivicLens. The assistant can search published text; it does not automatically import the links shown in Official sources or read PDFs." /></p></div></div><KnowledgeManager initialDocs={documentResult?.data ?? []} services={serviceResult?.data ?? []} sources={sourceResult?.data ?? []} geminiConfigured={Boolean(process.env.GEMINI_API_KEY)} loadIssues={{ documents: !supabase || Boolean(documentResult?.error), services: !supabase || Boolean(serviceResult?.error), sources: !supabase || Boolean(sourceResult?.error) }} /></section>
}
