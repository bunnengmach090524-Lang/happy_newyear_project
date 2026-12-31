import { useTranslation } from 'react-i18next'
import { CloudinaryVideo } from '../../components/ui/CloudinaryMedia'
import { MEDIA_CONFIG } from '../../config/media.config'

/**
 * Short celebration clip section. The player is lazy: it only starts loading
 * when scrolled near the viewport (see CloudinaryVideo's IntersectionObserver
 * + preload="none"). An empty `video` config renders the built-in fallback.
 */
export default function HighlightsSection() {
  const { t } = useTranslation()

  return (
    <section
      id="highlights"
      className="scroll-mt-24 rounded-3xl border border-gold/30 bg-night-soft/55 p-5 shadow-xl shadow-black/25 backdrop-blur-sm sm:p-7"
    >
      <div className="space-y-2 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-lotus/45 bg-lotus/15 px-3.5 py-1 text-xs font-semibold text-lotus-soft">
          <span className="h-2 w-2 rounded-full bg-lotus" aria-hidden="true" />
          {t('mediaSection.badge')}
        </span>
        <h2 className="font-title text-xl text-gold-soft sm:text-2xl">
          {t('mediaSection.title')}
        </h2>
        <p className="mx-auto max-w-2xl text-sm text-paper/78">
          {t('mediaSection.subtitle')}
        </p>
      </div>

      <div className="mx-auto mt-5 max-w-3xl">
        <CloudinaryVideo
          source={MEDIA_CONFIG.video}
          posterSource={MEDIA_CONFIG.videoPoster}
          title={t('mediaSection.title')}
        />
      </div>
    </section>
  )
}
