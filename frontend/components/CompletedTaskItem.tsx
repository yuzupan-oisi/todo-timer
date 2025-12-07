'use client'

import React, { useState } from 'react'
import { IconButton } from '@/components/ui/icon-button'
import type { Task, TaskStatus } from '@/lib/types'
import { TASK_STATUS } from '@/lib/types'
import { cn, formatTime } from '@/lib/utils'

interface CompletedTaskItemProps {
  task: Task
  onUpdateTaskStatus: (taskId: number, newStatus: TaskStatus) => Promise<void>
  isSelected: boolean
  onSelect: (taskId: number) => void
  isAnyTaskRunning: boolean
}

const CompletedTaskItem: React.FC<CompletedTaskItemProps> = ({
  task,
  onUpdateTaskStatus,
  isSelected,
  onSelect,
  isAnyTaskRunning,
}) => {
  const [isHovered, setIsHovered] = useState(false)

  const handleRestoreTask = async (e: React.MouseEvent) => {
    e.stopPropagation()
    await onUpdateTaskStatus(task.id, TASK_STATUS.TODO)
  }

  const handleSelect = () => {
    if (isAnyTaskRunning) return
    onSelect(task.id)
  }

  return (
    <div
      className={cn(
        'flex cursor-pointer items-center justify-between p-1 hover:bg-primary-50',
        {
          'bg-primary-100': isSelected,
          'cursor-not-allowed opacity-60': isAnyTaskRunning,
        },
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleSelect}
    >
      {/* 左寄せ */}
      <div className="flex items-center space-x-2">
        {/* check_circle アイコンボタン */}
        <IconButton
          iconName={isHovered ? 'undo' : 'done'}
          onClick={handleRestoreTask}
          aria-label="タスクを元に戻す"
          disabled={isAnyTaskRunning}
        />
        {/* タスク名表示 */}
        <span className="text-primary-500 text-base font-medium">
          {task.title}
        </span>
      </div>

      {/* 右寄せ */}
      <div className="flex items-center space-x-2">
        {/* 時間表示 */}
        <span className="text-primary-500 text-base font-medium">
          {formatTime(task.elapsed_time).slice(0, 5)}
        </span>
        {/* delete アイコンボタン */}
        <IconButton iconName="more_vert" disabled={isAnyTaskRunning} />
      </div>
    </div>
  )
}

export default CompletedTaskItem
