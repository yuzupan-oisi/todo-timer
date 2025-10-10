'use client'

import React, { useState, useEffect, useCallback } from 'react'
import CategoryList from './CategoryList'
import CurrentTaskDisplay from './CurrentTaskDisplay'
import Timer from './Timer'
import { IconButton } from '@/components/ui/icon-button'
import type { Category, Task } from '../lib/types'
import { useApi } from '@/hooks/use-api'

interface CategoryPanelProps {
  categories: Category[]
  pendingCategory: { id: string } | null
  onAddNewCategory: () => void
  onCategoryCreate: (name: string) => Promise<void>
  onCancelCreateCategory: () => void
  onCreateTask: (title: string, categoryId: number) => Promise<void>
  onUpdateTaskStatus: (taskId: number, newStatus: Task['status']) => Promise<void>
}

const CategoryPanel: React.FC<CategoryPanelProps> = ({
  categories,
  pendingCategory,
  onAddNewCategory,
  onCategoryCreate,
  onCancelCreateCategory,
  onCreateTask,
  onUpdateTaskStatus,
}) => (
  <div className="bg-theme-background border-border grow overflow-y-auto border-r">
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
        onUpdateTaskStatus={onUpdateTaskStatus}
      />
    </div>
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
  const { isLoading, error, get, post, patch, setError } = useApi()
  const [pendingCategory, setPendingCategory] = useState<{ id: string } | null>(
    null,
  )

  useEffect(() => {
    if (error) {
      // 同名カテゴリーのエラーコードでない場合は、入力フォームを閉じる
      if (error.code !== 'RESOURCE_CONFLICT') {
        setPendingCategory(null)
      }

      const timer = setTimeout(() => {
        setError(null)
      }, 5000) // 5秒後にエラーをクリア
      return () => clearTimeout(timer)
    }
  }, [error, setError])

  useEffect(() => {
    const fetchData = async () => {
      const data = await get<Category[]>('/api/categories')
      if (data) {
        setCategories(data)
      }
    }
    fetchData()
  }, [get])

  const handleAddNewCategory = useCallback(() => {
    setPendingCategory({ id: `pending-${Date.now()}` })
  }, [])

  const handleCancelCreateCategory = useCallback(() => {
    setPendingCategory(null)
  }, [])

  const handleCreateCategory = useCallback(
    async (name: string) => {
      const newCategory = await post<Category>('/api/categories', { name })
      if (newCategory) {
        setCategories((prev) => [...prev, newCategory])
        setPendingCategory(null)
      }
    },
    [post],
  )

  const handleCreateTask = useCallback(
    async (title: string, categoryId: number) => {
      const newTask = await post<Task>('/api/tasks', {
        title,
        category_id: categoryId,
      })
      if (newTask) {
        setCategories((prev) =>
          prev.map((category) =>
            category.id === categoryId
              ? { ...category, tasks: [...category.tasks, newTask] }
              : category,
          ),
        )
      }
    },
    [post],
  )

  const handleUpdateTaskStatus = useCallback(
    async (taskId: number, newStatus: Task['status']) => {
      let endpoint = ''
      switch (newStatus) {
        case 'completed':
          endpoint = `/api/tasks/${taskId}/complete`
          break
        case 'trash':
          endpoint = `/api/tasks/${taskId}/trash`
          break
        case 'todo':
          endpoint = `/api/tasks/${taskId}/restore`
          break
        default:
          return
      }

      const updatedTask = await patch<Task>(endpoint, {})

      if (updatedTask) {
        setCategories((prevCategories) => {
          const newCategories = JSON.parse(JSON.stringify(prevCategories))

          let originalCategory: Category | undefined
          let originalTask: Task | undefined
          let originalStatus: Task['status'] | undefined

          for (const category of newCategories) {
            const taskInTodo = category.tasks.find((t: Task) => t.id === taskId)
            if (taskInTodo) {
              originalCategory = category
              originalTask = taskInTodo
              originalStatus = 'todo'
              break
            }
            const taskInCompleted = category.completed_tasks.find(
              (t: Task) => t.id === taskId,
            )
            if (taskInCompleted) {
              originalCategory = category
              originalTask = taskInCompleted
              originalStatus = 'completed'
              break
            }
            const taskInTrashed = category.trashed_tasks.find(
              (t: Task) => t.id === taskId,
            )
            if (taskInTrashed) {
              originalCategory = category
              originalTask = taskInTrashed
              originalStatus = 'trash'
              break
            }
          }

          if (!originalCategory || !originalTask || !originalStatus) {
            return prevCategories
          }

          return newCategories.map((cat: Category) => {
            if (cat.id !== originalCategory!.id) {
              return cat
            }

            // Remove from original list
            if (originalStatus === 'todo') {
              cat.tasks = cat.tasks.filter((t: Task) => t.id !== taskId)
              cat.total_task_count -= 1
            } else if (originalStatus === 'completed') {
              cat.completed_tasks = cat.completed_tasks.filter(
                (t: Task) => t.id !== taskId,
              )
              cat.completed_task_count -= 1
            } else if (originalStatus === 'trash') {
              cat.trashed_tasks = cat.trashed_tasks.filter(
                (t: Task) => t.id !== taskId,
              )
              cat.trashed_tasks.length -= 1
            }

            // Add to new list
            if (newStatus === 'todo') {
              cat.tasks.push(updatedTask)
              cat.total_task_count += 1
            } else if (newStatus === 'completed') {
              cat.completed_tasks.push(updatedTask)
              cat.completed_task_count += 1
            } else if (newStatus === 'trash') {
              cat.trashed_tasks.push(updatedTask)
              cat.trashed_tasks.length += 1
            }

            return cat
          })
        })
      }
    },
    [patch],
  )

  if (isLoading && categories.length === 0) return <div>ローディング中...</div>

  return (
    <>
      <main className="flex flex-1 overflow-hidden">
        <CategoryPanel
          categories={categories}
          pendingCategory={pendingCategory}
          onAddNewCategory={handleAddNewCategory}
          onCategoryCreate={handleCreateCategory}
          onCancelCreateCategory={handleCancelCreateCategory}
          onCreateTask={handleCreateTask}
          onUpdateTaskStatus={handleUpdateTaskStatus}
        />
        <SidePanel />
      </main>
      {error && (
        <div className="bg-destructive text-destructive-foreground fixed bottom-10 left-1/2 z-50 w-auto max-w-md -translate-x-1/2 transform rounded-md px-6 py-4 shadow-lg">
          <p className="font-bold">{error.message}</p>
          {error.details && (
            <ul className="mt-2 list-inside list-disc text-sm">
              {error.details.map((detail, index) => (
                <li key={index}>
                  <span className="font-semibold">
                    {detail.field.join('.')}:
                  </span>{' '}
                  {detail.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </>
  )
}

export default Workspace
