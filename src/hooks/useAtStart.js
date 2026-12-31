import { useMotionValueEvent, useScroll } from 'framer-motion'
import { useState } from 'react'

/** Share of the screen height that can be scrolled before the opening screen counts as left. */
const START_LIMIT = 0.3

const isAtStart = (scrollY) => scrollY < window.innerHeight * START_LIMIT

/** True while the visitor is still on the opening screen. */
export function useAtStart() {
  const [atStart, setAtStart] = useState(() => isAtStart(window.scrollY))
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => setAtStart(isAtStart(y)))
  return atStart
}
