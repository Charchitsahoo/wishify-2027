import { useEffect, useState } from 'react'

const FACES = ['400 1em "Bodoni Moda Variable"', '400 1em "Hanken Grotesk Variable"']
/** Never hold the page back longer than this, in milliseconds. */
const MAX_WAIT = 1200

/** True once the web fonts have loaded, so entrances never play in a fallback font. */
export function useFontsReady() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true
    const finish = () => active && setReady(true)
    const timer = setTimeout(finish, MAX_WAIT)
    Promise.all(FACES.map((face) => document.fonts.load(face))).then(finish, finish)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [])

  return ready
}
