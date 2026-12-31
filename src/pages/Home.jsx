import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Countdown from '../features/countdown/Countdown'
import FireworksCanvas from '../features/fireworks/FireworksCanvas'
import GreetingCard from '../features/greeting-card/GreetingCard'
import ShareBar from '../features/greeting-card/ShareBar'
import CountdownPlaces from '../features/places/CountdownPlaces'
import HighlightsSection from '../features/media/HighlightsSection'
import { KbachDivider } from '../components/ui/Ornament'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import {
  DEFAULT_FONT,
  getInitialCardParams,
  getInitialGiftFlag,
  getInitialOwnerMode,
  isValidMessageKey,
  normalizeMessage,
  normalizeName,
  syncUrlParams,
} from '../utils/urlParams'

export default function Home() {
  const { t, i18n } = useTranslation()
  const lang = i18n.resolvedLanguage || i18n.language || 'km'
  const reducedMotion = usePrefersReducedMotion()

  const [initial] = useState(() => getInitialCardParams())
  const [nameInput, setNameInput] = useState(initial.name)
  const [templateId, setTemplateId] = useState(initial.template)
  const [selectedMessageKey, setSelectedMessageKey] = useState(initial.messageKey)
  const [customMessage, setCustomMessage] = useState(initial.message)
  const [bgColor, setBgColor] = useState('')
  const [textColor, setTextColor] = useState('')
  const [fontId, setFontId] = useState(DEFAULT_FONT)
  const [fireworksActive, setFireworksActive] = useState(false)

  // Gift QR: owner switch visibility (?owner=1, remembered) and recipient
  // entry (?gift=1). The owner switch defaults to OFF on every visit.
  const [ownerUnlocked] = useState(() => getInitialOwnerMode())
  const [recipientGift] = useState(() => getInitialGiftFlag())
  const [giftEnabled, setGiftEnabled] = useState(false)

  const cleanName = normalizeName(nameInput)
  const cleanMessage = selectedMessageKey ? '' : normalizeMessage(customMessage)
  const activeMessageText = selectedMessageKey ? t(selectedMessageKey) : cleanMessage

  const shareText = activeMessageText
    ? cleanName
      ? `${t('greeting.recipientLabel')} ${cleanName} — ${activeMessageText}`
      : activeMessageText
    : cleanName
      ? t('wishWithName', { name: cleanName })
      : t('wish')

  useEffect(() => {
    syncUrlParams({
      name: cleanName,
      template: templateId,
      lang,
      messageKey: selectedMessageKey,
      message: cleanMessage,
    })
  }, [cleanName, templateId, lang, selectedMessageKey, cleanMessage])

  const handleSelectLibraryMessage = useCallback((msgKey) => {
    if (!isValidMessageKey(msgKey)) return
    setSelectedMessageKey(msgKey)
    setCustomMessage('')
  }, [])

  const handleCustomMessageChange = useCallback((nextText) => {
    setSelectedMessageKey('')
    setCustomMessage(nextText)
  }, [])

  const handleResetMessage = useCallback(() => {
    setSelectedMessageKey('')
    setCustomMessage('')
  }, [])

  const handleResetStyle = useCallback(() => {
    setBgColor('')
    setTextColor('')
    setFontId(DEFAULT_FONT)
  }, [])

  const handleMidnight = useCallback(() => {
    setFireworksActive(true)
  }, [])

  const handleToggleFireworks = useCallback(() => {
    setFireworksActive((prev) => !prev)
  }, [])

  const handleAutoStopFireworks = useCallback(() => {
    setFireworksActive(false)
  }, [])

  return (
    <>
      <FireworksCanvas
        active={fireworksActive}
        reducedMotion={reducedMotion}
        onAutoStop={handleAutoStopFireworks}
      />

      <main className="relative z-10 mx-auto max-w-5xl space-y-10 px-4 pt-8 pb-12 sm:space-y-14 sm:px-6 sm:pt-12 sm:pb-16">
        <Countdown
          onMidnight={handleMidnight}
          fireworksActive={fireworksActive}
          reducedMotion={reducedMotion}
          onToggleFireworks={handleToggleFireworks}
        />

        <GreetingCard
          nameInput={nameInput}
          onNameChange={setNameInput}
          templateId={templateId}
          onTemplateChange={setTemplateId}
          selectedMessageKey={selectedMessageKey}
          onSelectLibraryMessage={handleSelectLibraryMessage}
          customMessage={customMessage}
          onCustomMessageChange={handleCustomMessageChange}
          onResetMessage={handleResetMessage}
          bgColor={bgColor}
          onBgColorChange={setBgColor}
          textColor={textColor}
          onTextColorChange={setTextColor}
          fontId={fontId}
          onFontIdChange={setFontId}
          onResetStyle={handleResetStyle}
          lang={lang}
          shareText={shareText}
        />

        <ShareBar
          name={cleanName}
          template={templateId}
          lang={lang}
          messageKey={selectedMessageKey}
          message={cleanMessage}
          shareText={shareText}
          ownerUnlocked={ownerUnlocked}
          giftEnabled={giftEnabled}
          onGiftEnabledChange={setGiftEnabled}
          recipientGift={recipientGift}
        />

        <HighlightsSection />

        <CountdownPlaces />
      </main>

      <footer className="relative z-10 border-t border-gold/20 bg-night-deep/65 px-4 py-8 text-center">
        <KbachDivider className="mb-4" />
        <p className="mx-auto max-w-xl text-sm text-paper/82">{t('footer.wish')}</p>
        <p className="mt-2 text-xs text-gold-soft/75">{t('footer.credit')}</p>
      </footer>
    </>
  )
}
