import type { ResolvedTheme } from './theme'

export function subscribeToSystemThemeChanges(
  callback: (theme: ResolvedTheme) => void,
): () => void {
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
  const handleChange = (event: MediaQueryListEvent): void => {
    callback(event.matches ? 'dark' : 'light')
  }

  mediaQuery.addEventListener('change', handleChange)

  return () => {
    mediaQuery.removeEventListener('change', handleChange)
  }
}
