import type { TransitionEvent } from 'react'
import './Sidebar.css'

interface SidebarProps {
  id: string
  isOpen: boolean
  isClosing: boolean
  onClose: () => void
  onCloseTransitionComplete: () => void
}

export function Sidebar({
  id,
  isOpen,
  isClosing,
  onClose,
  onCloseTransitionComplete,
}: SidebarProps) {
  const titleId = `${id}-title`

  function handleTransitionFinish(event: TransitionEvent<HTMLElement>) {
    if (
      event.target === event.currentTarget &&
      event.propertyName === 'transform'
    ) {
      onCloseTransitionComplete()
    }
  }

  return (
    <aside
      id={id}
      className={`app-sidebar${isOpen && !isClosing ? ' app-sidebar--open' : ''}`}
      role={isOpen ? 'dialog' : undefined}
      aria-modal={isOpen ? true : undefined}
      aria-labelledby={titleId}
      tabIndex={isOpen ? -1 : undefined}
      onTransitionEnd={handleTransitionFinish}
    >
      <div className="app-sidebar__heading">
        <div className="app-sidebar__brand">
          <svg
            className="app-sidebar__brand-symbol"
            viewBox="0 0 32 32"
            aria-hidden="true"
            focusable="false"
          >
            <rect
              className="app-sidebar__brand-symbol-background"
              x="1"
              y="1"
              width="30"
              height="30"
              rx="8"
            />
            <path
              className="app-sidebar__brand-symbol-mark"
              d="m6 9 2 2 3-3m3 2h11m-19 6 2 2 3-3m3 2h11m-19 6 2 2 3-3m3 2h11"
            />
          </svg>
          <div className="app-sidebar__brand-copy">
            <h2 id={titleId} className="app-sidebar__identity">
              Task Manager
            </h2>
            <p className="app-sidebar__tagline">
              Organizza le tue attività
            </p>
          </div>
        </div>
        <button
          className="app-sidebar__close"
          type="button"
          aria-label="Chiudi menu di navigazione"
          onClick={onClose}
        >
          <span aria-hidden="true">&times;</span>
        </button>
      </div>
      <nav aria-label="Navigazione principale">
        <p className="app-sidebar__placeholder">
          La navigazione delle attività sarà aggiunta quando la pagina sarà
          disponibile.
        </p>
      </nav>
    </aside>
  )
}
