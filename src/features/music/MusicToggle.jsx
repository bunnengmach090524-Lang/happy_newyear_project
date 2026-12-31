import { useTranslation } from 'react-i18next'

/**
 * Music toggle button. Audio playback is coordinated by `useCelebrationAudio`
 * (see src/hooks/useCelebrationAudio.js) so countdown music and fireworks
 * sound never overlap.
 */
export default function MusicToggle({ isPlaying, isLoading, onToggle }) {
  const { t } = useTranslation()
  const label = isPlaying ? t('music.pause') : t('music.play')

  return (
    <button
      type="button"
      onClick={onToggle}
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
