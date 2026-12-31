import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  classifyMediaRef,
  getCloudinaryImageSrcSet,
  getCloudinaryImageUrl,
  getCloudinaryVideoUrl,
  isCloudinaryDeliveryUrl,
  isCloudinaryConfigured,
  resolveMediaUrl,
} from '../../services/cloudinary'
import { LotusEmblem } from './Ornament'

/**
 * Responsive, lazy-loaded image with a graceful fallback if missing or
 * unconfigured.
 *
 * Accepts either:
 *  - `source`: a central media-config reference (full URL, /public path or
 *    Cloudinary public ID), or
 *  - `publicId`: a Cloudinary public ID (legacy/direct usage).
 *
 * Cloudinary images get responsive srcSet + crossOrigin="anonymous" (safe for
 * canvas PNG export). Direct/third-party URLs are loaded normally so a
 * missing CORS header can never break the image.
 */
export function CloudinaryImage({
  publicId = '',
  source = '',
  alt,
  widths = [400, 640, 800],
  aspectRatio = 16 / 10,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px',
  className = '',
  fallbackTitle = '',
}) {
  const { t } = useTranslation()
  const [failed, setFailed] = useState(false)

  const mediaRef = (source || publicId || '').trim()
  const kind = classifyMediaRef(mediaRef)

  useEffect(() => {
    setFailed(false)
  }, [mediaRef])

  const configured = isCloudinaryConfigured()
  const fallbackWidth = widths[Math.min(1, widths.length - 1)] || 640
  const fallbackHeight = Math.round(fallbackWidth / aspectRatio)

  // Cloudinary public IDs keep the responsive transformation pipeline.
  const isCloudinaryRef = kind === 'cloudinary'
  const cloudSrc =
    isCloudinaryRef && configured
      ? getCloudinaryImageUrl(mediaRef, { width: fallbackWidth, height: fallbackHeight })
      : ''
  const cloudSrcSet =
    isCloudinaryRef && configured
      ? getCloudinaryImageSrcSet(mediaRef, widths, { aspectRatio })
      : ''

  // Direct URLs and /public files are used as-is.
  const directSrc = kind === 'direct' || kind === 'local' ? resolveMediaUrl(mediaRef, 'image') : ''

  const src = cloudSrc || directSrc
  const showFallback = kind === 'empty' || failed || (isCloudinaryRef && (!configured || !cloudSrc))

  if (showFallback || !src) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackTitle || t('media.imageUnavailable')}
        className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#2d1858] via-[#1b1446] to-[#3f1642] px-4 text-center ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-gold/15 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-lotus/20 blur-2xl"
        />
        <LotusEmblem className="relative h-10 w-10 opacity-90" />
        {fallbackTitle && (
          <span className="relative mt-2 line-clamp-1 text-sm font-semibold text-gold-soft">
            {fallbackTitle}
          </span>
        )}
        <span className="relative mt-0.5 text-[11px] text-paper/65">
          {t('media.imageUnavailable')}
        </span>
      </div>
    )
  }

  const useCors = isCloudinaryDeliveryUrl(src)

  return (
    <img
      src={src}
      srcSet={cloudSrcSet || undefined}
      sizes={cloudSrcSet ? sizes : undefined}
      alt={alt}
      loading="lazy"
      decoding="async"
      crossOrigin={useCors ? 'anonymous' : undefined}
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${className}`}
    />
  )
}

/**
 * Lazy-loaded video using IntersectionObserver + preload="none" with a clean
 * fallback when the reference is empty/unavailable.
 *
 * Accepts `source`/`posterSource` config references or legacy
 * `publicId`/`posterPublicId` Cloudinary IDs.
 */
export function CloudinaryVideo({
  publicId = '',
  source = '',
  posterPublicId = '',
  posterSource = '',
  className = '',
  controls = true,
  muted = false,
  loop = false,
  title = '',
}) {
  const { t } = useTranslation()
  const containerRef = useRef(null)
  const [inView, setInView] = useState(false)
  const [failed, setFailed] = useState(false)

  const videoRef = (source || publicId || '').trim()
  const posterRef = (posterSource || posterPublicId || '').trim()
  const videoKind = classifyMediaRef(videoRef)
  const posterKind = classifyMediaRef(posterRef)

  useEffect(() => {
    setFailed(false)
  }, [videoRef])

  useEffect(() => {
    const node = containerRef.current
    if (!node || typeof IntersectionObserver !== 'function') {
      setInView(true)
      return undefined
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true)
          observer.disconnect()
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const configured = isCloudinaryConfigured()

  let src = ''
  if (inView && videoKind !== 'empty') {
    if (videoKind === 'cloudinary') {
      src = configured ? getCloudinaryVideoUrl(videoRef) : ''
    } else {
      src = resolveMediaUrl(videoRef, 'video')
    }
  }

  let poster = ''
  if (posterKind !== 'empty') {
    if (posterKind === 'cloudinary') {
      poster = configured
        ? getCloudinaryImageUrl(posterRef, { width: 800, height: 450 })
        : ''
    } else {
      poster = resolveMediaUrl(posterRef, 'image')
    }
  }

  const showFallback =
    videoKind === 'empty' ||
    failed ||
    (videoKind === 'cloudinary' && (!configured || !src))

  return (
    <div
      ref={containerRef}
      className={`relative aspect-video w-full overflow-hidden rounded-2xl border border-gold/30 bg-night-deep ${className}`}
    >
      {showFallback ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center text-paper/75">
          <LotusEmblem className="h-9 w-9 opacity-85" />
          <p className="text-xs sm:text-sm">{t('media.videoUnavailable')}</p>
        </div>
      ) : inView && src ? (
        <video
          src={src}
          poster={poster || undefined}
          title={title}
          controls={controls}
          muted={muted}
          loop={loop}
          playsInline
          preload="none"
          crossOrigin={isCloudinaryDeliveryUrl(src) ? 'anonymous' : undefined}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="h-full w-full animate-pulse bg-night-soft/60" aria-hidden="true" />
      )}
    </div>
  )
}
