'use client'

import React, { useState } from 'react'
import { IconButton } from '@/components/ui/icon-button'

interface CompletedTaskItemProps {
  task: {
    id: number
    title: string
    // 他のタスクプロパティもここに追加
  }
}

const CompletedTaskItem: React.FC<CompletedTaskItemProps> = ({ task }) => {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div
      className="hover:bg-item-hover-background flex items-center justify-between p-1"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 左寄せ */}
      <div className="flex items-center space-x-2">
        {/* check_circle アイコンボタン */}
        <IconButton iconName={isHovered ? 'undo' : 'done'} />
        {/* タスク名表示 */}
        <span className="text-primary-500 text-base font-medium">
          {task.title}
        </span>
      </div>

      {/* 右寄せ */}
      <div className="flex items-center space-x-2">
        {/* 時間表示 */}
        <span className="text-primary-500 text-base font-medium">00:00</span>
        {/* delete アイコンボタン */}
        <IconButton iconName="more_vert" />
      </div>
    </div>
  )
}

export default CompletedTaskItem
