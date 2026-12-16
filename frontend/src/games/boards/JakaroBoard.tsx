import React, { useEffect, useMemo, useState } from 'react'
import type { BoardProps } from './types'
import { SEAT_COLORS } from '../ui'

const COLORS = SEAT_COLORS.jakaro
const DARK = ['#7f1d1d', '#1e3a8a', '#854d0e', '#14532d']
const SUIT: Record<string, string> = { S: '♠', H: '♥', D: '♦', C: '♣' }
const RED = new Set(['H', 'D'])
const LOOP = 76

/** rotate (x,y) by s quarter turns: bottom side → right → top → left */
function rot(x: number, y: number, s: number): [number, number] {
  let px = x, py = y
  for (let i = 0; i < ((s % 4) + 4) % 4; i++) {
    const nx = py
    py = 100 - px
    px = nx
  }
  return [px, py]
}

function loopPoint(j: number): [number, number] {
  const side = Math.floor(j / 19)
  const t = (j % 19) + 0.5
  return rot(12 + t * 4, 88, side)
}

const BASE: [number, number][] = [[45, 72], [55, 72], [45, 80], [55, 80]]
const homePoint = (seat: number, k: number) => rot(12 + 4.3 * (k + 1.2), 88 - 4.3 * (k + 1.2), seat)

function marblePoint(seat: number, p: number, i: number): [number, number] {
  if (p < 0) return rot(BASE[i][0], BASE[i][1], seat)
  if (p < LOOP) return loopPoint((seat * 19 + p) % LOOP)
  return homePoint(seat, p - LOOP)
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
  const red = RED.has(suit)
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={`relative shrink-0 rounded-[10px] border bg-gradient-to-b from-white to-slate-100 shadow-[0_4px_10px_rgba(0,0,0,0.45)] transition-all duration-150 ${
        selected ? '-translate-y-4 border-yellow-400 ring-2 ring-yellow-300' : glow ? '-translate-y-1 border-yellow-200 gc-glow' : 'border-slate-300'
      } ${dim ? 'opacity-50' : ''}`}
      style={{ width: w, height: w * 1.4, color: red ? '#dc2626' : '#111827' }}
    >
      <span className="absolute left-1 top-0.5 text-left text-[13px] font-black leading-none">
        {rank}
        <br />
        <span className="text-[11px]">{SUIT[suit]}</span>
      </span>
      <span className="absolute inset-0 flex items-center justify-center text-[28px]">{SUIT[suit]}</span>
      <span className="absolute bottom-0.5 right-1 rotate-180 text-[13px] font-black leading-none">{rank}</span>
    </button>
  )
}

const CardBack: React.FC<{ w?: number }> = ({ w = 18 }) => (
  <span
    className="inline-block rounded-[3px] border border-white/40"
    style={{ width: w, height: w * 1.4, background: 'repeating-linear-gradient(45deg,#7e22ce 0 3px,#581c87 3px 6px)' }}
  />
)

export const JakaroBoard: React.FC<BoardProps> = ({ u, onMove, renderSeat, toast }) => {
  const v = u.view
  const mySeat = u.mySeat < 0 ? 0 : u.mySeat
  const legal: any[] = u.legal || []
  const [card, setCard] = useState<number | null>(null)
  const [marble, setMarble] = useState<string | null>(null)

  useEffect(() => {
    setCard(null)
    setMarble(null)
    for (const e of u.events || []) {
      if (e.type === 'capture') {
        const victimTeam = e.victim % 2 === mySeat % 2
        toast(victimTeam ? `${e.victim === mySeat ? 'Your' : 'Partner’s'} marble was knocked home 😱` : 'Knocked home! 💥')
      }
      if (e.type === 'deal') toast('New cards dealt 🃏')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [u.seq])

  const onlyBurn = legal.length > 0 && legal.every((m) => m.kind === 'burn')
  const cardHasMoves = useMemo(() => {
    const s = new Set<number>()
    legal.forEach((m) => m.kind !== 'burn' && s.add(m.card))
    return s
  }, [legal])

  const cardOptions = useMemo(() => legal.filter((m) => m.card === card), [legal, card])
  const filtered = useMemo(
    () => cardOptions.filter((m) => !marble || (m.marbles[0] && `${m.marbles[0].seat}.${m.marbles[0].i}` === marble)),
    [cardOptions, marble],
  )
  const selectable = useMemo(() => {
    const s = new Set<string>()
    cardOptions.forEach((m) => m.marbles[0] && s.add(`${m.marbles[0].seat}.${m.marbles[0].i}`))
    return s
  }, [cardOptions])
  const involved = useMemo(() => {
    const s = new Set<string>()
    filtered.forEach((m) => m.marbles.forEach((x: any) => s.add(`${x.seat}.${x.i}`)))
    return s
  }, [filtered])

  const tapCard = (id: number) => {
    if (card === id) {
      setCard(null)
      setMarble(null)
      return
    }
    const opts = legal.filter((m) => m.card === id)
    if (!opts.length) return
    if (opts.length === 1 && opts[0].kind === 'burn') {
      onMove(opts[0].key)
      return
    }
    setCard(id)
    setMarble(null)
  }

  const tapMarble = (key: string) => {
    if (!card || !selectable.has(key)) return
    const opts = cardOptions.filter((m) => `${m.marbles[0].seat}.${m.marbles[0].i}` === key)
    if (opts.length === 1) {
      onMove(opts[0].key)
      return
    }
    setMarble(marble === key ? null : key)
  }

  const describe = (m: any) => {
    const dots = m.marbles.map((x: any, idx: number) => (
      <span key={idx} className="inline-flex items-center">
        {idx > 0 && <span className="mx-0.5 text-white/60">{m.kind === 'swap' ? '⇄' : '+'}</span>}
        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-black text-white" style={{ background: COLORS[x.seat] }}>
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

  const hand = (v.myHand || []) as { id: number; rank: string; suit: string }[]
  const pos = (offset: number) => (mySeat + offset) % 4
  const handBadge = (s: number) => (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: v.handCounts[s] }).map((_, i) => (
        <CardBack key={i} w={9} />
      ))}
      {s % 2 === mySeat % 2 && s !== mySeat && <span className="ml-1 rounded-full bg-emerald-500 px-1.5 text-[9px] font-black text-white">PARTNER</span>}
    </div>
  )

  const statusText = (() => {
    if (u.status !== 'playing') return ''
    if (u.turnSeat !== mySeat) return `${u.players[u.turnSeat ?? 0]?.name || 'Player'} is playing…`
    if (onlyBurn) return 'No playable card — tap one to burn it'
    if (!card) return v.controls !== mySeat ? 'Your marbles are home! Play for your partner' : 'Your turn — pick a card'
    if (card && selectable.size > 1 && !marble) return 'Tap a glowing marble or choose below'
    return 'Choose a move'
  })()

  return (
    <div className="flex flex-1 flex-col px-1 py-1">
      <div className="flex justify-center">{renderSeat(pos(2), { compact: true, badge: handBadge(pos(2)) })}</div>

      <div className="relative flex flex-1 items-center">
        <div className="absolute left-0 top-1/2 z-10 -translate-y-1/2">{renderSeat(pos(3), { compact: true, badge: handBadge(pos(3)) })}</div>
        <div className="absolute right-0 top-1/2 z-10 -translate-y-1/2">{renderSeat(pos(1), { compact: true, badge: handBadge(pos(1)) })}</div>

        <div className="mx-auto w-full max-w-[330px] aspect-square">
          <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-[0_10px_24px_rgba(0,0,0,0.55)]">
            <defs>
              {COLORS.map((c, i) => (
                <radialGradient key={i} id={`mb${i}`} cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="40%" stopColor={c} />
                  <stop offset="100%" stopColor={DARK[i]} />
                </radialGradient>
              ))}
              <linearGradient id="jkWood" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f6e3b4" />
                <stop offset="100%" stopColor="#d9b878" />
              </linearGradient>
            </defs>
            <rect x="3" y="3" width="94" height="94" rx="10" fill="#6b3e1f" />
            <rect x="5" y="5" width="90" height="90" rx="8" fill="url(#jkWood)" />
            <g transform={`rotate(${90 * mySeat} 50 50)`}>
              {/* side tints */}
              {[0, 1, 2, 3].map((s) => {
                const [x1, y1] = rot(12, 92, s)
                const [x2, y2] = rot(88, 84, s)
                return (
                  <rect key={s} x={Math.min(x1, x2)} y={Math.min(y1, y2)} width={Math.abs(x2 - x1)} height={Math.abs(y2 - y1)} rx="2" fill={COLORS[s]} opacity="0.18" />
                )
              })}
              {/* loop holes */}
              {Array.from({ length: LOOP }, (_, j) => {
                const [x, y] = loopPoint(j)
                const startSeat = j % 19 === 0 ? j / 19 : -1
                return (
                  <circle
                    key={j}
                    cx={x}
                    cy={y}
                    r={startSeat >= 0 ? 1.9 : 1.45}
                    fill={startSeat >= 0 ? COLORS[startSeat] : '#8b5a2b'}
                    stroke={startSeat >= 0 ? '#fff' : '#5b3a1a'}
                    strokeWidth={startSeat >= 0 ? 0.5 : 0.25}
                    opacity={startSeat >= 0 ? 0.85 : 0.75}
                  />
                )
              })}
              {/* home lanes + bases */}
              {[0, 1, 2, 3].map((s) => (
                <g key={s}>
                  {[0, 1, 2, 3].map((k) => {
                    const [x, y] = homePoint(s, k)
                    return <circle key={k} cx={x} cy={y} r="1.7" fill="#fff" stroke={COLORS[s]} strokeWidth="0.7" />
                  })}
                  {BASE.map(([bx, by], i) => {
                    const [x, y] = rot(bx, by, s)
                    return <circle key={i} cx={x} cy={y} r="2.6" fill="rgba(0,0,0,0.18)" stroke={COLORS[s]} strokeWidth="0.5" />
                  })}
                </g>
              ))}
              {/* marbles */}
              {v.marbles.map((arr: number[], s: number) =>
                arr.map((p, i) => {
                  const [x, y] = marblePoint(s, p, i)
                  const key = `${s}.${i}`
                  const canTap = card !== null && selectable.has(key)
                  const hi = card !== null && involved.has(key)
                  return (
                    <g
                      key={key}
                      className="gc-marble"
                      style={{ transform: `translate(${x}px, ${y}px)`, cursor: canTap ? 'pointer' : 'default' }}
                      onClick={canTap ? () => tapMarble(key) : undefined}
                    >
                      {(canTap || hi) && (
                        <circle r="3.4" fill="none" stroke={marble === key ? '#4ade80' : '#fde047'} strokeWidth="0.7">
                          <animate attributeName="r" values="2.8;3.8;2.8" dur="1s" repeatCount="indefinite" />
                        </circle>
                      )}
                      <circle r="2.35" fill={`url(#mb${s})`} stroke="#fff" strokeWidth="0.35" />
                      <text
                        y="0.85"
                        textAnchor="middle"
                        fontSize="2.4"
                        fontWeight="900"
                        fill="#fff"
                        transform={`rotate(${-90 * mySeat})`}
                        style={{ pointerEvents: 'none' }}
                      >
                        {i + 1}
                      </text>
                    </g>
                  )
                }),
              )}
            </g>
            {/* center: last card + deck */}
            <circle cx="50" cy="50" r="13" fill="rgba(0,0,0,0.12)" />
          </svg>
        </div>

        <div className="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2">
          {v.lastCard ? (
            <div className="relative">
              <PlayingCard rank={v.lastCard.rank} suit={v.lastCard.suit} w={40} />
              <span className="absolute -bottom-2 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border border-white" style={{ background: COLORS[v.lastCard.seat] }} />
            </div>
          ) : (
            <span className="text-[10px] font-black text-amber-900/60">JAKARO</span>
          )}
        </div>
      </div>

      {/* options */}
      <div className="min-h-[38px] px-2">
        {card !== null && filtered.length > 0 && (
          <div className="gc-slide-up gc-scroll-x flex gap-1.5 overflow-x-auto pb-1">
            {filtered.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => onMove(m.key)}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-black ${m.kind === 'burn' ? 'bg-rose-600 text-white' : 'gc-gold-btn'}`}
              >
                {describe(m)}
              </button>
            ))}
          </div>
        )}
        {(card === null || filtered.length === 0) && <div className="py-2 text-center text-xs font-bold text-yellow-200">{statusText}</div>}
      </div>

      <div className="flex items-end gap-2">
        {renderSeat(mySeat, { compact: true })}
        <div className="gc-scroll-x flex flex-1 items-end justify-center gap-1.5 overflow-x-auto pt-5 pb-1">
          {hand.map((c) => {
            const myTurn = u.turnSeat === mySeat
            const usable = myTurn && (cardHasMoves.has(c.id) || onlyBurn)
            return (
              <PlayingCard
                key={c.id}
                rank={c.rank}
                suit={c.suit}
                w={hand.length > 4 ? 50 : 56}
                selected={card === c.id}
                glow={usable && card === null}
                dim={myTurn && !usable}
                onClick={usable ? () => tapCard(c.id) : undefined}
              />
            )
          })}
          {hand.length === 0 && <span className="pb-6 text-xs text-white/50">Waiting for the next deal…</span>}
        </div>
      </div>
    </div>
  )
}
