import { useEffect, useId, useState } from 'react'
import { getTasks } from '../../services/api/taskService'
import type { Task } from '../../types/task'
import './TaskList.css'

export function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const headingId = useId()

  useEffect(() => {
    let isActive = true

    async function loadTasks() {
      try {
        const loadedTasks = await getTasks()
        if (isActive) {
          setTasks(loadedTasks)
        }
      } catch (error: unknown) {
        if (isActive) {
          setErrorMessage(
            error instanceof Error
              ? 'Non è stato possibile caricare le task. Riprova più tardi.'
              : 'Si è verificato un problema inatteso. Riprova più tardi.',
          )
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

  return (
    <section
      className="task-list"
      aria-labelledby={headingId}
      aria-busy={isLoading}
    >
      <h2 id={headingId} className="task-list__heading">
        Le tue task
      </h2>

      {isLoading ? (
        <p className="task-list__state" role="status" aria-live="polite">
          Caricamento delle task...
        </p>
      ) : errorMessage !== null ? (
        <p className="task-list__state task-list__state--error" role="alert">
          {errorMessage}
        </p>
      ) : tasks.length === 0 ? (
        <p className="task-list__state" role="status">
          Non ci sono task da visualizzare.
        </p>
      ) : (
        <ul className="task-list__items">
          {tasks.map((task) => (
            <li key={task.id} className="task-list__item">
              <article className="task-card">
                <h3 className="task-card__title">{task.title}</h3>
                {task.description?.trim() && (
                  <p className="task-card__description">{task.description}</p>
                )}
                <span
                  className={`task-card__status ${
                    task.completed
                      ? 'task-card__status--completed'
                      : 'task-card__status--pending'
                  }`}
                >
                  {task.completed ? 'Completata' : 'Da completare'}
                </span>
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
