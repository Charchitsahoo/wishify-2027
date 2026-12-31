import { cn } from '../../lib/cn'
import { Container } from './Container'

/**
 * Page section with consistent vertical rhythm, labelled by its SectionHeading.
 * `focusable` moves keyboard focus here when a link to the section is followed.
 */
export function Section({
  id,
  focusable = false,
  padding = 'py-section',
  className,
  containerClassName,
  children,
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      tabIndex={focusable ? -1 : undefined}
      className={cn('relative', padding, focusable && 'outline-none', className)}
    >
      <Container className={containerClassName}>{children}</Container>
    </section>
  )
}
