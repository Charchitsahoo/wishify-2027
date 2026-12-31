import { gsap } from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import { createConfetti } from '../../lib/confetti'
import { createFireworks } from '../../lib/fireworks'

/** Lights that can glow at once. More shells than this simply reuse the oldest. */
const LIGHTS = [0, 1, 2]

/**
 * Fireworks with light spreading through the sky as shells open, and confetti in front of
 * them. Fills its positioned parent. `skyRef` receives { fireworks, confetti }, the controls
 * from src/lib, and `sound` is told about every launch and burst.
 */
export function CelebrationSky({ skyRef, sound }) {
  const lightsRef = useRef(null)
  const fireworksRef = useRef(null)
  const confettiRef = useRef(null)

  useLayoutEffect(() => {
    const lights = [...lightsRef.current.children]
    let next = 0

    function flash(x, y, scale) {
      const light = lights[next]
      next = (next + 1) % lights.length
      gsap.killTweensOf(light)
      gsap.set(light, { x: x * window.innerWidth, y: y * window.innerHeight, scale: 0.4 + scale * 0.6 })
      gsap.fromTo(
        light,
        { opacity: Math.min(0.2 + scale * 0.5, 0.85) },
        { opacity: 0, duration: 1.3, ease: 'power2.out' },
      )
    }

    const fireworks = createFireworks(fireworksRef.current, {
      onLaunch: (x, flight) => sound.launch(x, flight),
      onBurst(x, y, scale, kind) {
        flash(x, y, scale)
        sound.explosion(x, scale, kind)
      },
    })
    const confetti = createConfetti(confettiRef.current, { onBurst: (x) => sound.confetti(x) })
    skyRef.current = { fireworks, confetti }

    return () => {
      fireworks.destroy()
      confetti.destroy()
      gsap.killTweensOf(lights)
      skyRef.current = null
    }
  }, [skyRef, sound])

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div ref={lightsRef}>
        {LIGHTS.map((light) => (
          <div
            key={light}
            className="absolute top-0 left-0 size-[95vmax] -translate-1/2 bg-[radial-gradient(closest-side,rgb(232_200_120/0.3),rgb(106_85_186/0.2)_45%,transparent)] opacity-0 will-change-[transform,opacity]"
          />
        ))}
      </div>
      <canvas ref={fireworksRef} className="absolute inset-0 size-full" />
      <canvas ref={confettiRef} className="absolute inset-0 size-full" />
    </div>
  )
}
