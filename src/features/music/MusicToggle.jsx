import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MEDIA_CONFIG } from '../../config/media.config'
import {
  classifyMediaRef,
  getCloudinaryAudioUrl,
  isCloudinaryConfigured,
  resolveMediaUrl,
} from '../../services/cloudinary'

/**
 * Resolve the single configured background-music reference into playable URLs.
 * The music source is managed in src/config/media.config.js and replaces the
 * old public/audio/new-year.mp3 lookup. An empty/missing reference yields no
 * candidates, so the toggle shows the gentle "music unavailable" status.
 */
function getAudioCandidates() {
  const ref = MEDIA_CONFIG.music
  const kind = classifyMediaRef(ref)
  if (kind === 'empty') return []

  if (kind === 'cloudinary') {
    if (!isCloudinaryConfigured()) return []
    const cloudUrl = getCloudinaryAudioUrl(ref.trim())
    return cloudUrl ? [cloudUrl] : []
  }

  // Direct https URL or a file shipped in /public.
  const directUrl = resolveMediaUrl(ref, 'video')
  return directUrl ? [directUrl] : []
}

export default function MusicToggle({ onStatusChange, controlRef }) {
  const { t } = useTranslation()
  const audioRef = useRef(null)
  const resolvedSrcRef = useRef('')
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.src = ''
        audioRef.current = null
      }
    }
  }, [])

  const notify = (key) => {
    onStatusChange?.(key)
  }

  const ensureAudio = () => {
    if (audioRef.current) return audioRef.current
    const audio = new Audio()
    audio.loop = true
    audio.preload = 'none'
    // No crossOrigin attribute: music is playback-only (never drawn to canvas),
    // and this keeps arbitrary third-party URLs working without CORS headers.
    audio.volume = 0.55
    audio.addEventListener('error', () => {
      resolvedSrcRef.current = ''
      setIsPlaying(false)
      setIsLoading(false)
      notify('music.missing')
    })
    audio.addEventListener('pause', () => {
      setIsPlaying(false)
    })
    audio.addEventListener('play', () => {
      setIsPlaying(true)
      setIsLoading(false)
    })
    audioRef.current = audio
    return audio
  }

  const checkAudioAvailable = async (url) => {
    try {
      const response = await fetch(url, { method: 'HEAD', cache: 'no-store' })
      if (!response.ok) return false
      const contentType = (response.headers.get('content-type') || '').toLowerCase()
      // Guard against Vite / SPA dev servers returning index.html with HTTP 200.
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

  const resolvePlayableSource = async () => {
    const candidates = getAudioCandidates()
    for (const url of candidates) {
      const ok = await checkAudioAvailable(url)
      if (ok) return url
    }
    return ''
  }

  // Expose imperative controls so fireworks can pause/resume background music.
  useEffect(() => {
    if (!controlRef) return
    controlRef.current = {
      pause() {
        const audio = audioRef.current
        const wasPlaying = !!audio && !audio.paused
        if (wasPlaying) {
          audio.pause()
          setIsPlaying(false)
          notify('music.paused')
        }
        return wasPlaying
      },
      async resume() {
        const audio = ensureAudio()
        if (!audio) return false

        if (!resolvedSrcRef.current) {
          const foundUrl = await resolvePlayableSource()
          if (!foundUrl) return false
          audio.src = foundUrl
          resolvedSrcRef.current = foundUrl
        }

        try {
          await audio.play()
          setIsPlaying(true)
          notify('music.playing')
          return true
        } catch (error) {
          console.error('[music] resume() failed', error)
          return false
        }
      },
      isPlaying() {
        const audio = audioRef.current
        return !!audio && !audio.paused
      },
    }
    return () => {
      if (controlRef) controlRef.current = null
    }
  })

  const handleToggle = async () => {
    const audio = ensureAudio()

    if (isPlaying) {
      audio.pause()
      setIsPlaying(false)
      notify('music.paused')
      return
    }

    setIsLoading(true)
    notify('music.loading')

    if (!resolvedSrcRef.current) {
      const foundUrl = await resolvePlayableSource()
      if (!foundUrl) {
        setIsLoading(false)
        setIsPlaying(false)
        notify('music.missing')
        return
      }
      audio.src = foundUrl
      resolvedSrcRef.current = foundUrl
    }

    try {
      await audio.play()
      setIsPlaying(true)
      notify('music.playing')
    } catch {
      setIsPlaying(false)
      notify('music.error')
    } finally {
      setIsLoading(false)
    }
  }

  const label = isPlaying ? t('music.pause') : t('music.play')

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isLoading}
      aria-pressed={isPlaying}
      aria-label={label}
      title={label}
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition sm:px-3.5 sm:text-sm ${
        isPlaying
          ? 'border-lotus bg-lotus/25 text-paper shadow-sm shadow-lotus/25 hover:bg-lotus/35'
          : 'border-gold/45 bg-night-soft/80 text-gold-soft hover:border-gold hover:bg-night-soft'
      } disabled:cursor-wait disabled:opacity-75`}
    >
      {isPlaying ? (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
          <rect x="6" y="5" width="4" height="14" rx="1" />
          <rect x="14" y="5" width="4" height="14" rx="1" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
          <path d="M8 5.5v13l10.5-6.5L8 5.5Z" />
        </svg>
      )}
      <span className="hidden sm:inline">{label}</span>
    </button>
  )
}
