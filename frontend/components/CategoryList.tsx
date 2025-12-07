'use client'

import React from 'react'
import CategoryItem from './CategoryItem' // CategoryItemをインポート
import type { Category, Task } from '../lib/types'
import { DEFAULT_CATEGORY } from '../lib/types'

interface CategoryListProps {
  categories: Category[]
  pendingCategory: { id: string } | null
  selectedTaskId: number | null
  onCategoryCreate: (name: string) => Promise<void>
  onCancelCreate: () => void
  onCreateTask: (title: string, categoryId: number) => Promise<void>
  onUpdateTaskStatus: (
    taskId: number,
    newStatus: Task['status'],
  ) => Promise<void>
  onTaskSelect: (taskId: number) => void
}

const CategoryList: React.FC<CategoryListProps> = ({
  categories,
  pendingCategory,
  selectedTaskId,
  onCategoryCreate,
  onCancelCreate,
  onCreateTask,
  onUpdateTaskStatus,
  onTaskSelect,
}) => {
  return (
    <div className="flex items-start gap-2">
      {pendingCategory && (
        <CategoryItem
          key={pendingCategory.id}
          category={DEFAULT_CATEGORY}
          isEditing={true}
          onCreate={onCategoryCreate}
          onCancel={onCancelCreate}
          onCreateTask={onCreateTask}
          onUpdateTaskStatus={onUpdateTaskStatus}
          selectedTaskId={selectedTaskId}
          onTaskSelect={onTaskSelect}
        />
      )}
      {categories.length === 0 && !pendingCategory ? (
        <p>カテゴリーがありません。</p> // 日本語のメッセージに変更
      ) : (
        [...categories]
          .reverse()
          .map((category) => (
            <CategoryItem
              key={category.id}
              category={category}
              onCreateTask={onCreateTask}
              onUpdateTaskStatus={onUpdateTaskStatus}
              selectedTaskId={selectedTaskId}
              onTaskSelect={onTaskSelect}
            />
          ))
      )}
    </div>
  )
}

export default CategoryList
