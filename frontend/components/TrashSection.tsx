'use client';

import React from 'react';
import TrashHeader from './TrashHeader';
import TrashList from './TrashList';

const TrashSection = () => (
  <div className="border border-gray-700 p-2 ml-12 mt-2">
    <p>TrashSection</p>
    <TrashHeader />
    <TrashList />
  </div>
);

export default TrashSection;
