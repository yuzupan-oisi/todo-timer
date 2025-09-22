'use client'

import React from 'react'
import CategoryItem from './CategoryItem' // CategoryItemをインポート
import type { Category } from '../lib/types'

interface CategoryListProps {
  categories: Category[]
}

const CategoryList: React.FC<CategoryListProps> = ({ categories }) => {
  return (
    <div className="flex items-start gap-2">
      {categories.length === 0 ? (
        <p>カテゴリーがありません。</p> // 日本語のメッセージに変更
      ) : (
        categories.map((category) => (
          <CategoryItem key={category.id} category={category} />
        ))
      )}
    </div>
  )
}

export default CategoryList
