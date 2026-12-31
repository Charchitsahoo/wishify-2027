import { cn } from '../../lib/cn'

const BASE =
  'group inline-flex items-center justify-center gap-2.5 rounded-full font-medium whitespace-nowrap ' +
  'transition duration-300 ease-cinematic active:scale-[0.98] ' +
  'disabled:pointer-events-none disabled:opacity-50'

const VARIANTS = {
  solid:
    'bg-gold-300 text-night-950 shadow-gold hover:bg-gold-200 hover:shadow-gold-strong',
  outline:
    'border border-gold-300/35 text-ivory hover:border-gold-300/80 hover:bg-gold-300/10',
}

const SIZES = {
  md: 'h-11 px-5 text-base',
  lg: 'h-13 px-7 text-lg',
}

/** Renders a link when given `href`, otherwise a button. `icon` is a Lucide component. */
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
      {children}
      {Icon && <Icon aria-hidden="true" className="size-[1.1em] shrink-0" strokeWidth={1.75} />}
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
