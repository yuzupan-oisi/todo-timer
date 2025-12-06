'use client'

import React from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

type TimerDisplayProps = {
  elapsedTime: number
  timerState: 'idle' | 'running' | 'paused'
  manualInput: string
  onManualTimeChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  onManualTimeSubmit: () => void
}

// 秒を HH:MM:SS 形式にフォーマットするヘルパー関数
const formatTime = (totalSeconds: number) => {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return [hours, minutes, seconds]
    .map((val) => val.toString().padStart(2, '0'))
    .join(':')
}

const TimerDisplay: React.FC<TimerDisplayProps> = ({
  elapsedTime,
  timerState,
  manualInput,
  onManualTimeChange,
  onManualTimeSubmit,
}) => {
  return (
    <div className="flex flex-col items-center justify-center space-y-4 rounded-lg bg-muted p-6">
      <div className="text-6xl font-bold tracking-tighter">
        {formatTime(elapsedTime)}
      </div>
      {timerState !== 'running' && (
        <div className="flex w-full max-w-sm items-center space-x-2">
          <Input
            type="text"
            placeholder="例: 1:25:00"
            value={manualInput}
            onChange={onManualTimeChange}
            className="flex-1"
          />
          <Button onClick={onManualTimeSubmit}>更新</Button>
        </div>
      )}
    </div>
  )
}

export default TimerDisplay