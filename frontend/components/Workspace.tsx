'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import CategoryList from './CategoryList'
import Timer from './Timer'
import { IconButton } from '@/components/ui/icon-button'
import type { Category, Task } from '../lib/types'
import { TASK_STATUS } from '../lib/types'
import { useApi } from '@/hooks/use-api'

interface CategoryPanelProps {
  categories: Category[]
  pendingCategory: { id: string } | null
  selectedTaskId: number | null
  isAnyTaskRunning: boolean
  onAddNewCategory: () => void
  onCategoryCreate: (name: string) => Promise<void>
  onCancelCreateCategory: () => void
  onCreateTask: (title: string, categoryId: number) => Promise<void>
  onUpdateTaskStatus: (
    taskId: number,
    newStatus: Task['status'],
  ) => Promise<void>
  onTaskSelect: (taskId: number) => void
  onToggleTimer: (taskId: number) => void
}

const CategoryPanel: React.FC<CategoryPanelProps> = ({
  categories,
  pendingCategory,
  selectedTaskId,
  isAnyTaskRunning,
  onAddNewCategory,
  onCategoryCreate,
  onCancelCreateCategory,
  onCreateTask,
  onUpdateTaskStatus,
  onTaskSelect,
  onToggleTimer,
}) => (
  <div className="bg-theme-background border-border grow overflow-y-auto border-r">
    <div className="flex items-start gap-2 p-4">
      <IconButton
        iconName="library_add"
        className="mt-2"
        onClick={onAddNewCategory}
        disabled={isAnyTaskRunning}
      />
      <CategoryList
        categories={categories}
        pendingCategory={pendingCategory}
        selectedTaskId={selectedTaskId}
        isAnyTaskRunning={isAnyTaskRunning}
        onCategoryCreate={onCategoryCreate}
        onCancelCreate={onCancelCreateCategory}
        onCreateTask={onCreateTask}
        onUpdateTaskStatus={onUpdateTaskStatus}
        onTaskSelect={onTaskSelect}
        onToggleTimer={onToggleTimer}
      />
    </div>
  </div>
)

const Workspace: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([])
  const { isLoading, error, get, post, patch, updateTaskStatus, setError } =
    useApi()
  const [pendingCategory, setPendingCategory] = useState<{ id: string } | null>(
    null,
  )
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null)

  const isAnyTaskRunning = useMemo(() => {
    return categories.some((category) =>
      category.tasks.some((task) => task.status === TASK_STATUS.DOING),
    )
  }, [categories])

  const handleTaskSelect = useCallback(
    (taskId: number) => {
      // 他のタスクが実行中の場合は、新しいタスクを選択させない
      // ただし、すでに選択されているタスクの選択を解除することは許可する
      const taskToSelect = categories
        .flatMap((c) => c.tasks)
        .find((t) => t.id === taskId)
      if (isAnyTaskRunning && selectedTaskId !== taskId) {
        // 実行中のタスク自体は選択できるようにする
        if (taskToSelect?.status !== TASK_STATUS.DOING) {
          return
        }
      }
      setSelectedTaskId((prev) => (prev === taskId ? null : taskId))
    },
    [isAnyTaskRunning, categories, selectedTaskId],
  )

  const selectedTask = useMemo(() => {
    if (!selectedTaskId) return null
    for (const category of categories) {
      const task = [
        ...category.tasks,
        ...category.completed_tasks,
        ...category.trash_tasks,
      ].find((t) => t.id === selectedTaskId)
      if (task) return task
    }
    return null
  }, [selectedTaskId, categories])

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

  const handleTaskUpdate = useCallback(
    (updatedTask: Task) => {
      setCategories((prevCategories) =>
        prevCategories.map((category) => {
          const isSourceOrTargetCategory =
            category.id === updatedTask.category_id ||
            category.tasks?.some((t) => t.id === updatedTask.id) ||
            category.completed_tasks?.some((t) => t.id === updatedTask.id) ||
            category.trash_tasks?.some((t) => t.id === updatedTask.id)

          if (isSourceOrTargetCategory) {
            const tasks =
              category.tasks?.filter((t) => t.id !== updatedTask.id) || []
            const completed_tasks =
              category.completed_tasks?.filter(
                (t) => t.id !== updatedTask.id,
              ) || []
            const trash_tasks =
              category.trash_tasks?.filter((t) => t.id !== updatedTask.id) || []

            if (category.id === updatedTask.category_id) {
              switch (updatedTask.status) {
                case TASK_STATUS.TODO:
                case TASK_STATUS.DOING:
                case TASK_STATUS.PAUSED:
                  tasks.push(updatedTask)
                  break
                case TASK_STATUS.COMPLETED:
                  completed_tasks.push(updatedTask)
                  break
                case TASK_STATUS.TRASH:
                  trash_tasks.push(updatedTask)
                  break
              }
            }

            return {
              ...category,
              tasks,
              completed_tasks,
              trash_tasks,
              total_task_count:
                tasks.length + completed_tasks.length + trash_tasks.length,
              untrashed_task_count: tasks.length + completed_tasks.length,
              completed_task_count: completed_tasks.length,
            }
          }
          return category
        }),
      )

      if (
        updatedTask.status === TASK_STATUS.COMPLETED &&
        updatedTask.id === selectedTaskId
      ) {
        setSelectedTaskId(null)
      }
    },
    [selectedTaskId, setSelectedTaskId],
  )

  const handleToggleTimer = useCallback(
    async (taskId: number) => {
      let currentTask: Task | null = null
      for (const category of categories) {
        const task = category.tasks.find((t) => t.id === taskId)
        if (task) {
          currentTask = task
          break
        }
      }

      if (!currentTask) return

      const endpoint =
        currentTask.status === TASK_STATUS.DOING ? 'stop' : 'start'
      const updatedTask = await patch<Task>(
        `/api/tasks/${taskId}/${endpoint}`,
        {},
      )

      if (updatedTask) {
        handleTaskUpdate(updatedTask)
        setSelectedTaskId(taskId)
      }
    },
    [categories, patch, handleTaskUpdate],
  )

  const handleUpdateTaskStatus = useCallback(
    async (taskId: number, newStatus: Task['status']) => {
      const updatedTask = await updateTaskStatus(taskId, newStatus)
      if (updatedTask) {
        handleTaskUpdate(updatedTask)
      }
    },
    [updateTaskStatus, handleTaskUpdate],
  )

  if (isLoading && categories.length === 0) return <div>ローディング中...</div>

  return (
    <>
      <main className="flex flex-1 overflow-hidden">
        <CategoryPanel
          categories={categories}
          pendingCategory={pendingCategory}
          selectedTaskId={selectedTaskId}
          isAnyTaskRunning={isAnyTaskRunning}
          onAddNewCategory={handleAddNewCategory}
          onCategoryCreate={handleCreateCategory}
          onCancelCreateCategory={handleCancelCreateCategory}
          onCreateTask={handleCreateTask}
          onUpdateTaskStatus={handleUpdateTaskStatus}
          onTaskSelect={handleTaskSelect}
          onToggleTimer={handleToggleTimer}
        />
        <div className="bg-side-panel-background w-[400px] shrink-0 space-y-4 overflow-y-auto p-4">
          <Timer
            selectedTask={selectedTask}
            onTaskUpdate={handleTaskUpdate}
            categories={categories}
          />
        </div>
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
