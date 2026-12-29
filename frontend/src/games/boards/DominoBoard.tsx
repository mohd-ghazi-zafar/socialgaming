import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react'
import type { BoardProps } from './types'
import { sfx, haptic } from '../sfx'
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

const TEAM_COLORS = ['#38bdf8', '#f472b6']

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
  /** ivory tile with black pips and a wooden edge (Domino 50) */
  classic?: boolean
  onClick?: () => void
}> = ({ a, b, u, vertical, glow, dim, selected, back, classic, onClick }) => {
  const w = vertical ? u : u * 2
  const h = vertical ? u * 2 : u
  const ins = Math.max(0.6, u * 0.03)
  const half = (val: number, ox: number, oy: number) =>
    (PIP_POS[val] || []).map(([px, py], i) => (
      <circle key={`${ox}-${oy}-${i}`} cx={ox + px * u} cy={oy + py * u} r={u * 0.088} fill={classic ? '#1c1815' : 'url(#dmPip) #2b3990'} />
    ))
  const r = u * 0.17
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      onClick={onClick}
      className={`block shrink-0 transition-all duration-200 ${onClick ? 'cursor-pointer' : ''} ${glow ? 'gc-glow' : ''}`}
      style={{ opacity: dim && !classic ? 0.42 : 1, filter: dim && classic ? 'brightness(0.5)' : undefined, transform: selected ? 'translateY(-14px)' : glow ? 'translateY(-6px)' : undefined, overflow: 'visible' }}
    >
      {/* depth / drop shadow */}
      <rect x={ins} y={ins + u * 0.07} width={w - ins * 2} height={h - ins * 2} rx={r} fill={classic ? '#9a5a22' : 'rgba(0,0,0,0.38)'} />
      <rect
        x={ins}
        y={ins}
        width={w - ins * 2}
        height={h - ins * 2 - u * 0.04}
        rx={r}
        fill={back ? 'url(#dmBack) #16a34a' : classic ? 'url(#dmCream) #f5efdf' : 'url(#dmIvory) #f8faff'}
        stroke={selected ? '#facc15' : back ? '#14532d' : classic ? '#c9b48e' : '#b9c3dc'}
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
        opacity={back ? 0.25 : 0.75}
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

/** Domino 50 lays the line of play out sideways, Fasuli upright. */
const lineLayout = (sideways: boolean) => (sideways ? rowLayout : snakeLayout)

const boundCache = new Map<string, number>()
/** Pick the half-length that lets a long (≈23 tile) game fill a felt of this aspect ratio best. */
function chooseBound(aspect: number, sideways: boolean) {
  const key = Math.round(aspect * 20) / 20
  const cacheKey = `${sideways}${key}`
  const hit = boundCache.get(cacheKey)
  if (hit) return hit
  const synth: Seg[] = Array.from({ length: 23 }, (_, i) => ({ id: i, l: (i * 3) % 7, r: (i * 3 + 1) % 7 }))
  let best = 4, bestScale = -1
  for (let B = 4; B <= 30; B++) {
    const b = bbox(lineLayout(sideways)(synth, 11, B))
    const scale = Math.min(key / (b.x1 - b.x0 + 2), 1 / (b.y1 - b.y0 + 2))
    if (scale > bestScale + 1e-9) {
      bestScale = scale
      best = B
    }
  }
  boundCache.set(cacheKey, best)
  return best
}

/* ------------------------------------------------------------------ board */

const UNIT = 40 // px per unit before view scaling
const BOTTOM_RESERVE = 26 // status line on the felt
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
  const fifty = v.mode === 'fifty'
  const layout = lineLayout(fifty)
  const TOP_RESERVE = fifty ? 42 : 30 // header chips on the felt
  const [sel, setSel] = useState<number | null>(null)
  const [passed, setPassed] = useState<number | null>(null) // seat showing PASS
  const passTimer = useRef(0)
  useEffect(() => () => clearTimeout(passTimer.current), [])
  const feltRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 340, h: 260 })
  const [rackW, setRackW] = useState(270)
  const rackRef = useRef<HTMLDivElement>(null)

  // ---------------------------------------------------------------- felt size
  useLayoutEffect(() => {
    const el = feltRef.current
    if (!el) return
    const measure = () => {
      setSize({ w: el.clientWidth, h: el.clientHeight })
      if (rackRef.current) setRackW(rackRef.current.clientWidth)
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    if (rackRef.current) ro.observe(rackRef.current)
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
        setPassed(e.seat)
        clearTimeout(passTimer.current)
        passTimer.current = window.setTimeout(() => setPassed(null), 1500)
        if (!fifty && e.seat !== mySeat) toast(`${u.players[e.seat]?.name || 'Player'} passed`)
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
    if (fifty) return chooseBound(Math.max(0.3, Math.min(4, size.w / feltH)), true)
    const comfort = Math.min(14, Math.floor(((feltH - PAD * 2) / 30 - 2) / 2))
    return Math.max(chooseBound(Math.max(0.3, Math.min(4, size.w / feltH)), false), comfort)
  }, [size.w, feltH, fifty])
  const placed = useMemo(() => layout(chain, centerIdx, B), [layout, chain, centerIdx, B])

  // small tables: no zoom buttons (pinch / double-tap still work), the tiles get the width
  const roomy = !fifty && size.h >= 320

  const fit: View = useMemo(() => {
    if (!placed.length) return { s: 1, tx: size.w / 2, ty: TOP_RESERVE + feltH / 2 }
    const b = bbox(placed)
    const bw = (b.x1 - b.x0) * UNIT
    const bh = (b.y1 - b.y0) * UNIT
    // keep a column free on the right for the round zoom buttons
    const ZOOM_GUTTER = roomy ? 46 : 0
    const usableW = size.w - PAD * 2 - ZOOM_GUTTER
    const s = Math.max(0.05, Math.min(usableW / bw, (feltH - PAD * 2) / bh, 1.1))
    // centre on the table when there is room, otherwise in the area left of the buttons
    const midX = bw * s <= size.w - ZOOM_GUTTER * 2 - PAD ? size.w / 2 : PAD + usableW / 2
    return {
      s,
      tx: midX - s * ((b.x0 + b.x1) / 2) * UNIT,
      ty: TOP_RESERVE + feltH / 2 - s * ((b.y0 + b.y1) / 2) * UNIT,
    }
  }, [placed, size.w, feltH, roomy, TOP_RESERVE])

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
  type Spot = 'bottom' | 'left' | 'top' | 'right'
  const spotOf = (s: number): Spot => {
    const r = rel(s)
    if (r === 0) return 'bottom'
    return r === 1 ? 'right' : r === 2 ? 'top' : 'left'
  }
  const flyFrom = (s: number) => {
    const spot = spotOf(s)
    const W = size.w, H = size.h
    if (fifty) return s === anchor && !watching ? { x: W / 2, y: H + 90 } : { x: (W * (rel(s) + 0.5)) / n, y: -80 }
    if (spot === 'bottom') return { x: W / 2, y: H + 90 }
    if (spot === 'top') return { x: W / 2, y: -80 }
    if (spot === 'left') return { x: W * 0.1, y: -80 }
    return { x: W * 0.9, y: -80 }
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

  // ---------------------------------------------------------------- badges
  const teamOf = (s: number) => s % 2
  const scoreBadge = (s: number) => {
    const partner = teams && !watching && s !== mySeat && teamOf(s) === teamOf(mySeat)
    return (
      <div className="flex flex-wrap items-center gap-1">
        {!teams && <span className="whitespace-nowrap rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-black text-yellow-300">{v.scores?.[s] ?? 0} pts</span>}
        {(s !== mySeat || watching) && (
          <span className="flex items-center gap-1 rounded-full bg-black/35 px-1.5 py-0.5 text-[10px] font-bold text-white">
            <span className="dm-mini-back" /> {v.handCounts?.[s] ?? 0}
          </span>
        )}
        {partner && <span className="rounded-full bg-emerald-500 px-1.5 py-0.5 text-[9px] font-black text-white">PARTNER</span>}
      </div>
    )
  }
  const seatBox = (s: number, inline = true) => {
    const node = renderSeat(s, { compact: true, inline, badge: scoreBadge(s) })
    if (!teams) return node
    const c = TEAM_COLORS[teamOf(s)]
    return (
      <div className="rounded-2xl px-1 pb-1 pt-0.5" style={{ background: `${c}1f`, boxShadow: `0 0 0 1.5px ${c}88` }}>
        {node}
      </div>
    )
  }

  const order: Spot[] = ['left', 'top', 'right']
  const opponents = Array.from({ length: n }, (_, s) => s)
    .filter((s) => spotOf(s) !== 'bottom')
    .sort((a, b) => order.indexOf(spotOf(a)) - order.indexOf(spotOf(b)))

  const teamScore = (t: number) => (v.teamScores ? v.teamScores[t] : Math.max(v.scores?.[t] ?? 0, v.scores?.[t + 2] ?? 0))
  const myTeam = watching ? -1 : teamOf(mySeat)

  const statusText = watching
    ? `Spectating · ${u.players[u.turnSeat ?? 0]?.name || 'Player'}'s turn`
    : myTurn
      ? sel !== null
        ? 'Tap a glowing end to place it'
        : 'Your turn — tap a raised tile'
      : `${u.players[u.turnSeat ?? 0]?.name || 'Opponent'} is thinking…`

  // as large as fits the rack without scrolling
  const handU = hand.length ? Math.max(19, Math.min(fifty ? 42 : 34, Math.floor((rackW - 12) / hand.length) - 4)) : 25

  // opponents' face-down tiles peeking out around the table
  const plate = (s: number) => (
    <div key={s} className="dm-plate relative" data-turn={u.turnSeat === s && u.status === 'playing'}>
      {renderSeat(s, {
        compact: true,
        badge: (
          <span className="dm-score">
            <b>{v.scores?.[s] ?? 0}</b>/{v.target ?? 50}
          </span>
        ),
      })}
      <span className="dm-left" aria-label={`${v.handCounts?.[s] ?? 0} tiles left`}>
        <b>{v.handCounts?.[s] ?? 0}</b>
        <i />
      </span>
      {passed === s && <span className="dm-pass">PASS</span>}
    </div>
  )

  const edgeTiles = (spot: Spot) => {
    const s = opponents.find((x) => spotOf(x) === spot)
    if (s === undefined) return null
    return (
      <div className={`dm-edge dm-edge-${spot}`} aria-hidden>
        {Array.from({ length: Math.min(12, v.handCounts?.[s] ?? 0) }, (_, i) => (
          <span key={i} />
        ))}
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col px-2 py-1.5">
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <linearGradient id="dmIvory" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#f3f6ff" />
            <stop offset="100%" stopColor="#d5dff5" />
          </linearGradient>
          <radialGradient id="dmPip" cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#4a5bc4" />
            <stop offset="100%" stopColor="#1e2a78" />
          </radialGradient>
          <linearGradient id="dmCream" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fffdf6" />
            <stop offset="100%" stopColor="#ebe3cf" />
          </linearGradient>
          <linearGradient id="dmBack" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#15803d" />
          </linearGradient>
        </defs>
      </svg>

      {/* Domino 50: everybody in one row, me first */}
      {fifty && <div className="grid shrink-0 grid-cols-4">{Array.from({ length: n }, (_, i) => plate((anchor + i) % n))}</div>}

      {/* Domino and Fasuli: opponents (left · top/partner · right) */}
      {!fifty && <div className="grid justify-items-center gap-1" style={{ gridTemplateColumns: `repeat(${opponents.length}, minmax(0, 1fr))` }}>
        {opponents.map((s) => (
          <div key={s} className="min-w-0">
            {seatBox(s)}
          </div>
        ))}
      </div>}

      {/* team scoreboard (fasuly) */}
      {teams && (
        <div className="mx-auto mt-1 flex items-center gap-2 rounded-full border border-yellow-300/30 bg-black/40 px-3 py-1 text-[11px] font-black">
          <span style={{ color: TEAM_COLORS[0] }}>{myTeam === 0 ? 'Your team' : 'Team A'}</span>
          <span className="text-yellow-300">{teamScore(0)}</span>
          <span className="text-white/40">vs</span>
          <span className="text-yellow-300">{teamScore(1)}</span>
          <span style={{ color: TEAM_COLORS[1] }}>{myTeam === 1 ? 'Your team' : 'Team B'}</span>
        </div>
      )}

      {/* felt */}
      <div className={`relative mt-1.5 flex min-h-[170px] flex-1 ${fifty ? 'dm-fifty' : 'dm-table dm-table-sides'}`}>
      {!fifty && edgeTiles('top')}
      {!fifty && edgeTiles('left')}
      {!fifty && edgeTiles('right')}
      <div className="dm-rim relative flex-1 rounded-[22px]">
        {/* pinned with inset instead of h-full: a % height inside a flex item collapses to 0 in mobile browsers */}
        <div
          ref={feltRef}
          className="dm-felt absolute inset-[6px] touch-none select-none overflow-hidden rounded-[17px]"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={resetFit}
        >
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-[54px] font-black tracking-widest text-white/[0.05]">DOMINO</div>
          {fifty && (
            <span className="dm-chest" aria-label={`${v.boneyardCount ?? 0} tiles to draw`}>
              {v.boneyardCount ?? 0}
            </span>
          )}

          {/* chips */}
          {!fifty && <div className="pointer-events-none absolute inset-x-2 top-2 z-10 flex items-center justify-between gap-1 text-[10px] font-black">
            <span className="rounded-full bg-black/35 px-2 py-0.5 text-white/85">Round {v.round ?? 1}</span>
            <span className="dm-target rounded-full px-2.5 py-0.5">
              Target: {v.target ?? 61}
            </span>
            <span className="flex items-center gap-1 rounded-full bg-black/35 px-2 py-0.5 text-white/85">
              <span className="dm-mini-back" /> {v.boneyardCount ?? 0}
            </span>
          </div>}

          {/* world (scaled/panned chain) */}
          <div className={`dm-world ${live ? 'dm-live' : ''}`} style={{ transform: `translate3d(${view.tx}px, ${view.ty}px, 0) scale(${view.s})` }}>
            {placed.map((t) => {
              const isFresh = fresh?.id === t.id
              let style: React.CSSProperties = { left: t.x * UNIT, top: t.y * UNIT }
              if (isFresh) style = { ...style, ['--fx' as any]: `${fresh.fx}px`, ['--fy' as any]: `${fresh.fy}px`, ['--fr' as any]: `${fresh.fr}deg` }
              return (
                <div key={t.id} className={`dm-slot ${isFresh ? 'dm-new' : ''}`} style={style}>
                  <Tile a={t.a} b={t.b} u={UNIT} vertical={t.vertical} classic={fifty} />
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
                <Tile a={g.a} b={g.b} u={UNIT} vertical={g.vertical} classic={fifty} />
              </button>
            ))}
          </div>

          {placed.length === 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm font-bold text-white/75">
              {myTurn ? 'Play any tile to start' : 'Waiting for the first tile…'}
            </div>
          )}

          {/* status + draw / pass, on the table so the tiles keep the height */}
          <div className="pointer-events-none absolute inset-x-2 bottom-1.5 z-20 flex items-center justify-center">
            {drawOrPass ? (
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => {
                  sfx.tap()
                  onMove(drawOrPass.key)
                }}
                className="gc-gold-btn gc-shine pointer-events-auto rounded-2xl px-5 py-2 text-xs font-black"
              >
                {drawOrPass.key === 'draw' ? `No match — draw (${v.boneyardCount ?? 0})` : 'No moves — pass'}
              </button>
            ) : (
              <span className={`max-w-full truncate rounded-full bg-black/40 px-3 py-0.5 text-[11px] font-bold ${myTurn ? 'dm-your-turn text-yellow-200' : 'text-white/80'}`}>{statusText}</span>
            )}
          </div>

          {/* zoom controls */}
          <div className="absolute bottom-2 right-2 z-20 flex flex-col gap-1.5" onPointerDown={(e) => e.stopPropagation()}>
            {roomy && (
              <>
                <button type="button" className="dm-round-btn" onClick={() => zoomAt(1.25, size.w / 2, size.h / 2)} aria-label="Zoom in">
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button type="button" className="dm-round-btn" onClick={() => zoomAt(0.8, size.w / 2, size.h / 2)} aria-label="Zoom out">
                  <ZoomOut className="h-4 w-4" />
                </button>
              </>
            )}
            {(roomy || userZoom) && (
              <button type="button" className={`dm-round-btn ${userZoom ? 'dm-round-btn-on' : ''}`} onClick={resetFit} aria-label="Fit board">
                <Maximize2 className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* fallback end buttons (the ghosts may be panned out of view) */}
          {sel !== null && playable[sel] && playable[sel].length > 1 && (
            <div className="gc-slide-up absolute bottom-8 left-2 z-20 flex gap-1.5" onPointerDown={(e) => e.stopPropagation()}>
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
                    {side === 'L' ? `◀ ${v.ends?.[0]}` : `${v.ends?.[1]} ▶`}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
      </div>

      {/* me: avatar beside my tiles, like a real seat at the table */}
      <div className="mt-1.5 flex shrink-0 items-center gap-1.5">
        {!fifty && seatBox(anchor, watching)}
        {!watching && (
        <div ref={rackRef} className={`${fifty ? '' : 'dm-rack'} min-w-0 flex-1`}>
          <div className="gc-scroll-x flex min-h-[64px] items-end justify-center gap-1 overflow-x-auto px-1.5 pb-2 pt-4">
            {hand.map((t) => {
              const can = !!playable[t.id]
              return (
                <div key={t.id} className="dm-hand-tile shrink-0">
                  <Tile
                    a={t.a}
                    b={t.b}
                    u={handU}
                    vertical
                    glow={can && sel === null}
                    selected={sel === t.id}
                    classic={fifty}
                    dim={fifty ? !can : myTurn && !can && !drawOrPass}
                    onClick={can ? () => tapTile(t.id) : undefined}
                  />
                </div>
              )
            })}
            {hand.length === 0 && <span className="pb-3 text-xs text-white/50">No tiles</span>}
          </div>
        </div>
        )}
      </div>
    </div>
  )
}
