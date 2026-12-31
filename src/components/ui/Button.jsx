import { cn } from '../../lib/cn'

const BASE =
  'group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full font-medium ' +
  'whitespace-nowrap transition duration-300 ease-cinematic active:scale-[0.97] active:duration-100 ' +
  'disabled:pointer-events-none disabled:opacity-50'

/* A band of light that crosses the button on hover. It resets instantly when the pointer leaves. */
const SHEEN =
  'before:absolute before:inset-y-0 before:-left-1/2 before:w-1/3 before:-skew-x-20 ' +
  'before:bg-linear-to-r before:from-transparent before:via-ivory/80 before:to-transparent ' +
  'motion-safe:hover:before:translate-x-[550%] motion-safe:hover:before:transition-transform ' +
  'before:duration-900 before:ease-cinematic'

const VARIANTS = {
  solid:
    `bg-gold-300 text-night-950 shadow-gold hover:bg-gold-200 hover:shadow-gold-strong motion-safe:hover:-translate-y-0.5 ${SHEEN}`,
  /* Looks and announces as unavailable, but can still be pressed to explain what is missing. */
  locked: 'cursor-not-allowed border border-gold-300/25 bg-night-800/80 text-mist',
  outline:
    'border border-gold-300/35 text-ivory hover:border-gold-300/80 hover:bg-gold-300/10',
}

const SIZES = {
  md: 'h-11 px-5 text-base',
  lg: 'h-13 px-7 text-lg',
  xl: 'h-15 px-8 text-lg sm:px-10',
}

/** Renders a link when given `href`, otherwise a button. `icon` is any icon component. */
export function Button({
  href,
  variant = 'solid',
  size = 'lg',
  icon: Icon,
  className,
  children,
  ...props
}) {
  const classes = cn(BASE, VARIANTS[variant], SIZES[size], className)
  const content = (
    <>
      <span className="relative">{children}</span>
      {Icon && (
        <Icon aria-hidden="true" className="relative size-[1.2em] shrink-0" strokeWidth={1.75} />
      )}
    </>
  )

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {content}
      </a>
    )
  }

  return (
    <button type="button" className={classes} {...props}>
      {content}
    </button>
  )
}
