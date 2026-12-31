import { Volume2 } from 'lucide-react'
import { SparkleIcon } from '../../components/ui/SparkleIcon'
import { celebration } from '../../content/site'
import { NameTitle } from './NameTitle'

/* The column is capped at the screen width, so a long name shrinks to fit instead of widening it. */
const SCENE =
  'invisible absolute inset-0 grid grid-cols-[minmax(0,1fr)] place-items-center px-gutter text-center'
const DISPLAY = "font-display [font-variation-settings:'opsz'_30]"

function Words({ text }) {
  return text.split(' ').map((word, index) => (
    <span key={index}>
      {index > 0 && ' '}
      <span data-word className="inline-block max-w-full wrap-anywhere">
        {word}
      </span>
    </span>
  ))
}

/**
 * The opening scenes, stacked in the middle of the screen: two lines of anticipation,
 * the countdown and the visitor's name. useCelebration.js shows them one after another.
 * `soundOffer` is the wording of the sound button, or null when sound is already playing.
 */
export function Overture({ guest, soundOffer, onPlaySound, onSkip }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <p role="status" className="sr-only">
        {celebration.opening} {celebration.ready(guest.name)}.
      </p>

      <div aria-hidden="true" data-depth="10" className="absolute inset-0">
        <div data-cue="opening" className={SCENE}>
          <p className={`${DISPLAY} text-title text-balance`}>
            <Words text={celebration.opening} />
          </p>
        </div>

        <div data-cue="ready" className={SCENE}>
          <p dir="auto" className={`${DISPLAY} max-w-4xl text-title text-balance text-gold-200`}>
            <Words text={celebration.ready(guest.name)} />{' '}
            <span data-word className="inline-block align-[-0.08em]">
              <SparkleIcon className="size-[0.85em] text-gold-300" />
            </span>
          </p>
        </div>

        <div data-cue="count" className={SCENE}>
          <div className="relative grid size-[min(82vw,74svh)] place-items-center">
            <svg
              data-cue="ring"
              viewBox="0 0 200 200"
              fill="none"
              className="absolute inset-0 size-full -rotate-90 text-gold-300"
              stroke="currentColor"
            >
              <circle cx="100" cy="100" r="96" strokeWidth="4" strokeDasharray="0.5 9.553" opacity="0.45" />
              <circle data-cue="hand" cx="100" cy="100" r="96" strokeWidth="1.4" pathLength="1" strokeDasharray="1" />
            </svg>
            {celebration.count.map((number) => (
              <div key={number} data-cue={`count-${number}`} className="invisible absolute inset-0 grid place-items-center">
                <span className="absolute inset-[8%] bg-[radial-gradient(closest-side,rgb(232_200_120/0.36),rgb(232_200_120/0.1)_55%,transparent)]" />
                <span className={`${DISPLAY} text-champagne relative px-[0.1em] text-[min(56vw,52svh)] leading-none`}>
                  {number}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div data-cue="moment" className={SCENE}>
          <div className="relative flex w-full max-w-page flex-col items-center gap-[4svh]">
            <div
              data-cue="name-glow"
              className="absolute top-1/2 left-1/2 h-[150%] w-[120%] -translate-1/2 will-change-[transform,opacity] bg-[radial-gradient(closest-side,rgb(232_200_120/0.24),rgb(106_85_186/0.14)_50%,transparent)]"
            />
            <p className={`${DISPLAY} relative text-statement text-ivory uppercase`}>
              <Words text={celebration.momentLabel} />
            </p>
            <div data-cue="name" className="relative w-full">
              <NameTitle name={guest.name} />
            </div>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-gutter bottom-[max(1.25rem,env(safe-area-inset-bottom))] flex items-center justify-between">
        {soundOffer && (
          <button
            type="button"
            onClick={onPlaySound}
            className="flex items-center gap-2.5 rounded-full border border-gold-300/35 px-4 py-2.5 text-ivory transition-colors duration-300 hover:border-gold-300/80 hover:bg-gold-300/10"
          >
            <Volume2 aria-hidden="true" className="size-5 text-gold-300" strokeWidth={1.75} />
            {soundOffer}
          </button>
        )}
        <button
          type="button"
          onClick={onSkip}
          className="ml-auto rounded-full px-4 py-3 text-mist transition-colors duration-300 hover:text-gold-200"
        >
          {celebration.skip}
        </button>
      </div>
    </div>
  )
}
