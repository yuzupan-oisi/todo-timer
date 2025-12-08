import React from 'react'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import CategoryList from '../components/CategoryList'
import type { Category } from '../lib/types'

describe('CategoryList', () => {
  it('渡されたカテゴリーのリストを表示する', () => {
    const categories: Category[] = [
      {
        id: 1,
        name: '仕事',
        position: 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        tasks: [],
        completed_tasks: [],
        trash_tasks: [],
        total_task_count: 0,
        untrashed_task_count: 0,
        completed_task_count: 0,
        total_elapsed_time: 0,
      },
      {
        id: 2,
        name: 'プライベート',
        position: 2,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        tasks: [],
        completed_tasks: [],
        trash_tasks: [],
        total_task_count: 0,
        untrashed_task_count: 0,
        completed_task_count: 0,
        total_elapsed_time: 0,
      },
    ]
    render(
      <CategoryList
        categories={categories}
        pendingCategory={null}
        onCategoryCreate={jest.fn()}
        onCancelCreate={jest.fn()}
        onCreateTask={jest.fn()}
        onUpdateTaskStatus={jest.fn()}
        selectedTaskId={null}
        isAnyTaskRunning={false}
        onTaskSelect={jest.fn()}
        onToggleTimer={jest.fn()}
      />,
    )
    expect(screen.getByText('仕事')).toBeInTheDocument()
    expect(screen.getByText('プライベート')).toBeInTheDocument()
  })

  it('カテゴリーが空の場合にメッセージを表示する', () => {
    const categories: Category[] = []
    render(
      <CategoryList
        categories={categories}
        pendingCategory={null}
        onCategoryCreate={jest.fn()}
        onCancelCreate={jest.fn()}
        onCreateTask={jest.fn()}
        onUpdateTaskStatus={jest.fn()}
        selectedTaskId={null}
        isAnyTaskRunning={false}
        onTaskSelect={jest.fn()}
        onToggleTimer={jest.fn()}
      />,
    )
    expect(screen.getByText('カテゴリーがありません。')).toBeInTheDocument()
  })
})
