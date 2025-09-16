'use client';

import React from 'react';
import CompletedTaskItem from './CompletedTaskItem';

const CompletedTaskList = () => {
  // ダミーデータ
  const completedTasks = [
    { id: 1, title: '完了したタスク1' },
    { id: 2, title: '完了したタスク2' },
    { id: 3, title: '完了したタスク3' },
  ];

  return (
    <div className="mt-2">
      {completedTasks.map((task) => (
        <CompletedTaskItem key={task.id} task={task} />
      ))}
    </div>
  );
};

export default CompletedTaskList;
