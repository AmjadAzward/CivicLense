'use client'

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

export type CivicTheme = 'light' | 'dark'

type CivicThemeContextValue = {
  theme: CivicTheme
  setTheme: (theme: CivicTheme) => void
  toggleTheme: () => void
}

const storageKey = 'civiclens.theme'
const CivicThemeContext = createContext<CivicThemeContextValue | null>(null)

function applyTheme(theme: CivicTheme) {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
}

export function CivicThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<CivicTheme>('light')

  useEffect(() => {
    let initial: CivicTheme = 'light'
    try {
      const saved = window.localStorage.getItem(storageKey)
      if (saved === 'dark' || saved === 'light') {
        initial = saved
      } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        initial = 'dark'
      }
    } catch {
      if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
        initial = 'dark'
      }
    }
    setThemeState(initial)
    applyTheme(initial)
  }, [])

  const setTheme = useCallback((next: CivicTheme) => {
    setThemeState(next)
    applyTheme(next)
    try {
      window.localStorage.setItem(storageKey, next)
    } catch {
      /* Keep preference in memory when storage is blocked. */
    }
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }, [setTheme, theme])

  return (
    <CivicThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </CivicThemeContext.Provider>
  )
}

export function useCivicTheme() {
  const context = useContext(CivicThemeContext)
  if (!context) throw new Error('useCivicTheme must be used inside CivicThemeProvider')
  return context
}
