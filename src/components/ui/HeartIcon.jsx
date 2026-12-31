import { Heart } from 'lucide-react'

/** The ❤️ emoji, as a filled heart in the current text colour. */
export function HeartIcon({ className }) {
  return (
    <Heart
      aria-hidden="true"
      fill="currentColor"
      strokeWidth={0}
      className={`transition-transform duration-500 ease-cinematic motion-safe:group-hover:scale-125 ${className}`}
    />
  )
}
