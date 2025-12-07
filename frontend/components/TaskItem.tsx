import React, { useState, useEffect, useRef } from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { IconButton } from '@/components/ui/icon-button'
import { Input } from '@/components/ui/input'
import { cn, formatTime } from '@/lib/utils'
import type { Task, TaskStatus } from '@/lib/types'
import { TASK_STATUS } from '@/lib/types'

interface TaskItemProps {
  task: Task
  isSelected: boolean
  onSelect: (taskId: number) => void
  isEditing?: boolean
  onCreate?: (title: string) => Promise<void>
  onCancel?: () => void
  onUpdateTaskStatus?: (taskId: number, newStatus: TaskStatus) => Promise<void>
  onToggleTimer?: (taskId: number) => void
  isAnyTaskRunning?: boolean
}

const TaskItem: React.FC<TaskItemProps> = ({
  task,
  isSelected,
  onSelect,
  isEditing = false,
  onCreate,
  onCancel,
  onUpdateTaskStatus,
  onToggleTimer,
  isAnyTaskRunning = false,
}) => {
  const [inputValue, setInputValue] = useState(task.title)
  const inputRef = useRef<HTMLInputElement>(null)
  const isRunning = task.status === TASK_STATUS.DOING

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

  const handleStatusChange = async (newStatus: Task['status']) => {
    if (onUpdateTaskStatus) {
      await onUpdateTaskStatus(task.id, newStatus)
    }
  }

  const handleSelect = () => {
    // 他のタスクが実行中で、このタスクが選択されていない場合は何もしない
    if (isAnyTaskRunning && !isSelected && !isRunning) {
      return
    }
    if (!isEditing && onSelect) {
      onSelect(task.id)
    }
  }

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!isEditing && onToggleTimer) {
      onToggleTimer(task.id)
    }
  }

  return (
    <div
      className={cn(
        'flex cursor-pointer items-center justify-between space-x-4 p-1 hover:bg-primary-50',
        {
          'bg-primary-100': isSelected,
          'cursor-not-allowed opacity-60':
            isAnyTaskRunning && !isRunning && !isEditing,
        },
      )}
      onClick={handleSelect}
      data-testid={`task-item-${task.id}`}
    >
      {/* 左寄せ */}
      <div className="flex grow items-center space-x-2">
        {/* play_arrow アイコンボタン */}
        <IconButton
          iconName={isRunning ? 'pause' : 'play_arrow'}
          disabled={
            isEditing || (isAnyTaskRunning && !isRunning && !isEditing)
          }
          onClick={handlePlayClick}
        />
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
          className={cn('text-base font-medium text-primary-500', {
            'opacity-50': isEditing,
          })}
        >
          {formatTime(task.elapsed_time)}
        </span>
        {/* more_vert アイコンボタン */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton
              iconName="more_vert"
              aria-label="タスクオプション"
              disabled={
                isEditing || (isAnyTaskRunning && !isRunning && !isEditing)
              }
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem
              onSelect={() => handleStatusChange(TASK_STATUS.COMPLETED)}
              data-testid="complete-task-menu-item"
            >
              完了
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => handleStatusChange(TASK_STATUS.TRASH)}
              data-testid="trash-task-menu-item"
            >
              ゴミ箱へ
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}

export default TaskItem
