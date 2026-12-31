import { cn } from '../../lib/cn'
import { RevealGroup, RevealItem } from './Reveal'

/** Title with an optional clock time and intro. `sectionId` links the title to its Section. */
export function SectionHeading({
  sectionId,
  time,
  title,
  intro,
  align = 'start',
  titleClassName = 'text-title',
  className,
}) {
  const centred = align === 'center'

  return (
    <RevealGroup className={cn('flex flex-col', centred && 'items-center text-center', className)}>
      {time && (
        <RevealItem as="p" className="mb-4 font-display text-statement text-gold-300">
          {time}
        </RevealItem>
      )}
      <RevealItem as="h2" id={`${sectionId}-title`} className={titleClassName}>
        {title}
      </RevealItem>
      {intro && (
        <RevealItem as="p" className="mt-6 max-w-prose text-lead text-balance text-mist">
          {intro}
        </RevealItem>
      )}
    </RevealGroup>
  )
}
