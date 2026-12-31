import { createCanvasLoop, createParticlePool } from './canvasLoop'
import { pick, random } from './random'

/* Champagne, warm white and violet match the design tokens. The rest appear only in the sky. */
const CHAMPAGNE = '232, 200, 120'
const GOLD = '255, 206, 92'
const WARM_WHITE = '250, 240, 212'
const SILVER = '212, 222, 240'
const BLUE = '92, 148, 255'
const VIOLET = '164, 134, 250'
const PINK = '246, 158, 196'

const ALL_COLOURS = [CHAMPAGNE, GOLD, WARM_WHITE, SILVER, BLUE, VIOLET, PINK]
/** Pairs that look good together. Gold appears most, so the sky keeps the site's colours. */
const PAIRS = [
  [CHAMPAGNE, WARM_WHITE],
  [GOLD, SILVER],
  [BLUE, SILVER],
  [VIOLET, WARM_WHITE],
  [PINK, CHAMPAGNE],
  [GOLD, VIOLET],
  [BLUE, GOLD],
]

/** The most sparks alive at once. */
const LIMIT = { full: 760, light: 420 }
/** Share of the sparks a weaker device draws for each shell. */
const LIGHT_SHARE = 0.55
/** Sparks are drawn in groups of similar brightness, which is far cheaper than one at a time. */
const BRIGHTNESS_LEVELS = 5
/** How fast trails fade. Higher is shorter. */
const TRAIL_FADE = 6.5
const FULL_TURN = Math.PI * 2

/** Pre-rendered glow. Much cheaper to draw than a canvas shadow. */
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
 * Each pattern describes one kind of shell. `spark(angle, speed, options)` throws a spark in a
 * direction, `count(n)` scales a number to the device, and `reach` is the speed in pixels per
 * second that fills a good part of the sky.
 */
const PATTERNS = {
  /** An even sphere in one colour with a second one mixed in. */
  circle({ spark, count, reach, colours }) {
    for (let left = count(105); left > 0; left -= 1) {
      // Directions spread evenly over a sphere, seen from the front.
      const flat = Math.sqrt(1 - random(-1, 1) ** 2)
      spark(random(0, FULL_TURN), reach * flat * random(0.88, 1.05), {
        life: random(1.3, 2.1),
        rgb: left % 3 === 0 ? colours[1] : colours[0],
      })
    }
  },

  /** Two tilted rings, one inside the other. */
  doubleRing({ spark, count, reach, colours }) {
    const turn = random(0, Math.PI)
    for (const [ring, radius, tilt] of [[0, 0.95, random(0.3, 0.5)], [1, 0.55, random(0.65, 0.95)]]) {
      const amount = count(ring === 0 ? 58 : 38)
      for (let index = 0; index < amount; index += 1) {
        const position = (index / amount) * FULL_TURN
        const along = Math.cos(position)
        const across = Math.sin(position) * tilt
        spark(Math.atan2(across, along) + turn, reach * radius * Math.hypot(along, across), {
          life: random(1.3, 1.6),
          rgb: colours[ring],
        })
      }
    }
  },

  /** Straight rays, bright at the tips. */
  starburst({ spark, count, reach, colours }) {
    const rays = pick([10, 12, 14])
    const perRay = Math.max(Math.round(count(98) / rays), 3)
    const turn = random(0, FULL_TURN)
    for (let ray = 0; ray < rays; ray += 1) {
      for (let step = 1; step <= perRay; step += 1) {
        const share = step / perRay
        spark(turn + (ray / rays) * FULL_TURN + random(-0.02, 0.02), reach * 1.1 * share, {
          life: 0.9 + share * 0.7,
          gravity: 35,
          size: 1.2 + share,
          rgb: share > 0.7 ? WARM_WHITE : colours[0],
        })
      }
    }
  },

  /** Gold that crackles into tiny glints as it fades. */
  sparkle({ spark, count, reach }) {
    for (let left = count(95); left > 0; left -= 1) {
      spark(random(0, FULL_TURN), reach * Math.sqrt(random(0.05, 0.85)), {
        life: random(1.5, 2.5),
        drag: 2,
        gravity: 42,
        crackle: true,
        rgb: pick([GOLD, CHAMPAGNE, WARM_WHITE]),
      })
    }
  },

  /** Long golden trails that bend and hang, like a flower opening. */
  chrysanthemum({ spark, count, reach }) {
    for (let left = count(84); left > 0; left -= 1) {
      const flat = Math.sqrt(1 - random(-1, 1) ** 2)
      spark(random(0, FULL_TURN), reach * flat * random(0.62, 0.86), {
        life: random(2.2, 3.2),
        gravity: 105,
        rgb: left % 5 === 0 ? GOLD : CHAMPAGNE,
      })
    }
  },

  /** Three spheres in three colours. The largest shell. */
  celebration({ spark, count, reach }) {
    const [outer, middle, inner] = pick([
      [CHAMPAGNE, BLUE, WARM_WHITE],
      [GOLD, PINK, VIOLET],
      [VIOLET, CHAMPAGNE, SILVER],
    ])
    for (const [rgb, radius, amount] of [[outer, 1.15, 72], [middle, 0.75, 48], [inner, 0.38, 26]]) {
      for (let left = count(amount); left > 0; left -= 1) {
        spark(random(0, FULL_TURN), reach * radius * random(0.92, 1.04), { life: random(1.5, 2.3), rgb })
      }
    }
  },

  /** A few comets that each open into a small shell of their own. */
  multistage({ spark, count, reach }) {
    const comets = Math.max(count(12), 7)
    const turn = random(0, FULL_TURN)
    for (let index = 0; index < comets; index += 1) {
      spark(turn + (index / comets) * FULL_TURN, reach * random(0.6, 0.85), {
        life: random(0.55, 0.85),
        size: 2.6,
        gravity: 40,
        opens: pick(ALL_COLOURS),
        rgb: WARM_WHITE,
      })
    }
  },
}

export const PATTERN_NAMES = Object.keys(PATTERNS)

/**
 * Fireworks on one canvas. Positions are fractions of the canvas, from 0 to 1.
 * It runs on GSAP's clock, so bursts stay in step with GSAP timelines, and it
 * stops drawing whenever the sky is empty. Call `destroy` when finished.
 *
 * `onLaunch(x, flight)` is called as a rocket leaves, and `onBurst(x, y, size, kind)` as a
 * shell opens. A shell without a `kind` gets a random one that differs from the last.
 */
export function createFireworks(canvas, { onLaunch, onBurst } = {}) {
  const loop = createCanvasLoop(canvas, {
    step,
    isEmpty: () => sparks.length + rockets.length + emitters.length + waves.length === 0,
  })
  const { context, size } = loop
  const glows = Object.fromEntries(ALL_COLOURS.map((rgb) => [rgb, createGlow(rgb)]))

  const sparks = createParticlePool()
  let rockets = []
  let emitters = []
  let waves = []
  let enabled = true
  let lastKind = ''

  const count = (amount) => Math.max(Math.round(amount * size.quality * (size.light ? LIGHT_SHARE : 1)), 1)

  function addSpark(x, y, vx, vy, options) {
    const spark = sparks.add(size.light ? LIMIT.light : LIMIT.full)
    if (!spark) return
    Object.assign(spark, {
      x,
      y,
      vx,
      vy,
      age: 0,
      life: 1.5,
      drag: 1.5,
      gravity: 70,
      size: 1.8,
      soft: false,
      glow: 1.6,
      crackle: false,
      opens: null,
      rgb: CHAMPAGNE,
      ...options,
    })
  }

  /** Opens a shell. `scale` changes how far it spreads. */
  function burst(x, y, { kind, scale = 1, colours = pick(PAIRS) } = {}) {
    if (!enabled) return
    const name = kind ?? pick(PATTERN_NAMES.filter((other) => other !== lastKind))
    lastKind = name
    const left = x * size.width
    const top = y * size.height
    const strength = Math.max(Math.min(scale, 1), 0.35)
    PATTERNS[name]({
      count: (amount) => count(amount * strength),
      reach: Math.min(Math.max(size.width, size.height) * 0.63, 930) * scale,
      colours,
      spark: (angle, speed, options) =>
        addSpark(left, top, Math.cos(angle) * speed, Math.sin(angle) * speed, options),
    })
    onBurst?.(x, y, scale, name)
    loop.start()
  }

  /** The small second opening of a multistage shell. */
  function openSmall(x, y, rgb) {
    for (let left = count(13); left > 0; left -= 1) {
      const angle = random(0, FULL_TURN)
      const speed = random(70, 210)
      addSpark(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, {
        life: random(0.6, 1.1),
        size: 1.4,
        rgb,
      })
    }
  }

  /** Sends a rocket up that opens after exactly `flight` seconds. */
  function launch(x, y, { flight = 0.8, ...shell } = {}) {
    if (!enabled) return
    rockets.push({ from: x + random(-0.06, 0.06), x, y, age: 0, flight, shell, lastX: null, lastY: 0 })
    onLaunch?.(x, flight)
    loop.start()
  }

  /** A ring of embers thrown outwards from a circle, `radius` in pixels. */
  function pulse(x, y, radius, strength = 1) {
    if (!enabled) return
    for (let left = count(80 * strength); left > 0; left -= 1) {
      const angle = random(0, FULL_TURN)
      const speed = random(60, 340) * strength
      addSpark(
        x * size.width + Math.cos(angle) * radius,
        y * size.height + Math.sin(angle) * radius,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        { life: random(0.6, 1.3), gravity: 20, drag: 2.2, size: 1.4, rgb: pick([CHAMPAGNE, GOLD, WARM_WHITE]) },
      )
    }
    loop.start()
  }

  /** The reverse of a pulse: embers drawn in from a circle, meeting after `seconds`. */
  function gather(x, y, radius, seconds) {
    if (!enabled) return
    for (let left = count(110); left > 0; left -= 1) {
      const angle = random(0, FULL_TURN)
      const distance = radius * random(0.8, 1.5)
      const speed = -distance / seconds
      addSpark(
        x * size.width + Math.cos(angle) * distance,
        y * size.height + Math.sin(angle) * distance,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        { life: seconds, gravity: 0, drag: 0, size: 1.3, rgb: pick([CHAMPAGNE, GOLD, WARM_WHITE]) },
      )
    }
    loop.start()
  }

  /** Slow gold dust and glints at one point, in pixels. Used for the pointer and for taps. */
  function sprinkle(x, y, amount = 2, spread = 20) {
    if (!enabled) return
    for (let left = amount; left > 0; left -= 1) {
      const angle = random(0, FULL_TURN)
      addSpark(x + random(-4, 4), y + random(-4, 4), Math.cos(angle) * random(4, spread), Math.sin(angle) * random(4, spread), {
        life: random(0.5, 1.1),
        gravity: 26,
        drag: 0.8,
        size: random(2, 4.6),
        soft: true,
        glow: 4,
        rgb: pick([CHAMPAGNE, GOLD, WARM_WHITE]),
      })
    }
    loop.start()
  }

  /** What a tap gives back: a small shell, sparkles and a ripple of light. In pixels. */
  function tap(x, y) {
    if (!enabled) return
    waves.push({ x, y, age: 0 })
    sprinkle(x, y, 14, 130)
    burst(x / size.width, y / size.height, { scale: random(0.3, 0.42) })
  }

  /** Dust drifting off the edges of an element for `seconds`. */
  function surround(element, seconds) {
    if (!enabled) return
    const box = element.getBoundingClientRect()
    const frame = canvas.getBoundingClientRect()
    const halfWidth = Math.min(box.width / 2 + 30, size.width / 2)
    const halfHeight = box.height / 2 + 24
    const middleX = box.left - frame.left + box.width / 2
    const middleY = box.top - frame.top + box.height / 2
    emitters.push({
      left: seconds,
      owed: 0,
      rate: 70,
      place() {
        const angle = random(0, FULL_TURN)
        return [
          middleX + Math.cos(angle) * halfWidth * random(0.8, 1.1),
          middleY + Math.sin(angle) * halfHeight * random(0.8, 1.15),
          angle,
        ]
      },
    })
    loop.start()
  }

  /** Quiet glints all over the sky for `seconds`. */
  function shimmer(seconds) {
    if (!enabled) return
    emitters.push({
      left: seconds,
      owed: 0,
      rate: 26,
      place: () => [random(0, size.width), random(0, size.height), random(0, FULL_TURN)],
    })
    loop.start()
  }

  function emit(emitter, delta) {
    emitter.left -= delta
    emitter.owed += delta * count(emitter.rate)
    for (; emitter.owed >= 1; emitter.owed -= 1) {
      const [x, y, angle] = emitter.place()
      addSpark(x, y, Math.cos(angle) * random(6, 34), Math.sin(angle) * random(4, 20) - random(6, 26), {
        life: random(1.2, 2.6),
        gravity: -8,
        drag: 0.4,
        size: random(2.5, 6),
        soft: true,
        rgb: pick([CHAMPAGNE, GOLD, WARM_WHITE]),
      })
    }
  }

  function drawRocket(rocket, delta) {
    rocket.age += delta
    const travelled = 1 - (1 - Math.min(rocket.age / rocket.flight, 1)) ** 2
    const x = (rocket.from + (rocket.x - rocket.from) * travelled) * size.width
    const y = (1.04 + (rocket.y - 1.04) * travelled) * size.height
    if (rocket.lastX !== null) {
      context.globalAlpha = 0.75 * (1.1 - travelled)
      context.strokeStyle = `rgb(${WARM_WHITE})`
      context.lineWidth = 2
      context.beginPath()
      context.moveTo(rocket.lastX, rocket.lastY)
      context.lineTo(x, y)
      context.stroke()
      // Embers shaken loose from the tail.
      if (Math.random() < 0.4) {
        addSpark(x, y, random(-14, 14), random(10, 50), { life: random(0.3, 0.7), size: 1, rgb: CHAMPAGNE })
      }
    }
    rocket.lastX = x
    rocket.lastY = y
  }

  function drawGlow(rgb, x, y, diameter, alpha) {
    context.globalAlpha = alpha
    context.drawImage(glows[rgb], x - diameter / 2, y - diameter / 2, diameter, diameter)
  }

  function step(delta) {
    const fade = 1 - Math.exp(-delta * TRAIL_FADE)

    // Instead of clearing, dim what is there. That leaves a trail behind every spark.
    context.globalCompositeOperation = 'destination-out'
    context.globalAlpha = fade
    context.fillRect(0, 0, size.width, size.height)
    context.globalCompositeOperation = 'lighter'

    for (const emitter of emitters) emit(emitter, delta)
    emitters = emitters.filter(({ left }) => left > 0)

    for (const rocket of rockets) drawRocket(rocket, delta)
    const arrived = rockets.filter(({ age, flight }) => age >= flight)
    rockets = rockets.filter(({ age, flight }) => age < flight)
    for (const { x, y, shell } of arrived) burst(x, y, shell)

    for (const wave of waves) {
      wave.age += delta
      const progress = Math.min(wave.age / 0.55, 1)
      context.globalAlpha = 0.5 * (1 - progress)
      context.strokeStyle = `rgb(${CHAMPAGNE})`
      context.lineWidth = 1.5
      context.beginPath()
      context.arc(wave.x, wave.y, 6 + 70 * (1 - (1 - progress) ** 3), 0, FULL_TURN)
      context.stroke()
    }
    waves = waves.filter(({ age }) => age < 0.55)

    const strokes = new Map()
    sparks.update((spark) => {
      const { x, y } = spark
      const slow = Math.exp(-spark.drag * delta)
      spark.age += delta
      spark.vx *= slow
      spark.vy = spark.vy * slow + spark.gravity * delta
      spark.x += spark.vx * delta
      spark.y += spark.vy * delta

      const left = 1 - spark.age / spark.life
      if (left <= 0) {
        if (spark.opens) openSmall(spark.x, spark.y, spark.opens)
        return false
      }
      if (spark.soft) {
        // Slow dust is drawn over itself many times, so each layer has to be faint.
        drawGlow(spark.rgb, spark.x, spark.y, spark.size * 3, Math.sin(left * Math.PI) * Math.min(fade * spark.glow, 1))
        return true
      }
      if (spark.crackle && left < 0.55 && Math.random() < 0.12) {
        drawGlow(WARM_WHITE, spark.x + random(-7, 7), spark.y + random(-7, 7), random(5, 13), left * 1.5)
      }
      const twinkle = left < 0.4 ? random(0.45, 1) : 1
      const level = Math.ceil(Math.min(left * 1.5, 1) * twinkle * BRIGHTNESS_LEVELS)
      const width = Math.round(spark.size * 2) / 2
      const key = `${spark.rgb}/${level}/${width}`
      if (!strokes.has(key)) strokes.set(key, { rgb: spark.rgb, level, width, path: new Path2D() })
      const { path } = strokes.get(key)
      path.moveTo(x, y)
      path.lineTo(spark.x, spark.y)
      return true
    })
    for (const { rgb, level, width, path } of strokes.values()) {
      const brightness = level / BRIGHTNESS_LEVELS
      context.globalAlpha = brightness
      context.strokeStyle = `rgb(${rgb})`
      context.lineWidth = width * (0.55 + brightness * 0.45)
      context.stroke(path)
    }
  }

  function clear() {
    sparks.clear()
    rockets = []
    emitters = []
    waves = []
    loop.stop()
  }

  return {
    burst,
    launch,
    pulse,
    gather,
    sprinkle,
    tap,
    surround,
    shimmer,
    clear,
    /** Turned off, the sky empties and every other call is ignored. */
    setEnabled(next) {
      enabled = next
      if (!next) clear()
    },
    /** One motionless picture of open fireworks, for visitors who prefer reduced motion. */
    still() {
      if (!enabled) return
      clear()
      burst(0.16, 0.2, { kind: 'chrysanthemum', scale: 0.7 })
      burst(0.84, 0.16, { kind: 'circle', scale: 0.7 })
      burst(0.62, 0.86, { kind: 'doubleRing', scale: 0.4 })
      for (let frame = 0; frame < 45; frame += 1) step(1 / 60)
      sparks.clear()
      loop.freeze()
    },
    destroy() {
      clear()
      loop.destroy()
    },
  }
}
