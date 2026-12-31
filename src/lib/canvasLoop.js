import { gsap } from 'gsap'

const SMALL_SCREEN = 768
const MAX_PIXEL_RATIO = 1.5
/** Longer than this per frame, in milliseconds, counts as a slow frame. */
const SLOW_FRAME = 26
/** Seconds to keep drawing after the last particle, so trails can fade out. */
const REST = 0.8

/** True for small screens and for devices that report few cores or little memory. */
function isLightDevice() {
  const { hardwareConcurrency = 8, deviceMemory = 8 } = navigator
  return window.innerWidth < SMALL_SCREEN || hardwareConcurrency <= 4 || deviceMemory <= 4
}

/**
 * Sizes a canvas to its element and draws on GSAP's clock, which uses requestAnimationFrame
 * and so stops by itself while the tab is hidden. Drawing also stops once `isEmpty` is true.
 *
 * `step(delta, size)` draws one frame. `size` is { width, height, light, quality }: `light` is
 * true for weaker devices, and `quality` drops from 1 towards 0.4 if frames start running late.
 */
export function createCanvasLoop(canvas, { step, isEmpty }) {
  const context = canvas.getContext('2d')
  const size = { width: 0, height: 0, light: false, quality: 1 }
  let running = false
  let idle = 0
  let slowFrames = 0

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
    size.width = canvas.clientWidth
    size.height = canvas.clientHeight
    size.light = isLightDevice()
    canvas.width = Math.round(size.width * ratio)
    canvas.height = Math.round(size.height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
  }

  function tick(time, deltaTime) {
    slowFrames = deltaTime > SLOW_FRAME ? slowFrames + 1 : Math.max(slowFrames - 1, 0)
    if (slowFrames > 20) {
      size.quality = Math.max(size.quality * 0.75, 0.4)
      slowFrames = 0
    }

    const delta = Math.min(deltaTime / 1000, 0.05)
    step(delta, size)
    idle = isEmpty() ? idle + delta : 0
    if (idle > REST) stop()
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
    context.clearRect(0, 0, size.width, size.height)
  }

  resize()
  window.addEventListener('resize', resize)

  return {
    context,
    size,
    start,
    stop,
    /** Halts without clearing, which leaves the last frame on screen. */
    freeze() {
      running = false
      gsap.ticker.remove(tick)
    },
    destroy() {
      stop()
      window.removeEventListener('resize', resize)
    },
  }
}

/**
 * A list of particles that reuses finished ones, so nothing is created or thrown away
 * while an effect runs. `add` returns a particle to fill in, or null when full.
 */
export function createParticlePool() {
  const items = []
  let length = 0

  return {
    get length() {
      return length
    },
    add(limit) {
      if (length >= limit) return null
      items[length] ??= {}
      length += 1
      return items[length - 1]
    },
    /** Calls `update` for each particle and retires those for which it returns false. */
    update(update) {
      for (let index = 0; index < length; ) {
        if (update(items[index]) === false) {
          length -= 1
          ;[items[index], items[length]] = [items[length], items[index]]
        } else {
          index += 1
        }
      }
    },
    clear() {
      length = 0
    },
  }
}
