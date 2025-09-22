'use client'

import React, { useState } from 'react'
import { IconButton } from '@/components/ui/icon-button'

interface TrashItemProps {
  task: {
    id: number
    title: string
    // 他のタスクプロパティもここに追加
  }
}

const TrashItem: React.FC<TrashItemProps> = ({ task }) => {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div
      className="hover:bg-item-hover-background flex items-center justify-between p-1"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 左寄せ */}
      <div className="flex items-center space-x-2">
        {/* restore_from_trash / delete アイコンボタン */}
        <IconButton iconName={isHovered ? 'undo' : 'delete'} />
        {/* タスク名表示 */}
        <span className="text-base font-medium text-gray-500">
          {task.title}
        </span>
      </div>

      {/* 右寄せ */}
      <div className="flex items-center space-x-2">
        {/* 時間表示 */}
        <span className="text-base font-medium text-gray-500">00:00</span>
        {/* delete_forever アイコンボタン */}
        <IconButton iconName="more_vert" />
      </div>
    </div>
  )
}

export default TrashItem
