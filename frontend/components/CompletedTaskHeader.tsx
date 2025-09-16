'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Icon } from '@/components/ui/icon';
import { IconButton } from './ui/icon-button';

interface CompletedTaskHeaderProps {
  isOpen: boolean;
}

const CompletedTaskHeader: React.FC<CompletedTaskHeaderProps> = ({ isOpen }) => (
  <div className="flex flex-1 items-center justify-between border border-gray-700 p-2">
    {/* 左寄せ */}
    <div className="flex items-center space-x-2">
      <Icon name="keyboard_arrow_right" className={cn("material-icons transition-transform duration-200", isOpen && "rotate-90")}/>
      <span className="text-base font-medium">完了</span>
      <div className="flex items-center">
        <Icon name="done"/>
        <Icon name="done"/>
        <Icon name="done"/>
      </div>
    </div>

    {/* 右寄せ */}
    <div className="flex items-center">
      {/* 時間表示 */}
      <span className="text-base font-medium text-primary-500 mr-8">00:00:00</span>
    </div>
  </div>
);

export default CompletedTaskHeader;
