import { AnimatePresence, motion } from 'framer-motion'
import { CircleAlert, CircleCheck } from 'lucide-react'
import { DURATION, EASE_CINEMATIC } from '../../lib/motion'

/** Shows the message from useNotice at the bottom of the screen and reads it out. */
export function Notice({ notice }) {
  const Icon = notice?.failed ? CircleAlert : CircleCheck

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-gutter bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 flex justify-center"
    >
      <AnimatePresence mode="wait">
        {notice && (
          <motion.p
            key={notice.id}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: DURATION.quick, ease: EASE_CINEMATIC }}
            className="flex max-w-lg items-start gap-3 rounded-2xl border border-gold-300/40 bg-night-800 px-5 py-3.5 text-ivory shadow-panel"
          >
            <Icon
              aria-hidden="true"
              strokeWidth={1.75}
              className={`mt-0.5 size-5 shrink-0 ${notice.failed ? 'text-rose-300' : 'text-gold-300'}`}
            />
            {notice.text}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
