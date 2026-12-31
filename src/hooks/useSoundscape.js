import { useEffect, useState } from 'react'
import { createSoundscape } from '../lib/soundscape'
import { useStoredFlag } from './useStoredFlag'

const START_VOLUME = 0.7

/**
 * Music and sound effects with their settings. Both are off until the visitor turns them on,
 * and that choice is remembered. `sound` is a stable object with the methods from
 * src/lib/soundscape.js. `waiting` is true when sound is on but the browser wants a click first.
 */
export function useSoundscape() {
  const [sound] = useState(createSoundscape)
  const [music, toggleMusic] = useStoredFlag('midnight-2027:music', false)
  const [effects, toggleEffects] = useStoredFlag('midnight-2027:sound-effects', false)
  const [volume, setVolume] = useState(START_VOLUME)
  const [waiting, setWaiting] = useState(false)
  const wanted = music || effects

  useEffect(() => () => sound.destroy(), [sound])

  useEffect(() => sound.set({ music, effects, volume }), [sound, music, effects, volume])

  // Sound turned on during an earlier visit: try to start, and note if a click is still needed.
  useEffect(() => {
    if (!wanted) return undefined
    let current = true
    sound.unlock().then((allowed) => current && setWaiting(!allowed))
    return () => {
      current = false
    }
  }, [sound, wanted])

  return {
    sound,
    music,
    effects,
    volume,
    waiting: wanted && waiting,
    setVolume,
    toggleMusic() {
      sound.unlock().then((allowed) => setWaiting(!allowed))
      toggleMusic()
    },
    toggleEffects() {
      sound.unlock().then((allowed) => setWaiting(!allowed))
      toggleEffects()
    },
    /** Turns music and effects on together, or off together if either is on. */
    toggleAll() {
      sound.unlock().then((allowed) => setWaiting(!allowed))
      if (music || !wanted) toggleMusic()
      if (effects || !wanted) toggleEffects()
    },
    /** For a click while `waiting`. */
    resume: () => sound.unlock().then((allowed) => setWaiting(!allowed)),
  }
}
