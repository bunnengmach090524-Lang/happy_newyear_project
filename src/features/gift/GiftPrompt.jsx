import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import GiftQrModal from './GiftQrModal'

/**
 * Always-visible gift entry shown above the footer.
 * Opens the QR popup.
 */
export default function GiftPrompt() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const handleClose = useCallback(() => setOpen(false), [])

  return (
    <div className="relative z-10 px-4 pb-2 text-center sm:px-6">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="inline-flex min-h-[52px] w-full max-w-2xl items-center justify-center gap-2.5 rounded-2xl border border-gold/70 bg-gradient-to-r from-gold via-gold-soft to-gold px-5 py-3.5 text-center text-sm font-bold leading-snug text-night shadow-lg shadow-gold/25 transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:w-auto sm:rounded-full sm:px-8 sm:text-base"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="h-5 w-5 shrink-0"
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
        <span className="min-w-0 whitespace-normal break-words text-balance">{t('gift.sendButton')}</span>
      </button>

      <GiftQrModal open={open} onClose={handleClose} />
    </div>
  )
}
