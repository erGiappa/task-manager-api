import type { TransitionEvent } from 'react'
import type { TaskCounts, TaskFilter } from '../../types/taskFilter'
import './Sidebar.css'

interface SidebarProps {
  id: string
  isOpen: boolean
  isClosing: boolean
  onClose: () => void
  onCloseTransitionComplete: () => void
  activeFilter: TaskFilter
  taskCounts: TaskCounts
  onFilterChange: (filter: TaskFilter) => void
}

export function Sidebar({
  id,
  isOpen,
  isClosing,
  onClose,
  onCloseTransitionComplete,
  activeFilter,
  taskCounts,
  onFilterChange,
}: SidebarProps) {
  const titleId = `${id}-title`
  const navigationItems: {
    filter: TaskFilter
    label: string
    count: number
  }[] = [
    { filter: 'all', label: 'Tutte le attività', count: taskCounts.all },
    {
      filter: 'pending',
      label: 'Da completare',
      count: taskCounts.pending,
    },
    {
      filter: 'completed',
      label: 'Completate',
      count: taskCounts.completed,
    },
  ]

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
      <div
        className="app-sidebar__navigation"
        role="group"
        aria-label="Filtra attività"
      >
        <ul className="app-sidebar__navigation-list">
          {navigationItems.map(({ filter, label, count }) => (
            <li key={filter}>
              <button
                className="app-sidebar__navigation-button"
                type="button"
                aria-pressed={activeFilter === filter}
                onClick={() => {
                  onFilterChange(filter)
                  if (isOpen) {
                    onClose()
                  }
                }}
              >
                <svg
                  className="app-sidebar__navigation-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  {filter === 'all' && (
                    <>
                      <path d="M9 6h11M9 12h11M9 18h11" />
                      <path d="m3 6 1 1 2-2m-3 7 1 1 2-2m-3 7 1 1 2-2" />
                    </>
                  )}
                  {filter === 'pending' && (
                    <>
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" />
                    </>
                  )}
                  {filter === 'completed' && (
                    <>
                      <circle cx="12" cy="12" r="9" />
                      <path d="m8 12 2.5 2.5L16 9" />
                    </>
                  )}
                </svg>
                <span className="app-sidebar__navigation-label">{label}</span>
                <span className="app-sidebar__navigation-count">{count}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}
