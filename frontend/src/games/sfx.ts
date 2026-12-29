/**
 * Tiny synthesized sound effects + haptics for the games (no audio assets needed).
 * Every call is fire-and-forget and silently does nothing where unsupported.
 */

let ctx: AudioContext | null = null
let muted = typeof localStorage !== 'undefined' && localStorage.getItem('gc_muted') === '1'

const stored = (key: string, fallback: number) => {
  const v = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null
  return v === null || Number.isNaN(Number(v)) ? fallback : Number(v)
}
const store = (key: string, v: number) => {
  try {
    localStorage.setItem(key, String(v))
  } catch {
    /* ignore */
  }
}
let volume = stored('gc_volume', 0.8)
let vibration = stored('gc_vibration', 1) === 1

/** effects volume 0..1 */
export const getVolume = () => volume
export function setVolume(v: number) {
  volume = v
  store('gc_volume', v)
}
export const isVibrationOn = () => vibration
export function setVibration(on: boolean) {
  vibration = on
  store('gc_vibration', on ? 1 : 0)
}

export const isMuted = () => muted
export function setMuted(m: boolean) {
  muted = m
  try {
    localStorage.setItem('gc_muted', m ? '1' : '0')
  } catch {
    /* ignore */
  }
}

function ac(): AudioContext | null {
  if (muted || volume <= 0) return null
  try {
    if (!ctx) {
      const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext
      if (!Ctx) return null
      ctx = new Ctx() as AudioContext
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    return ctx
  } catch {
    return null
  }
}

function tone(freq: number, dur: number, opts: { type?: OscillatorType; vol?: number; delay?: number; slideTo?: number } = {}) {
  const c = ac()
  if (!c) return
  const t0 = c.currentTime + (opts.delay || 0)
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = opts.type || 'sine'
  o.frequency.setValueAtTime(freq, t0)
  if (opts.slideTo) o.frequency.exponentialRampToValueAtTime(opts.slideTo, t0 + dur)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, (opts.vol ?? 0.12) * volume * 1.25), t0 + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(g).connect(c.destination)
  o.start(t0)
  o.stop(t0 + dur + 0.02)
}

function noise(dur: number, vol = 0.12, delay = 0, hp = 800) {
  const c = ac()
  if (!c) return
  const t0 = c.currentTime + delay
  const buf = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)
  const src = c.createBufferSource()
  src.buffer = buf
  const f = c.createBiquadFilter()
  f.type = 'highpass'
  f.frequency.value = hp
  const g = c.createGain()
  g.gain.value = vol * volume * 1.25
  src.connect(f).connect(g).connect(c.destination)
  src.start(t0)
}

export function haptic(pattern: number | number[] = 12) {
  try {
    if (vibration) navigator.vibrate?.(pattern)
  } catch {
    /* ignore */
  }
}

export const sfx = {
  /** your turn */
  turn() {
    tone(880, 0.12, { vol: 0.12 })
    tone(1320, 0.2, { vol: 0.12, delay: 0.09 })
  },
  /** dice rattle */
  roll() {
    for (let i = 0; i < 5; i++) noise(0.04, 0.1, i * 0.07, 1500)
  },
  /** one step of a pawn / piece hop */
  step() {
    tone(520, 0.06, { type: 'triangle', vol: 0.07 })
  },
  /** piece / tile placed */
  place() {
    noise(0.05, 0.16, 0, 400)
    tone(180, 0.08, { type: 'triangle', vol: 0.1 })
  },
  /** card swish */
  card() {
    noise(0.09, 0.08, 0, 2500)
  },
  capture() {
    noise(0.12, 0.2, 0, 300)
    tone(300, 0.25, { type: 'sawtooth', vol: 0.06, slideTo: 90 })
    haptic([18, 30, 18])
  },
  win() {
    ;[523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, { vol: 0.1, delay: i * 0.11, type: 'triangle' }))
    haptic([30, 40, 30, 40, 60])
  },
  lose() {
    ;[392, 330, 262].forEach((f, i) => tone(f, 0.35, { vol: 0.09, delay: i * 0.15, type: 'triangle' }))
  },
  tap() {
    tone(660, 0.04, { vol: 0.05 })
  },
}
