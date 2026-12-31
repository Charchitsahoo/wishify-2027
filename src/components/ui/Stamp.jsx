import { cn } from '../../lib/cn'
import { Flag } from './Flag'

/**
 * Postage stamp carrying a country's flag. Everything is measured in --perf, the
 * gap between two perforations, so set that with `className` to change the size.
 */
export function Stamp({ country, caption, className }) {
  return (
    <span
      className={cn(
        'perforated flex h-[calc(var(--perf)*10)] w-[calc(var(--perf)*12)] flex-col items-center justify-between bg-gold-100 px-(--perf) pt-(--perf) pb-[calc(var(--perf)*0.7)]',
        className,
      )}
    >
      <Flag country={country} eager className="w-full rounded-none" />
      <span className="flex w-full justify-between font-display text-[length:calc(var(--perf)*1.25)] leading-none text-night-950">
        <span>{country.code}</span>
        <span>{caption}</span>
      </span>
    </span>
  )
}
