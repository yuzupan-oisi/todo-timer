'use client'

import React, { useState, useEffect } from 'react'
import CategoryList from './CategoryList'
import CurrentTaskDisplay from './CurrentTaskDisplay'
import Timer from './Timer'
import { IconButton } from '@/components/ui/icon-button'
import type { Category } from '../lib/types'

const CategorySection: React.FC<{ categories: Category[] }> = ({
  categories,
}) => (
  <div className="inline-block">
    <div className="flex items-start gap-2 p-4">
      <IconButton iconName="library_add" className="mt-2" />
      <CategoryList categories={categories} />
    </div>
  </div>
)

const TaskPanel: React.FC<{ categories: Category[] }> = ({ categories }) => (
  <div className="bg-theme-background border-border grow overflow-y-auto border-r">
    <CategorySection categories={categories} />
  </div>
)

const SidePanel = () => (
  <div className="bg-side-panel-background w-[400px] shrink-0 space-y-4 overflow-y-auto p-4">
    <CurrentTaskDisplay />
    <Timer />
  </div>
)

const Workspace: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/categories')
        if (!res.ok) {
          throw new Error('データの取得に失敗しました。')
        }
        const data: Category[] = await res.json()
        setCategories(data)
      } catch (e) {
        setError(e as Error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  if (isLoading) return <div>ローディング中...</div>
  if (error) return <div>エラー: {error.message}</div>

  return (
    <main className="flex flex-1 overflow-hidden">
      <TaskPanel categories={categories} />
      <SidePanel />
    </main>
  )
}

export default Workspace
