/*
 * Shared motion values, so Framer Motion and GSAP move at the same pace.
 * Framer Motion handles component state and scroll reveals.
 * GSAP handles sequenced, multi-part timelines such as the dial.
 */

/** Matches --ease-cinematic in src/styles/tokens.css. */
export const EASE_CINEMATIC = [0.22, 1, 0.36, 1]

/** Seconds. */
export const DURATION = {
  quick: 0.25,
  base: 0.6,
  slow: 1.1,
}

export const STAGGER = 0.12

/** Parent variant: reveals its children one after another. */
export const staggerChildren = {
  hidden: {},
  visible: { transition: { staggerChildren: STAGGER } },
}

/** Child variant: rises into place while fading in. */
export const riseIn = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.slow, ease: EASE_CINEMATIC },
  },
}

/** Child variant for text inside a clipped box: slides up into view like a title card. */
export const riseThrough = {
  hidden: { y: '110%' },
  visible: { y: 0, transition: { duration: 1.3, ease: EASE_CINEMATIC } },
}

export const MOTION_OK = '(prefers-reduced-motion: no-preference)'

/** A mouse or trackpad, with motion allowed. Used for pointer parallax. */
export const POINTER_MOTION_OK = `${MOTION_OK} and (hover: hover) and (pointer: fine)`
