import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { BoardProps } from './types'
import { SEAT_COLORS } from '../ui'
import { sfx, haptic } from '../sfx'
import './jakaro.css'

const COLORS = SEAT_COLORS.jakaro
const DARK = ['#7f1d1d', '#1e3a8a', '#854d0e', '#14532d']
const SUIT: Record<string, string> = { S: '♠', H: '♥', D: '♦', C: '♣', X: '★' }
const RED = new Set(['H', 'D'])
const LOOP = 76
const EMPTY_MARBLES = [0, 1, 2, 3].map(() => [-1, -1, -1, -1])

type Pt = [number, number]

/** rotate (x,y) by s quarter turns: bottom side → right → top → left */
function rot(x: number, y: number, s: number): Pt {
  let px = x, py = y
  for (let i = 0; i < ((s % 4) + 4) % 4; i++) {
    const nx = py
    py = 100 - px
    px = nx
  }
  return [px, py]
}

/* Octagon board. Four arms point at the diagonals; each player sits between two of them.
 * A seat's 19 holes: 0 (start) → 7 inward along the arm on its left, 8 → 14 outward along the arm on its
 * right, 15 → 18 across that arm's end. The home lane runs down the middle of the start arm. */
const G = 4.6 // distance between neighbouring holes
const ARM = 2.5 * G // half the width of an arm

/** Bottom player's start arm: `a` = distance from the centre along the arm, `o` = offset towards the player. */
const armPoint = (a: number, o: number): Pt => [50 + (o - a) * Math.SQRT1_2, 50 + (o + a) * Math.SQRT1_2]
const mirror = ([x, y]: Pt): Pt => [100 - x, y]

/** Hole t (0..18) of the bottom player; `out` pushes it away from the track (for the numbers). */
function trackPoint(t: number, out = 0): Pt {
  if (t === 7) return [50, 50 + (ARM + ARM) * Math.SQRT1_2 + out]
  if (t < 7) return armPoint(ARM + (7 - t) * G, ARM + out)
  if (t < 15) return mirror(trackPoint(14 - t, out))
  return mirror(armPoint(ARM + 7 * G + out, (16.5 - t) * G))
}

function loopPoint(j: number): Pt {
  return rot(...trackPoint(j % 19), Math.floor(j / 19))
}

const BASE: Pt[] = [[50, 73], [45.2, 77.8], [54.8, 77.8], [50, 82.6]]
const homePoint = (seat: number, k: number) => rot(...armPoint(ARM + 5.8 * G - k * G, 0), seat)

function marblePoint(seat: number, p: number, i: number): Pt {
  if (p < 0) return rot(BASE[i][0], BASE[i][1], seat)
  if (p < LOOP) return loopPoint((seat * 19 + p) % LOOP)
  return homePoint(seat, p - LOOP)
}

/** Waypoints a marble travels from progress a to b (step-by-step along the track when possible). */
function marblePath(seat: number, i: number, a: number, b: number): Pt[] {
  const end = marblePoint(seat, b, i)
  if (a < 0 || b < 0) return [end]
  const pts: Pt[] = []
  if (b > a && b - a <= 13) {
    for (let q = a + 1; q <= b; q++) pts.push(marblePoint(seat, q, i))
    return pts
  }
  const back = (a - b + LOOP) % LOOP
  if (a < LOOP && b < LOOP && back > 0 && back <= 4) {
    for (let k = 1; k <= back; k++) pts.push(marblePoint(seat, (a - k + LOOP) % LOOP, i))
    return pts
  }
  return [end] // swap / teleport
}

const reducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// ------------------------------------------------------------------ cards

/** What each rank does, drawn large on the card. */
const Face: React.FC<{ rank: string; w: number }> = ({ rank, w }) => {
  const dot = <i className="jk-dot" style={{ width: w * 0.17, height: w * 0.17 }} />
  const big = (s: string, size = 0.42) => <span style={{ fontSize: w * size }}>{s}</span>
  const split = (top: React.ReactNode, bottom: React.ReactNode) => (
    <span className="flex w-full flex-col items-center gap-[2px]">
      <span className="flex items-center gap-[2px]">{top}</span>
      <span className="h-[1.5px] w-3/4 bg-current opacity-40" />
      <span className="flex items-center gap-[2px]">{bottom}</span>
    </span>
  )
  switch (rank) {
    case 'A':
      return split(<>{big('+', 0.28)}{dot}</>, big('1 | 11', 0.23))
    case 'K':
      return split(<>{big('+', 0.28)}{dot}</>, big('+13', 0.28))
    case 'J':
      return split(<>{dot}{big('⇄', 0.28)}{dot}</>, big('+11', 0.28))
    case '10':
      return split(big('+10', 0.28), <span style={{ fontSize: w * 0.24 }}>👤🚫</span>)
    case '7':
      return split(big('+7', 0.28), <>{dot}{big('+', 0.22)}{dot}</>)
    case '5':
      return split(big('+5', 0.32), big('ANY', 0.2))
    case '4':
      return big('−4', 0.5)
    case 'Q':
      return big('+12')
    default:
      return big(`+${rank}`, 0.5)
  }
}

export const PlayingCard: React.FC<{
  rank: string
  suit: string
  w?: number
  selected?: boolean
  glow?: boolean
  dim?: boolean
  onClick?: () => void
}> = ({ rank, suit, w = 54, selected, glow, dim, onClick }) => {
  const joker = rank === 'JK'
  const corner = Math.max(8, w * 0.22)
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      aria-label={joker ? 'Joker' : `${rank} ${SUIT[suit]}`}
      className={`jk-card relative block shrink-0 overflow-hidden ${joker ? 'jk-joker' : ''} ${selected ? 'jk-card-sel' : glow ? 'jk-card-glow' : ''} ${
        dim ? 'brightness-[.6]' : ''
      } ${onClick ? 'cursor-pointer' : 'cursor-default'}`}
      style={{ width: w, height: w * 1.4, borderRadius: w * 0.1, color: RED.has(suit) ? '#b91c1c' : '#23262f' }}
    >
      <span className="absolute left-[4px] top-[3px] text-center font-black leading-none" style={{ fontSize: joker ? w * 0.17 : corner }}>
        {joker ? 'JOKER' : rank}
        {!joker && <span className="block" style={{ fontSize: corner * 0.8 }}>{SUIT[suit]}</span>}
      </span>
      <span className="absolute inset-x-0 bottom-0 top-[24%] flex items-center justify-center font-black leading-none">
        {joker ? <span style={{ fontSize: w * 0.5 }}>🃏</span> : <Face rank={rank} w={w} />}
      </span>
    </button>
  )
}

const CardBack: React.FC<{ w?: number }> = ({ w = 18 }) => (
  <span className="jk-back" style={{ width: w, height: w * 1.4, borderRadius: Math.max(2, w * 0.14) }} />
)

interface Flyer {
  id: number
  x0: number
  y0: number
  x1: number
  y1: number
  delay: number
  dur: number
  r0: number
  r1: number
  s0: number
  s1: number
  w: number
  face?: { rank: string; suit: string }
  flip?: boolean
}

interface PileCard {
  key: number
  rank: string
  suit: string
  seat: number
  rot: number
  burn?: boolean
  fresh?: boolean
}

interface MarbleAnim {
  pts: Pt[]
  t0: number
  step: number
  stepped: number
  hop: number
  steps: boolean
}

// ------------------------------------------------------------------ board

export const JakaroBoard: React.FC<BoardProps> = ({ u, onMove, renderSeat, toast, spectator }) => {
  const v = u.view || {}
  const isSpec = !!spectator || u.mySeat < 0
  const mySeat = isSpec ? 0 : u.mySeat
  const legal: any[] = useMemo(() => (isSpec ? [] : u.legal || []), [isSpec, u.legal])
  const marbles: number[][] = v.marbles || EMPTY_MARBLES
  const handCounts: number[] = v.handCounts || [0, 0, 0, 0]
  const myTurn = !isSpec && u.status === 'playing' && u.turnSeat === mySeat

  const [card, setCard] = useState<number | null>(null)
  const [marble, setMarble] = useState<string | null>(null)

  const rootRef = useRef<HTMLDivElement>(null)
  const deckRef = useRef<HTMLDivElement>(null)
  const pileRef = useRef<HTMLDivElement>(null)
  const handRef = useRef<HTMLDivElement>(null)
  const seatRefs = useRef<(HTMLDivElement | null)[]>([null, null, null, null]) // by screen offset: 0 bottom, 1 right, 2 top, 3 left
  const cardEls = useRef<Record<number, HTMLElement | null>>({})
  const playFrom = useRef<{ x: number; y: number } | null>(null)

  const timers = useRef<number[]>([])
  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }, [])
  useEffect(() => () => timers.current.forEach((t) => clearTimeout(t)), [])

  const offsetOf = (s: number) => (s - mySeat + 4) % 4
  const pos = (o: number) => (mySeat + o) % 4

  const relCenter = (el: Element | null | undefined) => {
    const root = rootRef.current
    if (!root || !el) return null
    const r = el.getBoundingClientRect()
    const R = root.getBoundingClientRect()
    return { x: r.left + r.width / 2 - R.left, y: r.top + r.height / 2 - R.top }
  }

  // ---------------------------------------------------------------- flying cards
  const [flyers, setFlyers] = useState<Flyer[]>([])
  const flyId = useRef(0)
  const addFlyers = (list: Omit<Flyer, 'id'>[]) => {
    if (!list.length) return
    const withIds = list.map((f) => ({ ...f, id: ++flyId.current }))
    const ids = new Set(withIds.map((f) => f.id))
    setFlyers((p) => [...p, ...withIds])
    const end = Math.max(...list.map((f) => f.delay + f.dur))
    later(() => setFlyers((p) => p.filter((f) => !ids.has(f.id))), end + 80)
  }

  const [pile, setPile] = useState<PileCard[]>(() =>
    v.lastCard ? [{ key: 0, rank: v.lastCard.rank, suit: v.lastCard.suit, seat: v.lastCard.seat, rot: -6 }] : [],
  )
  const [dealAnim, setDealAnim] = useState<{ id: number; delays: Record<number, number> } | null>(null)
  const prevHandSum = useRef(0)

  useEffect(() => {
    setCard(null)
    setMarble(null)
    const rm = reducedMotion()
    let dealStart = 150

    for (const e of u.events || []) {
      if (e.type === 'capture') {
        if (isSpec) toast('Knocked home! 💥')
        else {
          const victimTeam = e.victim % 2 === mySeat % 2
          toast(victimTeam ? `${e.victim === mySeat ? 'Your' : 'Partner’s'} marble was knocked home 😱` : 'Knocked home! 💥')
        }
      }
      if (e.forced) toast(e.seat === mySeat && !isSpec ? 'You lost a card and your turn' : `${u.players[e.seat]?.name || 'Player'} loses a card and the turn`)
      if (e.type === 'deal') toast('New cards dealt 🃏')
      if (e.card && e.type !== 'deal') {
        const c = e.card
        const burn = e.type === 'burn'
        const mine = !isSpec && e.seat === mySeat
        const to = relCenter(pileRef.current)
        const from = mine && playFrom.current ? playFrom.current : relCenter(mine ? handRef.current : seatRefs.current[offsetOf(e.seat)])
        const r1 = Math.round(Math.random() * 28 - 14)
        const pc: PileCard = { key: Date.now() + Math.random(), rank: c.rank, suit: c.suit, seat: e.seat, rot: r1, burn, fresh: true }
        if (!rm && from && to) {
          const dur = 440
          addFlyers([
            { x0: from.x, y0: from.y, x1: to.x, y1: to.y, delay: 0, dur, r0: -offsetOf(e.seat) * 90, r1, s0: mine ? 1.1 : 0.55, s1: 1, w: 32, face: c, flip: !mine },
          ])
          sfx.card()
          later(() => {
            setPile((p) => [...p.slice(-2).map((x) => ({ ...x, fresh: false })), pc])
            sfx.place()
          }, dur)
          dealStart = dur + 200
        } else {
          setPile((p) => [...p.slice(-2).map((x) => ({ ...x, fresh: false })), pc])
        }
        playFrom.current = null
      }
    }

    // deal animation: hands grew → cards fly from the deck to every seat
    const sum = handCounts.reduce((a, b) => a + b, 0)
    if (sum > prevHandSum.current && !rm) {
      const deck = relCenter(deckRef.current)
      if (deck) {
        const dealer = typeof v.dealer === 'number' ? v.dealer : 3
        const myHand = (v.myHand || []) as { id: number }[]
        const maxR = Math.max(...handCounts)
        const list: Omit<Flyer, 'id'>[] = []
        const delays: Record<number, number> = {}
        const STAG = 70, DUR = 380
        let idx = 0
        for (let r = 0; r < maxR; r++) {
          for (let j = 0; j < 4; j++) {
            const s = (dealer + 1 + j) % 4
            if (r >= handCounts[s]) continue
            const isMe = !isSpec && s === mySeat
            const target = relCenter(isMe ? handRef.current : seatRefs.current[offsetOf(s)])
            const delay = dealStart + idx * STAG
            if (target) {
              list.push({
                x0: deck.x, y0: deck.y, x1: target.x, y1: target.y, delay, dur: DUR,
                r0: 0, r1: -offsetOf(s) * 90 + Math.round(Math.random() * 16 - 8), s0: 0.9, s1: isMe ? 1.3 : 0.55, w: 30,
              })
            }
            if (isMe && myHand[r]) delays[myHand[r].id] = delay + DUR - 60
            later(() => sfx.card(), delay)
            idx++
          }
        }
        addFlyers(list)
        setDealAnim({ id: Date.now(), delays })
        later(() => setDealAnim(null), dealStart + idx * STAG + DUR + 500)
      }
    }
    prevHandSum.current = sum
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [u.seq])

  // ---------------------------------------------------------------- marble animation (rAF, transforms only)
  const gRefs = useRef<Record<string, SVGGElement | null>>({})
  const disp = useRef<Record<string, Pt>>({})
  const anims = useRef<Record<string, MarbleAnim>>({})
  const prevSig = useRef('')
  const prevArr = useRef<number[][] | null>(null)
  const raf = useRef(0)
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number; color: string }[]>([])

  const tick = useCallback(() => {
    const now = performance.now()
    let active = false
    for (const key of Object.keys(anims.current)) {
      const a = anims.current[key]
      const el = gRefs.current[key]
      const elapsed = now - a.t0
      if (elapsed < 0) {
        active = true
        continue
      }
      const segs = a.pts.length - 1
      const f = elapsed / a.step
      if (f >= segs) {
        const p = a.pts[segs]
        disp.current[key] = p
        el?.setAttribute('transform', `translate(${p[0]} ${p[1]})`)
        delete anims.current[key]
        continue
      }
      active = true
      const i = Math.floor(f)
      const t = f - i
      if (a.steps && i > a.stepped) {
        a.stepped = i
        sfx.step()
      }
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
      const [x0, y0] = a.pts[i]
      const [x1, y1] = a.pts[i + 1]
      const x = x0 + (x1 - x0) * e
      const y = y0 + (y1 - y0) * e
      const sc = 1 + a.hop * Math.sin(Math.PI * t)
      disp.current[key] = [x, y]
      el?.setAttribute('transform', `translate(${x} ${y}) scale(${sc})`)
    }
    raf.current = active ? requestAnimationFrame(tick) : 0
  }, [])
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  useLayoutEffect(() => {
    const sig = JSON.stringify(marbles)
    if (sig !== prevSig.current) {
      const prev = prevArr.current
      if (prev && !reducedMotion()) {
        const now = performance.now()
        let moverDur = 0
        const victims: { key: string; s: number; start: Pt; end: Pt }[] = []
        marbles.forEach((arr, s) =>
          arr.forEach((b, i) => {
            const a = prev[s]?.[i]
            if (a === undefined || a === b) return
            const key = `${s}.${i}`
            const start = disp.current[key] || marblePoint(s, a, i)
            if (b < 0 && a >= 0) {
              victims.push({ key, s, start, end: marblePoint(s, b, i) })
              return
            }
            const path = marblePath(s, i, a, b)
            const steps = path.length > 1
            const step = steps ? 105 : 430
            anims.current[key] = { pts: [start, ...path], t0: now, step, stepped: -1, hop: steps ? 0.2 : 0.35, steps }
            moverDur = Math.max(moverDur, step * path.length)
            if (!steps && a < 0) later(() => sfx.place(), step)
          }),
        )
        victims.forEach((vc) => {
          anims.current[vc.key] = { pts: [vc.start, vc.end], t0: now + moverDur, step: 560, stepped: -1, hop: 0.7, steps: false }
          later(() => {
            sfx.capture()
            const id = Date.now() + Math.random()
            setBursts((b) => [...b, { id, x: vc.start[0], y: vc.start[1], color: COLORS[vc.s] }])
            later(() => setBursts((b) => b.filter((x) => x.id !== id)), 800)
          }, moverDur)
        })
        if (!raf.current && Object.keys(anims.current).length) raf.current = requestAnimationFrame(tick)
      } else {
        anims.current = {}
      }
      prevSig.current = sig
      prevArr.current = marbles.map((a) => a.slice())
    }
    // park idle marbles on their cells
    marbles.forEach((arr, s) =>
      arr.forEach((p, i) => {
        const key = `${s}.${i}`
        if (anims.current[key]) return
        const pt = marblePoint(s, p, i)
        disp.current[key] = pt
        gRefs.current[key]?.setAttribute('transform', `translate(${pt[0]} ${pt[1]})`)
      }),
    )
  })

  // ---------------------------------------------------------------- move selection
  const onlyBurn = legal.length > 0 && legal.every((m) => m.kind === 'burn')
  const cardHasMoves = useMemo(() => {
    const s = new Set<number>()
    legal.forEach((m) => m.kind !== 'burn' && s.add(m.card))
    return s
  }, [legal])

  const cardOptions = useMemo(() => legal.filter((m) => m.card === card), [legal, card])
  const filtered = useMemo(
    () => cardOptions.filter((m) => !marble || (m.marbles?.[0] && `${m.marbles[0].seat}.${m.marbles[0].i}` === marble)),
    [cardOptions, marble],
  )
  const selectable = useMemo(() => {
    const s = new Set<string>()
    cardOptions.forEach((m) => m.marbles?.[0] && s.add(`${m.marbles[0].seat}.${m.marbles[0].i}`))
    return s
  }, [cardOptions])
  const involved = useMemo(() => {
    const s = new Set<string>()
    filtered.forEach((m) => (m.marbles || []).forEach((x: any) => s.add(`${x.seat}.${x.i}`)))
    return s
  }, [filtered])

  const play = (m: any) => {
    const p = relCenter(cardEls.current[m.card])
    if (p) playFrom.current = p
    haptic(10)
    onMove(m.key)
  }

  const tapCard = (id: number) => {
    sfx.tap()
    if (card === id) {
      setCard(null)
      setMarble(null)
      return
    }
    const opts = legal.filter((m) => m.card === id)
    if (!opts.length) return
    if (opts.length === 1 && opts[0].kind === 'burn') {
      play(opts[0])
      return
    }
    setCard(id)
    setMarble(null)
  }

  const tapMarble = (key: string) => {
    if (card === null || !selectable.has(key)) return
    const opts = cardOptions.filter((m) => m.marbles?.[0] && `${m.marbles[0].seat}.${m.marbles[0].i}` === key)
    if (opts.length === 1) {
      play(opts[0])
      return
    }
    sfx.tap()
    setMarble(marble === key ? null : key)
  }

  const describe = (m: any) => {
    const dots = (m.marbles || []).map((x: any, idx: number) => (
      <span key={idx} className="inline-flex items-center">
        {idx > 0 && <span className="mx-0.5 opacity-70">{m.kind === 'swap' ? '⇄' : '+'}</span>}
        <span
          className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-white/80 text-[9px] font-black text-white"
          style={{ background: COLORS[x.seat] }}
        >
          {x.i + 1}
        </span>
      </span>
    ))
    return (
      <span className="flex items-center gap-1.5">
        <span>{m.label}</span>
        {dots}
      </span>
    )
  }

  // ---------------------------------------------------------------- turn spotlight
  const spotAngle = useRef(0)
  if (u.status === 'playing' && typeof u.turnSeat === 'number') {
    const target = -offsetOf(u.turnSeat) * 90
    const cur = spotAngle.current
    const diff = ((((target - cur) % 360) + 540) % 360) - 180
    spotAngle.current = cur + diff
  }

  const hand = (isSpec ? [] : v.myHand || []) as { id: number; rank: string; suit: string }[]
  const handBadge = (s: number) => (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {Array.from({ length: handCounts[s] || 0 }).map((_, i) => (
          <span key={i} style={{ marginLeft: i ? -4 : 0, transform: `rotate(${(i - ((handCounts[s] || 1) - 1) / 2) * 8}deg)` }}>
            <CardBack w={10} />
          </span>
        ))}
      </div>
      {isSpec ? (
        <span className="rounded-full bg-black/45 px-1.5 text-[9px] font-black text-white/90">Team {s % 2 === 0 ? 'A' : 'B'}</span>
      ) : (
        s % 2 === mySeat % 2 &&
        s !== mySeat && <span className="rounded-full bg-emerald-500 px-1.5 text-[9px] font-black text-white shadow">PARTNER</span>
      )}
    </div>
  )

  const statusText = (() => {
    if (u.status !== 'playing') return ''
    const turnName = u.players[u.turnSeat ?? 0]?.name || 'Player'
    if (isSpec || u.turnSeat !== mySeat) return `${turnName} is playing…`
    if (onlyBurn) return 'No playable card — tap one to burn it'
    if (card === null) return v.controls != null && v.controls !== mySeat ? 'Your marbles are home! Play for your partner' : 'Pick a card'
    if (selectable.size > 1 && !marble) return 'Tap a glowing marble or choose below'
    return 'Choose a move'
  })()

  const cw = 58
  const pileTop = pile[pile.length - 1]

  return (
    <div ref={rootRef} className="relative flex min-h-0 flex-1 flex-col overflow-hidden px-1 py-1">
      <div ref={deckRef} className="absolute right-2 top-0 z-20" aria-label={`${v.deckCount ?? 0} cards in the deck`}>
        <CardBack w={26} />
        <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full bg-black/75 px-1.5 text-[9px] font-black text-yellow-300">{v.deckCount ?? 0}</span>
      </div>
      {/* table: the side seats sit in the corners the octagon leaves free */}
      <div className="relative flex min-h-0 flex-1 flex-col items-center [justify-content:safe_center]">
        <div ref={(el) => { seatRefs.current[2] = el }} className="relative z-10 shrink-0">{renderSeat(pos(2), { compact: true, inline: true, badge: handBadge(pos(2)) })}</div>
        <div ref={(el) => { seatRefs.current[3] = el }} className="jk-side left-0">{renderSeat(pos(3), { compact: true, badge: handBadge(pos(3)) })}</div>
        <div ref={(el) => { seatRefs.current[1] = el }} className="jk-side right-0">{renderSeat(pos(1), { compact: true, badge: handBadge(pos(1)) })}</div>

        <div className="jk-board relative mx-auto aspect-square shrink-0">
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
            <defs>
              {COLORS.map((c, i) => (
                <radialGradient key={i} id={`mb${i}`} cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="40%" stopColor={c} />
                  <stop offset="100%" stopColor={DARK[i]} />
                </radialGradient>
              ))}
            </defs>

            {/* centre ring: the arc points at the player whose turn it is */}
            <circle cx="50" cy="50" r="13.2" fill="rgba(255,240,205,0.35)" stroke="#8a6a45" strokeOpacity="0.45" strokeWidth="1.2" />
            {typeof u.turnSeat === 'number' && u.status === 'playing' && (
              <g className="jk-arc" style={{ transform: `rotate(${spotAngle.current}deg)` }}>
                <path d="M 41.4 60 A 13.2 13.2 0 0 0 58.6 60" fill="none" stroke={COLORS[u.turnSeat]} strokeWidth="2" strokeLinecap="round" />
              </g>
            )}

            <g transform={`rotate(${90 * mySeat} 50 50)`}>
              {/* trays under the waiting marbles */}
              {[0, 1, 2, 3].map((s) => {
                const [x, y] = rot(50, 77.8, s)
                return <rect key={s} x={x - 6.6} y={y - 6.6} width="13.2" height="13.2" rx="2.4" fill="#6b4a35" opacity="0.6" transform={`rotate(45 ${x} ${y})`} />
              })}
              {/* loop holes */}
              {Array.from({ length: LOOP }, (_, j) => {
                const [x, y] = loopPoint(j)
                const startSeat = j % 19 === 0 ? j / 19 : -1
                return startSeat >= 0 ? (
                  <g key={j}>
                    <circle cx={x} cy={y} r="2.6" fill={COLORS[startSeat]} opacity="0.35" />
                    <circle cx={x} cy={y} r="1.9" fill={COLORS[startSeat]} stroke="#fff" strokeWidth="0.45" />
                  </g>
                ) : (
                  <circle key={j} cx={x} cy={y} r="1.65" fill="#5d2a1c" stroke="#3e180e" strokeWidth="0.35" />
                )
              })}
              {/* home lanes + bases */}
              {[0, 1, 2, 3].map((s) => (
                <g key={s}>
                  {[0, 1, 2, 3].map((k) => {
                    const [x, y] = homePoint(s, k)
                    return <circle key={k} cx={x} cy={y} r="1.75" fill={DARK[s]} stroke={COLORS[s]} strokeWidth="0.9" />
                  })}
                  {BASE.map(([bx, by], i) => {
                    const [x, y] = rot(bx, by, s)
                    return <circle key={i} cx={x} cy={y} r="2.4" fill="#4a1f14" stroke="#33130b" strokeWidth="0.4" />
                  })}
                </g>
              ))}

              {/* marbles (positioned imperatively by the animation loop) */}
              {marbles.map((arr, s) =>
                arr.map((_p, i) => {
                  const key = `${s}.${i}`
                  const canTap = card !== null && selectable.has(key)
                  const hi = card !== null && involved.has(key)
                  return (
                    <g
                      key={key}
                      ref={(el) => {
                        gRefs.current[key] = el
                      }}
                      style={{ cursor: canTap ? 'pointer' : 'default' }}
                      onClick={canTap ? () => tapMarble(key) : undefined}
                    >
                      {(canTap || hi) && (
                        <circle r="3.4" fill="none" stroke={marble === key ? '#4ade80' : '#fde047'} strokeWidth="0.7">
                          <animate attributeName="r" values="2.8;3.9;2.8" dur="1s" repeatCount="indefinite" />
                        </circle>
                      )}
                      {canTap && <circle r="4.2" fill="transparent" />}
                      <ellipse cx="0.3" cy="1.4" rx="2.1" ry="0.9" fill="rgba(0,0,0,0.35)" />
                      <circle r="2.25" fill={`url(#mb${s})`} stroke="rgba(0,0,0,0.35)" strokeWidth="0.25" />
                      <circle cx="-0.7" cy="-0.8" r="0.6" fill="rgba(255,255,255,0.75)" />
                      {hi && (
                        <text y="0.85" textAnchor="middle" fontSize="2.6" fontWeight="900" fill="#fff" stroke="#000" strokeWidth="0.5" paintOrder="stroke" transform={`rotate(${-90 * mySeat})`} style={{ pointerEvents: 'none' }}>
                          {i + 1}
                        </text>
                      )}
                    </g>
                  )
                }),
              )}

              {/* capture bursts */}
              {bursts.map((b) => (
                <g key={b.id} transform={`translate(${b.x} ${b.y})`} style={{ pointerEvents: 'none' }}>
                  <circle r="2" fill="none" stroke={b.color} strokeWidth="0.9">
                    <animate attributeName="r" from="2" to="9" dur="0.6s" fill="freeze" />
                    <animate attributeName="opacity" from="1" to="0" dur="0.6s" fill="freeze" />
                  </circle>
                  {Array.from({ length: 8 }, (_, k) => {
                    const ang = (k * Math.PI) / 4
                    return (
                      <circle key={k} r="0.9" fill={k % 2 ? '#fde047' : b.color}>
                        <animate attributeName="cx" from="0" to={Math.cos(ang) * 8} dur="0.6s" fill="freeze" />
                        <animate attributeName="cy" from="0" to={Math.sin(ang) * 8} dur="0.6s" fill="freeze" />
                        <animate attributeName="opacity" from="1" to="0" dur="0.6s" fill="freeze" />
                      </circle>
                    )
                  })}
                </g>
              ))}
            </g>
          </svg>

          {/* discard pile */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div ref={pileRef} className="relative" style={{ width: 32, height: 45 }}>
              {pile.map((p) => (
                <div
                  key={p.key}
                  className={`absolute inset-0 ${p.fresh ? (p.burn ? 'jk-burn' : 'jk-land') : p.burn ? 'jk-burnt' : ''}`}
                  style={{ transform: `rotate(${p.rot}deg)` }}
                >
                  <PlayingCard rank={p.rank} suit={p.suit} w={32} />
                </div>
              ))}
              {pileTop && (
                <span
                  className="absolute -bottom-2 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border border-white shadow"
                  style={{ background: COLORS[pileTop.seat] }}
                />
              )}
            </div>
          </div>

        </div>
      </div>

      {/* move options / status */}
      <div className="min-h-[34px] shrink-0 px-2 pt-1">
        {card !== null && filtered.length > 0 ? (
          <div className="gc-slide-up gc-scroll-x flex gap-1.5 overflow-x-auto pb-1">
            {filtered.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => play(m)}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-black ${m.kind === 'burn' ? 'jk-chip-burn' : 'jk-chip'}`}
              >
                {describe(m)}
              </button>
            ))}
          </div>
        ) : (
          <div className="py-1 text-center text-xs font-bold text-yellow-200">{statusText}</div>
        )}
      </div>

      {/* me + my cards in a row */}
      <div className="flex shrink-0 flex-col items-center">
        <div ref={(el) => { seatRefs.current[0] = el }}>
          {renderSeat(pos(0), { compact: true, inline: true, badge: isSpec ? handBadge(pos(0)) : undefined })}
        </div>
        <div ref={handRef} className="relative flex w-full items-end justify-center gap-1.5 pt-2" style={{ minHeight: isSpec ? 0 : cw * 1.4 + 8 }}>
          {hand.map((c) => {
            const usable = myTurn && (cardHasMoves.has(c.id) || onlyBurn)
            const delay = dealAnim?.delays[c.id]
            return (
              <div
                key={c.id}
                style={{ zIndex: card === c.id ? 30 : undefined }}
              >
                <div
                  key={delay !== undefined ? `d${dealAnim?.id}` : 'idle'}
                  ref={(el) => {
                    cardEls.current[c.id] = el
                  }}
                  className={delay !== undefined ? 'jk-hand-in' : ''}
                  style={delay !== undefined ? { animationDelay: `${delay}ms` } : undefined}
                >
                  <PlayingCard
                    rank={c.rank}
                    suit={c.suit}
                    w={cw}
                    selected={card === c.id}
                    glow={usable && card === null}
                    dim={!usable}
                    onClick={usable ? () => tapCard(c.id) : undefined}
                  />
                </div>
              </div>
            )
          })}
          {!isSpec && hand.length === 0 && <span className="pb-6 text-xs text-white/50">Waiting for the next deal…</span>}
        </div>
      </div>

      {/* flying cards layer */}
      {flyers.map((f) => (
        <div
          key={f.id}
          className="jk-flyer"
          style={
            {
              left: f.x0,
              top: f.y0,
              '--dx': `${f.x1 - f.x0}px`,
              '--dy': `${f.y1 - f.y0}px`,
              '--r0': `${f.r0}deg`,
              '--r1': `${f.r1}deg`,
              '--s0': f.s0,
              '--s1': f.s1,
              '--dur': `${f.dur}ms`,
              '--delay': `${f.delay}ms`,
            } as React.CSSProperties
          }
        >
          {f.face ? (
            f.flip ? (
              <div className="jk-flip-wrap" style={{ width: f.w, height: f.w * 1.4 }}>
                <div className="jk-flip-back">
                  <CardBack w={f.w} />
                </div>
                <div className="jk-flip-front">
                  <PlayingCard rank={f.face.rank} suit={f.face.suit} w={f.w} />
                </div>
              </div>
            ) : (
              <PlayingCard rank={f.face.rank} suit={f.face.suit} w={f.w} />
            )
          ) : (
            <CardBack w={f.w} />
          )}
        </div>
      ))}
    </div>
  )
}
