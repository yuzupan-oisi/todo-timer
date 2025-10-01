'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import { Icon } from '@/components/ui/icon'
import { formatTime } from '@/lib/utils'

interface CompletedTaskHeaderProps {
  isOpen: boolean
  completedTasksCount: number // `completedTasks` から `completedTasksCount` に変更
  totalElapsedTime: number
}

const CompletedTaskHeader: React.FC<CompletedTaskHeaderProps> = ({
  isOpen,
  completedTasksCount, // `completedTasks` から `completedTasksCount` に変更
  totalElapsedTime,
}) => (
  <div className="flex flex-1 items-center justify-between p-1">
    {/* 左寄せ */}
    <div className="flex items-center space-x-2">
      <Icon
        name="keyboard_arrow_right"
        className={cn(
          'material-icons transition-transform duration-200',
          isOpen && 'rotate-90',
        )}
      />
      <span className="text-primary-500 text-base font-medium">完了</span>
      <div className="flex items-center">
        {/* completedTasksCount の数だけアイコンを表示 */}
        {Array.from({ length: completedTasksCount }).map((_, index) => (
          <Icon key={index} name="done" data-testid="done-icon" />
        ))}
      </div>
    </div>

    {/* 右寄せ */}
    <div className="flex items-center">
      {/* 時間表示 */}
      <span className="text-primary-500 mr-8 text-base font-medium">
        {formatTime(totalElapsedTime)}
      </span>
    </div>
  </div>
)

export default CompletedTaskHeader
