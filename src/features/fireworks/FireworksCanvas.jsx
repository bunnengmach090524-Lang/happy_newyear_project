import { useEffect, useRef } from 'react'

const PALETTE = [
  ['#f2b632', '#f9d976', '#fff8ea'], // Gold
  ['#e8578b', '#f497b8', '#fff8ea'], // Lotus pink
  ['#c084fc', '#f2b632', '#fde68a'], // Orchid & gold
  ['#fb7185', '#fbbf24', '#fff1f2'], // Warm coral & amber
  ['#38bdf8', '#fde68a', '#f8fafc'], // Midnight sparkle
]

function randomRange(min, max) {
  return min + Math.random() * (max - min)
}

function createBurst(x, y, maxParticles) {
  const colors = PALETTE[Math.floor(Math.random() * PALETTE.length)]
  const count = Math.floor(randomRange(maxParticles * 0.65, maxParticles))
  const style = Math.random() > 0.35 ? 'chrysanthemum' : 'ring'
  const particles = []

  for (let i = 0; i < count; i += 1) {
    const angle =
      style === 'ring'
        ? (Math.PI * 2 * i) / count + randomRange(-0.04, 0.04)
        : Math.random() * Math.PI * 2
    const speed =
      style === 'ring'
        ? randomRange(2.4, 3.1)
        : randomRange(1.2, 5.2) * (Math.random() > 0.25 ? 1 : 0.65)
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: randomRange(0.011, 0.022),
      size: randomRange(1.8, 3.4),
      color: colors[Math.floor(Math.random() * colors.length)],
      trail: [],
    })
  }
  return particles
}

function StaticCelebrationGlow() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      <div className="absolute top-[10%] left-[8%] h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(249,217,118,0.42),rgba(232,87,139,0.16)_45%,transparent_72%)]" />
      <div className="absolute top-[14%] right-[10%] h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(232,87,139,0.4),rgba(242,182,50,0.15)_45%,transparent_72%)]" />
      <svg className="absolute inset-0 h-full w-full opacity-75" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
        {[
          [130, 120, 42, '#f2b632'],
          [660, 130, 48, '#e8578b'],
          [240, 82, 24, '#f9d976'],
          [540, 90, 26, '#f497b8'],
          [400, 70, 32, '#fff8ea'],
        ].map(([cx, cy, r, color], idx) => (
          <g key={idx} transform={`translate(${cx} ${cy})`}>
            {Array.from({ length: 12 }).map((_, ray) => {
              const angle = (ray * Math.PI) / 6
              const x1 = Math.cos(angle) * (r * 0.25)
              const y1 = Math.sin(angle) * (r * 0.25)
              const x2 = Math.cos(angle) * r
              const y2 = Math.sin(angle) * r
              return (
                <line
                  key={ray}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={color}
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              )
            })}
            <circle r="3" fill={color} />
          </g>
        ))}
      </svg>
    </div>
  )
}

export default function FireworksCanvas({ active, reducedMotion, onAutoStop, onComplete }) {
  const canvasRef = useRef(null)
  const onCompleteRef = useRef(onComplete || onAutoStop)

  useEffect(() => {
    onCompleteRef.current = onComplete || onAutoStop
  }, [onComplete, onAutoStop])

  useEffect(() => {
    if (!active || !reducedMotion) return undefined
    // Static celebration has no particle simulation; end after a fixed visual window.
    const timer = window.setTimeout(() => {
      onCompleteRef.current?.()
    }, 8000)
    return () => window.clearTimeout(timer)
  }, [active, reducedMotion])

  useEffect(() => {
    if (!active || reducedMotion) return undefined

    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    let width = 0
    let height = 0
    let rafId = null
    let lastLaunch = 0
    let stopped = false
    const rockets = []
    const particles = []
    const isSmall = window.innerWidth < 640
    const burstSize = isSmall ? 46 : 70

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const launchRocket = () => {
      const colors = PALETTE[Math.floor(Math.random() * PALETTE.length)]
      rockets.push({
        x: randomRange(width * 0.14, width * 0.86),
        y: height + 10,
        vx: randomRange(-1.1, 1.1),
        vy: randomRange(-(height * 0.017), -(height * 0.012)),
        targetY: randomRange(height * 0.12, height * 0.42),
        color: colors[0],
        trail: [],
      })
    }

    resize()
    // Fire an initial celebratory pair immediately.
    launchRocket()
    setTimeout(() => {
      if (!stopped && document.visibilityState === 'visible') launchRocket()
    }, 260)

    const startTime = performance.now()
    const launchWindowMs = 14000
    let launchesDone = false

    const frame = (now) => {
      if (stopped) return

      if (document.visibilityState === 'hidden') {
        rafId = requestAnimationFrame(frame)
        return
      }

      // Gently fade previous frame to transparent so the page stays crisp underneath.
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0, 0, 0, 0.18)'
      ctx.fillRect(0, 0, width, height)

      ctx.globalCompositeOperation = 'lighter'

      const elapsed = now - startTime
      const launchInterval = elapsed < 4000 ? 620 : 880
      if (elapsed < launchWindowMs && now - lastLaunch > launchInterval) {
        launchRocket()
        if (Math.random() > 0.55) launchRocket()
        lastLaunch = now
      }
      if (elapsed >= launchWindowMs) {
        launchesDone = true
      }

      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const r = rockets[i]
        r.trail.push({ x: r.x, y: r.y })
        if (r.trail.length > 7) r.trail.shift()

        r.x += r.vx
        r.y += r.vy
        r.vy += 0.055

        for (let t = 0; t < r.trail.length; t += 1) {
          const point = r.trail[t]
          const ratio = (t + 1) / r.trail.length
          ctx.beginPath()
          ctx.arc(point.x, point.y, 1.4 + ratio * 1.4, 0, Math.PI * 2)
          ctx.fillStyle = r.color
          ctx.globalAlpha = ratio * 0.7
          ctx.fill()
        }
        ctx.globalAlpha = 1

        if (r.vy >= -0.6 || r.y <= r.targetY) {
          particles.push(...createBurst(r.x, r.y, burstSize))
          rockets.splice(i, 1)
        }
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i]
        p.trail.push({ x: p.x, y: p.y })
        if (p.trail.length > 5) p.trail.shift()

        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.975
        p.vy *= 0.975
        p.vy += 0.055
        p.alpha -= p.decay

        if (p.alpha <= 0.02) {
          particles.splice(i, 1)
          continue
        }

        if (p.trail.length > 1) {
          ctx.beginPath()
          ctx.moveTo(p.trail[0].x, p.trail[0].y)
          for (let k = 1; k < p.trail.length; k += 1) {
            ctx.lineTo(p.trail[k].x, p.trail[k].y)
          }
          ctx.strokeStyle = p.color
          ctx.lineWidth = p.size * 0.7
          ctx.globalAlpha = p.alpha * 0.5
          ctx.stroke()
        }

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.globalAlpha = p.alpha
        ctx.fill()
      }
      ctx.globalAlpha = 1

      // End only when the animation has truly finished (no rockets/particles left).
      if (launchesDone && rockets.length === 0 && particles.length === 0) {
        ctx.clearRect(0, 0, width, height)
        onCompleteRef.current?.()
        return
      }

      rafId = requestAnimationFrame(frame)
    }

    window.addEventListener('resize', resize)
    rafId = requestAnimationFrame(frame)

    return () => {
      stopped = true
      window.removeEventListener('resize', resize)
      if (rafId) cancelAnimationFrame(rafId)
      ctx.clearRect(0, 0, width, height)
    }
  }, [active, reducedMotion])

  if (!active) return null
  if (reducedMotion) return <StaticCelebrationGlow />

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  )
}
