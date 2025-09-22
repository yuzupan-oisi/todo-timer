'use client';

import React from 'react';
import { IconButton } from '@/components/ui/icon-button';

const TimerControls = () => {
  return (
    <div className="flex justify-center items-center gap-4">
      <IconButton
        iconName="pause"
        iconSize="lg"
        aria-label="Pause timer"
      />
      <IconButton
        iconName="play_arrow"
        iconSize="lg"
        aria-label="Start timer"
      />
    </div>
  );
};

export default TimerControls;