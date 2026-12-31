/** Hairline with a glint of gold travelling down it. Links to the next section. */
export function ScrollCue({ target, label }) {
  return (
    <a
      href={`#${target}`}
      className="group flex items-end gap-3 rounded-lg p-2 text-mist transition-colors duration-300 hover:text-gold-200"
    >
      {label}
      <span aria-hidden="true" className="relative h-14 w-px overflow-hidden bg-gold-300/25">
        <span className="absolute inset-x-0 top-0 h-2/5 bg-linear-to-b from-transparent to-gold-200 motion-safe:animate-cue" />
      </span>
    </a>
  )
}
