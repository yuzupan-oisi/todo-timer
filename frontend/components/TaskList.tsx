'use client'

import React from 'react'
import TaskItem from './TaskItem' // TaskItemをインポート
import type { Task } from '../lib/types'

interface TaskListProps {
  tasks: Task[]
  categoryId: number
  isCreatingNewTask: boolean // 追加
  newPendingTask: Task // 追加
  handleCreateTask: (title: string) => Promise<void> // 追加
  handleCancelCreateTask: () => void // 追加
}

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  categoryId,
  isCreatingNewTask, // 追加
  newPendingTask, // 追加
  handleCreateTask, // 追加
  handleCancelCreateTask, // 追加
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
