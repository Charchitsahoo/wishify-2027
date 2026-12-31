import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect } from 'react'
import { MOTION_OK, POINTER_MOTION_OK } from '../../lib/motion'

gsap.registerPlugin(ScrollTrigger)

/**
 * Adds depth to the hero. Inside the given section:
 * - [data-hero="copy"] lifts away and fades as the page scrolls.
 * - [data-hero="stage"] follows more slowly, so it feels further back.
 * - [data-depth="12"] leans up to 12px away from the mouse pointer.
 */
export function useHeroParallax(sectionRef) {
  useLayoutEffect(() => {
    const section = sectionRef.current
    const media = gsap.matchMedia(section)

    media.add(MOTION_OK, () => {
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: true },
        })
        .to('[data-hero="copy"]', { y: -70, duration: 1 }, 0)
        // Opacity only, never visibility, so the button stays reachable by keyboard.
        .to('[data-hero="copy"]', { opacity: 0, duration: 0.55 }, 0.1)
        .to('[data-hero="cue"]', { opacity: 0, duration: 0.2 }, 0)
        .to('[data-hero="stage"]', { y: 110, duration: 1 }, 0)
    })

    media.add(POINTER_MOTION_OK, () => {
      const layers = gsap.utils.toArray('[data-depth]').map((element) => ({
        depth: Number(element.dataset.depth),
        moveX: gsap.quickTo(element, 'x', { duration: 1.4, ease: 'power3.out' }),
        moveY: gsap.quickTo(element, 'y', { duration: 1.4, ease: 'power3.out' }),
      }))

      function handlePointer(event) {
        const x = (event.clientX / window.innerWidth) * 2 - 1
        const y = (event.clientY / window.innerHeight) * 2 - 1
        for (const { depth, moveX, moveY } of layers) {
          moveX(-x * depth)
          moveY(-y * depth)
        }
      }

      window.addEventListener('pointermove', handlePointer, { passive: true })
      return () => window.removeEventListener('pointermove', handlePointer)
    })

    return () => media.revert()
  }, [sectionRef])
}
