'use client'

import React from 'react'
import TaskItem from './TaskItem' // TaskItemをインポート
import type { Task } from '../lib/types'

interface TaskListProps {
  tasks: Task[]
  categoryId: number
}

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  categoryId,
}) => {
  return (
    <div className="mb-2 p-2">
      {tasks.length === 0 ? (
        <p>タスクがありません</p> // 日本語のメッセージに変更
      ) : (
        tasks.map((task) => <TaskItem key={task.id} task={task} />)
      )}
    </div>
  )
}

export default TaskList
