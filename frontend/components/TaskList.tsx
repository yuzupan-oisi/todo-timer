'use client'

import React from 'react'
import TaskItem from './TaskItem' // TaskItemをインポート
import type { Task } from '../lib/types'

interface TaskListProps {
  tasks: Task[]
  pendingTask: { id: string; categoryId: number } | null
  onTaskCreate: (title: string, categoryId: number) => Promise<void>
  onCancelCreate: () => void
  categoryId: number
}

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  pendingTask,
  onTaskCreate,
  onCancelCreate,
  categoryId,
}) => {
  return (
    <div className="mb-2 p-2">
      {pendingTask && pendingTask.categoryId === categoryId && (
        <TaskItem
          key={pendingTask.id}
          task={{
            id: 0,
            title: '',
            position: 0,
            category_id: categoryId,
            status: 'todo',
            completed_at: null,
            created_at: '',
            updated_at: '',
            elapsed_time: 0,
          }}
          isEditing={true}
          onCreate={(title) => onTaskCreate(title, categoryId)}
          onCancel={onCancelCreate}
        />
      )}
      {tasks.length === 0 && !pendingTask ? (
        <p>タスクがありません</p> // 日本語のメッセージに変更
      ) : (
        tasks.map((task) => <TaskItem key={task.id} task={task} />)
      )}
    </div>
  )
}

export default TaskList
