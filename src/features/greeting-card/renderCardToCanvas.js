import {
  CARD_HEIGHT,
  CARD_WIDTH,
  drawTemplateBackground,
  getRelativeLuminance,
  getTemplateById,
  hexToRgb,
} from './cardTemplates'

function resolveFontConfig(lang, fontId = 'default') {
  const isKhmer = lang === 'km'
  const baseLineHeight = isKhmer ? 1.72 : lang === 'zh' ? 1.62 : 1.54

  const presets = {
    kantumruy: {
      title: '"Kantumruy Pro", "Khmer OS Battambang", "Noto Sans SC", system-ui, sans-serif',
      body: '"Kantumruy Pro", "Khmer OS Battambang", "Noto Sans SC", system-ui, sans-serif',
      loadNames: ['Kantumruy Pro'],
      titleWeight: '700',
      headlineSize: isKhmer ? 54 : 58,
      yearSize: isKhmer ? 168 : 182,
      lineHeightFactor: baseLineHeight,
    },
    moul: {
      title: '"Moul", "Kantumruy Pro", "Khmer OS Muol Light", "Noto Serif Khmer", serif',
      body: '"Moul", "Kantumruy Pro", "Khmer OS Battambang", serif',
      loadNames: ['Moul', 'Kantumruy Pro'],
      titleWeight: '400',
      headlineSize: isKhmer ? 48 : 52,
      yearSize: isKhmer ? 148 : 158,
      lineHeightFactor: isKhmer ? 1.9 : 1.72,
    },
    battambang: {
      title: '"Battambang", "Kantumruy Pro", "Khmer OS Battambang", serif',
      body: '"Battambang", "Kantumruy Pro", "Khmer OS Battambang", serif',
      loadNames: ['Battambang', 'Kantumruy Pro'],
      titleWeight: '700',
      headlineSize: isKhmer ? 56 : 58,
      yearSize: isKhmer ? 168 : 178,
      lineHeightFactor: isKhmer ? 1.76 : 1.6,
    },
    playfair: {
      title: '"Playfair Display", "Kantumruy Pro", Georgia, serif',
      body: '"Playfair Display", "Kantumruy Pro", "Noto Sans SC", Georgia, serif',
      loadNames: ['Playfair Display', 'Kantumruy Pro'],
      titleWeight: '700',
      headlineSize: isKhmer ? 52 : 62,
      yearSize: isKhmer ? 160 : 186,
      lineHeightFactor: isKhmer ? 1.72 : 1.56,
    },
    'noto-sc': {
      title: '"Noto Sans SC", "Kantumruy Pro", "Microsoft YaHei", sans-serif',
      body: '"Noto Sans SC", "Kantumruy Pro", "Microsoft YaHei", sans-serif',
      loadNames: ['Noto Sans SC', 'Kantumruy Pro'],
      titleWeight: '700',
      headlineSize: isKhmer ? 54 : 62,
      yearSize: isKhmer ? 166 : 182,
      lineHeightFactor: isKhmer ? 1.72 : 1.62,
    },
  }

  if (fontId && presets[fontId]) {
    return presets[fontId]
  }

  // Default: best script pairing for each language
  if (lang === 'km') {
    return {
      title: '"Moul", "Kantumruy Pro", "Khmer OS Muol Light", "Noto Serif Khmer", serif',
      body: '"Kantumruy Pro", "Khmer OS Battambang", "Noto Sans Khmer", system-ui, sans-serif',
      loadNames: ['Moul', 'Kantumruy Pro'],
      titleWeight: '400',
      headlineSize: 52,
      yearSize: 152,
      lineHeightFactor: 1.72,
    }
  }
  if (lang === 'zh') {
    return presets['noto-sc']
  }
  return {
    title: '"Playfair Display", "Kantumruy Pro", Georgia, serif',
    body: '"Kantumruy Pro", system-ui, -apple-system, sans-serif',
    loadNames: ['Playfair Display', 'Kantumruy Pro'],
    titleWeight: '700',
    headlineSize: 60,
    yearSize: 184,
    lineHeightFactor: 1.54,
  }
}

export async function ensureCardFontsLoaded(lang, sampleText = '', fontId = 'default') {
  if (typeof document === 'undefined' || !document.fonts) return
  const fonts = resolveFontConfig(lang, fontId)
  const text = sampleText || '2027'

  const loadTasks = []
  for (const family of fonts.loadNames) {
    loadTasks.push(document.fonts.load(`400 40px "${family}"`, text).catch(() => []))
    loadTasks.push(document.fonts.load(`700 64px "${family}"`, text).catch(() => []))
  }
  loadTasks.push(document.fonts.ready.catch(() => undefined))

  await Promise.race([
    Promise.allSettled(loadTasks),
    new Promise((resolve) => setTimeout(resolve, 2500)),
  ])
}

function segmentWords(text, lang) {
  if (!text) return []
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    try {
      const seg = new Intl.Segmenter(lang, { granularity: 'word' })
      return Array.from(seg.segment(text), (part) => part.segment)
    } catch {
      // Fallback below
    }
  }
  return text.split(/(\s+)/)
}

function segmentGraphemes(text, lang) {
  if (!text) return []
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    try {
      const seg = new Intl.Segmenter(lang, { granularity: 'grapheme' })
      return Array.from(seg.segment(text), (part) => part.segment)
    } catch {
      // Fallback below
    }
  }
  return Array.from(text)
}

function truncateLineGraphemeSafe(ctx, text, maxWidth, lang) {
  const ellipsis = '…'
  const graphemes = segmentGraphemes(text, lang)
  let out = ''
  for (const g of graphemes) {
    if (ctx.measureText(out + g + ellipsis).width <= maxWidth) {
      out += g
    } else {
      break
    }
  }
  return out.trimEnd() + ellipsis
}

function wrapTextLines(ctx, text, maxWidth, lang) {
  if (!text) return []
  const paragraphs = text.split(/\n/)
  const lines = []

  for (const rawPara of paragraphs) {
    const para = rawPara.trim()
    if (!para) {
      lines.push('')
      continue
    }
    const tokens = segmentWords(para, lang)
    let line = ''

    for (const token of tokens) {
      const candidate = line + token
      if (ctx.measureText(candidate).width <= maxWidth) {
        line = candidate
        continue
      }

      if (line.trim()) {
        lines.push(line.trim())
        line = ''
      }

      const trimmedToken = token.replace(/^\s+/, '')
      if (!trimmedToken) continue

      if (ctx.measureText(trimmedToken).width <= maxWidth) {
        line = trimmedToken
      } else {
        const graphemes = segmentGraphemes(trimmedToken, lang)
        let chunk = ''
        for (const g of graphemes) {
          if (ctx.measureText(chunk + g).width <= maxWidth) {
            chunk += g
          } else {
            if (chunk) lines.push(chunk)
            chunk = g
          }
        }
        line = chunk
      }
    }

    if (line.trim()) lines.push(line.trim())
  }

  // Collapse leading/trailing empty lines caused by extra blank newlines.
  while (lines.length && lines[0] === '') lines.shift()
  while (lines.length && lines[lines.length - 1] === '') lines.pop()
  return lines
}

function fitTextInBox(
  ctx,
  text,
  { maxWidth, availableHeight, lang, fontFamily, fontWeight = '500', startSize = 38, minSize = 18, lineHeightFactor = 1.65 },
) {
  const safeHeight = Math.max(40, availableHeight)
  let size = startSize

  while (size >= minSize) {
    ctx.font = `${fontWeight} ${size}px ${fontFamily}`
    const lines = wrapTextLines(ctx, text, maxWidth, lang)
    const lineHeight = size * lineHeightFactor
    const glyphPadTop = size * 0.62
    const glyphPadBottom = size * 0.72
    const totalHeight = Math.max(0, lines.length - 1) * lineHeight + glyphPadTop + glyphPadBottom

    const widestLine = lines.reduce((max, l) => Math.max(max, ctx.measureText(l).width), 0)
    if (totalHeight <= safeHeight && widestLine <= maxWidth) {
      return { fontSize: size, lines, lineHeight, glyphPadTop, totalHeight }
    }
    size -= 2
  }

  // Hard overflow guard at minSize: truncate cleanly inside safeHeight using grapheme clusters.
  size = minSize
  ctx.font = `${fontWeight} ${size}px ${fontFamily}`
  const lineHeight = size * lineHeightFactor
  const glyphPadTop = size * 0.62
  const glyphPadBottom = size * 0.72
  const maxLines = Math.max(1, Math.floor((safeHeight - glyphPadTop - glyphPadBottom) / lineHeight) + 1)
  const rawLines = wrapTextLines(ctx, text, maxWidth, lang)

  if (rawLines.length > maxLines) {
    const clipped = rawLines.slice(0, maxLines)
    clipped[maxLines - 1] = truncateLineGraphemeSafe(ctx, clipped[maxLines - 1], maxWidth, lang)
    return {
      fontSize: size,
      lines: clipped,
      lineHeight,
      glyphPadTop,
      totalHeight: (clipped.length - 1) * lineHeight + glyphPadTop + glyphPadBottom,
    }
  }

  return {
    fontSize: size,
    lines: rawLines,
    lineHeight,
    glyphPadTop,
    totalHeight: Math.max(0, rawLines.length - 1) * lineHeight + glyphPadTop + glyphPadBottom,
  }
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function drawTextDivider(ctx, cx, y, lineColor, gemColor, halfWidth = 190) {
  ctx.save()
  ctx.strokeStyle = lineColor
  ctx.lineWidth = 2.5
  ctx.lineCap = 'round'
  ctx.globalAlpha = 0.85

  ctx.beginPath()
  ctx.moveTo(cx - halfWidth, y)
  ctx.lineTo(cx - 28, y)
  ctx.moveTo(cx + 28, y)
  ctx.lineTo(cx + halfWidth, y)
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(cx, y - 13)
  ctx.lineTo(cx + 13, y)
  ctx.lineTo(cx, y + 13)
  ctx.lineTo(cx - 13, y)
  ctx.closePath()
  ctx.fillStyle = gemColor
  ctx.fill()
  ctx.strokeStyle = lineColor
  ctx.lineWidth = 2.2
  ctx.stroke()

  ctx.restore()
}

function getTemplateLayout(templateId) {
  switch (templateId) {
    case 'angkor-dawn':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 154,
        headlineMaxW: 860,
        yearY: 314,
        yearMaxW: 880,
        yearScale: 1,
        dividerY: 418,
        recipientStartY: 444,
        recipientMaxW: 780,
        wishMaxW: 800,
        wishMinTopPad: 36,
        wishBottomY: 836,
        footerY: 1266,
      }
    case 'temple-paper':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 226,
        headlineMaxW: 840,
        yearY: 388,
        yearMaxW: 860,
        yearScale: 1,
        dividerY: 494,
        recipientStartY: 520,
        recipientMaxW: 780,
        wishMaxW: 790,
        wishMinTopPad: 42,
        wishBottomY: 1084,
        footerY: 1142,
      }
    case 'lantern-festival':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 214,
        headlineMaxW: 800,
        yearY: 376,
        yearMaxW: 820,
        yearScale: 0.96,
        dividerY: 480,
        recipientStartY: 506,
        recipientMaxW: 720,
        wishMaxW: 740,
        wishMinTopPad: 38,
        wishBottomY: 948,
        footerY: 1262,
      }
    case 'khmer-traditional':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 248,
        headlineMaxW: 690,
        yearY: 406,
        yearMaxW: 720,
        yearScale: 0.92,
        dividerY: 512,
        recipientStartY: 540,
        recipientMaxW: 670,
        wishMaxW: 690,
        wishMinTopPad: 38,
        wishBottomY: 1006,
        footerY: 1236,
      }
    case 'luxury-gold':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 176,
        headlineMaxW: 820,
        yearY: 434,
        yearMaxW: 258,
        yearScale: 0.62,
        dividerY: null,
        recipientStartY: 680,
        recipientMaxW: 700,
        wishMaxW: 736,
        wishMinTopPad: 40,
        wishBottomY: 1138,
        footerY: 1246,
      }
    case 'romantic':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 258,
        headlineMaxW: 660,
        yearY: 414,
        yearMaxW: 700,
        yearScale: 0.9,
        dividerY: 512,
        recipientStartY: 538,
        recipientMaxW: 640,
        wishMaxW: 660,
        wishMinTopPad: 36,
        wishBottomY: 992,
        footerY: 1248,
      }
    case 'family':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 254,
        headlineMaxW: 840,
        yearY: 458,
        yearMaxW: 344,
        yearScale: 0.56,
        dividerY: null,
        recipientStartY: 588,
        recipientMaxW: 760,
        wishMaxW: 796,
        wishMinTopPad: 42,
        wishBottomY: 1112,
        footerY: 1236,
      }
    case 'modern':
      return {
        align: 'left',
        x: 126,
        headlineY: 280,
        headlineMaxW: 480,
        yearY: 448,
        yearMaxW: 740,
        yearScale: 1.02,
        dividerY: 532,
        recipientStartY: 562,
        recipientMaxW: 720,
        wishMaxW: 748,
        wishMinTopPad: 44,
        wishBottomY: 1140,
        footerY: 1228,
      }
    default: // lotus-night
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 196,
        headlineMaxW: 860,
        yearY: 356,
        yearMaxW: 880,
        yearScale: 1,
        dividerY: 462,
        recipientStartY: 488,
        recipientMaxW: 780,
        wishMaxW: 810,
        wishMinTopPad: 40,
        wishBottomY: 952,
        footerY: 1262,
      }
  }
}

function getShadowColor(textHex) {
  return getRelativeLuminance(textHex) > 0.45
    ? 'rgba(13, 8, 36, 0.56)'
    : 'rgba(255, 248, 234, 0.32)'
}

export function renderGreetingCard(
  canvas,
  { templateId, lang, name, copy, bgColor = null, textColor = null, fontId = 'default' },
) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const dpr = canvas.width / CARD_WIDTH
  ctx.save()
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, CARD_WIDTH, CARD_HEIGHT)
  ctx.direction = 'ltr'

  const template = getTemplateById(templateId)
  const { theme } = template
  const layout = getTemplateLayout(template.id)
  const fonts = resolveFontConfig(lang, fontId)

  const hasCustomBg = Boolean(hexToRgb(bgColor))
  const hasCustomText = Boolean(hexToRgb(textColor))
  const customTextHex = hasCustomText ? textColor : null

  const headlineColor = customTextHex
    ? template.id === 'modern'
      ? '#1b1446'
      : customTextHex
    : theme.headlineColor
  const recipientTextColor = customTextHex || theme.recipientTextColor
  const wishColor = customTextHex || theme.wishColor
  const footerColor = customTextHex || theme.footerColor
  const recipientLabelColor = customTextHex || theme.recipientLabelColor

  const useShadow = !template.isLight || hasCustomBg
  const shadowColor = getShadowColor(customTextHex || (template.isLight ? '#1b1446' : '#fff8ea'))

  // 1. Background illustration & ornamental layout
  drawTemplateBackground(ctx, template.id, CARD_WIDTH, CARD_HEIGHT, hasCustomBg ? bgColor : null)

  // Modern thick lotus-to-gold bar under year
  if (template.id === 'modern') {
    const barGrad = ctx.createLinearGradient(126, 532, 420, 532)
    barGrad.addColorStop(0, '#e8578b')
    barGrad.addColorStop(1, '#f2b632')
    ctx.fillStyle = barGrad
    ctx.fillRect(126, 528, 280, 10)
  }

  // 2. Headline
  ctx.textAlign = layout.align
  ctx.textBaseline = 'middle'
  const headlineSize = template.id === 'modern' ? Math.round(fonts.headlineSize * 0.72) : fonts.headlineSize
  ctx.font = `${fonts.titleWeight} ${headlineSize}px ${fonts.title}`
  ctx.fillStyle = headlineColor
  if (useShadow && template.id !== 'modern') {
    ctx.shadowColor = shadowColor
    ctx.shadowBlur = 14
    ctx.shadowOffsetY = 3
  }
  if (template.id === 'modern') {
    ctx.textAlign = 'center'
  }
  const headlineX = template.id === 'modern' ? 122 + 270 : layout.x
  ctx.fillText(copy.headline, headlineX, layout.headlineY, template.id === 'modern' ? 500 : layout.headlineMaxW)
  if (template.id === 'modern') {
    ctx.textAlign = layout.align
  }
  ctx.shadowColor = 'transparent'
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0

  // 3. Large celebratory year ("2027" / "២០២៧")
  ctx.textAlign = layout.align
  const yearSize = Math.round(fonts.yearSize * layout.yearScale)
  ctx.font = `${fonts.titleWeight} ${yearSize}px ${fonts.title}`
  if (customTextHex && template.id !== 'family') {
    ctx.fillStyle = customTextHex
  } else {
    const gradLeft = layout.align === 'left' ? layout.x : layout.x - 220
    const gradRight = layout.align === 'left' ? layout.x + 420 : layout.x + 220
    const yearGrad = ctx.createLinearGradient(gradLeft, layout.yearY - 70, gradRight, layout.yearY + 70)
    yearGrad.addColorStop(0, theme.yearStops[0])
    yearGrad.addColorStop(0.5, theme.yearStops[1])
    yearGrad.addColorStop(1, theme.yearStops[2])
    ctx.fillStyle = yearGrad
  }
  if (!template.isLight && template.id !== 'modern') {
    ctx.shadowColor = 'rgba(242, 182, 50, 0.32)'
    ctx.shadowBlur = 22
    ctx.shadowOffsetY = 4
  }
  const yearX = template.id === 'family' ? CARD_WIDTH / 2 : layout.x
  ctx.textAlign = template.id === 'family' ? 'center' : layout.align
  ctx.fillText(copy.year, yearX, layout.yearY, layout.yearMaxW)
  ctx.shadowColor = 'transparent'
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0

  // 4. Ornamental divider (skip on templates with their own medallion/wave/bar divider)
  if (layout.dividerY && template.id !== 'modern') {
    drawTextDivider(
      ctx,
      CARD_WIDTH / 2,
      layout.dividerY,
      theme.dividerColor,
      theme.dividerGem,
      template.id === 'khmer-traditional' ? 160 : 190,
    )
  }

  // 5. Recipient nameplate (supports wrapping up to 2 lines cleanly for long Khmer names)
  const cleanName = typeof name === 'string' ? name.trim() : ''
  let wishTopY = layout.recipientStartY + layout.wishMinTopPad

  if (cleanName) {
    ctx.textAlign = layout.align
    ctx.font = `600 26px ${fonts.body}`
    ctx.fillStyle = recipientLabelColor
    const labelY = layout.recipientStartY + 24
    ctx.fillText(copy.recipientLabel, layout.x, labelY, layout.recipientMaxW)

    // Fit recipient name up to 2 lines inside a generous rounded badge
    const maxInnerW = layout.recipientMaxW - 76
    let nameFontSize = lang === 'km' && (fontId === 'moul' || fontId === 'default') ? 40 : 46
    let nameLines = []
    while (nameFontSize >= 24) {
      ctx.font = `700 ${nameFontSize}px ${fonts.body}`
      nameLines = wrapTextLines(ctx, cleanName, maxInnerW, lang)
      if (nameLines.length <= 2) break
      nameFontSize -= 2
    }
    if (nameLines.length > 2) {
      nameLines = [nameLines[0], truncateLineGraphemeSafe(ctx, nameLines.slice(1).join(' '), maxInnerW, lang)]
    }

    const nameLH = nameFontSize * (lang === 'km' ? 1.56 : 1.32)
    const widestName = nameLines.reduce((m, l) => Math.max(m, ctx.measureText(l).width), 0)
    const pillW = Math.min(layout.recipientMaxW, Math.max(240, widestName + 84))
    const pillH = Math.round(nameLines.length * nameLH + 30)
    const pillX = layout.align === 'left' ? layout.x : layout.x - pillW / 2
    const pillY = labelY + 28

    ctx.save()
    drawRoundedRect(ctx, pillX, pillY, pillW, pillH, Math.min(44, pillH / 2))
    ctx.fillStyle = theme.recipientBg
    ctx.fill()
    ctx.strokeStyle = theme.recipientBorder
    ctx.lineWidth = 2.5
    ctx.stroke()
    ctx.restore()

    ctx.textAlign = 'center'
    ctx.fillStyle = recipientTextColor
    ctx.font = `700 ${nameFontSize}px ${fonts.body}`
    const firstLineY = pillY + pillH / 2 - ((nameLines.length - 1) * nameLH) / 2 + 2
    nameLines.forEach((line, idx) => {
      ctx.fillText(line, pillX + pillW / 2, firstLineY + idx * nameLH, pillW - 44)
    })

    wishTopY = pillY + pillH + layout.wishMinTopPad
  } else if (template.id === 'luxury-gold') {
    wishTopY = 720
  } else if (template.id === 'family') {
    wishTopY = 626
  } else if (template.id === 'modern') {
    wishTopY = 580
  }

  // 6. Personalized / custom message (adaptive fit guarantees zero overflow & zero overlap)
  const wishText = (copy.wish || '').trim()
  if (wishText) {
    const availableHeight = Math.max(96, layout.wishBottomY - wishTopY)
    const fit = fitTextInBox(ctx, wishText, {
      maxWidth: layout.wishMaxW,
      availableHeight,
      lang,
      fontFamily: fonts.body,
      fontWeight: fontId === 'moul' ? '400' : '500',
      startSize: fontId === 'moul' ? 32 : lang === 'km' ? 38 : 40,
      minSize: 18,
      lineHeightFactor: fonts.lineHeightFactor,
    })

    // Vertically center the fitted block cleanly inside the available safe zone
    const startCenterY = wishTopY + Math.max(0, (availableHeight - fit.totalHeight) * 0.35) + fit.glyphPadTop

    ctx.textAlign = layout.align
    ctx.font = `${fontId === 'moul' ? '400' : '500'} ${fit.fontSize}px ${fonts.body}`
    ctx.fillStyle = wishColor
    if (useShadow) {
      ctx.shadowColor = shadowColor
      ctx.shadowBlur = 10
      ctx.shadowOffsetY = 2
    }
    fit.lines.forEach((line, idx) => {
      if (line) {
        ctx.fillText(line, layout.x, startCenterY + idx * fit.lineHeight)
      }
    })
    ctx.shadowColor = 'transparent'
    ctx.shadowBlur = 0
    ctx.shadowOffsetY = 0
  }

  // 7. Footer signature
  ctx.textAlign = layout.align
  ctx.font = `600 25px ${fonts.body}`
  ctx.fillStyle = footerColor
  ctx.fillText(copy.footer, layout.x, layout.footerY, layout.wishMaxW)

  ctx.restore()
}

export async function buildCardImage({
  templateId,
  lang,
  name,
  copy,
  bgColor = null,
  textColor = null,
  fontId = 'default',
}) {
  const sampleText = [copy.headline, copy.year, copy.recipientLabel, name, copy.wish, copy.footer].join(' ')
  await ensureCardFontsLoaded(lang, sampleText, fontId)

  const offscreen = document.createElement('canvas')
  offscreen.width = CARD_WIDTH
  offscreen.height = CARD_HEIGHT
  renderGreetingCard(offscreen, { templateId, lang, name, copy, bgColor, textColor, fontId })

  const safeSlug = String(templateId || 'card').replace(/[^a-z0-9-]/gi, '')
  const filename = `happy-new-year-2027-${safeSlug}-${lang}.png`

  const blob = await new Promise((resolve) => {
    if (typeof offscreen.toBlob === 'function') {
      offscreen.toBlob((result) => resolve(result), 'image/png')
    } else {
      resolve(null)
    }
  })

  const pngBlob = blob || await (async () => {
    const dataUrl = offscreen.toDataURL('image/png')
    const res = await fetch(dataUrl)
    return await res.blob()
  })()

  // Ensure correct MIME/type; some browsers may return generic blob.
  const file = new File([pngBlob], filename, { type: 'image/png', lastModified: Date.now() })
  const dataUrl = offscreen.toDataURL('image/png')
  return { file, dataUrl, filename, blob: pngBlob }
}

export async function exportCardAsPng(options) {
  const { file, dataUrl, filename } = await buildCardImage(options)

  // Desktop-style direct download fallback (used by legacy callers).
  const url = URL.createObjectURL(file)
  try {
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1500)
  }
  return filename || dataUrl
}
