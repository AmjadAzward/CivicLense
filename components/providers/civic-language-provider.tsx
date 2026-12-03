'use client'

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { createClient } from '@/lib/supabase/client'

export type CivicLanguage = 'English' | 'Sinhala' | 'Tamil'
type CivicLanguageContextValue = { language: CivicLanguage; setLanguage: (language: CivicLanguage) => void }
const storageKey = 'civiclens.language'
const CivicLanguageContext = createContext<CivicLanguageContextValue | null>(null)

export function CivicLanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<CivicLanguage>('English')
  useEffect(() => {
    document.documentElement.lang = language === 'English' ? 'en' : language === 'Sinhala' ? 'si' : 'ta'
  }, [language])
  useEffect(() => {
    let active = true
    const valid = (value: string | null): value is CivicLanguage => value === 'English' || value === 'Sinhala' || value === 'Tamil'
    try { const saved = window.localStorage.getItem(storageKey); if (valid(saved)) setLanguageState(saved) } catch { /* Optional preference. */ }
    const supabase = createClient()
    if (supabase) void supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      const { data } = await supabase.from('profiles').select('preferred_language').eq('id', user.id).maybeSingle()
      if (active && data && valid(data.preferred_language)) {
        setLanguageState(data.preferred_language)
        try { window.localStorage.setItem(storageKey, data.preferred_language) } catch { /* Keep preference in memory. */ }
      }
    })
    return () => { active = false }
  }, [])

  const setLanguage = useCallback((next: CivicLanguage) => {
    setLanguageState(next)
    try { window.localStorage.setItem(storageKey, next) } catch { /* Keep preference in memory. */ }
    const htmlLanguage = next === 'English' ? 'en' : next === 'Sinhala' ? 'si' : 'ta'
    document.documentElement.lang = htmlLanguage
    const supabase = createClient()
    if (supabase) void supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) void supabase.from('profiles').update({ preferred_language: next }).eq('id', user.id)
    })
  }, [])

  return <CivicLanguageContext.Provider value={{ language, setLanguage }}>{children}</CivicLanguageContext.Provider>
}

export function useCivicLanguage() {
  const context = useContext(CivicLanguageContext)
  if (!context) throw new Error('useCivicLanguage must be used inside CivicLanguageProvider')
  return context
}
