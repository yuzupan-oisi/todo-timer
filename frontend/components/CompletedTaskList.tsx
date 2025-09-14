'use client';

import React from 'react';
import CompletedTaskItem from './CompletedTaskItem';

const CompletedTaskList = () => (
  <div className="border border-gray-700 p-2 ml-16 mt-2">
    <p>CompletedTaskList</p>
    <CompletedTaskItem />
  </div>
);

export default CompletedTaskList;
