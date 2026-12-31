import { gsap } from 'gsap'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { MOTION_OK, POINTER_MOTION_OK } from '../../lib/motion'

/* When each scene starts, in seconds. Every cue below is placed relative to these. */
const OPENING = 0.9
const READY = 3.5
const COUNT = 6.2
const BEAT = 1
const NAME = COUNT + BEAT * 3
const GRAND = NAME + 5.2
const SETTLED = GRAND + 4

const cue = (name) => `[data-cue="${name}"]`

/** Launches shells so they open on time: each entry is [seconds, x, y, options]. */
function addShells(timeline, fireworks, start, shells) {
  for (const [at, x, y, options] of shells) {
    const flight = options?.flight ?? 0.8
    timeline.call(() => fireworks.current?.launch(x, y, { ...options, flight }), null, start + at - flight)
  }
}

const GRAND_SHELLS = [
  [0, 0.2, 0.26, { size: 0.9 }],
  [0.24, 0.8, 0.22, { size: 0.9 }],
  [0.48, 0.5, 0.14, { kind: 'ring', size: 0.8 }],
  [0.95, 0.5, 0.4, { size: 1.35 }],
  [1.5, 0.12, 0.2, { kind: 'willow' }],
  [1.8, 0.88, 0.18, { kind: 'willow' }],
  [2.7, 0.3, 0.14, { size: 0.8 }],
  [3.1, 0.74, 0.3, { kind: 'ring', size: 0.7 }],
  [4, 0.16, 0.34, { size: 0.8 }],
  [4.5, 0.86, 0.26, { size: 0.9 }],
  [5.4, 0.5, 0.12, { kind: 'willow', size: 1.1 }],
]

const ENCORE_SHELLS = [
  [0.7, 0.22, 0.28, {}],
  [0.95, 0.78, 0.24, {}],
  [1.5, 0.5, 0.18, { kind: 'ring' }],
  [2.1, 0.12, 0.2, { kind: 'willow' }],
  [2.4, 0.88, 0.2, { kind: 'willow' }],
  [3.1, 0.34, 0.34, { size: 0.8 }],
  [3.4, 0.68, 0.3, { size: 0.8 }],
  [4.3, 0.2, 0.22, { size: 1.1 }],
  [4.45, 0.8, 0.22, { size: 1.1 }],
  [4.6, 0.5, 0.3, { size: 1.4 }],
  [5.3, 0.5, 0.14, { kind: 'willow', size: 1.2 }],
]

/** One timeline for the whole opening, so no two scenes can drift apart or overlap. */
function buildOpening(select, fireworks, onOpen) {
  const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } })

  const wordsIn = (scene, at) =>
    timeline
      .set(cue(scene), { autoAlpha: 1 }, at)
      .fromTo(
        select(`${cue(scene)} [data-word]:not(${cue('name')} *)`),
        { opacity: 0, y: 26, filter: 'blur(12px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.1, stagger: 0.13 },
        at,
      )

  /* Scenes leave towards the viewer, so the whole opening feels like one move forwards. */
  const leave = (scene, at) =>
    timeline.to(
      cue(scene),
      { autoAlpha: 0, scale: 1.14, filter: 'blur(12px)', duration: 0.6, ease: 'power2.in' },
      at,
    )

  const glow = (at, opacity, scale, duration) =>
    timeline.to(cue('light'), { opacity, scale, duration, ease: 'sine.inOut' }, at)

  // Scene 1: the lights go down.
  timeline.fromTo(cue('dim'), { opacity: 0 }, { opacity: 1, duration: 1.6, ease: 'sine.inOut' }, 0)
  glow(0.4, 0.4, 0.9, 1.6)
  wordsIn('opening', OPENING)
  leave('opening', READY - 0.65)
  wordsIn('ready', READY)
  leave('ready', COUNT - 0.65)

  // Scene 2: the countdown.
  timeline
    .set(cue('count'), { autoAlpha: 1 }, COUNT - 0.35)
    .fromTo(cue('ring'), { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: 0.5 }, COUNT - 0.35)
  ;[3, 2, 1].forEach((number, index) => {
    const at = COUNT + index * BEAT
    const isLast = number === 1
    timeline
      .fromTo(
        cue(`count-${number}`),
        { autoAlpha: 0, scale: 0.35, filter: 'blur(16px)' },
        { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: 0.42, ease: 'expo.out' },
        at,
      )
      .to(cue(`count-${number}`), { scale: 1.07, duration: BEAT - 0.54, ease: 'none' }, at + 0.42)
      .to(
        cue(`count-${number}`),
        { autoAlpha: 0, scale: isLast ? 3 : 1.9, filter: 'blur(16px)', duration: 0.3, ease: 'power2.in' },
        at + BEAT - 0.12,
      )
      .fromTo(
        cue('hand'),
        { strokeDashoffset: 0 },
        { strokeDashoffset: 1, duration: BEAT, ease: 'power1.inOut', immediateRender: false },
        at,
      )
      .call(() => {
        const [ring] = select(cue('ring'))
        fireworks.current?.pulse(0.5, 0.5, ring.getBoundingClientRect().width / 2, 0.7 + index * 0.25)
      }, null, at)
    glow(at, 0.75 + index * 0.12, 1.1 + index * 0.1, 0.14)
    glow(at + 0.14, 0.4, 0.95, BEAT - 0.16)
  })

  // Scene 3: midnight strikes, and the visitor's name appears out of the light.
  const letters = select('[data-letter]')
  timeline
    .to(cue('ring'), { autoAlpha: 0, scale: 1.7, duration: 0.5, ease: 'power2.out' }, NAME)
    .fromTo(cue('flash'), { opacity: 0 }, { opacity: 0.9, duration: 0.14, ease: 'power1.out' }, NAME)
    .to(cue('flash'), { opacity: 0, duration: 1.2, ease: 'power2.out' }, NAME + 0.14)
    .call(() => fireworks.current?.burst(0.5, 0.5, { size: 1.5 }), null, NAME)
  glow(NAME + 0.05, 0.9, 1.5, 0.9)
  wordsIn('moment', NAME + 0.55)
  timeline
    .fromTo(
      cue('name-glow'),
      { opacity: 0, scale: 0.5 },
      { opacity: 1, scale: 1, duration: 2, ease: 'power2.out' },
      NAME + 0.9,
    )
    .fromTo(
      letters,
      { opacity: 0, yPercent: 35, scale: 1.5 },
      { opacity: 1, yPercent: 0, scale: 1, duration: 0.9, stagger: { amount: Math.min(letters.length * 0.08, 1.1) } },
      NAME + 1.1,
    )
    .fromTo(
      cue('name'),
      { scale: 0.94, filter: 'blur(9px)' },
      { scale: 1, filter: 'blur(0px)', duration: 1.4, ease: 'power2.out' },
      NAME + 1.1,
    )
    .call(() => fireworks.current?.surround(select(cue('name'))[0], 2.8), null, NAME + 1.2)
    .fromTo(
      cue('name-sheen'),
      { '--sheen': '100%' },
      { '--sheen': '0%', duration: 1.5, ease: 'power1.inOut' },
      NAME + 2.7,
    )
    .to(cue('name'), { scale: 1.05, duration: 2, ease: 'none' }, NAME + 2.5)
  leave('moment', GRAND - 0.62)

  // Scene 4: the sky opens.
  addShells(timeline, fireworks, GRAND, GRAND_SHELLS)
  glow(GRAND - 0.1, 0.8, 1.6, 0.5)
  glow(GRAND + 1.2, 0.35, 1.2, 3)
  timeline
    .to(cue('dim'), { opacity: 0.45, duration: 2, ease: 'sine.inOut' }, GRAND)
    .set(cue('page'), { autoAlpha: 1 }, GRAND - 0.05)
  select('[data-title]').forEach((word, index) => {
    timeline.fromTo(
      word,
      { opacity: 0, scale: 2.1 },
      { opacity: 1, scale: 1, duration: 0.75, ease: 'expo.out' },
      GRAND + index * 0.24,
    )
  })
  timeline
    .fromTo(
      '[data-year]',
      { opacity: 0, scale: 0.3 },
      { opacity: 1, scale: 1, duration: 0.9, ease: 'expo.out' },
      GRAND + 0.95,
    )
    .fromTo(
      '[data-icon]',
      { opacity: 0, scale: 0, rotation: -120 },
      { opacity: 1, scale: 1, rotation: 0, duration: 1.1, stagger: 0.12 },
      GRAND + 1.15,
    )
    .fromTo(
      cue('title-sheen'),
      { '--sheen': '100%' },
      { '--sheen': '0%', duration: 1.6, ease: 'power1.inOut' },
      GRAND + 1.9,
    )
    .fromTo(
      '[data-line]',
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 1.1, stagger: 0.55 },
      GRAND + 2.2,
    )
    .call(onOpen, null, SETTLED)

  return timeline
}

/**
 * Directs the reveal. `stageRef` holds the elements marked with data-cue, `scrollerRef`
 * the scrolling page inside it, and `fireworks` the canvas controls. `onOpen` is called when
 * the opening has finished, or straight away when the visitor prefers reduced motion.
 */
export function useCelebration({ stageRef, scrollerRef, fireworks, open, onOpen }) {
  const openingRef = useRef(null)
  const encoreRef = useRef(null)
  const onOpenRef = useRef(onOpen)

  useEffect(() => {
    onOpenRef.current = onOpen
  }, [onOpen])

  useLayoutEffect(() => {
    const stage = stageRef.current
    const media = gsap.matchMedia(stage)

    media.add(MOTION_OK, () => {
      openingRef.current = buildOpening(gsap.utils.selector(stage), fireworks, () => onOpenRef.current())
    })
    media.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set(cue('page'), { autoAlpha: 1 })
      fireworks.current?.still()
      onOpenRef.current()
    })

    return () => {
      encoreRef.current?.kill()
      media.revert()
    }
  }, [stageRef, fireworks])

  // The greeting sinks back and fades as the letter scrolls up over it. ScrollTrigger is not
  // used here because it never lets go of a scrolling element that is later removed.
  useLayoutEffect(() => {
    if (!open) return undefined
    const media = gsap.matchMedia(stageRef.current)
    media.add(MOTION_OK, (context) => {
      const scroller = scrollerRef.current
      const [greeting] = context.selector(cue('greeting'))
      const [copy] = context.selector(cue('greeting-copy'))

      function sink() {
        const progress = Math.min(scroller.scrollTop / (greeting.offsetHeight * 0.8), 1)
        gsap.set(copy, { y: progress * window.innerHeight * 0.22, opacity: 1 - progress })
      }

      scroller.addEventListener('scroll', sink, { passive: true })
      return () => scroller.removeEventListener('scroll', sink)
    })
    return () => media.revert()
  }, [open, stageRef, scrollerRef])

  // Layers marked data-depth lean away from the mouse pointer, by that many pixels.
  useLayoutEffect(() => {
    const media = gsap.matchMedia(stageRef.current)
    media.add(POINTER_MOTION_OK, () => {
      const layers = gsap.utils.toArray('[data-depth]').map((element) => ({
        depth: Number(element.dataset.depth),
        moveX: gsap.quickTo(element, 'x', { duration: 1.4, ease: 'power3.out' }),
        moveY: gsap.quickTo(element, 'y', { duration: 1.4, ease: 'power3.out' }),
      }))

      function handlePointer(event) {
        for (const { depth, moveX, moveY } of layers) {
          moveX(((event.clientX / window.innerWidth) * -2 + 1) * depth)
          moveY(((event.clientY / window.innerHeight) * -2 + 1) * depth)
        }
      }

      window.addEventListener('pointermove', handlePointer, { passive: true })
      return () => window.removeEventListener('pointermove', handlePointer)
    })
    return () => media.revert()
  }, [stageRef])

  /** Jumps to the grand reveal. Everything before it is already in its finished state there. */
  function skip() {
    const opening = openingRef.current
    if (!opening || opening.time() >= GRAND - 0.8) return
    fireworks.current?.clear()
    opening.play(GRAND - 0.8, true)
  }

  /** Another round of fireworks, starting from the given element. */
  function celebrate(source) {
    if (!window.matchMedia(MOTION_OK).matches) {
      fireworks.current?.still()
      return
    }
    const box = source.getBoundingClientRect()
    fireworks.current?.burst(
      (box.left + box.width / 2) / window.innerWidth,
      (box.top + box.height / 2) / window.innerHeight,
      { size: 0.7 },
    )
    encoreRef.current?.kill()
    encoreRef.current = gsap.timeline()
    addShells(encoreRef.current, fireworks, 0.2, ENCORE_SHELLS)
  }

  return { skip, celebrate }
}
