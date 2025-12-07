'use client'

import React from 'react'
import { IconButton } from '@/components/ui/icon-button'

type TimePartProps = {
  value: string
  onIncrement: () => void
  onDecrement: () => void
  isDisabled: boolean
}

const TimePart: React.FC<TimePartProps> = ({
  value,
  onIncrement,
  onDecrement,
  isDisabled,
}) => (
  <div className="flex flex-col items-center gap-1">
    <IconButton
      iconName="keyboard_arrow_up"
      className="z-10 w-full"
      onClick={onIncrement}
      disabled={isDisabled}
      aria-label="Increment time"
    />
    <span className="text-6xl font-bold tabular-nums">{value}</span>
    <IconButton
      iconName="keyboard_arrow_down"
      className="z-10 w-full"
      onClick={onDecrement}
      disabled={isDisabled}
      aria-label="Decrement time"
    />
  </div>
)

const Colon = () => (
  <div className="flex flex-col items-center justify-center px-2">
    <div className="h-10" /> {/* Adjusted for IconButton height */}
    <span className="text-6xl font-bold">:</span>
    <div className="h-10" /> {/* Adjusted for IconButton height */}
  </div>
)

type TimerDisplayProps = {
  elapsedTime: number
  timerState: 'idle' | 'running' | 'paused'
  onTimeAdjust: (newElapsedTime: number) => void // 新しいProp
}

const TimerDisplay: React.FC<TimerDisplayProps> = ({
  elapsedTime,
  timerState,
  onTimeAdjust,
}) => {
  const hours = Math.floor(elapsedTime / 3600)
  const minutes = Math.floor((elapsedTime % 3600) / 60)
  const seconds = elapsedTime % 60

  const handleHourChange = (amount: number) => {
    let newHours = hours + amount
    if (newHours < 0) newHours = 0
    onTimeAdjust(newHours * 3600 + minutes * 60 + seconds)
  }

  const handleMinuteChange = (amount: number) => {
    let newMinutes = minutes + amount
    let newElapsedTime = hours * 3600 + newMinutes * 60 + seconds
    if (newElapsedTime < 0) newElapsedTime = 0
    onTimeAdjust(newElapsedTime)
  }

  const handleSecondChange = (amount: number) => {
    let newSeconds = seconds + amount
    let newElapsedTime = hours * 3600 + minutes * 60 + newSeconds
    if (newElapsedTime < 0) newElapsedTime = 0
    onTimeAdjust(newElapsedTime)
  }

  const isAdjustDisabled = timerState === 'running'

  return (
    <div className="border-border flex items-center justify-center rounded-lg border bg-muted p-2">
      <TimePart
        value={hours.toString().padStart(2, '0')}
        onIncrement={() => handleHourChange(1)}
        onDecrement={() => handleHourChange(-1)}
        isDisabled={isAdjustDisabled}
      />
      <Colon />
      <TimePart
        value={minutes.toString().padStart(2, '0')}
        onIncrement={() => handleMinuteChange(1)}
        onDecrement={() => handleMinuteChange(-1)}
        isDisabled={isAdjustDisabled}
      />
      <Colon />
      <TimePart
        value={seconds.toString().padStart(2, '0')}
        onIncrement={() => handleSecondChange(1)}
        onDecrement={() => handleSecondChange(-1)}
        isDisabled={isAdjustDisabled}
      />
    </div>
  )
}

export default TimerDisplay
