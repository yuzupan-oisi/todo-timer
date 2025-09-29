
import { render, screen } from '@testing-library/react';
import CompletedTaskList from '@/components/CompletedTaskList';
import { Task } from '@/lib/types';

const mockTasks: Task[] = [
  {
    id: 1,
    category_id: 1,
    title: '完了タスク1',
    status: 'completed',
    position: 1,
    completed_at: '2023-01-01T00:00:00Z',
    created_at: '2023-01-01T00:00:00Z',
    updated_at: '2023-01-01T00:00:00Z',
  },
  {
    id: 2,
    category_id: 1,
    title: '完了タスク2',
    status: 'completed',
    position: 2,
    completed_at: '2023-01-01T00:00:00Z',
    created_at: '2023-01-01T00:00:00Z',
    updated_at: '2023-01-01T00:00:00Z',
  },
];

describe('CompletedTaskList', () => {
  it('完了済みのタスクのリストを表示する', () => {
    render(<CompletedTaskList tasks={mockTasks} />);
    expect(screen.getByText('完了タスク1')).toBeInTheDocument();
    expect(screen.getByText('完了タスク2')).toBeInTheDocument();
  });

  it('タスクが空の場合にメッセージを表示する', () => {
    render(<CompletedTaskList tasks={[]} />);
    expect(screen.getByText('完了したタスクはありません。')).toBeInTheDocument();
  });
});
