import { createCanvasLoop, createParticlePool } from './canvasLoop'
import { pick, random } from './random'

/** Each paper has a lit side and a shaded side, shown in turn as it tumbles. */
const PAPERS = [
  ['#e8c878', '#a07e38'],
  ['#e8c878', '#a07e38'],
  ['#ffce5c', '#b98a2c'],
  ['#faf0d4', '#c9bb93'],
  ['#d4def0', '#8f9bb5'],
  ['#5c94ff', '#3a5fae'],
  ['#a486fa', '#6a55ba'],
  ['#f69ec4', '#b06a8a'],
]

const LIMIT = { full: 240, light: 120 }
const FULL_TURN = Math.PI * 2

/**
 * Falling paper on one canvas: rectangles and circles that tumble, sway and drift down.
 * Positions are fractions of the canvas, from 0 to 1. Call `destroy` when finished.
 */
export function createConfetti(canvas, { onBurst } = {}) {
  const pieces = createParticlePool()
  let rain = { left: 0, rate: 0, owed: 0 }
  let enabled = true

  const loop = createCanvasLoop(canvas, { step, isEmpty: () => pieces.length === 0 && rain.left <= 0 })
  const { context, size } = loop

  function addPiece(x, y, vx, vy) {
    const piece = pieces.add(size.light ? LIMIT.light : LIMIT.full)
    if (!piece) return
    const round = Math.random() < 0.28
    const width = random(6, 11)
    Object.assign(piece, {
      x,
      y,
      vx,
      vy,
      round,
      width,
      height: round ? width : width * random(0.45, 0.9),
      paper: pick(PAPERS),
      angle: random(0, FULL_TURN),
      spin: random(-4, 4),
      tumble: random(0, FULL_TURN),
      tumbleSpeed: random(4, 10),
      sway: random(14, 46),
      swaySpeed: random(1.2, 2.6),
      age: random(0, 4),
    })
  }

  /** Throws paper from one point. `angle` is the direction in turns: 0.75 is straight up. */
  function burst(x, y, { amount = 80, angle = 0.75, spread = 0.18, power = 1 } = {}) {
    if (!enabled) return
    const reach = Math.max(size.height, 480) * 1.75 * power
    for (let left = Math.round(amount * size.quality * (size.light ? 0.55 : 1)); left > 0; left -= 1) {
      const direction = (angle + random(-spread, spread)) * FULL_TURN
      const speed = reach * random(0.35, 1)
      addPiece(x * size.width, y * size.height, Math.cos(direction) * speed, Math.sin(direction) * speed)
    }
    onBurst?.(x)
    loop.start()
  }

  /** The grand burst: one cannon in each bottom corner, aimed inwards. */
  function cannons(power = 1) {
    burst(-0.02, 0.92, { angle: 0.81, spread: 0.07, power })
    burst(1.02, 0.92, { angle: 0.69, spread: 0.07, power })
  }

  /** Paper drifting down from the top for `seconds`, `rate` pieces a second. */
  function fall(seconds, rate = 11) {
    if (!enabled) return
    rain = { left: seconds, rate: size.light ? rate * 0.55 : rate, owed: rain.owed }
    loop.start()
  }

  function step(delta) {
    if (rain.left > 0) {
      rain.left -= delta
      rain.owed += delta * rain.rate
      for (; rain.owed >= 1; rain.owed -= 1) {
        addPiece(random(-0.05, 1.05) * size.width, -16, random(-20, 20), random(40, 90))
      }
    }

    context.clearRect(0, 0, size.width, size.height)
    // Air slows a fast piece quickly, then it settles at a gentle falling speed.
    const slow = Math.exp(-2.4 * delta)
    pieces.update((piece) => {
      piece.age += delta
      piece.vx *= slow
      piece.vy = piece.vy * slow + 300 * delta
      piece.x += (piece.vx + Math.sin(piece.age * piece.swaySpeed) * piece.sway) * delta
      piece.y += piece.vy * delta
      piece.angle += piece.spin * delta
      piece.tumble += piece.tumbleSpeed * delta
      if (piece.y > size.height + 20) return false

      const facing = Math.cos(piece.tumble)
      context.save()
      context.translate(piece.x, piece.y)
      context.rotate(piece.angle)
      context.scale(1, Math.max(Math.abs(facing), 0.08))
      context.fillStyle = piece.paper[facing > 0 ? 0 : 1]
      if (piece.round) {
        context.beginPath()
        context.arc(0, 0, piece.width / 2, 0, FULL_TURN)
        context.fill()
      } else {
        context.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height)
      }
      context.restore()
      return true
    })
  }

  function clear() {
    pieces.clear()
    rain.left = 0
    loop.stop()
  }

  return {
    burst,
    cannons,
    fall,
    clear,
    setEnabled(next) {
      enabled = next
      if (!next) clear()
    },
    destroy() {
      clear()
      loop.destroy()
    },
  }
}
