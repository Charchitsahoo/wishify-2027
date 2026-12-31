import { Snowflake } from 'lucide-react'
import { cn } from '../../lib/cn'

export function SnowToggle({ enabled, onToggle }) {
  return (
    <button
      type="button"
      aria-label="Falling snow"
      aria-pressed={enabled}
      title={enabled ? 'Turn snow off' : 'Turn snow on'}
      onClick={onToggle}
      className={cn(
        'relative grid size-11 place-items-center rounded-full transition-colors duration-300 hover:bg-gold-300/10',
        enabled ? 'text-gold-200' : 'text-mist',
      )}
    >
      <Snowflake aria-hidden="true" className="size-5" strokeWidth={1.75} />
      {!enabled && (
        <span aria-hidden="true" className="absolute h-0.5 w-6 -rotate-45 rounded-full bg-current" />
      )}
    </button>
  )
}
