import { useEffect, useRef } from 'react'
import { MOTION_OK } from '../../lib/motion'

const AREA_PER_PARTICLE = 20000
const MAX_PARTICLES = 90
const MAX_PIXEL_RATIO = 2
const SPRITE_SIZE = 64

/* RGB versions of gold-300, ivory and violet-300. Gold is listed twice so it dominates. */
const COLOURS = ['227, 197, 143', '227, 197, 143', '247, 242, 233', '185, 168, 238']

/** Pre-rendered glow. Much cheaper to draw each frame than a canvas shadow. */
function createSprite(rgb) {
  const sprite = document.createElement('canvas')
  sprite.width = SPRITE_SIZE
  sprite.height = SPRITE_SIZE
  const context = sprite.getContext('2d')
  const centre = SPRITE_SIZE / 2
  const glow = context.createRadialGradient(centre, centre, 0, centre, centre, centre)
  glow.addColorStop(0, `rgba(${rgb}, 1)`)
  glow.addColorStop(0.12, `rgba(${rgb}, 0.7)`)
  glow.addColorStop(0.4, `rgba(${rgb}, 0.12)`)
  glow.addColorStop(1, `rgba(${rgb}, 0)`)
  context.fillStyle = glow
  context.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE)
  return sprite
}

function createParticle(width, height, sprites) {
  const depth = Math.random()
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    size: 5 + depth * 13,
    rise: 3 + depth * 9,
    sway: 4 + Math.random() * 10,
    swaySpeed: 0.1 + Math.random() * 0.25,
    twinkleSpeed: 0.4 + Math.random() * 0.9,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.25 + depth * 0.45,
    sprite: sprites[Math.floor(Math.random() * sprites.length)],
  }
}

/** Slow drifting gold dust behind the page. Holds still when reduced motion is requested. */
export function ParticleField() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    const motionQuery = window.matchMedia(MOTION_OK)
    const sprites = COLOURS.map(createSprite)

    let width = 0
    let height = 0
    let particles = []
    let frame = 0
    let elapsed = 0
    let previous = 0

    function draw() {
      context.clearRect(0, 0, width, height)
      for (const particle of particles) {
        const sway = Math.sin(elapsed * particle.swaySpeed + particle.phase) * particle.sway
        const twinkle = 0.7 + 0.3 * Math.sin(elapsed * particle.twinkleSpeed + particle.phase)
        context.globalAlpha = particle.alpha * twinkle
        context.drawImage(
          particle.sprite,
          particle.x + sway - particle.size / 2,
          particle.y - particle.size / 2,
          particle.size,
          particle.size,
        )
      }
    }

    function tick(now) {
      // Clamped so particles do not jump after the tab has been in the background.
      const delta = Math.min((now - previous) / 1000, 0.05)
      previous = now
      elapsed += delta
      for (const particle of particles) {
        particle.y -= particle.rise * delta
        if (particle.y < -particle.size) {
          particle.y = height + particle.size
          particle.x = Math.random() * width
        }
      }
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

      // Mobile browsers resize the height as their toolbars hide. Keep the same dust then.
      if (widthChanged) {
        const count = Math.min(Math.round((width * height) / AREA_PER_PARTICLE), MAX_PARTICLES)
        particles = Array.from({ length: count }, () => createParticle(width, height, sprites))
      }
      draw()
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
    motionQuery.addEventListener('change', syncMotion)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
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
