import { motion } from 'framer-motion'
import { EASE_CINEMATIC } from '../../lib/motion'

const LINES = [
  'M18 4H342A14 14 0 0 1 356 18V222A14 14 0 0 1 342 236H18A14 14 0 0 1 4 222V18A14 14 0 0 1 18 4Z',
  'M8 9L161 126Q180 140 199 126L352 9',
  'M8 231L132 118M352 231L228 118',
]

const draw = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: (index) => ({
    pathLength: 1,
    opacity: 1,
    transition: { duration: 1.6, delay: index * 0.3, ease: EASE_CINEMATIC },
  }),
}

const fill = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 1.2, delay: 0.5 } },
}

const press = {
  hidden: { opacity: 0, scale: 1.5 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.7, delay: 1.3, ease: EASE_CINEMATIC },
  },
}

/** An envelope that draws itself in gold, then gets its wax seal. Decorative. */
export function SealedEnvelope({ className }) {
  return (
    <motion.svg
      viewBox="0 0 360 240"
      aria-hidden="true"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.5 }}
      className={className}
    >
      <motion.path d={LINES[0]} variants={fill} fill="var(--color-night-900)" />
      <g fill="none" stroke="var(--color-gold-300)" strokeWidth="1.5" strokeLinecap="round">
        {LINES.map((line, index) => (
          <motion.path key={line} d={line} variants={draw} custom={index} />
        ))}
      </g>
      <motion.g variants={press} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <circle cx="180" cy="132" r="31" fill="var(--color-gold-300)" />
        <circle cx="180" cy="132" r="25.5" fill="none" stroke="var(--color-gold-500)" />
        <text
          x="180"
          y="141"
          textAnchor="middle"
          fontSize="26"
          fill="var(--color-night-950)"
          className="font-display"
        >
          27
        </text>
      </motion.g>
    </motion.svg>
  )
}
