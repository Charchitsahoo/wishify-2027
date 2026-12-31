import { gsap } from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import { cn } from '../../lib/cn'
import { MOTION_OK } from '../../lib/motion'

/* The dial is drawn on a 1000 x 1000 grid with its centre at 500, 500. */
const CENTRE = 500
const ORIGIN = `${CENTRE} ${CENTRE}`
const TICKS = Array.from({ length: 60 }, (_, minute) => minute)

/* Resting position: 11:59. */
const MINUTE_ANGLE = -6
const HOUR_ANGLE = -0.5

/* Each digit is placed on its own centre line, so they can move one by one. */
const YEAR = [
  { digit: '2', x: 379 },
  { digit: '0', x: 462 },
  { digit: '2', x: 545 },
  { digit: '7', x: 624 },
]
const YEAR_BASELINE = 194
const YEAR_SIZE = 158

/* Stacked strokes, wide and faint to thin and bright, read as a soft glow without a blur filter. */
const RIM_STROKES = [
  { width: 14, opacity: 0.035 },
  { width: 8, opacity: 0.06 },
  { width: 4, opacity: 0.12 },
  { width: 1.4, opacity: 1 },
]

/* The band of light that crosses the numerals starts and ends outside them. */
const SHINE_START = 'translate(40 0)'
const SHINE_END = 'translate(860 0)'
const SHINE_PAUSE = 6

/** Steps between a tick and the twelve, going whichever way is shorter. */
const stepsFromTwelve = (minute) => Math.min(minute, TICKS.length - minute)

function buildEntrance() {
  return (
    gsap
      .timeline({ paused: true, delay: 0.35 })
      .from('[data-dial="rim"]', { strokeDashoffset: 1, duration: 2.4, ease: 'power2.inOut' }, 0)
      .from('[data-dial="disc"]', { opacity: 0, duration: 2, ease: 'power1.out' }, 0)
      .from(
        '[data-dial="tick"]',
        {
          autoAlpha: 0,
          duration: 0.8,
          ease: 'power1.out',
          stagger: (index) => stepsFromTwelve(index) * 0.06,
        },
        0.3,
      )
      .from(
        '[data-dial="digit"]',
        { autoAlpha: 0, y: 70, duration: 1.7, ease: 'power4.out', stagger: 0.13 },
        0.35,
      )
      .from('[data-dial="hands"]', { autoAlpha: 0, duration: 0.6 }, 0.6)
      // One full hour: the minute hand turns once while the hour hand moves 30 degrees.
      .from(
        '[data-dial="minute"]',
        { rotation: -360, svgOrigin: ORIGIN, duration: 2.7, ease: 'power3.inOut' },
        0.6,
      )
      .from(
        '[data-dial="hour"]',
        { rotation: -30, svgOrigin: ORIGIN, duration: 2.7, ease: 'power3.inOut' },
        0.6,
      )
      // The horizon lights up as the hands arrive.
      .from('[data-dial="light"]', { opacity: 0, scale: 0.55, duration: 2.4, ease: 'power2.out' }, 1.5)
  )
}

function buildShine() {
  return gsap.fromTo(
    '#dial-shine',
    { attr: { gradientTransform: SHINE_START } },
    {
      attr: { gradientTransform: SHINE_END },
      duration: 2.2,
      delay: 3.4,
      ease: 'power1.inOut',
      repeat: -1,
      repeatDelay: SHINE_PAUSE,
      paused: true,
    },
  )
}

/**
 * Clock face rising like a horizon, with 2027 in place of the twelve. The hands
 * sweep through the last hour and stop at 11:59. The markup is the finished
 * state, so with reduced motion the dial simply appears complete.
 *
 * `ready` starts the entrance. Until then the dial waits, hidden.
 */
export function MidnightDial({ label, ready, className }) {
  const dialRef = useRef(null)

  useLayoutEffect(() => {
    const dial = dialRef.current
    const media = gsap.matchMedia(dial)

    media.add(MOTION_OK, () => {
      const entrance = buildEntrance()
      const shine = buildShine()
      if (ready) entrance.play()

      // The shine repaints the numerals, so it only runs while they are on screen.
      const observer = new IntersectionObserver(([entry]) => {
        shine.paused(!ready || !entry.isIntersecting)
      })
      observer.observe(dial)
      return () => observer.disconnect()
    })

    return () => media.revert()
  }, [ready])

  return (
    <div ref={dialRef} className={cn('aspect-square', className)}>
      {/* Behind the disc, so only the glow above the horizon shows. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-0 motion-safe:animate-breathe">
        <div
          data-dial="light"
          className="absolute top-0 left-1/2 h-[46cqw] w-[92cqw] -translate-1/2 bg-[radial-gradient(closest-side,rgb(232_200_120/0.3),rgb(106_85_186/0.2)_48%,transparent)]"
        />
      </div>

      <svg viewBox="0 0 1000 1000" role="img" aria-label={label} className="relative block size-full">
        <defs>
          <linearGradient id="dial-disc" x1="0" y1="0" x2="0" y2="0.6">
            <stop offset="0" stopColor="var(--color-night-900)" stopOpacity="0.96" />
            <stop offset="0.45" stopColor="var(--color-night-950)" stopOpacity="0.9" />
            <stop offset="1" stopColor="var(--color-night-950)" stopOpacity="0.5" />
          </linearGradient>
          <radialGradient id="dial-glow" gradientUnits="userSpaceOnUse" cx="500" cy="190" r="330">
            <stop offset="0" stopColor="var(--color-violet-500)" stopOpacity="0.34" />
            <stop offset="1" stopColor="var(--color-violet-500)" stopOpacity="0" />
          </radialGradient>
          {/* Brightest at the twelve, fading along the horizon. */}
          <linearGradient id="dial-rim" gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="940" y2="0">
            <stop offset="0" stopColor="var(--color-gold-400)" stopOpacity="0.15" />
            <stop offset="0.5" stopColor="var(--color-gold-100)" />
            <stop offset="1" stopColor="var(--color-gold-400)" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="dial-year" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.18" stopColor="var(--color-gold-100)" />
            <stop offset="0.52" stopColor="var(--color-gold-300)" />
            <stop offset="0.95" stopColor="var(--color-gold-500)" />
          </linearGradient>
          <linearGradient
            id="dial-shine"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="110"
            y2="30"
            gradientTransform={SHINE_START}
          >
            <stop offset="0" stopColor="var(--color-ivory)" stopOpacity="0" />
            <stop offset="0.5" stopColor="var(--color-ivory)" stopOpacity="0.9" />
            <stop offset="1" stopColor="var(--color-ivory)" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g data-dial="disc">
          <circle cx={CENTRE} cy={CENTRE} r="496" fill="url(#dial-disc)" />
          <circle cx={CENTRE} cy={CENTRE} r="496" fill="url(#dial-glow)" />
        </g>

        {/* Two halves, so the rim draws outwards from the twelve in both directions. */}
        <g fill="none" stroke="url(#dial-rim)">
          {['0 0 1', '0 0 0'].map((sweep) => (
            <g key={sweep}>
              {RIM_STROKES.map(({ width, opacity }) => (
                <path
                  key={width}
                  data-dial="rim"
                  d={`M500 4 A496 496 ${sweep} 500 996`}
                  pathLength="1"
                  strokeDasharray="1"
                  strokeDashoffset="0"
                  strokeWidth={width}
                  strokeOpacity={opacity}
                />
              ))}
            </g>
          ))}
        </g>

        <g stroke="var(--color-gold-300)" strokeLinecap="round">
          {TICKS.map((minute) => {
            const isHour = minute % 5 === 0
            return (
              <line
                key={minute}
                data-dial="tick"
                x1={CENTRE}
                x2={CENTRE}
                y1="15"
                y2={isHour ? 34 : 24}
                strokeWidth={isHour ? 2 : 1}
                strokeOpacity={isHour ? 0.95 : 0.45}
                transform={`rotate(${minute * 6} ${ORIGIN})`}
              />
            )
          })}
        </g>

        <g
          textAnchor="middle"
          fontSize={YEAR_SIZE}
          className="font-display"
          style={{ fontVariationSettings: "'opsz' 44" }}
        >
          {YEAR.map(({ digit, x }) => (
            <g key={x} data-dial="digit">
              <text x={x} y={YEAR_BASELINE} fill="url(#dial-year)">
                {digit}
              </text>
              <text x={x} y={YEAR_BASELINE} fill="url(#dial-shine)">
                {digit}
              </text>
            </g>
          ))}
        </g>

        {/* Each hand sits in its own group: GSAP turns the group, the path keeps its angle. */}
        <g data-dial="hands">
          <g data-dial="hour">
            <path
              d="M495.5 500 L499 256 L500 248 L501 256 L504.5 500 Z"
              fill="var(--color-gold-300)"
              transform={`rotate(${HOUR_ANGLE} ${ORIGIN})`}
            />
          </g>
          <g data-dial="minute">
            <path
              d="M497 500 L499.3 216 L500 208 L500.7 216 L503 500 Z"
              fill="var(--color-ivory)"
              transform={`rotate(${MINUTE_ANGLE} ${ORIGIN})`}
            />
          </g>
          <circle cx={CENTRE} cy={CENTRE} r="11" fill="var(--color-gold-300)" />
          <circle cx={CENTRE} cy={CENTRE} r="4" fill="var(--color-night-950)" />
        </g>
      </svg>
    </div>
  )
}
