'use client';

import React from 'react';
import { Button } from '@/components/ui/button';

interface CompletedTaskItemProps {
  task: {
    id: number;
    title: string;
    // 他のタスクプロパティもここに追加
  };
}

const CompletedTaskItem: React.FC<CompletedTaskItemProps> = ({ task }) => {
  return (
    <div className="flex items-center justify-between p-2 hover:bg-gray-100/10">
      {/* 左寄せ */}
      <div className="flex items-center space-x-2">
        {/* check_circle アイコンボタン */}
        <Button variant="ghost" size="sm" className="material-icons">done</Button>
        {/* タスク名表示 */}
        <span className="text-base font-medium line-through text-gray-500">{task.title}</span>
      </div>

      {/* 右寄せ */}
      <div className="flex items-center space-x-2">
        {/* 時間表示 */}
        <span className="text-gray-500">00:00</span>
        {/* delete アイコンボタン */}
        <Button variant="ghost" size="sm" className="material-icons">more_vert</Button>
      </div>
    </div>
  );
};

export default CompletedTaskItem;
