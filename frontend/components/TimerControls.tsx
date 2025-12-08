'use client'

import React from 'react'
import { IconButton } from '@/components/ui/icon-button'

type TimerControlsProps = {
  timerState: 'idle' | 'running' | 'paused'
  onStart: () => void
  onStop: () => void
  onComplete: () => void
  isTaskSelected: boolean
}

const TimerControls: React.FC<TimerControlsProps> = ({
  timerState,
  onStart,
  onStop,
  onComplete,
  isTaskSelected,
}) => {
  return (
    <div className="flex items-center justify-center gap-4">
      {timerState === 'running' ? (
        <IconButton
          iconName="pause"
          iconSize="lg"
          onClick={onStop}
          variant="default"
          aria-label="Stop timer"
          disabled={!isTaskSelected}
        />
      ) : (
        <IconButton
          iconName="play_arrow"
          iconSize="lg"
          onClick={onStart}
          variant="default"
          aria-label="Start timer"
          disabled={!isTaskSelected}
        />
      )}
      <IconButton
        iconName="check"
        iconSize="lg"
        onClick={onComplete}
        variant="default"
        aria-label="Complete task"
        disabled={!isTaskSelected}
      />
    </div>
  )
}

export default TimerControls
