import { useEffect, useId, useRef, useState, type SyntheticEvent } from 'react'
import type { Task } from '../../types/task'
import './TaskDeleteDialog.css'

interface TaskDeleteDialogProps {
  task: Task
  isDeleting: boolean
  errorMessage: string | null
  onConfirm: () => Promise<boolean>
  onClose: () => void
}

export function TaskDeleteDialog({
  task,
  isDeleting,
  errorMessage,
  onConfirm,
  onClose,
}: TaskDeleteDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const cancelButtonRef = useRef<HTMLButtonElement>(null)
  const isConfirmingRef = useRef(false)
  const [isConfirming, setIsConfirming] = useState(false)
  const [unexpectedError, setUnexpectedError] = useState<string | null>(null)
  const titleId = useId()
  const descriptionId = useId()
  const errorId = useId()
  const isBusy = isDeleting || isConfirming
  const visibleError = errorMessage ?? unexpectedError

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog === null) {
      return
    }

    const previouslyFocusedElement =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    const focusFallbackElement =
      previouslyFocusedElement?.closest<HTMLElement>(
        'section[aria-labelledby]',
      ) ?? null

    if (!dialog.open) {
      dialog.showModal()
    }
    cancelButtonRef.current?.focus()

    return () => {
      if (dialog.open) {
        dialog.close()
      }

      if (previouslyFocusedElement?.isConnected) {
        previouslyFocusedElement.focus()
      } else if (focusFallbackElement?.isConnected) {
        focusFallbackElement.focus()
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
    if (isDeleting || isConfirmingRef.current) {
      return
    }

    closeDialog()
  }

  function handleCancel(event: SyntheticEvent<HTMLDialogElement, Event>) {
    if (isDeleting || isConfirmingRef.current) {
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
      !isDeleting &&
      !isConfirmingRef.current
    ) {
      closeDialog()
    }
  }

  async function handleConfirm(): Promise<boolean> {
    if (isDeleting || isConfirmingRef.current) {
      return false
    }

    isConfirmingRef.current = true
    try {
      setIsConfirming(true)
      setUnexpectedError(null)
      const wasDeleted = await onConfirm()
      if (wasDeleted) {
        closeDialog()
      }
      return wasDeleted
    } catch {
      setUnexpectedError(
        "Si e' verificato un problema inatteso durante l'eliminazione. Riprova.",
      )
      return false
    } finally {
      isConfirmingRef.current = false
      setIsConfirming(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="task-delete-dialog"
      aria-labelledby={titleId}
      aria-describedby={
        visibleError === null
          ? descriptionId
          : `${descriptionId} ${errorId}`
      }
      aria-busy={isBusy}
      tabIndex={-1}
      onCancel={handleCancel}
      onClose={handleClose}
      onClick={handleBackdropClick}
    >
      <div className="task-delete-dialog__header">
        <h2 id={titleId} className="task-delete-dialog__title">
          Conferma eliminazione
        </h2>
        <button
          className="task-delete-dialog__close"
          type="button"
          aria-label="Chiudi conferma eliminazione"
          disabled={isBusy}
          onClick={handleRequestClose}
        >
          <span aria-hidden="true">&times;</span>
        </button>
      </div>
      <p id={descriptionId} className="task-delete-dialog__description">
        Vuoi eliminare la task "{task.title}"? L'operazione non può essere annullata.
      </p>
      {isBusy && (
        <p
          className="task-delete-dialog__status"
          role="status"
          aria-live="polite"
        >
          Eliminazione in corso...
        </p>
      )}
      {visibleError !== null && (
        <p id={errorId} className="task-delete-dialog__error" role="alert">
          {visibleError}
        </p>
      )}
      <div className="task-delete-dialog__actions">
        <button
          ref={cancelButtonRef}
          className="task-delete-dialog__button task-delete-dialog__button--cancel"
          type="button"
          disabled={isBusy}
          onClick={handleRequestClose}
        >
          Annulla
        </button>
        <button
          className="task-delete-dialog__button task-delete-dialog__button--confirm"
          type="button"
          disabled={isBusy}
          onClick={() => {
            void handleConfirm()
          }}
        >
          {isBusy ? 'Eliminazione...' : 'Elimina'}
        </button>
      </div>
    </dialog>
  )
}
