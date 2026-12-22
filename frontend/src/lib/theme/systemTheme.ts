import type { ResolvedTheme } from './theme'

export function getSystemTheme(): ResolvedTheme {
  const prefersDark = window.matchMedia(
    '(prefers-color-scheme: dark)',
  ).matches

  return prefersDark ? 'dark' : 'light'
}
