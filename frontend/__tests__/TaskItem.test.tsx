import React from 'react'
import { render, screen } from '@testing-library/react'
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
})
