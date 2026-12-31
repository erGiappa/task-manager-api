import type { RefObject } from 'react'
import { ThemeSelector } from '../theme/ThemeSelector'
import './Header.css'

interface HeaderProps {
  title: string
  onMenuClick: () => void
  menuButtonRef: RefObject<HTMLButtonElement | null>
  isMenuOpen: boolean
  sidebarId: string
}

export function Header({
  title,
  onMenuClick,
  menuButtonRef,
  isMenuOpen,
  sidebarId,
}: HeaderProps) {
  return (
    <header className="app-header">
      <button
        ref={menuButtonRef}
        className="app-header__menu-button"
        type="button"
        aria-label="Apri menu di navigazione"
        aria-expanded={isMenuOpen}
        aria-controls={sidebarId}
        onClick={onMenuClick}
      >
        <span className="app-header__menu-icon" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </button>
      <h1 className="app-header__title">{title}</h1>
      <ThemeSelector />
    </header>
  )
}
