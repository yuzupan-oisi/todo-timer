'use client';

import React from 'react';
import TaskItem from './TaskItem'; // TaskItemをインポート

interface Task {
  id: number; // idをnumberに変更
  title: string; // nameをtitleに変更
  // 他のタスクプロパティもここに追加
}

interface TaskListProps {
  tasks: Task[];
}

const TaskList: React.FC<TaskListProps> = ({ tasks }) => {
  return (
    <div className="border border-gray-700 p-2 ml-12 mt-2">
      <p>TaskList</p>
      {tasks.length === 0 ? (
        <p>タスクがありません。</p> // 日本語のメッセージに変更
      ) : (
        tasks.map((task) => <TaskItem key={task.id} task={task} />)
      )}
    </div>
  );
};

export default TaskList;
