import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { MEDIA_CONFIG } from '../../config/media.config'
import { classifyMediaRef, resolveMediaUrl } from '../../services/cloudinary'
import { LotusEmblem } from '../../components/ui/Ornament'
import { blobToDataUrl, makeImageFile, saveImageFile } from '../../utils/saveImage'

/**
 * The actual dialog markup (no portal) so it stays easy to render/test.
 * Mounted only while the modal is open.
 */
export function GiftQrDialog({ onClose }) {
  const { t } = useTranslation()
  const closeButtonRef = useRef(null)
  const [imageFailed, setImageFailed] = useState(false)
  const [saving, setSaving] = useState(false)
  const preparedQrRef = useRef({ src: '', file: null, dataUrl: '', filename: '' })

  const qrRef = (MEDIA_CONFIG.giftQr || '').trim()
  const qrKind = classifyMediaRef(qrRef)
  const qrSrc = qrKind === 'empty' ? '' : resolveMediaUrl(qrRef, 'image')
  const showQrImage = Boolean(qrSrc) && !imageFailed

  useEffect(() => {
    setImageFailed(false)
  }, [qrSrc])

  // Pre-fetch the QR as a real File so mobile share() can run directly in the tap gesture.
  useEffect(() => {
    let cancelled = false
    preparedQrRef.current = { src: qrSrc || '', file: null, dataUrl: '', filename: '' }
    if (!qrSrc) return undefined

    ;(async () => {
      try {
        const response = await fetch(qrSrc, { cache: 'force-cache' })
        if (!response.ok) throw new Error('Failed to fetch QR image')
        const blob = await response.blob()
        const mimeType = blob.type || 'image/png'
        const ext = mimeType === 'image/jpeg' ? 'jpg' : (mimeType.split('/')[1] || 'png')
        const filename = `gift-qr.${ext}`
        const file = makeImageFile({ blob, filename, mimeType })
        const dataUrl = await blobToDataUrl(blob)
        if (cancelled) return
        preparedQrRef.current = { src: qrSrc, file, dataUrl, filename }
      } catch (err) {
        if (!cancelled) {
          console.warn('[gift-qr] prefetch failed', err)
          preparedQrRef.current = { src: qrSrc, file: null, dataUrl: '', filename: '' }
        }
      }
    })()

    return () => {
      cancelled = true
    }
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

  const handleSaveQr = async () => {
    if (!qrSrc || saving) return
    setSaving(true)
    try {
      let prepared = preparedQrRef.current
      if (!prepared.file || prepared.src !== qrSrc) {
        const response = await fetch(qrSrc)
        if (!response.ok) throw new Error('Failed to fetch QR image')
        const blob = await response.blob()
        const mimeType = blob.type || 'image/png'
        const ext = mimeType === 'image/jpeg' ? 'jpg' : (mimeType.split('/')[1] || 'png')
        const filename = `gift-qr.${ext}`
        const file = makeImageFile({ blob, filename, mimeType })
        const dataUrl = await blobToDataUrl(blob)
        prepared = { src: qrSrc, file, dataUrl, filename }
        preparedQrRef.current = prepared
      }

      await saveImageFile({
        file: prepared.file,
        dataUrl: prepared.dataUrl,
        filename: prepared.filename,
        previewMessage: t('gift.pressAndHold'),
      })
    } catch (err) {
      console.warn('[gift-qr] save failed', err)
      // Fallback: open the image in a new tab so the user can save manually.
      window.open(qrSrc, '_blank', 'noopener,noreferrer')
    } finally {
      setSaving(false)
    }
  }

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
        className="relative my-auto w-full max-w-sm overflow-y-auto rounded-3xl border border-gold/45 bg-night-soft p-4 text-center shadow-2xl shadow-black/60 sm:p-5"
        style={{ maxHeight: '90dvh' }}
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label={t('gift.close')}
          className="absolute top-2.5 right-2.5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-paper/25 bg-night-deep/70 text-xl leading-none text-paper/85 transition hover:border-lotus hover:text-lotus-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <span aria-hidden="true">&times;</span>
        </button>

        <p className="mb-1 pr-10 pl-10 text-sm font-semibold uppercase tracking-[0.14em] text-gold-soft/90">
          {t('gift.optional')}
        </p>

        <h2 id="gift-qr-title" className="px-10 font-title text-base leading-snug text-gold text-balance break-words sm:text-lg">
          {t('gift.modalTitle')}
        </h2>

        <div className="mx-auto mt-3 inline-flex max-w-full overflow-hidden rounded-2xl border-4 border-paper bg-paper p-2 shadow-inner">
          {showQrImage ? (
            <img
              src={qrSrc}
              alt={t('gift.qrAlt')}
              width={512}
              height={512}
              decoding="async"
              onError={() => setImageFailed(true)}
              className="mx-auto block h-auto max-h-[50dvh] w-auto max-w-full rounded-lg object-contain"
            />
          ) : (
            <div
              role="img"
              aria-label={t('gift.qrAlt')}
              className="flex aspect-square w-[min(280px,70vw)] max-h-[50dvh] flex-col items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-[#2d1858] via-[#1b1446] to-[#3f1642] px-4 text-center"
            >
              <LotusEmblem className="h-10 w-10 opacity-90" />
              <p className="text-sm font-semibold text-gold-soft">{t('gift.qrUnavailable')}</p>
            </div>
          )}
        </div>

        <p className="mt-3 text-sm font-semibold text-paper">
          <span className="text-paper/75">{t('gift.accountNameLabel')}:</span>{' '}
          <span className="text-gold-soft">{t('gift.accountName')}</span>
        </p>

        <div className="mt-4 flex flex-col items-center justify-center gap-2 sm:flex-row">
          {showQrImage && (
            <button
              type="button"
              onClick={handleSaveQr}
              disabled={saving}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-gold/65 bg-gold px-5 py-2 text-sm font-bold text-night shadow-md shadow-gold/20 transition hover:bg-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
                <path d="M12 3v12m0 0 4-4m-4 4-4-4" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M5 17v2h14v-2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{t('gift.saveQr')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-paper/30 bg-transparent px-5 py-2 text-sm font-semibold text-paper/90 transition hover:border-gold/60 hover:text-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:w-auto"
          >
            {t('gift.close')}
          </button>
        </div>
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

