import { useEffect, useState, type ReactNode } from 'react'
import {
  getStoredThemePreference,
  saveThemePreference,
} from '../lib/theme/themeStorage'
import { getSystemTheme } from '../lib/theme/systemTheme'
import { subscribeToSystemThemeChanges } from '../lib/theme/systemThemeListener'
import { resolveTheme } from '../lib/theme/theme'
import type { ResolvedTheme, ThemePreference } from '../lib/theme/theme'
import { ThemeContext } from './ThemeContext'

type ThemeProviderProps = {
  children: ReactNode
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [preference, setPreferenceState] = useState<ThemePreference>(() =>
    getStoredThemePreference(),
  )
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() =>
    getSystemTheme(),
  )
  const resolvedTheme = resolveTheme(preference, systemTheme)

  function setPreference(nextPreference: ThemePreference): void {
    saveThemePreference(nextPreference)
    setPreferenceState(nextPreference)
  }

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedTheme)
  }, [resolvedTheme])

  useEffect(() => {
    if (preference !== 'system') {
      return
    }

    setSystemTheme(getSystemTheme())

    return subscribeToSystemThemeChanges((theme) => {
      setSystemTheme(theme)
    })
  }, [preference])

  return (
    <ThemeContext.Provider
      value={{ preference, resolvedTheme, setPreference }}
    >
      {children}
    </ThemeContext.Provider>
  )
}
