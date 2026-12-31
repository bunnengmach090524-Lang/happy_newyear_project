export const CARD_WIDTH = 1080
export const CARD_HEIGHT = 1350

/* ---------- Color & contrast helpers ---------- */

export function hexToRgb(hex) {
  if (typeof hex !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(hex)) return null
  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  }
}

export function rgbToHex(r, g, b) {
  const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)))
  return `#${[clamp(r), clamp(g), clamp(b)]
    .map((n) => n.toString(16).padStart(2, '0'))
    .join('')}`
}

export function shiftHex(hex, amount) {
  const rgb = hexToRgb(hex)
  if (!rgb) return hex
  return rgbToHex(rgb.r + amount, rgb.g + amount, rgb.b + amount)
}

export function hexWithAlpha(hex, alpha) {
  const rgb = hexToRgb(hex)
  if (!rgb) return hex
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`
}

export function getRelativeLuminance(hex) {
  const rgb = hexToRgb(hex)
  if (!rgb) return 0
  const toLinear = (c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b)
}

export function getContrastRatio(hexA, hexB) {
  if (!hexToRgb(hexA) || !hexToRgb(hexB)) return 21
  const l1 = getRelativeLuminance(hexA)
  const l2 = getRelativeLuminance(hexB)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

/* ---------- Template metadata (4 existing + 5 new distinct layouts) ---------- */

export const CARD_TEMPLATES = [
  {
    id: 'lotus-night',
    defaultBg: '#1b1446',
    defaultText: '#fff8ea',
    swatchBg: 'linear-gradient(150deg, #2d1b69 0%, #1b1446 55%, #0e0926 100%)',
    swatchAccent: '#e8578b',
    swatchBorder: '#f2b632',
    swatchStyle: 'lotus',
    isLight: false,
    theme: {
      headlineColor: '#fff8ea',
      yearStops: ['#fff4cc', '#f9d976', '#e59d1c'],
      recipientLabelColor: '#f497b8',
      recipientTextColor: '#fff8ea',
      recipientBg: 'rgba(232, 87, 139, 0.22)',
      recipientBorder: 'rgba(242, 182, 50, 0.72)',
      wishColor: 'rgba(255, 248, 234, 0.94)',
      footerColor: 'rgba(249, 217, 118, 0.88)',
      dividerColor: '#f2b632',
      dividerGem: '#e8578b',
    },
  },
  {
    id: 'angkor-dawn',
    defaultBg: '#2d1858',
    defaultText: '#fff8ea',
    swatchBg: 'linear-gradient(180deg, #16103b 0%, #4b1d5f 48%, #c74a7e 80%, #f2b632 100%)',
    swatchAccent: '#f9d976',
    swatchBorder: '#f2b632',
    swatchStyle: 'horizon',
    isLight: false,
    theme: {
      headlineColor: '#fff8ea',
      yearStops: ['#fff8ea', '#f9d976', '#f2b632'],
      recipientLabelColor: '#fde68a',
      recipientTextColor: '#fff8ea',
      recipientBg: 'rgba(27, 20, 70, 0.48)',
      recipientBorder: 'rgba(249, 217, 118, 0.75)',
      wishColor: '#fff8ea',
      footerColor: '#fff0c2',
      dividerColor: '#f9d976',
      dividerGem: '#f497b8',
    },
  },
  {
    id: 'temple-paper',
    defaultBg: '#fff6e4',
    defaultText: '#1b1446',
    swatchBg: 'linear-gradient(160deg, #fffaf0 0%, #faedd5 65%, #f0d7ac 100%)',
    swatchAccent: '#c98a18',
    swatchBorder: '#c98a18',
    swatchStyle: 'scroll',
    isLight: true,
    theme: {
      headlineColor: '#1b1446',
      yearStops: ['#b8790f', '#e5a422', '#9c5f08'],
      recipientLabelColor: '#c9336b',
      recipientTextColor: '#1b1446',
      recipientBg: 'rgba(232, 87, 139, 0.12)',
      recipientBorder: 'rgba(201, 138, 24, 0.65)',
      wishColor: '#2a205c',
      footerColor: '#6d4b13',
      dividerColor: '#c98a18',
      dividerGem: '#e8578b',
    },
  },
  {
    id: 'lantern-festival',
    defaultBg: '#25134d',
    defaultText: '#fff8ea',
    swatchBg: 'linear-gradient(175deg, #1b0f3f 0%, #2f1452 52%, #5e1d52 100%)',
    swatchAccent: '#f9b93f',
    swatchBorder: '#f497b8',
    swatchStyle: 'lantern',
    isLight: false,
    theme: {
      headlineColor: '#fff8ea',
      yearStops: ['#fff2c6', '#f7be3d', '#e8578b'],
      recipientLabelColor: '#f9d976',
      recipientTextColor: '#fff8ea',
      recipientBg: 'rgba(242, 182, 50, 0.16)',
      recipientBorder: 'rgba(244, 151, 184, 0.72)',
      wishColor: 'rgba(255, 248, 234, 0.94)',
      footerColor: 'rgba(244, 151, 184, 0.92)',
      dividerColor: '#f9d976',
      dividerGem: '#e8578b',
    },
  },
  {
    id: 'khmer-traditional',
    defaultBg: '#22103f',
    defaultText: '#fff8ea',
    swatchBg: 'linear-gradient(180deg, #331047 0%, #1b1446 65%, #4a1230 100%)',
    swatchAccent: '#f2b632',
    swatchBorder: '#f2b632',
    swatchStyle: 'arch',
    isLight: false,
    theme: {
      headlineColor: '#fceab8',
      yearStops: ['#fff4cc', '#f2b632', '#c97e12'],
      recipientLabelColor: '#f497b8',
      recipientTextColor: '#fff8ea',
      recipientBg: 'rgba(130, 24, 65, 0.42)',
      recipientBorder: '#f2b632',
      wishColor: '#fff8ea',
      footerColor: '#f9d976',
      dividerColor: '#f2b632',
      dividerGem: '#e8578b',
    },
  },
  {
    id: 'luxury-gold',
    defaultBg: '#120d26',
    defaultText: '#f9e7b2',
    swatchBg: 'radial-gradient(circle at 50% 35%, #2b1e4a 0%, #120d26 70%, #090616 100%)',
    swatchAccent: '#f9d976',
    swatchBorder: '#e5a92a',
    swatchStyle: 'medallion',
    isLight: false,
    theme: {
      headlineColor: '#f9d976',
      yearStops: ['#fff8dc', '#f2b632', '#c98a18'],
      recipientLabelColor: '#f497b8',
      recipientTextColor: '#fff8ea',
      recipientBg: 'rgba(242, 182, 50, 0.14)',
      recipientBorder: 'rgba(242, 182, 50, 0.78)',
      wishColor: '#fff8ea',
      footerColor: '#f2b632',
      dividerColor: '#f2b632',
      dividerGem: '#fff8ea',
    },
  },
  {
    id: 'romantic',
    defaultBg: '#46153c',
    defaultText: '#fff5f8',
    swatchBg: 'radial-gradient(circle at 50% 38%, #6d2152 0%, #3d1438 62%, #1d0c2c 100%)',
    swatchAccent: '#f497b8',
    swatchBorder: '#f4b6c9',
    swatchStyle: 'oval',
    isLight: false,
    theme: {
      headlineColor: '#ffe3ec',
      yearStops: ['#fff8ea', '#f7b2cb', '#f2b632'],
      recipientLabelColor: '#f9d976',
      recipientTextColor: '#fff8ea',
      recipientBg: 'rgba(232, 87, 139, 0.34)',
      recipientBorder: 'rgba(249, 217, 118, 0.7)',
      wishColor: '#fff6fa',
      footerColor: '#f9c6d8',
      dividerColor: '#f497b8',
      dividerGem: '#f9d976',
    },
  },
  {
    id: 'family',
    defaultBg: '#fff8ea',
    defaultText: '#23194e',
    swatchBg: 'linear-gradient(180deg, #2b1652 0%, #2b1652 40%, #f2b632 42%, #fff8ea 44%, #fff8ea 100%)',
    swatchAccent: '#e8578b',
    swatchBorder: '#f2b632',
    swatchStyle: 'split',
    isLight: true,
    theme: {
      headlineColor: '#fff8ea',
      yearStops: ['#fff8ea', '#fde68a', '#f2b632'],
      recipientLabelColor: '#c9336b',
      recipientTextColor: '#1b1446',
      recipientBg: 'rgba(242, 182, 50, 0.2)',
      recipientBorder: 'rgba(232, 87, 139, 0.52)',
      wishColor: '#261b52',
      footerColor: '#7a4d10',
      dividerColor: '#e8578b',
      dividerGem: '#f2b632',
    },
  },
  {
    id: 'modern',
    defaultBg: '#16113a',
    defaultText: '#fff8ea',
    swatchBg: 'linear-gradient(135deg, #16113a 0%, #16113a 62%, #e8578b 62%, #e8578b 80%, #f2b632 80%)',
    swatchAccent: '#f2b632',
    swatchBorder: '#e8578b',
    swatchStyle: 'editorial',
    isLight: false,
    theme: {
      headlineColor: '#1b1446',
      yearStops: ['#fff8ea', '#f9d976', '#f2b632'],
      recipientLabelColor: '#f497b8',
      recipientTextColor: '#fff8ea',
      recipientBg: 'rgba(255, 248, 234, 0.1)',
      recipientBorder: 'rgba(242, 182, 50, 0.85)',
      wishColor: 'rgba(255, 248, 234, 0.94)',
      footerColor: '#f9d976',
      dividerColor: '#e8578b',
      dividerGem: '#f2b632',
    },
  },
]

export function getTemplateById(id) {
  return CARD_TEMPLATES.find((tpl) => tpl.id === id) || CARD_TEMPLATES[0]
}

/* ---------- Shared ornamental vector helpers ---------- */

function drawFourPointStar(ctx, x, y, r, color, alpha = 1) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = color
  ctx.translate(x, y)
  ctx.beginPath()
  ctx.moveTo(0, -r)
  ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0)
  ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r)
  ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0)
  ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function drawDiamond(ctx, x, y, rx, ry, fill, stroke, lineWidth = 2) {
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x, y - ry)
  ctx.lineTo(x + rx, y)
  ctx.lineTo(x, y + ry)
  ctx.lineTo(x - rx, y)
  ctx.closePath()
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill()
  }
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = lineWidth
    ctx.stroke()
  }
  ctx.restore()
}

function drawHeart(ctx, x, y, size, fill, stroke, alpha = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.globalAlpha = alpha
  ctx.beginPath()
  ctx.moveTo(0, size * 0.35)
  ctx.bezierCurveTo(-size * 0.85, -size * 0.25, -size * 0.95, -size * 0.95, 0, -size * 0.42)
  ctx.bezierCurveTo(size * 0.95, -size * 0.95, size * 0.85, -size * 0.25, 0, size * 0.35)
  ctx.closePath()
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill()
  }
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = 2
    ctx.stroke()
  }
  ctx.restore()
}

function drawKbachCorner(ctx, x, y, scaleX, scaleY, gold, accent) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scaleX, scaleY)

  ctx.strokeStyle = gold
  ctx.lineWidth = 3.5
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  ctx.beginPath()
  ctx.moveTo(0, 74)
  ctx.lineTo(0, 18)
  ctx.quadraticCurveTo(0, 0, 18, 0)
  ctx.lineTo(74, 0)
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(14, 54)
  ctx.bezierCurveTo(14, 24, 24, 14, 54, 14)
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(22, 40)
  ctx.quadraticCurveTo(22, 22, 40, 22)
  ctx.stroke()

  drawDiamond(ctx, 18, 18, 9, 9, accent, gold, 2)
  ctx.beginPath()
  ctx.arc(58, 14, 3.5, 0, Math.PI * 2)
  ctx.arc(14, 58, 3.5, 0, Math.PI * 2)
  ctx.fillStyle = gold
  ctx.fill()

  ctx.restore()
}

function drawDoubleFrame(ctx, w, h, outerColor, innerColor, accentColor, pad = 44) {
  ctx.save()
  ctx.strokeStyle = outerColor
  ctx.lineWidth = 5
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2)

  ctx.strokeStyle = innerColor
  ctx.lineWidth = 2
  ctx.strokeRect(pad + 14, pad + 14, w - (pad + 14) * 2, h - (pad + 14) * 2)

  const cp = pad + 26
  drawKbachCorner(ctx, cp, cp, 1, 1, outerColor, accentColor)
  drawKbachCorner(ctx, w - cp, cp, -1, 1, outerColor, accentColor)
  drawKbachCorner(ctx, cp, h - cp, 1, -1, outerColor, accentColor)
  drawKbachCorner(ctx, w - cp, h - cp, -1, -1, outerColor, accentColor)

  drawDiamond(ctx, w / 2, pad + 7, 14, 14, accentColor, outerColor, 2.5)
  drawDiamond(ctx, w / 2 - 28, pad + 7, 7, 7, outerColor, null)
  drawDiamond(ctx, w / 2 + 28, pad + 7, 7, 7, outerColor, null)

  drawDiamond(ctx, w / 2, h - pad - 7, 14, 14, accentColor, outerColor, 2.5)
  drawDiamond(ctx, w / 2 - 28, h - pad - 7, 7, 7, outerColor, null)
  drawDiamond(ctx, w / 2 + 28, h - pad - 7, 7, 7, outerColor, null)
  ctx.restore()
}

function drawLotusBlossom(ctx, cx, baseY, scale = 1, alpha = 1) {
  ctx.save()
  ctx.translate(cx, baseY)
  ctx.scale(scale, scale)
  ctx.globalAlpha = alpha

  const halo = ctx.createRadialGradient(0, -56, 12, 0, -56, 210)
  halo.addColorStop(0, 'rgba(249, 217, 118, 0.32)')
  halo.addColorStop(0.45, 'rgba(232, 87, 139, 0.2)')
  halo.addColorStop(1, 'rgba(232, 87, 139, 0)')
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(0, -56, 210, 0, Math.PI * 2)
  ctx.fill()

  const drawPetal = (angle, len, width, colorStart, colorEnd, stroke) => {
    ctx.save()
    ctx.rotate(angle)
    const grad = ctx.createLinearGradient(0, 0, 0, -len)
    grad.addColorStop(0, colorStart)
    grad.addColorStop(1, colorEnd)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(-width, -len * 0.32, -width * 0.82, -len * 0.82, 0, -len)
    ctx.bezierCurveTo(width * 0.82, -len * 0.82, width, -len * 0.32, 0, 0)
    ctx.closePath()
    ctx.fillStyle = grad
    ctx.fill()
    if (stroke) {
      ctx.strokeStyle = stroke
      ctx.lineWidth = 1.6
      ctx.stroke()
    }
    ctx.restore()
  }

  drawPetal(-1.12, 136, 42, '#9e235c', '#e8578b', 'rgba(249,217,118,0.45)')
  drawPetal(1.12, 136, 42, '#9e235c', '#e8578b', 'rgba(249,217,118,0.45)')
  drawPetal(-0.74, 152, 48, '#b82e6c', '#f0719f', 'rgba(249,217,118,0.55)')
  drawPetal(0.74, 152, 48, '#b82e6c', '#f0719f', 'rgba(249,217,118,0.55)')
  drawPetal(-0.37, 162, 50, '#d8457d', '#f9b3ca', 'rgba(255,240,196,0.65)')
  drawPetal(0.37, 162, 50, '#d8457d', '#f9b3ca', 'rgba(255,240,196,0.65)')
  drawPetal(0, 174, 52, '#e8578b', '#ffe0eb', 'rgba(255,248,234,0.8)')

  ctx.strokeStyle = '#f2b632'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(-132, 6)
  ctx.quadraticCurveTo(0, 26, 132, 6)
  ctx.stroke()

  ctx.strokeStyle = 'rgba(249, 217, 118, 0.45)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-190, 26)
  ctx.quadraticCurveTo(0, 42, 190, 26)
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(0, -14, 12, 0, Math.PI * 2)
  ctx.fillStyle = '#f9d976'
  ctx.fill()
  ctx.strokeStyle = '#c98a18'
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.restore()
}

function drawPrasatTower(ctx, cx, baseY, width, height) {
  ctx.beginPath()
  ctx.moveTo(cx - width * 0.56, baseY)
  const tiers = [
    [0.52, 0.22],
    [0.44, 0.22],
    [0.46, 0.36],
    [0.37, 0.36],
    [0.39, 0.5],
    [0.3, 0.5],
    [0.32, 0.63],
    [0.22, 0.63],
    [0.24, 0.74],
    [0.14, 0.74],
    [0.15, 0.84],
    [0.08, 0.84],
  ]
  for (const [hw, hRatio] of tiers) {
    ctx.lineTo(cx - width * hw, baseY - height * hRatio)
  }
  ctx.lineTo(cx, baseY - height)
  for (let i = tiers.length - 1; i >= 0; i -= 1) {
    const [hw, hRatio] = tiers[i]
    ctx.lineTo(cx + width * hw, baseY - height * hRatio)
  }
  ctx.lineTo(cx + width * 0.56, baseY)
  ctx.closePath()
  ctx.fill()
}

function drawAngkorSilhouette(ctx, w, horizonY, color) {
  ctx.save()
  ctx.fillStyle = color

  ctx.fillRect(96, horizonY - 40, w - 192, 42)
  ctx.fillRect(140, horizonY - 62, w - 280, 24)
  ctx.fillRect(218, horizonY - 82, w - 436, 22)

  const cx = w / 2
  drawPrasatTower(ctx, cx, horizonY - 70, 128, 222)
  drawPrasatTower(ctx, cx - 150, horizonY - 56, 94, 154)
  drawPrasatTower(ctx, cx + 150, horizonY - 56, 94, 154)
  drawPrasatTower(ctx, cx - 302, horizonY - 36, 74, 112)
  drawPrasatTower(ctx, cx + 302, horizonY - 36, 74, 112)

  ctx.fillRect(0, horizonY - 4, w, 10)
  ctx.restore()
}

function drawSkyLantern(ctx, x, y, scale = 1, alpha = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.globalAlpha = alpha

  const halo = ctx.createRadialGradient(0, -10, 6, 0, -10, 95)
  halo.addColorStop(0, 'rgba(255, 225, 138, 0.58)')
  halo.addColorStop(0.5, 'rgba(232, 118, 92, 0.2)')
  halo.addColorStop(1, 'rgba(232, 87, 139, 0)')
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(0, -10, 95, 0, Math.PI * 2)
  ctx.fill()

  const body = ctx.createLinearGradient(0, -56, 0, 34)
  body.addColorStop(0, '#ffd87a')
  body.addColorStop(0.55, '#f59e3d')
  body.addColorStop(1, '#c9456b')

  ctx.beginPath()
  ctx.moveTo(-26, -46)
  ctx.quadraticCurveTo(0, -58, 26, -46)
  ctx.bezierCurveTo(38, -22, 34, 8, 18, 30)
  ctx.lineTo(-18, 30)
  ctx.bezierCurveTo(-34, 8, -38, -22, -26, -46)
  ctx.closePath()
  ctx.fillStyle = body
  ctx.fill()

  ctx.strokeStyle = 'rgba(130, 42, 36, 0.35)'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(0, -52)
  ctx.lineTo(0, 30)
  ctx.moveTo(-14, -48)
  ctx.quadraticCurveTo(-18, -8, -10, 30)
  ctx.moveTo(14, -48)
  ctx.quadraticCurveTo(18, -8, 10, 30)
  ctx.stroke()

  const flame = ctx.createRadialGradient(0, 22, 2, 0, 18, 24)
  flame.addColorStop(0, '#fff9db')
  flame.addColorStop(0.6, 'rgba(255, 210, 102, 0.5)')
  flame.addColorStop(1, 'rgba(255, 180, 60, 0)')
  ctx.fillStyle = flame
  ctx.beginPath()
  ctx.arc(0, 18, 24, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#733022'
  ctx.fillRect(-16, 29, 32, 5)
  ctx.restore()
}

function drawStylizedFirework(ctx, cx, cy, r, primary, secondary) {
  ctx.save()
  ctx.translate(cx, cy)
  const rays = 16
  for (let i = 0; i < rays; i += 1) {
    const angle = (Math.PI * 2 * i) / rays
    const outer = i % 2 === 0 ? r : r * 0.72
    const inner = r * 0.16
    ctx.strokeStyle = i % 2 === 0 ? primary : secondary
    ctx.lineWidth = i % 2 === 0 ? 3 : 2
    ctx.lineCap = 'round'
    ctx.globalAlpha = i % 2 === 0 ? 0.78 : 0.55
    ctx.beginPath()
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner)
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer)
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(Math.cos(angle) * (outer + 6), Math.sin(angle) * (outer + 6), i % 2 === 0 ? 3.5 : 2.2, 0, Math.PI * 2)
    ctx.fillStyle = i % 2 === 0 ? '#fff8ea' : primary
    ctx.fill()
  }
  ctx.globalAlpha = 0.9
  ctx.beginPath()
  ctx.arc(0, 0, 5, 0, Math.PI * 2)
  ctx.fillStyle = '#fff8ea'
  ctx.fill()
  ctx.restore()
}

function drawKbachBand(ctx, w, y, primary, secondary, padX = 94) {
  ctx.save()
  ctx.strokeStyle = primary
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(padX, y - 16)
  ctx.lineTo(w - padX, y - 16)
  ctx.moveTo(padX, y + 16)
  ctx.lineTo(w - padX, y + 16)
  ctx.stroke()

  const step = 44
  for (let x = padX + 24; x <= w - padX - 24; x += step) {
    drawDiamond(ctx, x, y, 13, 13, null, primary, 2.2)
    drawDiamond(ctx, x, y, 5.5, 5.5, secondary, null)
    if (x + step <= w - padX - 24) {
      ctx.beginPath()
      ctx.arc(x + step / 2, y, 2.6, 0, Math.PI * 2)
      ctx.fillStyle = primary
      ctx.fill()
    }
  }
  ctx.restore()
}

function drawVerticalPillar(ctx, x, topY, bottomY, width, gold, accent) {
  ctx.save()
  ctx.strokeStyle = gold
  ctx.lineWidth = 3
  ctx.fillStyle = hexWithAlpha(gold, 0.08)
  ctx.fillRect(x, topY, width, bottomY - topY)
  ctx.strokeRect(x, topY, width, bottomY - topY)

  // Pillar capital & base
  ctx.fillStyle = gold
  ctx.fillRect(x - 10, topY - 12, width + 20, 14)
  ctx.fillRect(x - 10, bottomY - 2, width + 20, 14)

  // Carved repeating kbach diamond chain along the pillar
  const cx = x + width / 2
  for (let y = topY + 34; y <= bottomY - 34; y += 56) {
    drawDiamond(ctx, cx, y, width * 0.34, 18, null, gold, 2)
    drawDiamond(ctx, cx, y, width * 0.14, 7.5, accent, null)
    if (y + 28 < bottomY - 24) {
      ctx.beginPath()
      ctx.arc(cx, y + 28, 3, 0, Math.PI * 2)
      ctx.fillStyle = gold
      ctx.fill()
    }
  }
  ctx.restore()
}

function drawFloralSprig(ctx, cx, cy, angle, scale = 1, petalColor = '#f497b8', goldColor = '#f9d976') {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(angle)
  ctx.scale(scale, scale)

  // Delicate curved leaves
  ctx.fillStyle = 'rgba(249, 217, 118, 0.45)'
  for (const dir of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.quadraticCurveTo(dir * 26, -16, dir * 44, 0)
    ctx.quadraticCurveTo(dir * 24, 12, 0, 0)
    ctx.fill()
  }

  // 5-petal blossom
  for (let i = 0; i < 5; i += 1) {
    ctx.save()
    ctx.rotate((Math.PI * 2 * i) / 5)
    ctx.beginPath()
    ctx.ellipse(0, -14, 7.5, 13, 0, 0, Math.PI * 2)
    ctx.fillStyle = petalColor
    ctx.fill()
    ctx.restore()
  }
  ctx.beginPath()
  ctx.arc(0, 0, 6, 0, Math.PI * 2)
  ctx.fillStyle = goldColor
  ctx.fill()
  ctx.restore()
}

function drawCustomRadialBg(ctx, w, h, baseHex) {
  const grad = ctx.createRadialGradient(w / 2, h * 0.36, 40, w / 2, h * 0.5, h * 0.78)
  grad.addColorStop(0, shiftHex(baseHex, 26))
  grad.addColorStop(0.5, baseHex)
  grad.addColorStop(1, shiftHex(baseHex, -28))
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)
}

/* ---------- Individual template background renderers ---------- */

export function drawTemplateBackground(ctx, templateId, w, h, bgOverride = null) {
  ctx.save()
  const hasBg = Boolean(hexToRgb(bgOverride))

  if (templateId === 'khmer-traditional') {
    if (hasBg) {
      drawCustomRadialBg(ctx, w, h, bgOverride)
    } else {
      const bg = ctx.createRadialGradient(w / 2, 340, 40, w / 2, h * 0.52, h * 0.8)
      bg.addColorStop(0, '#3e124d')
      bg.addColorStop(0.52, '#22103f')
      bg.addColorStop(1, '#120822')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)
    }

    // Outer thin frame
    ctx.strokeStyle = 'rgba(242, 182, 50, 0.7)'
    ctx.lineWidth = 3
    ctx.strokeRect(36, 36, w - 72, h - 72)

    // Carved Khmer temple pillars flanking the card
    drawVerticalPillar(ctx, 84, 342, 1138, 48, '#f2b632', '#e8578b')
    drawVerticalPillar(ctx, w - 132, 342, 1138, 48, '#f2b632', '#e8578b')

    // Pointed Khmer gable arch (ក្លោងទ្វារប្រាសាទ) crowning the pillars
    ctx.save()
    ctx.strokeStyle = '#f2b632'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(74, 336)
    ctx.bezierCurveTo(74, 210, 260, 170, w / 2, 82)
    ctx.bezierCurveTo(w - 260, 170, w - 74, 210, w - 74, 336)
    ctx.stroke()

    // Inner pointed arch echo
    ctx.lineWidth = 2.5
    ctx.strokeStyle = 'rgba(249, 217, 118, 0.75)'
    ctx.beginPath()
    ctx.moveTo(116, 336)
    ctx.bezierCurveTo(116, 228, 286, 188, w / 2, 116)
    ctx.bezierCurveTo(w - 286, 188, w - 116, 228, w - 116, 336)
    ctx.stroke()

    // Crown lotus finial flame spire
    ctx.fillStyle = '#f2b632'
    ctx.beginPath()
    ctx.moveTo(w / 2, 46)
    ctx.quadraticCurveTo(w / 2 + 22, 84, w / 2 + 12, 108)
    ctx.lineTo(w / 2 - 12, 108)
    ctx.quadraticCurveTo(w / 2 - 22, 84, w / 2, 46)
    ctx.fill()
    drawDiamond(ctx, w / 2, 116, 14, 14, '#e8578b', '#f2b632', 2.5)

    // Stepped naga/gable side accents
    for (const dir of [-1, 1]) {
      const gx = w / 2 + dir * 392
      ctx.fillStyle = '#f2b632'
      ctx.beginPath()
      ctx.moveTo(gx, 326)
      ctx.quadraticCurveTo(gx + dir * 34, 294, gx + dir * 18, 266)
      ctx.quadraticCurveTo(gx + dir * 4, 288, gx - dir * 14, 326)
      ctx.fill()
    }
    ctx.restore()

    // Altar lotus pedestal at bottom between pillars
    drawLotusBlossom(ctx, w / 2, 1142, 0.62, 0.94)
    ctx.strokeStyle = '#f2b632'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(148, 1168)
    ctx.lineTo(w - 148, 1168)
    ctx.stroke()
    drawDiamond(ctx, w / 2, 1168, 10, 10, '#e8578b', '#f2b632', 2)
    drawFourPointStar(ctx, 210, 165, 9, '#f9d976', 0.72)
    drawFourPointStar(ctx, w - 210, 165, 9, '#f9d976', 0.72)
  } else if (templateId === 'luxury-gold') {
    if (hasBg) {
      drawCustomRadialBg(ctx, w, h, bgOverride)
    } else {
      const bg = ctx.createRadialGradient(w / 2, 408, 40, w / 2, h * 0.48, h * 0.85)
      bg.addColorStop(0, '#2a1d4f')
      bg.addColorStop(0.5, '#120d26')
      bg.addColorStop(1, '#070412')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)
    }

    // Art Deco fanned sunburst rays around the royal medallion
    ctx.save()
    ctx.translate(w / 2, 412)
    for (let i = 0; i < 32; i += 1) {
      const angle = (Math.PI * 2 * i) / 32
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(242, 182, 50, 0.24)' : 'rgba(249, 217, 118, 0.1)'
      ctx.lineWidth = i % 2 === 0 ? 2.5 : 1.5
      ctx.beginPath()
      ctx.moveTo(Math.cos(angle) * 168, Math.sin(angle) * 168)
      ctx.lineTo(Math.cos(angle) * (i % 2 === 0 ? 375 : 270), Math.sin(angle) * (i % 2 === 0 ? 375 : 270))
      ctx.stroke()
    }
    ctx.restore()

    // Outer sleek Art Deco beveled border
    ctx.strokeStyle = '#f2b632'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(78, 44)
    ctx.lineTo(w - 78, 44)
    ctx.lineTo(w - 44, 78)
    ctx.lineTo(w - 44, h - 78)
    ctx.lineTo(w - 78, h - 44)
    ctx.lineTo(78, h - 44)
    ctx.lineTo(44, h - 78)
    ctx.lineTo(44, 78)
    ctx.closePath()
    ctx.stroke()

    // Central double-ring royal medallion for "2027"
    const mGrad = ctx.createRadialGradient(w / 2, 412, 20, w / 2, 412, 158)
    mGrad.addColorStop(0, 'rgba(242, 182, 50, 0.18)')
    mGrad.addColorStop(0.75, 'rgba(18, 13, 38, 0.85)')
    mGrad.addColorStop(1, 'rgba(12, 8, 28, 0.96)')
    ctx.fillStyle = mGrad
    ctx.beginPath()
    ctx.arc(w / 2, 412, 158, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = '#f2b632'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.arc(w / 2, 412, 158, 0, Math.PI * 2)
    ctx.stroke()

    ctx.strokeStyle = 'rgba(249, 217, 118, 0.65)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(w / 2, 412, 142, 0, Math.PI * 2)
    ctx.stroke()

    // Cardinal gemstone accents around medallion
    for (let i = 0; i < 4; i += 1) {
      const a = (Math.PI * i) / 2
      drawDiamond(
        ctx,
        w / 2 + Math.cos(a) * 158,
        412 + Math.sin(a) * 158,
        10,
        10,
        i % 2 === 0 ? '#f9d976' : '#e8578b',
        '#120d26',
        2,
      )
    }

    // Sweeping corner Deco triangles
    for (const [cx, cy, sx, sy] of [
      [56, 56, 1, 1],
      [w - 56, 56, -1, 1],
      [56, h - 56, 1, -1],
      [w - 56, h - 56, -1, -1],
    ]) {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.scale(sx, sy)
      ctx.strokeStyle = 'rgba(242, 182, 50, 0.52)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, 128)
      ctx.lineTo(128, 0)
      ctx.moveTo(0, 90)
      ctx.lineTo(90, 0)
      ctx.stroke()
      ctx.restore()
    }

    // Lower structured editorial plaque holding recipient + message
    ctx.save()
    ctx.fillStyle = hasBg ? hexWithAlpha(shiftHex(bgOverride, -20), 0.72) : 'rgba(18, 12, 40, 0.78)'
    ctx.strokeStyle = 'rgba(242, 182, 50, 0.78)'
    ctx.lineWidth = 2.5
    ctx.fillRect(108, 622, w - 216, 560)
    ctx.strokeRect(108, 622, w - 216, 560)
    ctx.strokeStyle = 'rgba(249, 217, 118, 0.35)'
    ctx.lineWidth = 1.5
    ctx.strokeRect(122, 636, w - 244, 532)
    drawDiamond(ctx, w / 2, 622, 13, 13, '#e8578b', '#f2b632', 2.2)
    drawDiamond(ctx, w / 2, 1182, 10, 10, '#f2b632', null)
    ctx.restore()
  } else if (templateId === 'romantic') {
    if (hasBg) {
      drawCustomRadialBg(ctx, w, h, bgOverride)
    } else {
      const bg = ctx.createRadialGradient(w / 2, 540, 50, w / 2, h * 0.52, h * 0.85)
      bg.addColorStop(0, '#782257')
      bg.addColorStop(0.52, '#411339')
      bg.addColorStop(1, '#1b0a28')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)
    }

    // Soft rose-gold ambient bokeh glow
    for (const [bx, by, br, c] of [
      [180, 210, 140, 'rgba(232,87,139,0.22)'],
      [900, 240, 160, 'rgba(249,217,118,0.14)'],
      [190, 1110, 170, 'rgba(244,151,184,0.18)'],
      [890, 1120, 150, 'rgba(232,87,139,0.18)'],
    ]) {
      const g = ctx.createRadialGradient(bx, by, 10, bx, by, br)
      g.addColorStop(0, c)
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(bx, by, br, 0, Math.PI * 2)
      ctx.fill()
    }

    // Oval botanical wreath frame
    ctx.save()
    ctx.strokeStyle = '#f4b6c9'
    ctx.lineWidth = 3.5
    ctx.beginPath()
    ctx.ellipse(w / 2, 652, 434, 514, 0, 0, Math.PI * 2)
    ctx.stroke()

    ctx.strokeStyle = 'rgba(249, 217, 118, 0.72)'
    ctx.lineWidth = 2
    ctx.setLineDash([12, 10])
    ctx.beginPath()
    ctx.ellipse(w / 2, 652, 412, 492, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.restore()

    // Floral clusters hugging top-left, top-right & bottom center of oval wreath
    drawFloralSprig(ctx, 260, 232, -0.55, 1.15, '#e8578b', '#fde68a')
    drawFloralSprig(ctx, 200, 304, -1.05, 0.82, '#f9b3ca', '#f2b632')
    drawFloralSprig(ctx, w - 260, 232, 0.55, 1.15, '#e8578b', '#fde68a')
    drawFloralSprig(ctx, w - 200, 304, 1.05, 0.82, '#f9b3ca', '#f2b632')

    drawFloralSprig(ctx, w / 2, 1152, 0, 1.25, '#e8578b', '#f9d976')
    drawFloralSprig(ctx, w / 2 - 96, 1134, -0.35, 0.92, '#f497b8', '#fde68a')
    drawFloralSprig(ctx, w / 2 + 96, 1134, 0.35, 0.92, '#f497b8', '#fde68a')

    // Subtle floating hearts
    drawHeart(ctx, 134, 148, 34, '#e8578b', '#f9d976', 0.72)
    drawHeart(ctx, w - 134, 148, 34, '#e8578b', '#f9d976', 0.72)
    drawHeart(ctx, 152, 1164, 24, '#f497b8', null, 0.55)
    drawHeart(ctx, w - 152, 1164, 24, '#f497b8', null, 0.55)
    drawFourPointStar(ctx, 540, 96, 12, '#fde68a', 0.85)
    drawFourPointStar(ctx, 118, 652, 9, '#f9d976', 0.65)
    drawFourPointStar(ctx, w - 118, 652, 9, '#f9d976', 0.65)
  } else if (templateId === 'family') {
    // Split postcard layout: dark plum string-light dome + warm cream letter panel
    const lowerHex = hasBg ? bgOverride : '#fff8ea'
    const upperHex = hasBg && getRelativeLuminance(bgOverride) < 0.25 ? shiftHex(bgOverride, 24) : '#2b1652'

    // Lower warm letter body
    const lowerGrad = ctx.createLinearGradient(0, 440, 0, h)
    lowerGrad.addColorStop(0, lowerHex)
    lowerGrad.addColorStop(1, shiftHex(lowerHex, -14))
    ctx.fillStyle = lowerGrad
    ctx.fillRect(0, 0, w, h)

    // Upper dome night header
    const upperGrad = ctx.createLinearGradient(0, 0, 0, 460)
    upperGrad.addColorStop(0, shiftHex(upperHex, -18))
    upperGrad.addColorStop(1, shiftHex(upperHex, 24))
    ctx.fillStyle = upperGrad
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(w, 0)
    ctx.lineTo(w, 408)
    ctx.quadraticCurveTo(w / 2, 512, 0, 408)
    ctx.closePath()
    ctx.fill()

    // Golden wave divider edge
    ctx.strokeStyle = '#f2b632'
    ctx.lineWidth = 10
    ctx.beginPath()
    ctx.moveTo(0, 408)
    ctx.quadraticCurveTo(w / 2, 512, w, 408)
    ctx.stroke()

    ctx.strokeStyle = '#e8578b'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(0, 424)
    ctx.quadraticCurveTo(w / 2, 528, w, 424)
    ctx.stroke()

    // Warm string lights draped inside the dome
    ctx.strokeStyle = 'rgba(249, 217, 118, 0.5)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(0, 74)
    ctx.quadraticCurveTo(w * 0.25, 198, w * 0.5, 118)
    ctx.quadraticCurveTo(w * 0.75, 198, w, 74)
    ctx.stroke()

    const bulbs = [
      [110, 122], [220, 146], [335, 142], [445, 126],
      [635, 126], [745, 142], [860, 146], [970, 122],
    ]
    for (const [bx, by] of bulbs) {
      const glow = ctx.createRadialGradient(bx, by + 10, 2, bx, by + 10, 34)
      glow.addColorStop(0, 'rgba(255, 232, 150, 0.75)')
      glow.addColorStop(1, 'rgba(255, 200, 90, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(bx, by + 10, 34, 0, Math.PI * 2)
      ctx.fill()

      ctx.beginPath()
      ctx.arc(bx, by + 10, 8, 0, Math.PI * 2)
      ctx.fillStyle = '#fff5cc'
      ctx.fill()
    }

    // Little cozy stars in the dome
    drawFourPointStar(ctx, 180, 260, 10, '#f9d976', 0.85)
    drawFourPointStar(ctx, w - 180, 260, 10, '#f9d976', 0.85)
    drawFourPointStar(ctx, 110, 332, 7, '#f497b8', 0.8)
    drawFourPointStar(ctx, w - 110, 332, 7, '#f497b8', 0.8)

    // Seam badge capsule for the year "2027"
    ctx.save()
    ctx.fillStyle = '#1b1446'
    ctx.strokeStyle = '#f2b632'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.roundRect(w / 2 - 204, 376, 408, 124, 62)
    ctx.fill()
    ctx.stroke()
    ctx.restore()

    // Subtle stitched border in the lower cream letter area
    ctx.save()
    ctx.strokeStyle = 'rgba(201, 138, 24, 0.55)'
    ctx.lineWidth = 2.5
    ctx.setLineDash([10, 8])
    ctx.strokeRect(56, 548, w - 112, h - 604)
    ctx.setLineDash([])
    ctx.restore()

    // Small warm lotus emblem anchoring bottom corner of letter
    drawLotusBlossom(ctx, w / 2, 1190, 0.42, 0.82)
  } else if (templateId === 'modern') {
    if (hasBg) {
      drawCustomRadialBg(ctx, w, h, bgOverride)
    } else {
      const bg = ctx.createLinearGradient(0, 0, w, h)
      bg.addColorStop(0, '#140f36')
      bg.addColorStop(0.58, '#1b1446')
      bg.addColorStop(1, '#261448')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)
    }

    // Bold Swiss-editorial diagonal color blocks along right edge
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(w - 190, 0)
    ctx.lineTo(w, 0)
    ctx.lineTo(w, 560)
    ctx.lineTo(w - 40, 560)
    ctx.closePath()
    ctx.fillStyle = 'rgba(232, 87, 139, 0.86)'
    ctx.fill()

    // Translucent layered geometric discs
    ctx.beginPath()
    ctx.arc(w - 60, 320, 175, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(242, 182, 50, 0.24)'
    ctx.fill()

    ctx.beginPath()
    ctx.arc(w - 120, 1180, 220, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(232, 87, 139, 0.18)'
    ctx.fill()

    ctx.strokeStyle = '#f2b632'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.arc(w - 120, 1180, 165, Math.PI * 0.9, Math.PI * 1.65)
    ctx.stroke()

    // Vertical gold editorial spine bar on left
    const spine = ctx.createLinearGradient(0, 96, 0, h - 96)
    spine.addColorStop(0, '#f2b632')
    spine.addColorStop(0.55, '#e8578b')
    spine.addColorStop(1, '#f2b632')
    ctx.fillStyle = spine
    ctx.fillRect(68, 96, 12, h - 192)

    // Minimalist dot-grid matrix (top-left accent & bottom-right)
    ctx.fillStyle = 'rgba(249, 217, 118, 0.42)'
    for (let row = 0; row < 4; row += 1) {
      for (let col = 0; col < 5; col += 1) {
        ctx.beginPath()
        ctx.arc(128 + col * 24, 112 + row * 24, 3, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    ctx.fillStyle = 'rgba(244, 151, 184, 0.4)'
    for (let row = 0; row < 4; row += 1) {
      for (let col = 0; col < 4; col += 1) {
        ctx.beginPath()
        ctx.arc(w - 220 + col * 24, 1080 + row * 24, 3, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // Thick headline pill badge rendered behind left-aligned headline (drawn cleanly in renderer too)
    ctx.fillStyle = '#f2b632'
    ctx.beginPath()
    ctx.roundRect(122, 232, 540, 96, 48)
    ctx.fill()

    // Thin outer poster margin rule
    ctx.strokeStyle = 'rgba(249, 217, 118, 0.25)'
    ctx.lineWidth = 2
    ctx.strokeRect(32, 32, w - 64, h - 64)
    ctx.restore()
  } else if (templateId === 'angkor-dawn') {
    if (hasBg) {
      drawCustomRadialBg(ctx, w, h, bgOverride)
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, h)
      sky.addColorStop(0, '#140d34')
      sky.addColorStop(0.32, '#2d1858')
      sky.addColorStop(0.58, '#8a2b69')
      sky.addColorStop(0.75, '#e8578b')
      sky.addColorStop(0.84, '#f2b632')
      sky.addColorStop(0.85, '#3b1c4f')
      sky.addColorStop(1, '#120b2e')
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, w, h)
    }

    const horizonY = 1152
    const sun = ctx.createRadialGradient(w / 2, horizonY - 120, 20, w / 2, horizonY - 120, 440)
    sun.addColorStop(0, 'rgba(255, 245, 200, 0.68)')
    sun.addColorStop(0.3, 'rgba(249, 217, 118, 0.36)')
    sun.addColorStop(0.65, 'rgba(232, 87, 139, 0.14)')
    sun.addColorStop(1, 'rgba(232, 87, 139, 0)')
    ctx.fillStyle = sun
    ctx.beginPath()
    ctx.arc(w / 2, horizonY - 120, 440, 0, Math.PI * 2)
    ctx.fill()

    ctx.save()
    ctx.translate(w / 2, horizonY - 120)
    ctx.globalAlpha = 0.12
    ctx.fillStyle = '#fff5cc'
    for (let i = 0; i < 12; i += 1) {
      const a = -Math.PI + (i * Math.PI) / 11
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(Math.cos(a - 0.04) * 560, Math.sin(a - 0.04) * 560)
      ctx.lineTo(Math.cos(a + 0.04) * 560, Math.sin(a + 0.04) * 560)
      ctx.closePath()
      ctx.fill()
    }
    ctx.restore()

    const stars = [
      [150, 145, 9], [280, 195, 6], [890, 160, 10], [790, 240, 7],
      [190, 320, 5], [910, 340, 6], [420, 128, 5], [665, 135, 6],
    ]
    for (const [sx, sy, sr] of stars) {
      drawFourPointStar(ctx, sx, sy, sr, '#fff8ea', 0.72)
    }

    drawAngkorSilhouette(ctx, w, horizonY, '#1b1140')

    ctx.save()
    ctx.beginPath()
    ctx.rect(0, horizonY + 4, w, h - horizonY)
    ctx.clip()
    ctx.translate(0, horizonY + 4)
    ctx.scale(1, -0.4)
    ctx.translate(0, -horizonY)
    ctx.globalAlpha = 0.44
    drawAngkorSilhouette(ctx, w, horizonY, '#120a2c')
    ctx.restore()

    ctx.strokeStyle = 'rgba(249, 217, 118, 0.36)'
    ctx.lineWidth = 2
    for (let i = 0; i < 6; i += 1) {
      const y = horizonY + 18 + i * 16
      const span = 290 - i * 24
      ctx.beginPath()
      ctx.moveTo(w / 2 - span, y)
      ctx.lineTo(w / 2 + span, y)
      ctx.stroke()
    }

    drawDoubleFrame(ctx, w, h, '#f2b632', 'rgba(249,217,118,0.58)', '#e8578b', 42)
  } else if (templateId === 'temple-paper') {
    if (hasBg) {
      drawCustomRadialBg(ctx, w, h, bgOverride)
    } else {
      const bg = ctx.createRadialGradient(w / 2, h * 0.42, 60, w / 2, h / 2, h * 0.75)
      bg.addColorStop(0, '#fffdf7')
      bg.addColorStop(0.55, '#fff6e4')
      bg.addColorStop(1, '#efd8ae')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)
    }

    drawLotusBlossom(ctx, w / 2, 1110, 1.15, 0.22)
    drawKbachBand(ctx, w, 134, '#c98a18', '#e8578b')
    drawKbachBand(ctx, w, h - 134, '#c98a18', '#e8578b')

    drawFourPointStar(ctx, 165, 290, 12, '#e8578b', 0.45)
    drawFourPointStar(ctx, w - 165, 290, 12, '#e8578b', 0.45)
    drawFourPointStar(ctx, 135, 860, 10, '#c98a18', 0.55)
    drawFourPointStar(ctx, w - 135, 860, 10, '#c98a18', 0.55)

    for (const tx of [126, w - 126]) {
      ctx.strokeStyle = '#c98a18'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(tx, 150)
      ctx.lineTo(tx, 224)
      ctx.stroke()
      drawDiamond(ctx, tx, 232, 9, 13, '#e8578b', '#c98a18', 2)
      ctx.beginPath()
      ctx.moveTo(tx - 6, 245)
      ctx.lineTo(tx - 9, 270)
      ctx.moveTo(tx, 245)
      ctx.lineTo(tx, 274)
      ctx.moveTo(tx + 6, 245)
      ctx.lineTo(tx + 9, 270)
      ctx.stroke()
    }

    drawDoubleFrame(ctx, w, h, '#c98a18', 'rgba(201,138,24,0.52)', '#e8578b', 42)
  } else if (templateId === 'lantern-festival') {
    if (hasBg) {
      drawCustomRadialBg(ctx, w, h, bgOverride)
    } else {
      const bg = ctx.createLinearGradient(0, 0, 0, h)
      bg.addColorStop(0, '#130b30')
      bg.addColorStop(0.45, '#25134d')
      bg.addColorStop(0.82, '#4a194d')
      bg.addColorStop(1, '#26113a')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)
    }

    const glow = ctx.createRadialGradient(w / 2, h * 0.44, 40, w / 2, h * 0.44, 520)
    glow.addColorStop(0, 'rgba(249, 185, 63, 0.16)')
    glow.addColorStop(0.55, 'rgba(232, 87, 139, 0.12)')
    glow.addColorStop(1, 'rgba(19, 11, 48, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, w, h)

    drawStylizedFirework(ctx, 182, 214, 90, '#f2b632', '#f497b8')
    drawStylizedFirework(ctx, w - 182, 232, 98, '#e8578b', '#f9d976')
    drawStylizedFirework(ctx, w / 2, 118, 46, '#f9d976', '#fff8ea')

    drawSkyLantern(ctx, 158, 1020, 1.05, 0.92)
    drawSkyLantern(ctx, w - 165, 995, 0.95, 0.9)
    drawSkyLantern(ctx, 290, 1110, 0.65, 0.72)
    drawSkyLantern(ctx, w - 310, 1095, 0.68, 0.75)
    drawSkyLantern(ctx, 118, 690, 0.56, 0.62)
    drawSkyLantern(ctx, w - 118, 650, 0.58, 0.65)
    drawSkyLantern(ctx, w / 2, 1075, 0.85, 0.88)

    const stars = [
      [350, 165, 5], [730, 145, 6], [140, 440, 6], [940, 420, 7],
      [250, 560, 4], [835, 580, 5], [390, 920, 5], [690, 935, 5],
      [215, 860, 4], [880, 840, 4],
    ]
    for (const [sx, sy, sr] of stars) {
      drawFourPointStar(ctx, sx, sy, sr, '#f9d976', 0.75)
    }

    drawDoubleFrame(ctx, w, h, '#f2b632', 'rgba(244,151,184,0.55)', '#e8578b', 42)
  } else {
    // Default: 'lotus-night'
    if (hasBg) {
      drawCustomRadialBg(ctx, w, h, bgOverride)
    } else {
      const bg = ctx.createRadialGradient(w / 2, 340, 40, w / 2, h * 0.52, h * 0.82)
      bg.addColorStop(0, '#36217a')
      bg.addColorStop(0.42, '#1e154c')
      bg.addColorStop(1, '#0d0824')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)
    }

    const moonGlow = ctx.createRadialGradient(w / 2, 238, 18, w / 2, 238, 220)
    moonGlow.addColorStop(0, 'rgba(255, 245, 208, 0.28)')
    moonGlow.addColorStop(0.45, 'rgba(232, 87, 139, 0.16)')
    moonGlow.addColorStop(1, 'rgba(27, 20, 70, 0)')
    ctx.fillStyle = moonGlow
    ctx.beginPath()
    ctx.arc(w / 2, 238, 220, 0, Math.PI * 2)
    ctx.fill()

    const bokeh = [
      [190, 290, 28, 'rgba(242,182,50,0.12)'],
      [885, 260, 36, 'rgba(232,87,139,0.15)'],
      [148, 860, 44, 'rgba(232,87,139,0.14)'],
      [925, 810, 38, 'rgba(242,182,50,0.13)'],
      [280, 990, 22, 'rgba(249,217,118,0.15)'],
      [795, 980, 26, 'rgba(244,151,184,0.15)'],
    ]
    for (const [bx, by, br, color] of bokeh) {
      ctx.beginPath()
      ctx.arc(bx, by, br, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.fill()
    }

    const stars = [
      [185, 175, 12, '#f9d976'], [895, 185, 11, '#f497b8'],
      [280, 145, 7, '#fff8ea'], [800, 145, 7, '#fff8ea'],
      [145, 520, 9, '#f2b632'], [935, 540, 10, '#f2b632'],
      [225, 735, 7, '#f497b8'], [855, 730, 8, '#f9d976'],
    ]
    for (const [sx, sy, sr, color] of stars) {
      drawFourPointStar(ctx, sx, sy, sr, color, 0.82)
    }

    drawLotusBlossom(ctx, w / 2, 1152, 0.96, 0.98)

    ctx.strokeStyle = 'rgba(242, 182, 50, 0.42)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(w / 2, 420, 340, Math.PI * 1.18, Math.PI * 1.82)
    ctx.stroke()

    drawDoubleFrame(ctx, w, h, '#f2b632', 'rgba(249,217,118,0.52)', '#e8578b', 42)
  }
  ctx.restore()
}
