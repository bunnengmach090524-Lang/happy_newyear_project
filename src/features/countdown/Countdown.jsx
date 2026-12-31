import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useCountdown } from './useCountdown'
import { KbachDivider, LotusEmblem } from '../../components/ui/Ornament'

const UNIT_KEYS = ['days', 'hours', 'minutes', 'seconds']

export default function Countdown({
  onMidnight,
  fireworksActive,
  reducedMotion,
  onToggleFireworks,
  fireworksSoundBlocked,
  onUnlockFireworksSound,
}) {
  const { t } = useTranslation()
  const { isArrived, progress, units } = useCountdown()
  const triggeredRef = useRef(false)

  useEffect(() => {
    if (isArrived && !triggeredRef.current) {
      triggeredRef.current = true
      onMidnight?.()
    }
  }, [isArrived, onMidnight])

  return (
    <section id="countdown" className="scroll-mt-24 space-y-6 text-center">
      <div className="space-y-3">
        <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-gold/40 bg-night-soft/75 px-4 py-1.5 text-xs font-medium text-gold-soft shadow-sm backdrop-blur-sm sm:text-sm">
          <span className="h-2 w-2 rounded-full bg-lotus animate-gentle-pulse" aria-hidden="true" />
          <span>{t('countdown.timezone')}</span>
          <span className="text-gold/40" aria-hidden="true">•</span>
          <span className="text-paper/85">{t('countdown.targetDate')}</span>
        </div>

        <h1 className="font-title bg-gradient-to-b from-paper via-gold-soft to-gold bg-clip-text text-3xl tracking-wide text-transparent sm:text-5xl">
          {isArrived ? t('arrived') : t('title')}
        </h1>

        <p className="mx-auto max-w-xl text-sm text-paper/80 sm:text-base">
          {isArrived ? t('countdown.arrivedSubtitle') : t('countdown.subtitle')}
        </p>
      </div>

      <KbachDivider />

      {isArrived ? (
        <div className="relative overflow-hidden rounded-3xl border border-gold/60 bg-gradient-to-br from-night-soft/95 via-lotus/20 to-night-deep/95 px-6 py-10 shadow-2xl shadow-lotus/15">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-night/70 animate-float-slow">
            <LotusEmblem className="h-11 w-11" />
          </div>
          <p className="mb-2 inline-block rounded-full bg-gold/20 px-4 py-1 text-xs font-semibold text-gold-soft sm:text-sm">
            {t('countdown.arrivedBadge')}
          </p>
          <p className="font-title text-3xl text-gold sm:text-5xl">{t('arrived')}</p>
        </div>
      ) : (
        <div className="space-y-5">
          <div
            className="grid grid-cols-4 gap-2 sm:gap-4"
            role="timer"
            aria-live="off"
            aria-atomic="false"
          >
            {UNIT_KEYS.map((key) => {
              const value = units[key]
              const formatted = String(value).padStart(2, '0')
              return (
                <div
                  key={key}
                  className="group relative rounded-t-full rounded-b-2xl border border-gold/45 bg-gradient-to-b from-night-soft/90 via-night/90 to-night-deep/95 px-1.5 pt-7 pb-3.5 shadow-lg shadow-black/30 ring-1 ring-inset ring-paper/10 sm:px-3 sm:pt-10 sm:pb-5"
                >
                  <span
                    aria-hidden="true"
                    className="mx-auto mb-2 block h-1.5 w-1.5 rotate-45 bg-lotus sm:mb-3 sm:h-2 sm:w-2"
                  />
                  <div
                    key={key === 'seconds' ? formatted : `${key}-${formatted}`}
                    className={`text-2xl font-bold tabular-nums text-gold sm:text-5xl ${
                      key === 'seconds' ? 'animate-tick-pop' : ''
                    }`}
                  >
                    {formatted}
                  </div>
                  <div className="mt-1.5 text-[11px] font-medium text-paper/85 sm:text-sm">
                    {t(key)}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mx-auto max-w-md space-y-1.5">
            <div className="flex items-center justify-between text-xs text-paper/70">
              <span>{t('countdown.progressLabel')}</span>
              <span className="tabular-nums font-semibold text-gold-soft">
                {progress.toFixed(1)}%
              </span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-night-deep/90 ring-1 ring-gold/25"
              role="progressbar"
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={t('countdown.progressLabel')}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-lotus via-gold to-gold-soft transition-all duration-700"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col items-center gap-2 pt-1">
        <button
          type="button"
          onClick={onToggleFireworks}
          aria-pressed={fireworksActive}
          className={`inline-flex min-h-11 items-center gap-2.5 rounded-full border px-6 py-2.5 text-sm font-semibold shadow-lg transition active:scale-[0.98] sm:text-base ${
            fireworksActive
              ? 'border-lotus bg-lotus text-paper shadow-lotus/30 hover:bg-lotus/90'
              : 'border-gold/60 bg-gradient-to-r from-gold via-gold-soft to-gold text-night shadow-gold/20 hover:brightness-105'
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-5 w-5 shrink-0"
            aria-hidden="true"
          >
            <path
              d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="12" cy="12" r="2.2" fill="currentColor" />
          </svg>
          <span>{fireworksActive ? t('fireworks.stop') : t('fireworks.preview')}</span>
        </button>

        <p role="status" aria-live="polite" className="min-h-5 text-xs text-paper/75 sm:text-sm">
          {fireworksActive
            ? reducedMotion
              ? t('fireworks.reducedMotion')
              : t('fireworks.running')
            : ''}
        </p>

        {fireworksActive && fireworksSoundBlocked && !reducedMotion && (
          <button
            type="button"
            onClick={onUnlockFireworksSound}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-gold/70 bg-night-soft/90 px-4 py-2 text-xs font-semibold text-gold-soft shadow-sm transition hover:bg-gold/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:text-sm"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
              <path d="M3 10v4a1 1 0 0 0 1 1h2.6L11 19V5L6.6 9H4a1 1 0 0 0-1 1Z" />
              <path d="M15.5 8.5a4 4 0 0 1 0 7M18.2 6a7.5 7.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <span>{t('fireworks.tapForSound')}</span>
          </button>
        )}
      </div>
    </section>
  )
}
