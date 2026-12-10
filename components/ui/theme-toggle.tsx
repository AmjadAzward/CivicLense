'use client'

import { Moon, Sun } from 'lucide-react'
import { useCivicLanguage } from '@/components/providers/civic-language-provider'
import { useCivicTheme } from '@/components/providers/civic-theme-provider'
import { translate } from '@/lib/translations'

type ThemeToggleProps = {
  className?: string
  showLabel?: boolean
}

export function ThemeToggle({ className = 'theme-toggle-button', showLabel = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useCivicTheme()
  const { language } = useCivicLanguage()
  const isDark = theme === 'dark'
  const label = translate(isDark ? 'Switch to light mode' : 'Switch to dark mode', language)

  return (
    <button
      type="button"
      className={className}
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
    >
      <Sun size={16} className="theme-icon-dark" aria-hidden="true" />
      <Moon size={16} className="theme-icon-light" aria-hidden="true" />
      {showLabel ? (
        <span className="theme-toggle-label">
          <span className="theme-label-light">{translate('Dark', language)}</span>
          <span className="theme-label-dark">{translate('Light', language)}</span>
        </span>
      ) : null}
    </button>
  )
}
