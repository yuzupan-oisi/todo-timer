'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface CompletedTaskHeaderProps {
  isOpen: boolean;
}

const CompletedTaskHeader: React.FC<CompletedTaskHeaderProps> = ({ isOpen }) => (
  <div className="flex flex-1 items-center justify-between border border-gray-700 p-2">
    {/* 左寄せ */}
    <div className="flex items-center">
      <span className={cn("material-icons transition-transform duration-200", isOpen && "rotate-90")}>
        keyboard_arrow_right
      </span>
      <span className="text-base font-medium">完了</span>
      <span className="material-icons">done</span>
      <span className="material-icons">done</span>
      <span className="material-icons">done</span>
    </div>

    {/* 右寄せ */}
    <div className="flex items-center">
      {/* 時間表示 */}
      <span className="text-primary-500">00:00:00</span>
    </div>
  </div>
);

export default CompletedTaskHeader;
