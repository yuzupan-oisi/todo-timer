import React from 'react'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import TaskList from '../components/TaskList'
import type { Task } from '../lib/types'

describe('TaskList', () => {
  it('渡されたタスクのリストを表示する', () => {
    const tasks: Task[] = [
      {
        id: 1,
        title: '資料作成',
        position: 1,
        category_id: 1,
        status: 'todo',
        completed_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 2,
        title: '買い物',
        position: 2,
        category_id: 2,
        status: 'doing',
        completed_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 3,
        title: '休憩',
        position: 3,
        category_id: 1,
        status: 'paused',
        completed_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ]
    render(<TaskList tasks={tasks} />)
    expect(screen.getByText('資料作成')).toBeInTheDocument()
    expect(screen.getByText('買い物')).toBeInTheDocument()
    expect(screen.getByText('休憩')).toBeInTheDocument()
  })

  it('タスクが空の場合にメッセージを表示する', () => {
    const tasks: Task[] = []
    render(<TaskList tasks={tasks} />)
    expect(screen.getByText('タスクがありません。')).toBeInTheDocument()
  })
})
