import { useEffect, useId, useRef, useState } from 'react'
import { useTheme } from '../../hooks/useTheme'
import type { ThemePreference } from '../../lib/theme/theme'
import './ThemeSelector.css'

const THEME_LABELS: Record<ThemePreference, string> = {
  light: 'Chiaro',
  dark: 'Scuro',
  system: 'Sistema',
}

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: THEME_LABELS.light },
  { value: 'dark', label: THEME_LABELS.dark },
  { value: 'system', label: THEME_LABELS.system },
]

export function ThemeSelector() {
  const { preference, resolvedTheme, setPreference } = useTheme()
  const panelId = useId()
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const selectedOptionRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (!isOpen) {
      return
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        setIsOpen(false)
        triggerRef.current?.focus()
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setIsOpen(false)
      }
    }

    function handleFocusIn(event: FocusEvent) {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setIsOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('focusin', handleFocusIn)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('focusin', handleFocusIn)
    }
  }, [isOpen])

  useEffect(() => {
    if (isOpen) {
      selectedOptionRef.current?.focus()
    }
  }, [isOpen])

  function handlePreferenceChange(nextPreference: ThemePreference) {
    setPreference(nextPreference)
  }

  const preferenceLabel = THEME_LABELS[preference]

  return (
    <div ref={containerRef} className="theme-selector">
      <button
        ref={triggerRef}
        className="theme-selector__trigger"
        type="button"
        aria-label={`Preferenza tema: ${preferenceLabel}`}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((currentIsOpen) => !currentIsOpen)}
      >
        <svg
          className="theme-selector__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          {resolvedTheme === 'light' ? (
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
            </>
          ) : (
            <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />
          )}
        </svg>
      </button>
      <div
        id={panelId}
        className="theme-selector__panel"
        hidden={!isOpen}
      >
        <fieldset className="theme-selector__options">
          <legend className="theme-selector__legend">Preferenza tema</legend>
          {THEME_OPTIONS.map((option) => {
            const optionId = `${panelId}-${option.value}`

            return (
              <label
                key={option.value}
                className={`theme-selector__option${
                  preference === option.value
                    ? ' theme-selector__option--selected'
                    : ''
                }`}
                htmlFor={optionId}
              >
                <input
                  ref={
                    preference === option.value
                      ? selectedOptionRef
                      : null
                  }
                  id={optionId}
                  type="radio"
                  name={panelId}
                  value={option.value}
                  checked={preference === option.value}
                  onChange={() => handlePreferenceChange(option.value)}
                />
                <span>{option.label}</span>
              </label>
            )
          })}
        </fieldset>
      </div>
    </div>
  )
}
