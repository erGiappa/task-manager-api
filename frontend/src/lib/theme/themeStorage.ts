import type { ThemePreference } from './theme'

const THEME_STORAGE_KEY = 'task-manager-theme-preference'

export function getStoredThemePreference(): ThemePreference {
  const storedPreference = window.localStorage.getItem(THEME_STORAGE_KEY)

  if (
    storedPreference === 'light' ||
    storedPreference === 'dark' ||
    storedPreference === 'system'
  ) {
    return storedPreference
  }

  return 'system'
}

export function saveThemePreference(preference: ThemePreference): void {
  window.localStorage.setItem(THEME_STORAGE_KEY, preference)
}
