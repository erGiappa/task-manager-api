import { AppLayout } from './components/layout/AppLayout'
import { TaskList } from './components/tasks/TaskList'
import { ThemeSelector } from './components/theme/ThemeSelector'

function App() {
  return (
    <AppLayout title="Dashboard">
      <p>Frontend React inizializzato.</p>
      <TaskList />
      <section
        aria-labelledby="theme-preferences-heading"
        style={{ display: 'grid', gap: 'var(--space-3)' }}
      >
        <h2 id="theme-preferences-heading">Preferenze del tema</h2>
        <ThemeSelector />
      </section>
    </AppLayout>
  )
}

export default App
