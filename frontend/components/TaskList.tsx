import React from 'react';

// ダミーの型定義
type Task = {
  id: number;
  title: string;
  category_id: number;
};

type Props = {
  tasks: Task[];
};

const TaskList = ({ tasks }: Props) => {
  return <div></div>;
};

export default TaskList;
