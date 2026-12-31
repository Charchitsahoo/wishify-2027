import { ChevronDown } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { FireworkIcon } from '../../components/ui/FireworkIcon'
import { Flag } from '../../components/ui/Flag'
import { inSentence } from '../../content/greetings'
import { celebration } from '../../content/site'

function Headline({ animated }) {
  const word = animated ? 'text-champagne inline-block' : 'inline-block'
  return (
    <>
      {celebration.title.map((text, index) => (
        <span key={text}>
          <span data-title={animated || undefined} className={word}>
            {text}
          </span>
          {/* Two lines above the year on phones, one on wider screens. */}
          {index === 0 ? <br className="sm:hidden" /> : ' '}
          {index === 0 && <span className="max-sm:hidden"> </span>}
        </span>
      ))}
      <span className="flex items-center justify-center gap-[0.22em] text-[1.3em] leading-[1.05]">
        <span data-icon={animated || undefined} className="text-gold-300">
          <FireworkIcon className={`size-[0.52em] ${animated ? '' : 'invisible'}`} />
        </span>
        <span data-year={animated || undefined} className={word}>
          {celebration.year}
        </span>
        <span data-icon={animated || undefined} className="text-gold-300">
          <FireworkIcon className={`size-[0.52em] ${animated ? '' : 'invisible'}`} />
        </span>
      </span>
    </>
  )
}

/** The grand reveal: Happy New Year, the visitor's name and their country. */
export function Greeting({ guest, headingRef, onCelebrate, onOpenLetter }) {
  const { article, name } = inSentence(guest.country)

  return (
    <section
      data-cue="greeting"
      className="relative grid min-h-svh grid-cols-[minmax(0,1fr)] place-items-center overflow-x-clip px-gutter pt-20 pb-8 text-center"
    >
      <div data-cue="greeting-copy" className="flex w-full max-w-page flex-col items-center">
        <h2
          ref={headingRef}
          tabIndex={-1}
          data-depth="14"
          className="relative text-[min(16vw,12.5svh)] leading-[1.04] uppercase outline-none sm:text-[min(8.4vw,19svh)]"
        >
          <Headline animated />
          <span data-cue="title-sheen" aria-hidden="true" className="sheen absolute inset-0 text-ivory">
            <Headline />
          </span>
        </h2>
        <p
          data-line
          dir="auto"
          className="mt-[3.5svh] max-w-4xl font-display text-title text-balance wrap-anywhere [font-variation-settings:'opsz'_30]"
        >
          {celebration.dear(guest.name)}
        </p>
        <p data-line className="mt-[2svh] max-w-3xl text-statement text-balance text-ivory">
          {celebration.wishes} {article}
          <span className="whitespace-nowrap">
            <Flag country={guest.country} eager className="mr-[0.35em] inline-block! w-[1.25em] align-[-0.1em]" />
            &#8288;
          </span>
          <span className="text-gold-200 uppercase">{name}!</span>
        </p>
        <div data-line className="mt-[4svh] flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
          <Button
            icon={FireworkIcon}
            className="tracking-wide uppercase"
            onClick={(event) => onCelebrate(event.currentTarget)}
          >
            {celebration.more}
          </Button>
          <Button variant="outline" icon={ChevronDown} onClick={onOpenLetter}>
            {celebration.openLetter}
          </Button>
        </div>
        <p data-line className="mt-[2.2svh] text-mist motion-reduce:hidden">
          {celebration.hint}
        </p>
      </div>
    </section>
  )
}
