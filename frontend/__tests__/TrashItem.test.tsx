import { render, screen, fireEvent } from '@testing-library/react'
import TrashItem from '@/components/TrashItem'
import { Task } from '@/lib/types'
import { cn } from '../lib/utils'

const mockTask: Task = {
  id: 1,
  category_id: 1,
  title: '削除済みタスク',
  status: 'trash',
  position: 1,
  completed_at: null,
  created_at: '2023-09-29T09:00:00Z',
  updated_at: '2023-09-29T10:00:00Z',
  elapsed_time: 1800,
}

describe('TrashItem', () => {
  it('タスク情報（タスク名、実施時間）が正しく表示される', () => {
    render(
      <TrashItem
        task={mockTask}
        onUpdateTaskStatus={jest.fn()}
        isSelected={false}
        onSelect={jest.fn()}
        isAnyTaskRunning={false}
      />,
    )

    expect(screen.getByText('削除済みタスク')).toBeInTheDocument()
    expect(screen.getByText('00:30')).toBeInTheDocument()
  })

  it('「タスクを元に戻す」アイコンボタンをクリックするとonUpdateTaskStatusが呼ばれる', async () => {
    const onUpdateTaskStatusMock = jest.fn()
    render(
      <TrashItem
        task={mockTask}
        onUpdateTaskStatus={onUpdateTaskStatusMock}
        isSelected={false}
        onSelect={jest.fn()}
        isAnyTaskRunning={false}
      />,
    )

    // ホバーしてundoアイコンを表示させる
    fireEvent.mouseEnter(screen.getByText(mockTask.title)) // タスク名にホバーすることで親要素にmouseEnterイベントを発生させる

    // undoアイコンボタンをクリック
    fireEvent.click(screen.getByLabelText('タスクを元に戻す'))

    expect(onUpdateTaskStatusMock).toHaveBeenCalledWith(mockTask.id, 'todo')
  })
})
