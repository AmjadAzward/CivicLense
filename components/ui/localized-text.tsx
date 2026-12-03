'use client'

import { useCivicLanguage } from '@/components/providers/civic-language-provider'
import { translate } from '@/lib/translations'

export function LocalizedText({ text, values }: { text: string; values?: Record<string, string | number> }) {
  const { language } = useCivicLanguage()
  return translate(text, language, values)
}
