import { gsap } from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import { createFireworks } from '../../lib/fireworks'

/** Lights that can glow at once. More shells than this simply reuse the oldest. */
const LIGHTS = [0, 1, 2]

/**
 * Fireworks canvas, with soft light spreading through the sky as shells open.
 * Fills its positioned parent. `controlsRef` receives the controls from src/lib/fireworks.js.
 */
export function Fireworks({ controlsRef }) {
  const canvasRef = useRef(null)
  const lightsRef = useRef(null)

  useLayoutEffect(() => {
    const lights = [...lightsRef.current.children]
    let next = 0

    function flash(x, y, strength) {
      const light = lights[next]
      next = (next + 1) % lights.length
      gsap.killTweensOf(light)
      gsap.set(light, { x, y, scale: 0.5 + strength * 0.5 })
      gsap.fromTo(
        light,
        { opacity: Math.min(0.35 + strength * 0.4, 0.9) },
        { opacity: 0, duration: 1.3, ease: 'power2.out' },
      )
    }

    const controls = createFireworks(canvasRef.current, flash)
    controlsRef.current = controls
    return () => {
      controls.destroy()
      gsap.killTweensOf(lights)
      controlsRef.current = null
    }
  }, [controlsRef])

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div ref={lightsRef}>
        {LIGHTS.map((light) => (
          <div
            key={light}
            className="absolute top-0 left-0 size-[95vmax] -translate-1/2 will-change-[transform,opacity] bg-[radial-gradient(closest-side,rgb(232_200_120/0.34),rgb(106_85_186/0.2)_45%,transparent)] opacity-0"
          />
        ))}
      </div>
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
    </div>
  )
}
