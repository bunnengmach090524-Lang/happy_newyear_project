import { MESSAGE_CATEGORIES } from '../features/greeting-card/messageLibrary'

export const SUPPORTED_LANGS = ['km', 'en', 'zh', 'fr']
export const DEFAULT_LANG = 'km'
export const LANG_STORAGE_KEY = 'happy-new-year-2027:lang'

export const TEMPLATE_IDS = [
  'lotus-night',
  'angkor-dawn',
  'temple-paper',
  'lantern-festival',
  'khmer-traditional',
  'luxury-gold',
  'romantic',
  'family',
  'modern',
]
export const DEFAULT_TEMPLATE = 'lotus-night'

export const FONT_IDS = [
  'default',
  'kantumruy',
  'moul',
  'battambang',
  'playfair',
  'noto-sc',
]
export const DEFAULT_FONT = 'default'

export const MAX_NAME_LENGTH = 40
export const MAX_MESSAGE_LENGTH = 280

const VALID_MESSAGE_KEYS = new Set(
  MESSAGE_CATEGORIES.flatMap((cat) =>
    Array.from({ length: cat.count }, (_, idx) => `messageLibrary.items.${cat.id}.${idx}`),
  ),
)

export function sanitizeNameInput(value) {
  if (typeof value !== 'string') return ''
  // Remove control characters and collapse newlines/tabs into spaces while preserving typing spaces.
  return value
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/ {2,}/g, ' ')
    .slice(0, MAX_NAME_LENGTH)
}

export function normalizeName(value) {
  return sanitizeNameInput(value).trim()
}

export function sanitizeMessageInput(value) {
  if (typeof value !== 'string') return ''
  // Keep intentional single line breaks for card poems/messages, strip other control chars.
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ')
    .replace(/\n{4,}/g, '\n\n\n')
    .slice(0, MAX_MESSAGE_LENGTH)
}

export function normalizeMessage(value) {
  return sanitizeMessageInput(value).trim()
}

export function isValidLang(value) {
  return typeof value === 'string' && SUPPORTED_LANGS.includes(value)
}

export function isValidTemplate(value) {
  return typeof value === 'string' && TEMPLATE_IDS.includes(value)
}

export function isValidFont(value) {
  return typeof value === 'string' && FONT_IDS.includes(value)
}

export function isValidHexColor(value) {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value)
}

export function isValidMessageKey(value) {
  return typeof value === 'string' && VALID_MESSAGE_KEYS.has(value)
}

export function getStoredLang() {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY)
    return isValidLang(saved) ? saved : null
  } catch {
    return null
  }
}

export function saveStoredLang(lang) {
  if (!isValidLang(lang)) return
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang)
  } catch {
    // Ignore storage errors (private browsing, quota, etc.).
  }
}

export function getInitialLang() {
  if (typeof window === 'undefined') return DEFAULT_LANG
  const params = new URLSearchParams(window.location.search)
  const fromUrl = params.get('lang')
  if (isValidLang(fromUrl)) return fromUrl
  return getStoredLang() || DEFAULT_LANG
}

export function getInitialCardParams() {
  if (typeof window === 'undefined') {
    return { name: '', template: DEFAULT_TEMPLATE, messageKey: '', message: '' }
  }
  const params = new URLSearchParams(window.location.search)
  const rawName = params.get('name') || ''
  const rawTemplate = params.get('template') || ''
  const rawMessage = normalizeMessage(params.get('msg') || '')
  const rawMessageKey = params.get('msgKey') || ''

  // Custom typed/edited message takes precedence over a library key.
  const hasCustomMessage = Boolean(rawMessage)
  return {
    name: normalizeName(rawName),
    template: isValidTemplate(rawTemplate) ? rawTemplate : DEFAULT_TEMPLATE,
    messageKey: !hasCustomMessage && isValidMessageKey(rawMessageKey) ? rawMessageKey : '',
    message: hasCustomMessage ? rawMessage : '',
  }
}

function applyCardParamsToUrl(url, { name, template, lang, messageKey, message }) {
  const cleanName = normalizeName(name)
  const cleanTemplate = isValidTemplate(template) ? template : DEFAULT_TEMPLATE
  const cleanLang = isValidLang(lang) ? lang : DEFAULT_LANG
  const cleanMessage = normalizeMessage(message)
  const cleanMessageKey = isValidMessageKey(messageKey) ? messageKey : ''

  if (cleanName) {
    url.searchParams.set('name', cleanName)
  } else {
    url.searchParams.delete('name')
  }
  url.searchParams.set('template', cleanTemplate)
  url.searchParams.set('lang', cleanLang)

  if (cleanMessage) {
    url.searchParams.set('msg', cleanMessage)
    url.searchParams.delete('msgKey')
  } else if (cleanMessageKey) {
    url.searchParams.set('msgKey', cleanMessageKey)
    url.searchParams.delete('msg')
  } else {
    url.searchParams.delete('msg')
    url.searchParams.delete('msgKey')
  }
}

export function parsePageParam(rawValue) {
  if (typeof rawValue !== 'string' || !/^\d+$/.test(rawValue.trim())) return 1
  const parsed = Number.parseInt(rawValue.trim(), 10)
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1
}

export function getInitialPlacesPage() {
  if (typeof window === 'undefined') return 1
  const params = new URLSearchParams(window.location.search)
  return parsePageParam(params.get('page'))
}

export function syncPlacesPageParam(page) {
  if (typeof window === 'undefined') return
  const next = new URL(window.location.href)
  const safePage = Number.isInteger(page) && page >= 1 ? page : 1
  if (safePage > 1) {
    next.searchParams.set('page', String(safePage))
  } else {
    next.searchParams.delete('page')
  }
  const current = window.location.pathname + window.location.search + window.location.hash
  const updated = next.pathname + next.search + next.hash
  if (current !== updated) {
    window.history.replaceState(null, '', updated)
  }
}

export function buildShareUrl({
  name,
  template,
  lang,
  messageKey = '',
  message = '',
}) {
  const url = new URL(window.location.href)
  applyCardParamsToUrl(url, { name, template, lang, messageKey, message })
  // Never include the Countdown Places pagination param in greeting card share links.
  url.searchParams.delete('page')
  // Strip legacy owner/gift params from shared links.
  url.searchParams.delete('owner')
  url.searchParams.delete('gift')
  url.hash = ''
  return url.toString()
}

export function syncUrlParams({ name, template, lang, messageKey = '', message = '' }) {
  if (typeof window === 'undefined') return
  const next = new URL(window.location.href)
  applyCardParamsToUrl(next, { name, template, lang, messageKey, message })

  const current = window.location.pathname + window.location.search + window.location.hash
  const updated = next.pathname + next.search + next.hash
  if (current !== updated) {
    window.history.replaceState(null, '', updated)
  }
}
