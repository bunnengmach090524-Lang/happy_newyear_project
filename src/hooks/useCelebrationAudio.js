import { useCallback, useEffect, useRef, useState } from 'react'
import { MEDIA_CONFIG } from '../config/media.config'
import {
  classifyMediaRef,
  getCloudinaryAudioUrl,
  isCloudinaryConfigured,
  resolveMediaUrl,
} from '../services/cloudinary'

function getAudioCandidates(ref) {
  const kind = classifyMediaRef(ref)
  if (kind === 'empty') return []
  if (kind === 'cloudinary') {
    if (!isCloudinaryConfigured()) return []
    const url = getCloudinaryAudioUrl(ref.trim())
    return url ? [url] : []
  }
  const directUrl = resolveMediaUrl(ref, 'video')
  return directUrl ? [directUrl] : []
}

function getCountdownMusicCandidates() {
  // Prefer the explicit countdownMusic key; fall back to legacy `music`.
  const primary = getAudioCandidates(MEDIA_CONFIG.countdownMusic)
  if (primary.length > 0) return primary
  return getAudioCandidates(MEDIA_CONFIG.music)
}

function getFireworksSoundCandidates() {
  return getAudioCandidates(MEDIA_CONFIG.fireworksSound)
}

async function checkAudioAvailable(url) {
  try {
    const response = await fetch(url, { method: 'HEAD', cache: 'no-store' })
    if (!response.ok) return false
    const contentType = (response.headers.get('content-type') || '').toLowerCase()
    if (contentType.includes('text/html') || contentType.includes('application/json')) {
      return false
    }
    return (
      contentType === '' ||
      contentType.startsWith('audio/') ||
      contentType.startsWith('video/') ||
      contentType.includes('octet-stream')
    )
  } catch {
    return false
  }
}

async function resolvePlayableSource(candidates) {
  for (const url of candidates) {
    // eslint-disable-next-line no-await-in-loop
    const ok = await checkAudioAvailable(url)
    if (ok) return url
  }
  return ''
}

/**
 * Coordinates the countdown music and fireworks sound so they never overlap.
 *
 * Rules (see product spec):
 * - Music button plays/pauses the countdown song (loop).
 * - When fireworks start: remember if music was playing, pause it, play
 *   fireworks sound (loop). Blocked autoplay => expose `fireworksSoundBlocked`.
 * - When fireworks stop (auto-end, or user closes): stop fireworks sound and
 *   resume music from the same position ONLY if it was playing before.
 * - Reduced-motion skips animation => resume music immediately (no sound).
 * - Empty/missing/failed fireworks sound => fireworks still work silently.
 */
export function useCelebrationAudio({ fireworksActive, reducedMotion }) {
  const musicRef = useRef(null)
  const fireworksRef = useRef(null)
  const musicResolvedSrcRef = useRef('')
  const fireworksResolvedSrcRef = useRef('')
  const wasMusicPlayingBeforeFireworksRef = useRef(false)
  const fireworksSessionRef = useRef(0) // guards stale async play() calls
  const suspendingForFireworksRef = useRef(false)

  const [isMusicPlaying, setIsMusicPlaying] = useState(false)
  const [isMusicLoading, setIsMusicLoading] = useState(false)
  const [musicStatusKey, setMusicStatusKey] = useState('')
  const [fireworksSoundBlocked, setFireworksSoundBlocked] = useState(false)

  const fireworksActiveRef = useRef(fireworksActive)
  const reducedMotionRef = useRef(reducedMotion)
  useEffect(() => {
    fireworksActiveRef.current = fireworksActive
  }, [fireworksActive])
  useEffect(() => {
    reducedMotionRef.current = reducedMotion
  }, [reducedMotion])

  const notify = useCallback((key) => {
    setMusicStatusKey(key)
  }, [])

  const clearMusicStatus = useCallback(() => {
    setMusicStatusKey('')
  }, [])

  const ensureMusic = useCallback(() => {
    if (musicRef.current) return musicRef.current
    const audio = new Audio()
    audio.loop = true
    audio.preload = 'none'
    audio.volume = 0.55
    audio.addEventListener('play', () => {
      setIsMusicPlaying(true)
      setIsMusicLoading(false)
    })
    audio.addEventListener('pause', () => {
      // Ignore pauses caused by the fireworks handoff; the UI state is managed
      // by the coordination effect so the button reflects the user's intent.
      if (suspendingForFireworksRef.current) return
      setIsMusicPlaying(false)
    })
    audio.addEventListener('error', () => {
      musicResolvedSrcRef.current = ''
      setIsMusicPlaying(false)
      setIsMusicLoading(false)
      setMusicStatusKey('music.missing')
    })
    musicRef.current = audio
    return audio
  }, [])

  const ensureFireworksSound = useCallback(() => {
    if (fireworksRef.current) return fireworksRef.current
    const audio = new Audio()
    audio.loop = true
    audio.preload = 'none'
    audio.volume = 0.8
    // On error, fail silently (fireworks must still work).
    audio.addEventListener('error', () => {
      fireworksResolvedSrcRef.current = ''
      // Silence: do not surface an error to the user.
    })
    fireworksRef.current = audio
    return audio
  }, [])

  const stopFireworksSound = useCallback(() => {
    fireworksSessionRef.current += 1
    const audio = fireworksRef.current
    if (audio) {
      try {
        audio.pause()
      } catch {
        // ignore
      }
      try {
        audio.currentTime = 0
      } catch {
        // ignore (non-seekable source)
      }
    }
    setFireworksSoundBlocked(false)
  }, [])

  const playFireworksSound = useCallback(async () => {
    const session = ++fireworksSessionRef.current
    const audio = ensureFireworksSound()

    // Clean restart (no overlap).
    try {
      audio.pause()
    } catch {
      // ignore
    }
    try {
      audio.currentTime = 0
    } catch {
      // ignore
    }

    if (!fireworksResolvedSrcRef.current) {
      const candidates = getFireworksSoundCandidates()
      if (candidates.length === 0) {
        // No configured sound: silent, no error.
        return
      }
      const foundUrl = await resolvePlayableSource(candidates)
      if (session !== fireworksSessionRef.current) return
      if (!foundUrl) {
        // Unavailable: silent, no error.
        return
      }
      fireworksResolvedSrcRef.current = foundUrl
      audio.src = foundUrl
    }

    if (session !== fireworksSessionRef.current) return

    try {
      await audio.play()
      if (session !== fireworksSessionRef.current) {
        // A newer session took over; stop this one.
        try {
          audio.pause()
        } catch {
          // ignore
        }
        return
      }
      setFireworksSoundBlocked(false)
    } catch {
      if (session !== fireworksSessionRef.current) return
      // Autoplay blocked (common at midnight) or other failure: show tap button,
      // but never break fireworks.
      setFireworksSoundBlocked(true)
    }
  }, [ensureFireworksSound])

  const resumeMusicIfNeeded = useCallback(async () => {
    if (!wasMusicPlayingBeforeFireworksRef.current) return
    wasMusicPlayingBeforeFireworksRef.current = false
    const audio = ensureMusic()
    if (!audio.paused) return

    // If the user intended music to play after fireworks but no source was loaded
    // yet (they toggled during fireworks before ever playing), resolve it now.
    if (!musicResolvedSrcRef.current) {
      const foundUrl = await resolvePlayableSource(getCountdownMusicCandidates())
      if (!foundUrl) {
        setIsMusicPlaying(false)
        setMusicStatusKey('music.missing')
        return
      }
      audio.src = foundUrl
      musicResolvedSrcRef.current = foundUrl
    }

    try {
      await audio.play()
      setIsMusicPlaying(true)
      setMusicStatusKey('music.playing')
    } catch {
      // Resume blocked/failed. Keep it off, no crash.
      setIsMusicPlaying(false)
    }
  }, [ensureMusic])

  // Coordinate with fireworks visibility.
  useEffect(() => {
    if (fireworksActive) {
      if (reducedMotion) {
        // Animation skipped: no fireworks sound, keep music playing.
        stopFireworksSound()
        void resumeMusicIfNeeded()
        return
      }

      // Remember music state at the moment fireworks start.
      const music = musicRef.current
      const wasPlaying = Boolean(music && !music.paused)
      wasMusicPlayingBeforeFireworksRef.current = wasPlaying

      if (wasPlaying) {
        try {
          suspendingForFireworksRef.current = true
          music.pause()
        } catch {
          // ignore
        } finally {
          suspendingForFireworksRef.current = false
        }
        setIsMusicPlaying(false)
        setMusicStatusKey('music.paused')
      }

      void playFireworksSound()
      return
    }

    // Fireworks not active: stop sound and resume music if it was playing before.
    stopFireworksSound()
    void resumeMusicIfNeeded()
  }, [fireworksActive, reducedMotion, playFireworksSound, stopFireworksSound, resumeMusicIfNeeded])

  const toggleMusic = useCallback(async () => {
    const audio = ensureMusic()
    const fireworksBlocking = fireworksActiveRef.current && !reducedMotionRef.current

    // While fireworks (with sound) are active, don't overlap sounds.
    // Record the user's intent for when fireworks end.
    if (fireworksBlocking) {
      if (wasMusicPlayingBeforeFireworksRef.current) {
        // User wants music off after fireworks.
        wasMusicPlayingBeforeFireworksRef.current = false
        setIsMusicPlaying(false)
        notify('music.paused')
      } else {
        // User wants music to resume after fireworks.
        wasMusicPlayingBeforeFireworksRef.current = true
        setIsMusicPlaying(true)
        notify('music.playing')
      }
      return
    }

    if (!audio.paused) {
      audio.pause()
      setIsMusicPlaying(false)
      notify('music.paused')
      // User explicitly paused: do not auto-resume after fireworks.
      wasMusicPlayingBeforeFireworksRef.current = false
      return
    }

    setIsMusicLoading(true)
    notify('music.loading')

    if (!musicResolvedSrcRef.current) {
      const foundUrl = await resolvePlayableSource(getCountdownMusicCandidates())
      if (!foundUrl) {
        setIsMusicLoading(false)
        setIsMusicPlaying(false)
        notify('music.missing')
        return
      }
      audio.src = foundUrl
      musicResolvedSrcRef.current = foundUrl
    }

    try {
      await audio.play()
      setIsMusicPlaying(true)
      notify('music.playing')
    } catch {
      setIsMusicPlaying(false)
      notify('music.error')
    } finally {
      setIsMusicLoading(false)
    }
  }, [ensureMusic, notify])

  // Called by the "Tap for sound" button (user gesture) to unlock/play fireworks sound.
  const unlockFireworksSound = useCallback(async () => {
    if (!fireworksActive || reducedMotion) return
    // Reset resolved src attempt is not needed; just try playing again.
    await playFireworksSound()
  }, [fireworksActive, reducedMotion, playFireworksSound])

  // Cleanup on unmount.
  useEffect(() => {
    return () => {
      fireworksSessionRef.current += 1
      const music = musicRef.current
      if (music) {
        music.pause()
        music.src = ''
        musicRef.current = null
      }
      const fx = fireworksRef.current
      if (fx) {
        fx.pause()
        fx.src = ''
        fireworksRef.current = null
      }
    }
  }, [])

  return {
    isMusicPlaying,
    isMusicLoading,
    toggleMusic,
    musicStatusKey,
    clearMusicStatus,
    fireworksSoundBlocked,
    unlockFireworksSound,
  }
}

export default useCelebrationAudio
