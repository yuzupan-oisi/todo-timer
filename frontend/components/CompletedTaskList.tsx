'use client'

import React from 'react'
import CompletedTaskItem from './CompletedTaskItem'
import type { Task } from '@/lib/types'

interface CompletedTaskListProps {
  tasks: Task[]
  onUpdateTaskStatus: (
    taskId: number,
    newStatus: Task['status'],
  ) => Promise<void>
}

const CompletedTaskList: React.FC<CompletedTaskListProps> = ({
  tasks,
  onUpdateTaskStatus,
}) => {
  return (
    <div className="mb-2">
      {tasks.map((task) => (
        <CompletedTaskItem
          key={task.id}
          task={task}
          onUpdateTaskStatus={onUpdateTaskStatus}
        />
      ))}
    </div>
  )
}

export default CompletedTaskList
