import { render, screen } from '@testing-library/react';
import CompletedTaskHeader from '@/components/CompletedTaskHeader';
import { Task } from '@/lib/types';

const mockTasks: Task[] = [
  {
    id: 1,
    category_id: 1,
    title: 'T1',
    status: 'completed',
    position: 1,
    completed_at: '2023-01-01T00:30:00Z',
    created_at: '2023-01-01T00:00:00Z',
    updated_at: '2023-01-01T00:00:00Z',
  },
  {
    id: 2,
    category_id: 1,
    title: 'T2',
    status: 'completed',
    position: 2,
    completed_at: '2023-01-01T01:00:00Z',
    created_at: '2023-01-01T00:00:00Z',
    updated_at: '2023-01-01T00:00:00Z',
  },
];

// Mock a function to format elapsed time
jest.mock('@/lib/utils', () => ({
  ...jest.requireActual('@/lib/utils'),
  formatElapsedTime: jest.fn(() => '01:30:00'),
}));

describe('CompletedTaskHeader', () => {
  it('完了タスク数に応じたアイコンと合計時間を表示する', () => {
    render(<CompletedTaskHeader completedTasks={mockTasks} />);

    const icons = screen.getAllByTestId('done-icon');
    expect(icons.length).toBe(2);
    expect(screen.getByText('01:30:00')).toBeInTheDocument();
  });
});
