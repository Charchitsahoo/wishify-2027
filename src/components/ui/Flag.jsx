import { cn } from '../../lib/cn'

/**
 * Country flag at a fixed 3:2 shape. Set the width with `className`. These are image
 * files because Windows does not draw flag emoji. Always show the country name with it.
 */
export function Flag({ country, eager = false, className }) {
  return (
    <span
      className={cn(
        'relative block aspect-3/2 shrink-0 overflow-hidden rounded-[3px] bg-night-700',
        'after:absolute after:inset-0 after:rounded-[inherit] after:inset-ring after:inset-ring-night-950/25',
        className,
      )}
    >
      <img
        src={country.flag}
        alt=""
        width="60"
        height="40"
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable="false"
        className="size-full object-cover"
      />
    </span>
  )
}
