import { site } from '../../content/site'
import { cn } from '../../lib/cn'
import { SparkleIcon } from '../ui/SparkleIcon'

/** Logo and name. `showTagline` adds the small "Made with love" line underneath. */
export function Wordmark({ showTagline = false, className }) {
  return (
    <a
      href={`#${site.topId}`}
      className={cn(
        'min-h-11 group inline-flex items-center gap-3 rounded-lg text-ivory transition-colors duration-300 hover:text-gold-200',
        className,
      )}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-8 shrink-0 text-gold-300">
        <circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" />
        <path
          d="M12 12V7M12 12L11 4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col">
        <span className="font-display text-lg leading-tight tracking-[0.06em] whitespace-nowrap uppercase">
          {site.name}
        </span>
        {showTagline && (
          <span className="flex items-center gap-1.5 text-sm leading-tight text-mist">
            {site.tagline}
            <SparkleIcon className="size-3.5 text-gold-300" />
          </span>
        )}
      </span>
    </a>
  )
}
