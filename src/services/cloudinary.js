/**
 * Cloudinary delivery URL helper (frontend-safe, unsigned delivery URLs only).
 * Never place Cloudinary API keys or secrets in client-side code.
 */

const CLOUD_NAME = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '').trim()
const BASE_HOST = 'https://res.cloudinary.com'

export function getCloudinaryCloudName() {
  return CLOUD_NAME
}

/**
 * File extensions served as static files from /public (or any direct media host).
 * Used to tell a local file path apart from a Cloudinary public ID.
 */
const MEDIA_FILE_EXTENSION_RE =
  /\.(png|jpe?g|gif|webp|svg|avif|bmp|ico|mp3|wav|ogg|m4a|aac|flac|mp4|webm|mov|m4v|ogv)(?:[?#].*)?$/i

/**
 * Classify a media reference coming from the central media config.
 *  - 'empty'      : no value (callers render the built-in fallback)
 *  - 'direct'     : full http(s)/data/blob URL
 *  - 'local'      : file inside /public (root-relative or extension-bearing path)
 *  - 'cloudinary' : Cloudinary public ID
 */
export function classifyMediaRef(ref) {
  if (typeof ref !== 'string') return 'empty'
  const value = ref.trim()
  if (!value) return 'empty'
  if (/^(https?:|data:|blob:)/i.test(value)) return 'direct'
  if (value.startsWith('/') || MEDIA_FILE_EXTENSION_RE.test(value)) return 'local'
  return 'cloudinary'
}

/**
 * Resolve any media reference from src/config/media.config.js into a URL the
 * browser can load. Returns '' for empty/unresolvable input so the UI can show
 * a fallback instead of a broken resource.
 *
 * `resourceType` is only used for Cloudinary public IDs ('image' | 'video';
 * Cloudinary serves audio under the 'video' resource type).
 */
export function resolveMediaUrl(ref, resourceType = 'image') {
  const kind = classifyMediaRef(ref)
  if (kind === 'empty') return ''
  const value = ref.trim()
  if (kind === 'direct') return value
  if (kind === 'local') {
    if (value.startsWith('/')) return value
    const base = import.meta.env.BASE_URL || '/'
    return `${base}${value.replace(/^\.?\//, '')}`
  }
  // Cloudinary public ID.
  if (!CLOUD_NAME) return ''
  return buildUrl(resourceType, value)
}

/**
 * True when a resolved URL points at Cloudinary (used to decide whether
 * crossOrigin="anonymous" is safe/needed for canvas exports).
 */
export function isCloudinaryDeliveryUrl(url) {
  return typeof url === 'string' && url.includes('res.cloudinary.com/')
}

export function isCloudinaryConfigured() {
  return Boolean(CLOUD_NAME)
}

function normalizePublicId(publicId) {
  if (typeof publicId !== 'string') return ''
  const trimmed = publicId.trim().replace(/^\/+/, '')
  if (!trimmed || trimmed.includes('..') || /^[a-z]+:/i.test(trimmed)) return ''
  return trimmed
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/')
}

function buildUrl(resourceType, publicId, transforms = []) {
  if (!CLOUD_NAME) return ''
  const safeId = normalizePublicId(publicId)
  if (!safeId) return ''
  const safeCloud = encodeURIComponent(CLOUD_NAME)
  const transformPart = transforms.filter(Boolean).join(',')
  return transformPart
    ? `${BASE_HOST}/${safeCloud}/${resourceType}/upload/${transformPart}/${safeId}`
    : `${BASE_HOST}/${safeCloud}/${resourceType}/upload/${safeId}`
}

/**
 * Responsive optimized image delivery URL (defaults to f_auto,q_auto).
 */
export function getCloudinaryImageUrl(
  publicId,
  {
    width,
    height,
    crop = 'fill',
    gravity = 'auto',
    format = 'auto',
    quality = 'auto',
    dpr,
  } = {},
) {
  const transforms = []
  if (format) transforms.push(`f_${format}`)
  if (quality) transforms.push(`q_${quality}`)
  if (width) transforms.push(`w_${Math.round(width)}`)
  if (height) transforms.push(`h_${Math.round(height)}`)
  if (width && height && crop) transforms.push(`c_${crop}`)
  if (width && height && crop === 'fill' && gravity) transforms.push(`g_${gravity}`)
  if (dpr) transforms.push(`dpr_${dpr}`)
  return buildUrl('image', publicId, transforms)
}

/**
 * Responsive srcSet string for Cloudinary images.
 */
export function getCloudinaryImageSrcSet(
  publicId,
  widths = [400, 640, 800, 1200],
  options = {},
) {
  if (!isCloudinaryConfigured() || !normalizePublicId(publicId)) return ''
  const aspectRatio = options.aspectRatio || null
  return widths
    .map((w) => {
      const height = aspectRatio ? Math.round(w / aspectRatio) : options.height
      const url = getCloudinaryImageUrl(publicId, { ...options, width: w, height })
      return url ? `${url} ${w}w` : ''
    })
    .filter(Boolean)
    .join(', ')
}

/**
 * Video delivery URL (lazy-load in the player with preload="none").
 */
export function getCloudinaryVideoUrl(
  publicId,
  { width, format = 'auto', quality = 'auto' } = {},
) {
  const transforms = []
  if (format) transforms.push(`f_${format}`)
  if (quality) transforms.push(`q_${quality}`)
  if (width) transforms.push(`w_${Math.round(width)}`)
  return buildUrl('video', publicId, transforms)
}

/**
 * Audio delivery URL — Cloudinary serves audio files under the `video` resource type.
 */
export function getCloudinaryAudioUrl(publicId, { format = 'mp3', quality = 'auto' } = {}) {
  const transforms = []
  if (format) transforms.push(`f_${format}`)
  if (quality) transforms.push(`q_${quality}`)
  return buildUrl('video', publicId, transforms)
}

/**
 * Load an external/Cloudinary image with crossOrigin="anonymous" so drawing it
 * onto a greeting-card <canvas> never taints PNG exports.
 */
export function loadCorsImage(url, timeoutMs = 8000) {
  return new Promise((resolve, reject) => {
    if (!url) {
      reject(new Error('Missing image URL'))
      return
    }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.decoding = 'async'

    const timer = setTimeout(() => {
      img.onload = null
      img.onerror = null
      reject(new Error('Image load timed out'))
    }, timeoutMs)

    img.onload = () => {
      clearTimeout(timer)
      resolve(img)
    }
    img.onerror = () => {
      clearTimeout(timer)
      reject(new Error('Image failed to load'))
    }
    img.src = url
  })
}
