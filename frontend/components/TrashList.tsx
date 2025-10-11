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
}

const TrashList: React.FC<TrashListProps> = ({ tasks, onUpdateTaskStatus }) => {
  return (
    <div>
      {tasks.map((task) => (
        <TrashItem
          key={task.id}
          task={task}
          onUpdateTaskStatus={onUpdateTaskStatus}
        />
      ))}
    </div>
  )
}

export default TrashList
