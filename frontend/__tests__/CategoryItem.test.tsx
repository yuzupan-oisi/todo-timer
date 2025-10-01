import { render, screen, within } from '@testing-library/react'
import CategoryItem from '@/components/CategoryItem'
import { Category } from '@/lib/types'

const mockCategory: Category = {
  id: 1,
  name: '開発',
  position: 1,
  created_at: '',
  updated_at: '',
  tasks: [
    {
      id: 1,
      category_id: 1,
      title: 'T1',
      status: 'completed',
      position: 1,
      completed_at: '2023-01-01T00:00:00Z',
      created_at: '',
      updated_at: '',
      elapsed_time: 1800,
    },
    {
      id: 2,
      category_id: 1,
      title: 'T2',
      status: 'todo',
      position: 2,
      completed_at: null,
      created_at: '',
      updated_at: '',
      elapsed_time: 0,
    },
    {
      id: 3,
      category_id: 1,
      title: 'T3',
      status: 'doing',
      position: 3,
      completed_at: null,
      created_at: '',
      updated_at: '',
      elapsed_time: 0,
    },
  ],
  total_task_count: 3,
  completed_task_count: 1,
  total_elapsed_time: 1800,
}

describe('CategoryItem', () => {
  it('タスクの集計情報(完了数/総数)と合計時間を表示する', () => {
    render(<CategoryItem category={mockCategory} />)

    expect(screen.getByText('1/3')).toBeInTheDocument()

    const timeDisplay = screen.getByText('access_alarms').parentElement
    expect(timeDisplay).not.toBeNull()
    expect(within(timeDisplay!).getByText('00:30')).toBeInTheDocument()
  })
})
