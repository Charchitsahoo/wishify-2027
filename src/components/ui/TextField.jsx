import { AnimatePresence, motion } from 'framer-motion'
import { CircleAlert } from 'lucide-react'
import { cn } from '../../lib/cn'
import { DURATION } from '../../lib/motion'

/** Labelled text input. `error` marks the field invalid, `hint` is a neutral note. */
export function TextField({ id, label, error, hint, className, ...inputProps }) {
  const message = error || hint
  const messageId = `${id}-message`

  return (
    <div className={className}>
      <label htmlFor={id} className="block text-lead text-ivory">
        {label}
      </label>
      <div
        className={cn(
          'gold-ring mt-2.5 rounded-2xl border bg-night-900/80 transition-[border-color,box-shadow] duration-300 focus-within:shadow-gold',
          error ? 'border-rose-300/80' : 'border-gold-300/30 hover:border-gold-300/65',
        )}
      >
        <input
          id={id}
          type="text"
          aria-invalid={Boolean(error)}
          aria-describedby={message ? messageId : undefined}
          className="block h-15 w-full rounded-[inherit] bg-transparent px-5 text-lg text-ivory outline-none placeholder:text-mist/80"
          {...inputProps}
        />
      </div>
      {/* Always present, so screen readers announce a message as soon as it appears. */}
      <div id={messageId} role="status" className="min-h-8 pt-1.5">
        <AnimatePresence mode="wait" initial={false}>
          {message && (
            <motion.p
              key={message}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: DURATION.quick }}
              className={cn('flex items-start gap-2', error ? 'text-rose-300' : 'text-mist')}
            >
              {error && <CircleAlert aria-hidden="true" className="mt-1 size-4 shrink-0" />}
              {message}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
