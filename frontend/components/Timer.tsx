'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Task, Category, TASK_STATUS } from '@/lib/types'
import { useApi } from '@/hooks/use-api'
import TimerDisplay from './TimerDisplay'
import TimerControls from './TimerControls'
import CurrentTaskDisplay from './CurrentTaskDisplay'

type TimerProps = {
  selectedTask: Task | null
  onTaskUpdate: (updatedTask: Task) => void
  categories: Category[]
}

type TimerState = 'idle' | 'running' | 'paused'

// 秒数を "HH:MM:SS" 形式の文字列から合計秒数に変換する
const parseTimeToSeconds = (timeStr: string): number => {
  const parts = timeStr.split(':').map(Number)
  let seconds = 0
  if (parts.length === 3) {
    // HH:MM:SS
    seconds = parts[0] * 3600 + parts[1] * 60 + parts[2]
  } else if (parts.length === 2) {
    // MM:SS
    seconds = parts[0] * 60 + parts[1]
  } else if (parts.length === 1) {
    // SS
    seconds = parts[0]
  }
  return isNaN(seconds) ? 0 : seconds
}

const Timer: React.FC<TimerProps> = ({
  selectedTask,
  onTaskUpdate,
  categories,
}) => {
  const { patch, put, error } = useApi()
  const [timerState, setTimerState] = useState<TimerState>('idle')
  const [elapsedTime, setElapsedTime] = useState(0)
  const [manualInput, setManualInput] = useState('')

  // selectedTaskが変更されたときの処理
  useEffect(() => {
    if (selectedTask) {
      setElapsedTime(selectedTask.elapsed_time)
      switch (selectedTask.status) {
        case TASK_STATUS.DOING:
          setTimerState('running')
          break
        case TASK_STATUS.PAUSED:
          setTimerState('paused')
          break
        default:
          setTimerState('idle')
          break
      }
    } else {
      setTimerState('idle')
      setElapsedTime(0)
    }
  }, [selectedTask])

  // タイマーの実行処理
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    if (timerState === 'running') {
      interval = setInterval(() => {
        setElapsedTime((prev) => prev + 1)
      }, 1000)
    }
    return () => {
      if (interval) {
        clearInterval(interval)
      }
    }
  }, [timerState])

  const handleApiCall = useCallback(
    async (apiCall: Promise<Task | null>) => {
      const updatedTask = await apiCall
      if (updatedTask) {
        onTaskUpdate(updatedTask)
      }
      if (error) {
        // TODO: Display error message to the user
        console.error(error)
      }
    },
    [onTaskUpdate, error],
  )

  const handleStartTimer = useCallback(() => {
    if (!selectedTask) return
    handleApiCall(patch(`/api/tasks/${selectedTask.id}/start`, {}))
  }, [selectedTask, handleApiCall, patch])

  const handleStopTimer = useCallback(() => {
    if (!selectedTask) return
    handleApiCall(patch(`/api/tasks/${selectedTask.id}/stop`, {}))
  }, [selectedTask, handleApiCall, patch])

  const handleCompleteTimer = useCallback(() => {
    if (!selectedTask) return
    handleApiCall(patch(`/api/tasks/${selectedTask.id}/complete`, {}))
  }, [selectedTask, handleApiCall, patch])

  const handleManualTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setManualInput(e.target.value)
  }

  const handleManualTimeSubmit = useCallback(() => {
    if (!selectedTask) return
    const total_duration_seconds = parseTimeToSeconds(manualInput)
    handleApiCall(
      put(`/api/tasks/${selectedTask.id}/duration`, { total_duration_seconds }),
    )
    setManualInput('')
  }, [selectedTask, manualInput, handleApiCall, put])

  return (
    <div className="space-y-4">
      <CurrentTaskDisplay task={selectedTask} categories={categories} />
      <TimerDisplay
        elapsedTime={elapsedTime}
        timerState={timerState}
        manualInput={manualInput}
        onManualTimeChange={handleManualTimeChange}
        onManualTimeSubmit={handleManualTimeSubmit}
      />
      <TimerControls
        timerState={timerState}
        onStart={handleStartTimer}
        onStop={handleStopTimer}
        onComplete={handleCompleteTimer}
      />
    </div>
  )
}

export default Timer
