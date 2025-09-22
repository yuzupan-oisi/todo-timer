import React from 'react'

import { IconButton } from '@/components/ui/icon-button'

interface TaskItemProps {
  task: {
    id: number
    title: string
    category_id: number // Add category_id
    // 他のタスクプロパティもここに追加
  }
}

const TaskItem: React.FC<TaskItemProps> = ({ task }) => {
  return (
    <div className="hover:bg-item-hover-background flex items-center justify-between p-1">
      {/* 左寄せ */}
      <div className="flex items-center space-x-2">
        {/* play_arrow アイコンボタン */}
        <IconButton iconName="play_arrow" />
        {/* タスク名表示 */}
        <span className="text-primary-500 text-base font-medium">
          {task.title}
        </span>
      </div>

      {/* 右寄せ */}
      <div className="flex items-center space-x-2">
        {/* 時間表示 */}
        <span className="text-primary-500 text-base font-medium">00:00</span>
        {/* more_vert アイコンボタン */}
        <IconButton iconName="more_vert" />
      </div>
    </div>
  )
}

export default TaskItem
