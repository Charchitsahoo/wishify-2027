import { cn } from '../../lib/cn'

/** Labelled on/off switch, as wide as its container. */
export function Switch({ label, checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="flex min-h-12 w-full items-center justify-between gap-6 rounded-xl px-3 text-left transition-colors duration-300 hover:bg-gold-300/10"
    >
      {label}
      <span
        aria-hidden="true"
        className={cn(
          'flex h-6 w-11 shrink-0 rounded-full border p-0.5 transition-colors duration-300',
          checked ? 'border-gold-300 bg-gold-300' : 'border-mist/60',
        )}
      >
        <span
          className={cn(
            'aspect-square h-full rounded-full transition duration-300 ease-cinematic',
            checked ? 'translate-x-5 bg-night-950' : 'bg-mist',
          )}
        />
      </span>
    </button>
  )
}
