import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Clock } from 'lucide-react'
import type { BoardProps } from './types'
import { fmtClock, useNow } from '../ui'
import { sfx, haptic } from '../sfx'
// @ts-ignore -- side-effect CSS import (no vite-env.d.ts in this project yet)
import './chess.css'

const FILES = 'abcdefgh'
const GLYPH: Record<string, string> = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' }
const VALUE: Record<string, number> = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 }

const sqName = (i: number) => FILES[i % 8] + (8 - Math.floor(i / 8))
const sqIndex = (name: string) => (8 - Number(name[1])) * 8 + FILES.indexOf(name[0])

/** Shared gradients for the pieces (rendered once per board). */
const PieceDefs: React.FC = () => (
  <svg width="0" height="0" className="absolute" aria-hidden>
    <defs>
      <linearGradient id="cbIvory" x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="45%" stopColor="#fbf3df" />
        <stop offset="100%" stopColor="#d9c7a0" />
      </linearGradient>
      <linearGradient id="cbEbony" x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0%" stopColor="#6b6460" />
        <stop offset="35%" stopColor="#2b2725" />
        <stop offset="100%" stopColor="#0b0a09" />
      </linearGradient>
      <radialGradient id="cbShine" cx="35%" cy="20%" r="45%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.85)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0)" />
      </radialGradient>
    </defs>
  </svg>
)

/** Shaded chess piece: filled glyph with an ivory / ebony gradient, outline and highlight. */
const Piece: React.FC<{ code: string }> = ({ code }) => {
  const white = code[0] === 'w'
  const glyph = GLYPH[code[1]] + '\uFE0E'
  const font = '"Segoe UI Symbol", "Noto Sans Symbols 2", "DejaVu Sans", "Apple Symbols", serif'
  return (
    <svg viewBox="0 0 100 100" aria-label={code}>
      <ellipse cx="50" cy="90" rx="30" ry="6" fill="rgba(0,0,0,0.28)" />
      <text
        x="50"
        y="84"
        textAnchor="middle"
        fontSize="88"
        fontFamily={font}
        fill={white ? 'url(#cbIvory)' : 'url(#cbEbony)'}
        stroke={white ? '#3b2a14' : '#000'}
        strokeWidth={white ? 2.6 : 2}
        paintOrder="stroke"
      >
        {glyph}
      </text>
      <text x="50" y="84" textAnchor="middle" fontSize="88" fontFamily={font} fill="url(#cbShine)" opacity={white ? 0.55 : 0.4}>
        {glyph}
      </text>
    </svg>
  )
}

const MiniPiece: React.FC<{ code: string; size?: number }> = ({ code, size = 22 }) => (
  <span className="inline-block" style={{ width: size, height: size }}>
    <Piece code={code} />
  </span>
)

interface Anim {
  id: number
  glides: Record<number, { dx: number; dy: number }> // keyed by board index of the destination
  ghosts: { i: number; code: string }[]
}

export const ChessBoard: React.FC<BoardProps> = ({ u, onMove, renderSeat, toast, spectator }) => {
  const v = u.view
  const now = useNow(250)
  const watching = !!spectator || u.mySeat < 0
  const mySeat = watching ? -1 : u.mySeat
  const flip = mySeat === 1
  const myColor = mySeat === 1 ? 'b' : 'w'
  const bottomSeat = mySeat === 1 ? 1 : 0
  const topSeat = bottomSeat === 1 ? 0 : 1
  const [selected, setSelected] = useState<string | null>(null)
  const [promo, setPromo] = useState<{ from: string; to: string } | null>(null)
  const [anim, setAnim] = useState<Anim | null>(null)
  const histRef = useRef<HTMLDivElement>(null)
  const prevBoard = useRef<(string | null)[] | null>(null)

  const board = v.board as (string | null)[]
  const toView = (i: number) => (flip ? 63 - i : i)

  // ---- move / capture animation: diff the previous board against the new one
  useLayoutEffect(() => {
    const prev = prevBoard.current
    prevBoard.current = board
    if (!prev || prev === board) return
    const changedTo: number[] = []
    const vacated: number[] = []
    for (let i = 0; i < 64; i++) {
      if (prev[i] === board[i]) continue
      if (board[i]) changedTo.push(i)
      if (prev[i]) vacated.push(i)
    }
    if (!changedTo.length) return
    const used = new Set<number>()
    const glides: Anim['glides'] = {}
    const lm = v.lastMove as { from: string; to: string } | null
    const move = (from: number, to: number) => {
      const a = toView(from), b = toView(to)
      glides[to] = { dx: ((a % 8) - (b % 8)) * 100, dy: (Math.floor(a / 8) - Math.floor(b / 8)) * 100 }
      used.add(from)
    }
    if (lm) move(sqIndex(lm.from), sqIndex(lm.to))
    for (const to of changedTo) {
      if (glides[to]) continue
      const from = vacated.find((f) => !used.has(f) && f !== to && prev[f] === board[to] && board[f] !== prev[f])
      if (from !== undefined) move(from, to)
    }
    // anything that disappeared and was not the source of a glide got captured
    const ghosts = vacated
      .filter((i) => !used.has(i) && prev[i] && (!board[i] || board[i]![0] !== prev[i]![0]))
      .map((i) => ({ i, code: prev[i]! }))
    setAnim({ id: u.seq, glides, ghosts })
    if (ghosts.length) {
      sfx.capture() // includes its own haptic pattern
    } else {
      sfx.place()
      haptic(8)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board])

  useEffect(() => {
    if (!anim) return
    const t = setTimeout(() => setAnim((a) => (a && a.id === anim.id ? { ...a, ghosts: [] } : a)), 900)
    return () => clearTimeout(t)
  }, [anim])

  useEffect(() => {
    setSelected(null)
    setPromo(null)
    if (v.check && u.status === 'playing') toast(u.turnSeat === mySeat ? 'Check! ♚' : 'Check!')
    histRef.current?.scrollTo({ left: 99999, behavior: 'smooth' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [u.seq])

  const legal: any[] = watching ? [] : u.legal || []
  const targets = useMemo(() => new Set(legal.filter((m) => m.from === selected).map((m) => m.to)), [legal, selected])
  const movableFrom = useMemo(() => new Set(legal.map((m) => m.from)), [legal])

  const clockOf = (seat: number) => {
    const bank = u.clocks?.[seat] ?? 0
    if (u.status === 'playing' && u.turnSeat === seat && u.deadline) return Math.max(0, u.deadline - now)
    return bank
  }

  // v.captured.w = pieces White has captured (black pieces), v.captured.b = pieces Black has captured
  const capturedBy = (color: 'w' | 'b') => ((v.captured?.[color] || []) as string[]).slice().sort((a, b) => VALUE[b[1]] - VALUE[a[1]])
  const material = (color: 'w' | 'b') => capturedBy(color).reduce((s, p) => s + VALUE[p[1]], 0)
  const diff = material('w') - material('b')

  const kingInCheck = v.check ? board.indexOf((v.turn as string) + 'K') : -1

  const clickSquare = (name: string, piece: string | null) => {
    if (watching || u.turnSeat !== mySeat) return
    if (selected && targets.has(name)) {
      const options = legal.filter((m) => m.from === selected && m.to === name)
      if (options.length > 1) {
        setPromo({ from: selected, to: name })
        return
      }
      onMove(options[0].key)
      setSelected(null)
      return
    }
    if (piece && piece[0] === myColor && movableFrom.has(name)) {
      sfx.tap()
      setSelected(name === selected ? null : name)
    } else setSelected(null)
  }

  const playerBar = (seat: number) => {
    const color = seat === 0 ? 'w' : 'b'
    const adv = color === 'w' ? diff : -diff
    const active = u.status === 'playing' && u.turnSeat === seat
    const ms = clockOf(seat)
    const low = active && ms < 30000
    return (
      <div className="flex w-full items-center gap-2 px-3">
        {renderSeat(seat, { compact: true, align: 'left' })}
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="text-[11px] font-black uppercase tracking-wider text-white/60">{color === 'w' ? 'White' : 'Black'}</span>
          {adv > 0 && <span className="text-xs font-black text-emerald-300">+{adv} material</span>}
        </div>
        <div
          className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-lg font-black tabular-nums transition ${
            active
              ? low
                ? 'cb-clock-low border-red-300 bg-red-600 text-white shadow-[0_0_16px_rgba(239,68,68,0.7)]'
                : 'border-yellow-300/80 bg-gradient-to-b from-[#3b1a7a] to-[#1a0b3d] text-yellow-200 shadow-[0_0_14px_rgba(250,204,21,0.45)]'
              : 'border-white/10 bg-black/40 text-white/55'
          }`}
        >
          <Clock className="h-4 w-4" />
          {fmtClock(ms)}
        </div>
      </div>
    )
  }

  const capturedPanel = (pieceColor: 'b' | 'w') => {
    // pieces of `pieceColor` that were captured by the other side
    const by = pieceColor === 'b' ? 'w' : 'b'
    const list = capturedBy(by)
    const adv = by === 'w' ? diff : -diff
    return (
      <div className="cb-panel flex min-w-0 flex-1 flex-col rounded-xl px-2 py-1.5">
        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wide text-white/75">
          <span>Captured ({pieceColor === 'b' ? 'Black' : 'White'})</span>
          <span className="rounded-full bg-black/40 px-1.5 text-white/60">{list.length}</span>
        </div>
        <div className="mt-0.5 flex min-h-[22px] flex-wrap items-center">
          {list.map((p, i) => (
            <span key={`${p}-${i}`} className="gc-pop-in -mr-1">
              <MiniPiece code={p} size={20} />
            </span>
          ))}
          {list.length === 0 && <span className="text-[10px] font-semibold text-white/30">None yet</span>}
          {adv > 0 && <span className="ml-auto pl-1 text-[11px] font-black text-emerald-300">+{adv}</span>}
        </div>
      </div>
    )
  }

  // ---- squares (background + highlights + click targets)
  const lm = v.lastMove as { from: string; to: string } | null
  const squares = []
  for (let vi = 0; vi < 64; vi++) {
    const i = flip ? 63 - vi : vi
    const r = Math.floor(i / 8), c = i % 8
    const name = sqName(i)
    const piece = board[i]
    const dark = (r + c) % 2 === 1
    const isSel = selected === name
    const isTarget = targets.has(name)
    const showFile = vi >= 56
    const showRank = vi % 8 === 0
    const flash = anim?.ghosts.some((g) => g.i === i)
    const clickable = !watching && ((piece && piece[0] === myColor && movableFrom.has(name)) || isTarget)
    squares.push(
      <button
        key={name}
        type="button"
        onClick={() => clickSquare(name, piece)}
        className={`relative ${dark ? 'cb-sq-dark' : 'cb-sq-light'} ${clickable ? 'cursor-pointer' : 'cursor-default'}`}
      >
        {lm?.from === name && <span className="cb-last-from" />}
        {lm?.to === name && <span className="cb-last-to" />}
        {isSel && <span className="cb-sel" />}
        {flash && <span key={`f${anim!.id}`} className="cb-capflash" />}
        {kingInCheck === i && <span className="cb-check" />}
        {isTarget &&
          (piece ? (
            <span className="absolute inset-[4%] z-20 rounded-full border-[3.5px] border-[#4fb3ff] shadow-[0_0_10px_rgba(79,179,255,0.9)]" />
          ) : (
            <span className="absolute inset-0 z-20 flex items-center justify-center">
              <span className="cb-dot h-[28%] w-[28%] rounded-full bg-[#2f8fff]/70 shadow-[0_0_8px_rgba(79,179,255,0.9)]" />
            </span>
          ))}
        {showFile && (
          <span className="absolute bottom-0 right-0.5 z-[5] text-[9px] font-black" style={{ color: dark ? '#f6e3c1' : '#8e5a30' }}>
            {name[0]}
          </span>
        )}
        {showRank && (
          <span className="absolute left-0.5 top-0 z-[5] text-[9px] font-black" style={{ color: dark ? '#f6e3c1' : '#8e5a30' }}>
            {name[1]}
          </span>
        )}
      </button>,
    )
  }

  // ---- pieces layer (absolutely positioned so moves can glide)
  const pieces = []
  for (let i = 0; i < 64; i++) {
    const code = board[i]
    if (!code) continue
    const vi = toView(i)
    const g = anim?.glides[i]
    pieces.push(
      <div
        key={g ? `p${i}-${anim!.id}` : `p${i}`}
        className={`cb-piece ${g ? 'cb-glide' : ''}`}
        style={{
          left: `${(vi % 8) * 12.5}%`,
          top: `${Math.floor(vi / 8) * 12.5}%`,
          ...(g ? ({ '--dx': `${g.dx}%`, '--dy': `${g.dy}%` } as React.CSSProperties) : null),
        }}
      >
        <Piece code={code} />
      </div>,
    )
  }
  anim?.ghosts.forEach((gh) => {
    const vi = toView(gh.i)
    pieces.push(
      <div key={`g${gh.i}-${anim.id}`} className="cb-piece" style={{ left: `${(vi % 8) * 12.5}%`, top: `${Math.floor(vi / 8) * 12.5}%`, zIndex: 13 }}>
        <span className="cb-burst" />
        <div className="cb-ghost flex h-full w-full items-center justify-center">
          <Piece code={gh.code} />
        </div>
      </div>,
    )
  })

  // ---- blue arc from → to for the last move
  let arc: React.ReactNode = null
  if (lm) {
    const a = toView(sqIndex(lm.from)), b = toView(sqIndex(lm.to))
    const x1 = (a % 8) + 0.5, y1 = Math.floor(a / 8) + 0.5
    const x2 = (b % 8) + 0.5, y2 = Math.floor(b / 8) + 0.5
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2
    const len = Math.hypot(x2 - x1, y2 - y1) || 1
    const bend = Math.min(1.2, len * 0.28)
    const cx = mx + ((y1 - y2) / len) * bend, cy = my + ((x2 - x1) / len) * bend
    // stop slightly short of the target centre so the arrow head sits on the square edge
    const ex = x2 - ((x2 - cx) / Math.hypot(x2 - cx, y2 - cy)) * 0.28
    const ey = y2 - ((y2 - cy) / Math.hypot(x2 - cx, y2 - cy)) * 0.28
    const d = `M ${x1} ${y1} Q ${cx} ${cy} ${ex} ${ey}`
    arc = (
      <svg key={`arc-${lm.from}-${lm.to}`} viewBox="0 0 8 8" className="cb-arc-wrap pointer-events-none absolute inset-0 z-[15] h-full w-full">
        <defs>
          <marker id="cbArrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#8fd3ff" />
          </marker>
          <filter id="cbArcGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="0.08" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path d={d} fill="none" stroke="rgba(40,140,255,0.45)" strokeWidth="0.26" strokeLinecap="round" filter="url(#cbArcGlow)" />
        <path
          className="cb-arc"
          d={d}
          fill="none"
          stroke="#bfe6ff"
          strokeWidth="0.09"
          strokeLinecap="round"
          strokeDasharray="0.5 0.5"
          markerEnd="url(#cbArrow)"
        />
        <circle cx={x1} cy={y1} r="0.1" fill="#8fd3ff" />
      </svg>
    )
  }

  const history: string[] = v.history || []

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 py-2">
      <PieceDefs />
      {playerBar(topSeat)}

      <div className="relative px-2" style={{ width: 'min(100%, 410px, max(270px, calc(100dvh - 330px)))' }}>
        <div className="cb-frame">
          <div className="cb-wood">
            <div className="relative aspect-square w-full overflow-hidden rounded-[4px] shadow-[0_0_0_1px_rgba(0,0,0,0.6)]">
              <div className="grid h-full w-full grid-cols-8 grid-rows-8">{squares}</div>
              <div className="pointer-events-none absolute inset-0">{pieces}</div>
              {arc}
            </div>
          </div>
        </div>
        {watching && (
          <div className="pointer-events-none absolute left-1/2 top-2 z-30 -translate-x-1/2 rounded-full bg-black/60 px-3 py-0.5 text-[10px] font-black uppercase tracking-widest text-sky-200">
            Spectating
          </div>
        )}
        {promo && (
          <div className="absolute inset-0 z-30 flex items-center justify-center rounded-2xl bg-black/60">
            <div className="gc-pop-in rounded-[22px] p-[2px]" style={{ background: 'linear-gradient(180deg,#ffe58a,#c58b1c)' }}>
              <div className="rounded-[20px] bg-gradient-to-b from-[#3b1a7a] to-[#1a0b3d] p-3">
                <p className="gc-gold-text mb-2 text-center text-sm font-black">Promote to</p>
                <div className="flex gap-2">
                  {['q', 'r', 'b', 'n'].map((p) => (
                    <button
                      key={p}
                      type="button"
                      className="flex h-14 w-14 items-center justify-center rounded-xl border border-yellow-300/40 bg-gradient-to-b from-[#f6e3c1] to-[#d9b880] shadow-lg active:scale-90"
                      onClick={() => {
                        const m = legal.find((x) => x.from === promo.from && x.to === promo.to && x.promo === p)
                        if (m) onMove(m.key)
                        setPromo(null)
                        setSelected(null)
                      }}
                    >
                      <MiniPiece code={myColor + p.toUpperCase()} size={46} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex w-full max-w-[420px] gap-2 px-3">
        {capturedPanel('b')}
        {capturedPanel('w')}
      </div>

      {playerBar(bottomSeat)}

      <div ref={histRef} className="gc-scroll-x flex w-full gap-1 overflow-x-auto px-3 pb-1 text-[11px] font-bold">
        {history.length === 0 && (
          <span className="text-white/40">{!watching && u.turnSeat === mySeat ? 'You play White — make the first move' : 'White to move'}</span>
        )}
        {history.map((h, i) => (
          <span
            key={i}
            className={`shrink-0 rounded-md px-1.5 py-0.5 ${i === history.length - 1 ? 'bg-gradient-to-b from-yellow-300 to-amber-500 text-slate-900' : 'bg-white/10 text-white/80'}`}
          >
            {i % 2 === 0 && <span className="mr-1 opacity-50">{i / 2 + 1}.</span>}
            {h}
          </span>
        ))}
      </div>
    </div>
  )
}
