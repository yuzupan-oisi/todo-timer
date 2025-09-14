// frontend/components/TaskItem.tsx
// frontend/components/TaskItem.tsx
'use client';
// frontend/components/TaskItem.tsx

import React from 'react';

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
    <div className="border border-gray-700 p-2 ml-16 mt-2">
      <p>{task.title}</p>
    </div>
  );
};

export default TaskItem;
