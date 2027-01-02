export interface Task {
  id: number
  title: string
  description: string | null
  completed: boolean
}

export interface TaskRequest {
  title: string
  description: string | null
  completed: boolean
}
