'use client'

import React from 'react'
import TaskItem from './TaskItem' // TaskItemをインポート
import type { Task } from '../lib/types'

interface TaskListProps {
  tasks: Task[]
  isCreatingNewTask: boolean
  categoryId: number
  handleCreateTask: (title: string) => Promise<void>
  handleCancelCreateTask: () => void
  onUpdateTaskStatus: (
    taskId: number,
    newStatus: Task['status'],
  ) => Promise<void>
  onTaskSelect: (taskId: number) => void
  onToggleTimer: (taskId: number) => void
  selectedTaskId: number | null
  isAnyTaskRunning: boolean
}

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  isCreatingNewTask,
  categoryId,
  handleCreateTask,
  handleCancelCreateTask,
  onUpdateTaskStatus,
  onTaskSelect,
  onToggleTimer,
  selectedTaskId,
  isAnyTaskRunning,
}) => {
  // TaskList 内で newPendingTask を生成する
  const defaultNewTask: Task = {
    id: 0,
    title: '',
    status: 'todo',
    elapsed_time: 0,
    category_id: categoryId,
    position: 0,
    completed_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }

  return (
    <div className="mb-2 p-2">
      {isCreatingNewTask && (
        <TaskItem
          task={defaultNewTask}
          isEditing={true}
          onCreate={handleCreateTask}
          onCancel={handleCancelCreateTask}
          onUpdateTaskStatus={onUpdateTaskStatus}
          isSelected={false}
          onSelect={() => {}}
          onToggleTimer={onToggleTimer}
          isAnyTaskRunning={isAnyTaskRunning}
        />
      )}
      {tasks.length === 0 && !isCreatingNewTask ? (
        <p className="opacity-50">タスクがありません</p>
      ) : (
        [...tasks]
          .reverse()
          .map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onUpdateTaskStatus={onUpdateTaskStatus}
              isSelected={task.id === selectedTaskId}
              onSelect={onTaskSelect}
              onToggleTimer={onToggleTimer}
              isAnyTaskRunning={isAnyTaskRunning}
            />
          ))
      )}
    </div>
  )
}

export default TaskList
