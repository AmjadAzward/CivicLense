import Link from 'next/link'
import { ArrowRight, ClipboardCheck, FileCheck2, MessageCircle } from 'lucide-react'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { LocalizedText } from '@/components/ui/localized-text'
import { createClient } from '@/lib/supabase/server'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = supabase ? await supabase.auth.getUser() : { data: { user: null } }
  if (!user) {
    return <><SiteHeader /><main className="shell"><div className="page-title"><span className="pill"><LocalizedText text="YOUR CIVICLENS" /></span><h1><LocalizedText text="Your dashboard" /></h1><p><LocalizedText text="Sign in to keep your services, preparation progress, and review history together." /></p></div><section className="panel"><h2><LocalizedText text="Continue as a guest" /></h2><p className="muted"><LocalizedText text="The public guides and checklist are available without an account. Sign in to sync your checklist and save personal activity." /></p><Link className="primary" href="/auth"><LocalizedText text="Sign in or create an account" /> <ArrowRight size={15} /></Link></section><SiteFooter /></main></>
  }

  const { data: staffRoles } = await supabase!.from('user_roles').select('role').eq('user_id', user.id)
  const canManage = staffRoles?.some((item) => item.role === 'admin' || item.role === 'editor') ?? false

  const [savedResult, checklistResult, chatResult, analysisResult] = await Promise.all([
    supabase!.from('saved_services').select('service_slug,created_at').order('created_at', { ascending: false }),
    supabase!.from('checklists').select('id,title,service_slug,status,item_states,updated_at').neq('status', 'archived').order('updated_at', { ascending: false }).limit(10),
    supabase!.from('chat_sessions').select('id,title,updated_at').order('updated_at', { ascending: false }).limit(5),
    supabase!.from('document_analyses').select('id,created_at,result').order('created_at', { ascending: false }).limit(5),
  ])
  const slugs = (savedResult.data ?? []).map((item) => item.service_slug)
  const servicesResult = slugs.length ? await supabase!.from('services').select('slug,title').in('slug', slugs) : { data: [] }
  const titleBySlug = new Map((servicesResult.data ?? []).map((service) => [service.slug, service.title]))

  return <><SiteHeader /><main className="shell"><div className="page-title"><span className="pill"><LocalizedText text="YOUR CIVICLENS" /></span><h1><LocalizedText text="Your dashboard" /></h1><p><LocalizedText text="Signed in as" /> {user.email}. <LocalizedText text="Your saved information is private to your account." /></p></div>
    <section className="grid service-catalogue-grid dashboard-grid" aria-label="Your saved activity">
      <article className="panel dashboard-card"><h2><ClipboardCheck size={18} /> <LocalizedText text="Checklists" /></h2>{checklistResult.data?.length ? <ul>{checklistResult.data.map((item) => <li key={item.id}><Link href="/checklist">{item.title} · {item.service_slug}</Link><small> <LocalizedText text="Updated {date}" values={{ date: new Date(item.updated_at).toLocaleDateString() }} /></small></li>)}</ul> : <p className="muted"><LocalizedText text="No saved checklists yet." /></p>}<Link className="source" href="/checklist"><LocalizedText text="Open checklist" /> <ArrowRight size={14} /></Link></article>
      <article className="panel dashboard-card"><h2><FileCheck2 size={18} /> <LocalizedText text="Saved services" /></h2>{savedResult.data?.length ? <ul>{savedResult.data.map((item) => <li key={item.service_slug}><Link href={`/services/${item.service_slug}`}><LocalizedText text={titleBySlug.get(item.service_slug) ?? item.service_slug} /></Link></li>)}</ul> : <p className="muted"><LocalizedText text="No saved services yet." /></p>}<Link className="source" href="/services"><LocalizedText text="Browse services" /> <ArrowRight size={14} /></Link></article>
      <article className="panel dashboard-card"><h2><MessageCircle size={18} /> <LocalizedText text="Assistant conversations" /></h2>{chatResult.data?.length ? <ul>{chatResult.data.map((item) => <li key={item.id}><Link href="/assistant">{item.title}</Link></li>)}</ul> : <p className="muted"><LocalizedText text="No saved conversations yet." /></p>}<Link className="source" href="/assistant"><LocalizedText text="Ask CivicLens" /> <ArrowRight size={14} /></Link></article>
      <article className="panel dashboard-card"><h2><FileCheck2 size={18} /> <LocalizedText text="Document review history" /></h2>{analysisResult.data?.length ? <ul>{analysisResult.data.map((item) => <li key={item.id}><LocalizedText text="Review from {date}" values={{ date: new Date(item.created_at).toLocaleDateString() }} /></li>)}</ul> : <p className="muted"><LocalizedText text="No saved review history. Reviews are saved only for signed-in users; don’t upload real identity documents in this prototype." /></p>}<Link className="source" href="/document-checker"><LocalizedText text="Review a sample form" /> <ArrowRight size={14} /></Link></article>
    </section>{canManage && <section className="panel admin-dashboard-link"><h2><LocalizedText text="Staff workspace" /></h2><p className="muted"><LocalizedText text="Manage service information, official references, and reviewed assistant knowledge." /></p><Link className="source" href="/admin"><LocalizedText text="Open admin console" /> <ArrowRight size={14} /></Link></section>}<SiteFooter /></main></>
}
