import { useLayoutEffect } from 'react'

/** Stops the page behind a full-screen layer from scrolling while `locked` is true. */
export function useScrollLock(locked) {
  useLayoutEffect(() => {
    if (!locked) return undefined
    const root = document.documentElement
    root.dataset.scrollLocked = ''
    return () => {
      delete root.dataset.scrollLocked
    }
  }, [locked])
}
