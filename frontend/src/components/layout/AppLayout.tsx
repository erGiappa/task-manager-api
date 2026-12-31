import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { TaskCounts, TaskFilter } from '../../types/taskFilter'
import { Header } from './Header'
import { Sidebar } from './Sidebar'
import './AppLayout.css'

type AppLayoutProps = {
  title: string
  children: ReactNode
  activeFilter: TaskFilter
  taskCounts: TaskCounts
  onFilterChange: (filter: TaskFilter) => void
}

type DrawerState = 'closed' | 'open' | 'closing'

const FOCUSABLE_ELEMENT_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not(:disabled)',
  'input:not(:disabled):not([type="hidden"])',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  'audio[controls]',
  'video[controls]',
  'summary',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
].join(', ')

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const elements = Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_ELEMENT_SELECTOR),
  ).filter((element) => {
    if (
      element.tabIndex < 0 ||
      element.matches(':disabled') ||
      element.getClientRects().length === 0 ||
      element.closest('[hidden], [inert], [aria-hidden="true"]')
    ) {
      return false
    }

    const visibility = window.getComputedStyle(element).visibility
    return visibility !== 'hidden' && visibility !== 'collapse'
  })

  return elements.sort((first, second) => {
    if (first.tabIndex === second.tabIndex) {
      return 0
    }

    if (first.tabIndex === 0) {
      return 1
    }

    if (second.tabIndex === 0) {
      return -1
    }

    return first.tabIndex - second.tabIndex
  })
}

function focusFirstElement(container: HTMLElement) {
  const firstElement = getFocusableElements(container)[0]

  if (firstElement) {
    firstElement.focus()
  } else {
    container.focus()
  }
}

export function AppLayout({
  title,
  children,
  activeFilter,
  taskCounts,
  onFilterChange,
}: AppLayoutProps) {
  const [drawerState, setDrawerState] = useState<DrawerState>('closed')
  const isDrawerOpen = drawerState !== 'closed'
  const isDrawerClosing = drawerState === 'closing'
  const sidebarId = useId()
  const menuButtonRef = useRef<HTMLButtonElement | null>(null)
  const mainRef = useRef<HTMLElement | null>(null)
  const wasDrawerOpen = useRef(false)

  function closeDrawer() {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    setDrawerState((currentState) => {
      if (currentState !== 'open') {
        return currentState
      }

      return prefersReducedMotion ? 'closed' : 'closing'
    })
  }

  function finishDrawerClose() {
    setDrawerState((currentState) =>
      currentState === 'closing' ? 'closed' : currentState,
    )
  }

  useEffect(() => {
    const desktopMediaQuery = window.matchMedia('(min-width: 768px)')
    const closeDrawerOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setDrawerState('closed')
      }
    }

    desktopMediaQuery.addEventListener('change', closeDrawerOnDesktop)

    return () => {
      desktopMediaQuery.removeEventListener('change', closeDrawerOnDesktop)
    }
  }, [])

  useLayoutEffect(() => {
    if (!isDrawerOpen) {
      if (wasDrawerOpen.current) {
        wasDrawerOpen.current = false

        if (window.matchMedia('(max-width: 767px)').matches) {
          menuButtonRef.current?.focus()
        } else {
          mainRef.current?.focus()
        }
      }

      return
    }

    wasDrawerOpen.current = true
    const sidebarElement = document.getElementById(sidebarId)

    if (sidebarElement === null) {
      return
    }

    const sidebar = sidebarElement
    focusFirstElement(sidebar)

    const previousBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeDrawer()
        return
      }

      if (event.key !== 'Tab') {
        return
      }

      const currentFocusableElements = getFocusableElements(sidebar)

      if (currentFocusableElements.length === 0) {
        event.preventDefault()
        sidebar.focus()
        return
      }

      const firstElement = currentFocusableElements[0]
      const lastElement =
        currentFocusableElements[currentFocusableElements.length - 1]

      if (!firstElement || !lastElement) {
        event.preventDefault()
        sidebar.focus()
        return
      }

      if (!sidebar.contains(document.activeElement)) {
        event.preventDefault()
        const target = event.shiftKey ? lastElement : firstElement
        target.focus()
      } else if (
        event.shiftKey &&
        (document.activeElement === sidebar ||
          document.activeElement === firstElement)
      ) {
        event.preventDefault()
        lastElement.focus()
      } else if (
        !event.shiftKey &&
        document.activeElement === lastElement
      ) {
        event.preventDefault()
        firstElement.focus()
      }
    }

    function handleFocusIn(event: FocusEvent) {
      if (
        event.target instanceof Node &&
        sidebar.contains(event.target)
      ) {
        return
      }

      focusFirstElement(sidebar)
    }

    document.addEventListener('keydown', handleKeyDown, true)
    document.addEventListener('focusin', handleFocusIn, true)

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true)
      document.removeEventListener('focusin', handleFocusIn, true)
      document.body.style.overflow = previousBodyOverflow
    }
  }, [isDrawerOpen, sidebarId])

  return (
    <div className="app-layout">
      <Sidebar
        id={sidebarId}
        isOpen={isDrawerOpen}
        isClosing={isDrawerClosing}
        onClose={closeDrawer}
        onCloseTransitionComplete={finishDrawerClose}
        activeFilter={activeFilter}
        taskCounts={taskCounts}
        onFilterChange={onFilterChange}
      />
      {isDrawerOpen && (
        <div
          className="app-layout__overlay"
          aria-hidden="true"
          onClick={closeDrawer}
        />
      )}
      <main
        ref={mainRef}
        className="app-layout__main"
        inert={isDrawerOpen}
        tabIndex={-1}
      >
        <Header
          title={title}
          onMenuClick={() => setDrawerState('open')}
          menuButtonRef={menuButtonRef}
          isMenuOpen={isDrawerOpen}
          sidebarId={sidebarId}
        />
        {children}
      </main>
    </div>
  )
}
