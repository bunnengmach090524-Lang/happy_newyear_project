import { useTranslation } from 'react-i18next'
import { CloudinaryImage } from '../../components/ui/CloudinaryMedia'
import { getPlaceImageRef } from '../../config/media.config'

function pickLocalized(field, lang) {
  if (!field) return ''
  return field[lang] || field.en || field.km || ''
}

function SocialIcon({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1Z"
        strokeLinejoin="round"
      />
      <path d="M15 8.5a4.5 4.5 0 0 1 0 7M17.5 6a8 8 0 0 1 0 12" strokeLinecap="round" />
    </svg>
  )
}

export default function PlaceCard({ place, lang }) {
  const { t } = useTranslation()

  const provinceName = pickLocalized(place.province, lang)
  const venueText = place.venue ? pickLocalized(place.venue, lang) : t('places.notAnnounced')
  const dateText = place.date ? pickLocalized(place.date, lang) : t('places.notAnnounced')
  const timeText = place.time ? pickLocalized(place.time, lang) : t('places.notAnnounced')
  const descriptionText = place.description
    ? pickLocalized(place.description, lang)
    : t('places.unconfirmedDesc')
  const socialNoteText = place.socialNote ? pickLocalized(place.socialNote, lang) : ''
  const imageRef = getPlaceImageRef(place.id)

  const status = place.status || (place.confirmed ? 'confirmed' : 'unannounced')
  const isConfirmed = status === 'confirmed'
  const isUnconfirmed = status === 'unconfirmed'
  const badgeLabel = isConfirmed
    ? t('places.confirmedBadge')
    : isUnconfirmed
      ? t('places.notConfirmedBadge')
      : t('places.notAnnounced')
  const badgeClass = isConfirmed
    ? 'border-gold bg-gold/92 text-night'
    : isUnconfirmed
      ? 'border-lotus-soft bg-lotus/90 text-paper'
      : 'border-paper/25 bg-night/82 text-paper/85'
  const cardBorderClass = isConfirmed
    ? 'border-gold/50 hover:border-gold'
    : isUnconfirmed
      ? 'border-lotus/45 hover:border-lotus'
      : 'border-paper/15 hover:border-gold/35'

  return (
    <article
      className={`flex h-full flex-col overflow-hidden rounded-2xl border bg-night-soft/65 shadow-lg shadow-black/25 backdrop-blur-sm transition ${cardBorderClass}`}
    >
      {/* Top 16:10 image (central media config) with fallback */}
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-gold/20 bg-night-deep">
        <CloudinaryImage
          source={imageRef}
          alt={provinceName}
          fallbackTitle={provinceName}
        />

        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {place.isCapital && (
            <span className="rounded-full border border-lotus-soft/60 bg-night/85 px-2.5 py-0.5 text-[11px] font-semibold text-lotus-soft backdrop-blur-sm">
              {t('places.capitalBadge')}
            </span>
          )}
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm ${badgeClass}`}
          >
            {badgeLabel}
          </span>
        </div>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col gap-3 p-4 text-left">
        <h3 className="text-lg font-bold leading-snug text-gold-soft">{provinceName}</h3>

        {/* Social-media caution badge for cards whose event info comes from posts */}
        {place.social && (
          <p className="flex items-start gap-1.5 rounded-lg border border-lotus/45 bg-lotus/12 px-2.5 py-1.5 text-[11px] font-semibold leading-snug text-lotus-soft sm:text-xs">
            <SocialIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{t('places.socialBadge')}</span>
          </p>
        )}

        {/* Event poster badge */}
        {place.poster && (
          <p className="flex items-start gap-1.5 rounded-lg border border-gold/45 bg-gold/12 px-2.5 py-1.5 text-[11px] font-semibold leading-snug text-gold-soft sm:text-xs">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true">
              <rect x="4" y="3" width="16" height="18" rx="2" />
              <path d="M8 8h8M8 12h6M8 16h4" strokeLinecap="round" />
            </svg>
            <span>{t('places.posterBadge')}</span>
          </p>
        )}

        <dl className="space-y-1.5 text-xs sm:text-sm">
          <div className="flex items-start gap-2">
            <dt className="shrink-0 font-semibold text-paper/65">{t('places.venueLabel')}:</dt>
            <dd className={place.venue ? 'text-paper' : 'italic text-paper/60'}>{venueText}</dd>
          </div>
          <div className="flex items-start gap-2">
            <dt className="shrink-0 font-semibold text-paper/65">{t('places.dateLabel')}:</dt>
            <dd className={place.date ? 'text-paper' : 'italic text-paper/60'}>{dateText}</dd>
          </div>
          <div className="flex items-start gap-2">
            <dt className="shrink-0 font-semibold text-paper/65">{t('places.timeLabel')}:</dt>
            <dd className={place.time ? 'text-paper' : 'italic text-paper/60'}>{timeText}</dd>
          </div>
        </dl>

        <p
          className={`flex-1 text-xs leading-relaxed sm:text-sm ${
            isConfirmed ? 'text-paper/86' : isUnconfirmed ? 'text-lotus-soft' : 'text-paper/65'
          }`}
        >
          {descriptionText}
        </p>

        {/* Extra social-sourced note (e.g. Siem Reap countdown concert) */}
        {socialNoteText && (
          <div className="rounded-xl border border-gold/35 bg-gold/10 p-2.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-gold-soft sm:text-xs">
              <SocialIcon className="h-3.5 w-3.5 shrink-0" />
              {t('places.socialBadge')}
            </span>
            <p className="mt-1 text-[11px] leading-relaxed text-paper/85 sm:text-xs">
              {socialNoteText}
            </p>
          </div>
        )}

        {/* Actions: Open in Google Maps + Source link / source name */}
        <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-paper/10 pt-3">
          <a
            href={place.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-gold/55 bg-gold/15 px-3 py-1.5 text-xs font-semibold text-gold-soft transition hover:bg-gold hover:text-night focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
              <path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11Z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            <span>{t('places.openMaps')}</span>
          </a>

          {place.sourceUrl ? (
            <a
              href={place.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-paper/25 bg-night-deep/65 px-3 py-1.5 text-xs font-semibold text-paper/90 transition hover:border-lotus hover:text-lotus-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
                <path d="M14 4h6v6M10 14 20 4M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{t('places.source')}</span>
            </a>
          ) : place.sourceName ? (
            <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-paper/20 bg-night-deep/55 px-3 py-1.5 text-xs font-semibold text-paper/80">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5 shrink-0 text-gold-soft/80" aria-hidden="true">
                <path d="M10 13a5 5 0 0 0 7.1 0l2.8-2.8a5 5 0 0 0-7.1-7.1L11.2 4.7" strokeLinecap="round" />
                <path d="M14 11a5 5 0 0 0-7.1 0l-2.8 2.8a5 5 0 0 0 7.1 7.1l1.6-1.6" strokeLinecap="round" />
              </svg>
              <span>
                {t('places.source')}: {place.sourceName}
              </span>
            </span>
          ) : (
            <span className="px-1 text-xs text-paper/50">{t('places.noSource')}</span>
          )}
        </div>
      </div>
    </article>
  )
}
