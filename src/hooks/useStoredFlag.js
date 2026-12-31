import { useCallback, useState } from 'react'

function read(key, fallback) {
  try {
    const stored = localStorage.getItem(key)
    return stored === null ? fallback : stored === 'on'
  } catch {
    // Storage can be blocked, for example by strict privacy settings.
    return fallback
  }
}

/** On/off setting remembered in localStorage. Returns [value, toggle]. */
export function useStoredFlag(key, fallback) {
  const [value, setValue] = useState(() => read(key, fallback))

  const toggle = useCallback(() => {
    const next = !value
    setValue(next)
    try {
      localStorage.setItem(key, next ? 'on' : 'off')
    } catch {
      // The choice still applies until the page is closed.
    }
  }, [key, value])

  return [value, toggle]
}
