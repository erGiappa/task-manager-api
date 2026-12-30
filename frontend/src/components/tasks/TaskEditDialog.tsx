import { useEffect, useId, useRef, type SyntheticEvent } from 'react'
import type { Task, TaskRequest } from '../../types/task'
import { TaskEditForm } from './TaskEditForm'
import './TaskEditDialog.css'

type TaskEditDialogProps = {
  task: Task
  isUpdating: boolean
  errorMessage: string | null
  onUpdate: (task: TaskRequest) => Promise<boolean>
  onClose: () => void
}

export function TaskEditDialog({
  task,
  isUpdating,
  errorMessage,
  onUpdate,
  onClose,
}: TaskEditDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const isSubmittingRef = useRef(false)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog === null) {
      return
    }

    const previouslyFocusedElement =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null

    if (!dialog.open) {
      dialog.showModal()
    }

    return () => {
      if (dialog.open) {
        dialog.close()
      }

      if (previouslyFocusedElement?.isConnected) {
        previouslyFocusedElement.focus()
      }
    }
  }, [])

  function closeDialog() {
    const dialog = dialogRef.current
    if (dialog?.open) {
      dialog.close()
    } else {
      onClose()
    }
  }

  function handleRequestClose() {
    if (isUpdating || isSubmittingRef.current) {
      return
    }

    closeDialog()
  }

  function handleCancel(event: SyntheticEvent<HTMLDialogElement, Event>) {
    if (isUpdating || isSubmittingRef.current) {
      event.preventDefault()
    }
  }

  function handleClose(event: SyntheticEvent<HTMLDialogElement, Event>) {
    if (!event.currentTarget.open) {
      onClose()
    }
  }

  function handleBackdropClick(
    event: SyntheticEvent<HTMLDialogElement, MouseEvent>,
  ) {
    if (event.target !== event.currentTarget) {
      return
    }

    const dialogBounds = event.currentTarget.getBoundingClientRect()
    const { clientX, clientY } = event.nativeEvent
    const clickIsInsideDialog =
      clientX >= dialogBounds.left &&
      clientX <= dialogBounds.right &&
      clientY >= dialogBounds.top &&
      clientY <= dialogBounds.bottom

    if (
      !clickIsInsideDialog &&
      !isUpdating &&
      !isSubmittingRef.current
    ) {
      closeDialog()
    }
  }

  async function handleUpdate(taskRequest: TaskRequest): Promise<boolean> {
    if (isUpdating || isSubmittingRef.current) {
      return false
    }

    isSubmittingRef.current = true
    try {
      const wasUpdated = await onUpdate(taskRequest)
      if (wasUpdated) {
        closeDialog()
      }
      return wasUpdated
    } finally {
      isSubmittingRef.current = false
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="task-edit-dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      onCancel={handleCancel}
      onClose={handleClose}
      onClick={handleBackdropClick}
    >
      <div className="task-edit-dialog__header">
        <h2 id={titleId} className="task-edit-dialog__title">
          Modifica task
        </h2>
        <button
          className="task-edit-dialog__close"
          type="button"
          aria-label="Chiudi modifica task"
          disabled={isUpdating}
          onClick={handleRequestClose}
        >
          <span aria-hidden="true">&times;</span>
        </button>
      </div>
      <TaskEditForm
        task={task}
        isUpdating={isUpdating}
        errorMessage={errorMessage}
        onUpdate={handleUpdate}
        onCancel={handleRequestClose}
      />
    </dialog>
  )
}
