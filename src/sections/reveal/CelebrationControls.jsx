import { AnimatePresence, motion } from 'framer-motion'
import { SlidersHorizontal, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { EqualiserIcon } from '../../components/ui/EqualiserIcon'
import { Switch } from '../../components/ui/Switch'
import { controls } from '../../content/site'
import { cn } from '../../lib/cn'
import { DURATION, EASE_CINEMATIC } from '../../lib/motion'

function IconButton({ label, active, className, children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'grid size-11 place-items-center rounded-full transition-colors duration-300 hover:bg-gold-300/15',
        active ? 'text-gold-200' : 'text-mist',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

/**
 * Music, mute and settings, always within reach in the corner of the celebration.
 * `soundscape` comes from useSoundscape.
 */
export function CelebrationControls({ soundscape, visuals, onToggleVisuals }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const settingsRef = useRef(null)
  const id = useId()
  const { music, effects, volume, setVolume, toggleMusic, toggleEffects, toggleAll } = soundscape
  const anySound = music || effects

  useEffect(() => {
    if (!open) return undefined
    const handleOutside = ({ target }) => {
      if (!rootRef.current.contains(target)) setOpen(false)
    }
    document.addEventListener('pointerdown', handleOutside)
    return () => document.removeEventListener('pointerdown', handleOutside)
  }, [open])

  function handleKeyDown(event) {
    if (event.key !== 'Escape' || !open) return
    event.stopPropagation()
    setOpen(false)
    settingsRef.current.focus()
  }

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={controls.regionLabel}
      onKeyDown={handleKeyDown}
      className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-gutter flex flex-col items-end"
    >
      <div className="flex rounded-full border border-gold-300/25 bg-night-900 p-0.5">
        <IconButton label={controls.music} active={music} aria-pressed={music} onClick={toggleMusic}>
          <EqualiserIcon playing={music && volume > 0 && !soundscape.waiting} />
        </IconButton>
        <IconButton label={controls.allSound} active={anySound} aria-pressed={anySound} onClick={toggleAll}>
          {anySound ? (
            <Volume2 aria-hidden="true" className="size-5" strokeWidth={1.75} />
          ) : (
            <VolumeX aria-hidden="true" className="size-5" strokeWidth={1.75} />
          )}
        </IconButton>
        <IconButton
          ref={settingsRef}
          label={controls.settings}
          active={open}
          aria-expanded={open}
          aria-controls={open ? `${id}-panel` : undefined}
          onClick={() => setOpen(!open)}
        >
          <SlidersHorizontal aria-hidden="true" className="size-5" strokeWidth={1.75} />
        </IconButton>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id={`${id}-panel`}
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }}
            transition={{ duration: DURATION.quick, ease: EASE_CINEMATIC }}
            className="mt-2 w-72 origin-top-right rounded-2xl border border-gold-300/25 bg-night-900 p-2 shadow-panel"
          >
            <Switch label={controls.music} checked={music} onChange={toggleMusic} />
            <Switch label={controls.soundEffects} checked={effects} onChange={toggleEffects} />
            <label className="flex min-h-12 items-center justify-between gap-6 px-3">
              {controls.volume}
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                aria-valuetext={`${Math.round(volume * 100)}%`}
                onChange={(event) => setVolume(Number(event.target.value))}
                className="h-11 w-32 cursor-pointer accent-gold-300"
              />
            </label>
            <div className="mx-3 my-1 h-px bg-gold-300/20" />
            <Switch label={controls.visuals} checked={visuals} onChange={onToggleVisuals} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
