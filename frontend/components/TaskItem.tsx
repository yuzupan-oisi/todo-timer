import React from 'react';

import { Button } from '@/components/ui/button';

interface TaskItemProps {
  task: {
    id: number;
    title: string;
    category_id: number; // Add category_id
    // 他のタスクプロパティもここに追加
  };
}

const TaskItem: React.FC<TaskItemProps> = ({ task }) => {
  return (
    <div className="flex items-center justify-between p-2 hover:bg-gray-100/10">
      {/* 左寄せ */}
      <div className="flex items-center space-x-2">
        {/* play_arrow アイコンボタン */}
        <Button variant="ghost" size="sm" className="material-icons">play_arrow</Button>
        {/* タスク名表示 */}
        <span className="text-base font-medium">{task.title}</span>
      </div>

      {/* 右寄せ */}
      <div className="flex items-center space-x-2">
        {/* 時間表示 */}
        <span className="text-primary-500">00:00</span>
        {/* more_vert アイコンボタン */}
        <Button variant="ghost" size="sm" className="material-icons">more_vert</Button>
      </div>
    </div>
  );
};

export default TaskItem;
