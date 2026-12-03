import type { Metadata } from 'next'
import { CivicLensAssistant } from '@/components/assistant/civic-lens-assistant'
import { CitizenGate } from '@/components/auth/citizen-gate'

export const metadata: Metadata = {
  title: 'Guided assistant | CivicLens',
  description: 'Ask questions about passport preparation and follow links to official information.',
}

export default function AssistantPage() {
  return <CitizenGate><CivicLensAssistant /></CitizenGate>
}
