'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import { Icon } from '@/components/ui/icon'

interface TrashHeaderProps {
  isOpen: boolean
}

const TrashHeader: React.FC<TrashHeaderProps> = ({ isOpen }) => (
  <div className="flex flex-1 items-center justify-between border-gray-700 p-1">
    {/* 左寄せ */}
    <div className="flex items-center space-x-2">
      <Icon
        name="keyboard_arrow_right"
        className={cn(
          'material-icons transition-transform duration-200',
          isOpen && 'rotate-90',
        )}
      />
      <span className="text-base font-medium">ごみ箱</span>
      <div className="flex items-center">
        <Icon name="delete" />
      </div>
    </div>

    {/* 右寄せ */}
    <div className="flex items-center">
      {/* 時間表示 */}
      {/* <span className="text-base font-medium text-primary-500 mr-8">00:00:00</span> */}
    </div>
  </div>
)

export default TrashHeader
