'use client'

import React from 'react'
import { Button } from '@/components/ui/button'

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
        <Button
          onClick={onStop}
          variant="outline"
          className="w-24"
          aria-label="Stop timer"
        >
          停止
        </Button>
      ) : (
        <Button
          onClick={onStart}
          variant="default"
          className="w-24"
          aria-label="Start timer"
        >
          開始
        </Button>
      )}
      <Button
        onClick={onComplete}
        variant="secondary"
        className="w-24"
        aria-label="Complete task"
      >
        完了
      </Button>
    </div>
  )
}

export default TimerControls
