import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Clock } from 'lucide-react'
import type { BoardProps } from './types'
import { fmtClock, useNow } from '../ui'

const FILES = 'abcdefgh'
const GLYPH: Record<string, string> = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' }
const VALUE: Record<string, number> = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 }

const sqName = (i: number) => FILES[i % 8] + (8 - Math.floor(i / 8))

const Piece: React.FC<{ code: string; size?: string }> = ({ code, size = '2.1em' }) => {
  const white = code[0] === 'w'
  return (
    <span
      className="leading-none select-none"
      style={{
        fontSize: size,
        color: white ? '#fffaf0' : '#1c1917',
        textShadow: white
          ? '0 0 1px #000, 0 0 1px #000, 0 1px 1px #000, 0 2px 4px rgba(0,0,0,0.5)'
          : '0 0 1px #fff8, 0 2px 4px rgba(0,0,0,0.45)',
        fontFamily: '"Segoe UI Symbol", "Noto Sans Symbols 2", "DejaVu Sans", sans-serif',
      }}
    >
      {GLYPH[code[1]]}
      {'︎'}
    </span>
  )
}

export const ChessBoard: React.FC<BoardProps> = ({ u, onMove, renderSeat, toast }) => {
  const v = u.view
  const now = useNow(250)
  const mySeat = u.mySeat
  const flip = mySeat === 1
  const myColor = mySeat === 1 ? 'b' : 'w'
  const oppSeat = mySeat === 1 ? 0 : 1
  const [selected, setSelected] = useState<string | null>(null)
  const [promo, setPromo] = useState<{ from: string; to: string } | null>(null)
  const histRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setSelected(null)
    setPromo(null)
    if (v.check && u.status === 'playing') toast(u.turnSeat === mySeat ? 'Check! ♚' : 'Check!')
    histRef.current?.scrollTo({ left: 99999, behavior: 'smooth' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [u.seq])

  const legal: any[] = u.legal || []
  const targets = useMemo(() => new Set(legal.filter((m) => m.from === selected).map((m) => m.to)), [legal, selected])
  const movableFrom = useMemo(() => new Set(legal.map((m) => m.from)), [legal])

  const clockOf = (seat: number) => {
    const bank = u.clocks?.[seat] ?? 0
    if (u.status === 'playing' && u.turnSeat === seat && u.deadline) return Math.max(0, u.deadline - now)
    return bank
  }

  const material = (color: 'w' | 'b') => (v.captured[color] as string[]).reduce((s, p) => s + VALUE[p[1]], 0)
  const diff = material('w') - material('b')

  const kingInCheck = v.check ? (v.board as (string | null)[]).indexOf((v.turn as string) + 'K') : -1

  const clickSquare = (name: string, piece: string | null) => {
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
    if (piece && piece[0] === myColor && movableFrom.has(name)) setSelected(name === selected ? null : name)
    else setSelected(null)
  }

  const playerBar = (seat: number, top: boolean) => {
    const color = seat === 0 ? 'w' : 'b'
    const caps = (v.captured[color] as string[]).slice().sort((a, b) => VALUE[b[1]] - VALUE[a[1]])
    const adv = color === 'w' ? diff : -diff
    const active = u.status === 'playing' && u.turnSeat === seat
    const ms = clockOf(seat)
    return (
      <div className={`flex w-full items-center gap-2 px-3 ${top ? '' : 'flex-row'}`}>
        {renderSeat(seat, { compact: true, align: 'left' })}
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-0.5">
          {caps.map((p, i) => (
            <Piece key={i} code={p} size="1.05em" />
          ))}
          {adv > 0 && <span className="ml-1 text-xs font-black text-white/70">+{adv}</span>}
        </div>
        <div
          className={`flex items-center gap-1.5 rounded-xl px-3 py-2 font-mono text-lg font-black tabular-nums transition ${
            active ? (ms < 30000 ? 'bg-red-600 text-white animate-pulse' : 'bg-white text-slate-900') : 'bg-black/40 text-white/60'
          }`}
        >
          <Clock className="h-4 w-4" />
          {fmtClock(ms)}
        </div>
      </div>
    )
  }

  const squares = []
  for (let vi = 0; vi < 64; vi++) {
    const i = flip ? 63 - vi : vi
    const r = Math.floor(i / 8), c = i % 8
    const name = sqName(i)
    const piece = v.board[i] as string | null
    const dark = (r + c) % 2 === 1
    const isLast = v.lastMove && (v.lastMove.from === name || v.lastMove.to === name)
    const isSel = selected === name
    const isTarget = targets.has(name)
    const showFile = vi >= 56
    const showRank = vi % 8 === 0
    squares.push(
      <button
        key={name}
        type="button"
        onClick={() => clickSquare(name, piece)}
        className="relative flex items-center justify-center"
        style={{ background: dark ? '#b07d52' : '#f2dcb3' }}
      >
        {isLast && <span className="absolute inset-0" style={{ background: 'rgba(255, 221, 0, 0.42)' }} />}
        {isSel && <span className="absolute inset-0" style={{ background: 'rgba(80, 200, 120, 0.55)' }} />}
        {kingInCheck === i && (
          <span className="absolute inset-0" style={{ background: 'radial-gradient(circle, rgba(255,0,0,0.85) 0%, rgba(255,0,0,0.35) 55%, transparent 75%)' }} />
        )}
        {piece && (
          <span className={`relative z-10 ${movableFrom.has(name) && piece[0] === myColor ? 'cursor-pointer' : ''}`}>
            <Piece code={piece} size="clamp(22px, 8.4vw, 38px)" />
          </span>
        )}
        {isTarget &&
          (piece ? (
            <span className="absolute inset-[3px] z-20 rounded-full border-[4px] border-black/30" />
          ) : (
            <span className="absolute z-20 h-[30%] w-[30%] rounded-full bg-black/25" />
          ))}
        {showFile && (
          <span className="absolute bottom-0 right-0.5 text-[9px] font-black" style={{ color: dark ? '#f2dcb3' : '#b07d52' }}>
            {name[0]}
          </span>
        )}
        {showRank && (
          <span className="absolute left-0.5 top-0 text-[9px] font-black" style={{ color: dark ? '#f2dcb3' : '#b07d52' }}>
            {name[1]}
          </span>
        )}
      </button>,
    )
  }

  const history: string[] = v.history || []

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 py-2">
      {playerBar(oppSeat, true)}

      <div className="relative w-full max-w-[400px] px-2">
        <div className="rounded-xl p-[6px] shadow-[0_14px_30px_rgba(0,0,0,0.55)]" style={{ background: 'linear-gradient(135deg,#6b3e1f,#3d200c)' }}>
          <div className="grid aspect-square w-full grid-cols-8 grid-rows-8 overflow-hidden rounded-md">{squares}</div>
        </div>
        {promo && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/55 rounded-xl">
            <div className="gc-pop-in rounded-2xl bg-white p-3 shadow-2xl">
              <p className="mb-2 text-center text-xs font-black text-slate-700">Promote to</p>
              <div className="flex gap-2">
                {['q', 'r', 'b', 'n'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    className="flex h-14 w-14 items-center justify-center rounded-xl bg-amber-100 hover:bg-amber-200 active:scale-90"
                    onClick={() => {
                      const m = legal.find((x) => x.from === promo.from && x.to === promo.to && x.promo === p)
                      if (m) onMove(m.key)
                      setPromo(null)
                      setSelected(null)
                    }}
                  >
                    <Piece code={myColor + p.toUpperCase()} size="2.3em" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {playerBar(mySeat < 0 ? 0 : mySeat, false)}

      <div ref={histRef} className="gc-scroll-x flex w-full gap-1 overflow-x-auto px-3 pb-1 text-[11px] font-bold">
        {history.length === 0 && <span className="text-white/40">{u.turnSeat === mySeat ? 'You play White — make the first move' : 'White to move'}</span>}
        {history.map((h, i) => (
          <span key={i} className={`shrink-0 rounded-md px-1.5 py-0.5 ${i === history.length - 1 ? 'bg-yellow-400 text-slate-900' : 'bg-white/10 text-white/80'}`}>
            {i % 2 === 0 && <span className="mr-1 text-white/40">{i / 2 + 1}.</span>}
            {h}
          </span>
        ))}
      </div>
    </div>
  )
}
