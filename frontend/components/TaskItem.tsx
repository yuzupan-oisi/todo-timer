// frontend/components/TaskItem.tsx
// frontend/components/TaskItem.tsx
'use client';
// frontend/components/TaskItem.tsx

import React from 'react';

interface TaskItemProps {
  task: {
    id: number; // idをnumberに変更
    title: string; // nameをtitleに変更
    // 他のタスクプロパティもここに追加
  };
}

const TaskItem: React.FC<TaskItemProps> = ({ task }) => {
  return (
    <div className="border border-gray-700 p-2 ml-16 mt-2">
      <p>{task.title}</p>
    </div>
  );
};

export default TaskItem;
