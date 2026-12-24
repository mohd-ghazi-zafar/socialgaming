import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { BoardProps } from './types'
import { SEAT_COLORS } from '../ui'
import { sfx, haptic } from '../sfx'
import './ludo.css'

const COLORS = SEAT_COLORS.ludo
const LIGHT = ['#fecaca', '#bbf7d0', '#fef08a', '#bfdbfe']
const MID = ['#f87171', '#4ade80', '#fde047', '#60a5fa']
const DARK = ['#991b1b', '#166534', '#a16207', '#1e3a8a']
const DEEP = ['#5f0f0f', '#0b3d1f', '#5c3a05', '#0f1f4f']

const STEP_MS = 125
const DICE_MS = 760
const HOME = 56

/** 52 track cells (cell coords) starting at color 0's start cell, clockwise. Color 0 yard = top-left. */
const TRACK: [number, number][] = (() => {
  const t: [number, number][] = []
  for (let x = 1; x <= 5; x++) t.push([x, 6])
  for (let y = 5; y >= 0; y--) t.push([6, y])
  t.push([7, 0])
  for (let y = 0; y <= 5; y++) t.push([8, y])
  for (let x = 9; x <= 14; x++) t.push([x, 6])
  t.push([14, 7])
  for (let x = 14; x >= 9; x--) t.push([x, 8])
  for (let y = 9; y <= 14; y++) t.push([8, y])
  t.push([7, 14])
  for (let y = 14; y >= 9; y--) t.push([6, y])
  for (let x = 5; x >= 0; x--) t.push([x, 8])
  t.push([0, 7])
  t.push([0, 6])
  return t
})()

const STARS = [8, 21, 34, 47]
const STARTS = [0, 13, 26, 39]

/** rotate a continuous point (0..15 space) clockwise k quarter turns around the center (same as SVG rotate(90k 7.5 7.5)) */
function rotP(x: number, y: number, k: number): [number, number] {
  let px = x, py = y
  for (let i = 0; i < ((k % 4) + 4) % 4; i++) {
    const nx = 15 - py
    py = px
    px = nx
  }
  return [px, py]
}

const YARD_SPOTS: [number, number][] = [[2, 2], [4, 2], [2, 4], [4, 4]]
const FINISH_SPOTS: [number, number][] = [[6.55, 7.1], [6.55, 7.9], [7.0, 7.32], [7.0, 7.68]]

/** Board-space centre of a token (before view rotation). */
function tokenPoint(color: number, p: number, i: number): [number, number] {
  if (p === -1) return rotP(YARD_SPOTS[i][0], YARD_SPOTS[i][1], color)
  if (p <= 50) {
    const [x, y] = TRACK[(color * 13 + p) % 52]
    return [x + 0.5, y + 0.5]
  }
  if (p <= 55) return rotP(p - 51 + 1.5, 7.5, color)
  return rotP(FINISH_SPOTS[i][0], FINISH_SPOTS[i][1], color)
}

/** pawn foot sits a little below the cell centre so the body stands "on" the cell */
const FOOT = 0.3

interface Pt {
  x: number
  y: number
  s: number
}
interface Anim {
  wps: Pt[]
  start: number
  stepMs: number
  hop: number
  lastSeg: number
  sound: boolean
}

const samePt = (a: Pt, b: Pt) => Math.abs(a.x - b.x) < 1e-3 && Math.abs(a.y - b.y) < 1e-3 && Math.abs(a.s - b.s) < 1e-3
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// ------------------------------------------------------------------ 3D dice

const PIPS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[26, 26], [50, 50], [74, 74]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
  6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
}
/** face value → face transform, and the cube rotation (x,y) that brings it to the front */
const FACES: Record<number, { t: string; rx: number; ry: number }> = {
  1: { t: 'rotateY(0deg)', rx: 0, ry: 0 },
  6: { t: 'rotateY(180deg)', rx: 0, ry: 180 },
  3: { t: 'rotateY(90deg)', rx: 0, ry: -90 },
  4: { t: 'rotateY(-90deg)', rx: 0, ry: 90 },
  5: { t: 'rotateX(90deg)', rx: -90, ry: 0 },
  2: { t: 'rotateX(-90deg)', rx: 90, ry: 0 },
}

export const Dice: React.FC<{
  value: number | null
  rollId: number
  size?: number
  glow?: boolean
  ring?: string
  onClick?: () => void
}> = ({ value, rollId, size = 56, glow, ring, onClick }) => {
  const [spin, setSpin] = useState({ x: 0, y: 0 })
  const [bounce, setBounce] = useState(0)
  const seenRoll = useRef(rollId)

  useEffect(() => {
    if (rollId === seenRoll.current) return
    seenRoll.current = rollId
    setSpin((s) => ({ x: s.x + 2 + Math.floor(Math.random() * 2), y: s.y + 1 + Math.floor(Math.random() * 2) }))
    setBounce((b) => b + 1)
    sfx.roll()
  }, [rollId])

  const face = FACES[value || 1]
  const tap = () => {
    if (!onClick) return
    // start tumbling right away; the server result retargets the transition smoothly
    setSpin((s) => ({ x: s.x + 1, y: s.y + 1 }))
    haptic(10)
    onClick()
  }

  return (
    <button
      type="button"
      disabled={!onClick}
      onClick={tap}
      aria-label={onClick ? 'Roll the dice' : `Dice ${value ?? ''}`}
      className={`ludo-dice shrink-0 ${onClick ? 'cursor-pointer active:scale-95' : 'cursor-default'} transition-transform`}
      style={{ width: size, height: size }}
    >
      {glow ? <span className="ludo-dice-ring" /> : ring ? <span className="ludo-dice-ring-soft" style={{ ['--ring' as any]: ring }} /> : null}
      <span className="ludo-dice-shadow" />
      <span className={`absolute inset-0 ${bounce ? (bounce % 2 ? 'ludo-dice-bounce-a' : 'ludo-dice-bounce-b') : ''}`}>
        <span className="ludo-dice-tilt">
          <span className="ludo-cube" style={{ transform: `rotateX(${face.rx + spin.x * 360}deg) rotateY(${face.ry + spin.y * 360}deg)` }}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <span key={n} className="ludo-face" style={{ transform: `${FACES[n].t} translateZ(${size / 2}px)` }}>
                {PIPS[n].map(([x, y], i) => (
                  <span key={i} className={`ludo-pip ${n === 1 ? 'ludo-pip-red' : ''}`} style={{ left: `${x}%`, top: `${y}%` }} />
                ))}
              </span>
            ))}
          </span>
        </span>
      </span>
    </button>
  )
}

// ------------------------------------------------------------------ pawn (origin = foot)

const Pawn: React.FC<{ color: number }> = ({ color }) => (
  <>
    <ellipse cx="0" cy="0.02" rx="0.36" ry="0.12" fill="rgba(0,0,0,0.38)" />
    <ellipse cx="0" cy="-0.06" rx="0.33" ry="0.13" fill={DEEP[color]} />
    <path d="M-0.33,-0.08 Q-0.3,-0.4 -0.12,-0.6 L0.12,-0.6 Q0.3,-0.4 0.33,-0.08 Q0,0.04 -0.33,-0.08 Z" fill={`url(#lpb${color})`} />
    <ellipse cx="0" cy="-0.6" rx="0.18" ry="0.06" fill={DARK[color]} />
    <circle cx="0" cy="-0.8" r="0.21" fill={`url(#lph${color})`} />
    <ellipse cx="-0.075" cy="-0.88" rx="0.07" ry="0.045" fill="#ffffff" opacity="0.8" />
    <path d="M-0.2,-0.14 Q-0.2,-0.38 -0.08,-0.52" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="0.05" fill="none" strokeLinecap="round" />
  </>
)

// ------------------------------------------------------------------ board

interface Fx {
  id: number
  kind: 'burst' | 'sparkle'
  x: number
  y: number
  color: string
}

export const LudoBoard: React.FC<BoardProps> = ({ u, onMove, renderSeat, toast, spectator }) => {
  const v = u.view
  const colors: number[] = v.colors
  const mySeat = u.mySeat
  const isSpec = !!spectator || mySeat < 0
  const viewColor = isSpec ? colors[0] : colors[mySeat]
  const k = (3 - viewColor + 4) % 4 // rotate so the viewer's yard is bottom-left
  const legalKeys = useMemo(() => new Set<string>(isSpec ? [] : (u.legal || []).map((m: any) => m.key as string)), [u.legal, isSpec])
  const canRoll = legalKeys.has('roll')

  /** screen-space (rotated) point */
  const sp = (x: number, y: number) => rotP(x, y, k)

  // ---------------------------------------------------------------- final token positions (screen space)
  const finals = useMemo(() => {
    const list: { key: string; seat: number; color: number; i: number; p: number; x: number; y: number; s: number }[] = []
    v.tokens.forEach((arr: number[], seat: number) =>
      arr.forEach((p, i) => {
        const [bx, by] = tokenPoint(colors[seat], p, i)
        const [x, y] = rotP(bx, by, k)
        list.push({ key: `${seat}-${i}`, seat, color: colors[seat], i, p, x, y, s: p === HOME ? 0.62 : 1 })
      }),
    )
    // fan out tokens sharing a cell
    const groups: Record<string, typeof list> = {}
    list.forEach((t) => {
      const g = `${t.x.toFixed(2)},${t.y.toFixed(2)}`
      ;(groups[g] = groups[g] || []).push(t)
    })
    Object.values(groups).forEach((g) => {
      if (g.length < 2 || g[0].p === -1 || g[0].p === HOME) return
      g.forEach((t, idx) => {
        const ang = (idx / g.length) * Math.PI * 2 - Math.PI / 2
        t.x += Math.cos(ang) * 0.2
        t.y += Math.sin(ang) * 0.16
        t.s = 0.74
      })
    })
    return list
  }, [v.tokens, colors, k])

  // ---------------------------------------------------------------- imperative step animator (transforms only, rAF)
  const nodes = useRef<Record<string, SVGGElement | null>>({})
  const cur = useRef<Record<string, Pt>>({})
  const anims = useRef<Record<string, Anim>>({})
  const raf = useRef(0)
  const prevTokens = useRef<number[][] | null>(null)
  const animRollId = useRef<number>(v.rollId)
  const timers = useRef<any[]>([])
  const [fx, setFx] = useState<Fx[]>([])
  const fxId = useRef(0)

  const paint = (key: string, p: Pt, squash = 0) => {
    const n = nodes.current[key]
    if (!n) return
    n.setAttribute(
      'transform',
      `translate(${p.x.toFixed(3)} ${(p.y + FOOT).toFixed(3)}) scale(${(p.s * (1 + squash)).toFixed(3)} ${(p.s * (1 - squash)).toFixed(3)})`,
    )
  }

  const tick = (now: number) => {
    let active = false
    for (const key of Object.keys(anims.current)) {
      const a = anims.current[key]
      const t = now - a.start
      if (t < 0) {
        active = true
        continue
      }
      const segs = a.wps.length - 1
      const segf = t / a.stepMs
      const seg = Math.floor(segf)
      if (seg >= segs) {
        const end = a.wps[segs]
        cur.current[key] = end
        paint(key, end)
        if (a.sound) sfx.step()
        delete anims.current[key]
        continue
      }
      if (seg !== a.lastSeg) {
        if (a.sound && a.lastSeg >= 0) sfx.step()
        a.lastSeg = seg
      }
      const f = segf - seg
      const e = easeInOut(f)
      const p0 = a.wps[seg], p1 = a.wps[seg + 1]
      const pt = {
        x: p0.x + (p1.x - p0.x) * e,
        y: p0.y + (p1.y - p0.y) * e - Math.sin(Math.PI * f) * a.hop,
        s: p0.s + (p1.s - p0.s) * e,
      }
      const squash = a.hop ? (f < 0.14 ? ((0.14 - f) / 0.14) * 0.14 : f > 0.86 ? ((f - 0.86) / 0.14) * 0.14 : -0.05) : 0
      cur.current[key] = pt
      paint(key, pt, squash)
      active = true
    }
    raf.current = active ? requestAnimationFrame(tick) : 0
  }

  const later = (fn: () => void, delay: number) => {
    timers.current.push(setTimeout(fn, delay))
  }
  const addFx = (f: Omit<Fx, 'id'>, delay: number) =>
    later(() => {
      const id = ++fxId.current
      setFx((list) => [...list, { ...f, id }])
      later(() => setFx((list) => list.filter((x) => x.id !== id)), 1100)
    }, delay)

  useLayoutEffect(() => {
    const prev = prevTokens.current
    prevTokens.current = v.tokens.map((a: number[]) => a.slice())
    const rolled = v.rollId !== animRollId.current
    animRollId.current = v.rollId
    const reduce = reducedMotion()
    const now = performance.now()
    const base = rolled && !reduce ? DICE_MS : 0
    let landAt = base

    const finalOf: Record<string, Pt> = {}
    finals.forEach((f) => (finalOf[f.key] = { x: f.x, y: f.y, s: f.s }))

    const setNow = (key: string) => {
      delete anims.current[key]
      cur.current[key] = finalOf[key]
      paint(key, finalOf[key])
    }

    if (!prev || reduce) {
      finals.forEach((f) => setNow(f.key))
      return
    }

    // where a token visually "is" for planning: end of its running animation, else its current spot
    const planFrom = (key: string) => {
      const running = anims.current[key]
      if (running) {
        const end = running.wps[running.wps.length - 1]
        delete anims.current[key]
        cur.current[key] = end
        paint(key, end)
        return end
      }
      return cur.current[key]
    }

    // 1) forward moves: hop through every cell
    const handled = new Set<string>()
    finals.forEach((f) => {
      const old = prev[f.seat]?.[f.i]
      if (old === undefined || !(f.p > old) || !cur.current[f.key]) return
      const from = planFrom(f.key)
      const wps: Pt[] = [from]
      for (let q = old === -1 ? 0 : old + 1; q <= f.p; q++) {
        if (q === f.p) wps.push(finalOf[f.key])
        else {
          const [x, y] = sp(...tokenPoint(f.color, q, f.i))
          wps.push({ x, y, s: 1 })
        }
      }
      anims.current[f.key] = { wps, start: now + base, stepMs: STEP_MS, hop: 0.55, lastSeg: -1, sound: true }
      landAt = Math.max(landAt, base + (wps.length - 1) * STEP_MS)
      handled.add(f.key)
    })

    // 2) captured tokens get knocked back to their yard once the attacker lands
    finals.forEach((f) => {
      const old = prev[f.seat]?.[f.i]
      if (old === undefined || old < 0 || f.p !== -1 || !cur.current[f.key]) return
      const from = planFrom(f.key)
      anims.current[f.key] = { wps: [from, finalOf[f.key]], start: now + landAt, stepMs: 520, hop: 2.4, lastSeg: -1, sound: false }
      handled.add(f.key)
      addFx({ kind: 'burst', x: from.x, y: from.y, color: COLORS[f.color] }, landAt)
      later(() => sfx.capture(), landAt)
    })

    // 3) anything else that changed position (fan-out re-arrangement, resync) glides into place
    finals.forEach((f) => {
      if (handled.has(f.key)) return
      const target = finalOf[f.key]
      const running = anims.current[f.key]
      if (running && samePt(running.wps[running.wps.length - 1], target)) return
      const from = cur.current[f.key]
      if (!from || samePt(from, target)) return setNow(f.key)
      anims.current[f.key] = { wps: [from, target], start: now + landAt, stepMs: 240, hop: 0, lastSeg: -1, sound: false }
    })

    // 4) home sparkles
    for (const e of u.events || []) {
      if (e.type === 'home') {
        const [cx, cy] = sp(7.5, 7.5)
        addFx({ kind: 'sparkle', x: cx, y: cy, color: COLORS[colors[e.seat]] }, landAt)
        later(() => sfx.place(), landAt)
      }
    }

    if (!raf.current && Object.keys(anims.current).length) raf.current = requestAnimationFrame(tick)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finals])

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current)
      raf.current = 0
      timers.current.forEach(clearTimeout)
    },
    [],
  )

  // ---------------------------------------------------------------- toasts + haptics
  useEffect(() => {
    for (const e of u.events || []) {
      if (e.type === 'capture') {
        toast(e.seat === mySeat ? 'Captured! 💥 Roll again' : e.victim === mySeat ? 'Your token was captured 😱' : 'Capture! 💥')
      }
      if (e.type === 'three-sixes') toast('Three 6s — turn lost!')
      if (e.type === 'home' && e.seat === mySeat) {
        toast('Token home! 🏠')
        haptic(25)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [u.seq])

  // ---------------------------------------------------------------- move previews (trail + destination glow)
  const previews = useMemo(() => {
    if (isSpec || mySeat < 0 || !v.dice) return []
    const out: { key: string; trail: [number, number][]; dest: [number, number] }[] = []
    const color = colors[mySeat]
    ;(v.tokens[mySeat] as number[]).forEach((p, i) => {
      if (!legalKeys.has('t' + i)) return
      const to = p === -1 ? 0 : p + v.dice
      const trail: [number, number][] = []
      for (let q = p === -1 ? 0 : p + 1; q < to; q++) trail.push(rotP(...tokenPoint(color, q, i), k))
      out.push({ key: 't' + i, trail, dest: rotP(...tokenPoint(color, to, i), k) })
    })
    return out
  }, [legalKeys, v.tokens, v.dice, colors, mySeat, isSpec, k])

  // ---------------------------------------------------------------- seats
  const seatAtPos = (pos: number) => colors.findIndex((c) => (c + k) % 4 === pos)

  const seatBlock = (pos: number) => {
    const s = seatAtPos(pos)
    if (s < 0) return <div className="w-[76px]" />
    const isTurn = u.status === 'playing' && u.turnSeat === s
    const home = (v.tokens[s] as number[]).filter((p) => p === HOME).length
    const c = COLORS[colors[s]]
    return (
      <div className={`ludo-seat flex flex-col items-center ${isTurn ? 'ludo-seat-active' : 'ludo-seat-idle'}`} style={{ ['--seat' as any]: c }}>
        {renderSeat(s, {
          compact: true,
          badge: (
            <div className="flex items-center gap-0.5" title={`${home}/4 home`}>
              {[0, 1, 2, 3].map((j) => (
                <span
                  key={j}
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: j < home ? c : 'rgba(255,255,255,0.2)', boxShadow: j < home ? `0 0 4px ${c}` : undefined }}
                />
              ))}
            </div>
          ),
        })}
      </div>
    )
  }

  const statusText = (() => {
    if (u.status !== 'playing') return ''
    const p = u.players[u.turnSeat ?? 0]
    if (isSpec) return `${p?.name || 'Player'}'s turn`
    if (u.turnSeat === mySeat) {
      if (canRoll) return 'Your turn — tap the dice!'
      if (legalKeys.size) return `You rolled ${v.dice} — tap a glowing pawn`
    }
    return `${p?.name || 'Opponent'} is playing…`
  })()

  const turnColor = COLORS[colors[u.turnSeat ?? 0] ?? 0]
  const winners: number[] = u.result?.winners || []

  // paint order: back-to-front by screen y so nearer pawns overlap farther ones
  const ordered = useMemo(() => finals.slice().sort((a, b) => a.y - b.y || a.x - b.x), [finals])

  // ---------------------------------------------------------------- render
  return (
    <div className="flex flex-1 flex-col items-center justify-between overflow-hidden px-2 py-1.5">
      <div className="flex w-full items-start justify-between px-1">
        {seatBlock(0)}
        {seatBlock(1)}
      </div>

      <div className="ludo-stage my-1 w-full" style={{ maxWidth: 'min(420px, max(250px, calc(100dvh - 330px)))' }}>
        <div className="ludo-tilt ludo-frame">
          <div className="ludo-frame-inner">
            <svg viewBox="-0.15 -0.15 15.3 15.3" className="block aspect-square w-full" style={{ touchAction: 'manipulation' }}>
              <defs>
                <linearGradient id="ltw" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="100%" stopColor="#e7ebf3" />
                </linearGradient>
                <radialGradient id="lcenter" cx="50%" cy="50%" r="60%">
                  <stop offset="0%" stopColor="#fff6c9" />
                  <stop offset="60%" stopColor="#f5c14b" />
                  <stop offset="100%" stopColor="#a8670f" />
                </radialGradient>
                {COLORS.map((c, i) => (
                  <React.Fragment key={i}>
                    <linearGradient id={`ly${i}`} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor={MID[i]} />
                      <stop offset="55%" stopColor={c} />
                      <stop offset="100%" stopColor={DARK[i]} />
                    </linearGradient>
                    <linearGradient id={`lt${i}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={MID[i]} />
                      <stop offset="100%" stopColor={DARK[i]} />
                    </linearGradient>
                    <radialGradient id={`ltray${i}`} cx="50%" cy="40%" r="75%">
                      <stop offset="0%" stopColor={c} />
                      <stop offset="100%" stopColor={DEEP[i]} />
                    </radialGradient>
                    <linearGradient id={`lpb${i}`} x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor={DARK[i]} />
                      <stop offset="35%" stopColor={MID[i]} />
                      <stop offset="65%" stopColor={c} />
                      <stop offset="100%" stopColor={DEEP[i]} />
                    </linearGradient>
                    <radialGradient id={`lph${i}`} cx="35%" cy="30%" r="75%">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="30%" stopColor={MID[i]} />
                      <stop offset="100%" stopColor={DARK[i]} />
                    </radialGradient>
                  </React.Fragment>
                ))}
              </defs>

              <rect x="-0.15" y="-0.15" width="15.3" height="15.3" fill="#fbf7ec" />

              {/* static board, rotated so the viewer sits bottom-left */}
              <g transform={`rotate(${90 * k} 7.5 7.5)`}>
                {[0, 1, 2, 3].map((c) => {
                  const [x0, y0] = rotP(0, 0, c)
                  const [x1, y1] = rotP(6, 6, c)
                  const x = Math.min(x0, x1), y = Math.min(y0, y1)
                  const [ix0, iy0] = rotP(0.85, 0.85, c)
                  const [ix1, iy1] = rotP(5.15, 5.15, c)
                  const tx = Math.min(ix0, ix1), ty = Math.min(iy0, iy1)
                  const owner = colors.indexOf(c)
                  return (
                    <g key={c} opacity={owner < 0 ? 0.55 : 1}>
                      <rect x={x + 0.06} y={y + 0.06} width={5.88} height={5.88} rx="0.55" fill={`url(#ly${c})`} />
                      <rect x={x + 0.06} y={y + 0.06} width={5.88} height={5.88} rx="0.55" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="0.08" />
                      <rect x={tx} y={ty} width={4.3} height={4.3} rx="0.55" fill={`url(#ltray${c})`} />
                      <rect x={tx + 0.08} y={ty + 0.08} width={4.14} height={4.14} rx="0.48" fill="none" stroke="#000" strokeOpacity="0.28" strokeWidth="0.12" />
                      {YARD_SPOTS.map(([sx, sy], i) => {
                        const [px, py] = rotP(sx, sy, c)
                        return (
                          <g key={i}>
                            <circle cx={px} cy={py + 0.05} r="0.6" fill="rgba(0,0,0,0.3)" />
                            <circle cx={px} cy={py} r="0.56" fill={LIGHT[c]} stroke="#ffffff" strokeOpacity="0.7" strokeWidth="0.06" />
                            <circle cx={px} cy={py + 0.06} r="0.42" fill={MID[c]} opacity="0.5" />
                          </g>
                        )
                      })}
                      {owner >= 0 && winners.includes(owner) && (
                        <rect className="ludo-win-glow" x={x + 0.06} y={y + 0.06} width={5.88} height={5.88} rx="0.55" fill="none" stroke="#fde047" strokeWidth="0.25" />
                      )}
                    </g>
                  )
                })}

                {TRACK.map(([x, y], i) => {
                  const startColor = STARTS.indexOf(i)
                  const [nx, ny] = TRACK[(i + 1) % 52]
                  const ang = (Math.atan2(ny - y, nx - x) * 180) / Math.PI
                  return (
                    <g key={i}>
                      <rect
                        x={x + 0.03}
                        y={y + 0.03}
                        width="0.94"
                        height="0.94"
                        rx="0.14"
                        fill={startColor >= 0 ? `url(#lt${startColor})` : 'url(#ltw)'}
                        stroke="#cfd6e3"
                        strokeWidth="0.03"
                      />
                      {STARS.includes(i) && (
                        <text x={x + 0.5} y={y + 0.8} textAnchor="middle" fontSize="0.78" fill="#a3acbe">
                          ★
                        </text>
                      )}
                      {startColor >= 0 && (
                        <polygon
                          points="-0.26,-0.2 0.06,-0.2 0.06,-0.32 0.32,0 0.06,0.32 0.06,0.2 -0.26,0.2"
                          fill="#ffffff"
                          opacity="0.95"
                          transform={`translate(${x + 0.5} ${y + 0.5}) rotate(${ang})`}
                        />
                      )}
                    </g>
                  )
                })}

                {[0, 1, 2, 3].map((c) =>
                  [0, 1, 2, 3, 4].map((j) => {
                    const [cx, cy] = rotP(j + 1.5, 7.5, c)
                    return (
                      <rect
                        key={`${c}-${j}`}
                        x={cx - 0.47}
                        y={cy - 0.47}
                        width="0.94"
                        height="0.94"
                        rx="0.14"
                        fill={`url(#lt${c})`}
                        stroke="#ffffff"
                        strokeOpacity="0.5"
                        strokeWidth="0.03"
                      />
                    )
                  }),
                )}

                {[0, 1, 2, 3].map((c) => {
                  const pts = [rotP(6, 6, c), rotP(6, 9, c), [7.5, 7.5] as [number, number]]
                  return <polygon key={c} points={pts.map((p) => p.join(',')).join(' ')} fill={`url(#ly${c})`} stroke="#fff" strokeWidth="0.06" />
                })}
                <circle cx="7.5" cy="7.5" r="0.55" fill="url(#lcenter)" stroke="#fff" strokeWidth="0.06" />
                <text x="7.5" y="7.78" textAnchor="middle" fontSize="0.7" fill="#7c4a03">
                  ★
                </text>
              </g>

              {/* move previews (screen space) */}
              {previews.map((pv) => (
                <g key={pv.key} pointerEvents="none">
                  {pv.trail.map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r="0.11" fill="#fde047" opacity={0.35 + (0.5 * (i + 1)) / (pv.trail.length + 1)} />
                  ))}
                  <circle cx={pv.dest[0]} cy={pv.dest[1]} r="0.42" fill="rgba(253,224,71,0.25)" stroke="#fde047" strokeWidth="0.08">
                    <animate attributeName="r" values="0.32;0.48;0.32" dur="1s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="1;0.55;1" dur="1s" repeatCount="indefinite" />
                  </circle>
                </g>
              ))}

              {/* pawns (screen space; transform written by the animator) */}
              {ordered.map((t) => {
                const movable = !isSpec && t.seat === mySeat && legalKeys.has('t' + t.i)
                return (
                  <g
                    key={t.key}
                    ref={(el) => {
                      nodes.current[t.key] = el
                      if (el && !el.getAttribute('transform')) {
                        const p = cur.current[t.key] || { x: t.x, y: t.y, s: t.s }
                        el.setAttribute('transform', `translate(${p.x} ${p.y + FOOT}) scale(${p.s})`)
                      }
                    }}
                    style={{ cursor: movable ? 'pointer' : 'default' }}
                    onClick={
                      movable
                        ? () => {
                            sfx.tap()
                            haptic(10)
                            onMove('t' + t.i)
                          }
                        : undefined
                    }
                  >
                    {movable && (
                      <>
                        <ellipse cx="0" cy="0" rx="0.5" ry="0.2" fill="rgba(253,224,71,0.35)" stroke="#fde047" strokeWidth="0.07">
                          <animate attributeName="rx" values="0.42;0.6;0.42" dur="0.9s" repeatCount="indefinite" />
                          <animate attributeName="ry" values="0.17;0.24;0.17" dur="0.9s" repeatCount="indefinite" />
                        </ellipse>
                        <circle cx="0" cy="-0.5" r="0.62" fill="none" stroke="#fde047" strokeWidth="0.05">
                          <animate attributeName="stroke-opacity" values="0.2;0.85;0.2" dur="0.9s" repeatCount="indefinite" />
                        </circle>
                      </>
                    )}
                    <Pawn color={t.color} />
                    {/* generous invisible hit area */}
                    <circle cx="0" cy="-0.45" r="0.62" fill="transparent" />
                  </g>
                )
              })}

              {/* effects */}
              {fx.map((f) =>
                f.kind === 'burst' ? (
                  <g key={f.id} transform={`translate(${f.x} ${f.y})`} pointerEvents="none">
                    <circle r="0.2" fill="none" stroke={f.color} strokeWidth="0.12">
                      <animate attributeName="r" from="0.2" to="1.3" dur="0.55s" fill="freeze" />
                      <animate attributeName="opacity" from="1" to="0" dur="0.55s" fill="freeze" />
                    </circle>
                    {Array.from({ length: 10 }, (_, i) => {
                      const a = (i / 10) * Math.PI * 2
                      return (
                        <circle
                          key={i}
                          r="0.11"
                          fill={i % 2 ? '#fde047' : f.color}
                          className="ludo-particle"
                          style={{ ['--dx' as any]: `${Math.cos(a) * 1.2}px`, ['--dy' as any]: `${Math.sin(a) * 1.2}px` }}
                        />
                      )
                    })}
                  </g>
                ) : (
                  <g key={f.id} transform={`translate(${f.x} ${f.y})`} pointerEvents="none">
                    <circle r="0.4" fill={f.color} opacity="0.5">
                      <animate attributeName="r" from="0.3" to="2" dur="0.8s" fill="freeze" />
                      <animate attributeName="opacity" from="0.6" to="0" dur="0.8s" fill="freeze" />
                    </circle>
                    {Array.from({ length: 8 }, (_, i) => {
                      const a = (i / 8) * Math.PI * 2
                      return (
                        <polygon
                          key={i}
                          points="0,-0.22 0.06,-0.06 0.22,0 0.06,0.06 0,0.22 -0.06,0.06 -0.22,0 -0.06,-0.06"
                          fill={i % 2 ? '#fff7c2' : '#fde047'}
                          className="ludo-sparkle"
                          style={{ ['--dx' as any]: `${Math.cos(a) * 1.6}px`, ['--dy' as any]: `${Math.sin(a) * 1.6}px`, animationDelay: `${(i % 3) * 0.06}s` }}
                        />
                      )
                    })}
                  </g>
                ),
              )}
            </svg>
          </div>
        </div>
      </div>

      <div className="flex w-full items-end justify-between px-1">
        {seatBlock(3)}
        <div className="flex flex-col items-center gap-1.5 pb-1">
          <Dice
            value={v.dice}
            rollId={v.rollId}
            size={54}
            glow={!isSpec && canRoll}
            ring={u.status === 'playing' ? turnColor : undefined}
            onClick={!isSpec && canRoll ? () => onMove('roll') : undefined}
          />
          {!isSpec && canRoll && <span className="gc-gold-text text-[10px] font-black uppercase tracking-widest">Tap to roll</span>}
        </div>
        {seatBlock(2)}
      </div>
      <div className="mt-1 h-5 text-center text-xs font-bold text-yellow-200">{statusText}</div>
    </div>
  )
}
