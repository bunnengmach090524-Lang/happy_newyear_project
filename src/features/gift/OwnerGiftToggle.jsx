import { useTranslation } from 'react-i18next'

/**
 * Owner-only switch that attaches ?gift=1 to generated share links.
 * Visible only after this browser has opened the site once with ?owner=1
 * (the unlock is remembered in localStorage). The switch itself defaults to
 * off on every visit.
 */
export default function OwnerGiftToggle({ checked = false, onChange }) {
  const { t } = useTranslation()

  return (
    <div className="mt-5 rounded-2xl border border-dashed border-gold/55 bg-night-deep/60 p-3.5 text-left sm:p-4">
      <div className="flex flex-col items-center gap-2.5 sm:flex-row sm:justify-center sm:gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={() => onChange?.(!checked)}
          className="inline-flex min-h-[44px] items-center gap-3 rounded-full px-1 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <span
            aria-hidden="true"
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200 ${
              checked ? 'border-gold bg-gold/90' : 'border-paper/30 bg-paper/20'
            }`}
          >
            <span
              className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-paper shadow-md transition-all duration-200 ${
                checked ? 'left-[26px]' : 'left-1'
              }`}
            />
          </span>
          <span className="inline-flex items-center gap-2 text-sm font-bold text-gold-soft sm:text-base">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5 shrink-0 text-lotus-soft"
              aria-hidden="true"
            >
              <rect x="3" y="8" width="18" height="13" rx="2" />
              <path d="M12 8v13M3 12h18" strokeLinecap="round" />
              <path
                d="M12 8S10.6 3.6 8.2 3.6 5.6 6 7 7.4 12 8 12 8Zm0 0s1.4-4.4 3.8-4.4S18.4 6 17 7.4 12 8 12 8Z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {t('gift.ownerToggle')}
          </span>
        </button>
      </div>

      <p className="mx-auto mt-1.5 max-w-md text-center text-[11px] leading-relaxed text-paper/70 sm:text-xs">
        {checked ? t('gift.ownerHintOn') : t('gift.ownerHintOff')}
      </p>
    </div>
  )
}
