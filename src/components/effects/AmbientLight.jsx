/* Very fine static grain. It breaks up the visible steps in large dark gradients. */
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.6 0 0 0 0"/></filter><rect width="180" height="180" filter="url(#g)"/></svg>',
)}")`

const orb = (colour) => `radial-gradient(closest-side, ${colour}, transparent)`

/**
 * Three large, very soft lights drifting behind the page. Plain gradients moved
 * with transforms, so the browser never has to repaint or blur them.
 */
export function AmbientLight() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
      <div
        className="absolute -top-[35vmax] -left-[25vmax] size-[85vmax] opacity-35 motion-safe:animate-drift-a"
        style={{ backgroundImage: orb('var(--color-violet-700)') }}
      />
      <div
        className="absolute -right-[30vmax] -bottom-[30vmax] size-[90vmax] opacity-55 motion-safe:animate-drift-b"
        style={{ backgroundImage: orb('var(--color-night-700)') }}
      />
      <div
        className="absolute top-[10vmax] -right-[15vmax] size-[50vmax] opacity-6 motion-safe:animate-drift-a"
        style={{ backgroundImage: orb('var(--color-gold-300)') }}
      />
      <div className="absolute inset-0 opacity-5" style={{ backgroundImage: GRAIN }} />
    </div>
  )
}
