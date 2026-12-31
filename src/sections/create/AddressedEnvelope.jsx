import { AnimatePresence, motion } from 'framer-motion'
import { Stamp } from '../../components/ui/Stamp'
import { create } from '../../content/site'
import { DURATION, EASE_CINEMATIC } from '../../lib/motion'
import { SealedEnvelope } from './SealedEnvelope'

const { to, nobody, postmark, stamp } = create.envelope

/* Sizes are in cqw, a percentage of the envelope's width, so it scales as one piece. */
const NAME_SIZES = [
  { upTo: 9, size: '13cqw' },
  { upTo: 15, size: '9.5cqw' },
  { upTo: 26, size: '7.5cqw' },
  { upTo: Infinity, size: '6cqw' },
]

/** Counts letters as people see them, so accents and joined scripts are not over-counted. */
const visibleLength = (text) => Array.from(text.replace(/\p{M}/gu, '')).length

const nameSize = (text) => NAME_SIZES.find(({ upTo }) => visibleLength(text) <= upTo).size

function Postmark() {
  return (
    <svg
      viewBox="0 0 150 70"
      className="absolute top-[7cqw] right-[25cqw] w-[36cqw] -rotate-6 text-ivory/45"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <circle cx="36" cy="35" r="31" />
      <circle cx="36" cy="35" r="26" strokeWidth="0.75" />
      <g fill="currentColor" stroke="none" textAnchor="middle" className="font-sans" fontSize="11.5">
        <text x="36" y="33">
          {postmark[0]}
        </text>
        <text x="36" y="46">
          {postmark[1]}
        </text>
      </g>
      {[17, 29, 41, 53].map((y) => (
        <path key={y} d={`M70 ${y}q10 -6 20 0t20 0t20 0t20 0`} />
      ))}
    </svg>
  )
}

/**
 * The invitation envelope. Its front is addressed as the visitor types, with their
 * country as the stamp. Its back is the sealed side, shown when it turns over.
 * It repeats what the form already says, so screen readers skip it.
 */
export function AddressedEnvelope({ name, country }) {
  const shownName = name || nobody

  return (
    <div
      data-seal="flip"
      aria-hidden="true"
      className="@container relative aspect-3/2 w-full transform-3d"
    >
      <div className="absolute inset-0 overflow-hidden rounded-[4cqw] border border-gold-300/55 bg-linear-to-br from-night-800 to-night-900 shadow-panel backface-hidden">
        <div className="absolute inset-[2.4cqw] rounded-[2.4cqw] border border-gold-300/15" />

        <div className="absolute top-[7cqw] right-[7cqw] h-[20cqw] w-[24cqw]">
          <AnimatePresence initial={false}>
            <motion.div
              key={country.code}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.5, rotate: 14 }}
              animate={{ opacity: 1, scale: 1, rotate: 3 }}
              exit={{ opacity: 0, scale: 0.94, transition: { duration: DURATION.quick } }}
              transition={{ duration: DURATION.base, ease: EASE_CINEMATIC }}
            >
              <Stamp country={country} caption={stamp} className="[--perf:2cqw]" />
            </motion.div>
          </AnimatePresence>
        </div>
        <Postmark />

        <div className="absolute inset-x-[8cqw] bottom-[8cqw]">
          <p className="text-[length:4.4cqw] leading-none text-mist">{to}</p>
          <p
            dir="auto"
            className={`mt-[1.5cqw] line-clamp-2 pb-[1.5cqw] font-display leading-[1.12] break-words transition-colors duration-500 ${name ? 'text-ivory' : 'text-mist/60'}`}
            style={{ fontSize: nameSize(shownName) }}
          >
            {shownName}
          </p>
          <div className="mt-[1.5cqw] h-px bg-gold-300/40" />
          <p className="mt-[2.6cqw] truncate text-[length:4.8cqw] leading-tight text-gold-200">
            {country.name}
          </p>
        </div>
      </div>

      <div className="absolute inset-0 rotate-y-180 backface-hidden">
        <SealedEnvelope className="size-full" />
      </div>
    </div>
  )
}
