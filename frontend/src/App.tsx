import { useEffect, useRef, useState } from 'react'
import { AppLayout } from './components/layout/AppLayout'
import { TaskForm } from './components/tasks/TaskForm'
import { TaskEditDialog } from './components/tasks/TaskEditDialog'
import { TaskDeleteDialog } from './components/tasks/TaskDeleteDialog'
import { TaskList } from './components/tasks/TaskList'
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
} from './services/api/taskService'
import type { Task, TaskRequest } from './types/task'
import type { TaskCounts, TaskFilter } from './types/taskFilter'
import { ThemeSelector } from './components/theme/ThemeSelector'

function getTaskErrorMessage(
  error: unknown,
  operation: 'load' | 'create' | 'update' | 'delete',
): string {
  if (!(error instanceof Error)) {
    return 'Si è verificato un problema inatteso. Riprova più tardi.'
  }

  switch (operation) {
    case 'load':
      return 'Non è stato possibile caricare le task. Riprova più tardi.'
    case 'create':
      return 'Non è stato possibile creare la task. Riprova più tardi.'
    case 'update':
      return 'Non è stato possibile aggiornare la task. Riprova più tardi.'
    case 'delete':
      return 'Non è stato possibile eliminare la task. Riprova più tardi.'
  }
}

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [activeFilter, setActiveFilter] = useState<TaskFilter>('all')
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [createError, setCreateError] = useState<string | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)
  const [updateError, setUpdateError] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const tasksRequestRef = useRef<Promise<Task[]> | null>(null)
  const isCreatingRef = useRef(false)
  const isUpdatingRef = useRef(false)
  const isDeletingRef = useRef(false)
  const taskCounts: TaskCounts = {
    all: tasks.length,
    pending: tasks.filter((task) => task.completed === false).length,
    completed: tasks.filter((task) => task.completed === true).length,
  }
  const visibleTasks =
    activeFilter === 'all'
      ? tasks
      : tasks.filter((task) =>
          activeFilter === 'pending'
            ? task.completed === false
            : task.completed === true,
        )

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

  async function handleUpdateTask(
    taskRequest: TaskRequest,
  ): Promise<boolean> {
    if (isUpdatingRef.current || selectedTask === null) {
      return false
    }

    isUpdatingRef.current = true
    setIsUpdating(true)
    setUpdateError(null)

    try {
      const updatedTask = await updateTask(selectedTask.id, taskRequest)
      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === selectedTask.id ? updatedTask : task,
        ),
      )
      return true
    } catch (error: unknown) {
      setUpdateError(getTaskErrorMessage(error, 'update'))
      return false
    } finally {
      isUpdatingRef.current = false
      setIsUpdating(false)
    }
  }

  function handleRequestDelete(task: Task) {
    setDeleteError(null)
    setTaskToDelete(task)
  }

  async function handleDeleteTask(): Promise<boolean> {
    if (isDeletingRef.current || taskToDelete === null) {
      return false
    }

    isDeletingRef.current = true

    try {
      setIsDeleting(true)
      setDeleteError(null)
      await deleteTask(taskToDelete.id)
      setTasks((currentTasks) =>
        currentTasks.filter((task) => task.id !== taskToDelete.id),
      )
      return true
    } catch (error: unknown) {
      setDeleteError(getTaskErrorMessage(error, 'delete'))
      return false
    } finally {
      isDeletingRef.current = false
      setIsDeleting(false)
    }
  }

  return (
    <AppLayout
      title="Dashboard"
      activeFilter={activeFilter}
      taskCounts={taskCounts}
      onFilterChange={setActiveFilter}
    >
      <p>Frontend React inizializzato.</p>
      <TaskForm
        isCreating={isCreating}
        errorMessage={createError}
        onCreate={handleCreateTask}
      />
      <TaskList
        tasks={visibleTasks}
        isLoading={isLoading}
        errorMessage={loadError}
        onEdit={(task) => {
          setUpdateError(null)
          setSelectedTask(task)
        }}
        onDelete={handleRequestDelete}
      />
      {selectedTask !== null && (
        <TaskEditDialog
          key={selectedTask.id}
          task={selectedTask}
          isUpdating={isUpdating}
          errorMessage={updateError}
          onUpdate={handleUpdateTask}
          onClose={() => setSelectedTask(null)}
        />
      )}
      {taskToDelete !== null && (
        <TaskDeleteDialog
          key={taskToDelete.id}
          task={taskToDelete}
          isDeleting={isDeleting}
          errorMessage={deleteError}
          onConfirm={handleDeleteTask}
          onClose={() => setTaskToDelete(null)}
        />
      )}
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
