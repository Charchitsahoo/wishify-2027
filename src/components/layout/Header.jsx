import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { navigation } from '../../content/site'
import { cn } from '../../lib/cn'
import { DURATION, EASE_CINEMATIC } from '../../lib/motion'
import { Container } from '../ui/Container'
import { Wordmark } from './Wordmark'

const SCROLL_THRESHOLD = 24
const MENU_ID = 'mobile-menu'

/** `actions` holds extra controls, shown at the top right on every screen size. */
export function Header({ actions }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const toggleRef = useRef(null)
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > SCROLL_THRESHOLD))

  useEffect(() => {
    if (!menuOpen) return undefined

    function handleKeyDown(event) {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      toggleRef.current?.focus()
    }

    // Close when the layout grows into the desktop navigation.
    const desktop = window.matchMedia('(min-width: 48rem)')
    const handleDesktop = () => setMenuOpen(false)

    window.addEventListener('keydown', handleKeyDown)
    desktop.addEventListener('change', handleDesktop)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      desktop.removeEventListener('change', handleDesktop)
    }
  }, [menuOpen])

  const ToggleIcon = menuOpen ? X : Menu

  return (
    <motion.header
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: DURATION.slow, delay: 0.2 }}
      className={cn(
        'fixed inset-x-0 top-0 z-40 border-b transition-colors duration-500',
        scrolled || menuOpen
          ? 'border-gold-300/15 bg-night-950/90 backdrop-blur-lg'
          : 'border-transparent',
      )}
    >
      <Container className="flex h-header items-center justify-between">
        <Wordmark showTagline />

        <div className="-mr-3 flex items-center md:gap-2">
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {navigation.map(({ id, label }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="block rounded-full px-4 py-2.5 text-mist transition-colors duration-300 hover:bg-gold-300/10 hover:text-ivory"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {actions}

          <button
            ref={toggleRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls={MENU_ID}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((open) => !open)}
            className="grid size-11 place-items-center rounded-full text-ivory transition-colors duration-300 hover:bg-gold-300/10 md:hidden"
          >
            <ToggleIcon aria-hidden="true" className="size-5" strokeWidth={1.75} />
          </button>
        </div>
      </Container>

      <div id={MENU_ID} className="md:hidden">
        <AnimatePresence initial={false}>
          {menuOpen && (
            // Do not animate height here. Framer Motion restores the scroll position while
            // measuring it, which cancels the smooth scroll started by tapping a link.
            <motion.nav
              aria-label="Main"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: DURATION.quick, ease: EASE_CINEMATIC }}
              className="absolute inset-x-0 top-full border-b border-gold-300/15 bg-night-950 shadow-panel"
            >
              <Container as="ul" className="py-3">
                {navigation.map(({ id, label }) => (
                  <li key={id} className="border-gold-300/15 not-first:border-t">
                    <a
                      href={`#${id}`}
                      onClick={() => setMenuOpen(false)}
                      className="block py-4 font-display text-statement text-ivory"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </Container>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  )
}
