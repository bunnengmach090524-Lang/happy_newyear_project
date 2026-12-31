export const MESSAGE_CATEGORIES = [
  { id: 'parents', icon: '🙏', count: 3 },
  { id: 'friends', icon: '✨', count: 3 },
  { id: 'partner', icon: '💗', count: 3 },
  { id: 'teacher', icon: '🪷', count: 3 },
  { id: 'coworkers', icon: '🤝', count: 3 },
]

export function getMessageKeys(categoryId) {
  const cat = MESSAGE_CATEGORIES.find((item) => item.id === categoryId)
  const count = cat ? cat.count : 0
  return Array.from({ length: count }, (_, idx) => `messageLibrary.items.${categoryId}.${idx}`)
}

export const COLOR_BG_SWATCHES = [
  '#1b1446', // Deep night purple
  '#2d1447', // Royal plum
  '#4f163c', // Velvet lotus wine
  '#11293d', // Midnight sapphire
  '#16352e', // Emerald temple night
  '#3b2314', // Antique bronze
  '#fff8ea', // Warm ivory paper
  '#fde8ef', // Soft lotus blush
]

export const COLOR_TEXT_SWATCHES = [
  '#fff8ea', // Ivory paper
  '#f9d976', // Soft gold
  '#f2b632', // Royal gold
  '#ffd6e5', // Blush lotus
  '#e0f2fe', // Starlight ice
  '#1b1446', // Deep night purple
  '#5c1d3d', // Deep wine
  '#6b4509', // Antique bronze
]

export const FONT_OPTIONS = [
  { id: 'default', previewFamily: 'inherit' },
  { id: 'kantumruy', previewFamily: '"Kantumruy Pro", sans-serif' },
  { id: 'moul', previewFamily: '"Moul", "Kantumruy Pro", serif' },
  { id: 'battambang', previewFamily: '"Battambang", "Kantumruy Pro", serif' },
  { id: 'playfair', previewFamily: '"Playfair Display", Georgia, serif' },
  { id: 'noto-sc', previewFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif' },
]
