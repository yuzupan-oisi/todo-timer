import { render, screen, within, fireEvent } from '@testing-library/react'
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
  completed_tasks: [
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
  ],
  trash_tasks: [],
  total_task_count: 3,
  untrashed_task_count: 3,
  completed_task_count: 1,
  total_elapsed_time: 1800,
}

describe('CategoryItem', () => {
  it('タスクの集計情報(完了数/総数)と合計時間を表示する', () => {
    render(
      <CategoryItem
        category={mockCategory}
        onCreateTask={jest.fn()}
        onUpdateTaskStatus={jest.fn()}
        onTaskSelect={jest.fn()}
        onToggleTimer={jest.fn()}
        selectedTaskId={null}
        isAnyTaskRunning={false}
      />,
    )

    expect(screen.getByText('1/3')).toBeInTheDocument()

    const timeDisplay = screen.getByText('access_alarms').parentElement
    expect(timeDisplay).not.toBeNull()
    expect(within(timeDisplay!).getByText('00:30')).toBeInTheDocument()
  })

  describe('isEditing mode', () => {
    const mockNewCategory: Category = {
      id: 0, // 仮のID
      name: '',
      position: 0,
      created_at: '',
      updated_at: '',
      tasks: [],
      completed_tasks: [],
      trash_tasks: [],
      total_task_count: 0,
      untrashed_task_count: 0,
      completed_task_count: 0,
      total_elapsed_time: 0,
    }

    it('isEditingがtrueの場合、入力フィールドが表示される', () => {
      render(
        <CategoryItem
          category={mockNewCategory}
          isEditing={true}
          onCreate={jest.fn()}
          onCancel={jest.fn()}
          onCreateTask={jest.fn()}
          onUpdateTaskStatus={jest.fn()}
          onTaskSelect={jest.fn()}
          onToggleTimer={jest.fn()}
          selectedTaskId={null}
          isAnyTaskRunning={false}
        />,
      )
      expect(screen.getByRole('textbox')).toBeInTheDocument()
    })

    it('入力フィールドに値を入力しEnterキーを押すとonCreateが呼ばれる', () => {
      const onCreateMock = jest.fn()
      render(
        <CategoryItem
          category={mockNewCategory}
          isEditing={true}
          onCreate={onCreateMock}
          onCancel={jest.fn()}
          onCreateTask={jest.fn()}
          onUpdateTaskStatus={jest.fn()}
          onTaskSelect={jest.fn()}
          onToggleTimer={jest.fn()}
          selectedTaskId={null}
          isAnyTaskRunning={false}
        />,
      )
      const input = screen.getByRole('textbox')
      fireEvent.change(input, { target: { value: '新しいカテゴリー' } })
      fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' })
      expect(onCreateMock).toHaveBeenCalledWith('新しいカテゴリー')
    })

    it('入力フィールドが空のままEnterキーを押すとonCancelが呼ばれる', () => {
      const onCancelMock = jest.fn()
      render(
        <CategoryItem
          category={mockNewCategory}
          isEditing={true}
          onCreate={jest.fn()}
          onCancel={onCancelMock}
          onCreateTask={jest.fn()}
          onUpdateTaskStatus={jest.fn()}
          onTaskSelect={jest.fn()}
          onToggleTimer={jest.fn()}
          selectedTaskId={null}
          isAnyTaskRunning={false}
        />,
      )
      const input = screen.getByRole('textbox')
      fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' })
      expect(onCancelMock).toHaveBeenCalled()
    })

    it('入力フィールドからフォーカスが外れると、入力値が空でなければonCreateが呼ばれる', () => {
      const onCreateMock = jest.fn()
      render(
        <CategoryItem
          category={mockNewCategory}
          isEditing={true}
          onCreate={onCreateMock}
          onCancel={jest.fn()}
          onCreateTask={jest.fn()}
          onUpdateTaskStatus={jest.fn()}
          onTaskSelect={jest.fn()}
          onToggleTimer={jest.fn()}
          selectedTaskId={null}
          isAnyTaskRunning={false}
        />,
      )
      const input = screen.getByRole('textbox')
      fireEvent.change(input, { target: { value: '新しいカテゴリー' } })
      fireEvent.blur(input)
      expect(onCreateMock).toHaveBeenCalledWith('新しいカテゴリー')
    })

    it('API通信が失敗した場合、onCancelが呼ばれる', async () => {
      const onCancelMock = jest.fn()
      const onCreateMock = jest.fn(() => Promise.reject(new Error('API Error')))
      render(
        <CategoryItem
          category={mockNewCategory}
          isEditing={true}
          onCreate={onCreateMock}
          onCancel={onCancelMock}
          onCreateTask={jest.fn()}
          onUpdateTaskStatus={jest.fn()}
          onTaskSelect={jest.fn()}
          onToggleTimer={jest.fn()}
          selectedTaskId={null}
          isAnyTaskRunning={false}
        />,
      )
      const input = screen.getByRole('textbox')
      fireEvent.change(input, { target: { value: '新しいカテゴリー' } })
      fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' })

      // onCreateが呼ばれた後にエラーが発生し、onCancelが呼ばれることを確認
      await screen.findByRole('textbox') // onCreateが非同期なので待機
      expect(onCreateMock).toHaveBeenCalledWith('新しいカテゴリー')
      expect(onCancelMock).toHaveBeenCalled()
    })
  })
})
