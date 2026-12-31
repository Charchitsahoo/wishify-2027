import { motion } from 'framer-motion'
import { Button } from '../../components/ui/Button'
import { Container } from '../../components/ui/Container'
import { Stamp } from '../../components/ui/Stamp'
import { create, reveal } from '../../content/site'
import { riseIn, staggerChildren } from '../../lib/motion'

/** Holds the scene until the Phase 4 celebration exists. */
export function SealedMessage({ guest, onEdit }) {
  return (
    <Container className="grid min-h-full place-items-center py-16">
      <motion.div
        variants={staggerChildren}
        initial="hidden"
        animate="visible"
        transition={{ delayChildren: 0.5 }}
        className="flex max-w-3xl flex-col items-center text-center"
      >
        <motion.div variants={riseIn}>
          <Stamp
            country={guest.country}
            caption={create.envelope.stamp}
            className="rotate-3 [--perf:0.875rem]"
          />
        </motion.div>
        <motion.h2 variants={riseIn} dir="auto" className="mt-10 max-w-full text-title break-words">
          {reveal.title(guest.name)}
        </motion.h2>
        <motion.p variants={riseIn} className="mt-4 text-statement text-gold-200">
          {guest.country.name}
        </motion.p>
        <motion.p variants={riseIn} className="mt-6 text-lead text-mist">
          {reveal.status}
        </motion.p>
        <motion.div variants={riseIn} className="mt-9">
          <Button variant="outline" onClick={onEdit}>
            {reveal.edit}
          </Button>
        </motion.div>
      </motion.div>
    </Container>
  )
}
