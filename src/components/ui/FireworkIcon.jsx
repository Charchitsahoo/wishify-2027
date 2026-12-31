const RAYS = Array.from({ length: 12 }, (_, index) => index * 30)

/** The 🎆 emoji, drawn in the site's own style so it looks the same on every device. */
export function FireworkIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true" className={className}>
      <g
        strokeLinecap="round"
        strokeWidth="1.3"
        className="origin-center transition-transform duration-700 ease-cinematic motion-safe:group-hover:scale-115 motion-safe:group-hover:rotate-30"
      >
        {RAYS.map((angle, index) => (
          <g key={angle} transform={`rotate(${angle} 12 12)`}>
            <path d={index % 2 ? 'M12 8.6V6.4' : 'M12 8V4.4'} />
            <circle cx="12" cy={index % 2 ? 4.2 : 1.8} r="0.75" fill="currentColor" stroke="none" />
          </g>
        ))}
      </g>
    </svg>
  )
}
