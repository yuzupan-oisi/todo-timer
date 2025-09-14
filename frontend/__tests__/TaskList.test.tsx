import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import TaskList from '../components/TaskList';

// ダミーの型定義
type Task = {
  id: number;
  title: string;
  category_id: number;
};

describe('TaskList', () => {
  it('渡されたタスクのリストを表示する', () => {
    const tasks: Task[] = [
      { id: 1, title: '資料作成', category_id: 1 },
      { id: 2, title: '買い物', category_id: 2 },
    ];
    render(<TaskList tasks={tasks} />);
    expect(screen.getByText('資料作成')).toBeInTheDocument();
    expect(screen.getByText('買い物')).toBeInTheDocument();
  });

  it('タスクが空の場合にメッセージを表示する', () => {
    const tasks: Task[] = [];
    render(<TaskList tasks={tasks} />);
    expect(screen.getByText('タスクがありません')).toBeInTheDocument();
  });
});
