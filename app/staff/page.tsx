import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { SiteHeader } from '@/components/layout/site-header'
import { LocalizedText } from '@/components/ui/localized-text'
import { SiteFooter } from '@/components/layout/site-footer'
import { createClient } from '@/lib/supabase/server'

export default async function StaffAccessPage() {
  const supabase = await createClient()
  const { data: { user } } = supabase ? await supabase.auth.getUser() : { data: { user: null } }
  if (user && supabase) {
    const { data: roles } = await supabase.from('user_roles').select('role').eq('user_id', user.id)
    if (roles?.some((item) => item.role === 'admin' || item.role === 'editor')) redirect('/admin')
  }
  return (
    <>
      <SiteHeader />
      <main className="shell staff-entry-page">
        <section className="panel staff-entry-card">
          <span className="about-icon"><ShieldCheck size={21} /></span>
          <span className="section-kicker"><LocalizedText text="STAFF WORKSPACE" /></span>
          <h1><LocalizedText text="Sign in with your staff account" /></h1>
          {user ? (
            <>
              <p className="muted"><LocalizedText text="This account doesn’t have an admin or editor role. Ask a CivicLens project administrator to assign staff access." /></p>
              <Link className="primary" href="/dashboard"><LocalizedText text="Go to my citizen dashboard" /> <ArrowRight size={15} /></Link>
            </>
          ) : (
            <>
              <p className="muted"><LocalizedText text="The staff console is for authorized CivicLens administrators and editors. You can sign in here; access is checked against your staff role." /></p>
              <Link className="primary" href="/auth?next=%2Fadmin"><LocalizedText text="Sign in for staff access" /> <ArrowRight size={15} /></Link>
            </>
          )}
          <Link className="source" href="/"><LocalizedText text="Back to welcome page" /></Link>
        </section>
        <SiteFooter />
      </main>
    </>
  )
}
