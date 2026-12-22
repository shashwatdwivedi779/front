import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Gift, Snowflake, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PRODUCT_CATEGORIES } from './catalog'
import './christmas.css'

// ============================================================================
// SINGLE SWITCH TO ENABLE / DISABLE THE ENTIRE CHRISTMAS THEME & 20% OFFER
// Set CHRISTMAS_THEME_ENABLED = false after Christmas to revert instantly.
// ============================================================================
const IS_DESKTOP_APP = typeof window !== 'undefined' && Boolean(window.ezytekDesktop?.isDesktop)
export const CHRISTMAS_THEME_ENABLED = !IS_DESKTOP_APP
export const CHRISTMAS_AUTO_WASHER_DISCOUNT = 20

const automaticWasherCategory = PRODUCT_CATEGORIES[0] // 'Automatic Car Washer'
const autoWasherCatalogUrl = '/catalog?category=' + encodeURIComponent(automaticWasherCategory)

const BULB_PALETTE = [
  ['#ef4444', 'rgb(239 68 68 / 80%)'],
  ['#fbbf24', 'rgb(251 191 36 / 85%)'],
  ['#22c55e', 'rgb(34 197 94 / 80%)'],
  ['#38bdf8', 'rgb(56 189 248 / 80%)'],
]

export function isChristmasAutoWasher(product) {
  return Boolean(CHRISTMAS_THEME_ENABLED && product?.category === automaticWasherCategory)
}

export function applyChristmasDiscount(product, baseDiscount) {
  if (isChristmasAutoWasher(product)) {
    return Math.max(Number(baseDiscount) || 0, CHRISTMAS_AUTO_WASHER_DISCOUNT)
  }
  return baseDiscount
}

function ChristmasSnowCanvas({ active }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!active || !CHRISTMAS_THEME_ENABLED) return undefined
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)
    let rafId = 0
    let windTarget = 0
    let windCurrent = 0

    const flakeCount = Math.min(85, Math.max(36, Math.floor(width / 22)))
    const flakes = Array.from({ length: flakeCount }, (_, idx) => {
      const layer = idx % 3 // 0 = far, 1 = mid, 2 = near
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: layer === 2 ? 2.6 + Math.random() * 1.8 : layer === 1 ? 1.7 + Math.random() * 1.1 : 1 + Math.random() * 0.8,
        speedY: layer === 2 ? 1.05 + Math.random() * 0.65 : layer === 1 ? 0.65 + Math.random() * 0.45 : 0.35 + Math.random() * 0.3,
        drift: (Math.random() - 0.5) * 0.5,
        phase: Math.random() * Math.PI * 2,
        opacity: layer === 2 ? 0.82 : layer === 1 ? 0.58 : 0.36,
      }
    })

    function onResize() {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }

    function onMouseMove(event) {
      const ratio = event.clientX / Math.max(1, width) - 0.5
      windTarget = ratio * 0.9
    }

    function render(now) {
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height)
        windCurrent += (windTarget - windCurrent) * 0.04
        const time = now * 0.0012

        for (const f of flakes) {
          f.y += f.speedY
          f.x += f.drift + windCurrent * (f.r * 0.35) + Math.sin(time + f.phase) * 0.35

          if (f.y > height + 8) {
            f.y = -8
            f.x = Math.random() * width
          }
          if (f.x > width + 8) f.x = -8
          else if (f.x < -8) f.x = width + 8

          ctx.beginPath()
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`
          ctx.fill()
        }
      }
      rafId = window.requestAnimationFrame(render)
    }

    window.addEventListener('resize', onResize, { passive: true })
    window.addEventListener('mousemove', onMouseMove, { passive: true })
    rafId = window.requestAnimationFrame(render)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('mousemove', onMouseMove)
    }
  }, [active])

  if (!active || !CHRISTMAS_THEME_ENABLED) return null
  return <canvas ref={canvasRef} className="xmas-snow-canvas" aria-hidden="true" />
}

export function ChristmasThemeController({ children }) {
  const [snowOn, setSnowOn] = useState(() => {
    try {
      return localStorage.getItem('ezytek-xmas-snow') !== 'off'
    } catch {
      return true
    }
  })

  useEffect(() => {
    const root = document.documentElement
    if (CHRISTMAS_THEME_ENABLED) {
      root.dataset.theme = 'christmas'
    } else {
      delete root.dataset.theme
    }
    return () => {
      delete root.dataset.theme
    }
  }, [])

  function toggleSnow() {
    setSnowOn((prev) => {
      const next = !prev
      try {
        localStorage.setItem('ezytek-xmas-snow', next ? 'on' : 'off')
      } catch {
        // ignore storage restrictions
      }
      return next
    })
  }

  if (!CHRISTMAS_THEME_ENABLED) return children

  return (
    <>
      <ChristmasSnowCanvas active={snowOn} />
      <div className="xmas-topbar" role="region" aria-label="Christmas seasonal offer">
        <div className="container xmas-topbar-inner">
          <div className="xmas-topbar-copy">
            <span className="xmas-pill-gold">
              <Sparkles size={12} aria-hidden="true" /> Christmas Sale
            </span>
            <span>
              <strong>Up to {CHRISTMAS_AUTO_WASHER_DISCOUNT}% Festive Discount</strong> on all <strong>Automatic Car Washer</strong> systems!
            </span>
          </div>
          <div className="xmas-topbar-actions">
            <Link className="xmas-topbar-cta" to={autoWasherCatalogUrl}>
              Explore Offer <ArrowRight size={13} aria-hidden="true" />
            </Link>
            <button type="button" className="xmas-snow-toggle" aria-pressed={snowOn} onClick={toggleSnow}>
              <Snowflake size={12} aria-hidden="true" /> {snowOn ? 'Snow On' : 'Snow Off'}
            </button>
          </div>
        </div>
      </div>
      {children}
    </>
  )
}

export function ChristmasBrandBadge() {
  if (!CHRISTMAS_THEME_ENABLED) return null
  return <span className="xmas-brand-hat" aria-hidden="true">🎄 Xmas</span>
}

export function ChristmasHeaderLights() {
  if (!CHRISTMAS_THEME_ENABLED) return null
  return (
    <div className="xmas-lights-strip" aria-hidden="true">
      <div className="xmas-lights-row">
        {Array.from({ length: 22 }, (_, index) => {
          const [color, glow] = BULB_PALETTE[index % BULB_PALETTE.length]
          return (
            <span
              key={index}
              className="xmas-bulb-wrap"
              style={{ '--bulb-i': index, '--bulb-color': color, '--bulb-glow': glow }}
            >
              <span className="xmas-bulb" />
            </span>
          )
        })}
      </div>
    </div>
  )
}

export function ChristmasOfferBanner() {
  if (!CHRISTMAS_THEME_ENABLED) return null
  return (
    <div className="xmas-spotlight-wrap">
      <div className="container">
        <section className="xmas-spotlight" aria-label="Christmas Automatic Car Washer Offer">
          <div>
            <span className="xmas-spotlight-kicker">
              <Gift size={14} aria-hidden="true" /> Season’s Special Industrial Offer
            </span>
            <h2>
              Merry Christmas! Get <span>Up to {CHRISTMAS_AUTO_WASHER_DISCOUNT}% OFF</span> on Every Automatic Car Washer
            </h2>
            <p>
              Upgrade your dealership, service centre, or car-wash bay this festive season. Request a quotation on any Touch-Free, Brush, or Robotic Automatic Car Washer and unlock up to {CHRISTMAS_AUTO_WASHER_DISCOUNT}% Christmas discount.
            </p>
            <div className="xmas-spotlight-actions">
              <Link className="btn xmas-gold-btn" to={autoWasherCatalogUrl}>
                View Automatic Car Washers <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link className="btn xmas-ghost-btn" to="/info?topic=contact">
                Talk to Sales Team
              </Link>
            </div>
          </div>
          <div className="xmas-seal" aria-hidden="true">
            <span className="xmas-seal-top">🎄 Up to</span>
            <strong>{CHRISTMAS_AUTO_WASHER_DISCOUNT}%</strong>
            <span className="xmas-seal-sub">CHRISTMAS OFF</span>
          </div>
        </section>
      </div>
    </div>
  )
}

export function ChristmasCategoryPill({ category }) {
  if (!CHRISTMAS_THEME_ENABLED || category !== automaticWasherCategory) return null
  return (
    <span className="xmas-category-pill">
      🎄 Up to {CHRISTMAS_AUTO_WASHER_DISCOUNT}% Christmas Off
    </span>
  )
}

export function ChristmasPriceNote({ product }) {
  if (!isChristmasAutoWasher(product)) return null
  return (
    <span className="xmas-price-note">
      🎁 Up to {CHRISTMAS_AUTO_WASHER_DISCOUNT}% Xmas Off on Quote
    </span>
  )
}

export function ChristmasDetailCallout({ product }) {
  if (!isChristmasAutoWasher(product)) return null
  return (
    <div className="xmas-detail-callout" role="note">
      <span className="xmas-detail-callout-icon" aria-hidden="true">
        <Gift size={18} />
      </span>
      <div>
        <strong>🎄 Christmas Special — Up to {CHRISTMAS_AUTO_WASHER_DISCOUNT}% Festive Discount</strong>
        <span>
          Request your official quotation during our Christmas campaign to receive up to {CHRISTMAS_AUTO_WASHER_DISCOUNT}% off on this Automatic Car Washer setup.
        </span>
      </div>
    </div>
  )
}
