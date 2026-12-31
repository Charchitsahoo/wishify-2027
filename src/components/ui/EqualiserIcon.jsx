const BARS = ['h-2.5 [animation-delay:-0.2s]', 'h-4 [animation-delay:-0.45s]', 'h-3 [animation-delay:-0.1s]', 'h-4 [animation-delay:-0.3s]']

/** Four bars that dance while music is playing and rest when it is not. */
export function EqualiserIcon({ playing }) {
  return (
    <span aria-hidden="true" className="flex h-4 items-end gap-[3px]">
      {BARS.map((bar) => (
        <span
          key={bar}
          className={`w-[3px] origin-bottom rounded-full bg-current transition-transform duration-300 ${bar} ${playing ? 'motion-safe:animate-bar' : 'scale-y-30'}`}
        />
      ))}
    </span>
  )
}
