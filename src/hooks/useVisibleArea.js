import { useEffect, useState } from 'react'

const read = () => ({
  top: window.visualViewport?.offsetTop ?? 0,
  height: window.visualViewport?.height ?? window.innerHeight,
})

/** The part of the screen not covered by the on-screen keyboard, as { top, height }. */
export function useVisibleArea() {
  const [area, setArea] = useState(read)

  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return undefined
    const update = () => setArea(read())
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
    }
  }, [])

  return area
}
