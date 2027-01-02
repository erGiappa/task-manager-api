import type { Task } from '../../types/task'

export interface TaskStats {
  total: number
  completed: number
  pending: number
  completionPercentage: number
}

export function calculateTaskStats(tasks: readonly Task[]): TaskStats {
  const total = tasks.length
  const completed = tasks.filter((task) => task.completed).length
  const pending = total - completed

  return {
    total,
    completed,
    pending,
    completionPercentage:
      total === 0 ? 0 : Math.round((completed / total) * 100),
  }
}
