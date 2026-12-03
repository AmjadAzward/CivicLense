import { BarChart3, CalendarDays, MousePointerClick } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'

const labels: Record<string, string> = { service_viewed: 'Service guide viewed', checklist_created: 'Checklist started', checklist_completed: 'Checklist completed', assistant_question: 'Assistant question', document_analysis: 'Document review', source_opened: 'Official source opened' }

export default async function AdminAnalyticsPage() {
  const supabase = await createClient()
  if (!supabase) return null
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data: roleRows } = await supabase.from('user_roles').select('role').eq('user_id', user.id)
  const isAdmin = roleRows?.some((row) => row.role === 'admin') ?? false
  if (!isAdmin) return <section className="panel admin-editor-note"><h2>Usage stats are administrator-only</h2><p className="muted">Your editor role can manage services, official sources, and knowledge content, but cannot read aggregate usage records.</p></section>

  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  const [totalResult, recentResult] = await Promise.all([
    supabase.from('usage_events').select('id', { count: 'exact', head: true }),
    supabase.from('usage_events').select('id,event_name,service_slug,language,created_at').gte('created_at', since).order('created_at', { ascending: false }).limit(500),
  ])
  const recent = recentResult.data ?? []
  const counts = new Map<string, number>()
  for (const event of recent) counts.set(event.event_name, (counts.get(event.event_name) ?? 0) + 1)
  return <section className="admin-section"><div className="admin-section-heading"><div><span className="section-kicker">PRIVACY-SAFE METRICS</span><h2>Usage stats</h2><p>Coarse product events only. The database does not store message text, filenames, user IDs, or IP addresses in this analytics table.</p></div></div>
    <div className="admin-stat-grid"><article className="panel admin-stat"><span className="admin-stat-icon"><BarChart3 size={18} aria-hidden="true" /></span><div><strong>{totalResult.count ?? 0}</strong><span>events recorded overall</span></div></article><article className="panel admin-stat"><span className="admin-stat-icon"><CalendarDays size={18} aria-hidden="true" /></span><div><strong>{recent.length}</strong><span>events in last 30 days (up to 500 shown)</span></div></article><article className="panel admin-stat"><span className="admin-stat-icon"><MousePointerClick size={18} aria-hidden="true" /></span><div><strong>{counts.get('assistant_question') ?? 0}</strong><span>assistant questions in recent 30 days</span></div></article></div>
    <div className="admin-analytics-grid"><section className="panel"><h3>Events by action · recent 30 days</h3>{counts.size ? <div className="admin-bars">{Object.entries(labels).map(([name, label]) => { const count = counts.get(name) ?? 0; const max = Math.max(...counts.values(), 1); return <div className="admin-bar-row" key={name}><span>{label}</span><div className="admin-bar-track"><span style={{ width: `${Math.max(count ? (count / max) * 100 : 0, count ? 5 : 0)}%` }} /></div><strong>{count}</strong></div> })}</div> : <p className="muted">No analytics events have been recorded yet. The summary will populate as event tracking is added to citizen workflows.</p>}</section>
      <section className="panel"><h3>Latest recorded events</h3>{recent.length ? <div className="admin-event-list">{recent.slice(0, 20).map((event) => <div className="admin-event-row" key={event.id}><div><strong>{labels[event.event_name] ?? event.event_name}</strong><small>{event.service_slug ?? 'General'}{event.language ? ` · ${event.language}` : ''}</small></div><time dateTime={event.created_at}>{new Date(event.created_at).toLocaleString()}</time></div>)}</div> : <p className="muted">No events to show yet.</p>}</section></div>
  </section>
}
