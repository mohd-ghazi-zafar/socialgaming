import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { CircleHelp, Maximize2, X } from 'lucide-react'
import type { BoardProps } from './types'
import { sfx, haptic } from '../sfx'
import { Avatar, GAME_META, TEAM_COLORS, TEAM_NAMES } from '../ui'
import './domino.css'

const PIP_POS: Record<number, [number, number][]> = {
  0: [],
  1: [[0.5, 0.5]],
  2: [[0.27, 0.27], [0.73, 0.73]],
  3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]],
  4: [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]],
  5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]],
  6: [[0.27, 0.22], [0.73, 0.22], [0.27, 0.5], [0.73, 0.5], [0.27, 0.78], [0.73, 0.78]],
}

/** A domino drawn horizontally (a | b) or vertically (a over b). `u` = size of one half. */
export const Tile: React.FC<{
  a: number
  b: number
  u: number
  vertical?: boolean
  glow?: boolean
  dim?: boolean
  selected?: boolean
  back?: boolean
  onClick?: () => void
}> = ({ a, b, u, vertical, glow, dim, selected, back, onClick }) => {
  const w = vertical ? u : u * 2
  const h = vertical ? u * 2 : u
  const ins = Math.max(0.6, u * 0.03)
  const half = (val: number, ox: number, oy: number) =>
    (PIP_POS[val] || []).map(([px, py], i) => (
      <circle key={`${ox}-${oy}-${i}`} cx={ox + px * u} cy={oy + py * u} r={u * 0.088} fill={dim ? '#15171f' : 'url(#dmPip) #2b3990'} />
    ))
  const r = u * 0.17
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      onClick={onClick}
      className={`block shrink-0 transition-all duration-200 ${onClick ? 'cursor-pointer' : ''} ${glow ? 'gc-glow' : ''}`}
      style={{ transform: selected ? 'translateY(-14px)' : undefined, overflow: 'visible' }}
    >
      {/* depth / drop shadow */}
      <rect x={ins} y={ins + u * 0.07} width={w - ins * 2} height={h - ins * 2} rx={r} fill={dim ? '#23252d' : '#3f8f5f'} />
      <rect
        x={ins}
        y={ins}
        width={w - ins * 2}
        height={h - ins * 2 - u * 0.04}
        rx={r}
        fill={back ? 'url(#dmBack) #16a34a' : dim ? 'url(#dmDark) #454854' : 'url(#dmIvory) #f0f5ff'}
        stroke={selected ? '#facc15' : back ? '#14532d' : dim ? '#2b2d36' : '#b9c3dc'}
        strokeWidth={selected ? 2.2 : 1}
      />
      {/* top bevel highlight */}
      <rect
        x={ins + r * 0.5}
        y={ins + u * 0.05}
        width={Math.max(1, w - ins * 2 - r)}
        height={Math.max(1, u * 0.06)}
        rx={u * 0.03}
        fill="#fff"
        opacity={back ? 0.25 : dim ? 0.12 : 0.75}
      />
      {!back && (
        <>
          {vertical ? (
            <line x1={u * 0.14} x2={u * 0.86} y1={u - u * 0.02} y2={u - u * 0.02} stroke="#8f8670" strokeWidth={Math.max(1, u * 0.035)} strokeLinecap="round" />
          ) : (
            <line y1={u * 0.14} y2={u * 0.84} x1={u} x2={u} stroke="#8f8670" strokeWidth={Math.max(1, u * 0.035)} strokeLinecap="round" />
          )}
          {half(a, 0, -u * 0.02)}
          {vertical ? half(b, 0, u - u * 0.04) : half(b, u, -u * 0.02)}
        </>
      )}
      {back && <circle cx={w / 2} cy={h / 2 - 1} r={Math.min(w, h) * 0.18} fill="#facc15" opacity="0.75" />}
    </svg>
  )
}

/* ------------------------------------------------------------------ snake layout
 * Computed in abstract units: one domino half = 1 unit, a normal tile = 2×1.
 * The first tile sits at the origin. The right branch runs +x, the left branch −x. When a branch
 * would cross the half-width bound B it turns 90° with one upright "corner" tile and comes back
 * on a new row (right branch snakes downward, left branch upward), so the two never overlap.
 * Doubles are placed crosswise, except as a corner or as the first tile of a new row.
 */

interface Seg {
  id: number
  l: number
  r: number
}
interface PT {
  id: number
  x: number
  y: number
  w: number
  h: number
  /** value on the top/left half */
  a: number
  /** value on the bottom/right half */
  b: number
  vertical: boolean
}

function placeBranch(tiles: { id: number; back: number; front: number }[], startX: number, s0: 1 | -1, vs: 1 | -1, B: number, out: PT[]) {
  let cx = startX
  let ly = 0
  let dir: number = s0
  let rowStart = false
  for (const t of tiles) {
    const cross = t.back === t.front && !rowStart
    const L = cross ? 1 : 2
    const fits = dir > 0 ? cx + L <= B : cx - L >= -B
    if (!fits) {
      // upright corner tile hanging off the end of the row
      out.push({
        id: t.id,
        x: dir > 0 ? cx : cx - 1,
        y: vs > 0 ? ly - 0.5 : ly - 1.5,
        w: 1,
        h: 2,
        vertical: true,
        a: vs > 0 ? t.back : t.front,
        b: vs > 0 ? t.front : t.back,
      })
      cx += dir
      ly += vs * 2
      dir = -dir
      rowStart = true
      continue
    }
    if (cross) out.push({ id: t.id, x: dir > 0 ? cx : cx - 1, y: ly - 1, w: 1, h: 2, vertical: true, a: t.back, b: t.back })
    else
      out.push({
        id: t.id,
        x: dir > 0 ? cx : cx - 2,
        y: ly - 0.5,
        w: 2,
        h: 1,
        vertical: false,
        a: dir > 0 ? t.back : t.front,
        b: dir > 0 ? t.front : t.back,
      })
    cx += dir * L
    rowStart = false
  }
}

function rowLayout(chain: Seg[], centerIdx: number, B: number): PT[] {
  const out: PT[] = []
  if (!chain.length) return out
  const ci = Math.max(0, Math.min(chain.length - 1, centerIdx))
  const c = chain[ci]
  let startR = 1
  let startL = -1
  if (c.l === c.r) {
    out.push({ id: c.id, x: -0.5, y: -1, w: 1, h: 2, vertical: true, a: c.l, b: c.r })
    startR = 0.5
    startL = -0.5
  } else out.push({ id: c.id, x: -1, y: -0.5, w: 2, h: 1, vertical: false, a: c.l, b: c.r })
  const right = chain.slice(ci + 1).map((t) => ({ id: t.id, back: t.l, front: t.r }))
  const left = chain
    .slice(0, ci)
    .reverse()
    .map((t) => ({ id: t.id, back: t.r, front: t.l }))
  placeBranch(right, startR, 1, 1, B, out)
  placeBranch(left, startL, -1, -1, B, out)
  return out
}

/**
 * The line of play runs vertically: lay the snake out in rows, then mirror it across the diagonal.
 * The first tile stands upright, the line grows up and down, and at the table edge it turns sideways
 * and comes back in the next column. (top/left ↔ left/top, so the a/b halves stay correct.)
 */
function snakeLayout(chain: Seg[], centerIdx: number, B: number): PT[] {
  return rowLayout(chain, centerIdx, B).map((p) => ({ ...p, x: p.y, y: p.x, w: p.h, h: p.w, vertical: !p.vertical }))
}

function bbox(pts: PT[]) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const p of pts) {
    x0 = Math.min(x0, p.x)
    y0 = Math.min(y0, p.y)
    x1 = Math.max(x1, p.x + p.w)
    y1 = Math.max(y1, p.y + p.h)
  }
  return { x0, y0, x1, y1 }
}

const boundCache = new Map<number, number>()
/** Pick the half-length that lets a long (≈23 tile) game fill a felt of this aspect ratio best. */
function chooseBound(aspect: number) {
  const key = Math.round(aspect * 20) / 20
  const hit = boundCache.get(key)
  if (hit) return hit
  const synth: Seg[] = Array.from({ length: 23 }, (_, i) => ({ id: i, l: (i * 3) % 7, r: (i * 3 + 1) % 7 }))
  let best = 4, bestScale = -1
  for (let B = 4; B <= 30; B++) {
    const b = bbox(snakeLayout(synth, 11, B))
    const scale = Math.min(key / (b.x1 - b.x0 + 2), 1 / (b.y1 - b.y0 + 2))
    if (scale > bestScale + 1e-9) {
      bestScale = scale
      best = B
    }
  }
  boundCache.set(key, best)
  return best
}

/* ------------------------------------------------------------------ board */

const UNIT = 40 // px per unit before view scaling
const TOP_RESERVE = 24 // round / tiles left on the felt
const BOTTOM_RESERVE = 38 // status line on the felt, above my tiles
const PAD = 8
const NONE: any[] = []

interface View {
  s: number
  tx: number
  ty: number
}

export const DominoBoard: React.FC<BoardProps> = ({ u, onMove, renderSeat, toast, spectator }) => {
  const v = u.view || {}
  const watching = !!spectator || u.mySeat < 0
  const mySeat = u.mySeat
  const anchor = watching ? 0 : mySeat
  const n = u.seatsCount
  const legal: any[] = watching ? NONE : u.legal || NONE
  const chain: Seg[] = v.chain || NONE
  const teams = !!v.teams && n === 4
  const layout = snakeLayout
  const [sel, setSel] = useState<number | null>(null)
  const [help, setHelp] = useState(false)
  const feltRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 340, h: 260 })
  const rootRef = useRef<HTMLDivElement>(null)
  const [rootW, setRootW] = useState(360)

  // ---------------------------------------------------------------- felt size
  useLayoutEffect(() => {
    const el = feltRef.current
    if (!el) return
    const measure = () => {
      setSize({ w: el.clientWidth, h: el.clientHeight })
      if (rootRef.current) setRootW(rootRef.current.clientWidth)
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    if (rootRef.current) ro.observe(rootRef.current)
    measure()
    return () => ro.disconnect()
  }, [])

  // ---------------------------------------------------------------- events
  useEffect(() => {
    setSel(null)
    for (const e of u.events || []) {
      if (e.type === 'round') {
        const mine = !watching && (e.seat === mySeat || (teams && e.seat % 2 === mySeat % 2))
        const who = e.seat === mySeat ? 'You' : u.players[e.seat]?.name || 'Player'
        toast(`${e.reason === 'Blocked' ? 'Blocked! ' : '🁫 '}${who} won the round +${e.points}`)
        if (mine) sfx.win()
        else sfx.tap()
      }
      if (e.type === 'pass') {
        if (e.seat !== mySeat) toast(`${u.players[e.seat]?.name || 'Player'} passed`)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [u.seq])

  // ---------------------------------------------------------------- layout
  // center tile = first tile played. Prefer the server's firstId; fall back to what we saw.
  const seenFirst = useRef<number | null>(null)
  if (chain.length === 0) seenFirst.current = null
  else if (chain.length === 1) seenFirst.current = chain[0].id
  const firstId: number | null = v.firstId ?? seenFirst.current
  let centerIdx = firstId != null ? chain.findIndex((t) => t.id === firstId) : -1
  if (centerIdx < 0) centerIdx = Math.floor((chain.length - 1) / 2)

  const feltH = Math.max(80, size.h - TOP_RESERVE - BOTTOM_RESERVE)
  // column half-height: best fit for a long game at this aspect, but on tall tables let the line
  // run to the edge at a comfortable ~30px/unit before turning
  const B = useMemo(() => {
    const comfort = Math.min(14, Math.floor(((feltH - PAD * 2) / 30 - 2) / 2))
    return Math.max(chooseBound(Math.max(0.3, Math.min(4, size.w / feltH))), comfort)
  }, [size.w, feltH])
  const placed = useMemo(() => layout(chain, centerIdx, B), [layout, chain, centerIdx, B])

  const fit: View = useMemo(() => {
    if (!placed.length) return { s: 1, tx: size.w / 2, ty: TOP_RESERVE + feltH / 2 }
    const b = bbox(placed)
    const bw = (b.x1 - b.x0) * UNIT
    const bh = (b.y1 - b.y0) * UNIT
    // tiles on the table are a little smaller than the ones in my hand
    const s = Math.max(0.05, Math.min((size.w - PAD * 2) / bw, (feltH - PAD * 2) / bh, (rootW * 0.074) / UNIT))
    return {
      s,
      tx: size.w / 2 - s * ((b.x0 + b.x1) / 2) * UNIT,
      ty: TOP_RESERVE + feltH / 2 - s * ((b.y0 + b.y1) / 2) * UNIT,
    }
  }, [placed, size.w, feltH, rootW])

  // ---------------------------------------------------------------- pan / zoom
  const [view, setView] = useState<View>(fit)
  const [userZoom, setUserZoom] = useState(false)
  const [live, setLive] = useState(false) // true while a finger moves the view (no transition)
  useEffect(() => {
    if (!userZoom) setView(fit)
  }, [fit, userZoom])

  const viewRef = useRef(view)
  viewRef.current = view
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef<{ kind: 'pan' | 'pinch' | null; sx: number; sy: number; d0: number; mx: number; my: number; v0: View; moved: boolean }>({
    kind: null,
    sx: 0,
    sy: 0,
    d0: 1,
    mx: 0,
    my: 0,
    v0: view,
    moved: false,
  })
  const dragged = useRef(false)
  const minS = Math.min(fit.s * 0.6, 0.3)
  const maxS = 2.6
  const clampS = (s: number) => Math.max(minS, Math.min(maxS, s))

  const local = (e: { clientX: number; clientY: number }) => {
    const r = feltRef.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  const zoomAt = (factor: number, px: number, py: number) => {
    const cur = viewRef.current
    const s = clampS(cur.s * factor)
    const k = s / cur.s
    setView({ s, tx: px - (px - cur.tx) * k, ty: py - (py - cur.ty) * k })
    setUserZoom(true)
  }

  const onPointerDown = (e: React.PointerEvent) => {
    const p = local(e)
    pointers.current.set(e.pointerId, p)
    const g = gesture.current
    dragged.current = false
    if (pointers.current.size === 1) {
      Object.assign(g, { kind: 'pan', sx: p.x, sy: p.y, v0: viewRef.current, moved: false })
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      Object.assign(g, {
        kind: 'pinch',
        d0: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)),
        mx: (a.x + b.x) / 2,
        my: (a.y + b.y) / 2,
        v0: viewRef.current,
        moved: true,
      })
      try {
        feltRef.current?.setPointerCapture(e.pointerId)
      } catch {
        /* ignore */
      }
      setLive(true)
    }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return
    const p = local(e)
    pointers.current.set(e.pointerId, p)
    const g = gesture.current
    if (g.kind === 'pan' && pointers.current.size === 1) {
      const dx = p.x - g.sx, dy = p.y - g.sy
      if (!g.moved && Math.hypot(dx, dy) < 6) return
      if (!g.moved) {
        g.moved = true
        dragged.current = true
        setLive(true)
        try {
          feltRef.current?.setPointerCapture(e.pointerId)
        } catch {
          /* ignore */
        }
      }
      setView({ ...g.v0, tx: g.v0.tx + dx, ty: g.v0.ty + dy })
      setUserZoom(true)
    } else if (g.kind === 'pinch' && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()]
      const d = Math.max(10, Math.hypot(a.x - b.x, a.y - b.y))
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2
      const s = clampS(g.v0.s * (d / g.d0))
      // keep the content point under the starting midpoint under the current midpoint
      const cx = (g.mx - g.v0.tx) / g.v0.s, cy = (g.my - g.v0.ty) / g.v0.s
      setView({ s, tx: mx - cx * s, ty: my - cy * s })
      setUserZoom(true)
      dragged.current = true
    }
  }
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId)
    const g = gesture.current
    if (pointers.current.size === 1 && g.kind === 'pinch') {
      const [p] = [...pointers.current.values()]
      Object.assign(g, { kind: 'pan', sx: p.x, sy: p.y, v0: viewRef.current, moved: true })
    } else if (pointers.current.size === 0) {
      g.kind = null
      setLive(false)
    }
  }
  const zoomAtRef = useRef(zoomAt)
  zoomAtRef.current = zoomAt
  useEffect(() => {
    const el = feltRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const r = el.getBoundingClientRect()
      zoomAtRef.current(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const resetFit = () => {
    setUserZoom(false)
    setView(fit)
    sfx.tap()
  }

  // ---------------------------------------------------------------- seats around the table
  const rel = (s: number) => (s - anchor + n) % n
  /** side of the table; the avatar sits at the corner: bottom ↙, right ↘, top ↗, left ↖ (partners are opposite) */
  type Spot = 'bottom' | 'left' | 'top' | 'right'
  const SPOTS: Spot[] = n === 2 ? ['bottom', 'top'] : n === 3 ? ['bottom', 'right', 'left'] : ['bottom', 'right', 'top', 'left']
  const spotOf = (s: number): Spot => SPOTS[rel(s)]
  const flyFrom = (s: number) => {
    const spot = spotOf(s)
    const W = size.w, H = size.h
    if (spot === 'bottom') return { x: W / 2, y: H + 90 }
    if (spot === 'top') return { x: W / 2, y: -80 }
    return { x: spot === 'left' ? -80 : W + 80, y: H / 2 }
  }

  // ---------------------------------------------------------------- new tile animation
  // The fly-in vector is frozen when the tile appears (layout effect → no flash at the final spot).
  const known = useRef<Set<number> | null>(null)
  const [fresh, setFresh] = useState<{ id: number; fx: number; fy: number; fr: number } | null>(null)
  useLayoutEffect(() => {
    const prev = known.current
    known.current = new Set(chain.map((t) => t.id))
    if (!prev) return
    const added = chain.find((t) => !prev.has(t.id))
    if (!added) return
    const p = placed.find((t) => t.id === added.id)
    const target = userZoom ? viewRef.current : fit
    if (p) {
      const from = flyFrom(v.lastPlay?.seat ?? anchor)
      setFresh({
        id: added.id,
        fx: (from.x - (target.tx + target.s * p.x * UNIT)) / target.s,
        fy: (from.y - (target.ty + target.s * p.y * UNIT)) / target.s,
        fr: p.vertical ? -70 : 70,
      })
    }
    sfx.place()
    if (v.lastPlay?.seat === mySeat && !watching) haptic(14)
    const timer = setTimeout(() => setFresh(null), 800)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chain])

  // ---------------------------------------------------------------- moves
  const playable = useMemo(() => {
    const m: Record<number, any[]> = {}
    legal.forEach((x) => {
      if (x.tile !== undefined) (m[x.tile] = m[x.tile] || []).push(x)
    })
    return m
  }, [legal])
  const drawOrPass = legal.find((x) => x.key === 'draw' || x.key === 'pass')
  const hand = (watching ? [] : v.myHand || []) as { id: number; a: number; b: number }[]
  const myTurn = !watching && u.turnSeat === mySeat

  const tapTile = (id: number) => {
    const opts = playable[id]
    if (!opts) return
    sfx.tap()
    if (opts.length === 1) {
      onMove(opts[0].key)
      setSel(null)
      return
    }
    setSel(sel === id ? null : id)
  }

  // ghost previews of the selected tile at both open ends (tap one to play there)
  const ghosts = useMemo(() => {
    const res: (PT & { move: any; side: string })[] = []
    if (sel === null || !playable[sel] || !chain.length || !v.ends) return res
    const t = hand.find((h) => h.id === sel)
    if (!t) return res
    for (const m of playable[sel]) {
      if (m.side === 'L') {
        const back = v.ends[0]
        const front = t.a === back ? t.b : t.a
        const g = layout([{ id: -1, l: front, r: back }, ...chain], centerIdx + 1, B).find((p) => p.id === -1)
        if (g) res.push({ ...g, move: m, side: 'L' })
      } else {
        const back = v.ends[1]
        const front = t.a === back ? t.b : t.a
        const g = layout([...chain, { id: -2, l: back, r: front }], centerIdx, B).find((p) => p.id === -2)
        if (g) res.push({ ...g, move: m, side: 'R' })
      }
    }
    return res
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel, playable, chain, centerIdx, B, v.ends])

  // ---------------------------------------------------------------- seats and scores
  const playing = u.status === 'playing'
  const teamOf = (s: number) => s % 2
  const seatsInOrder = Array.from({ length: n }, (_, i) => (anchor + i) % n)
  const teamScore = (t: number) => v.teamScores?.[t] ?? 0
  const nameOf = (s: number | null | undefined) => u.players[s ?? 0]?.name || 'Player'
  const ringOf = (s: number) => (teams ? TEAM_COLORS[teamOf(s)] : s === anchor ? '#2dd4bf' : '#1e2f6b')

  const statusText = watching
    ? `Spectating · ${nameOf(u.turnSeat)}'s turn`
    : myTurn
      ? sel !== null
        ? 'Tap a glowing end to place it'
        : 'Your turn'
      : `${nameOf(u.turnSeat)} is thinking…`

  // all measures follow the reference screen, which is 610 units wide
  const k = rootW / 610
  const corner = Math.max(34, Math.round(56 * k))
  const handU = Math.min(59 * k, (430 * k) / Math.max(1, hand.length) - 2)

  const cornerSeat = (s: number) => {
    const spot = spotOf(s)
    return (
      <div key={s} className={`dm-corner dm-corner-${spot}`}>
        {renderSeat(s, { bare: corner })}
        {spot !== 'left' && <span className="dm-corner-name">{nameOf(s)}</span>}
        <i className="dm-gem" />
        {playing && u.turnSeat === s && (
          <svg className="dm-arrows" viewBox="0 0 24 26" aria-label={`${nameOf(s)}'s turn`}>
            {[3, 10, 17].map((y) => (
              <path key={y} d={`M3 ${y} L12 ${y + 7} L21 ${y}`} fill="none" stroke="#d6e02f" strokeWidth="3.4" />
            ))}
          </svg>
        )}
      </div>
    )
  }

  /** face-down tiles standing along a side of the table */
  const edgeTiles = (s: number) => {
    const spot = spotOf(s)
    if (spot === 'bottom' && !watching) return null
    return (
      <div key={s} className={`dm-edge dm-edge-${spot}`} role="img" aria-label={`${nameOf(s)}: ${v.handCounts?.[s] ?? 0} tiles`}>
        {Array.from({ length: v.handCounts?.[s] ?? 0 }, (_, i) => (
          <span key={i} />
        ))}
      </div>
    )
  }

  const teamBox = (t: number) => (
    <div className="dm-team" data-turn={playing && teamOf(u.turnSeat ?? 0) === t} style={{ ['--team' as any]: TEAM_COLORS[t] }}>
      <span>{TEAM_NAMES[t]}</span>
      <b>{teamScore(t)}</b>
    </div>
  )

  return (
    <div ref={rootRef} className="dm-root" style={{ ['--k' as any]: `${k}px` }}>
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <linearGradient id="dmIvory" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f4f8ff" />
            <stop offset="60%" stopColor="#e3ecff" />
            <stop offset="100%" stopColor="#c6d5f5" />
          </linearGradient>
          <linearGradient id="dmDark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4c4f5c" />
            <stop offset="100%" stopColor="#3d404c" />
          </linearGradient>
          <radialGradient id="dmPip" cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#4a5bc4" />
            <stop offset="100%" stopColor="#1e2a78" />
          </radialGradient>
          <linearGradient id="dmBack" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#15803d" />
          </linearGradient>
        </defs>
      </svg>

      {seatsInOrder.map(edgeTiles)}

      <div className="dm-rim">
        <div
          ref={feltRef}
          className="dm-felt absolute touch-none select-none overflow-hidden"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={resetFit}
        >
          <div className="dm-info">
            <span>Round {v.round ?? 1}</span>
            {(v.boneyardCount ?? 0) > 0 && (
              <span aria-label={`${v.boneyardCount} tiles left to draw`}>
                <i className="dm-mini-back" /> {v.boneyardCount}
              </span>
            )}
          </div>

          {/* world (scaled/panned chain) */}
          <div className={`dm-world ${live ? 'dm-live' : ''}`} style={{ transform: `translate3d(${view.tx}px, ${view.ty}px, 0) scale(${view.s})` }}>
            {placed.map((t) => {
              const isFresh = fresh?.id === t.id
              let style: React.CSSProperties = { left: t.x * UNIT, top: t.y * UNIT }
              if (isFresh) style = { ...style, ['--fx' as any]: `${fresh.fx}px`, ['--fy' as any]: `${fresh.fy}px`, ['--fr' as any]: `${fresh.fr}deg` }
              return (
                <div key={t.id} className={`dm-slot ${isFresh ? 'dm-new' : ''}`} style={style}>
                  <Tile a={t.a} b={t.b} u={UNIT} vertical={t.vertical} />
                  {isFresh && <span className="dm-land" />}
                </div>
              )
            })}
            {ghosts.map((g) => (
              <button
                key={g.side}
                type="button"
                className="dm-slot dm-ghost"
                style={{ left: g.x * UNIT, top: g.y * UNIT }}
                onClick={() => {
                  if (dragged.current) return
                  onMove(g.move.key)
                  setSel(null)
                }}
              >
                <Tile a={g.a} b={g.b} u={UNIT} vertical={g.vertical} />
              </button>
            ))}
          </div>

          {placed.length === 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm font-bold text-white/75">
              {myTurn ? 'Play any tile to start' : 'Waiting for the first tile…'}
            </div>
          )}

          <div className="dm-status">
            {drawOrPass ? (
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => {
                  sfx.tap()
                  onMove(drawOrPass.key)
                }}
                className="gc-gold-btn gc-shine pointer-events-auto rounded-2xl px-5 py-1.5 text-xs font-black"
              >
                {drawOrPass.key === 'draw' ? `No match — draw (${v.boneyardCount ?? 0})` : 'No moves — pass'}
              </button>
            ) : (
              <span className={`max-w-full truncate ${myTurn ? 'dm-your-turn text-yellow-200' : ''}`}>{statusText}</span>
            )}
          </div>

          {userZoom && (
            <button type="button" className="dm-round-btn absolute right-2 top-8 z-20" onPointerDown={(e) => e.stopPropagation()} onClick={resetFit} aria-label="Fit board">
              <Maximize2 className="h-4 w-4" />
            </button>
          )}

          {/* fallback end buttons (the ghosts may be panned out of view) */}
          {sel !== null && playable[sel] && playable[sel].length > 1 && (
            <div className="gc-slide-up absolute left-2 top-7 z-20 flex gap-1.5" onPointerDown={(e) => e.stopPropagation()}>
              {['L', 'R'].map((side) => {
                const m = playable[sel].find((x: any) => x.side === side)
                return (
                  <button
                    key={side}
                    type="button"
                    disabled={!m}
                    onClick={() => {
                      if (m) onMove(m.key)
                      setSel(null)
                    }}
                    className={`rounded-xl px-3 py-1.5 text-[11px] font-black ${m ? 'gc-gold-btn' : 'bg-black/30 text-white/30'}`}
                  >
                    {side === 'L' ? `▲ ${v.ends?.[0]}` : `${v.ends?.[1]} ▼`}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {seatsInOrder.map(cornerSeat)}

      {/* my tiles stand on the near edge of the table; tiles that cannot be played are dark */}
      {!watching && (
        <div className="dm-hand">
          {hand.map((t) => {
            const can = !!playable[t.id]
            return (
              <div key={t.id} className="dm-hand-tile shrink-0">
                <Tile a={t.a} b={t.b} u={handU} vertical selected={sel === t.id} dim={myTurn && !can} onClick={can ? () => tapTile(t.id) : undefined} />
              </div>
            )
          })}
        </div>
      )}

      <button type="button" className="dm-help" onClick={() => setHelp(true)} aria-label="Rules">
        <CircleHelp className="h-5 w-5" />
      </button>

      {/* players and scores */}
      <div className="dm-players">
        {teams && teamBox(0)}
        <div className="dm-row">
          {seatsInOrder.map((s) => (
            <div key={s} className="dm-player" data-turn={playing && u.turnSeat === s}>
              <Avatar player={u.players[s]} size={corner} ring={ringOf(s)} />
              <span className="dm-player-name" dir="auto">
                {nameOf(s)}
              </span>
              {teams ? <small style={{ color: TEAM_COLORS[teamOf(s)] }}>{TEAM_NAMES[teamOf(s)]}</small> : <small aria-label={`${v.scores?.[s] ?? 0} points`}>{v.scores?.[s] ?? 0} pts</small>}
            </div>
          ))}
        </div>
        {teams && teamBox(1)}
      </div>

      {help && (
        <div className="dm-help-box" role="dialog" aria-label="Rules" onClick={() => setHelp(false)}>
          <div className="gc-pop-in" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setHelp(false)} aria-label="Close rules" className="absolute right-3 top-3">
              <X className="h-5 w-5" />
            </button>
            <h3 className="mb-2 text-center text-base font-bold">Domino rules</h3>
            <ol className="list-decimal space-y-1.5 pl-4 text-xs">
              {GAME_META.domino.rules.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  )
}
