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
  onTaskSelect: (taskId: number) => void
  selectedTaskId: number | null
  isAnyTaskRunning: boolean
}

const CompletedTaskList: React.FC<CompletedTaskListProps> = ({
  tasks,
  onUpdateTaskStatus,
  onTaskSelect,
  selectedTaskId,
  isAnyTaskRunning,
}) => {
  return (
    <div className="mb-2">
      {tasks.map((task) => (
        <CompletedTaskItem
          key={task.id}
          task={task}
          onUpdateTaskStatus={onUpdateTaskStatus}
          isSelected={task.id === selectedTaskId}
          onSelect={onTaskSelect}
          isAnyTaskRunning={isAnyTaskRunning}
        />
      ))}
    </div>
  )
}

export default CompletedTaskList
