import type { Metadata } from 'next'
import { CivicLensDashboard } from '@/components/civic-lens-dashboard'

export const metadata: Metadata = {
  title: 'Your workspace | CivicLens',
  description: 'Explore public services, track your preparation, and ask the CivicLens guide.',
}

export default function DashboardPage() {
  return <CivicLensDashboard />
}
