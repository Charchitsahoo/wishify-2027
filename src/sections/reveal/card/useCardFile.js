import { useCallback, useEffect, useRef } from 'react'
import { createCardFile } from '../../../lib/card/card'

/** Wait after a design is chosen, so quickly trying all three does not draw all three. */
const SETTLE = 700

/**
 * Returns a function that gives the finished PNG for the current design. The file is made shortly
 * after a design is chosen, so pressing Share can hand it over at once. Browsers only allow sharing
 * straight after a click.
 */
export function useCardFile({ design, guest, assets }) {
  const filesRef = useRef(new Map())

  const getFile = useCallback(() => {
    const files = filesRef.current
    if (!files.has(design)) {
      const file = createCardFile({ design, guest, assets })
      files.set(design, file)
      // Forget a failure, so that trying again really does.
      file.catch(() => files.delete(design))
    }
    return files.get(design)
  }, [design, guest, assets])

  useEffect(() => {
    if (!assets) return undefined
    const timer = setTimeout(() => getFile().catch(() => {}), SETTLE)
    return () => clearTimeout(timer)
  }, [assets, getFile])

  return getFile
}
