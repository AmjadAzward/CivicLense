import { SiteHeader } from '@/components/layout/site-header'
import { SiteFooter } from '@/components/layout/site-footer'
import { createClient } from '@/lib/supabase/server'

const fallbackLinks = [
  { title: 'Department of Immigration and Emigration – Passport information', url: 'https://www.immigration.gov.lk/pages_e.php?id=8', service_slug: 'passport', verification_note: 'Ordinary-passport requirements page reviewed. The Department page shows no publication or revision date.', verified_at: '2026-12-03' },
  { title: 'Department of Immigration and Emigration – Application forms', url: 'https://www.immigration.gov.lk/pages_e.php?id=24', service_slug: 'passport', verification_note: 'Forms index reviewed; Form K-35A is listed. The Department page shows no publication or revision date.', verified_at: '2026-12-03' },
  { title: 'Department of Immigration and Emigration – General instructions', url: 'https://www.immigration.gov.lk/pages_e.php?id=7', service_slug: 'passport', verification_note: 'General passport instructions reviewed. The Department page shows no publication or revision date.', verified_at: '2026-12-03' },
  { title: 'Department for Registration of Persons', url: 'https://drp.gov.lk/', service_slug: 'nic', verification_note: null, verified_at: null },
  { title: 'Department of Motor Traffic', url: 'https://dmt.gov.lk/', service_slug: 'driving-licence', verification_note: null, verified_at: null },
  { title: "Registrar General's Department", url: 'https://www.rgd.gov.lk/', service_slug: 'birth-certificate', verification_note: null, verified_at: null },
]

export default async function SourcesPage() {
  const supabase = await createClient()
  const { data: databaseSources } = supabase ? await supabase.from('service_sources').select('title,url,service_slug,verification_note,verified_at').eq('is_active', true).order('service_slug').order('title') : { data: null }
  const sources = databaseSources?.length ? databaseSources : fallbackLinks
  return <><SiteHeader /><main className="shell"><div className="page-title"><h1>Official information sources</h1><p>CivicLens directs citizens to the responsible government authority for current requirements.</p></div><div className="sources-list">{sources.map((source) => <article className="panel" key={source.url}><h3>{source.title}</h3><p className="muted">Service: {source.service_slug}</p><p className="muted">{source.verified_at ? `CivicLens source check recorded ${source.verified_at}.` : 'CivicLens has not recorded a verification date for this source.'}{source.verification_note ? ` ${source.verification_note}` : ''}</p><a className="source" href={source.url} target="_blank" rel="noreferrer">Open official website ↗</a></article>)}</div><div className="notice sources-notice">A recorded CivicLens check is not a government publication date or a guarantee that requirements remain current. The service cards and links do not mean every service has been researched or implemented. Recheck the Department&apos;s live passport instructions before relying on this prototype guide.</div><SiteFooter /></main></>
}
