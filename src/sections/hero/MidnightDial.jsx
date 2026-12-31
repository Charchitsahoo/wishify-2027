import { gsap } from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import { MOTION_OK } from '../../lib/motion'

/* The dial is drawn on a 1000 x 1000 grid with its centre at 500, 500. */
const CENTRE = 500
const ORIGIN = `${CENTRE} ${CENTRE}`
const TICKS = Array.from({ length: 60 }, (_, minute) => minute)

/* Resting position: 11:59. */
const MINUTE_ANGLE = -6
const HOUR_ANGLE = -0.5

/** Steps between a tick and the twelve, going whichever way is shorter. */
const stepsFromTwelve = (minute) => Math.min(minute, TICKS.length - minute)

/**
 * Clock face with 2027 in place of the twelve. On load the hands sweep through
 * the last hour and stop at 11:59. The markup is the finished state, so with
 * reduced motion the dial simply appears complete.
 */
export function MidnightDial({ label, className }) {
  const dialRef = useRef(null)

  useLayoutEffect(() => {
    const media = gsap.matchMedia(dialRef)

    media.add(MOTION_OK, () => {
      gsap
        .timeline({ delay: 0.2 })
        .from('[data-dial="rim"]', { strokeDashoffset: 1, duration: 2.4, ease: 'power2.inOut' }, 0)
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
        .from('[data-dial="year"]', { autoAlpha: 0, y: 36, duration: 1.8, ease: 'power3.out' }, 0.4)
        .from('[data-dial="hands"]', { autoAlpha: 0, duration: 0.6 }, 0.5)
        // One full hour: the minute hand turns once while the hour hand moves 30 degrees.
        .from(
          '[data-dial="minute"]',
          { rotation: -360, svgOrigin: ORIGIN, duration: 3.2, ease: 'power3.inOut' },
          0.5,
        )
        .from(
          '[data-dial="hour"]',
          { rotation: -30, svgOrigin: ORIGIN, duration: 3.2, ease: 'power3.inOut' },
          0.5,
        )
    })

    return () => media.revert()
  }, [])

  return (
    <svg ref={dialRef} viewBox="0 0 1000 1000" role="img" aria-label={label} className={className}>
      <defs>
        <linearGradient id="dial-year" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.15" stopColor="var(--color-gold-100)" />
          <stop offset="0.55" stopColor="var(--color-gold-300)" />
          <stop offset="1" stopColor="var(--color-gold-500)" />
        </linearGradient>
      </defs>

      {/* Two halves, so the rim draws outwards from the twelve in both directions. */}
      <g fill="none" stroke="var(--color-gold-300)" strokeWidth="1.25">
        {['0 0 1', '0 0 0'].map((sweep) => (
          <path
            key={sweep}
            data-dial="rim"
            d={`M500 4 A496 496 ${sweep} 500 996`}
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset="0"
          />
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
              y1="14"
              y2={isHour ? 36 : 24}
              strokeWidth={isHour ? 2 : 1}
              strokeOpacity={isHour ? 0.95 : 0.5}
              transform={`rotate(${minute * 6} ${ORIGIN})`}
            />
          )
        })}
      </g>

      <g data-dial="year">
        <text
          x={CENTRE}
          y="150"
          textAnchor="middle"
          fill="url(#dial-year)"
          fontSize="126"
          letterSpacing="-3"
          className="font-display"
        >
          2027
        </text>
      </g>

      {/* Each hand sits in its own group: GSAP turns the group, the path keeps its angle. */}
      <g data-dial="hands">
        <g data-dial="hour">
          <path
            d="M495.5 500 L499 222 L500 214 L501 222 L504.5 500 Z"
            fill="var(--color-gold-300)"
            transform={`rotate(${HOUR_ANGLE} ${ORIGIN})`}
          />
        </g>
        <g data-dial="minute">
          <path
            d="M497 500 L499.3 178 L500 170 L500.7 178 L503 500 Z"
            fill="var(--color-ivory)"
            transform={`rotate(${MINUTE_ANGLE} ${ORIGIN})`}
          />
        </g>
        <circle cx={CENTRE} cy={CENTRE} r="11" fill="var(--color-gold-300)" />
        <circle cx={CENTRE} cy={CENTRE} r="4" fill="var(--color-night-950)" />
      </g>
    </svg>
  )
}
