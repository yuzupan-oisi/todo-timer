import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import TaskItem from '../components/TaskItem'
import type { Task } from '../lib/types'

describe('TaskItem', () => {
  it('タスク情報（タスク名、実施時間）が正しく表示される', () => {
    const task: Task = {
      id: 1,
      title: 'テストタスク',
      position: 1,
      category_id: 1,
      status: 'todo',
      completed_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      elapsed_time: 3600, // 1 hour
    }

    render(<TaskItem task={task} />)

    expect(screen.getByText('テストタスク')).toBeInTheDocument()
    expect(screen.getByText('01:00')).toBeInTheDocument()
  })

  describe('isEditing mode', () => {
    const mockTask: Task = {
      id: 0, // 仮のID
      title: '',
      position: 0,
      category_id: 0,
      status: 'todo',
      completed_at: null,
      created_at: '',
      updated_at: '',
      elapsed_time: 0,
    }

    it('isEditingがtrueの場合、入力フィールドが表示される', () => {
      render(
        <TaskItem
          task={mockTask}
          isEditing={true}
          onCreate={jest.fn()}
          onCancel={jest.fn()}
        />,
      )
      expect(screen.getByRole('textbox')).toBeInTheDocument()
    })

    it('入力フィールドに値を入力しEnterキーを押すとonCreateが呼ばれる', () => {
      const onCreateMock = jest.fn()
      render(
        <TaskItem
          task={mockTask}
          isEditing={true}
          onCreate={onCreateMock}
          onCancel={jest.fn()}
        />,
      )
      const input = screen.getByRole('textbox')
      fireEvent.change(input, { target: { value: '新しいタスク' } })
      fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' })
      expect(onCreateMock).toHaveBeenCalledWith('新しいタスク')
    })

    it('入力フィールドが空のままEnterキーを押すとonCancelが呼ばれる', () => {
      const onCancelMock = jest.fn()
      render(
        <TaskItem
          task={mockTask}
          isEditing={true}
          onCreate={jest.fn()}
          onCancel={onCancelMock}
        />,
      )
      const input = screen.getByRole('textbox')
      fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' })
      expect(onCancelMock).toHaveBeenCalled()
    })

    it('入力フィールドからフォーカスが外れると、入力値が空でなければonCreateが呼ばれる', () => {
      const onCreateMock = jest.fn()
      render(
        <TaskItem
          task={mockTask}
          isEditing={true}
          onCreate={onCreateMock}
          onCancel={jest.fn()}
        />,
      )
      const input = screen.getByRole('textbox')
      fireEvent.change(input, { target: { value: '新しいタスク' } })
      fireEvent.blur(input)
      expect(onCreateMock).toHaveBeenCalledWith('新しいタスク')
    })

    it('API通信が失敗した場合、onCancelが呼ばれる', async () => {
      const onCancelMock = jest.fn()
      const onCreateMock = jest.fn(() => Promise.reject(new Error('API Error')))
      render(
        <TaskItem
          task={mockTask}
          isEditing={true}
          onCreate={onCreateMock}
          onCancel={onCancelMock}
        />,
      )
      const input = screen.getByRole('textbox')
      fireEvent.change(input, { target: { value: '新しいタスク' } })
      fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' })

      // onCreateが呼ばれた後にエラーが発生し、onCancelが呼ばれることを確認
      await screen.findByRole('textbox') // onCreateが非同期なので待機
      expect(onCreateMock).toHaveBeenCalledWith('新しいタスク')
      expect(onCancelMock).toHaveBeenCalled()
    })
  })

  it('「完了」メニューを選択するとonCompleteTaskが呼ばれる', async () => {
    const task: Task = {
      id: 1,
      title: 'テストタスク',
      position: 1,
      category_id: 1,
      status: 'todo',
      completed_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      elapsed_time: 0,
    }
    const onCompleteTaskMock = jest.fn()

    render(<TaskItem task={task} onCompleteTask={onCompleteTaskMock} />)

    // more_vertボタンをクリックしてメニューを開く
    fireEvent.click(screen.getByLabelText('more_vert')) // 仮のaria-label

    // 「完了」メニュー項目をクリック
    fireEvent.click(screen.getByText('完了')) // 仮のメニュー項目テキスト

    expect(onCompleteTaskMock).toHaveBeenCalledWith(task.id)
  })

  it('「ゴミ箱へ」メニューを選択するとonTrashTaskが呼ばれる', async () => {
    const task: Task = {
      id: 1,
      title: 'テストタスク',
      position: 1,
      category_id: 1,
      status: 'todo',
      completed_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      elapsed_time: 0,
    }
    const onTrashTaskMock = jest.fn()

    render(<TaskItem task={task} onTrashTask={onTrashTaskMock} />)

    // more_vertボタンをクリックしてメニューを開く
    fireEvent.click(screen.getByLabelText('more_vert')) // 仮のaria-label

    // 「ゴミ箱へ」メニュー項目をクリック
    fireEvent.click(screen.getByText('ゴミ箱へ')) // 仮のメニュー項目テキスト

    expect(onTrashTaskMock).toHaveBeenCalledWith(task.id)
  })
})
