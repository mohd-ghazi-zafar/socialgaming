import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { BoardProps } from './types'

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
  const half = (val: number, ox: number, oy: number) =>
    PIP_POS[val].map(([px, py], i) => (
      <circle key={`${ox}-${oy}-${i}`} cx={ox + px * u} cy={oy + py * u} r={u * 0.09} fill="#111827" />
    ))
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      onClick={onClick}
      className={`block shrink-0 transition-all duration-150 ${onClick ? 'cursor-pointer' : ''} ${glow ? 'gc-glow' : ''}`}
      style={{ opacity: dim ? 0.45 : 1, transform: selected ? 'translateY(-10px)' : glow ? 'translateY(-4px)' : undefined }}
    >
      <rect x={0.5} y={1.5} width={w - 1} height={h - 1.5} rx={u * 0.16} fill="rgba(0,0,0,0.35)" />
      <rect
        x={0.5}
        y={0.5}
        width={w - 1}
        height={h - 2}
        rx={u * 0.16}
        fill={back ? 'url(#tileBack)' : '#fdfbf3'}
        stroke={selected ? '#facc15' : back ? '#3b0764' : '#d6d0bd'}
        strokeWidth={selected ? 2 : 1}
      />
      {!back && (
        <>
          {vertical ? (
            <line x1={u * 0.15} x2={u * 0.85} y1={u - 0.5} y2={u - 0.5} stroke="#9ca3af" strokeWidth="1" />
          ) : (
            <line y1={u * 0.15} y2={u * 0.85 - 1} x1={u} x2={u} stroke="#9ca3af" strokeWidth="1" />
          )}
          {half(a, 0, 0)}
          {vertical ? half(b, 0, u - 1) : half(b, u, 0)}
        </>
      )}
      {back && <circle cx={w / 2} cy={h / 2 - 1} r={Math.min(w, h) * 0.18} fill="#facc15" opacity="0.7" />}
    </svg>
  )
}

interface Placed {
  id: number
  l: number
  r: number
  x: number
  y: number
  vertical: boolean
  flip: boolean
}

function layoutChain(chain: { id: number; l: number; r: number }[], width: number, height: number) {
  for (let u = 26; u >= 11; u -= 1) {
    const cap = width - u
    const rowH = u * 2 + 6
    const rows: { items: { t: any; w: number }[]; used: number }[] = [{ items: [], used: 0 }]
    for (const t of chain) {
      const w = t.l === t.r ? u + 2 : u * 2 + 2
      const row = rows[rows.length - 1]
      if (row.used + w > cap && row.items.length) rows.push({ items: [{ t, w }], used: w })
      else {
        row.items.push({ t, w })
        row.used += w
      }
    }
    if (rows.length * rowH > height - 10) continue
    const placed: Placed[] = []
    const top = (height - rows.length * rowH) / 2
    rows.forEach((row, ri) => {
      const ltr = ri % 2 === 0
      const startX = rows.length === 1 ? (width - row.used) / 2 : ltr ? u / 2 : width - u / 2
      let cursor = startX
      row.items.forEach(({ t, w }) => {
        const vertical = t.l === t.r
        const tileW = w - 2
        const x = ltr ? cursor : cursor - tileW
        const y = top + ri * rowH + (vertical ? 0 : u / 2)
        placed.push({ id: t.id, l: t.l, r: t.r, x, y, vertical, flip: !ltr })
        cursor += ltr ? w : -w
      })
    })
    return { u, placed }
  }
  return { u: 11, placed: [] as Placed[] }
}

export const DominoBoard: React.FC<BoardProps> = ({ u, onMove, renderSeat, toast }) => {
  const v = u.view
  const mySeat = u.mySeat
  const n = u.seatsCount
  const legal: any[] = u.legal || []
  const [sel, setSel] = useState<number | null>(null)
  const feltRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 340, h: 260 })

  useLayoutEffect(() => {
    const el = feltRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    setSize({ w: el.clientWidth, h: el.clientHeight })
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    setSel(null)
    for (const e of u.events || []) {
      if (e.type === 'round') {
        const who = e.seat === mySeat ? 'You' : u.players[e.seat]?.name || 'Player'
        toast(`${e.reason === 'Blocked' ? 'Blocked! ' : '🁫 '}${who} won the round +${e.points}`)
      }
      if (e.type === 'pass' && e.seat !== mySeat) toast(`${u.players[e.seat]?.name || 'Player'} passed`)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [u.seq])

  const { u: tu, placed } = useMemo(() => layoutChain(v.chain || [], size.w, size.h), [v.chain, size])
  const playable = useMemo(() => {
    const m: Record<number, any[]> = {}
    legal.forEach((x) => {
      if (x.tile !== undefined) (m[x.tile] = m[x.tile] || []).push(x)
    })
    return m
  }, [legal])
  const drawOrPass = legal.find((x) => x.key === 'draw' || x.key === 'pass')

  const tapTile = (id: number) => {
    const opts = playable[id]
    if (!opts) return
    if (opts.length === 1) {
      onMove(opts[0].key)
      return
    }
    setSel(sel === id ? null : id)
  }

  const others = Array.from({ length: n }, (_, i) => (mySeat + 1 + i) % n).filter((s) => s !== mySeat)
  const scoreBadge = (s: number) => (
    <div className="flex items-center gap-1">
      <span className="rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-black text-yellow-300">{v.scores[s]} pts</span>
      {s !== mySeat && (
        <span className="flex items-center gap-0.5 rounded-full bg-black/30 px-1.5 py-0.5 text-[10px] font-bold text-white">
          🁢 {v.handCounts[s]}
        </span>
      )}
    </div>
  )

  const hand = (v.myHand || []) as { id: number; a: number; b: number }[]
  const handU = hand.length > 9 ? 22 : 26

  return (
    <div className="flex flex-1 flex-col px-2 py-2">
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id="tileBack" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7e22ce" />
            <stop offset="100%" stopColor="#4c1d95" />
          </linearGradient>
        </defs>
      </svg>

      {/* opponents */}
      <div className="flex items-start justify-around">
        {others.map((s) => (
          <div key={s} className="flex flex-col items-center gap-1">
            {renderSeat(s, { compact: true, badge: scoreBadge(s) })}
          </div>
        ))}
      </div>

      {/* felt */}
      <div className="relative mt-2 flex-1 rounded-[26px] p-[5px]" style={{ background: 'linear-gradient(180deg,#a16207,#5b3407)' }}>
        <div
          ref={feltRef}
          className="relative h-full min-h-[220px] w-full overflow-hidden rounded-[22px]"
          style={{
            background: 'radial-gradient(ellipse at center, #15935f 0%, #0b6b43 60%, #064e31 100%)',
            boxShadow: 'inset 0 0 40px rgba(0,0,0,0.55)',
          }}
        >
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-[56px] font-black text-white/[0.06]">DOMINO</div>
          <div className="absolute left-3 top-2 flex gap-2 text-[10px] font-bold text-white/80">
            <span className="rounded-full bg-black/30 px-2 py-0.5">Round {v.round}</span>
            <span className="rounded-full bg-black/30 px-2 py-0.5">Target {v.target}</span>
          </div>
          <div className="absolute right-3 top-2 flex items-center gap-1 rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-bold text-white/80">
            Boneyard {v.boneyardCount}
          </div>
          {placed.map((t) => (
            <div key={t.id} className="absolute gc-pop-in" style={{ left: t.x, top: t.y }}>
              <Tile a={t.flip ? t.r : t.l} b={t.flip ? t.l : t.r} u={tu} vertical={t.vertical} />
            </div>
          ))}
          {placed.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white/70">
              {u.turnSeat === mySeat ? 'Play any tile to start' : 'Waiting for the first tile…'}
            </div>
          )}
        </div>

        {sel !== null && playable[sel] && (
          <div className="gc-slide-up absolute inset-x-3 bottom-3 z-20 grid grid-cols-2 gap-2">
            {['L', 'R'].map((side) => {
              const m = playable[sel].find((x: any) => x.side === side)
              return (
                <button
                  key={side}
                  type="button"
                  disabled={!m}
                  onClick={() => m && onMove(m.key)}
                  className={`rounded-2xl py-2.5 text-sm font-black ${m ? 'gc-gold-btn' : 'bg-black/30 text-white/30'}`}
                >
                  {side === 'L' ? `◀ Left end (${v.ends?.[0]})` : `Right end (${v.ends?.[1]}) ▶`}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* me */}
      <div className="mt-2 flex items-center gap-2">
        {renderSeat(mySeat, { compact: true, badge: scoreBadge(mySeat) })}
        <div className="flex-1 text-center text-xs font-bold text-yellow-200">
          {u.turnSeat === mySeat
            ? drawOrPass
              ? drawOrPass.key === 'draw'
                ? 'No match — draw a tile'
                : 'No moves — pass'
              : 'Your turn — tap a raised tile'
            : `${u.players[u.turnSeat ?? 0]?.name || 'Opponent'} is thinking…`}
        </div>
        {drawOrPass && (
          <button type="button" onClick={() => onMove(drawOrPass.key)} className="gc-gold-btn gc-shine rounded-2xl px-5 py-2.5 text-sm font-black">
            {drawOrPass.key === 'draw' ? `Draw (${v.boneyardCount})` : 'Pass'}
          </button>
        )}
      </div>
      <div className="gc-scroll-x mt-2 flex min-h-[78px] items-end justify-center gap-1.5 overflow-x-auto px-1 pb-2 pt-3">
        {hand.map((t) => (
          <Tile
            key={t.id}
            a={t.a}
            b={t.b}
            u={handU}
            vertical
            glow={!!playable[t.id] && sel === null}
            selected={sel === t.id}
            dim={u.turnSeat === mySeat && !playable[t.id] && !drawOrPass}
            onClick={playable[t.id] ? () => tapTile(t.id) : undefined}
          />
        ))}
      </div>
    </div>
  )
}
