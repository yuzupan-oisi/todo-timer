'use client'

import React from 'react'
import TaskItem from './TaskItem' // TaskItemをインポート
import type { Task } from '../lib/types'

interface TaskListProps {
  tasks: Task[]
  categoryId: number
  isCreatingNewTask: boolean
  newPendingTask: Task
  handleCreateTask: (title: string) => Promise<void>
  handleCancelCreateTask: () => void
}

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  categoryId,
  isCreatingNewTask,
  newPendingTask,
  handleCreateTask,
  handleCancelCreateTask,
}) => {
  return (
    <div className="mb-2 p-2">
      {isCreatingNewTask && (
        <TaskItem
          task={newPendingTask}
          isEditing={true}
          onCreate={handleCreateTask}
          onCancel={handleCancelCreateTask}
        />
      )}
      {tasks.length === 0 && !isCreatingNewTask ? (
        <p className="opacity-50">タスクがありません</p>
      ) : (
        [...tasks]
          .reverse()
          .map((task) => <TaskItem key={task.id} task={task} />)
      )}
    </div>
  )
}

export default TaskList
