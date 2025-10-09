import { render, screen, fireEvent } from '@testing-library/react'
import TrashItem from '@/components/TrashItem'
import { Task } from '@/lib/types'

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
    render(<TrashItem task={mockTask} />)

    expect(screen.getByText('削除済みタスク')).toBeInTheDocument()
    expect(screen.getByText('00:30')).toBeInTheDocument()
  })

  it('「タスクを戻す」アイコンボタンをクリックするとonRestoreTaskが呼ばれる', async () => {
    const onRestoreTaskMock = jest.fn()
    render(<TrashItem task={mockTask} onRestoreTask={onRestoreTaskMock} />)

    // ホバーしてundoアイコンを表示させる
    fireEvent.mouseEnter(screen.getByText(mockTask.title)) // タスク名にホバーすることで親要素にmouseEnterイベントを発生させる

    // undoアイコンボタンをクリック
    fireEvent.click(screen.getByLabelText('undo')) // 仮のaria-label

    expect(onRestoreTaskMock).toHaveBeenCalledWith(mockTask.id)
  })
})
