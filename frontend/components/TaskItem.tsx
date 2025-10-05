import React, { useState, useEffect, useRef } from 'react'

import { IconButton } from '@/components/ui/icon-button'
import { Input } from '@/components/ui/input'
import { formatTime } from '@/lib/utils' // formatTimeをインポート
import type { Task } from '@/lib/types' // Task型をインポート

interface TaskItemProps {
  task: Task
  isEditing?: boolean
  onCreate?: (title: string) => Promise<void>
  onCancel?: () => void
}

const TaskItem: React.FC<TaskItemProps> = ({
  task,
  isEditing = false,
  onCreate,
  onCancel,
}) => {
  const [inputValue, setInputValue] = useState(task.title)
  const inputRef = useRef<HTMLInputElement>(null)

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
        console.error('Failed to create task:', error)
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

  return (
    <div className="hover:bg-item-hover-background flex items-center justify-between space-x-4 p-1">
      {/* 左寄せ */}
      <div className="flex grow items-center space-x-2">
        {/* play_arrow アイコンボタン */}
        <IconButton iconName="play_arrow" disabled={isEditing} />
        {/* タスク名表示 */}
        {isEditing ? (
          <Input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            placeholder="タスク名"
            className="text-primary-500 h-6 grow text-base font-medium" // h-6 を追加
          />
        ) : (
          <span className="text-primary-500 text-base font-medium">
            {task.title}
          </span>
        )}
      </div>

      {/* 右寄せ */}
      <div className="flex items-center space-x-2">
        {/* 時間表示 */}
        <span
          className={`text-primary-500 text-base font-medium ${isEditing ? 'opacity-50' : ''}`}
        >
          {formatTime(task.elapsed_time)}
        </span>
        {/* more_vert アイコンボタン */}
        <IconButton iconName="more_vert" disabled={isEditing} />
      </div>
    </div>
  )
}

export default TaskItem
