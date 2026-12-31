import { gsap } from 'gsap'
import { useEffect, useRef, useState } from 'react'
import { MOTION_OK } from '../../lib/motion'

/** Seconds from pressing the button until the next scene takes over. */
const HANDOFF = 1.7
/** The page is hidden by then, so the envelope can quietly turn back over. */
const RESET_DELAY = 1.2

const centreOf = (element) => {
  const { left, top, width, height } = element.getBoundingClientRect()
  return { x: left + width / 2, y: top + height / 2 }
}

/**
 * Turns the envelope over to its sealed side, then calls `onSealed(guest, point)`.
 * `point` is the middle of the seal on screen, or null when motion is reduced.
 */
export function useSealing(sceneRef, onSealed) {
  const [sealing, setSealing] = useState(false)
  const timelineRef = useRef(null)

  useEffect(() => () => timelineRef.current?.revert(), [])

  function seal(guest) {
    if (sealing) return
    if (!window.matchMedia(MOTION_OK).matches) {
      onSealed(guest, null)
      return
    }

    setSealing(true)
    const scene = gsap.utils.selector(sceneRef)
    const [envelope] = scene('[data-seal="lift"]')
    const { top, bottom } = envelope.getBoundingClientRect()
    if (top < 80 || bottom > window.innerHeight) {
      envelope.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }

    timelineRef.current = gsap
      .timeline()
      .to(scene('[data-seal="form"]'), { opacity: 0.2, duration: 0.6, ease: 'power1.out' }, 0)
      .to(scene('[data-seal="lift"]'), { scale: 1.06, duration: 1.4, ease: 'power2.inOut' }, 0.1)
      .to(scene('[data-seal="flip"]'), { rotationY: 180, duration: 1.2, ease: 'power3.inOut' }, 0.1)
      .to(scene('[data-seal="glow"]'), { opacity: 1, scale: 1.3, duration: 1.1, ease: 'power2.out' }, 0.7)
      .call(() => onSealed(guest, centreOf(envelope)), null, HANDOFF)
      .call(
        () => {
          timelineRef.current.revert()
          timelineRef.current = null
          setSealing(false)
        },
        null,
        HANDOFF + RESET_DELAY,
      )
  }

  return { sealing, seal }
}
