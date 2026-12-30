import { useEffect, useRef, useState } from 'react'
import { AppLayout } from './components/layout/AppLayout'
import { TaskForm } from './components/tasks/TaskForm'
import { TaskList } from './components/tasks/TaskList'
import { createTask, getTasks } from './services/api/taskService'
import type { Task, TaskRequest } from './types/task'
import { ThemeSelector } from './components/theme/ThemeSelector'

function getTaskErrorMessage(
  error: unknown,
  operation: 'load' | 'create',
): string {
  if (!(error instanceof Error)) {
    return 'Si è verificato un problema inatteso. Riprova più tardi.'
  }

  return operation === 'load'
    ? 'Non è stato possibile caricare le task. Riprova più tardi.'
    : 'Non è stato possibile creare la task. Riprova più tardi.'
}

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [createError, setCreateError] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const tasksRequestRef = useRef<Promise<Task[]> | null>(null)
  const isCreatingRef = useRef(false)

  useEffect(() => {
    let isActive = true
    const tasksRequest = tasksRequestRef.current ?? getTasks()
    tasksRequestRef.current = tasksRequest

    async function loadTasks() {
      try {
        const loadedTasks = await tasksRequest
        if (isActive) {
          setTasks((currentTasks) => {
            const loadedTaskIds = new Set(
              loadedTasks.map((task) => task.id),
            )
            const tasksCreatedDuringLoad = currentTasks.filter(
              (task) => !loadedTaskIds.has(task.id),
            )

            return [...loadedTasks, ...tasksCreatedDuringLoad]
          })
        }
      } catch (error: unknown) {
        if (isActive) {
          setLoadError(getTaskErrorMessage(error, 'load'))
        }
      } finally {
        if (isActive) {
          setIsLoading(false)
        }
      }
    }

    void loadTasks()

    return () => {
      isActive = false
    }
  }, [])

  async function handleCreateTask(taskRequest: TaskRequest): Promise<boolean> {
    if (isCreatingRef.current) {
      return false
    }

    isCreatingRef.current = true
    setIsCreating(true)
    setCreateError(null)

    try {
      const createdTask = await createTask(taskRequest)
      setTasks((currentTasks) =>
        currentTasks.some((task) => task.id === createdTask.id)
          ? currentTasks
          : [...currentTasks, createdTask],
      )
      return true
    } catch (error: unknown) {
      setCreateError(getTaskErrorMessage(error, 'create'))
      return false
    } finally {
      isCreatingRef.current = false
      setIsCreating(false)
    }
  }

  return (
    <AppLayout title="Dashboard">
      <p>Frontend React inizializzato.</p>
      <TaskForm
        isCreating={isCreating}
        errorMessage={createError}
        onCreate={handleCreateTask}
      />
      <TaskList
        tasks={tasks}
        isLoading={isLoading}
        errorMessage={loadError}
      />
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
