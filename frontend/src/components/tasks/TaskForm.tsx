import { useId, useState, type FormEvent } from 'react'
import type { TaskRequest } from '../../types/task'
import './TaskForm.css'

type TaskFormProps = {
  isCreating: boolean
  errorMessage: string | null
  onCreate: (task: TaskRequest) => Promise<boolean>
}

export function TaskForm({
  isCreating,
  errorMessage,
  onCreate,
}: TaskFormProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const titleId = useId()
  const descriptionId = useId()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const normalizedTitle = title.trim()
    if (normalizedTitle.length === 0) {
      setValidationError('Inserisci un titolo per la task.')
      return
    }

    setValidationError(null)
    const normalizedDescription = description.trim()
    const taskRequest: TaskRequest = {
      title: normalizedTitle,
      description:
        normalizedDescription.length > 0 ? normalizedDescription : null,
      completed: false,
    }

    const wasCreated = await onCreate(taskRequest)
    if (wasCreated) {
      setTitle('')
      setDescription('')
    }
  }

  return (
    <section className="task-form-section" aria-labelledby={`${titleId}-heading`}>
      <h2 id={`${titleId}-heading`} className="task-form-section__heading">
        Crea una task
      </h2>
      <form className="task-form" onSubmit={handleSubmit}>
        <div className="task-form__field">
          <label className="task-form__label" htmlFor={titleId}>
            Titolo
          </label>
          <input
            id={titleId}
            className="task-form__control"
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
            disabled={isCreating}
          />
          {validationError !== null && (
            <p
              id={`${titleId}-error`}
              className="task-form__error"
              role="alert"
            >
              {validationError}
            </p>
          )}
        </div>

        <div className="task-form__field">
          <label className="task-form__label" htmlFor={descriptionId}>
            Descrizione <span>(facoltativa)</span>
          </label>
          <textarea
            id={descriptionId}
            className="task-form__control task-form__control--textarea"
            value={description}
            onChange={(event) => setDescription(event.currentTarget.value)}
            disabled={isCreating}
          />
        </div>

        {errorMessage !== null && (
          <p className="task-form__error" role="alert">
            {errorMessage}
          </p>
        )}

        <button
          className="task-form__submit"
          type="submit"
          disabled={isCreating}
        >
          {isCreating ? 'Creazione in corso...' : 'Crea task'}
        </button>
      </form>
    </section>
  )
}
