'use client'

import React from 'react'
import { IconButton } from '@/components/ui/icon-button'

type TimerControlsProps = {
  timerState: 'idle' | 'running' | 'paused'
  onStart: () => void
  onStop: () => void
  onComplete: () => void
}

const TimerControls: React.FC<TimerControlsProps> = ({
  timerState,
  onStart,
  onStop,
  onComplete,
}) => {
  return (
    <div className="flex items-center justify-center gap-4">
      {timerState === 'running' ? (
        <IconButton
          iconName="pause"
          iconSize="lg"
          onClick={onStop}
          variant="outline"
          aria-label="Stop timer"
        />
      ) : (
        <IconButton
          iconName="play_arrow"
          iconSize="lg"
          onClick={onStart}
          variant="default"
          aria-label="Start timer"
        />
      )}
      <IconButton
        iconName="check"
        iconSize="lg"
        onClick={onComplete}
        variant="secondary"
        aria-label="Complete task"
      />
    </div>
  )
}

export default TimerControls
