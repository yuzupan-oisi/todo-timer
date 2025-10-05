'use client'

import React, { useState, useEffect, useCallback } from 'react'
import CategoryList from './CategoryList'
import CurrentTaskDisplay from './CurrentTaskDisplay'
import Timer from './Timer'
import { IconButton } from '@/components/ui/icon-button'
import type { Category, Task } from '../lib/types'

const CategorySection: React.FC<{
  categories: Category[]
  pendingCategory: { id: string } | null
  onAddNewCategory: () => void
  onCategoryCreate: (name: string) => Promise<void>
  onCancelCreateCategory: () => void
  onCreateTask: (title: string, categoryId: number) => Promise<void>
}> = ({
  categories,
  pendingCategory,
  onAddNewCategory,
  onCategoryCreate,
  onCancelCreateCategory,
  onCreateTask,
}) => (
  <div className="inline-block min-w-full">
    <div className="flex items-start gap-2 p-4">
      <IconButton
        iconName="library_add"
        className="mt-2"
        onClick={onAddNewCategory}
      />
      <CategoryList
        categories={categories}
        pendingCategory={pendingCategory}
        onCategoryCreate={onCategoryCreate}
        onCancelCreate={onCancelCreateCategory}
        onCreateTask={onCreateTask}
      />
    </div>
  </div>
)

const TaskPanel: React.FC<{
  categories: Category[]
  pendingCategory: { id: string } | null
  onAddNewCategory: () => void
  onCategoryCreate: (name: string) => Promise<void>
  onCancelCreateCategory: () => void
  onCreateTask: (title: string, categoryId: number) => Promise<void>
}> = ({
  categories,
  pendingCategory,
  onAddNewCategory,
  onCategoryCreate,
  onCancelCreateCategory,
  onCreateTask,
}) => (
  <div className="bg-theme-background border-border grow overflow-y-auto border-r">
    <CategorySection
      categories={categories}
      pendingCategory={pendingCategory}
      onAddNewCategory={onAddNewCategory}
      onCategoryCreate={onCategoryCreate}
      onCancelCreateCategory={onCancelCreateCategory}
      onCreateTask={onCreateTask}
    />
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
  const [pendingCategory, setPendingCategory] = useState<{ id: string } | null>(
    null,
  )
  const [pendingTask, setPendingTask] = useState<{
    id: string
    categoryId: number
  } | null>(null)

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError(null)
      }, 5000) // 5秒後にエラーをクリア
      return () => clearTimeout(timer)
    }
  }, [error])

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

  const handleAddNewCategory = useCallback(() => {
    setPendingCategory({ id: `pending-${Date.now()}` })
  }, [])

  const handleCancelCreateCategory = useCallback(() => {
    setPendingCategory(null)
  }, [])

  const handleCreateCategory = useCallback(async (name: string) => {
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name }),
      })
      if (!res.ok) {
        if (res.status === 409) {
          const errorData = await res.json()
          throw new Error(errorData.detail)
        }
        throw new Error('カテゴリーの作成に失敗しました。')
      }
      const newCategory: Category = await res.json()
      setCategories((prev) => [...prev, newCategory])
      setPendingCategory(null)
    } catch (e) {
      setError(e as Error)
      setPendingCategory(null) // エラー時も作成モードを終了
    }
  }, [])

  const handleAddNewTask = useCallback((categoryId: number) => {
    setPendingTask({ id: `pending-${Date.now()}`, categoryId })
  }, [])

  const handleCancelCreateTask = useCallback(() => {
    setPendingTask(null)
  }, [])

  const handleCreateTask = useCallback(
    async (title: string, categoryId: number) => {
      try {
        const res = await fetch('/api/tasks', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ title, category_id: categoryId }),
        })
        if (!res.ok) {
          throw new Error('タスクの作成に失敗しました。')
        }
        const newTask: Task = await res.json()
        setCategories((prev) =>
          prev.map((category) =>
            category.id === categoryId
              ? { ...category, tasks: [...category.tasks, newTask] }
              : category,
          ),
        )
        setPendingTask(null)
      } catch (e) {
        setError(e as Error)
        setPendingTask(null) // エラー時も作成モードを終了
      }
    },
    [],
  )

  if (isLoading) return <div>ローディング中...</div>

  return (
    <>
      <main className="flex flex-1 overflow-hidden">
        <TaskPanel
          categories={categories}
          pendingCategory={pendingCategory}
          onAddNewCategory={handleAddNewCategory}
          onCategoryCreate={handleCreateCategory}
          onCancelCreateCategory={handleCancelCreateCategory}
          onCreateTask={handleCreateTask}
        />
        <SidePanel />
      </main>
      {error && (
        <div className="bg-destructive text-destructive-foreground fixed bottom-10 left-1/2 z-50 -translate-x-1/2 transform rounded-md px-6 py-3 shadow-lg">
          <p>エラー: {error.message}</p>
        </div>
      )}
    </>
  )
}

export default Workspace
