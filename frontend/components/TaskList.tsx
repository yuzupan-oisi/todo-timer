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
  onUpdateTaskStatus: (
    taskId: number,
    newStatus: Task['status'],
  ) => Promise<void>
}

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  isCreatingNewTask,
  categoryId, // categoryId を受け取る
  handleCreateTask,
  handleCancelCreateTask,
  onUpdateTaskStatus,
}) => {
  // TaskList 内で newPendingTask を生成する
  const defaultNewTask: Task = {
    id: 0,
    title: '',
    status: 'todo',
    elapsed_time: 0,
    category_id: categoryId, // categoryId を使用
    position: 0, // 追加
    completed_at: null, // 追加
    created_at: new Date().toISOString(), // 追加
    updated_at: new Date().toISOString(), // 追加
  }

  return (
    <div className="mb-2 p-2">
      {isCreatingNewTask && (
        <TaskItem
          task={defaultNewTask} // defaultNewTask を使用
          isEditing={true}
          onCreate={handleCreateTask}
          onCancel={handleCancelCreateTask}
          onUpdateTaskStatus={onUpdateTaskStatus}
        />
      )}
      {tasks.length === 0 && !isCreatingNewTask ? (
        <p className="opacity-50">タスクがありません</p>
      ) : (
        [...tasks]
          .reverse()
          .map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onUpdateTaskStatus={onUpdateTaskStatus}
            />
          ))
      )}
    </div>
  )
}

export default TaskList
