import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { buildShareUrl } from '../../utils/urlParams'
import OwnerGiftToggle from '../gift/OwnerGiftToggle'
import GiftPrompt from '../gift/GiftPrompt'

function isMobileDevice() {
  if (typeof navigator === 'undefined') return false
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '')
}

async function copyTextSafe(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Try legacy fallback below.
    }
  }
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

export default function ShareBar({
  name,
  template,
  lang,
  messageKey = '',
  message = '',
  shareText,
  ownerUnlocked = false,
  giftEnabled = false,
  onGiftEnabledChange,
  recipientGift = false,
}) {
  const { t } = useTranslation()
  const [statusKey, setStatusKey] = useState('')

  const mobile = useMemo(() => isMobileDevice(), [])
  const canWebShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const shareUrl = buildShareUrl({
    name,
    template,
    lang,
    messageKey,
    message,
    gift: giftEnabled,
  })
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`
  const messengerUrl = `fb-messenger://share/?link=${encodeURIComponent(shareUrl)}`

  const handleCopyLink = async () => {
    const ok = await copyTextSafe(shareUrl)
    setStatusKey(ok ? 'share.linkCopied' : 'share.linkCopyFailed')
  }

  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title: t('meta.pageTitle'),
        text: shareText,
        url: shareUrl,
      })
      setStatusKey('share.nativeShared')
    } catch (error) {
      if (error && error.name === 'AbortError') return
      setStatusKey('share.nativeFailed')
    }
  }

  return (
    <section
      id="share"
      className="scroll-mt-24 rounded-3xl border border-gold/30 bg-night-soft/55 p-5 shadow-xl shadow-black/25 backdrop-blur-sm sm:p-7"
    >
      <div className="space-y-2 text-center">
        <h2 className="font-title text-xl text-gold-soft sm:text-2xl">{t('share.title')}</h2>
        <p className="mx-auto max-w-lg text-sm text-paper/78">{t('share.subtitle')}</p>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        <a
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#2AABEE]/60 bg-[#229ED9]/20 px-4 py-2 text-sm font-semibold text-paper transition hover:bg-[#229ED9]/35"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 shrink-0 text-[#5ec8f8]" aria-hidden="true">
            <path d="M21.4 4.2 2.9 11.4c-1.3.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.1.9.8.9.5 0 .8-.2 1.1-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.7c.3-1.3-.5-1.9-1.6-1.5ZM8.6 14l9.6-6c.5-.3.9-.1.5.2l-8 7.2-.3 3.3-1.8-4.7Z" />
          </svg>
          <span>{t('share.telegram')}</span>
        </a>

        <a
          href={facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#3b82f6]/60 bg-[#1877F2]/25 px-4 py-2 text-sm font-semibold text-paper transition hover:bg-[#1877F2]/40"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 shrink-0 text-[#7ab4ff]" aria-hidden="true">
            <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.6V3.9c-.8-.1-1.6-.2-2.4-.2-2.4 0-4 1.4-4 4.1V10H7.5v3h2.8v8h3.2Z" />
          </svg>
          <span>{t('share.facebook')}</span>
        </a>

        {/* Messenger deep link works on mobile without a Facebook App ID; desktop uses Web Share API or hides Messenger */}
        {mobile && (
          <a
            href={messengerUrl}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#c084fc]/60 bg-gradient-to-r from-[#0099FF]/25 via-[#A033FF]/25 to-[#FF5280]/25 px-4 py-2 text-sm font-semibold text-paper transition hover:brightness-110"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 shrink-0 text-[#d8b4fe]" aria-hidden="true">
              <path d="M12 2.5c-5.4 0-9.5 3.9-9.5 9.1 0 2.7 1.1 5 3 6.6V21l2.8-1.5c1.1.3 2.4.5 3.7.5 5.4 0 9.5-3.9 9.5-9.1S17.4 2.5 12 2.5Zm1 12.1-2.4-2.5-4.6 2.5 5.1-5.4 2.4 2.5 4.5-2.5-5 5.4Z" />
            </svg>
            <span>{t('share.messenger')}</span>
          </a>
        )}

        {canWebShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-lotus/65 bg-lotus/25 px-4 py-2 text-sm font-semibold text-paper transition hover:bg-lotus/40"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0 text-lotus-soft" aria-hidden="true">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <path d="M8.6 13.5 15.4 17.5M15.4 6.5 8.6 10.5" strokeLinecap="round" />
            </svg>
            <span>{t('share.native')}</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/65 bg-gold px-5 py-2 text-sm font-semibold text-night shadow-md shadow-gold/20 transition hover:bg-gold-soft"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0" aria-hidden="true">
            <path d="M10 13a5 5 0 0 0 7.1 0l2.8-2.8a5 5 0 0 0-7.1-7.1L11.2 4.7" strokeLinecap="round" />
            <path d="M14 11a5 5 0 0 0-7.1 0l-2.8 2.8a5 5 0 0 0 7.1 7.1l1.6-1.6" strokeLinecap="round" />
          </svg>
          <span>{t('share.copyLink')}</span>
        </button>
      </div>

      {!mobile && (
        <p className="mt-3 text-center text-xs text-paper/62">
          {t('share.desktopMessengerHint')}
        </p>
      )}

      {/* Owner-only switch (unlocked once via ?owner=1, remembered in localStorage) */}
      {ownerUnlocked && (
        <OwnerGiftToggle checked={giftEnabled} onChange={onGiftEnabledChange} />
      )}

      {/* Recipient gift entry, only for links carrying ?gift=1 */}
      {recipientGift && <GiftPrompt />}

      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-center text-sm font-medium text-gold-soft">
        {statusKey ? t(statusKey) : ''}
      </p>
    </section>
  )
}
