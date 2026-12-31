import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Countdown from '../features/countdown/Countdown'
import FireworksCanvas from '../features/fireworks/FireworksCanvas'
import GreetingCard from '../features/greeting-card/GreetingCard'
import ShareBar from '../features/greeting-card/ShareBar'
import CountdownPlaces from '../features/places/CountdownPlaces'
import HighlightsSection from '../features/media/HighlightsSection'
import GiftPrompt from '../features/gift/GiftPrompt'
import { KbachDivider } from '../components/ui/Ornament'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { useCelebrationAudio } from '../hooks/useCelebrationAudio'
import {
  DEFAULT_FONT,
  getInitialCardParams,
  isValidMessageKey,
  normalizeMessage,
  normalizeName,
  syncUrlParams,
} from '../utils/urlParams'

export default function Home({ musicControlRef }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.resolvedLanguage || i18n.language || 'km'
  const reducedMotion = usePrefersReducedMotion()
  const celebration = useCelebrationAudio()
  const musicWasPlayingRef = useRef(false)

  const [initial] = useState(() => getInitialCardParams())
  const [nameInput, setNameInput] = useState(initial.name)
  const [templateId, setTemplateId] = useState(initial.template)
  const [selectedMessageKey, setSelectedMessageKey] = useState(initial.messageKey)
  const [customMessage, setCustomMessage] = useState(initial.message)
  const [bgColor, setBgColor] = useState('')
  const [textColor, setTextColor] = useState('')
  const [fontId, setFontId] = useState(DEFAULT_FONT)
  const [fireworksActive, setFireworksActive] = useState(false)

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

  const pauseMusicForFireworks = useCallback(() => {
    const music = musicControlRef?.current
    if (music && typeof music.pause === 'function') {
      const wasPlaying = music.pause()
      if (wasPlaying) musicWasPlayingRef.current = true
    }
  }, [musicControlRef])

  const resumeMusicAfterFireworks = useCallback(() => {
    if (!musicWasPlayingRef.current) return
    musicWasPlayingRef.current = false
    const music = musicControlRef?.current
    if (music && typeof music.resume === 'function') {
      void music.resume()
    }
  }, [musicControlRef])

  const handleMidnight = useCallback(() => {
    pauseMusicForFireworks()
    // Called from an effect (not a click), so play() may be blocked by autoplay policy.
    // We still attempt it; the preview button path is the user-gesture-safe path.
    void celebration.play()
    setFireworksActive(true)
  }, [celebration, pauseMusicForFireworks])

  const handleToggleFireworks = useCallback(() => {
    if (fireworksActive) {
      // Manual stop: stop sound and animation immediately.
      celebration.stopNow()
      setFireworksActive(false)
      resumeMusicAfterFireworks()
      return
    }

    // Pause background music first (if it was playing) and remember its state.
    pauseMusicForFireworks()

    // IMPORTANT: call play() directly inside this click handler (user gesture).
    void celebration.play()

    setFireworksActive(true)
  }, [fireworksActive, celebration, pauseMusicForFireworks, resumeMusicAfterFireworks])

  const handleAutoStopFireworks = useCallback(() => {
    // Natural end: fade sound out, then pause/reset/restore volume, then resume music.
    void celebration.fadeOutAndStop().then((completed) => {
      if (completed) resumeMusicAfterFireworks()
    })
    setFireworksActive(false)
  }, [celebration, resumeMusicAfterFireworks])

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
        />

        <HighlightsSection />

        <CountdownPlaces />
      </main>

      <GiftPrompt />

      <footer className="relative z-10 border-t border-gold/20 bg-night-deep/65 px-4 py-8 text-center">
        <KbachDivider className="mb-4" />
        <p className="mx-auto max-w-xl text-sm text-paper/82">{t('footer.wish')}</p>
        <p className="mt-2 text-xs text-gold-soft/75">{t('footer.credit')}</p>
      </footer>
    </>
  )
}
