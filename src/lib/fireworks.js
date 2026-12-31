import { gsap } from 'gsap'

/* RGB versions of the gold, ivory and violet tokens. */
const GOLD = '232, 200, 120'
const PALE = '250, 240, 212'
const IVORY = '248, 245, 239'
const VIOLET = '185, 168, 238'

const PALETTES = [
  [GOLD, PALE],
  [IVORY, GOLD],
  [VIOLET, IVORY],
  [GOLD, VIOLET],
]

const SMALL_SCREEN = 768
const MAX_PIXEL_RATIO = 1.5
/** Sparks are drawn in groups of similar brightness, which is far cheaper than one at a time. */
const BRIGHTNESS_LEVELS = 5

/** How fast trails fade. Higher is shorter. */
const TRAIL_FADE = 6.5

const random = (min, max) => min + Math.random() * (max - min)
const pick = (list) => list[Math.floor(Math.random() * list.length)]

function createGlow(rgb) {
  const canvas = document.createElement('canvas')
  canvas.width = 32
  canvas.height = 32
  const context = canvas.getContext('2d')
  const glow = context.createRadialGradient(16, 16, 0, 16, 16, 16)
  glow.addColorStop(0, `rgba(${rgb}, 1)`)
  glow.addColorStop(0.25, `rgba(${rgb}, 0.5)`)
  glow.addColorStop(1, `rgba(${rgb}, 0)`)
  context.fillStyle = glow
  context.fillRect(0, 0, 32, 32)
  return canvas
}

/**
 * Fireworks on one canvas. Positions are fractions of the canvas, from 0 to 1.
 * It runs on GSAP's clock, so bursts stay in step with GSAP timelines, and it
 * stops drawing whenever the sky is empty. Call `destroy` when finished.
 *
 * `onFlash(x, y, strength)` is called with pixel positions as each shell opens.
 */
export function createFireworks(canvas, onFlash) {
  const context = canvas.getContext('2d')
  const glows = Object.fromEntries([GOLD, PALE, IVORY, VIOLET].map((rgb) => [rgb, createGlow(rgb)]))

  let width = 0
  let height = 0
  let limit = 0
  let running = false
  let slowFrames = 0
  // Falls on devices that cannot keep up, so bursts get lighter instead of slower.
  let quality = 1
  let sparks = []
  let rockets = []
  let emitters = []

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
    width = canvas.clientWidth
    height = canvas.clientHeight
    limit = width < SMALL_SCREEN ? 420 : 700
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
  }

  function addSpark(spark) {
    if (sparks.length >= limit) return
    sparks.push({ age: 0, drag: 1.5, gravity: 70, size: 1.8, ...spark })
  }

  const count = (amount) => Math.round(amount * quality * (width < SMALL_SCREEN ? 0.5 : 1))
  const reach = () => Math.min(Math.max(width, height) * 0.42, 620)

  /** Opens a shell. `kind` is 'peony', 'willow' or 'ring'. */
  function burst(x, y, { kind = 'peony', size = 1, colours = pick(PALETTES) } = {}) {
    const left = x * width
    const top = y * height
    const speed = reach() * size * 1.5
    const tilt = random(0.35, 0.8)
    const turn = random(0, Math.PI)
    const amount = count(kind === 'willow' ? 80 : kind === 'ring' ? 64 : 110)

    for (let index = 0; index < amount; index += 1) {
      const angle = random(0, Math.PI * 2)
      if (kind === 'ring') {
        const along = Math.cos((index / amount) * Math.PI * 2) * speed * 0.8
        const across = Math.sin((index / amount) * Math.PI * 2) * speed * 0.8 * tilt
        addSpark({
          x: left,
          y: top,
          vx: along * Math.cos(turn) - across * Math.sin(turn),
          vy: along * Math.sin(turn) + across * Math.cos(turn),
          life: random(1.2, 1.6),
          rgb: colours[0],
        })
        continue
      }
      // Directions spread evenly over a sphere, seen from the front.
      const flat = Math.sqrt(1 - random(-1, 1) ** 2)
      const pace = speed * flat * (kind === 'willow' ? random(0.55, 0.8) : random(0.85, 1.05))
      addSpark({
        x: left,
        y: top,
        vx: Math.cos(angle) * pace,
        vy: Math.sin(angle) * pace,
        life: kind === 'willow' ? random(2.2, 3.2) : random(1.3, 2.1),
        gravity: kind === 'willow' ? 105 : 70,
        rgb: kind === 'willow' ? GOLD : colours[index % 3 === 0 ? 1 : 0],
      })
    }
    onFlash?.(left, top, size)
    start()
  }

  /** Sends a rocket up that opens after exactly `flight` seconds. */
  function launch(x, y, { flight = 0.8, ...shell } = {}) {
    rockets.push({ from: x + random(-0.05, 0.05), x, y, age: 0, flight, shell })
    start()
  }

  /** A ring of embers thrown outwards from a circle, `radius` in pixels. */
  function pulse(x, y, radius, strength = 1) {
    for (let index = 0, amount = count(80 * strength); index < amount; index += 1) {
      const angle = random(0, Math.PI * 2)
      const pace = random(60, 340) * strength
      addSpark({
        x: x * width + Math.cos(angle) * radius,
        y: y * height + Math.sin(angle) * radius,
        vx: Math.cos(angle) * pace,
        vy: Math.sin(angle) * pace,
        life: random(0.6, 1.3),
        gravity: 20,
        drag: 2.2,
        size: 1.4,
        rgb: pick([GOLD, GOLD, PALE]),
      })
    }
    start()
  }

  /** Gold dust drifting off the edges of an element for `seconds`. */
  function surround(element, seconds) {
    const box = element.getBoundingClientRect()
    const frame = canvas.getBoundingClientRect()
    emitters.push({
      x: box.left - frame.left + box.width / 2,
      y: box.top - frame.top + box.height / 2,
      halfWidth: Math.min(box.width / 2 + 30, width / 2),
      halfHeight: box.height / 2 + 24,
      left: seconds,
      owed: 0,
    })
    start()
  }

  function emit(emitter, delta) {
    emitter.left -= delta
    emitter.owed += delta * count(70)
    for (; emitter.owed >= 1; emitter.owed -= 1) {
      const angle = random(0, Math.PI * 2)
      addSpark({
        x: emitter.x + Math.cos(angle) * emitter.halfWidth * random(0.8, 1.1),
        y: emitter.y + Math.sin(angle) * emitter.halfHeight * random(0.8, 1.15),
        vx: Math.cos(angle) * random(6, 34),
        vy: Math.sin(angle) * random(4, 20) - random(6, 26),
        life: random(1.2, 2.6),
        gravity: -8,
        drag: 0.4,
        size: random(2.5, 6),
        soft: true,
        rgb: pick([GOLD, GOLD, PALE]),
      })
    }
  }

  function step(delta) {
    const fade = 1 - Math.exp(-delta * TRAIL_FADE)

    // Instead of clearing, dim what is there. That leaves a trail behind every spark.
    context.globalCompositeOperation = 'destination-out'
    context.globalAlpha = fade
    context.fillRect(0, 0, width, height)
    context.globalCompositeOperation = 'lighter'

    for (const emitter of emitters) emit(emitter, delta)
    emitters = emitters.filter(({ left }) => left > 0)

    for (const rocket of rockets) {
      rocket.age += delta
      const travelled = 1 - (1 - Math.min(rocket.age / rocket.flight, 1)) ** 2
      const x = (rocket.from + (rocket.x - rocket.from) * travelled) * width
      const y = (1.04 + (rocket.y - 1.04) * travelled) * height
      if (rocket.lastX !== undefined) {
        context.globalAlpha = 0.75 * (1.1 - travelled)
        context.strokeStyle = `rgb(${PALE})`
        context.lineWidth = 2
        context.beginPath()
        context.moveTo(rocket.lastX, rocket.lastY)
        context.lineTo(x, y)
        context.stroke()
      }
      rocket.lastX = x
      rocket.lastY = y
    }
    const arrived = rockets.filter(({ age, flight }) => age >= flight)
    rockets = rockets.filter(({ age, flight }) => age < flight)
    for (const { x, y, shell } of arrived) burst(x, y, shell)

    const strokes = new Map()
    for (const spark of sparks) {
      const { x, y } = spark
      const slow = Math.exp(-spark.drag * delta)
      spark.age += delta
      spark.vx *= slow
      spark.vy = spark.vy * slow + spark.gravity * delta
      spark.x += spark.vx * delta
      spark.y += spark.vy * delta

      const left = Math.max(1 - spark.age / spark.life, 0)
      const twinkle = left < 0.4 ? random(0.45, 1) : 1
      if (spark.soft) {
        // Slow dust is drawn over itself many times, so each layer has to be faint.
        const size = spark.size * 3
        context.globalAlpha = Math.sin(left * Math.PI) * fade * 1.6
        context.drawImage(glows[spark.rgb], spark.x - size / 2, spark.y - size / 2, size, size)
      } else {
        const level = Math.ceil(Math.min(left * 1.5, 1) * twinkle * BRIGHTNESS_LEVELS)
        if (level === 0) continue
        const key = `${spark.rgb}/${level}/${spark.size}`
        if (!strokes.has(key)) {
          strokes.set(key, { rgb: spark.rgb, level, size: spark.size, path: new Path2D() })
        }
        const { path } = strokes.get(key)
        path.moveTo(x, y)
        path.lineTo(spark.x, spark.y)
      }
    }
    for (const { rgb, level, size, path } of strokes.values()) {
      const brightness = level / BRIGHTNESS_LEVELS
      context.globalAlpha = brightness
      context.strokeStyle = `rgb(${rgb})`
      context.lineWidth = size * (0.55 + brightness * 0.45)
      context.stroke(path)
    }
    sparks = sparks.filter(({ age, life }) => age < life)
  }

  let idle = 0
  function tick(time, deltaTime) {
    const delta = Math.min(deltaTime / 1000, 0.05)
    slowFrames = deltaTime > 26 ? slowFrames + 1 : Math.max(slowFrames - 1, 0)
    if (slowFrames > 20) {
      quality = Math.max(quality * 0.75, 0.4)
      slowFrames = 0
    }

    step(delta)
    idle = sparks.length + rockets.length + emitters.length === 0 ? idle + delta : 0
    if (idle > 0.8) stop()
  }

  function start() {
    idle = 0
    if (running) return
    running = true
    gsap.ticker.add(tick)
  }

  function stop() {
    running = false
    gsap.ticker.remove(tick)
    context.globalCompositeOperation = 'source-over'
    context.clearRect(0, 0, width, height)
  }

  function clear() {
    sparks = []
    rockets = []
    emitters = []
    stop()
  }

  /** One motionless picture of open fireworks, for visitors who prefer reduced motion. */
  function still() {
    clear()
    burst(0.16, 0.2, { kind: 'willow', size: 0.7 })
    burst(0.84, 0.16, { size: 0.7 })
    burst(0.62, 0.86, { kind: 'ring', size: 0.4 })
    gsap.ticker.remove(tick)
    running = false
    for (let index = 0; index < 45; index += 1) step(1 / 60)
    sparks = []
  }

  resize()
  window.addEventListener('resize', resize)

  return {
    burst,
    launch,
    pulse,
    surround,
    still,
    clear,
    destroy() {
      clear()
      window.removeEventListener('resize', resize)
    },
  }
}
