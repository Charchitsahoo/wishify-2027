import { motion } from 'framer-motion'
import { riseIn, staggerChildren } from '../../lib/motion'

/** Reveals its RevealItem children in sequence, once, as they scroll into view. */
export function RevealGroup({ as = 'div', amount = 0.3, children, ...props }) {
  const Tag = motion[as]
  return (
    <Tag
      variants={staggerChildren}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
      {...props}
    >
      {children}
    </Tag>
  )
}

/** Must sit inside a RevealGroup, which controls when it appears. */
export function RevealItem({ as = 'div', children, ...props }) {
  const Tag = motion[as]
  return (
    <Tag variants={riseIn} {...props}>
      {children}
    </Tag>
  )
}
