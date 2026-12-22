import { useId } from 'react'
import { useTheme } from '../../hooks/useTheme'

export function ThemeSelector() {
  const { preference, setPreference } = useTheme()
  const selectId = useId()

  return (
    <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
      <label
        htmlFor={selectId}
        style={{
          color: 'var(--color-text-primary)',
          fontSize: 'var(--font-size-sm)',
          fontWeight: 'var(--font-weight-medium)',
        }}
      >
        Tema
      </label>
      <select
        id={selectId}
        value={preference}
        onChange={(event) => {
          const nextPreference = event.currentTarget.value

          if (
            nextPreference === 'system' ||
            nextPreference === 'light' ||
            nextPreference === 'dark'
          ) {
            setPreference(nextPreference)
          }
        }}
        style={{
          padding: 'var(--space-2) var(--space-3)',
          border: 'var(--border-width-thin) solid var(--color-border-interactive)',
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'var(--color-surface)',
          color: 'var(--color-text-primary)',
          cursor: 'pointer',
        }}
      >
        <option value="system">Sistema</option>
        <option value="light">Chiaro</option>
        <option value="dark">Scuro</option>
      </select>
    </div>
  )
}
