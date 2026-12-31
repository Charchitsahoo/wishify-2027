import { cn } from '../../lib/cn'
import { RevealGroup, RevealItem } from './Reveal'

/** Clock time, title and optional intro. `sectionId` links the title to its Section. */
export function SectionHeading({ sectionId, time, title, intro, align = 'start', className }) {
  const centred = align === 'center'

  return (
    <RevealGroup className={cn('flex flex-col', centred && 'items-center text-center', className)}>
      <RevealItem as="p" className="font-display text-statement text-gold-300">
        {time}
      </RevealItem>
      <RevealItem as="h2" id={`${sectionId}-title`} className="mt-4 text-title">
        {title}
      </RevealItem>
      {intro && (
        <RevealItem as="p" className="mt-6 max-w-prose text-lead text-mist">
          {intro}
        </RevealItem>
      )}
    </RevealGroup>
  )
}
