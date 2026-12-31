import { useCallback, useState } from 'react'
import Navbar from '../components/layout/Navbar'
import Home from '../pages/Home'
import { useCelebrationAudio } from '../hooks/useCelebrationAudio'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

export default function App() {
  const reducedMotion = usePrefersReducedMotion()
  const [fireworksActive, setFireworksActive] = useState(false)

  const handleMidnight = useCallback(() => {
    setFireworksActive(true)
  }, [])

  const handleToggleFireworks = useCallback(() => {
    setFireworksActive((prev) => !prev)
  }, [])

  const handleAutoStopFireworks = useCallback(() => {
    setFireworksActive(false)
  }, [])

  const {
    isMusicPlaying,
    isMusicLoading,
    toggleMusic,
    musicStatusKey,
    clearMusicStatus,
    fireworksSoundBlocked,
    unlockFireworksSound,
  } = useCelebrationAudio({ fireworksActive, reducedMotion })

  return (
    <div className="relative min-h-dvh">
      {/* Decorative subtle starlight backdrop */}
      <div
        aria-hidden="true"
        className="starfield pointer-events-none fixed inset-0 z-0 animate-star-shimmer"
      />
      <Navbar
        musicStatusKey={musicStatusKey}
        onMusicStatusChange={clearMusicStatus}
        isMusicPlaying={isMusicPlaying}
        isMusicLoading={isMusicLoading}
        onToggleMusic={toggleMusic}
      />
      <Home
        fireworksActive={fireworksActive}
        reducedMotion={reducedMotion}
        onMidnight={handleMidnight}
        onToggleFireworks={handleToggleFireworks}
        onAutoStopFireworks={handleAutoStopFireworks}
        fireworksSoundBlocked={fireworksSoundBlocked}
        onUnlockFireworksSound={unlockFireworksSound}
      />
    </div>
  )
}
