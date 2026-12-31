import { motion } from 'framer-motion'
import { Check, Search, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useScrollLock } from '../../hooks/useScrollLock'
import { useVisibleArea } from '../../hooks/useVisibleArea'
import { cn } from '../../lib/cn'
import { countries, searchCountries } from '../../lib/countries'
import { EASE_CINEMATIC } from '../../lib/motion'
import { Flag } from './Flag'

/** Options skipped by Page Up and Page Down. */
const PAGE = 8

/**
 * Search box and country list, opened by CountrySelect. Shown under the field, or
 * filling the screen when `asSheet` is set. Focus stays in the search box while the
 * arrow keys move through the list.
 */
export function CountryPanel({
  ref,
  id,
  text,
  selected,
  initialQuery,
  asSheet,
  placement,
  onSelect,
  onClose,
}) {
  const [query, setQuery] = useState(initialQuery)
  const [active, setActive] = useState(() => (initialQuery ? 0 : countries.indexOf(selected)))
  const results = useMemo(() => searchCountries(query), [query])
  const area = useVisibleArea()

  const searchRef = useRef(null)
  const closeRef = useRef(null)
  const listRef = useRef(null)
  // How the list should follow the active option: 'centre' on opening, 'nearest' for keys, or null.
  const followRef = useRef('centre')

  useScrollLock(asSheet)

  useEffect(() => {
    // On touch screens, focusing the search box would cover the list with the keyboard.
    const isTouch = window.matchMedia('(pointer: coarse)').matches
    const target = isTouch ? listRef.current : searchRef.current
    target?.focus({ preventScroll: true })
  }, [])

  useLayoutEffect(() => {
    const list = listRef.current
    const option = list?.children[active]
    if (!option || !followRef.current) return

    const { offsetTop: top, offsetHeight: height } = option
    if (followRef.current === 'centre') {
      list.scrollTop = top - (list.clientHeight - height) / 2
    } else if (top < list.scrollTop) {
      list.scrollTop = top
    } else if (top + height > list.scrollTop + list.clientHeight) {
      list.scrollTop = top + height - list.clientHeight
    }
  }, [active, results])

  function moveTo(index) {
    if (results.length === 0) return
    followRef.current = 'nearest'
    setActive(Math.min(Math.max(index, 0), results.length - 1))
  }

  function handleSearch(event) {
    followRef.current = 'nearest'
    setQuery(event.target.value)
    setActive(0)
  }

  function handleKeyDown(event) {
    const moves = {
      ArrowDown: active === results.length - 1 ? 0 : active + 1,
      ArrowUp: active === 0 ? results.length - 1 : active - 1,
      PageDown: active + PAGE,
      PageUp: active - PAGE,
    }

    if (event.key in moves) {
      event.preventDefault()
      moveTo(moves[event.key])
    } else if (event.key === 'Enter') {
      if (event.target === closeRef.current) return
      // Also stops Enter from submitting the form around the field.
      event.preventDefault()
      if (results[active]) onSelect(results[active])
    } else if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      onClose()
    } else if (event.key === 'Tab') {
      if (asSheet) {
        event.preventDefault()
        const next = document.activeElement === searchRef.current ? closeRef : searchRef
        next.current.focus()
      } else {
        // Focus returns to the field first, so Tab carries on from there.
        onClose()
      }
    }
  }

  const optionId = (index) => `${id}-option-${index}`

  return (
    <motion.div
      ref={ref}
      id={id}
      role="dialog"
      aria-modal={asSheet}
      aria-label={text.panelLabel}
      onKeyDown={handleKeyDown}
      initial={{ opacity: 0, y: asSheet ? 32 : placement.above ? 10 : -10, scale: asSheet ? 1 : 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: asSheet ? 32 : placement.above ? 6 : -6, transition: { duration: 0.18 } }}
      transition={{ duration: 0.4, ease: EASE_CINEMATIC }}
      style={asSheet ? { top: area.top, height: area.height } : { maxHeight: placement.maxHeight }}
      className={cn(
        'z-50 flex flex-col bg-night-900',
        asSheet
          ? 'fixed inset-x-0'
          : cn(
              'absolute inset-x-0 overflow-hidden rounded-2xl border border-gold-300/30 shadow-panel',
              placement.above ? 'bottom-full mb-2 origin-bottom' : 'top-full mt-2 origin-top',
            ),
      )}
    >
      {asSheet && (
        <div className="flex items-center justify-between py-2 pr-2 pl-5">
          <p className="font-display text-statement">{text.panelLabel}</p>
          <button
            ref={closeRef}
            type="button"
            aria-label={text.closeLabel}
            onClick={onClose}
            className="grid size-12 place-items-center rounded-full text-ivory transition-colors duration-300 hover:bg-gold-300/10"
          >
            <X aria-hidden="true" className="size-5" strokeWidth={1.75} />
          </button>
        </div>
      )}

      <div className="flex items-center gap-3 border-b border-gold-300/25 px-5 transition-colors duration-300 focus-within:border-gold-300">
        <Search aria-hidden="true" className="size-5 shrink-0 text-gold-300" strokeWidth={1.75} />
        <input
          ref={searchRef}
          type="text"
          role="combobox"
          aria-label={text.searchLabel}
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={results.length > 0 ? optionId(active) : undefined}
          autoComplete="off"
          autoCorrect="off"
          spellCheck="false"
          enterKeyHint="done"
          placeholder={text.searchLabel}
          value={query}
          onChange={handleSearch}
          className="h-14 min-w-0 flex-1 bg-transparent text-lg text-ivory outline-none placeholder:text-mist/80"
        />
      </div>

      <ul
        ref={listRef}
        id={`${id}-list`}
        role="listbox"
        aria-label={text.panelLabel}
        tabIndex={-1}
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 outline-none [scrollbar-color:var(--color-gold-500)_transparent] [scrollbar-width:thin]"
      >
        {results.map((country, index) => {
          const isSelected = country.code === selected.code
          return (
            <li
              key={country.code}
              id={optionId(index)}
              role="option"
              aria-selected={isSelected}
              onPointerMove={() => {
                if (index === active) return
                followRef.current = null
                setActive(index)
              }}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onSelect(country)}
              className={cn(
                'flex min-h-12 cursor-pointer items-center gap-4 rounded-xl px-3 py-2 text-lg leading-snug',
                index === active && 'bg-gold-300/12',
                isSelected ? 'text-gold-200' : 'text-ivory',
              )}
            >
              <Flag country={country} className="w-9" />
              <span className="min-w-0 flex-1">{country.name}</span>
              {isSelected && (
                <Check aria-hidden="true" className="size-5 shrink-0 text-gold-300" strokeWidth={2} />
              )}
            </li>
          )
        })}
      </ul>

      <p
        role="status"
        className={results.length > 0 ? 'sr-only' : 'px-5 pb-8 text-center text-lead text-mist'}
      >
        {results.length > 0 ? text.countLabel(results.length) : text.noneLabel(query.trim())}
      </p>
    </motion.div>
  )
}
