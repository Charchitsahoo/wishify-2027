import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { cn } from '../../lib/cn'
import { DURATION, EASE_CINEMATIC } from '../../lib/motion'
import { CountryPanel } from './CountryPanel'
import { Flag } from './Flag'

/** Phones, and phones held sideways, get the full-screen list. */
const SMALL_SCREEN = '(max-width: 47.99rem), (max-height: 30rem)'

const MAX_HEIGHT = 348
const COMFORTABLE_HEIGHT = 300
const HEADER_HEIGHT = 80
const EDGE = 16

/** Opens downwards, unless there is clearly more room above the field. */
function choosePlacement(field) {
  const { top, bottom } = field.getBoundingClientRect()
  const roomBelow = window.innerHeight - bottom - EDGE
  const roomAbove = top - HEADER_HEIGHT - EDGE
  const above = roomBelow < COMFORTABLE_HEIGHT && roomAbove > roomBelow
  const room = above ? roomAbove : roomBelow
  return { above, maxHeight: Math.min(MAX_HEIGHT, Math.max(room, 220)) }
}

/**
 * Searchable country dropdown. `value` is a country from src/lib/countries.js and
 * `onChange` receives the newly chosen one. `text` holds its wording.
 */
export function CountrySelect({ id, text, value, onChange, className }) {
  // Null while closed, otherwise how the panel was opened.
  const [opened, setOpened] = useState(null)
  const asSheet = useMediaQuery(SMALL_SCREEN)
  const fieldRef = useRef(null)
  const triggerRef = useRef(null)
  const panelRef = useRef(null)
  const isOpen = opened !== null
  const panelId = `${id}-panel`

  function open(query = '') {
    setOpened({ query, placement: choosePlacement(fieldRef.current) })
  }

  function close() {
    setOpened(null)
    triggerRef.current.focus({ preventScroll: true })
  }

  useEffect(() => {
    if (!isOpen) return undefined

    function handleOutside({ target }) {
      if (fieldRef.current.contains(target) || panelRef.current?.contains(target)) return
      setOpened(null)
    }

    document.addEventListener('pointerdown', handleOutside)
    return () => document.removeEventListener('pointerdown', handleOutside)
  }, [isOpen])

  function handleKeyDown(event) {
    if (isOpen || event.ctrlKey || event.metaKey || event.altKey) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      open()
    } else if (/^\p{L}$/u.test(event.key)) {
      // Typing on the closed field starts a search straight away.
      event.preventDefault()
      open(event.key)
    }
  }

  const panel = (
    <AnimatePresence>
      {isOpen && (
        <CountryPanel
          ref={panelRef}
          id={panelId}
          text={text}
          selected={value}
          initialQuery={opened.query}
          asSheet={asSheet}
          placement={opened.placement}
          onSelect={(country) => {
            onChange(country)
            close()
          }}
          onClose={close}
        />
      )}
    </AnimatePresence>
  )

  return (
    <div className={className}>
      <label id={`${id}-label`} htmlFor={id} className="block text-lead text-ivory">
        {text.label}
      </label>
      <div ref={fieldRef} className={cn('relative mt-2.5', isOpen && 'z-30')}>
        <div
          data-active={isOpen}
          className="gold-ring rounded-2xl border border-gold-300/30 bg-night-900/80 transition-[border-color,box-shadow] duration-300 focus-within:shadow-gold hover:border-gold-300/65"
        >
          <button
            ref={triggerRef}
            id={id}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={isOpen}
            aria-controls={isOpen ? panelId : undefined}
            aria-labelledby={`${id}-label ${id}-value`}
            onClick={() => (isOpen ? close() : open())}
            onKeyDown={handleKeyDown}
            className="flex h-15 w-full items-center gap-4 rounded-[inherit] px-5 text-left text-lg text-ivory outline-none"
          >
            {/* The name read out. While the visible one animates, old and new overlap briefly. */}
            <span id={`${id}-value`} className="sr-only">
              {value.name}
            </span>
            <span aria-hidden="true" className="relative flex min-w-0 flex-1 overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={value.code}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -18 }}
                  transition={{ duration: DURATION.base, ease: EASE_CINEMATIC }}
                  className="flex w-full min-w-0 items-center gap-4"
                >
                  <Flag country={value} eager className="w-10" />
                  <span className="truncate">{value.name}</span>
                </motion.span>
              </AnimatePresence>
            </span>
            <span aria-hidden="true" className="text-base text-mist">
              {value.code}
            </span>
            <ChevronDown
              aria-hidden="true"
              strokeWidth={1.75}
              className={cn(
                'size-5 shrink-0 text-gold-300 transition-transform duration-300',
                isOpen && 'rotate-180',
              )}
            />
          </button>
        </div>
        {asSheet ? createPortal(panel, document.body) : panel}
      </div>
    </div>
  )
}
