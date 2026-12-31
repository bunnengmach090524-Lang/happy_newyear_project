import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LotusEmblem } from '../ui/Ornament'
import MusicToggle from '../../features/music/MusicToggle'
import { saveStoredLang } from '../../utils/urlParams'

const LANGUAGES = [
  ['km', 'ភាសាខ្មែរ'],
  ['en', 'English'],
  ['zh', '中文'],
  ['fr', 'Français'],
]

function FlagIcon({ code }) {
  switch (code) {
    case 'km':
      return (
        <svg
          viewBox="0 0 24 16"
          className="h-4 w-6 shrink-0 rounded-[3px] shadow-sm ring-1 ring-black/25"
          aria-hidden="true"
        >
          <rect width="24" height="16" fill="#032EA1" />
          <rect y="4" width="24" height="8" fill="#E00025" />
          <path
            d="M7 11h10v-1H7v1Zm1-1.2h8v-.9H8v.9Zm1-1h1.4V6.7l.5-.7.5.7v2.1h1V5.6l.6-1 .6 1v3.2h1V6.7l.5-.7.5.7v2.1H16v-1h-1v1h-1.2V6.3L12 4.1 10.2 6.3v2.5H9v-1H8v1Z"
            fill="#FFFFFF"
          />
          <rect x="7.5" y="9.8" width="9" height="0.8" fill="#FFFFFF" />
          <rect x="6.5" y="10.6" width="11" height="0.8" fill="#FFFFFF" />
        </svg>
      )
    case 'en':
      return (
        <svg
          viewBox="0 0 24 16"
          className="h-4 w-6 shrink-0 rounded-[3px] shadow-sm ring-1 ring-black/25"
          aria-hidden="true"
        >
          <clipPath id="flag-uk-clip">
            <rect width="24" height="16" rx="1" />
          </clipPath>
          <g clipPath="url(#flag-uk-clip)">
            <rect width="24" height="16" fill="#012169" />
            <path d="M0 0 24 16M24 0 0 16" stroke="#FFFFFF" strokeWidth="3.2" />
            <path d="M0 0 24 16M24 0 0 16" stroke="#C8102E" strokeWidth="1.6" />
            <path d="M12 0v16M0 8h24" stroke="#FFFFFF" strokeWidth="5.2" />
            <path d="M12 0v16M0 8h24" stroke="#C8102E" strokeWidth="3" />
          </g>
        </svg>
      )
    case 'zh':
      return (
        <svg
          viewBox="0 0 24 16"
          className="h-4 w-6 shrink-0 rounded-[3px] shadow-sm ring-1 ring-black/25"
          aria-hidden="true"
        >
          <rect width="24" height="16" fill="#DE2910" />
          <polygon
            points="5,2.4 5.7,4.5 7.9,4.5 6.1,5.8 6.8,7.9 5,6.6 3.2,7.9 3.9,5.8 2.1,4.5 4.3,4.5"
            fill="#FFDE00"
          />
          <circle cx="9.6" cy="2.6" r="0.7" fill="#FFDE00" />
          <circle cx="11.2" cy="4.4" r="0.7" fill="#FFDE00" />
          <circle cx="11.2" cy="6.8" r="0.7" fill="#FFDE00" />
          <circle cx="9.6" cy="8.5" r="0.7" fill="#FFDE00" />
        </svg>
      )
    case 'fr':
    default:
      return (
        <svg
          viewBox="0 0 24 16"
          className="h-4 w-6 shrink-0 rounded-[3px] shadow-sm ring-1 ring-black/25"
          aria-hidden="true"
        >
          <rect width="8" height="16" fill="#002395" />
          <rect x="8" width="8" height="16" fill="#FFFFFF" />
          <rect x="16" width="8" height="16" fill="#ED2939" />
        </svg>
      )
  }
}

export default function Navbar({ musicStatusKey, onMusicStatusChange, musicControlRef }) {
  const { i18n, t } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)
  const activeLang = i18n.resolvedLanguage || i18n.language
  const currentIndex = Math.max(
    0,
    LANGUAGES.findIndex(([code]) => code === activeLang),
  )
  const [currentCode, currentLabel] = LANGUAGES[currentIndex]
  const [nextCode, nextLabel] = LANGUAGES[(currentIndex + 1) % LANGUAGES.length]

  const handleCycleLanguage = () => {
    saveStoredLang(nextCode)
    i18n.changeLanguage(nextCode)
  }

  const switchLabel = t('nav.switchLanguageNext', { next: nextLabel })
  const isMusicError = musicStatusKey === 'music.missing' || musicStatusKey === 'music.error'
  const menuLabel = t('nav.menu')

  const navItems = [
    { href: '#countdown', label: t('nav.countdown') },
    { href: '#card', label: t('nav.card') },
    { href: '#share', label: t('nav.share') },
    { href: '#places', label: t('nav.places') },
  ]

  return (
    <header className="sticky top-0 z-30 border-b border-gold/25 bg-night/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-5 sm:py-3">
        {/* Brand */}
        <a
          href="#countdown"
          className="flex min-w-0 shrink items-center gap-2 rounded-full pr-1 text-paper transition hover:text-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <LotusEmblem className="h-8 w-8 shrink-0 sm:h-9 sm:w-9" />
          <span className="font-title truncate text-[13px] leading-tight text-gold-soft sm:text-base">
            {t('nav.brand')}
          </span>
        </a>

        {/* Quick section links (tablet/desktop) */}
        <nav
          aria-label={t('nav.brand')}
          className="hidden items-center gap-1 md:flex"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full px-3.5 py-1.5 text-sm font-medium text-paper/85 transition hover:bg-paper/10 hover:text-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Controls: Menu (mobile) + Music + Language */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuLabel}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-gold/45 bg-night-soft/80 text-gold-soft transition hover:border-gold hover:bg-night-soft md:hidden"
          >
            {menuOpen ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            )}
          </button>

          <MusicToggle onStatusChange={onMusicStatusChange} controlRef={musicControlRef} />

          <button
            type="button"
            onClick={handleCycleLanguage}
            aria-label={switchLabel}
            title={switchLabel}
            lang={currentCode}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-gold bg-night-soft/85 px-2.5 py-2 text-sm font-semibold leading-none whitespace-nowrap text-paper transition hover:bg-gold/15 hover:text-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:w-[136px] sm:gap-2 sm:px-3 sm:text-base"
          >
            <FlagIcon code={currentCode} />
            <span className="max-w-[72px] truncate sm:max-w-none">{currentLabel}</span>
          </button>
        </div>
      </div>

      {/* Mobile menu panel */}
      {menuOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label={menuLabel}
          className="border-t border-gold/20 bg-night-deep/95 px-3 py-2 md:hidden"
        >
          <div className="mx-auto flex max-w-5xl flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-3 text-sm font-semibold text-paper/90 transition hover:bg-paper/10 hover:text-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}

      {/* Dismissible status bar for audio errors/status */}
      {musicStatusKey && (
        <div
          role="status"
          aria-live="polite"
          className={`border-t px-4 py-2 text-center text-sm ${
            isMusicError
              ? 'border-lotus/40 bg-lotus/18 text-paper'
              : 'border-gold/20 bg-night-deep/75 text-gold-soft'
          }`}
        >
          <span>{t(musicStatusKey)}</span>
          {isMusicError && (
            <button
              type="button"
              onClick={() => onMusicStatusChange?.('')}
              className="ml-3 inline-flex min-h-[32px] items-center rounded-full border border-paper/30 px-3 py-1 text-sm font-semibold text-paper hover:bg-paper/10"
            >
              ×
            </button>
          )}
        </div>
      )}
    </header>
  )
}
