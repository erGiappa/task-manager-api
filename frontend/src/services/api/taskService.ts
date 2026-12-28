import { apiClient } from './apiClient'
import type { Task, TaskRequest } from '../../types/task'

const TASKS_URL = '/api/v1/tasks'

export function getTasks(): Promise<Task[]> {
  return apiClient<Task[]>(TASKS_URL, {
    method: 'GET',
  })
}

export function getTaskById(id: number): Promise<Task> {
  return apiClient<Task>(`${TASKS_URL}/${id}`, {
    method: 'GET',
  })
}

export function createTask(task: TaskRequest): Promise<Task> {
  return apiClient<Task>(TASKS_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(task),
  })
}

export function updateTask(id: number, task: TaskRequest): Promise<Task> {
  return apiClient<Task>(`${TASKS_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(task),
  })
}

export function deleteTask(id: number): Promise<void> {
  return apiClient<void>(`${TASKS_URL}/${id}`, {
    method: 'DELETE',
  })
}
