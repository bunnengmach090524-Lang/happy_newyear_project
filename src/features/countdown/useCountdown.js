import { useEffect, useState } from 'react'

// Phnom Penh time (UTC+7): exact instant regardless of visitor's local timezone.
export const YEAR_START_MS = new Date('2026-01-01T00:00:00+07:00').getTime()
export const TARGET_MS = new Date('2027-01-01T00:00:00+07:00').getTime()

function computeSnapshot(now) {
  const diffMs = Math.max(0, TARGET_MS - now)
  const totalSeconds = Math.floor(diffMs / 1000)
  const span = TARGET_MS - YEAR_START_MS
  const progress = Math.min(100, Math.max(0, ((now - YEAR_START_MS) / span) * 100))

  return {
    totalSeconds,
    isArrived: diffMs === 0,
    progress,
    units: {
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor(totalSeconds / 3600) % 24,
      minutes: Math.floor(totalSeconds / 60) % 60,
      seconds: totalSeconds % 60,
    },
  }
}

export function useCountdown() {
  const [snapshot, setSnapshot] = useState(() => computeSnapshot(Date.now()))

  useEffect(() => {
    const tick = () => setSnapshot(computeSnapshot(Date.now()))
    // Align updates tightly to the second boundary for crisp countdown ticks.
    let intervalId = null
    const msToNextSecond = 1000 - (Date.now() % 1000)
    const timeoutId = setTimeout(() => {
      tick()
      intervalId = setInterval(tick, 1000)
    }, msToNextSecond)

    return () => {
      clearTimeout(timeoutId)
      if (intervalId) clearInterval(intervalId)
    }
  }, [])

  return snapshot
}
