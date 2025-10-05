'use client'

import React from 'react'
import TaskItem from './TaskItem' // TaskItemをインポート
import type { Task } from '../lib/types'

interface TaskListProps {
  tasks: Task[]
  isCreatingNewTask: boolean
  categoryId: number // categoryId を追加
  handleCreateTask: (title: string) => Promise<void>
  handleCancelCreateTask: () => void
}

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  isCreatingNewTask,
  categoryId, // categoryId を受け取る
  handleCreateTask,
  handleCancelCreateTask,
}) => {
  // TaskList 内で newPendingTask を生成する
  const defaultNewTask: Task = {
    id: 0,
    title: '',
    position: 0,
    category_id: categoryId, // categoryId を使用
    status: 'todo',
    completed_at: null,
    created_at: '',
    updated_at: '',
    elapsed_time: 0,
  }

  return (
    <div className="mb-2 p-2">
      {isCreatingNewTask && (
        <TaskItem
          task={defaultNewTask} // defaultNewTask を使用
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
