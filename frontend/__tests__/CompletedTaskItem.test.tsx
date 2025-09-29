
import { render, screen } from '@testing-library/react';
import CompletedTaskItem from '@/components/CompletedTaskItem';
import { Task } from '@/lib/types';

const mockTask: Task = {
  id: 1,
  category_id: 1,
  title: '完了タスク',
  status: 'completed',
  position: 1,
  completed_at: '2023-09-29T10:00:00Z',
  created_at: '2023-09-29T09:00:00Z',
  updated_at: '2023-09-29T10:00:00Z',
};

describe('CompletedTaskItem', () => {
  it('タスクのタイトルと完了日時を表示する', () => {
    render(<CompletedTaskItem task={mockTask} />);

    expect(screen.getByText('完了タスク')).toBeInTheDocument();
    // 完了日時がフォーマットされて表示されることを確認
    // `format` は `date-fns` などのライブラリを想定
    // ここでは単純な文字列チェック
    expect(screen.getByText(/09\/29 10:00/)).toBeInTheDocument();
  });
});
