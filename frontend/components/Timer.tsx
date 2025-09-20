'use client';

import React from 'react';
import TimerDisplay from './TimerDisplay';
import TimerControls from './TimerControls';

const Timer = () => (
  <div className="space-y-4">
    <TimerDisplay />
    <TimerControls />
  </div>
);

export default Timer;
