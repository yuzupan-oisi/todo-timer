'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Task, Category, TASK_STATUS } from '@/lib/types'
import { useApi } from '@/hooks/use-api'
import TimerDisplay from './TimerDisplay'
import TimerControls from './TimerControls'
import CurrentTaskDisplay from './CurrentTaskDisplay'
import { cn } from '@/lib/utils'

type TimerProps = {
  selectedTask: Task | null
  onTaskUpdate: (updatedTask: Task) => void
  categories: Category[]
}

type TimerState = 'idle' | 'running' | 'paused'

const Timer: React.FC<TimerProps> = ({
  selectedTask,
  onTaskUpdate,
  categories,
}) => {
  const { patch, error } = useApi()
  const [timerState, setTimerState] = useState<TimerState>('idle')
  const [elapsedTime, setElapsedTime] = useState(0) // DBと同期している時間
  const [displayTime, setDisplayTime] = useState(0) // UI表示用の時間

  // selectedTaskが変更されたら、elapsedTime と displayTime をリセット
  useEffect(() => {
    if (selectedTask) {
      setElapsedTime(selectedTask.elapsed_time)
      setDisplayTime(selectedTask.elapsed_time)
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
      setDisplayTime(0)
    }
  }, [selectedTask])

  // タイマー実行中は elapsedTime と displayTime の両方を更新
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    if (timerState === 'running') {
      interval = setInterval(() => {
        setElapsedTime((prev) => prev + 1)
        setDisplayTime((prev) => prev + 1) // 表示も同期させる
      }, 1000)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [timerState])

  const handleApiCall = useCallback(
    async (apiCall: Promise<Task | null>) => {
      const updatedTask = await apiCall
      if (updatedTask) {
        onTaskUpdate(updatedTask)
      }
    },
    [onTaskUpdate],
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

  // UIからの時間変更は displayTime のみ更新
  const handleDisplayTimeChange = (newTime: number) => {
    // タイマー実行中は調整不可
    if (timerState === 'running') return
    setDisplayTime(newTime)
  }

  // displayTime の変更をデバウンスしてAPIを呼び出す
  useEffect(() => {
    // 最初のレンダリング時や、値がDBと同期しているとき、またはタイマー実行中はadjust_timeを呼ばない
    if (
      !selectedTask ||
      displayTime === selectedTask.elapsed_time ||
      timerState === 'running'
    ) {
      return
    }

    const handler = setTimeout(() => {
      const durationChange = displayTime - selectedTask.elapsed_time

      if (durationChange !== 0) {
        handleApiCall(
          patch(`/api/tasks/${selectedTask.id}/adjust_time`, {
            duration_seconds_change: durationChange,
          }),
        )
      }
    }, 1000) // 1秒のデバウンス

    return () => {
      clearTimeout(handler)
    }
  }, [displayTime, selectedTask, handleApiCall, patch, timerState])

  return (
    <div className={cn('space-y-4', { 'opacity-50': !selectedTask })}>
      <CurrentTaskDisplay task={selectedTask} categories={categories} />
      <TimerDisplay
        elapsedTime={displayTime}
        timerState={timerState}
        onTimeAdjust={handleDisplayTimeChange}
      />
      <TimerControls
        timerState={timerState}
        onStart={handleStartTimer}
        onStop={handleStopTimer}
        onComplete={handleCompleteTimer}
        isTaskSelected={!!selectedTask}
      />
    </div>
  )
}

export default Timer
