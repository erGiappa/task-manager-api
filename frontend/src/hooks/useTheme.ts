import { useContext } from 'react'
import { ThemeContext } from '../contexts/ThemeContext'
import type { ThemeContextValue } from '../contexts/ThemeContext'

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext)

  if (context === undefined) {
    throw new Error('useTheme deve essere usato dentro ThemeProvider.')
  }

  return context
}
