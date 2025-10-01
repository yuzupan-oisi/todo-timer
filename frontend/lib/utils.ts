import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { Task } from './types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)

  const formattedHours = hours.toString().padStart(2, '0')
  const formattedMinutes = minutes.toString().padStart(2, '0')

  return `${formattedHours}:${formattedMinutes}`
}

export function separateTasksByStatus(tasks: Task[]) {
  const activeTasks = tasks.filter(
    (task) =>
      task.status === 'todo' ||
      task.status === 'doing' ||
      task.status === 'paused',
  )
  const completedTasks = tasks.filter((task) => task.status === 'completed')
  const trashTasks = tasks.filter((task) => task.status === 'trash')

  return { activeTasks, completedTasks, trashTasks }
}
