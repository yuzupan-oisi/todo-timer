'use client'

import React, { useState } from 'react'
import CompletedTaskHeader from './CompletedTaskHeader'
import CompletedTaskList from './CompletedTaskList'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import type { Task } from '@/lib/types'

interface CompletedTaskSectionProps {
  tasks: Task[]
  onUpdateTaskStatus: (
    taskId: number,
    newStatus: Task['status'],
  ) => Promise<void>
  onTaskSelect: (taskId: number) => void
  selectedTaskId: number | null
  isAnyTaskRunning: boolean
}

const CompletedTaskSection: React.FC<CompletedTaskSectionProps> = ({
  tasks,
  onUpdateTaskStatus,
  onTaskSelect,
  selectedTaskId,
  isAnyTaskRunning,
}) => {
  const [isOpen, setIsOpen] = useState(false)

  const handleValueChange = (value: string) => {
    setIsOpen(value === 'item-1')
  }

  const totalElapsedTime = tasks.reduce(
    (acc, task) => acc + task.elapsed_time,
    0,
  )

  return (
    <div className="px-2">
      <Accordion
        type="single"
        collapsible
        defaultValue="item-1" // ここを追加
        onValueChange={handleValueChange}
        disabled={isAnyTaskRunning}
      >
        <AccordionItem value="item-1">
          <AccordionTrigger>
            <CompletedTaskHeader
              isOpen={isOpen}
              completedTasksCount={tasks.length}
              totalElapsedTime={totalElapsedTime}
            />
          </AccordionTrigger>
          <AccordionContent>
            <CompletedTaskList
              tasks={tasks}
              onUpdateTaskStatus={onUpdateTaskStatus}
              onTaskSelect={onTaskSelect}
              selectedTaskId={selectedTaskId}
              isAnyTaskRunning={isAnyTaskRunning}
            />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}

export default CompletedTaskSection
