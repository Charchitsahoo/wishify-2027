import { cn } from '../../lib/cn'
import { Container } from './Container'

/** Page section with consistent vertical rhythm, labelled by its SectionHeading. */
export function Section({ id, className, containerClassName, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn('relative py-section', className)}>
      <Container className={containerClassName}>{children}</Container>
    </section>
  )
}
