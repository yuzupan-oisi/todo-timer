import { render, screen } from '@testing-library/react'
import TrashList from '@/components/TrashList'
import { Task } from '@/lib/types'
import { cn } from '../lib/utils'

const mockTasks: Task[] = [
  {
    id: 1,
    category_id: 1,
    title: '削除済みタスク1',
    status: 'trash',
    position: 1,
    completed_at: null,
    created_at: '2023-01-01T00:00:00Z',
    updated_at: '2023-01-01T00:00:00Z',
    elapsed_time: 0,
  },
  {
    id: 2,
    category_id: 1,
    title: '削除済みタスク2',
    status: 'trash',
    position: 2,
    completed_at: null,
    created_at: '2023-01-01T00:00:00Z',
    updated_at: '2023-01-01T00:00:00Z',
    elapsed_time: 0,
  },
]

describe('TrashList', () => {
  it('ゴミ箱のタスクのリストを表示する', () => {
    render(
      <TrashList
        tasks={mockTasks}
        onUpdateTaskStatus={jest.fn()}
        onTaskSelect={jest.fn()}
        selectedTaskId={null}
        isAnyTaskRunning={false}
      />,
    )
    expect(screen.getByText('削除済みタスク1')).toBeInTheDocument()
    expect(screen.getByText('削除済みタスク2')).toBeInTheDocument()
  })
})
