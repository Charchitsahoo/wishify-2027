import { motion } from 'framer-motion'
import { Fragment } from 'react'
import { riseThrough } from '../../lib/motion'

const wordStagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09 } },
}

/** Heading whose words slide up one by one. Two lines on small screens, one on large. */
export function HeroTitle({ id, lines }) {
  return (
    <motion.h1
      id={id}
      variants={wordStagger}
      className="text-hero uppercase lg:text-hero-wide lg:whitespace-nowrap"
    >
      {lines.map((line) => (
        <Fragment key={line}>
          <span className="block lg:inline">
            {line.split(' ').map((word, index) => (
              <Fragment key={word}>
                {index > 0 && ' '}
                <span className="inline-block overflow-clip align-top">
                  <motion.span variants={riseThrough} className="inline-block">
                    {word}
                  </motion.span>
                </span>
              </Fragment>
            ))}
          </span>{' '}
        </Fragment>
      ))}
    </motion.h1>
  )
}
