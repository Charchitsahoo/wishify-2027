import { motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { reveal } from '../../content/site'
import { EASE_CINEMATIC } from '../../lib/motion'
import { SealedMessage } from './SealedMessage'

/**
 * Full-screen scene shown once the invitation is sealed. The landing page stays
 * mounted behind it, so nothing the visitor entered is lost.
 *
 * Phase 4: pass the celebration as children. It replaces the holding message.
 *   <RevealStage guest={guest} onEdit={handleEdit}>
 *     <Celebration guest={guest} />
 *   </RevealStage>
 */
export function RevealStage({ guest, onEdit, children }) {
  const stageRef = useRef(null)

  useEffect(() => {
    stageRef.current.focus({ preventScroll: true })
  }, [])

  return (
    <motion.section
      ref={stageRef}
      tabIndex={-1}
      aria-label={reveal.regionLabel}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 1.1, delay: 0.35, ease: EASE_CINEMATIC } }}
      exit={{ opacity: 0, transition: { duration: 0.4 } }}
      className="fixed inset-0 z-20 overflow-y-auto overscroll-contain outline-none"
    >
      {children ?? <SealedMessage guest={guest} onEdit={onEdit} />}
    </motion.section>
  )
}
