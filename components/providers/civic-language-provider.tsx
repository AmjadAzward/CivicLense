'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'

export type CivicLanguage = 'English' | 'Sinhala' | 'Tamil'

type CivicLanguageContextValue = {
  language: CivicLanguage
  setLanguage: (language: CivicLanguage) => void
}

const CivicLanguageContext = createContext<CivicLanguageContextValue | null>(null)

export function CivicLanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<CivicLanguage>('English')

  return (
    <CivicLanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </CivicLanguageContext.Provider>
  )
}

export function useCivicLanguage() {
  const context = useContext(CivicLanguageContext)
  if (!context) throw new Error('useCivicLanguage must be used inside CivicLanguageProvider')
  return context
}
