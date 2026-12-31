import { site } from '../../content/site'
import { cn } from '../../lib/cn'

export function Wordmark({ className }) {
  return (
    <a
      href={`#${site.topId}`}
      className={cn(
        'inline-flex items-center gap-3 rounded-full font-display text-xl text-ivory transition-colors duration-300 hover:text-gold-200',
        className,
      )}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 text-gold-300">
        <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.25" />
        <path
          d="M12 12V6.75M12 12L10.95 4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>
      {site.name}
    </a>
  )
}
