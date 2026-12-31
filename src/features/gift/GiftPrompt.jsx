import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import GiftQrModal from './GiftQrModal'

/**
 * Recipient-facing optional gift entry. Rendered only when the shared link
 * carries ?gift=1. The button opens the QR modal.
 */
export default function GiftPrompt() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const handleClose = useCallback(() => setOpen(false), [])

  return (
    <div className="mt-5 flex flex-col items-center gap-2 border-t border-gold/20 pt-5">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-lotus/60 bg-gradient-to-r from-lotus/25 via-gold/20 to-lotus/25 px-6 py-2.5 text-sm font-bold text-paper shadow-lg shadow-lotus/15 transition hover:border-gold hover:from-lotus/40 hover:via-gold/30 hover:to-lotus/40 hover:text-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:text-base"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="h-5 w-5 shrink-0 text-lotus-soft transition group-hover:scale-110 group-hover:text-gold-soft"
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
        <span>{t('gift.sendButton')}</span>
      </button>

      <GiftQrModal open={open} onClose={handleClose} />
    </div>
  )
}
