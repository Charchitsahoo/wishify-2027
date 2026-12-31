const STARS = [
  { d: 'M10 5C10.9 10.1 12.9 12.1 18 13C12.9 13.9 10.9 15.9 10 21C9.1 15.9 7.1 13.9 2 13C7.1 12.1 9.1 10.1 10 5Z', delay: '' },
  { d: 'M18.5 2C18.9 4.4 19.8 5.3 22 5.75C19.8 6.2 18.9 7.1 18.5 9.5C18.1 7.1 17.2 6.2 15 5.75C17.2 5.3 18.1 4.4 18.5 2Z', delay: 'delay-75' },
  { d: 'M19 16C19.3 17.7 19.9 18.3 21.5 18.6C19.9 18.9 19.3 19.5 19 21.2C18.7 19.5 18.1 18.9 16.5 18.6C18.1 18.3 18.7 17.7 19 16Z', delay: 'delay-150' },
]

/** The ✨ emoji, drawn in the site's own style so it looks the same on every device. */
export function SparkleIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {STARS.map(({ d, delay }) => (
        <path
          key={d}
          d={d}
          className={`origin-center transition-transform duration-500 ease-cinematic [transform-box:fill-box] motion-safe:group-hover:scale-130 motion-safe:group-hover:rotate-90 ${delay}`}
        />
      ))}
    </svg>
  )
}
