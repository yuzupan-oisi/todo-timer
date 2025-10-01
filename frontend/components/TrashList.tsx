'use client'

import React from 'react'
import TrashItem from './TrashItem'
import type { Task } from '@/lib/types'

interface TrashListProps {
  tasks: Task[]
}

const TrashList: React.FC<TrashListProps> = ({ tasks }) => {
  return (
    <div>
      {tasks.map((task) => (
        <TrashItem key={task.id} task={task} />
      ))}
    </div>
  )
}

export default TrashList
