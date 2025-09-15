'use client';

import React from 'react';
import TimerDisplay from './TimerDisplay';
import TimerControls from './TimerControls';

const Timer = () => (
  <div className="border border-gray-700 p-2">
    <h3 className="text-gray-200">Timer</h3>
    <TimerDisplay />
    <TimerControls />
  </div>
);

export default Timer;
