import React, { useEffect, useMemo, useRef, useState } from 'react'
import type { BoardProps } from './types'
import { SEAT_COLORS } from '../ui'

const COLORS = SEAT_COLORS.ludo
const LIGHT = ['#fecaca', '#bbf7d0', '#fef08a', '#bfdbfe']
const DARK = ['#991b1b', '#166534', '#a16207', '#1e3a8a']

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

/** rotate a continuous point (0..15 space) clockwise k quarter turns around the center */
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
const FINISH_SPOTS: [number, number][] = [[6.45, 7.05], [6.45, 7.95], [6.95, 7.3], [6.95, 7.7]]

function tokenPoint(color: number, p: number, i: number): [number, number] {
  if (p === -1) return rotP(YARD_SPOTS[i][0], YARD_SPOTS[i][1], color)
  if (p <= 50) {
    const [x, y] = TRACK[(color * 13 + p) % 52]
    return [x + 0.5, y + 0.5]
  }
  if (p <= 55) return rotP(p - 51 + 1.5, 7.5, color)
  return rotP(FINISH_SPOTS[i][0], FINISH_SPOTS[i][1], color)
}

const PIPS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[26, 26], [50, 50], [74, 74]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
  6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
}

export const Dice: React.FC<{ value: number | null; rolling: boolean; size?: number; glow?: boolean; onClick?: () => void }> = ({
  value,
  rolling,
  size = 44,
  glow,
  onClick,
}) => {
  const [face, setFace] = useState(value || 1)
  useEffect(() => {
    if (!rolling) {
      setFace(value || 1)
      return
    }
    const t = setInterval(() => setFace(1 + Math.floor(Math.random() * 6)), 80)
    return () => clearInterval(t)
  }, [rolling, value])
  return (
    <button
      type="button"
      disabled={!onClick}
      onClick={onClick}
      className={`relative shrink-0 rounded-xl ${rolling ? 'gc-dice-rolling' : ''} ${glow ? 'gc-glow' : ''} ${onClick ? 'cursor-pointer active:scale-90' : 'cursor-default'} transition-transform`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
        <defs>
          <linearGradient id="diceFace" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#dfe3ee" />
          </linearGradient>
        </defs>
        <rect x="4" y="8" width="92" height="88" rx="20" fill="#9aa3b8" />
        <rect x="4" y="4" width="92" height="88" rx="20" fill="url(#diceFace)" stroke="#c8cede" strokeWidth="2" />
        {value === null && !rolling && onClick ? (
          <text x="50" y="58" textAnchor="middle" fontSize="22" fontWeight="900" fill="#7c3aed">ROLL</text>
        ) : (
          PIPS[value === null && !rolling ? 1 : face].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy - 2} r="9" fill={face === 1 ? '#e11d48' : '#1f2937'} />
          ))
        )}
      </svg>
    </button>
  )
}

export const LudoBoard: React.FC<BoardProps> = ({ u, onMove, renderSeat, toast }) => {
  const v = u.view
  const colors: number[] = v.colors
  const mySeat = u.mySeat
  const myColor = mySeat >= 0 ? colors[mySeat] : 3
  const k = (3 - myColor + 4) % 4 // rotate so my yard is bottom-left
  const legalKeys = new Set((u.legal || []).map((m: any) => m.key))
  const canRoll = legalKeys.has('roll')

  // dice roll animation: remember who rolled what, tumble briefly on each new roll
  const [rolling, setRolling] = useState(false)
  const [lastRoll, setLastRoll] = useState<{ seat: number; value: number } | null>(null)
  const lastRollId = useRef<number>(v.rollId)
  useEffect(() => {
    if (v.rollId !== lastRollId.current) {
      lastRollId.current = v.rollId
      const ev = (u.events || []).find((e: any) => e.type === 'roll')
      if (ev) setLastRoll({ seat: ev.seat, value: ev.value })
      setRolling(true)
      const t = setTimeout(() => setRolling(false), 550)
      return () => clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.rollId])

  useEffect(() => {
    for (const e of u.events || []) {
      if (e.type === 'capture') toast(e.seat === mySeat ? 'Captured! 💥 Roll again' : e.victim === mySeat ? 'Your token was captured 😱' : 'Capture! 💥')
      if (e.type === 'three-sixes') toast('Three 6s — turn lost!')
      if (e.type === 'home' && e.seat === mySeat) toast('Token home! 🏠')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [u.seq])


  const tokens = useMemo(() => {
    const list: { seat: number; color: number; i: number; p: number; x: number; y: number; key: string }[] = []
    v.tokens.forEach((arr: number[], seat: number) =>
      arr.forEach((p, i) => {
        const [x, y] = tokenPoint(colors[seat], p, i)
        list.push({ seat, color: colors[seat], i, p, x, y, key: `${x.toFixed(2)},${y.toFixed(2)}` })
      }),
    )
    // fan out tokens sharing a cell
    const groups: Record<string, typeof list> = {}
    list.forEach((t) => (groups[t.key] = groups[t.key] || []).push(t))
    return list.map((t) => {
      const g = groups[t.key]
      if (g.length < 2 || t.p === -1) return { ...t, scale: 1 }
      const idx = g.indexOf(t)
      const ang = (idx / g.length) * Math.PI * 2
      return { ...t, x: t.x + Math.cos(ang) * 0.2, y: t.y + Math.sin(ang) * 0.2, scale: 0.72 }
    })
  }, [v.tokens, colors])

  const seatAtPos = (pos: number) => {
    const s = colors.findIndex((c) => (c + k) % 4 === pos)
    return s
  }

  const seatBlock = (pos: number) => {
    const s = seatAtPos(pos)
    if (s < 0) return <div className="w-[120px]" />
    const isTurn = u.turnSeat === s
    const isMe = s === mySeat
    const right = pos === 1 || pos === 2
    const rolledHere = lastRoll && lastRoll.seat === s
    const showValue = rolledHere && !(isMe && canRoll && !rolling) ? lastRoll!.value : null
    const dice = (
      <Dice
        value={showValue}
        rolling={!!rolledHere && rolling}
        size={isMe ? 50 : 38}
        glow={isMe && canRoll && !rolling}
        onClick={isMe && canRoll && !rolling ? () => onMove('roll') : undefined}
      />
    )
    return (
      <div className={`flex items-center gap-2 ${right ? 'flex-row-reverse' : ''}`}>
        {renderSeat(s, { compact: !isMe })}
        <div className={`rounded-2xl p-1.5 transition-opacity ${isTurn ? 'bg-white/15 ring-2' : rolledHere ? 'opacity-70' : 'opacity-35'}`} style={{ ['--tw-ring-color' as any]: COLORS[colors[s]] }}>
          {dice}
        </div>
      </div>
    )
  }

  const statusText = (() => {
    if (u.status !== 'playing') return ''
    if (u.turnSeat === mySeat) {
      if (canRoll) return 'Your turn — tap the dice!'
      if (legalKeys.size) return `You rolled ${v.dice} — tap a glowing token`
    }
    const p = u.players[u.turnSeat ?? 0]
    return `${p?.name || 'Opponent'} is playing…`
  })()

  return (
    <div className="flex flex-1 flex-col items-center justify-between px-2 py-2">
      <div className="flex w-full items-start justify-between px-1">
        {seatBlock(0)}
        {seatBlock(1)}
      </div>

      <div className="relative w-full max-w-[400px] aspect-square">
        <svg viewBox="-0.3 -0.3 15.6 15.6" className="w-full h-full drop-shadow-[0_10px_25px_rgba(0,0,0,0.5)]">
          <defs>
            {COLORS.map((c, i) => (
              <radialGradient key={i} id={`tok${i}`} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor={c} />
                <stop offset="100%" stopColor={DARK[i]} />
              </radialGradient>
            ))}
          </defs>
          <rect x="-0.3" y="-0.3" width="15.6" height="15.6" rx="0.7" fill="#fde68a" />
          <rect x="-0.15" y="-0.15" width="15.3" height="15.3" rx="0.55" fill="#fffdf5" />
          <g transform={`rotate(${90 * k} 7.5 7.5)`}>
            {/* yards */}
            {[0, 1, 2, 3].map((c) => {
              const [x0, y0] = rotP(0, 0, c)
              const [x1, y1] = rotP(6, 6, c)
              const x = Math.min(x0, x1), y = Math.min(y0, y1)
              const [ix0, iy0] = rotP(1, 1, c)
              const [ix1, iy1] = rotP(5, 5, c)
              return (
                <g key={c}>
                  <rect x={x + 0.05} y={y + 0.05} width={5.9} height={5.9} rx="0.6" fill={COLORS[c]} />
                  <rect x={Math.min(ix0, ix1)} y={Math.min(iy0, iy1)} width={4} height={4} rx="0.5" fill="#fff" />
                  {YARD_SPOTS.map(([sx, sy], i) => {
                    const [px, py] = rotP(sx, sy, c)
                    return <circle key={i} cx={px} cy={py} r="0.55" fill={LIGHT[c]} stroke={COLORS[c]} strokeWidth="0.08" />
                  })}
                </g>
              )
            })}
            {/* track */}
            {TRACK.map(([x, y], i) => {
              const startColor = [0, 13, 26, 39].indexOf(i)
              return (
                <g key={i}>
                  <rect x={x} y={y} width="1" height="1" fill={startColor >= 0 ? COLORS[startColor] : '#ffffff'} stroke="#cbd5e1" strokeWidth="0.04" />
                  {STARS.includes(i) && (
                    <text x={x + 0.5} y={y + 0.78} textAnchor="middle" fontSize="0.8" fill="#94a3b8">★</text>
                  )}
                  {startColor >= 0 && (
                    <text x={x + 0.5} y={y + 0.78} textAnchor="middle" fontSize="0.75" fill="#ffffff">★</text>
                  )}
                </g>
              )
            })}
            {/* home columns */}
            {[0, 1, 2, 3].map((c) =>
              [0, 1, 2, 3, 4].map((j) => {
                const [cx, cy] = rotP(j + 1.5, 7.5, c)
                return <rect key={`${c}-${j}`} x={cx - 0.5} y={cy - 0.5} width="1" height="1" fill={COLORS[c]} stroke="#ffffff" strokeWidth="0.04" />
              }),
            )}
            {/* center triangles */}
            {[0, 1, 2, 3].map((c) => {
              const pts = [rotP(6, 6, c), rotP(6, 9, c), [7.5, 7.5] as [number, number]]
              return <polygon key={c} points={pts.map((p) => p.join(',')).join(' ')} fill={COLORS[c]} stroke="#fff" strokeWidth="0.05" />
            })}

            {/* tokens */}
            {tokens.map((t) => {
              const mine = t.seat === mySeat
              const movable = mine && legalKeys.has('t' + t.i)
              return (
                <g
                  key={`${t.seat}-${t.i}`}
                  className="gc-token"
                  style={{ transform: `translate(${t.x}px, ${t.y}px) scale(${t.scale})`, cursor: movable ? 'pointer' : 'default' }}
                  onClick={movable ? () => onMove('t' + t.i) : undefined}
                >
                  {movable && (
                    <circle r="0.62" fill="none" stroke="#fde047" strokeWidth="0.12">
                      <animate attributeName="r" values="0.5;0.7;0.5" dur="0.9s" repeatCount="indefinite" />
                    </circle>
                  )}
                  <ellipse cx="0" cy="0.3" rx="0.36" ry="0.13" fill="rgba(0,0,0,0.35)" />
                  <circle r="0.38" fill={`url(#tok${t.color})`} stroke="#ffffff" strokeWidth="0.07" />
                  <circle r="0.15" fill="#ffffff" opacity="0.85" />
                </g>
              )
            })}
          </g>
        </svg>
      </div>

      <div className="flex w-full items-end justify-between px-1">
        {seatBlock(3)}
        {seatBlock(2)}
      </div>
      <div className="mt-1 h-6 text-center text-xs font-bold text-yellow-200">{statusText}</div>
    </div>
  )
}
