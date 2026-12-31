import { useEffect, useRef } from 'react'

const SETTINGS = {
  desktopFlakes: 100,
  mobileFlakes: 50,
  mobileMaxWidth: 767,
  /** Flake diameter in pixels. */
  size: [1, 4],
  opacity: [0.3, 0.9],
  /** Falling speed in pixels per second, from the smallest flake to the largest. */
  speed: [22, 80],
  /** Sideways sway: distance in pixels, and pace in radians per second. */
  sway: [6, 22],
  swayPace: [0.3, 0.9],
  /** Fade in and fade out, in milliseconds. */
  fadeTime: 600,
}

const MAX_PIXEL_RATIO = 2
const SPRITE_SIZE = 64
/** The sprite is twice as wide as the flake, leaving room for its soft edge. */
const SPRITE_SCALE = 2

const pick = ([min, max], amount) => min + (max - min) * amount
const easeOut = (progress) => 1 - (1 - progress) ** 3

/**
 * White flake with a faint blue-grey edge. The edge disappears into dark
 * backgrounds and gives the flake an outline on light ones.
 */
function createSprite() {
  const sprite = document.createElement('canvas')
  sprite.width = SPRITE_SIZE
  sprite.height = SPRITE_SIZE
  const context = sprite.getContext('2d')
  const centre = SPRITE_SIZE / 2
  const flake = context.createRadialGradient(centre, centre, 0, centre, centre, centre)
  flake.addColorStop(0, 'rgba(255, 255, 255, 1)')
  flake.addColorStop(0.34, 'rgba(255, 255, 255, 1)')
  flake.addColorStop(0.56, 'rgba(150, 166, 204, 0.6)')
  flake.addColorStop(1, 'rgba(110, 128, 172, 0)')
  context.fillStyle = flake
  context.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE)
  return sprite
}

function createFlake(width, height) {
  // One depth value drives size and speed, so larger flakes always fall faster.
  const depth = Math.random()
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    size: pick(SETTINGS.size, depth),
    speed: pick(SETTINGS.speed, depth),
    opacity: pick(SETTINGS.opacity, depth * 0.6 + Math.random() * 0.4),
    sway: pick(SETTINGS.sway, Math.random()),
    swayPace: pick(SETTINGS.swayPace, Math.random()),
    phase: Math.random() * Math.PI * 2,
  }
}

function createSnow(canvas) {
  const context = canvas.getContext('2d')
  const sprite = createSprite()

  let width = 0
  let height = 0
  let flakes = []
  let frame = 0
  let previous = 0
  let elapsed = 0

  // `level` is the overall strength of the snow, from 0 (gone) to 1.
  let level = 0
  let fadeFrom = 0
  let fadeTo = 0
  let fadeStart = 0

  function updateLevel(now) {
    const progress = Math.min(Math.max((now - fadeStart) / SETTINGS.fadeTime, 0), 1)
    level = progress === 1 ? fadeTo : fadeFrom + (fadeTo - fadeFrom) * easeOut(progress)
  }

  function draw() {
    context.clearRect(0, 0, width, height)
    for (const flake of flakes) {
      const x = flake.x + Math.sin(elapsed * flake.swayPace + flake.phase) * flake.sway
      const size = flake.size * SPRITE_SCALE
      context.globalAlpha = flake.opacity * level
      context.drawImage(sprite, x - size / 2, flake.y - size / 2, size, size)
    }
  }

  function tick(now) {
    // Clamped so flakes do not jump after a long pause between frames.
    const delta = Math.min(Math.max(now - previous, 0) / 1000, 0.25)
    previous = now
    elapsed += delta
    updateLevel(now)

    if (level === 0 && fadeTo === 0) {
      frame = 0
      context.clearRect(0, 0, width, height)
      return
    }

    for (const flake of flakes) {
      flake.y += flake.speed * delta
      if (flake.y > height + flake.size) {
        flake.y = -flake.size
        flake.x = Math.random() * width
      }
    }
    draw()
    frame = requestAnimationFrame(tick)
  }

  function start() {
    const nothingToShow = level === 0 && fadeTo === 0
    if (frame || document.hidden || nothingToShow) return
    previous = performance.now()
    frame = requestAnimationFrame(tick)
  }

  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
  }

  function resize() {
    const nextWidth = canvas.clientWidth
    const nextHeight = canvas.clientHeight
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)

    // Spread the existing flakes over the new area instead of starting again.
    for (const flake of flakes) {
      flake.x *= nextWidth / width
      flake.y *= nextHeight / height
    }

    width = nextWidth
    height = nextHeight
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)

    const isMobile = width <= SETTINGS.mobileMaxWidth
    const count = isMobile ? SETTINGS.mobileFlakes : SETTINGS.desktopFlakes
    flakes = Array.from({ length: count }, (_, i) => flakes[i] ?? createFlake(width, height))
    draw()
  }

  function handleVisibility() {
    if (document.hidden) stop()
    else start()
  }

  resize()
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', handleVisibility)

  return {
    setVisible(visible) {
      const target = visible ? 1 : 0
      if (target === fadeTo) return
      // Continue from the current strength, so an interrupted fade does not jump.
      const now = performance.now()
      updateLevel(now)
      fadeFrom = level
      fadeTo = target
      fadeStart = now
      start()
    },
    destroy() {
      stop()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', handleVisibility)
    },
  }
}

/** Falling snow behind the page. Fades with `visible`, and stops working once faded out. */
export function Snowfall({ visible }) {
  const canvasRef = useRef(null)
  const snowRef = useRef(null)

  useEffect(() => {
    const snow = createSnow(canvasRef.current)
    snowRef.current = snow
    return () => snow.destroy()
  }, [])

  useEffect(() => {
    snowRef.current.setVisible(visible)
  }, [visible])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-effect="snow"
      className="pointer-events-none fixed inset-0 size-full"
    />
  )
}
