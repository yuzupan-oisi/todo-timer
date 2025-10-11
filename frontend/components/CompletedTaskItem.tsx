'use client'

import React, { useState } from 'react'
import { IconButton } from '@/components/ui/icon-button'
import type { Task } from '@/lib/types'
import { formatTime } from '@/lib/utils'

interface CompletedTaskItemProps {
  task: Task
  onUpdateTaskStatus: (
    taskId: number,
    newStatus: Task['status'],
  ) => Promise<void>
}

const CompletedTaskItem: React.FC<CompletedTaskItemProps> = ({
  task,
  onUpdateTaskStatus,
}) => {
  const [isHovered, setIsHovered] = useState(false)

  const handleRestoreTask = async () => {
    await onUpdateTaskStatus(task.id, 'todo')
  }

  return (
    <div
      className="hover:bg-item-hover-background flex items-center justify-between p-1"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 左寄せ */}
      <div className="flex items-center space-x-2">
        {/* check_circle アイコンボタン */}
        <IconButton
          iconName={isHovered ? 'undo' : 'done'}
          onClick={handleRestoreTask}
          aria-label="タスクを元に戻す"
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
        <IconButton iconName="more_vert" />
      </div>
    </div>
  )
}

export default CompletedTaskItem
