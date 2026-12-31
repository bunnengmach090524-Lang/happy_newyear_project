import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { MEDIA_CONFIG } from '../../config/media.config'
import { classifyMediaRef, resolveMediaUrl } from '../../services/cloudinary'
import { LotusEmblem } from '../../components/ui/Ornament'

/**
 * The actual dialog markup (no portal) so it stays easy to render/test.
 * Mounted only while the modal is open.
 */
export function GiftQrDialog({ onClose }) {
  const { t } = useTranslation()
  const closeButtonRef = useRef(null)
  const [imageFailed, setImageFailed] = useState(false)

  const qrRef = (MEDIA_CONFIG.giftQr || '').trim()
  const qrKind = classifyMediaRef(qrRef)
  const qrSrc = qrKind === 'empty' ? '' : resolveMediaUrl(qrRef, 'image')
  const showQrImage = Boolean(qrSrc) && !imageFailed

  useEffect(() => {
    setImageFailed(false)
  }, [qrSrc])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose?.()
      }
    }
    window.addEventListener('keydown', handleKeyDown)

    // Move focus into the dialog and lock background scroll while open.
    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 40)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.clearTimeout(focusTimer)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-night-deep/80 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        // Close only when the backdrop itself is pressed, not when selecting
        // text inside the dialog.
        if (event.target === event.currentTarget) onClose?.()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="gift-qr-title"
        aria-describedby="gift-qr-desc"
        className="relative w-full max-w-sm rounded-3xl border border-gold/45 bg-night-soft p-5 text-center shadow-2xl shadow-black/60 sm:p-6"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label={t('gift.close')}
          className="absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-full border border-paper/25 bg-night-deep/70 text-xl leading-none text-paper/85 transition hover:border-lotus hover:text-lotus-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <span aria-hidden="true">×</span>
        </button>

        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-gold/15">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-6 w-6 text-gold-soft"
            aria-hidden="true"
          >
            <rect x="3" y="8" width="18" height="13" rx="2" />
            <path d="M12 8v13M3 12h18M12 8S10.5 3.5 8 3.5 5.5 6 7 7.5 12 8 12 8Zm0 0s1.5-4.5 4-4.5S18.5 6 17 7.5 12 8 12 8Z" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <h2 id="gift-qr-title" className="font-title text-xl text-gold sm:text-2xl">
          {t('gift.modalTitle')}
        </h2>
        <p id="gift-qr-desc" className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-paper/80 sm:text-sm">
          {t('gift.modalDesc')}
        </p>

        <div className="mx-auto mt-4 w-full max-w-[280px] overflow-hidden rounded-2xl border-4 border-paper bg-paper p-2 shadow-inner">
          {showQrImage ? (
            <img
              src={qrSrc}
              alt={t('gift.qrAlt')}
              width={512}
              height={512}
              decoding="async"
              onError={() => setImageFailed(true)}
              className="h-auto w-full rounded-lg object-contain"
            />
          ) : (
            <div
              role="img"
              aria-label={t('gift.qrAlt')}
              className="flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-[#2d1858] via-[#1b1446] to-[#3f1642] px-4 text-center"
            >
              <LotusEmblem className="h-12 w-12 opacity-90" />
              <p className="text-xs font-semibold text-gold-soft">{t('gift.qrUnavailable')}</p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full border border-gold/65 bg-gold px-6 py-2 text-sm font-bold text-night shadow-md shadow-gold/20 transition hover:bg-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          {t('gift.close')}
        </button>
      </div>
    </div>
  )
}

/**
 * Portal wrapper. Returns null while closed, so the portal (and its global
 * key/scroll effects) only exist on the client after a user action.
 */
export default function GiftQrModal({ open, onClose }) {
  if (!open || typeof document === 'undefined') return null
  return createPortal(<GiftQrDialog onClose={onClose} />, document.body)
}
