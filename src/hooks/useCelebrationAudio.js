import { useCallback, useEffect, useRef } from 'react'
import { MEDIA_CONFIG } from '../config/media.config'
import { classifyMediaRef, isCloudinaryConfigured, resolveMediaUrl } from '../services/cloudinary'

/**
 * Resolve the configured fireworks/celebration sound URL.
 * Prefers an explicit fireworksSound field, then falls back to the fireworks video
 * (Cloudinary serves video audio under /video/upload, and browsers can play mp4 audio).
 */
function resolveCelebrationSoundUrl() {
  const ref = (MEDIA_CONFIG.fireworksSound || MEDIA_CONFIG.video || '').trim()
  const kind = classifyMediaRef(ref)
  if (kind === 'empty') return ''
  if (kind === 'cloudinary') {
    if (!isCloudinaryConfigured()) return ''
    return resolveMediaUrl(ref, 'video')
  }
  return resolveMediaUrl(ref, 'video')
}

const TARGET_VOLUME = 0.85
const FADE_MS = 500

export function useCelebrationAudio() {
  const audioRef = useRef(null)
  const fadeRafRef = useRef(null)
  const playIdRef = useRef(0)

  const cancelFade = useCallback(() => {
    if (fadeRafRef.current) {
      cancelAnimationFrame(fadeRafRef.current)
      fadeRafRef.current = null
    }
  }, [])

  const getAudio = useCallback(() => {
    if (audioRef.current) return audioRef.current
    const audio = new Audio()
    audio.preload = 'auto'
    audio.loop = true
    audio.volume = TARGET_VOLUME
    audio.muted = false
    audio.addEventListener('error', () => {
      const mediaError = audio.error
      console.error('[fireworks-audio] Audio element error', {
        code: mediaError?.code,
        message: mediaError?.message,
        src: audio.currentSrc || audio.src,
      })
    })
    audioRef.current = audio
    return audio
  }, [])

  const resetAudio = useCallback((audio) => {
    audio.pause()
    audio.currentTime = 0
    audio.volume = TARGET_VOLUME
    audio.muted = false
    audio.loop = true
  }, [])

  const stopNow = useCallback(() => {
    playIdRef.current += 1
    cancelFade()
    const audio = audioRef.current
    if (!audio) return
    audio.pause()
    audio.currentTime = 0
    audio.volume = TARGET_VOLUME
    audio.muted = false
    audio.loop = true
  }, [cancelFade])

  const fadeOutAndStop = useCallback(() => {
    const audio = audioRef.current
    if (!audio || audio.paused) {
      stopNow()
      return Promise.resolve(true)
    }

    cancelFade()
    const fadeToken = ++playIdRef.current
    const startVolume = typeof audio.volume === 'number' ? audio.volume : TARGET_VOLUME
    const startTime = performance.now()

    return new Promise((resolve) => {
      const step = (now) => {
        // A new play/stop took over; don't touch audio.
        if (fadeToken !== playIdRef.current) {
          resolve(false)
          return
        }
        const t = Math.min(1, (now - startTime) / FADE_MS)
        audio.volume = Math.max(0, startVolume * (1 - t))
        if (t < 1) {
          fadeRafRef.current = requestAnimationFrame(step)
          return
        }
        audio.pause()
        audio.currentTime = 0
        audio.volume = TARGET_VOLUME
        audio.muted = false
        audio.loop = true
        fadeRafRef.current = null
        resolve(true)
      }
      fadeRafRef.current = requestAnimationFrame(step)
    })
  }, [cancelFade, stopNow])

  /**
   * Play the celebration sound. IMPORTANT: call this directly from a user click
   * handler so the browser treats audio.play() as a user-gesture-initiated action.
   */
  const play = useCallback(() => {
    const url = resolveCelebrationSoundUrl()
    if (!url) {
      console.error('[fireworks-audio] No celebration sound URL resolved', {
        fireworksSound: MEDIA_CONFIG.fireworksSound,
        video: MEDIA_CONFIG.video,
      })
      return Promise.resolve(false)
    }

    const audio = getAudio()

    // Cancel any in-progress fade and restart cleanly (no overlapping sounds).
    playIdRef.current += 1
    cancelFade()
    resetAudio(audio)

    // Only swap src when it actually changes.
    if (audio.src !== url) {
      audio.src = url
      // Ensure settings after src assignment (some browsers reset on src change).
      audio.loop = true
      audio.volume = TARGET_VOLUME
      audio.muted = false
    }

    // Call play() directly (synchronously within the click handler call stack).
    const playPromise = audio.play()
    if (playPromise && typeof playPromise.then === 'function') {
      return playPromise
        .then(() => true)
        .catch((error) => {
          console.error('[fireworks-audio] play() failed', {
            name: error?.name,
            message: error?.message,
            url,
          })
          return false
        })
    }
    return Promise.resolve(true)
  }, [cancelFade, getAudio, resetAudio])

  useEffect(() => {
    return () => {
      playIdRef.current += 1
      cancelFade()
      const audio = audioRef.current
      if (audio) {
        audio.pause()
        audio.src = ''
        audioRef.current = null
      }
    }
  }, [cancelFade])

  return { play, stopNow, fadeOutAndStop }
}
