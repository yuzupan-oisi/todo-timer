'use client'

import React from 'react'
import { IconButton } from '@/components/ui/icon-button'

const TimePart = ({ value }: { value: string }) => (
  <div className="flex flex-col items-center gap-1">
    <IconButton iconName="keyboard_arrow_up" className="z-10 w-full" />
    <span className="text-6xl font-bold tabular-nums">{value}</span>
    <IconButton iconName="keyboard_arrow_down" className="z-10 w-full" />
  </div>
)

const Colon = () => (
  <div className="flex flex-col items-center justify-center px-2">
    {/* Spacer for alignment with buttons */}
    <div className="h-6" />
    <span className="text-6xl font-bold">:</span>
    <div className="h-6" />
  </div>
)

const TimerDisplay = () => (
  <div className="border-border flex items-center justify-center border p-2">
    <TimePart value="00" />
    <Colon />
    <TimePart value="00" />
    <Colon />
    <TimePart value="00" />
  </div>
)

export default TimerDisplay
