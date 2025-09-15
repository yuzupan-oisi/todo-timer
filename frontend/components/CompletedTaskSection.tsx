'use client';

import React from 'react';
import CompletedTaskHeader from './CompletedTaskHeader';
import CompletedTaskList from './CompletedTaskList';

const CompletedTaskSection = () => (
  <div className="border border-gray-700 p-2 ml-12 mt-2">
    <p>CompletedTaskSection</p>
    <CompletedTaskHeader />
    <CompletedTaskList />
  </div>
);

export default CompletedTaskSection;
