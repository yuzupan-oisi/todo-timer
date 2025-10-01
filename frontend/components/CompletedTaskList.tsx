'use client'

import React from 'react'
import CompletedTaskItem from './CompletedTaskItem'
import type { Task } from '@/lib/types'

interface CompletedTaskListProps {
  tasks: Task[]
}

const CompletedTaskList: React.FC<CompletedTaskListProps> = ({ tasks }) => {
  return (
    <div className="mb-2">
      {tasks.map((task) => (
        <CompletedTaskItem key={task.id} task={task} />
      ))}
    </div>
  )
}

export default CompletedTaskList
