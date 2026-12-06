import Link from 'next/link'
import { ArrowRight, BookOpenText, FileCheck2, Files, LibraryBig, RadioTower } from 'lucide-react'
import { LocalizedText } from '@/components/ui/localized-text'
import { createClient } from '@/lib/supabase/server'

export default async function AdminHomePage() {
  const supabase = await createClient()
  if (!supabase) return null
  const [services, sources, documents, chunks, roles] = await Promise.all([
    supabase.from('services').select('id', { count: 'exact', head: true }),
    supabase.from('service_sources').select('id', { count: 'exact', head: true }),
    supabase.from('knowledge_documents').select('id', { count: 'exact', head: true }),
    supabase.from('document_chunks').select('id', { count: 'exact', head: true }),
    supabase.from('user_roles').select('role'),
  ])
  const isAdmin = roles.data?.some((role) => role.role === 'admin') ?? false
  const usage = isAdmin ? await supabase.from('usage_events').select('id', { count: 'exact', head: true }) : null
  const stats = [
    { label: 'Services', value: services.count ?? 0, icon: BookOpenText },
    { label: 'Official source links', value: sources.count ?? 0, icon: RadioTower },
    { label: 'Knowledge documents', value: documents.count ?? 0, icon: LibraryBig },
    { label: 'Searchable text chunks', value: chunks.count ?? 0, icon: Files },
  ]
  return <>
    <section className="admin-welcome panel"><div><span className="section-kicker"><LocalizedText text="CONTENT OPERATIONS" /></span><h2><LocalizedText text="Keep CivicLens guidance clear and current." /></h2><p className="muted"><LocalizedText text="Manage services and official references, then add reviewed source text to the searchable knowledge library." /></p></div><Link className="primary" href="/admin/knowledge"><LocalizedText text="Add knowledge content" /> <ArrowRight size={15} /></Link></section>
    <section className="admin-stat-grid" aria-label="Content summary">{stats.map(({ label, value, icon: Icon }) => <article className="panel admin-stat" key={label}><span className="admin-stat-icon"><Icon size={18} aria-hidden="true" /></span><div><strong>{value}</strong><span><LocalizedText text={label} /></span></div></article>)}</section>
    <div className="admin-home-grid">
      <section className="panel admin-shortcuts"><h2><LocalizedText text="Manage content" /></h2><Link href="/admin/services"><span><BookOpenText size={17} /><strong><LocalizedText text="Services" /></strong><small><LocalizedText text="Edit titles, summaries, authorities, and publication state." /></small></span><ArrowRight size={16} /></Link><Link href="/admin/sources"><span><RadioTower size={17} /><strong><LocalizedText text="Official sources" /></strong><small><LocalizedText text="Maintain official URLs and record when staff checked them." /></small></span><ArrowRight size={16} /></Link><Link href="/admin/knowledge"><span><FileCheck2 size={17} /><strong><LocalizedText text="Knowledge library" /></strong><small><LocalizedText text="Publish checked source text and prepare it for assistant search." /></small></span><ArrowRight size={16} /></Link></section>
      <section className="panel admin-activity"><h2><LocalizedText text="Usage data" /></h2>{isAdmin ? <><p className="admin-usage-total"><strong>{usage?.count ?? 0}</strong> <LocalizedText text="recorded events" /></p><p className="muted"><LocalizedText text="Usage records are coarse counts. This console does not expose citizen prompts or uploaded documents." /></p><Link className="source" href="/admin/analytics"><LocalizedText text="View usage stats" /> <ArrowRight size={14} /></Link></> : <p className="muted"><LocalizedText text="Usage analytics are visible to administrators only. Your editor role can still manage published content." /></p>}</section>
    </div>
  </>
}
