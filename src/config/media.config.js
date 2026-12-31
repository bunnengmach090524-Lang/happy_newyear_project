/**
 * ============================================================================
 *  MEDIA CONFIG — the ONE file to edit for every image, music and video URL.
 * ============================================================================
 *
 *  Every field accepts EITHER:
 *    • a full URL (https://...) — paste a Cloudinary "Copy URL" / any host link,
 *    • a Cloudinary public ID  — e.g. happy-new-year-2027/places/kampot,
 *    • a file stored in /public — e.g. images/gift-qr.png or media/clip.mp4,
 *    • an empty string ''       — the app shows its built-in fallback UI and
 *                                  never throws or shows a raw error message.
 *
 *  Place photos are keyed by place `id` from
 *  src/features/places/data/places.js. Add/replace a single entry to change
 *  one card; set it to '' to show the designed placeholder for that card.
 *
 *  🔒 SECURITY
 *  -----------
 *  Only PUBLIC delivery URLs and unsigned Cloudinary public IDs belong here.
 *  NEVER put your Cloudinary API key or API secret in this file or in any
 *  frontend code. Vite only exposes variables prefixed with VITE_ to the
 *  browser bundle; API_SECRET / API_KEY in .env are build-machine-only.
 * ============================================================================
 */

export const MEDIA_CONFIG = {
  /* ------------------------------------------------------------------ */
  /* Countdown/background music (played by the music button in the top bar). */
  /* Use a full Cloudinary URL or a Cloudinary public ID.                   */
  /* Leave '' to show the built-in fallback (no errors).                    */
  /* ------------------------------------------------------------------ */
  countdownMusic: 'https://res.cloudinary.com/qmc4dx8b/video/upload/v1798693067/music-countdown.mp3',
  // Legacy key (kept for compatibility). `countdownMusic` takes priority.
  music: 'https://res.cloudinary.com/qmc4dx8b/video/upload/v1798693067/music-countdown.mp3',

  /* ------------------------------------------------------------------ */
  /* Short celebration clip for the lazy-loaded "Highlights" section.   */
  /* The player only fetches the clip when it scrolls near the viewport. */
  /* A small placeholder clip ships in /public/media; replace it with    */
  /* your Cloudinary URL/public ID (or set to '' for the fallback tile). */
  /* ------------------------------------------------------------------ */
  video: 'https://res.cloudinary.com/qmc4dx8b/video/upload/v1798693022/video-fireworks.mp4',
  videoPoster: 'https://res.cloudinary.com/qmc4dx8b/video/upload/v1798693022/video-fireworks.mp4', // Optional poster image URL / public ID / /public path.

  /* ------------------------------------------------------------------ */
  /* Fireworks sound effect (looped while fireworks are visible).        */
  /* Leave '' to keep fireworks silent (no errors).                     */
  /* ------------------------------------------------------------------ */
  fireworksSound: 'https://res.cloudinary.com/qmc4dx8b/video/upload/v1798693064/sound-fireworks.wav',

  /* ------------------------------------------------------------------ */
  /* Tea's gift QR code, shown to recipients when a share link carries   */
  /* ?gift=1. Replace the placeholder file with the real QR image.       */
  /* ------------------------------------------------------------------ */
  giftQr: 'images/gift-qr.png',

  /* ------------------------------------------------------------------ */
  /* Place card photos, keyed by place id.                               */
  /* ------------------------------------------------------------------ */
  placeImages: {
    // Phnom Penh
    'phnom-penh': 'happy-new-year-2027/places/phnom-penh',
    'phnom-penh-pochentong': '',
    'phnom-penh-chamkar-sne-cruise': '',

    // Provinces with countdown events
    'siem-reap': '',
    battambang: 'happy-new-year-2027/places/battambang',
    pailin: 'happy-new-year-2027/places/pailin',
    'preah-sihanouk': 'happy-new-year-2027/places/preah-sihanouk',
    kampot: '',
    'kampong-speu': '',

    // Remaining capital/province cards (placeholder artwork until uploaded)
    'banteay-meanchey': 'happy-new-year-2027/places/banteay-meanchey',
    'kampong-cham': 'happy-new-year-2027/places/kampong-cham',
    'kampong-chhnang': 'happy-new-year-2027/places/kampong-chhnang',
    'kampong-thom': 'happy-new-year-2027/places/kampong-thom',
    kandal: 'happy-new-year-2027/places/kandal',
    kep: 'happy-new-year-2027/places/kep',
    'koh-kong': 'happy-new-year-2027/places/koh-kong',
    kratie: 'happy-new-year-2027/places/kratie',
    mondulkiri: 'happy-new-year-2027/places/mondulkiri',
    'oddar-meanchey': 'happy-new-year-2027/places/oddar-meanchey',
    'preah-vihear': 'happy-new-year-2027/places/preah-vihear',
    'prey-veng': 'happy-new-year-2027/places/prey-veng',
    pursat: 'happy-new-year-2027/places/pursat',
    ratanakiri: 'happy-new-year-2027/places/ratanakiri',
    'stung-treng': 'happy-new-year-2027/places/stung-treng',
    'svay-rieng': 'happy-new-year-2027/places/svay-rieng',
    takeo: 'happy-new-year-2027/places/takeo',
    'tboung-khmum': 'happy-new-year-2027/places/tboung-khmum',
  },
}

/**
 * Return the configured image reference for a place id, or '' when none.
 * @param {string} placeId
 * @returns {string}
 */
export function getPlaceImageRef(placeId) {
  if (!placeId || !MEDIA_CONFIG.placeImages) return ''
  const ref = MEDIA_CONFIG.placeImages[placeId]
  return typeof ref === 'string' ? ref.trim() : ''
}

export default MEDIA_CONFIG
