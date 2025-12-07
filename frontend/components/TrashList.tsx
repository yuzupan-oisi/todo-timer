'use client'

import React from 'react'
import TrashItem from './TrashItem'
import type { Task } from '@/lib/types'

interface TrashListProps {
  tasks: Task[]
  onUpdateTaskStatus: (
    taskId: number,
    newStatus: Task['status'],
  ) => Promise<void>
  onTaskSelect: (taskId: number) => void
  selectedTaskId: number | null
  isAnyTaskRunning: boolean
}

const TrashList: React.FC<TrashListProps> = ({
  tasks,
  onUpdateTaskStatus,
  onTaskSelect,
  selectedTaskId,
  isAnyTaskRunning,
}) => {
  return (
    <div>
      {tasks.map((task) => (
        <TrashItem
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

export default TrashList
