import { random } from './random'

/*
 * Every sound is made here with the Web Audio API, so there are no audio files to load or
 * license. The tune is "Auld Lang Syne", a traditional melody in the public domain, in an
 * arrangement written for this site.
 */

const TEMPO = 84
const BEAT = 60 / TEMPO

/* Melody as [note, beats]. Notes are MIDI numbers, where 60 is middle C. */
const VERSE = [
  [60, 1], [65, 1.5], [65, 0.5], [65, 1], [69, 1], [67, 1.5], [65, 0.5], [67, 1], [69, 1],
  [65, 1.5], [65, 0.5], [69, 1], [72, 1], [74, 3], [74, 1], [72, 1.5], [69, 0.5], [69, 1], [65, 1],
  [67, 1.5], [65, 0.5], [67, 1], [69, 1], [65, 1.5], [62, 0.5], [62, 1], [60, 1], [65, 3],
]
const CHORUS = [
  [74, 1], [72, 1.5], [69, 0.5], [69, 1], [65, 1], [67, 1.5], [65, 0.5], [67, 1], [74, 1],
  [72, 1.5], [69, 0.5], [69, 1], [72, 1], [74, 3], [77, 1], [72, 1.5], [69, 0.5], [69, 1], [65, 1],
  [67, 1.5], [65, 0.5], [67, 1], [69, 1], [65, 1.5], [62, 0.5], [62, 1], [60, 1], [65, 3],
]

const F = [53, 57, 60]
const C = [52, 55, 60]
const B_FLAT = [53, 58, 62]
const D_MINOR = [53, 57, 62]
/* Chords as [notes, bass note, beats], one bar at a time. The melody starts a beat earlier. */
const HARMONY = [
  [F, 41, 4], [C, 36, 4], [D_MINOR, 38, 4], [B_FLAT, 34, 4],
  [F, 41, 4], [C, 36, 4], [B_FLAT, 34, 2], [C, 36, 2], [F, 41, 4],
]
const HALF = 32

/** Turns the arrangement into one list of { beat, play } events, sorted by time. */
function arrange(voices) {
  const events = []
  const add = (beat, play) => events.push({ beat, play })

  ;[VERSE, CHORUS].forEach((melody, part) => {
    let beat = part * HALF
    for (const [note, beats] of melody) {
      add(beat, (time) => {
        voices.bell(time, note + 12, 0.17, beats * BEAT + 1.2)
        // The chorus is doubled an octave higher, like more bells joining in.
        if (part === 1) voices.bell(time, note + 24, 0.05, 1.2)
      })
      beat += beats
    }

    beat = part * HALF + 1
    for (const [notes, bass, beats] of HARMONY) {
      add(beat, (time) => {
        voices.pad(time, notes, beats * BEAT)
        voices.bass(time, bass, beats * BEAT)
      })
      const broken = [notes[0], notes[1], notes[2], notes[1]]
      for (let step = 0; step < beats * 2; step += 1) {
        add(beat + step / 2, (time) => voices.bell(time, broken[step % 4] + 12, 0.035, 0.7))
      }
      if (part === 1) {
        for (let count = 0; count < beats; count += 1) {
          if (count % 2 === 0) add(beat + count, voices.drum)
          add(beat + count + 0.5, voices.shaker)
        }
      }
      beat += beats
    }
  })

  return events.map((event) => ({ ...event, beat: event.beat % (HALF * 2) })).sort((a, b) => a.beat - b.beat)
}

const frequency = (note) => 440 * 2 ** ((note - 69) / 12)

function createNoise(context, seconds) {
  const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let index = 0; index < samples.length; index += 1) samples[index] = random(-1, 1)
  return buffer
}

/** The echo of a large open space. */
function createEcho(context, seconds) {
  const buffer = context.createBuffer(2, context.sampleRate * seconds, context.sampleRate)
  for (const channel of [0, 1]) {
    const samples = buffer.getChannelData(channel)
    for (let index = 0; index < samples.length; index += 1) {
      samples[index] = random(-1, 1) * (1 - index / samples.length) ** 3
    }
  }
  return buffer
}

/** Builds the instruments and effects on an audio context. */
function createInstruments(context) {
  const master = context.createGain()
  const limiter = context.createDynamicsCompressor()
  limiter.threshold.value = -14
  limiter.ratio.value = 8
  master.connect(limiter).connect(context.destination)

  const music = context.createGain()
  const effects = context.createGain()
  const echo = context.createConvolver()
  echo.buffer = createEcho(context, 2.4)
  const echoLevel = context.createGain()
  echoLevel.gain.value = 0.32
  music.connect(master)
  effects.connect(master)
  music.connect(echo)
  effects.connect(echo)
  echo.connect(echoLevel).connect(master)

  const noise = createNoise(context, 2)

  /** A volume that rises to `level` and falls away. Everything after it is freed when it ends. */
  function envelope(output, time, { attack = 0.005, level, length }) {
    const gain = context.createGain()
    gain.gain.setValueAtTime(0.0001, time)
    gain.gain.exponentialRampToValueAtTime(level, time + attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + length)
    gain.connect(output)
    return gain
  }

  function tone(output, time, { type = 'sine', from, to = from, glide = 0.1, length, ...shape }) {
    const oscillator = context.createOscillator()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(from, time)
    if (to !== from) oscillator.frequency.exponentialRampToValueAtTime(to, time + glide)
    oscillator.connect(envelope(output, time, { length, ...shape }))
    oscillator.start(time)
    oscillator.stop(time + length + 0.05)
  }

  function hiss(output, time, { type = 'lowpass', from, to = from, q = 0.7, length, ...shape }) {
    const source = context.createBufferSource()
    source.buffer = noise
    source.loop = true
    const filter = context.createBiquadFilter()
    filter.type = type
    filter.Q.value = q
    filter.frequency.setValueAtTime(from, time)
    if (to !== from) filter.frequency.exponentialRampToValueAtTime(to, time + length)
    source.connect(filter).connect(envelope(output, time, { length, ...shape }))
    source.start(time, random(0, 1))
    source.stop(time + length + 0.05)
  }

  /** Places a sound left or right, following where it happens on screen. */
  function placed(x) {
    const panner = context.createStereoPanner()
    panner.pan.value = Math.max(Math.min((x - 0.5) * 1.3, 0.8), -0.8)
    panner.connect(effects)
    return panner
  }

  function bell(time, note, level, length, output = music) {
    const pitch = frequency(note)
    tone(output, time, { from: pitch, level, length })
    tone(output, time, { from: pitch * 2, level: level * 0.28, length: length * 0.6 })
    tone(output, time, { from: pitch * 4.02, level: level * 0.09, length: length * 0.25 })
  }

  return {
    master,
    music,
    effects,
    voices: {
      bell,
      pad(time, notes, length) {
        const filter = context.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.value = 1100
        const gain = context.createGain()
        gain.gain.setValueAtTime(0, time)
        gain.gain.linearRampToValueAtTime(0.05, time + 0.5)
        gain.gain.setValueAtTime(0.05, time + Math.max(length - 0.2, 0.5))
        gain.gain.linearRampToValueAtTime(0, time + length + 0.6)
        filter.connect(gain).connect(music)
        for (const note of notes) {
          for (const detune of [-6, 6]) {
            const oscillator = context.createOscillator()
            oscillator.type = 'triangle'
            oscillator.frequency.value = frequency(note)
            oscillator.detune.value = detune
            oscillator.connect(filter)
            oscillator.start(time)
            oscillator.stop(time + length + 0.65)
          }
        }
      },
      bass: (time, note, length) =>
        tone(music, time, { type: 'triangle', from: frequency(note), attack: 0.03, level: 0.16, length }),
      drum: (time) => tone(music, time, { from: 105, to: 44, glide: 0.12, level: 0.2, length: 0.32 }),
      shaker: (time) => hiss(music, time, { type: 'highpass', from: 7200, level: 0.018, length: 0.08 }),
    },
    sounds: {
      launch(time, x, flight) {
        const output = placed(x)
        hiss(output, time, { type: 'bandpass', from: 500, to: 2600, q: 5, attack: flight * 0.5, level: 0.07, length: flight })
        tone(output, time, { from: 520, to: 1500, glide: flight, attack: flight * 0.6, level: 0.012, length: flight })
      },
      explosion(time, x, size, crackles) {
        const output = placed(x)
        const level = 0.16 + Math.min(size, 1.4) * 0.22
        tone(output, time, { from: 120, to: 36, glide: 0.35, level, length: 0.5 + size * 0.5 })
        hiss(output, time, { from: 2400, to: 180, level: level * 0.75, length: 0.5 + size * 0.7 })
        if (!crackles) return
        for (let left = 16; left > 0; left -= 1) {
          hiss(output, time + random(0.5, 1.7), { type: 'highpass', from: random(3000, 6500), level: random(0.02, 0.06), length: 0.035 })
        }
      },
      confetti(time, x) {
        const output = placed(x)
        tone(output, time, { from: 420, to: 130, glide: 0.07, level: 0.18, length: 0.12 })
        hiss(output, time, { type: 'highpass', from: 2600, level: 0.09, length: 0.3 })
      },
      /** One soft strike for each number of the countdown. */
      count(time) {
        bell(time, 77, 0.12, 1, effects)
        tone(effects, time, { from: 90, to: 55, glide: 0.1, level: 0.22, length: 0.3 })
      },
      /** The countdown reaches midnight: a deep strike under a bright chord. */
      midnight(time) {
        tone(effects, time, { from: 70, to: 32, glide: 0.9, level: 0.42, length: 1.9 })
        ;[65, 72, 77, 81, 84].forEach((note, index) => bell(time + index * 0.05, note, 0.1, 3, effects))
      },
    },
  }
}

const LOOP_SECONDS = HALF * 2 * BEAT

/** Seconds of music that are planned ahead, so timers running late are never heard. */
const LOOK_AHEAD = 0.4
/** Two explosions closer than this sound like one, so the second is skipped. */
const EXPLOSION_GAP = 0.07

/**
 * The music and sound effects of the celebration. Nothing is created until `unlock` is
 * called, which has to happen in response to a click, tap or key press. Every sound method can be
 * called at any time and stays silent until then. `destroy` frees everything.
 */
export function createSoundscape() {
  let context = null
  let kit = null
  let score = []
  let timer = 0
  let nextIndex = 0
  let loopStart = 0
  let lastExplosion = 0
  const settings = { music: false, effects: false, volume: 0.7, ducked: false }

  function fade(gain, value, seconds) {
    gain.cancelScheduledValues(context.currentTime)
    gain.setTargetAtTime(value, context.currentTime, seconds / 3)
  }

  function schedule() {
    if (context.state !== 'running') return
    while (true) {
      const { beat, play } = score[nextIndex]
      const time = loopStart + beat * BEAT
      if (time > context.currentTime + LOOK_AHEAD) return
      if (time >= context.currentTime - 0.05) play(Math.max(time, context.currentTime))
      nextIndex += 1
      if (nextIndex === score.length) {
        nextIndex = 0
        loopStart += LOOP_SECONDS
      }
    }
  }

  /** Brings what is playing in line with the settings. */
  function apply() {
    if (!kit) return
    fade(kit.master.gain, settings.volume ** 1.5, 0.15)
    fade(kit.effects.gain, settings.effects ? 1 : 0, 0.1)
    fade(kit.music.gain, settings.music ? (settings.ducked ? 0.3 : 1) : 0, settings.music ? 1.2 : 0.4)

    if (settings.music && !timer) {
      nextIndex = 0
      loopStart = context.currentTime + 0.15
      timer = setInterval(schedule, 100)
      schedule()
    } else if (!settings.music && timer) {
      clearInterval(timer)
      timer = 0
    }
  }

  function handleVisibility() {
    if (!context || context.state === 'closed') return
    if (document.hidden) context.suspend()
    else if (settings.music || settings.effects) context.resume().catch(() => {})
  }

  /** Runs `play` with the current time if effects can be heard, otherwise does nothing. */
  function effect(play) {
    if (kit && settings.effects && context.state === 'running') play(context.currentTime + 0.01)
  }

  return {
    /** Starts audio. Resolves to false when the browser will not allow it yet. */
    async unlock() {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext
      if (!AudioContext) return false
      if (!context) {
        try {
          context = new AudioContext()
        } catch {
          // Some devices have no audio output at all. The celebration carries on in silence.
          return false
        }
        document.addEventListener('visibilitychange', handleVisibility)
        kit = createInstruments(context)
        kit.master.gain.value = 0
        kit.music.gain.value = 0
        kit.effects.gain.value = 0
        score = arrange(kit.voices)
      }
      // Without permission `resume` can stay pending for ever, so it is not waited for alone.
      await Promise.race([context.resume().catch(() => {}), new Promise((done) => setTimeout(done, 400))])
      apply()
      return context.state === 'running'
    },
    /** Changes any of { music, effects, volume, ducked }. Volume runs from 0 to 1. */
    set(changes) {
      Object.assign(settings, changes)
      apply()
    },
    launch: (x, flight) => effect((time) => kit.sounds.launch(time, x, flight)),
    explosion(x, size, kind) {
      effect((time) => {
        if (time - lastExplosion < EXPLOSION_GAP) return
        lastExplosion = time
        kit.sounds.explosion(time, x, size, kind === 'sparkle' || kind === 'multistage')
      })
    },
    confetti: (x) => effect((time) => kit.sounds.confetti(time, x)),
    count: () => effect((time) => kit.sounds.count(time)),
    midnight: () => effect((time) => kit.sounds.midnight(time)),
    destroy() {
      clearInterval(timer)
      timer = 0
      document.removeEventListener('visibilitychange', handleVisibility)
      context?.close().catch(() => {})
      context = null
      kit = null
      lastExplosion = 0
    },
  }
}
