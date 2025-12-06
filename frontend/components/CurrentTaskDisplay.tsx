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
  if (!task) {
    return (
      <div className="flex h-16 items-center justify-center rounded-lg bg-muted">
        <p className="text-muted-foreground">タスクを選択してください</p>
      </div>
    )
  }

  const category = categories.find((c) => c.id === task.category_id)
  const categoryName = category ? category.name : 'カテゴリなし'

  return (
    <div className="rounded-lg bg-muted p-4">
      <p className="text-sm text-muted-foreground">{categoryName}</p>
      <p className="ml-4 text-lg font-bold">{task.title}</p>
    </div>
  )
}

export default CurrentTaskDisplay
