'use client'

import React from 'react'
import { Task, Category } from '@/lib/types'

type CurrentTaskDisplayProps = {
  task: Task | null
  categories: Category[]
}

const CurrentTaskDisplay: React.FC<CurrentTaskDisplayProps> = ({
  task,
  categories,
}) => {
  const categoryName = task
    ? categories.find((c) => c.id === task.category_id)?.name || 'カテゴリなし'
    : '-'
  const taskTitle = task ? task.title : 'タスクを選択してください'

  return (
    <div className="bg-muted p-4">
      <p className="text-sm text-muted-foreground">{categoryName}</p>
      <p className="ml-4 text-lg font-bold">{taskTitle}</p>
    </div>
  )
}

export default CurrentTaskDisplay
