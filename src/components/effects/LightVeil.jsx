import { gsap } from 'gsap'
import { useEffect, useRef } from 'react'
import { MOTION_OK } from '../../lib/motion'

/**
 * A wash of warm light that spreads across the screen from one point.
 * Plays each time `burst` changes to a new { x, y } object, in screen pixels.
 */
export function LightVeil({ burst }) {
  const lightRef = useRef(null)

  useEffect(() => {
    if (!burst || !window.matchMedia(MOTION_OK).matches) return undefined

    const light = lightRef.current
    const timeline = gsap
      .timeline()
      .set(light, { x: burst.x, y: burst.y, scale: 0.05, opacity: 0 })
      .to(light, { opacity: 1, duration: 0.2, ease: 'power1.out' }, 0)
      .to(light, { scale: 1, duration: 1.4, ease: 'power3.out' }, 0)
      .to(light, { opacity: 0, duration: 1, ease: 'power2.inOut' }, 0.4)

    return () => {
      timeline.kill()
      gsap.set(light, { opacity: 0 })
    }
  }, [burst])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      <div
        ref={lightRef}
        className="absolute top-0 left-0 size-[130vmax] -translate-1/2 bg-[radial-gradient(closest-side,rgb(232_200_120/0.42),rgb(232_200_120/0.24)_22%,rgb(232_200_120/0.09)_50%,transparent_85%)] opacity-0 mix-blend-screen"
      />
    </div>
  )
}
