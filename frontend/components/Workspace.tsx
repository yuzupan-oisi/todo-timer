'use client'

import React, { useState, useEffect, useCallback } from 'react'
import CategoryList from './CategoryList'
import CurrentTaskDisplay from './CurrentTaskDisplay'
import Timer from './Timer'
import { IconButton } from '@/components/ui/icon-button'
import type { Category, Task } from '../lib/types'
import { TASK_STATUS } from '../lib/types'
import { useApi } from '@/hooks/use-api'

interface CategoryPanelProps {
  categories: Category[]
  pendingCategory: { id: string } | null
  onAddNewCategory: () => void
  onCategoryCreate: (name: string) => Promise<void>
  onCancelCreateCategory: () => void
  onCreateTask: (title: string, categoryId: number) => Promise<void>
  onUpdateTaskStatus: (
    taskId: number,
    newStatus: Task['status'],
  ) => Promise<void>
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
  const { isLoading, error, get, post, updateTaskStatus, setError } = useApi()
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
              ? {
                  ...category,
                  tasks: [...category.tasks, newTask],
                  total_task_count: category.total_task_count + 1,
                  untrashed_task_count: category.untrashed_task_count + 1,
                }
              : category,
          ),
        )
      }
    },
    [post],
  )

  const handleUpdateTaskStatus = useCallback(
    async (taskId: number, newStatus: Task['status']) => {
      const updatedTask = await updateTaskStatus(taskId, newStatus)

      if (updatedTask) {
        setCategories((prevCategories) =>
          prevCategories.map((category) => {
            // このタスクが元々所属していた、あるいは現在所属するカテゴリーを特定する
            const isSourceOrTargetCategory =
              category.id === updatedTask.category_id ||
              category.tasks?.some((t) => t.id === taskId) ||
              category.completed_tasks?.some((t) => t.id === taskId) ||
              category.trash_tasks?.some((t) => t.id === taskId)

            if (isSourceOrTargetCategory) {
              // ステータス変更に対応するため、すべてのリストからタスクを一旦削除する
              const tasks = category.tasks?.filter((t) => t.id !== taskId) || []
              const completed_tasks =
                category.completed_tasks?.filter((t) => t.id !== taskId) || []
              const trash_tasks =
                category.trash_tasks?.filter((t) => t.id !== taskId) || []

              const newCategory = {
                ...category,
                tasks,
                completed_tasks,
                trash_tasks,
              }

              // 対象のカテゴリーに、更新されたタスクを正しいステータスリストへ追加する
              if (category.id === updatedTask.category_id) {
                if (updatedTask.status === TASK_STATUS.TODO) {
                  newCategory.tasks.push(updatedTask)
                } else if (updatedTask.status === TASK_STATUS.COMPLETED) {
                  newCategory.completed_tasks.push(updatedTask)
                } else if (updatedTask.status === TASK_STATUS.TRASH) {
                  newCategory.trash_tasks.push(updatedTask)
                }
              }

              // タスク数を再計算してカテゴリーを返す
              const updatedTasks = newCategory.tasks
              const updatedCompletedTasks = newCategory.completed_tasks
              const updatedTrashTasks = newCategory.trash_tasks

              return {
                ...newCategory,
                tasks: updatedTasks,
                completed_tasks: updatedCompletedTasks,
                trash_tasks: updatedTrashTasks,
                total_task_count:
                  updatedTasks.length +
                  updatedCompletedTasks.length +
                  updatedTrashTasks.length,
                untrashed_task_count:
                  updatedTasks.length + updatedCompletedTasks.length,
                completed_task_count: updatedCompletedTasks.length,
              }
            }

            // 変更に関係ないカテゴリーはそのまま返す
            return category
          }),
        )
      }
    },
    [updateTaskStatus],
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
