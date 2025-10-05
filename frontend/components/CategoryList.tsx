'use client'

import React from 'react'
import CategoryItem from './CategoryItem' // CategoryItemをインポート
import type { Category } from '../lib/types'

interface CategoryListProps {
  categories: Category[]
  pendingCategory: { id: string } | null
  onCategoryCreate: (name: string) => Promise<void>
  onCancelCreate: () => void
  onCreateTask: (title: string, categoryId: number) => Promise<void> // 追加
}

const CategoryList: React.FC<CategoryListProps> = ({
  categories,
  pendingCategory,
  onCategoryCreate,
  onCancelCreate,
  onCreateTask, // 追加
}) => {
  return (
    <div className="flex items-start gap-2">
      {pendingCategory && (
        <CategoryItem
          key={pendingCategory.id}
          category={{
            id: 0,
            name: '',
            position: 0,
            created_at: '',
            updated_at: '',
            tasks: [],
            total_task_count: 0,
            completed_task_count: 0,
            total_elapsed_time: 0,
          }}
          isEditing={true}
          onCreate={onCategoryCreate}
          onCancel={onCancelCreate}
          onCreateTask={onCreateTask} // 追加
        />
      )}
      {categories.length === 0 && !pendingCategory ? (
        <p>カテゴリーがありません。</p> // 日本語のメッセージに変更
      ) : (
        [...categories].reverse().map((category) => (
          <CategoryItem
            key={category.id}
            category={category}
            onCreateTask={onCreateTask}
          /> // 追加
        ))
      )}
    </div>
  )
}

export default CategoryList
