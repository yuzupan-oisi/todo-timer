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
}

const TrashSection: React.FC<TrashSectionProps> = ({ tasks }) => {
  const [isOpen, setIsOpen] = useState(false)

  const handleValueChange = (value: string) => {
    setIsOpen(value === 'item-1')
  }

  return (
    <div className="px-2">
      <Accordion type="single" collapsible onValueChange={handleValueChange}>
        <AccordionItem value="item-1">
          <AccordionTrigger>
            <TrashHeader isOpen={isOpen} />
          </AccordionTrigger>
          <AccordionContent>
            <TrashList tasks={tasks} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}

export default TrashSection
