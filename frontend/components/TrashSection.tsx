'use client';

import React, { useState } from 'react';
import TrashHeader from './TrashHeader';
import TrashList from './TrashList';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const TrashSection = () => {
  const [isOpen, setIsOpen] = useState(false);

  const handleValueChange = (value: string) => {
    setIsOpen(value === 'item-1');
  };

  return (
    <div className="mt-2 border border-gray-700 p-2">
      <Accordion type="single" collapsible onValueChange={handleValueChange}>
        <AccordionItem value="item-1">
          <AccordionTrigger>
            <TrashHeader isOpen={isOpen} />
          </AccordionTrigger>
          <AccordionContent>
            <TrashList />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
};

export default TrashSection;