import { useId } from 'react'
import type { Task } from '../../types/task'
import './TaskList.css'

type TaskListProps = {
  tasks: Task[]
  isLoading: boolean
  errorMessage: string | null
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

export function TaskList({
  tasks,
  isLoading,
  errorMessage,
  onEdit,
  onDelete,
}: TaskListProps) {
  const headingId = useId()

  return (
    <section
      className="task-list"
      aria-labelledby={headingId}
      aria-busy={isLoading}
      tabIndex={-1}
    >
      <h2 id={headingId} className="task-list__heading">
        Le tue task
      </h2>

      {isLoading && (
        <p className="task-list__state" role="status" aria-live="polite">
          Caricamento delle task...
        </p>
      )}
      {errorMessage !== null && (
        <p className="task-list__state task-list__state--error" role="alert">
          {errorMessage}
        </p>
      )}
      {!isLoading && errorMessage === null && tasks.length === 0 && (
        <p className="task-list__state" role="status">
          Non ci sono task da visualizzare.
        </p>
      )}
      {tasks.length > 0 && (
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
                <button
                  className="task-card__edit"
                  type="button"
                  aria-label={`Modifica task: ${task.title}`}
                  onClick={() => onEdit(task)}
                >
                  Modifica
                </button>
                <button
                  className="task-card__edit"
                  type="button"
                  aria-label={`Elimina task: ${task.title}`}
                  onClick={() => onDelete(task)}
                >
                  Elimina
                </button>
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
