'use client'

import React from 'react'
import TaskList from './TaskList'
import { Icon } from '@/components/ui/icon'
import { Button } from '@/components/ui/button'
import type { Category } from '../lib/types'
import { formatTime } from '@/lib/utils'
import CompletedTaskSection from './CompletedTaskSection' // インポート
import TrashSection from './TrashSection' // インポート

interface CategoryItemProps {
  category: Category
}

const CategoryItem: React.FC<CategoryItemProps> = ({ category }) => {
  // タスクをステータスごとにフィルタリング
  const activeTasks = category.tasks.filter(
    (task) =>
      task.status === 'todo' ||
      task.status === 'doing' ||
      task.status === 'paused',
  )
  const completedTasks = category.tasks.filter(
    (task) => task.status === 'completed',
  )
  const trashTasks = category.tasks.filter((task) => task.status === 'trash')

  return (
    <div className="bg-category-background border-border min-w-170 border p-2">
      <div className="mb-2">
        <h4 className="text-lg font-semibold">{category.name}</h4>

        <div className="mt-1 flex items-center justify-between">
          <div>
            <Button variant="ghost" size="sm">
              <Icon name="add_task" />
              タスクを追加
            </Button>
          </div>

          <div className="text-primary-500 flex items-center space-x-4 text-base font-medium">
            <div className="flex items-center space-x-1">
              <Icon name="done_all" />
              <span>{`${category.completed_tasks}/${category.total_tasks}`}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Icon name="access_alarms" />
              <span>{formatTime(category.total_elapsed_time)}</span>
            </div>
          </div>
        </div>
      </div>
      <TaskList tasks={activeTasks} />
      {/* 完了タスクとゴミ箱タスクが0件でなければセクションを表示 */}
      {completedTasks.length > 0 && (
        <CompletedTaskSection tasks={completedTasks} />
      )}
      {trashTasks.length > 0 && <TrashSection tasks={trashTasks} />}
    </div>
  )
}

export default CategoryItem
