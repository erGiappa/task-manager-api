import { useId, useRef, useState, type FormEvent } from 'react'
import type { Task, TaskRequest } from '../../types/task'
import './TaskEditForm.css'

type TaskEditFormProps = {
  task: Task
  isUpdating: boolean
  errorMessage: string | null
  onUpdate: (task: TaskRequest) => Promise<boolean>
  onCancel: () => void
}

export function TaskEditForm({
  task,
  isUpdating,
  errorMessage,
  onUpdate,
  onCancel,
}: TaskEditFormProps) {
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description ?? '')
  const [completed, setCompleted] = useState(task.completed)
  const [validationError, setValidationError] = useState<string | null>(null)
  const isSubmittingRef = useRef(false)
  const titleId = useId()
  const descriptionId = useId()
  const completedId = useId()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isUpdating || isSubmittingRef.current) {
      return
    }

    const normalizedTitle = title.trim()
    if (normalizedTitle.length === 0) {
      setValidationError('Inserisci un titolo per la task.')
      return
    }

    setValidationError(null)
    isSubmittingRef.current = true
    try {
      const normalizedDescription = description.trim()
      const taskRequest: TaskRequest = {
        title: normalizedTitle,
        description:
          normalizedDescription.length > 0 ? normalizedDescription : null,
        completed,
      }

      await onUpdate(taskRequest)
    } finally {
      isSubmittingRef.current = false
    }
  }

  return (
    <form className="task-edit-form" onSubmit={handleSubmit}>
      <div className="task-edit-form__field">
        <label className="task-edit-form__label" htmlFor={titleId}>
          Titolo
        </label>
        <input
          id={titleId}
          className="task-edit-form__control"
          type="text"
          value={title}
          onChange={(event) => {
            const nextTitle = event.currentTarget.value
            setTitle(nextTitle)

            if (nextTitle.trim().length > 0) {
              setValidationError(null)
            }
          }}
          required
          aria-invalid={validationError !== null}
          aria-describedby={
            validationError !== null ? `${titleId}-error` : undefined
          }
          disabled={isUpdating}
        />
        {validationError !== null && (
          <p
            id={`${titleId}-error`}
            className="task-edit-form__error"
            role="alert"
          >
            {validationError}
          </p>
        )}
      </div>

      <div className="task-edit-form__field">
        <label className="task-edit-form__label" htmlFor={descriptionId}>
          Descrizione <span>(facoltativa)</span>
        </label>
        <textarea
          id={descriptionId}
          className="task-edit-form__control task-edit-form__control--textarea"
          value={description}
          onChange={(event) => setDescription(event.currentTarget.value)}
          disabled={isUpdating}
        />
      </div>

      <div className="task-edit-form__checkbox-field">
        <input
          id={completedId}
          className="task-edit-form__checkbox"
          type="checkbox"
          checked={completed}
          onChange={(event) => setCompleted(event.currentTarget.checked)}
          disabled={isUpdating}
        />
        <label className="task-edit-form__label" htmlFor={completedId}>
          Completata
        </label>
      </div>

      {errorMessage !== null && (
        <p className="task-edit-form__error" role="alert">
          {errorMessage}
        </p>
      )}

      <div className="task-edit-form__actions">
        <button
          className="task-edit-form__button"
          type="button"
          onClick={onCancel}
          disabled={isUpdating}
        >
          Annulla
        </button>
        <button
          className="task-edit-form__button task-edit-form__button--submit"
          type="submit"
          disabled={isUpdating}
        >
          {isUpdating ? 'Salvataggio in corso...' : 'Salva modifiche'}
        </button>
      </div>
    </form>
  )
}
