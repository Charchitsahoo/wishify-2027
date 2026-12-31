import { useCallback, useEffect, useRef, useState } from 'react'

const SHOWN_FOR = 5000

/**
 * A short message that clears itself. Returns [notice, notify]. `notice` is { id, text, failed }
 * or null, and `notify(text, { failed })` replaces whatever is showing.
 */
export function useNotice() {
  const [notice, setNotice] = useState(null)
  const timerRef = useRef(0)

  const notify = useCallback((text, { failed = false } = {}) => {
    clearTimeout(timerRef.current)
    setNotice({ id: performance.now(), text, failed })
    timerRef.current = setTimeout(() => setNotice(null), SHOWN_FOR)
  }, [])

  useEffect(() => () => clearTimeout(timerRef.current), [])

  return [notice, notify]
}
