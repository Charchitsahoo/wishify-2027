import { cn } from '../../lib/cn'

/* Soft out-of-focus lights, kept to the edges so the text in the middle stays clear. */
const BOKEH = [
  { place: 'top-[8%] left-[4%] size-[7vmax]', colour: '232 200 120', delay: '0s' },
  { place: 'top-[58%] left-[9%] size-[4vmax]', colour: '164 134 250', delay: '-3s' },
  { place: 'bottom-[4%] left-[26%] size-[5vmax]', colour: '232 200 120', delay: '-6s' },
  { place: 'top-[16%] right-[7%] size-[4.5vmax]', colour: '250 240 212', delay: '-2s' },
  { place: 'top-[62%] right-[3%] size-[8vmax]', colour: '232 200 120', delay: '-5s' },
]

const STREAKS = [
  { place: 'top-[18%] -rotate-18', delay: '0s' },
  { place: 'top-[64%] -rotate-12', delay: '-8s' },
]

/** A soft disc, slightly brighter towards its rim, as lights are when a lens is out of focus. */
const disc = (colour) =>
  `radial-gradient(closest-side, rgb(${colour} / 0.05), rgb(${colour} / 0.07) 70%, transparent)`

/**
 * Quiet depth behind the celebration: bokeh, slow streaks of light and a golden horizon.
 * A handful of gradients moved with transforms, so it costs next to nothing.
 */
export function Atmosphere() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-x-[-20%] bottom-[-45vmin] h-[90vmin] bg-[radial-gradient(closest-side,rgb(232_200_120/0.16),transparent)] motion-safe:animate-breathe" />
      {BOKEH.map(({ place, colour, delay }, index) => (
        <div
          key={place}
          className={cn('absolute', place, index % 2 ? 'motion-safe:animate-drift-b' : 'motion-safe:animate-drift-a')}
        >
          <div
            className="size-full rounded-full motion-safe:animate-breathe"
            style={{ backgroundImage: disc(colour), animationDelay: delay }}
          />
        </div>
      ))}
      {STREAKS.map(({ place, delay }) => (
        <div key={place} className={cn('absolute left-[-10%] h-[9vmin] w-[120%] motion-reduce:hidden', place)}>
          <div
            className="size-full animate-streak bg-[radial-gradient(closest-side,rgb(250_240_212/0.1),transparent)]"
            style={{ animationDelay: delay }}
          />
        </div>
      ))}
    </div>
  )
}
