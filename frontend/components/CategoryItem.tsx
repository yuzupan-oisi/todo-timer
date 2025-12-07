'use client'

import React, { useState, useEffect, useRef } from 'react'
import TaskList from './TaskList'
import { Icon } from '@/components/ui/icon'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Category, Task } from '@/lib/types'
import { formatTime } from '@/lib/utils'
import CompletedTaskSection from './CompletedTaskSection'
import TrashSection from './TrashSection'

interface CategoryItemProps {
  category: Category
  isEditing?: boolean
  onCreate?: (name: string) => Promise<void>
  onCancel?: () => void
  onCreateTask: (title: string, categoryId: number) => Promise<void>
  onUpdateTaskStatus: (
    taskId: number,
    newStatus: Task['status'],
  ) => Promise<void>
  onTaskSelect: (taskId: number) => void
  onToggleTimer: (taskId: number) => void
  selectedTaskId: number | null
  isAnyTaskRunning: boolean
}

const CategoryItem: React.FC<CategoryItemProps> = ({
  category,
  isEditing = false,
  onCreate,
  onCancel,
  onCreateTask,
  onUpdateTaskStatus,
  onTaskSelect,
  onToggleTimer,
  selectedTaskId,
  isAnyTaskRunning,
}) => {
  const [inputValue, setInputValue] = useState(category.name)
  const inputRef = useRef<HTMLInputElement>(null)
  const [isCreatingNewTask, setIsCreatingNewTask] = useState(false) // 新しいstate

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isEditing])

  const handleCreate = async () => {
    if (inputValue.trim() && onCreate) {
      try {
        await onCreate(inputValue.trim())
      } catch (error) {
        console.error('Failed to create category:', error)
        if (onCancel) {
          onCancel()
        }
      }
    } else if (onCancel) {
      onCancel()
    }
  }

  const handleKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      await handleCreate()
    }
  }

  const handleBlur = async () => {
    await handleCreate()
  }

  const handleAddTaskClick = () => {
    setIsCreatingNewTask(true)
  }

  const handleCreateTask = async (title: string) => {
    await onCreateTask(title, category.id)
    setIsCreatingNewTask(false)
  }

  const handleCancelCreateTask = () => {
    setIsCreatingNewTask(false)
  }

  return (
    <div className="bg-category-background border-border min-w-170 border p-2">
      <div className="mb-2">
        {isEditing ? (
          <Input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            placeholder="カテゴリー名"
            className="mb-2 h-6 text-lg font-semibold"
          />
        ) : (
          <h4 className="text-lg font-semibold">{category.name}</h4>
        )}

        <div className="mt-1 flex items-center justify-between">
          <div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleAddTaskClick}
              disabled={isEditing || isAnyTaskRunning}
            >
              <Icon name="add_task" />
              タスクを追加
            </Button>
          </div>

          <div
            className={`text-primary-500 flex items-center space-x-4 text-base font-medium ${isEditing ? 'opacity-50' : ''}`}
          >
            <div className="flex items-center space-x-1">
              <Icon name="done_all" />
              <span>{`${category.completed_task_count}/${category.untrashed_task_count}`}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Icon name="access_alarms" />
              <span>{formatTime(category.total_elapsed_time)}</span>
            </div>
          </div>
        </div>
      </div>
      <TaskList
        tasks={category.tasks}
        isCreatingNewTask={isCreatingNewTask}
        categoryId={category.id} // categoryId を渡す
        handleCreateTask={handleCreateTask}
        handleCancelCreateTask={handleCancelCreateTask}
        onUpdateTaskStatus={onUpdateTaskStatus} // 追加
        onTaskSelect={onTaskSelect}
        onToggleTimer={onToggleTimer}
        selectedTaskId={selectedTaskId}
        isAnyTaskRunning={isAnyTaskRunning}
      />
      {/* 完了タスクとゴミ箱タスクが0件でなければセクションを表示 */}
      {category.completed_tasks.length > 0 && (
        <CompletedTaskSection
          tasks={category.completed_tasks}
          onUpdateTaskStatus={onUpdateTaskStatus}
          onTaskSelect={onTaskSelect}
          selectedTaskId={selectedTaskId}
          isAnyTaskRunning={isAnyTaskRunning}
        />
      )}
      {category.trash_tasks.length > 0 && (
        <TrashSection
          tasks={category.trash_tasks}
          onUpdateTaskStatus={onUpdateTaskStatus}
          onTaskSelect={onTaskSelect}
          selectedTaskId={selectedTaskId}
          isAnyTaskRunning={isAnyTaskRunning}
        />
      )}
    </div>
  )
}

export default CategoryItem
