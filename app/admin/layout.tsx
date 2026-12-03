import Link from 'next/link'
import { redirect } from 'next/navigation'
import { StaffHeader } from '@/components/admin/staff-header'
import { createClient } from '@/lib/supabase/server'

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient()
  if (!supabase) redirect('/auth')
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth')
  const { data: roles } = await supabase.from('user_roles').select('role').eq('user_id', user.id)
  const role = roles?.some((item) => item.role === 'admin') ? 'admin' : roles?.some((item) => item.role === 'editor') ? 'editor' : null
  if (!role) redirect('/dashboard')

  return <><StaffHeader email={user.email ?? 'Staff account'} role={role} /><main className="shell admin-shell">
    <div className="admin-heading"><div><span className="pill">STAFF WORKSPACE</span><h1>Admin console</h1><p>Manage public-service content and knowledge from your staff workspace.</p></div><Link className="source" href="/">Open citizen site ↗</Link></div>
    {children}
  </main></>
}
