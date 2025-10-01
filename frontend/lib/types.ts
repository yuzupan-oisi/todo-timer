export type Task = {
  id: number
  category_id: number
  title: string
  status: 'todo' | 'doing' | 'paused' | 'completed' | 'trash'
  position: number
  completed_at: string | null
  created_at: string
  updated_at: string
  elapsed_time: number
}

export type Category = {
  id: number
  name: string
  position: number
  created_at: string
  updated_at: string
  tasks: Task[]
  total_task_count: number
  completed_task_count: number
  total_elapsed_time: number
}
