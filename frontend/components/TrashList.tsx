'use client';

import React from 'react';
import TrashItem from './TrashItem';

const TrashList = () => {
  // ダミーデータ
  const trashedTasks = [
    { id: 1, title: '削除されたタスク1' },
    { id: 2, title: '削除されたタスク2' },
    { id: 3, title: '削除されたタスク3' },
  ];

  return (
    <div className="mt-2">
      {trashedTasks.map((task) => (
        <TrashItem key={task.id} task={task} />
      ))}
    </div>
  );
};

export default TrashList;