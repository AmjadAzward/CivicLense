import type { Metadata } from 'next'
import { CivicLensAssistant } from '@/components/civic-lens-assistant'

export const metadata: Metadata = {
  title: 'Guided assistant | CivicLens',
  description: 'Ask questions and organize documents while preparing for public services.',
}

export default function AssistantPage() {
  return <CivicLensAssistant />
}
