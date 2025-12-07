'use client'

import React, { useState } from 'react'
import TrashHeader from './TrashHeader'
import TrashList from './TrashList'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import type { Task } from '@/lib/types'

interface TrashSectionProps {
  tasks: Task[]
  onUpdateTaskStatus: (
    taskId: number,
    newStatus: Task['status'],
  ) => Promise<void>
  onTaskSelect: (taskId: number) => void
  selectedTaskId: number | null
  isAnyTaskRunning: boolean
}

const TrashSection: React.FC<TrashSectionProps> = ({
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

  return (
    <div className="px-2">
      <Accordion
        type="single"
        collapsible
        onValueChange={handleValueChange}
        disabled={isAnyTaskRunning}
      >
        <AccordionItem value="item-1">
          <AccordionTrigger>
            <TrashHeader isOpen={isOpen} />
          </AccordionTrigger>
          <AccordionContent>
            <TrashList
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

export default TrashSection
