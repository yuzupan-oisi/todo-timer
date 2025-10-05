'use client'

import React, { useState, useEffect, useRef } from 'react'
import TaskList from './TaskList'
import { Icon } from '@/components/ui/icon'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Category, Task } from '../lib/types' // Task型もインポート
import { formatTime, separateTasksByStatus } from '@/lib/utils'
import CompletedTaskSection from './CompletedTaskSection'
import TrashSection from './TrashSection'
import TaskItem from './TaskItem' // TaskItemをインポート

interface CategoryItemProps {
  category: Category
  isEditing?: boolean
  onCreate?: (name: string) => Promise<void>
  onCancel?: () => void
  onCreateTask: (title: string, categoryId: number) => Promise<void> // 新しいprop
}

const CategoryItem: React.FC<CategoryItemProps> = ({
  category,
  isEditing = false,
  onCreate,
  onCancel,
  onCreateTask, // 新しいprop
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

  // タスクをステータスごとに分類
  const { activeTasks, completedTasks, trashTasks } = separateTasksByStatus(
    category.tasks,
  )

  // 新規タスク用のダミーデータ
  const newPendingTask: Task = {
    id: 0,
    title: '',
    position: 0,
    category_id: category.id,
    status: 'todo',
    completed_at: null,
    created_at: '',
    updated_at: '',
    elapsed_time: 0,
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
              disabled={isEditing}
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
              <span>{`${category.completed_task_count}/${category.total_task_count}`}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Icon name="access_alarms" />
              <span>{formatTime(category.total_elapsed_time)}</span>
            </div>
          </div>
        </div>
      </div>
      <TaskList
        tasks={activeTasks}
        categoryId={category.id}
        isCreatingNewTask={isCreatingNewTask}
        newPendingTask={newPendingTask}
        handleCreateTask={handleCreateTask}
        handleCancelCreateTask={handleCancelCreateTask}
      />
      {/* 完了タスクとゴミ箱タスクが0件でなければセクションを表示 */}
      {completedTasks.length > 0 && (
        <CompletedTaskSection tasks={completedTasks} />
      )}
      {trashTasks.length > 0 && <TrashSection tasks={trashTasks} />}
    </div>
  )
}

export default CategoryItem
