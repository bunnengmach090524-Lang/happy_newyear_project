import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  MAX_MESSAGE_LENGTH,
  MAX_NAME_LENGTH,
  isValidHexColor,
  normalizeName,
  sanitizeMessageInput,
  sanitizeNameInput,
} from '../../utils/urlParams'
import {
  CARD_HEIGHT,
  CARD_TEMPLATES,
  CARD_WIDTH,
  getContrastRatio,
  getTemplateById,
} from './cardTemplates'
import {
  COLOR_BG_SWATCHES,
  COLOR_TEXT_SWATCHES,
  FONT_OPTIONS,
  MESSAGE_CATEGORIES,
  getMessageKeys,
} from './messageLibrary'
import {
  buildCardImage,
  ensureCardFontsLoaded,
  renderGreetingCard,
} from './renderCardToCanvas'
import { saveImageFile, isMobileDevice } from '../../utils/saveImage'
import { LotusEmblem } from '../../components/ui/Ornament'

const PREVIEW_WIDTH = 720
const PREVIEW_HEIGHT = Math.round((PREVIEW_WIDTH * CARD_HEIGHT) / CARD_WIDTH)

function TemplateSwatchGlyph({ style, accent, border }) {
  switch (style) {
    case 'arch':
      return (
        <svg viewBox="0 0 24 30" fill="none" className="h-full w-full" aria-hidden="true">
          <path d="M4 25V13Q4 8 12 4Q20 8 20 13V25" stroke={border} strokeWidth="1.6" />
          <line x1="6" y1="13" x2="6" y2="25" stroke={accent} strokeWidth="1.5" />
          <line x1="18" y1="13" x2="18" y2="25" stroke={accent} strokeWidth="1.5" />
        </svg>
      )
    case 'medallion':
      return (
        <svg viewBox="0 0 24 30" fill="none" className="h-full w-full" aria-hidden="true">
          <circle cx="12" cy="11" r="5" stroke={border} strokeWidth="1.6" />
          <rect x="4" y="19" width="16" height="8" rx="1" stroke={accent} strokeWidth="1.3" />
        </svg>
      )
    case 'oval':
      return (
        <svg viewBox="0 0 24 30" fill="none" className="h-full w-full" aria-hidden="true">
          <ellipse cx="12" cy="15" rx="8" ry="11" stroke={accent} strokeWidth="1.5" strokeDasharray="2 1.5" />
          <circle cx="12" cy="25" r="2" fill={accent} />
        </svg>
      )
    case 'split':
      return (
        <svg viewBox="0 0 24 30" fill="none" className="h-full w-full" aria-hidden="true">
          <path d="M1 11Q12 15 23 11" stroke={border} strokeWidth="1.8" />
          <rect x="7" y="9" width="10" height="4.5" rx="2.2" fill="#1b1446" stroke={border} strokeWidth="1" />
        </svg>
      )
    case 'editorial':
      return (
        <svg viewBox="0 0 24 30" fill="none" className="h-full w-full" aria-hidden="true">
          <line x1="4" y1="5" x2="4" y2="25" stroke={accent} strokeWidth="2" />
          <rect x="7" y="7" width="8" height="3" rx="1.5" fill={accent} />
          <line x1="7" y1="14" x2="15" y2="14" stroke="#fff8ea" strokeWidth="1.8" />
          <line x1="7" y1="18" x2="14" y2="18" stroke="#fff8ea" strokeWidth="1.2" opacity="0.7" />
        </svg>
      )
    case 'horizon':
      return (
        <svg viewBox="0 0 24 30" fill="none" className="h-full w-full" aria-hidden="true">
          <path d="M3 24h18v-2h-4l-1.5-3-1.5 3h-1l-1-6-1 6h-1l-1.5-3-1.5 3H3v2Z" fill="#1b1140" opacity="0.9" />
        </svg>
      )
    case 'scroll':
      return (
        <svg viewBox="0 0 24 30" fill="none" className="h-full w-full" aria-hidden="true">
          <line x1="3" y1="5" x2="21" y2="5" stroke={border} strokeWidth="1.5" />
          <line x1="3" y1="25" x2="21" y2="25" stroke={border} strokeWidth="1.5" />
          <circle cx="12" cy="15" r="2.2" fill="#e8578b" opacity="0.75" />
        </svg>
      )
    case 'lantern':
      return (
        <svg viewBox="0 0 24 30" fill="none" className="h-full w-full" aria-hidden="true">
          <rect x="5" y="18" width="4" height="6" rx="2" fill={accent} />
          <rect x="15" y="17" width="4" height="6" rx="2" fill={accent} />
          <circle cx="12" cy="8" r="1.5" fill="#fff8ea" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 24 30" fill="none" className="h-full w-full" aria-hidden="true">
          <path d="M12 15c2.2 3 3.2 5.4 0 8-3.2-2.6-2.2-5 0-8Z" fill={accent} />
          <path d="M12 22c-3-1-5-2.6-6-5 2.6.2 4.6 1.6 6 5Z" fill={accent} opacity="0.85" />
          <path d="M12 22c3-1 5-2.6 6-5-2.6.2-4.6 1.6-6 5Z" fill={accent} opacity="0.85" />
        </svg>
      )
  }
}

export default function GreetingCard({
  nameInput,
  onNameChange,
  templateId,
  onTemplateChange,
  selectedMessageKey,
  onSelectLibraryMessage,
  customMessage,
  onCustomMessageChange,
  onResetMessage,
  bgColor,
  onBgColorChange,
  textColor,
  onTextColorChange,
  fontId,
  onFontIdChange,
  onResetStyle,
  lang,
  shareText,
}) {
  const { t } = useTranslation()
  const canvasRef = useRef(null)
  const [activeTab, setActiveTab] = useState('templates')
  const [selectedCategory, setSelectedCategory] = useState(MESSAGE_CATEGORIES[0].id)
  const [copyStatus, setCopyStatus] = useState('')
  const [downloadStatus, setDownloadStatus] = useState('')
  const [isDownloading, setIsDownloading] = useState(false)
  const preparedImageRef = useRef({ key: '', file: null, dataUrl: '', filename: '' })
  const [preparedImageReady, setPreparedImageReady] = useState(false)

  const cleanName = normalizeName(nameInput)
  const activeTemplate = useMemo(() => getTemplateById(templateId), [templateId])

  const effectiveBg = isValidHexColor(bgColor) ? bgColor : activeTemplate.defaultBg
  const effectiveText = isValidHexColor(textColor) ? textColor : activeTemplate.defaultText
  const contrastRatio = useMemo(
    () => getContrastRatio(effectiveBg, effectiveText),
    [effectiveBg, effectiveText],
  )
  const hasLowContrast = contrastRatio < 3.0

  const editorMessageValue = selectedMessageKey ? t(selectedMessageKey) : customMessage
  const effectiveWish = editorMessageValue.trim() ? editorMessageValue : t('greeting.cardWish')
  const hasMessageOverride = Boolean(selectedMessageKey || customMessage)

  const cardCopy = useMemo(
    () => ({
      headline: t('greeting.cardHeadline'),
      year: t('greeting.cardYear'),
      recipientLabel: t('greeting.recipientLabel'),
      wish: effectiveWish,
      footer: t('greeting.cardFooter'),
    }),
    [t, lang, effectiveWish],
  )

  const cardPayload = useMemo(() => ({
    templateId,
    lang,
    name: cleanName,
    copy: cardCopy,
    bgColor: isValidHexColor(bgColor) ? bgColor : null,
    textColor: isValidHexColor(textColor) ? textColor : null,
    fontId,
  }), [templateId, lang, cleanName, cardCopy, bgColor, textColor, fontId])

  const cardPayloadKey = useMemo(() => JSON.stringify({
    templateId,
    lang,
    name: cleanName,
    headline: cardCopy.headline,
    year: cardCopy.year,
    recipientLabel: cardCopy.recipientLabel,
    wish: cardCopy.wish,
    footer: cardCopy.footer,
    bgColor: isValidHexColor(bgColor) ? bgColor : null,
    textColor: isValidHexColor(textColor) ? textColor : null,
    fontId,
  }), [templateId, lang, cleanName, cardCopy, bgColor, textColor, fontId])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    let cancelled = false

    renderGreetingCard(canvas, cardPayload)

    const sampleText = [
      cardCopy.headline,
      cardCopy.year,
      cardCopy.recipientLabel,
      cleanName,
      cardCopy.wish,
      cardCopy.footer,
    ].join(' ')

    ensureCardFontsLoaded(lang, sampleText, fontId).then(() => {
      if (!cancelled && canvasRef.current) {
        renderGreetingCard(canvasRef.current, cardPayload)
      }
    })

    return () => {
      cancelled = true
    }
  }, [cardPayload, cardCopy, cleanName, fontId, lang])

  // Pre-build the PNG file so mobile share() can run directly in the click gesture.
  useEffect(() => {
    let cancelled = false
    setPreparedImageReady(false)

    const timer = setTimeout(async () => {
      try {
        const built = await buildCardImage(cardPayload)
        if (cancelled) return
        preparedImageRef.current = { key: cardPayloadKey, ...built }
        setPreparedImageReady(true)
      } catch (err) {
        if (!cancelled) {
          console.warn('[greeting] failed to prebuild image', err)
          preparedImageRef.current = { key: '', file: null, dataUrl: '', filename: '' }
          setPreparedImageReady(false)
        }
      }
    }, 150)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [cardPayload, cardPayloadKey])

  const handleCopyGreeting = async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(shareText)
      } else {
        const textarea = document.createElement('textarea')
        textarea.value = shareText
        textarea.setAttribute('readonly', '')
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        const ok = document.execCommand('copy')
        document.body.removeChild(textarea)
        if (!ok) throw new Error('copy failed')
      }
      setCopyStatus('copied')
    } catch {
      setCopyStatus('copyFailed')
    }
  }

  const handleDownload = async () => {
    if (isDownloading) return
    setIsDownloading(true)
    setDownloadStatus('')
    try {
      let prepared = preparedImageRef.current
      if (!prepared.file || prepared.key !== cardPayloadKey) {
        // Fallback: build on demand (share gesture may be unavailable on mobile, but preview/download will still work).
        prepared = await buildCardImage(cardPayload)
        preparedImageRef.current = { key: cardPayloadKey, ...prepared }
        setPreparedImageReady(true)
      }

      const result = await saveImageFile({
        file: prepared.file,
        dataUrl: prepared.dataUrl,
        filename: prepared.filename,
        previewMessage: t('greeting.pressAndHold'),
      })

      if (result.method === 'cancelled') {
        // User cancelled native share sheet: not an error.
        setDownloadStatus('')
      } else if (result.method === 'preview') {
        setDownloadStatus('greeting.savePreviewOpened')
      } else {
        setDownloadStatus('greeting.downloaded')
      }
    } catch (err) {
      console.warn('[greeting] save failed', err)
      setDownloadStatus('greeting.downloadFailed')
    } finally {
      setIsDownloading(false)
    }
  }

  const previewAriaLabel = cleanName
    ? t('greeting.previewForName', { name: cleanName })
    : t('greeting.previewLabel')

  const categoryMessageKeys = useMemo(
    () => getMessageKeys(selectedCategory),
    [selectedCategory],
  )

  const hasCustomStyle = Boolean(bgColor || textColor || (fontId && fontId !== 'default'))

  return (
    <section
      id="card"
      className="scroll-mt-24 rounded-3xl border border-gold/35 bg-night-soft/60 p-4 shadow-2xl shadow-black/30 backdrop-blur-sm sm:p-7"
    >
      <div className="mb-6 space-y-2 text-center">
        <h2 className="font-title text-2xl text-gold sm:text-3xl">{t('cardTitle')}</h2>
        <p className="mx-auto max-w-2xl text-sm text-paper/80 sm:text-base">
          {t('cardSubtitle')}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
        {/* Live Canvas Preview — top on mobile so edits show instantly, sticky right column on desktop */}
        <div className="flex flex-col items-center lg:order-2 lg:col-span-5 lg:sticky lg:top-24">
          <div className="w-full max-w-[300px] overflow-hidden rounded-2xl border border-gold/50 bg-night-deep shadow-2xl shadow-black/45 sm:max-w-[360px] lg:max-w-[400px]">
            <canvas
              ref={canvasRef}
              width={PREVIEW_WIDTH}
              height={PREVIEW_HEIGHT}
              role="img"
              aria-label={previewAriaLabel}
              className="block h-auto w-full aspect-[4/5]"
            />
          </div>

          <p className="mt-2 text-center text-sm text-paper/80">
            {CARD_WIDTH} × {CARD_HEIGHT} px · PNG
          </p>

          <div className="mt-3 w-full max-w-[360px] space-y-2 lg:max-w-[400px]">
            <button
              type="button"
              onClick={handleDownload}
              disabled={isDownloading}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold via-gold-soft to-gold px-6 py-3 text-sm font-bold text-night shadow-lg shadow-gold/25 transition hover:brightness-105 active:scale-[0.99] disabled:cursor-wait disabled:opacity-75 sm:text-base"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-5 w-5 shrink-0" aria-hidden="true">
                <path d="M12 4v11m0 0-4-4m4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M5 19h14" strokeLinecap="round" />
              </svg>
              <span>{isDownloading ? t('greeting.downloading') : t('greeting.downloadPng')}</span>
            </button>
            <p role="status" aria-live="polite" className="min-h-5 text-center text-sm font-medium text-gold-soft">
              {downloadStatus ? t(downloadStatus) : ''}
            </p>
          </div>
        </div>

        {/* Editor Controls Column */}
        <div className="space-y-5 lg:order-1 lg:col-span-7">
          {/* Recipient Name (always visible) */}
          <div className="space-y-2 text-left">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="recipient-name" className="text-sm font-semibold text-gold-soft">
                {t('nameLabel')}
              </label>
              <span className="text-sm tabular-nums text-paper/80">
                {nameInput.length}/{MAX_NAME_LENGTH}
              </span>
            </div>
            <div className="relative">
              <input
                id="recipient-name"
                type="text"
                value={nameInput}
                onChange={(e) => {
                  onNameChange(sanitizeNameInput(e.target.value))
                  setCopyStatus('')
                  setDownloadStatus('')
                }}
                placeholder={t('namePlaceholder')}
                maxLength={MAX_NAME_LENGTH}
                autoComplete="given-name"
                className="w-full rounded-xl border border-gold/40 bg-paper px-4 py-3 pr-14 text-base text-night placeholder:text-night/45 shadow-inner focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/50"
              />
              {nameInput && (
                <button
                  type="button"
                  onClick={() => {
                    onNameChange('')
                    setCopyStatus('')
                    setDownloadStatus('')
                  }}
                  aria-label={t('clearName')}
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg bg-night/10 px-2.5 py-1 text-xs font-semibold text-night/80 transition hover:bg-night/20"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Editor Tabs */}
          <div
            role="tablist"
            aria-label={t('editor.tabsLabel')}
            className="grid grid-cols-3 gap-1.5 rounded-2xl border border-gold/25 bg-night-deep/75 p-1.5"
          >
            {[
              ['templates', t('editor.tabTemplates')],
              ['message', t('editor.tabMessage')],
              ['style', t('editor.tabStyle')],
            ].map(([tabId, label]) => {
              const selected = activeTab === tabId
              return (
                <button
                  key={tabId}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tabId)}
                  className={`min-h-10 rounded-xl px-2 py-2 text-xs font-semibold transition sm:text-sm ${
                    selected
                      ? 'bg-gold text-night shadow-sm shadow-gold/30'
                      : 'text-paper/80 hover:bg-paper/10 hover:text-paper'
                  }`}
                >
                  {label}
                </button>
              )
            })}
          </div>

          {/* TAB 1: Templates (9 distinct layouts) */}
          {activeTab === 'templates' && (
            <fieldset className="space-y-3 text-left">
              <legend className="text-sm font-semibold text-gold-soft">
                {t('greeting.templateLabel')} ({CARD_TEMPLATES.length})
              </legend>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {CARD_TEMPLATES.map((tpl) => {
                  const selected = tpl.id === templateId
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        onTemplateChange(tpl.id)
                        setDownloadStatus('')
                      }}
                      aria-pressed={selected}
                      className={`flex flex-col gap-2 rounded-2xl border p-2.5 text-left transition ${
                        selected
                          ? 'border-gold bg-gold/16 ring-1 ring-gold/65'
                          : 'border-paper/15 bg-night-deep/65 hover:border-gold/50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="flex h-12 w-9 shrink-0 items-center justify-center overflow-hidden rounded-md border p-0.5 shadow-sm"
                          style={{
                            background: tpl.swatchBg,
                            borderColor: tpl.swatchBorder,
                          }}
                        >
                          <TemplateSwatchGlyph
                            style={tpl.swatchStyle}
                            accent={tpl.swatchAccent}
                            border={tpl.swatchBorder}
                          />
                        </span>
                        <span className="min-w-0 flex-1 text-xs font-bold leading-snug text-paper sm:text-[13px]">
                          {t(`templates.${tpl.id}.name`)}
                        </span>
                      </div>
                      <span className="line-clamp-2 text-[11px] leading-snug text-paper/70">
                        {t(`templates.${tpl.id}.desc`)}
                      </span>
                    </button>
                  )
                })}
              </div>
            </fieldset>
          )}

          {/* TAB 2: Message Editor & 5-Category Library */}
          {activeTab === 'message' && (
            <div className="space-y-5 text-left">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="custom-message" className="text-sm font-semibold text-gold-soft">
                    {t('editor.messageLabel')}
                  </label>
                  <div className="flex items-center gap-3">
                    {hasMessageOverride && (
                      <button
                        type="button"
                        onClick={() => {
                          onResetMessage()
                          setCopyStatus('')
                          setDownloadStatus('')
                        }}
                        className="text-sm font-semibold text-lotus-soft underline underline-offset-2 hover:text-lotus"
                      >
                        {t('editor.resetMessage')}
                      </button>
                    )}
                    <span className="text-sm tabular-nums text-paper/80">
                      {editorMessageValue.length}/{MAX_MESSAGE_LENGTH}
                    </span>
                  </div>
                </div>
                <textarea
                  id="custom-message"
                  rows={4}
                  value={editorMessageValue}
                  onChange={(e) => {
                    onCustomMessageChange(sanitizeMessageInput(e.target.value))
                    setCopyStatus('')
                    setDownloadStatus('')
                  }}
                  placeholder={t('editor.messagePlaceholder')}
                  maxLength={MAX_MESSAGE_LENGTH}
                  className="w-full resize-y rounded-xl border border-gold/40 bg-paper px-4 py-3 text-sm leading-relaxed text-night placeholder:text-night/45 shadow-inner focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/50 sm:text-base"
                />
              </div>

              <div className="space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-gold-soft">
                    {t('editor.libraryTitle')}
                  </h3>
                  <p className="text-sm text-paper/85">{t('editor.libraryHint')}</p>
                </div>

                {/* Category pills */}
                <div className="flex flex-wrap gap-1.5">
                  {MESSAGE_CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat.id
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        aria-pressed={active}
                        className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition sm:text-sm ${
                          active
                            ? 'border-lotus bg-lotus/30 text-paper'
                            : 'border-paper/15 bg-night-deep/65 text-paper/80 hover:border-lotus/60'
                        }`}
                      >
                        <span aria-hidden="true">{cat.icon}</span>
                        <span>{t(`messageLibrary.categories.${cat.id}`)}</span>
                      </button>
                    )
                  })}
                </div>

                {/* Messages in selected category */}
                <div className="space-y-2">
                  {categoryMessageKeys.map((msgKey) => {
                    const msgText = t(msgKey)
                    const isSelected = selectedMessageKey === msgKey
                    return (
                      <button
                        key={msgKey}
                        type="button"
                        onClick={() => {
                          onSelectLibraryMessage(msgKey)
                          setCopyStatus('')
                          setDownloadStatus('')
                        }}
                        aria-pressed={isSelected}
                        className={`w-full rounded-2xl border p-3.5 text-left text-sm leading-relaxed transition ${
                          isSelected
                            ? 'border-gold bg-gold/16 text-paper ring-1 ring-gold/55'
                            : 'border-paper/15 bg-night-deep/60 text-paper/88 hover:border-gold/55 hover:bg-night-deep/85'
                        }`}
                      >
                        <span className="block">{msgText}</span>
                        {isSelected && (
                          <span className="mt-1.5 inline-block rounded-full bg-gold/25 px-2.5 py-0.5 text-[11px] font-semibold text-gold-soft">
                            {t('editor.selectedBadge')}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Colors & Font Customization */}
          {activeTab === 'style' && (
            <div className="space-y-5 text-left">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-paper/85">
                  {bgColor ? t('editor.customColorNote', { color: bgColor.toUpperCase() }) : t('editor.defaultColorNote')}
                </p>
                {hasCustomStyle && (
                  <button
                    type="button"
                    onClick={() => {
                      onResetStyle()
                      setDownloadStatus('')
                    }}
                    className="rounded-full border border-lotus/55 bg-lotus/18 px-3 py-1.5 text-sm font-semibold text-lotus-soft transition hover:bg-lotus/30"
                  >
                    {t('editor.resetStyle')}
                  </button>
                )}
              </div>

              {/* Background Color */}
              <div className="space-y-2.5 rounded-2xl border border-paper/12 bg-night-deep/55 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-gold-soft">
                    {t('editor.bgColorLabel')}
                  </span>
                  {bgColor && (
                    <button
                      type="button"
                      onClick={() => onBgColorChange('')}
                      className="text-sm font-semibold text-lotus-soft underline underline-offset-2 hover:text-lotus"
                    >
                      {t('editor.resetColor')}
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {COLOR_BG_SWATCHES.map((hex) => {
                    const selected = effectiveBg.toLowerCase() === hex.toLowerCase() && Boolean(bgColor)
                    return (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => onBgColorChange(hex)}
                        aria-label={hex}
                        aria-pressed={selected}
                        className={`h-9 w-9 rounded-full border-2 transition ${
                          selected
                            ? 'scale-110 border-gold ring-2 ring-gold/50'
                            : 'border-paper/30 hover:scale-105 hover:border-paper/70'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    )
                  })}
                  <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-gold/40 bg-night/75 px-3 text-xs font-semibold text-paper/85 hover:border-gold">
                    <span>{t('editor.pickColor')}</span>
                    <input
                      type="color"
                      value={effectiveBg}
                      onChange={(e) => onBgColorChange(e.target.value)}
                      aria-label={t('editor.bgColorLabel')}
                      className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                  </label>
                </div>
              </div>

              {/* Text Color */}
              <div className="space-y-2.5 rounded-2xl border border-paper/12 bg-night-deep/55 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-gold-soft">
                    {t('editor.textColorLabel')}
                  </span>
                  {textColor && (
                    <button
                      type="button"
                      onClick={() => onTextColorChange('')}
                      className="text-sm font-semibold text-lotus-soft underline underline-offset-2 hover:text-lotus"
                    >
                      {t('editor.resetColor')}
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {COLOR_TEXT_SWATCHES.map((hex) => {
                    const selected = effectiveText.toLowerCase() === hex.toLowerCase() && Boolean(textColor)
                    return (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => onTextColorChange(hex)}
                        aria-label={hex}
                        aria-pressed={selected}
                        className={`h-9 w-9 rounded-full border-2 transition ${
                          selected
                            ? 'scale-110 border-gold ring-2 ring-gold/50'
                            : 'border-paper/30 hover:scale-105 hover:border-paper/70'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    )
                  })}
                  <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-gold/40 bg-night/75 px-3 text-xs font-semibold text-paper/85 hover:border-gold">
                    <span>{t('editor.pickColor')}</span>
                    <input
                      type="color"
                      value={effectiveText}
                      onChange={(e) => onTextColorChange(e.target.value)}
                      aria-label={t('editor.textColorLabel')}
                      className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                  </label>
                </div>
              </div>

              {hasLowContrast && (
                <p
                  role="status"
                  aria-live="polite"
                  className="rounded-xl border border-gold/55 bg-gold/15 px-3.5 py-2.5 text-xs font-medium text-gold-soft sm:text-sm"
                >
                  ⚠ {t('editor.lowContrastWarning')}
                </p>
              )}

              {/* Font selector */}
              <fieldset className="space-y-2.5">
                <legend className="text-sm font-semibold text-gold-soft">
                  {t('editor.fontLabel')}
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {FONT_OPTIONS.map((font) => {
                    const selected = fontId === font.id
                    return (
                      <button
                        key={font.id}
                        type="button"
                        onClick={() => {
                          onFontIdChange(font.id)
                          setDownloadStatus('')
                        }}
                        aria-pressed={selected}
                        className={`rounded-2xl border p-3 text-left transition ${
                          selected
                            ? 'border-gold bg-gold/16 ring-1 ring-gold/55'
                            : 'border-paper/15 bg-night-deep/60 hover:border-gold/50'
                        }`}
                      >
                        <span
                          className="block truncate text-sm font-bold text-paper"
                          style={{ fontFamily: font.previewFamily }}
                        >
                          {t(`fonts.${font.id}.name`)}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-paper/68">
                          {t(`fonts.${font.id}.desc`)}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            </div>
          )}

          {/* Personalized Greeting Text Box (real selectable HTML text + copy) */}
          <div className="space-y-2 rounded-2xl border border-lotus/45 bg-gradient-to-br from-lotus/18 via-night/65 to-night-deep/85 p-4 text-left">
            <div className="flex items-center gap-2 text-xs font-semibold text-lotus-soft">
              <LotusEmblem className="h-5 w-5 shrink-0" />
              <span>{t('greeting.personalHeading')}</span>
            </div>
            <p className="whitespace-pre-line break-words text-sm leading-relaxed text-paper sm:text-base">
              {shareText}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleCopyGreeting}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-gold/50 bg-night/70 px-3.5 py-1.5 text-xs font-semibold text-gold-soft transition hover:border-gold hover:bg-night"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5" aria-hidden="true">
                  <rect x="9" y="9" width="11" height="11" rx="2" />
                  <path d="M5 15V6a2 2 0 0 1 2-2h9" strokeLinecap="round" />
                </svg>
                <span>{t('copy')}</span>
              </button>
              <span role="status" aria-live="polite" className="text-xs font-medium text-gold-soft">
                {copyStatus ? t(copyStatus) : ''}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

