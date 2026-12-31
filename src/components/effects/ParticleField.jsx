import { useEffect, useRef } from 'react'
import { MOTION_OK, POINTER_MOTION_OK } from '../../lib/motion'

/** How many of each to draw. Phones get far fewer. */
const COUNTS = {
  desktop: { stars: 64, dust: 30, sparkles: 5 },
  mobile: { stars: 24, dust: 12, sparkles: 3 },
}
const MOBILE_MAX_WIDTH = 767
const MAX_PIXEL_RATIO = 2

/** Furthest shift of the nearest particles, in pixels, as the pointer crosses the screen. */
const POINTER_SHIFT = 16
/** Share of the page scroll that the nearest particles follow. */
const SCROLL_SHIFT = 0.12

/* RGB versions of the gold-100, gold-300, ivory and violet-300 tokens. */
const RGB = {
  paleGold: '250, 240, 212',
  gold: '232, 200, 120',
  ivory: '248, 245, 239',
  violet: '185, 168, 238',
}

const random = (min, max) => min + Math.random() * (max - min)
const wrap = (value, limit) => ((value % limit) + limit) % limit

function createCanvas(size) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  return [canvas, canvas.getContext('2d')]
}

/** Pre-rendered glow. Much cheaper to draw each frame than a canvas shadow. */
function createGlow(rgb) {
  const [sprite, context] = createCanvas(64)
  const glow = context.createRadialGradient(32, 32, 0, 32, 32, 32)
  glow.addColorStop(0, `rgba(${rgb}, 1)`)
  glow.addColorStop(0.14, `rgba(${rgb}, 0.75)`)
  glow.addColorStop(0.4, `rgba(${rgb}, 0.13)`)
  glow.addColorStop(1, `rgba(${rgb}, 0)`)
  context.fillStyle = glow
  context.fillRect(0, 0, 64, 64)
  return sprite
}

/** Pre-rendered four-pointed glint. */
function createGlint() {
  const [sprite, context] = createCanvas(128)
  const glow = context.createRadialGradient(64, 64, 0, 64, 64, 64)
  glow.addColorStop(0, `rgba(${RGB.paleGold}, 1)`)
  glow.addColorStop(0.35, `rgba(${RGB.gold}, 0.85)`)
  glow.addColorStop(1, `rgba(${RGB.gold}, 0)`)
  context.fillStyle = glow
  context.beginPath()
  context.moveTo(64, 0)
  for (const [x, y] of [[128, 64], [64, 128], [0, 64], [64, 0]]) {
    context.quadraticCurveTo(64, 64, x, y)
  }
  context.fill()
  return sprite
}

function createStar(width, height, sprites) {
  const depth = Math.random() ** 2
  const tint = Math.random()
  return {
    x: random(0, width),
    y: random(0, height),
    depth: depth * 0.5,
    size: 3 + depth * 5,
    alpha: random(0.35, 0.85),
    pace: random(0.5, 1.7),
    phase: random(0, Math.PI * 2),
    sprite: tint < 0.7 ? sprites.ivory : tint < 0.88 ? sprites.gold : sprites.violet,
  }
}

function createDust(width, height, sprites) {
  const depth = Math.random()
  return {
    x: random(0, width),
    y: random(0, height),
    depth: 0.4 + depth * 0.6,
    size: 7 + depth * 16,
    alpha: 0.2 + depth * 0.4,
    rise: 4 + depth * 10,
    sway: random(6, 18),
    pace: random(0.1, 0.35),
    phase: random(0, Math.PI * 2),
    sprite: sprites.gold,
  }
}

function createSparkle(width, height, now) {
  return {
    x: random(0, width),
    y: random(0, height),
    size: random(12, 30),
    start: now + random(0.4, 5),
    life: random(1.6, 2.8),
  }
}

/**
 * The night sky behind the page: twinkling stars, gold dust drifting upwards and
 * an occasional golden sparkle. Nearer particles move more with the pointer and
 * the scroll, which gives the scene depth. Holds still with reduced motion.
 */
export function ParticleField() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    const motionQuery = window.matchMedia(MOTION_OK)
    const pointerQuery = window.matchMedia(POINTER_MOTION_OK)
    const sprites = {
      ivory: createGlow(RGB.ivory),
      gold: createGlow(RGB.gold),
      violet: createGlow(RGB.violet),
      glint: createGlint(),
    }

    let width = 0
    let height = 0
    let stars = []
    let dust = []
    let sparkles = []
    let frame = 0
    let elapsed = 0
    let previous = 0

    // Pointer position from -1 to 1 on each axis: where it is, and where the scene has eased to.
    const pointer = { x: 0, y: 0 }
    const eased = { x: 0, y: 0 }

    function drawSprite(sprite, x, y, size, alpha) {
      context.globalAlpha = alpha
      context.drawImage(sprite, x - size / 2, y - size / 2, size, size)
    }

    /** Applies parallax, wrapping around the screen edges with room for the particle. */
    function place(particle, scroll, sway = 0) {
      const margin = particle.size
      const x = particle.x + sway - eased.x * POINTER_SHIFT * particle.depth
      const y =
        particle.y - eased.y * POINTER_SHIFT * particle.depth - scroll * SCROLL_SHIFT * particle.depth
      return [
        wrap(x + margin, width + margin * 2) - margin,
        wrap(y + margin, height + margin * 2) - margin,
      ]
    }

    function draw() {
      const scroll = motionQuery.matches ? window.scrollY : 0
      context.clearRect(0, 0, width, height)

      for (const star of stars) {
        const twinkle = (Math.sin(elapsed * star.pace + star.phase) + 1) / 2
        const [x, y] = place(star, scroll)
        drawSprite(star.sprite, x, y, star.size, star.alpha * (0.25 + 0.75 * twinkle * twinkle))
      }

      for (const mote of dust) {
        const wave = Math.sin(elapsed * mote.pace + mote.phase)
        const [x, y] = place(mote, scroll, wave * mote.sway)
        drawSprite(mote.sprite, x, y, mote.size, mote.alpha * (0.8 + 0.2 * wave))
      }

      for (const sparkle of sparkles) {
        const age = (elapsed - sparkle.start) / sparkle.life
        if (age <= 0 || age >= 1) continue
        const strength = Math.sin(age * Math.PI)
        drawSprite(sprites.glint, sparkle.x, sparkle.y, sparkle.size * (0.4 + 0.6 * strength), strength)
      }
    }

    function tick(now) {
      // Clamped so particles do not jump after the tab has been in the background.
      const delta = Math.min(Math.max(now - previous, 0) / 1000, 0.1)
      previous = now
      elapsed += delta

      const follow = 1 - Math.exp(-delta * 2.5)
      eased.x += (pointer.x - eased.x) * follow
      eased.y += (pointer.y - eased.y) * follow

      for (const mote of dust) mote.y -= mote.rise * delta
      sparkles.forEach((sparkle, index) => {
        if (elapsed > sparkle.start + sparkle.life) {
          sparkles[index] = createSparkle(width, height, elapsed)
        }
      })

      draw()
      frame = requestAnimationFrame(tick)
    }

    function resize() {
      const nextWidth = window.innerWidth
      const nextHeight = window.innerHeight
      const widthChanged = nextWidth !== width
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)

      width = nextWidth
      height = nextHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)

      // Mobile browsers resize the height as their toolbars hide. Keep the same sky then.
      if (widthChanged) {
        const counts = width <= MOBILE_MAX_WIDTH ? COUNTS.mobile : COUNTS.desktop
        const fill = (length, create) => Array.from({ length }, create)
        stars = fill(counts.stars, () => createStar(width, height, sprites))
        dust = fill(counts.dust, () => createDust(width, height, sprites))
        sparkles = fill(counts.sparkles, () => createSparkle(width, height, elapsed))
      }
      draw()
    }

    function handlePointer(event) {
      if (!pointerQuery.matches) return
      pointer.x = (event.clientX / width) * 2 - 1
      pointer.y = (event.clientY / height) * 2 - 1
    }

    function syncMotion() {
      cancelAnimationFrame(frame)
      if (motionQuery.matches) {
        previous = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }

    resize()
    syncMotion()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', handlePointer, { passive: true })
    motionQuery.addEventListener('change', syncMotion)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', handlePointer)
      motionQuery.removeEventListener('change', syncMotion)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 size-full"
    />
  )
}
