'use client';

import React, { useState } from 'react';
import CompletedTaskHeader from './CompletedTaskHeader';
import CompletedTaskList from './CompletedTaskList';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const CompletedTaskSection = () => {
  const [isOpen, setIsOpen] = useState(false);

  const handleValueChange = (value: string) => {
    setIsOpen(value === 'item-1');
  };

  return (
    <div className="mt-2 border border-gray-700 p-2">
      <Accordion type="single" collapsible defaultValue="item-1" onValueChange={handleValueChange}>
        <AccordionItem value="item-1">
          <AccordionTrigger>
            <CompletedTaskHeader isOpen={isOpen} />
          </AccordionTrigger>
          <AccordionContent>
            <CompletedTaskList />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
};

export default CompletedTaskSection;
