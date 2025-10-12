export const TASK_STATUS = {
  TODO: 'todo',
  DOING: 'doing',
  PAUSED: 'paused',
  COMPLETED: 'completed',
  TRASH: 'trash',
} as const

export type TaskStatus = (typeof TASK_STATUS)[keyof typeof TASK_STATUS]

export type Task = {
  id: number
  category_id: number
  title: string
  status: TaskStatus
  position: number
  completed_at: string | null
  created_at: string
  updated_at: string
  elapsed_time: number
}

export type TaskCreate = {
  category_id: number
  title: string
}

export type Category = {
  id: number
  name: string
  position: number
  created_at: string
  updated_at: string
  tasks: Task[]
  completed_tasks: Task[]
  trash_tasks: Task[]
  total_task_count: number
  untrashed_task_count: number
  completed_task_count: number
  total_elapsed_time: number
}

export const DEFAULT_CATEGORY: Category = {
  id: 0,
  name: '',
  position: 0,
  created_at: '',
  updated_at: '',
  tasks: [],
  completed_tasks: [],
  trash_tasks: [],
  total_task_count: 0,
  untrashed_task_count: 0,
  completed_task_count: 0,
  total_elapsed_time: 0,
}
