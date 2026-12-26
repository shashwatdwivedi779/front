import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, Sparkles, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PRODUCT_CATEGORIES } from './catalog'
import './newYear.css'

// =============================================================================
// SINGLE MASTER SWITCH FOR THE ENTIRE NEW YEAR 2027 THEME & UP TO 20% OFFER
// Set NEW_YEAR_THEME_ENABLED = false after the event to revert instantly.
// Kept disabled on ElectronDesktop automatically via IS_DESKTOP_APP.
// =============================================================================
const IS_DESKTOP_APP =
  (typeof window !== 'undefined' && Boolean(window.ezytekDesktop)) ||
  import.meta.env.VITE_EZYTEK_DESKTOP === '1'

export const NEW_YEAR_THEME_ENABLED = !IS_DESKTOP_APP
export const NEW_YEAR_YEAR = 2027
export const NEW_YEAR_AUTO_WASHER_DISCOUNT = 20

const automaticWasherCategory = PRODUCT_CATEGORIES[0]
const autoWasherCatalogUrl = '/catalog?category=' + encodeURIComponent(automaticWasherCategory)
// Midnight Jan 1, 2027 IST (+05:30)
const TARGET_2027_MS = Date.parse('2027-01-01T00:00:00+05:30')

export function isNewYearAutoWasher(product) {
  return Boolean(NEW_YEAR_THEME_ENABLED && product?.category === automaticWasherCategory)
}

export function applyNewYearDiscount(product, baseDiscount) {
  if (isNewYearAutoWasher(product)) {
    return Math.max(Number(baseDiscount) || 0, NEW_YEAR_AUTO_WASHER_DISCOUNT)
  }
  return Number(baseDiscount) || 0
}

function getCountdownParts() {
  const diff = TARGET_2027_MS - Date.now()
  if (diff <= 0) return null
  const totalSec = Math.floor(diff / 1000)
  return {
    days: String(Math.floor(totalSec / 86400)).padStart(2, '0'),
    hours: String(Math.floor((totalSec % 86400) / 3600)).padStart(2, '0'),
    minutes: String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0'),
    seconds: String(totalSec % 60).padStart(2, '0'),
  }
}

function useNewYearCountdown() {
  const [parts, setParts] = useState(getCountdownParts)

  useEffect(() => {
    const id = window.setInterval(() => setParts(getCountdownParts()), 1000)
    return () => window.clearInterval(id)
  }, [])

  return parts
}

// Isolated leaf components so the 1-second tick NEVER re-renders the page or banner
const TopbarCountdown = memo(function TopbarCountdown() {
  const countdown = useNewYearCountdown()
  return countdown ? (
    <span className="ny-mini-countdown" aria-label="Countdown to 2027">
      {countdown.days}d : {countdown.hours}h : {countdown.minutes}m : {countdown.seconds}s
    </span>
  ) : (
    <span className="ny-mini-countdown">Welcome 2027 • Sale Live</span>
  )
})

const BannerCountdown = memo(function BannerCountdown() {
  const countdown = useNewYearCountdown()
  if (!countdown) return null
  return (
    <div className="ny-countdown" aria-label="Time remaining until 2027">
      <div><strong>{countdown.days}</strong><span>Days</span></div>
      <em>:</em>
      <div><strong>{countdown.hours}</strong><span>Hrs</span></div>
      <em>:</em>
      <div><strong>{countdown.minutes}</strong><span>Min</span></div>
      <em>:</em>
      <div className="ny-countdown-sec"><strong>{countdown.seconds}</strong><span>Sec</span></div>
    </div>
  )
})

function NewYearStarSvg({ size = 14, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 1.5L14.3 9.7L22.5 12L14.3 14.3L12 22.5L9.7 14.3L1.5 12L9.7 9.7L12 1.5Z"
        fill="currentColor"
      />
    </svg>
  )
}

// Fast save/restore-free 4-point star draw
function drawFourPointStarFast(ctx, x, y, r, color, alpha) {
  const arm = r * 2.1
  ctx.globalAlpha = alpha
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(x, y - arm)
  ctx.quadraticCurveTo(x, y, x + arm, y)
  ctx.quadraticCurveTo(x, y, x, y + arm)
  ctx.quadraticCurveTo(x, y, x - arm, y)
  ctx.quadraticCurveTo(x, y, x, y - arm)
  ctx.fill()
}

// O(1) swap-and-pop removal avoids O(N) array shifts every frame
function swapRemove(arr, i) {
  const last = arr.length - 1
  if (i !== last) arr[i] = arr[last]
  arr.pop()
}

// =============================================================================
// 1. ZERO-LAG FULL-VIEWPORT 3D CONFETTI + FIREWORKS + CURSOR STARDUST CANVAS
// - Uses 1x backing resolution (2.25x fewer pixels filled, identical motion look)
// - Zero ctx.save()/restore() inside hot loops + O(1) swap-and-pop
// - Completely stops RAF when tab is hidden
// =============================================================================
const NewYearCelebrationCanvas = memo(function NewYearCelebrationCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!NEW_YEAR_THEME_ENABLED) return undefined
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return undefined

    let rafId = 0
    let running = !document.hidden
    let width = 0
    let height = 0
    let confetti = []
    let rockets = []
    let sparks = []
    let rings = []
    let cursorDust = []
    let lastDraw = 0
    let lastLaunch = 0
    let lastDustTs = 0
    const FRAME_MS = 28 // ~36fps smooth & super light on CPU/GPU

    const FOIL_COLORS = [
      { front: '#f59e0b', back: '#b45309' },
      { front: '#fbbf24', back: '#d97706' },
      { front: '#2563eb', back: '#1d4ed8' },
      { front: '#e11d48', back: '#9f1239' },
      { front: '#0ea5e9', back: '#0369a1' },
      { front: '#a855f7', back: '#6b21a8' },
    ]

    const FIREWORK_PALETTES = [
      ['#f59e0b', '#fbbf24', '#d97706', '#fef08a'],
      ['#2563eb', '#38bdf8', '#0284c7', '#fbbf24'],
      ['#e11d48', '#fb7185', '#f59e0b', '#fde047'],
      ['#8b5cf6', '#c084fc', '#38bdf8', '#fbbf24'],
    ]

    const DUST_COLORS = ['#f59e0b', '#fbbf24', '#2563eb', '#e11d48', '#38bdf8']

    const makeConfetti = (randomY = false) => {
      const tone = FOIL_COLORS[Math.floor(Math.random() * FOIL_COLORS.length)]
      const edgeBias = Math.random()
      const x =
        edgeBias < 0.35
          ? Math.random() * width * 0.24
          : edgeBias < 0.7
            ? width * (0.76 + Math.random() * 0.24)
            : Math.random() * width
      return {
        x,
        y: randomY ? Math.random() * height : -24 - Math.random() * 60,
        w: 5.5 + Math.random() * 5,
        h: 3.2 + Math.random() * 3.2,
        vy: 0.7 + Math.random() * 1.1,
        vx: (Math.random() - 0.5) * 0.55,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.025 + Math.random() * 0.028,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.1,
        flip: Math.random() * Math.PI * 2,
        flipSpeed: 0.07 + Math.random() * 0.09,
        tone,
        alpha: 0.58 + Math.random() * 0.34,
      }
    }

    const explode = (cx, cy, grand = false) => {
      if (sparks.length > 150) return
      const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)]
      const count = grand ? (width < 640 ? 22 : 34) : (width < 640 ? 14 : 24)

      rings.push({
        x: cx,
        y: cy,
        r: 4,
        maxR: grand ? 88 : 60,
        alpha: 0.7,
        color: palette[0],
      })

      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16
        const layer = i % 2 === 0 ? 1 : 0.58
        const speed = (grand ? 2.4 : 1.8) + Math.random() * (grand ? 3.5 : 2.6)
        sparks.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(angle) * speed * layer,
          vy: Math.sin(angle) * speed * layer,
          life: 1,
          decay: 0.019 + Math.random() * 0.014,
          gravity: 0.052,
          drag: 0.964,
          r: (grand ? 2.1 : 1.7) + Math.random() * 1.3,
          color: palette[i % palette.length],
          star: i % 5 === 0,
        })
      }
    }

    const launchRocket = (xRatio, targetYRatio, grand = false) => {
      if (rockets.length > 4) return
      const startX = width * (xRatio ?? (0.1 + Math.random() * 0.8))
      const targetY = height * (targetYRatio ?? (0.09 + Math.random() * 0.28))
      const startY = Math.min(height * 0.75, targetY + 210 + Math.random() * 110)
      rockets.push({
        x: startX,
        y: startY,
        px: startX,
        py: startY,
        vx: (Math.random() - 0.5) * 1.2,
        vy: -(8.4 + Math.random() * 2.5),
        targetY,
        grand,
      })
    }

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      // 1x backing store cuts full-screen pixel fill cost by 2.25x with zero visual drop on moving particles
      canvas.width = width
      canvas.height = height
      const count = Math.min(28, Math.max(12, Math.floor(width / 52)))
      confetti = Array.from({ length: count }, () => makeConfetti(true))
    }

    const onPointerMove = (e) => {
      const now = performance.now()
      if (now - lastDustTs < 42 || cursorDust.length > 28) return
      lastDustTs = now
      cursorDust.push({
        x: e.clientX + (Math.random() - 0.5) * 8,
        y: e.clientY + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 1.1,
        vy: -0.45 - Math.random() * 0.8,
        r: 1.8 + Math.random() * 2,
        life: 1,
        decay: 0.055 + Math.random() * 0.025,
        color: DUST_COLORS[Math.floor(Math.random() * DUST_COLORS.length)],
      })
    }

    const draw = (ts) => {
      if (!running) return
      rafId = window.requestAnimationFrame(draw)
      if (ts - lastDraw < FRAME_MS) return
      lastDraw = ts

      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, width, height)
      ctx.lineCap = 'round'

      // 1. 3D Tumbling Metallic Foil Confetti (zero save/restore via direct transform matrix)
      for (let i = 0; i < confetti.length; i += 1) {
        const c = confetti[i]
        c.swayPhase += c.swaySpeed
        c.rot += c.rotSpeed
        c.flip += c.flipSpeed
        c.y += c.vy
        c.x += c.vx + Math.sin(c.swayPhase) * 0.72

        if (c.y > height + 24) {
          confetti[i] = makeConfetti(false)
          continue
        }
        if (c.x < -20) c.x = width + 20
        if (c.x > width + 20) c.x = -20

        const scaleY = Math.cos(c.flip)
        const cosR = Math.cos(c.rot)
        const sinR = Math.sin(c.rot)
        ctx.setTransform(cosR, sinR, -sinR * scaleY, cosR * scaleY, c.x, c.y)
        ctx.globalAlpha = c.alpha
        ctx.fillStyle = scaleY >= 0 ? c.tone.front : c.tone.back
        ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h)
      }

      // Reset identity matrix once for rockets, rings, sparks & stardust
      ctx.setTransform(1, 0, 0, 1, 0, 0)

      // 2. Periodic Rocket Launches
      if (ts - lastLaunch > 3200) {
        lastLaunch = ts
        launchRocket(undefined, undefined, Math.random() > 0.5)
      }

      // 3. Rising Rockets
      ctx.globalAlpha = 1
      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const r = rockets[i]
        r.px = r.x
        r.py = r.y
        r.x += r.vx
        r.y += r.vy
        r.vy *= 0.982

        ctx.strokeStyle = 'rgba(245, 158, 11, 0.92)'
        ctx.lineWidth = 2.5
        ctx.beginPath()
        ctx.moveTo(r.px, r.py)
        ctx.lineTo(r.x, r.y)
        ctx.stroke()

        ctx.fillStyle = '#fef08a'
        ctx.beginPath()
        ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2)
        ctx.fill()

        if (r.y <= r.targetY || r.vy > -1.5) {
          explode(r.x, r.y, r.grand)
          swapRemove(rockets, i)
        }
      }

      // 4. Shockwave Rings
      ctx.lineWidth = 1.8
      for (let i = rings.length - 1; i >= 0; i -= 1) {
        const ring = rings[i]
        ring.r += (ring.maxR - ring.r) * 0.18
        ring.alpha *= 0.85
        if (ring.alpha < 0.03) {
          swapRemove(rings, i)
          continue
        }
        ctx.globalAlpha = ring.alpha
        ctx.strokeStyle = ring.color
        ctx.beginPath()
        ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2)
        ctx.stroke()
      }

      // 5. Firework Sparks
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i]
        s.px = s.x
        s.py = s.y
        s.x += s.vx
        s.y += s.vy
        s.vx *= s.drag
        s.vy = s.vy * s.drag + s.gravity
        s.life -= s.decay
        if (s.life <= 0) {
          swapRemove(sparks, i)
          continue
        }
        if (s.star && s.life > 0.3) {
          drawFourPointStarFast(ctx, s.x, s.y, s.r * 1.15, s.color, s.life * 0.95)
        } else {
          ctx.globalAlpha = s.life * 0.95
          ctx.strokeStyle = s.color
          ctx.lineWidth = s.r * (0.55 + 0.45 * s.life)
          ctx.beginPath()
          ctx.moveTo(s.px, s.py)
          ctx.lineTo(s.x, s.y)
          ctx.stroke()
        }
      }

      // 6. Delicate Cursor Stardust Trail
      for (let i = cursorDust.length - 1; i >= 0; i -= 1) {
        const d = cursorDust[i]
        d.x += d.vx
        d.y += d.vy
        d.life -= d.decay
        if (d.life <= 0) {
          swapRemove(cursorDust, i)
          continue
        }
        drawFourPointStarFast(ctx, d.x, d.y, d.r * d.life, d.color, d.life * 0.85)
      }
      ctx.globalAlpha = 1
    }

    const onVisibility = () => {
      running = !document.hidden
      if (running) {
        lastDraw = 0
        rafId = window.requestAnimationFrame(draw)
      } else {
        window.cancelAnimationFrame(rafId)
      }
    }

    resize()

    // Grand opening 3-volley firework celebration on page load
    const t1 = window.setTimeout(() => launchRocket(0.22, 0.16, true), 300)
    const t2 = window.setTimeout(() => launchRocket(0.5, 0.13, true), 620)
    const t3 = window.setTimeout(() => launchRocket(0.78, 0.17, true), 940)

    if (running) rafId = window.requestAnimationFrame(draw)
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      running = false
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  if (!NEW_YEAR_THEME_ENABLED) return null
  return <canvas ref={canvasRef} className="ny-canvas" aria-hidden="true" />
})

// =============================================================================
// 2. INTERSECTION-OBSERVER PAUSED FIREWORKS STAGE INSIDE THE 2027 BANNER
// Completely stops RAF when scrolled out of view -> zero background CPU cost!
// =============================================================================
const BannerFireworksStage = memo(function BannerFireworksStage() {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!NEW_YEAR_THEME_ENABLED) return undefined
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return undefined

    let rafId = 0
    let inView = true
    let w = 0
    let h = 0
    let stars = []
    let sparks = []
    let lastDraw = 0
    let lastBurst = 0
    const FRAME_MS = 28

    const COLORS = [
      ['#fff8dc', '#fae39c', '#f59e0b'],
      ['#e0f2fe', '#7dd3fc', '#38bdf8'],
      ['#ffe4e6', '#fda4af', '#f43f5e'],
    ]

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect()
      if (!rect) return
      w = Math.max(200, Math.floor(rect.width))
      h = Math.max(160, Math.floor(rect.height))
      canvas.width = w
      canvas.height = h
      stars = Array.from({ length: 36 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.8 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        speed: 0.03 + Math.random() * 0.04,
      }))
    }

    const burst = () => {
      if (sparks.length > 96) return
      const cx = w * (0.12 + Math.random() * 0.78)
      const cy = h * (0.16 + Math.random() * 0.56)
      const pal = COLORS[Math.floor(Math.random() * COLORS.length)]
      for (let i = 0; i < 22; i += 1) {
        const angle = (Math.PI * 2 * i) / 22 + (Math.random() - 0.5) * 0.15
        const speed = 1.2 + Math.random() * 2.6
        sparks.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.019 + Math.random() * 0.014,
          r: 1.4 + Math.random() * 1.2,
          color: pal[i % pal.length],
        })
      }
    }

    const draw = (ts) => {
      if (!inView || document.hidden) return
      rafId = window.requestAnimationFrame(draw)
      if (ts - lastDraw < FRAME_MS) return
      lastDraw = ts

      ctx.clearRect(0, 0, w, h)
      ctx.lineCap = 'round'

      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i]
        s.phase += s.speed
        ctx.globalAlpha = 0.18 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase))
        ctx.fillStyle = i % 4 === 0 ? '#7dd3fc' : '#fae39c'
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
      }

      if (ts - lastBurst > 1850) {
        lastBurst = ts
        burst()
      }

      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const p = sparks[i]
        p.px = p.x
        p.py = p.y
        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.962
        p.vy = p.vy * 0.962 + 0.03
        p.life -= p.decay
        if (p.life <= 0) {
          swapRemove(sparks, i)
          continue
        }
        ctx.globalAlpha = p.life * 0.9
        ctx.strokeStyle = p.color
        ctx.lineWidth = p.r * p.life
        ctx.beginPath()
        ctx.moveTo(p.px, p.py)
        ctx.lineTo(p.x, p.y)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
    }

    const startIfActive = () => {
      if (inView && !document.hidden) {
        window.cancelAnimationFrame(rafId)
        lastDraw = 0
        rafId = window.requestAnimationFrame(draw)
      }
    }

    const onVisibility = () => {
      if (document.hidden) window.cancelAnimationFrame(rafId)
      else startIfActive()
    }

    resize()
    burst()

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement)

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              inView = entry.isIntersecting
              if (inView) startIfActive()
              else window.cancelAnimationFrame(rafId)
            },
            { rootMargin: '80px' },
          )
        : null
    if (io && canvas.parentElement) io.observe(canvas.parentElement)

    startIfActive()
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      inView = false
      window.cancelAnimationFrame(rafId)
      ro?.disconnect()
      io?.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return <canvas ref={canvasRef} className="ny-banner-canvas" aria-hidden="true" />
})

export function NewYearThemeController({ children }) {
  useEffect(() => {
    const root = document.documentElement
    if (NEW_YEAR_THEME_ENABLED) {
      root.dataset.theme = 'newyear-2027'
    } else {
      delete root.dataset.theme
    }
    return () => {
      delete root.dataset.theme
    }
  }, [])

  if (!NEW_YEAR_THEME_ENABLED) return children

  return (
    <>
      <NewYearCelebrationCanvas />
      <div className="ny-topbar" role="region" aria-label="New Year 2027 offer">
        <div className="container ny-topbar-inner">
          <div className="ny-topbar-copy">
            <span className="ny-pill-gold">
              <Sparkles size={12} aria-hidden="true" /> New Year {NEW_YEAR_YEAR}
            </span>
            <span>
              <strong>Up to {NEW_YEAR_AUTO_WASHER_DISCOUNT}% New Year Discount</strong> on all{' '}
              <strong>Automatic Car Washer</strong> systems
            </span>
            <TopbarCountdown />
          </div>
          <div className="ny-topbar-actions">
            <Link className="ny-topbar-cta" to={autoWasherCatalogUrl}>
              Explore Offer <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
      {children}
    </>
  )
}

export function NewYearBrandBadge() {
  if (!NEW_YEAR_THEME_ENABLED) return null
  return (
    <span className="ny-brand-badge" aria-hidden="true">
      <NewYearStarSvg size={10} className="ny-star-spin" /> {NEW_YEAR_YEAR}
    </span>
  )
}

export function NewYearHeaderAccent() {
  if (!NEW_YEAR_THEME_ENABLED) return null
  return (
    <div className="ny-header-accent" aria-hidden="true">
      <span className="ny-header-spark ny-spark-1" />
      <span className="ny-header-spark ny-spark-2" />
      <span className="ny-header-spark ny-spark-3" />
    </div>
  )
}

export const NewYearOfferBanner = memo(function NewYearOfferBanner() {
  const cardRef = useRef(null)
  const rectRef = useRef(null)
  const tiltRafRef = useRef(0)

  const handlePointerEnter = useCallback(() => {
    const el = cardRef.current
    if (el) rectRef.current = el.getBoundingClientRect()
  }, [])

  const handlePointerMove = useCallback((event) => {
    const el = cardRef.current
    if (!el || tiltRafRef.current) return
    const clientX = event.clientX
    const clientY = event.clientY
    tiltRafRef.current = window.requestAnimationFrame(() => {
      tiltRafRef.current = 0
      const rect = rectRef.current || el.getBoundingClientRect()
      rectRef.current = rect
      const nx = (clientX - rect.left) / rect.width
      const ny = (clientY - rect.top) / rect.height
      el.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`)
      el.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`)
      el.style.setProperty('--rx', `${((0.5 - ny) * 4.4).toFixed(2)}deg`)
      el.style.setProperty('--ry', `${((nx - 0.5) * 4.4).toFixed(2)}deg`)
    })
  }, [])

  const handlePointerLeave = useCallback(() => {
    rectRef.current = null
    if (tiltRafRef.current) {
      window.cancelAnimationFrame(tiltRafRef.current)
      tiltRafRef.current = 0
    }
    const el = cardRef.current
    if (!el) return
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
  }, [])

  if (!NEW_YEAR_THEME_ENABLED) return null

  return (
    <section className="ny-banner-band" aria-label="New Year 2027 Automatic Car Washer Offer">
      <div className="container ny-perspective">
        <div
          ref={cardRef}
          className="ny-spotlight"
          onMouseEnter={handlePointerEnter}
          onMouseMove={handlePointerMove}
          onMouseLeave={handlePointerLeave}
        >
          <div className="ny-spotlight-border" aria-hidden="true" />
          <BannerFireworksStage />
          <div className="ny-spotlight-glow" aria-hidden="true" />
          <div className="ny-spotlight-cursor" aria-hidden="true" />
          <div className="ny-watermark-year" aria-hidden="true">{NEW_YEAR_YEAR}</div>

          <NewYearStarSvg size={18} className="ny-ambient-star ny-ambient-star-1" />
          <NewYearStarSvg size={12} className="ny-ambient-star ny-ambient-star-2" />
          <NewYearStarSvg size={15} className="ny-ambient-star ny-ambient-star-3" />

          <div className="ny-spotlight-content">
            <div className="ny-spotlight-meta">
              <span className="ny-badge-gold">
                <Sparkles size={13} aria-hidden="true" /> GRAND NEW YEAR {NEW_YEAR_YEAR} EVENT
              </span>
              <BannerCountdown />
            </div>

            <h2>
              Step into <span className="ny-gold-text">{NEW_YEAR_YEAR}</span> with Up to{' '}
              <span className="ny-gold-text">{NEW_YEAR_AUTO_WASHER_DISCOUNT}% Off</span> Automatic Car Washing Plants
            </h2>
            <p>
              Launch or upgrade your commercial wash bay in {NEW_YEAR_YEAR} with Ezytek touch-free &amp; brush automatic
              car wash systems. Request your custom quotation today to lock in exclusive New Year industrial pricing.
            </p>
            <div className="ny-spotlight-actions">
              <Link className="ny-gold-btn" to={autoWasherCatalogUrl}>
                Explore Automatic Car Washers <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link className="ny-ghost-btn" to="/info?topic=contact">
                Request {NEW_YEAR_YEAR} Quotation
              </Link>
            </div>
          </div>

          <div className="ny-seal-wrap" aria-hidden="true">
            <div className="ny-seal-aura" />
            <svg className="ny-crest-bg ny-crest-outer" viewBox="0 0 240 240" fill="none">
              <circle cx="120" cy="120" r="112" stroke="url(#nyRingOuter)" strokeWidth="1.4" strokeDasharray="3 7" opacity="0.82" />
              <circle cx="120" cy="8" r="4" fill="#fff1b8" />
              <circle cx="232" cy="120" r="3.2" fill="#7dd3fc" />
              <circle cx="120" cy="232" r="4" fill="#fff1b8" />
              <defs>
                <linearGradient id="nyRingOuter" x1="0" y1="0" x2="240" y2="240" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#fff3c4" />
                  <stop offset="0.5" stopColor="#f59e0b" />
                  <stop offset="1" stopColor="#38bdf8" />
                </linearGradient>
              </defs>
            </svg>
            <svg className="ny-crest-bg ny-crest-inner" viewBox="0 0 240 240" fill="none">
              <circle cx="120" cy="120" r="95" stroke="url(#nyRingInner)" strokeWidth="1.6" strokeDasharray="20 10" opacity="0.68" />
              <defs>
                <linearGradient id="nyRingInner" x1="240" y1="0" x2="0" y2="240" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#7dd3fc" />
                  <stop offset="0.5" stopColor="#fae39c" />
                  <stop offset="1" stopColor="#d97706" />
                </linearGradient>
              </defs>
            </svg>
            <div className="ny-seal">
              <span className="ny-seal-year">
                <NewYearStarSvg size={11} /> {NEW_YEAR_YEAR} EDITION <NewYearStarSvg size={11} />
              </span>
              <strong>UP TO {NEW_YEAR_AUTO_WASHER_DISCOUNT}%</strong>
              <span className="ny-seal-sub">OFF AUTOMATIC WASHERS</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
})

export function NewYearCategoryPill({ category }) {
  if (!NEW_YEAR_THEME_ENABLED || category !== automaticWasherCategory) return null
  return (
    <span className="ny-category-pill">
      <Sparkles size={12} aria-hidden="true" /> New Year {NEW_YEAR_YEAR} • Up to {NEW_YEAR_AUTO_WASHER_DISCOUNT}% Off
    </span>
  )
}

export function NewYearPriceNote({ product }) {
  if (!isNewYearAutoWasher(product)) return null
  return (
    <p className="ny-price-note">
      <Star size={12} aria-hidden="true" /> New Year {NEW_YEAR_YEAR} Offer: Up to {NEW_YEAR_AUTO_WASHER_DISCOUNT}% Off
    </p>
  )
}

export function NewYearDetailCallout({ product }) {
  if (!isNewYearAutoWasher(product)) return null
  return (
    <div className="ny-detail-callout" role="note">
      <div className="ny-detail-callout-icon" aria-hidden="true">
        <Sparkles size={18} />
      </div>
      <div>
        <strong>New Year {NEW_YEAR_YEAR} Offer — Up to {NEW_YEAR_AUTO_WASHER_DISCOUNT}% Off</strong>
        <span>
          Eligible Automatic Car Washer orders qualify for up to {NEW_YEAR_AUTO_WASHER_DISCOUNT}% New Year {NEW_YEAR_YEAR}{' '}
          discount on quotation.
        </span>
      </div>
    </div>
  )
}
