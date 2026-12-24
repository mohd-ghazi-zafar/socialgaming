import React, { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Coins, Users, Zap, Lock, KeyRound, ChevronDown, Loader2, Eye, Gamepad2 } from 'lucide-react'
import { createTable, ensureGameAuth, fetchStats, joinByCode, listLiveTables, quickMatch, resync, watchByCode, watchTable } from './gameSocket'
import type { GameMode, RoomTable, ServerGame } from './gameSocket'
import { Avatar, GAME_ICON, GAME_META, MODE_META, MODE_RULES, modeLabel } from './ui'
import { TableScreen, useGameTable } from './GameTable'
import { useTableVoice } from './tableVoice'
import './games.css'

const GAMES: ServerGame[] = ['ludo', 'domino', 'chess', 'jakaro']

interface GameCenterProps {
  initialGame?: ServerGame | null
  coins?: number
  onClose: () => void
  onReward?: (coins: number) => void
}

const seatOptionsFor = (game: ServerGame, mode: GameMode) => MODE_META[game]?.[mode]?.seats || GAME_META[game].seatOptions

export const GameCenter: React.FC<GameCenterProps> = ({ initialGame, coins = 0, onClose, onReward }) => {
  const [game, setGame] = useState<ServerGame>(initialGame || 'ludo')
  const [mode, setMode] = useState<GameMode>('normal')
  const [seats, setSeats] = useState<number>(GAME_META[initialGame || 'ludo'].defaultSeats)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [codeOpen, setCodeOpen] = useState(false)
  const [codeInput, setCodeInput] = useState('')
  const [rulesOpen, setRulesOpen] = useState(false)
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [privateOpen, setPrivateOpen] = useState(false)
  const [live, setLive] = useState<RoomTable[]>([])
  const rewarded = useRef<Set<string>>(new Set())

  // only Game Center tables are shown here (room tables live inside voice rooms)
  const { table, emojis, exit, allow, notice, clearNotice } = useGameTable((u) => u.context !== 'room')
  // table voice: players + umpire talk, viewers listen
  const voice = useTableVoice(table?.tableId ?? null, !!table?.canSpeak, !!table)

  // live public tables of the selected game (to watch)
  useEffect(() => {
    if (table) return
    let alive = true
    const load = () => listLiveTables(game).then((res) => alive && res.success && setLive(res.tables || []))
    load()
    const t = setInterval(load, 5000)
    return () => {
      alive = false
      clearInterval(t)
    }
  }, [game, table])

  useEffect(() => {
    ensureGameAuth().then((res) => {
      if (!res.success) setError(res.message || 'Could not connect to the game server')
      else resync() // return to a match that is still running
    })
    const load = () => fetchStats().then((res) => res.success && setCounts(res.counts || {}))
    load()
    const t = setInterval(load, 15000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (table && table.status !== 'waiting') setGame(table.game)
    if (table?.result && !rewarded.current.has(table.tableId)) {
      rewarded.current.add(table.tableId)
      const r = table.result.rewards?.[table.mySeat] || 0
      if (r > 0) onReward?.(r)
    }
  }, [table, onReward])

  useEffect(() => {
    if (notice) {
      setError(notice)
      clearNotice()
    }
  }, [notice, clearNotice])

  const run = async (label: string, fn: () => Promise<any>) => {
    setBusy(label)
    setError(null)
    const res = await fn()
    setBusy(null)
    if (!res?.success) setError(res?.message || 'Something went wrong')
    return res
  }

  const doQuick = () => run('quick', () => quickMatch(game, seats, mode))
  const doCreate = async (asUmpire: boolean) => {
    const res = await run(asUmpire ? 'umpire' : 'create', () => createTable(game, seats, mode, asUmpire))
    if (res?.success) setPrivateOpen(false)
  }
  const doJoin = async (asViewer = false) => {
    const res = await run(asViewer ? 'watch-code' : 'join', () => (asViewer ? watchByCode(codeInput.trim()) : joinByCode(codeInput.trim())))
    if (res?.success) {
      setCodeOpen(false)
      setCodeInput('')
      if (res.tableId) {
        allow(res.tableId)
        resync()
      }
    }
  }
  const doWatch = async (tableId: string) => {
    allow(tableId)
    await run('watch:' + tableId, () => watchTable(tableId))
  }

  const playAgain = async () => {
    const g = table?.game || game
    const n = table?.seatsCount || seats
    const m = (table?.mode as GameMode) || mode
    await exit()
    setGame(g)
    setSeats(n)
    setMode(m)
    run('quick', () => quickMatch(g, n, m))
  }

  const pickGame = (g: ServerGame) => {
    setGame(g)
    const m = MODE_RULES.game[g][0]
    setMode(m)
    setSeats(MODE_META[g]?.[m]?.seats?.[0] || GAME_META[g].defaultSeats)
    setRulesOpen(false)
  }

  const pickMode = (m: GameMode) => {
    setMode(m)
    const opts = seatOptionsFor(game, m)
    if (!opts.includes(seats)) setSeats(opts.includes(GAME_META[game].defaultSeats) ? GAME_META[game].defaultSeats : opts[0])
  }

  // ------------------------------------------------------------ table (waiting room or live match)
  if (table) {
    return (
      <div className="flex h-[100dvh] max-h-full w-full flex-1 flex-col overflow-hidden">
        <TableScreen
          table={table}
          emojis={emojis}
          coins={coins}
          onExit={exit}
          onPlayAgain={playAgain}
          voice={{ on: voice.micOn, toggle: voice.toggleMic, mics: voice.mics, error: voice.error }}
        />
      </div>
    )
  }

  // ------------------------------------------------------------ lobby
  const meta = GAME_META[game]
  const modes = MODE_RULES.game[game]
  const seatOpts = seatOptionsFor(game, mode)
  return (
    <div className="gc-root gc-bg-lobby relative flex h-[100dvh] max-h-full w-full flex-1 flex-col overflow-hidden text-white">
      <div className="flex items-center gap-2 px-3 pt-3">
        <button type="button" onClick={onClose} className="gc-icon-btn flex h-9 w-9 items-center justify-center rounded-full active:scale-90" aria-label="Back">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <div className="gc-gold-text text-lg font-black leading-tight">Game Center</div>
          <div className="text-[10px] font-semibold text-purple-200/70">Play · Compete · Win</div>
        </div>
        <div className="gc-coin-pill flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-black text-yellow-200">
          <Coins className="h-3.5 w-3.5 text-yellow-300" />
          {coins.toLocaleString()}
        </div>
      </div>

      <div className="gc-scroll-y flex-1 overflow-y-auto pb-6">
        {/* game picker */}
        <div className="gc-scroll-x mt-3 flex gap-3 overflow-x-auto px-3 pb-2 pt-1">
          {GAMES.map((g) => {
            const m = GAME_META[g]
            const active = g === game
            return (
              <button
                key={g}
                type="button"
                onClick={() => pickGame(g)}
                className={`relative w-[78px] shrink-0 overflow-hidden rounded-2xl transition-all duration-200 ${active ? 'scale-105 ring-[3px] ring-yellow-300 shadow-[0_0_18px_rgba(250,204,21,0.5)]' : 'opacity-70'}`}
              >
                <img src={m.cover} alt={m.title} className="aspect-[1097/1434] w-full object-cover" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent pb-1 pt-4 text-center text-[11px] font-black">{m.title}</span>
              </button>
            )
          })}
        </div>

        {/* hero */}
        <div className="mx-3 mt-3 overflow-hidden rounded-[26px] p-[2px]" style={{ background: 'linear-gradient(135deg,#ffe58a,#c58b1c 40%,#7e22ce)' }}>
          <div className="relative overflow-hidden rounded-[24px] bg-[#1a0b3d]">
            <img src={meta.cover} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-[2px]" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1a0b3d] via-[#1a0b3d]/70 to-transparent" />
            <div className="relative flex items-end gap-3 p-4 pt-10">
              <img src={meta.cover} alt="" className="h-28 w-[86px] rounded-2xl object-cover shadow-xl ring-2 ring-white/30" />
              <div className="flex-1 pb-1">
                <div className="flex items-baseline gap-2">
                  <h1 className="text-2xl font-black">{meta.title}</h1>
                  <span className="text-sm font-bold text-yellow-300/90">{meta.arabic}</span>
                </div>
                <p className="mt-0.5 text-xs text-purple-100/80">{MODE_META[game]?.[mode]?.desc || meta.tagline}</p>
                <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-green-500/20 px-2 py-0.5 text-[10px] font-bold text-green-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-400" />
                  {counts[game] || 0} playing now
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* game mode */}
        {modes.length > 1 && (
          <div className="mx-3 mt-4">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-purple-200/70">Game mode</div>
            <div className="grid grid-cols-2 gap-2">
              {modes.map((m) => {
                const mm = MODE_META[game]?.[m]
                return (
                  <button key={m} type="button" data-on={mode === m} onClick={() => pickMode(m)} className="gc-mode-pill rounded-2xl px-3 py-2.5 text-left active:scale-[0.98]">
                    <div className="flex items-center gap-1.5 text-sm font-black">
                      <span>{GAME_ICON[game]}</span>
                      {mm?.label}
                      <span className="ml-auto rounded-full bg-black/30 px-1.5 py-px text-[9px] font-black text-yellow-200">{mm?.short}</span>
                    </div>
                    <div className="mt-0.5 text-[10px] font-semibold leading-tight text-white/60">{mm?.desc}</div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* players */}
        {seatOpts.length > 1 && (
          <div className="mx-3 mt-4">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-purple-200/70">Players</div>
            <div className="flex gap-2">
              {seatOpts.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setSeats(n)}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-2xl py-2.5 text-sm font-black transition ${
                    seats === n ? 'bg-yellow-400 text-yellow-950 shadow-[0_4px_0_#a16207]' : 'bg-white/10 text-white/80'
                  }`}
                >
                  <Users className="h-4 w-4" /> {n} Players
                </button>
              ))}
            </div>
          </div>
        )}
        {(game === 'jakaro' || MODE_META[game]?.[mode]?.teams) && <p className="mx-3 mt-3 text-[11px] font-semibold text-purple-200/70">4 players · 2 vs 2 teams · partners sit opposite</p>}

        {/* actions */}
        <div className="mx-3 mt-5 space-y-3">
          <button
            type="button"
            disabled={!!busy}
            onClick={doQuick}
            className="gc-gold-btn gc-shine flex w-full items-center justify-center gap-2 rounded-[20px] py-4 text-lg font-black transition disabled:opacity-60"
          >
            {busy === 'quick' ? <Loader2 className="h-5 w-5 animate-spin" /> : <Zap className="h-5 w-5 fill-current" />}
            Quick Match
          </button>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={!!busy}
              onClick={() => setPrivateOpen(true)}
              className="gc-purple-btn flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-black text-white transition disabled:opacity-60"
            >
              {busy === 'create' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              Private Table
            </button>
            <button type="button" onClick={() => setCodeOpen(true)} className="flex items-center justify-center gap-2 rounded-2xl gc-glass py-3 text-sm font-black text-white active:scale-95">
              <KeyRound className="h-4 w-4" /> Join Code
            </button>
          </div>
          {error && <p className="rounded-xl bg-rose-500/15 px-3 py-2 text-center text-xs font-bold text-rose-200">{error}</p>}
        </div>

        {/* live tables to watch */}
        <div className="mx-3 mt-5">
          <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-purple-200/70">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" /> Live {meta.title} tables
            </span>
            <span className="normal-case tracking-normal text-white/40">watch · chat</span>
          </div>
          {live.length === 0 ? (
            <div className="rounded-2xl gc-glass px-4 py-4 text-center text-xs text-white/50">No public {meta.title} matches right now. Start a Quick Match!</div>
          ) : (
            <div className="space-y-2">
              {live.map((t) => {
                const seated = t.players.filter(Boolean)
                return (
                  <div key={t.tableId} className="gc-frame flex items-center gap-2.5 rounded-2xl px-3 py-2.5">
                    <div className="flex -space-x-2">
                      {t.players.map((p, i) =>
                        p ? (
                          <Avatar key={i} player={p as any} size={28} />
                        ) : (
                          <span key={i} className="flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-white/30 bg-black/30 text-[9px] text-white/40">+</span>
                        ),
                      )}
                    </div>
                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="flex items-center gap-1.5 text-xs font-black">
                        {GAME_ICON[t.game]} {modeLabel(t.game, t.mode)}
                        <span className={`rounded-full px-1.5 py-px text-[9px] font-black ${t.status === 'playing' ? 'bg-rose-500/25 text-rose-200' : 'bg-green-500/20 text-green-300'}`}>
                          {t.status === 'playing' ? 'LIVE' : 'WAITING'}
                        </span>
                      </div>
                      <div className="truncate text-[10px] font-semibold text-white/50">
                        {seated.map((p: any) => p.name).join(' · ') || 'Open table'} · <Eye className="inline h-3 w-3" /> {t.viewers}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!!busy}
                      onClick={() => doWatch(t.tableId)}
                      className="flex shrink-0 items-center gap-1 rounded-full bg-sky-500/90 px-3 py-1.5 text-[11px] font-black shadow active:scale-95 disabled:opacity-60"
                    >
                      {busy === 'watch:' + t.tableId ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Eye className="h-3.5 w-3.5" />} Watch
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* rules */}
        <div className="mx-3 mt-5 rounded-2xl gc-glass">
          <button type="button" onClick={() => setRulesOpen((o) => !o)} className="flex w-full items-center justify-between px-4 py-3 text-sm font-black">
            How to play
            <ChevronDown className={`h-4 w-4 transition ${rulesOpen ? 'rotate-180' : ''}`} />
          </button>
          {rulesOpen && (
            <ul className="space-y-2 px-4 pb-4 text-xs text-purple-100/85">
              {meta.rules.map((r, i) => (
                <li key={i} className="flex gap-2">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-yellow-400 text-[9px] font-black text-yellow-950">{i + 1}</span>
                  {r}
                </li>
              ))}
              {game === 'domino' && mode === 'fasuly' && (
                <li className="flex gap-2">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-yellow-400 text-[9px] font-black text-yellow-950">★</span>
                  Fasuly: 2 vs 2 — your partner sits opposite. The winning team scores the pips left in the other team's hands.
                </li>
              )}
              {game === 'jakaro' && mode === 'crazy' && (
                <li className="flex gap-2">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-yellow-400 text-[9px] font-black text-yellow-950">★</span>
                  Crazy: the deck has 2 Jokers that can be played as any card, and turns are only 15 seconds.
                </li>
              )}
            </ul>
          )}
        </div>
      </div>

      {privateOpen && (
        <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60" onClick={() => setPrivateOpen(false)}>
          <div className="gc-slide-up gc-sheet w-full rounded-t-[28px] p-5 pb-8" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/30" />
            <h3 className="text-center text-lg font-black">Private {meta.title} table</h3>
            <p className="mt-1 text-center text-xs text-purple-200/70">
              {MODE_META[game]?.[mode]?.label || modeLabel(game, mode)} · {seats} players · invite friends with a code
            </p>
            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                disabled={!!busy}
                onClick={() => doCreate(false)}
                className="gc-mode-pill flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left active:scale-[0.98] disabled:opacity-60"
                data-on="true"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-yellow-400/20">
                  {busy === 'create' ? <Loader2 className="h-5 w-5 animate-spin" /> : <Gamepad2 className="h-5 w-5 text-yellow-300" />}
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-black">Play</span>
                  <span className="block text-[11px] font-semibold text-white/60">Take a seat · voice + text chat</span>
                </span>
              </button>
              <button
                type="button"
                disabled={!!busy}
                onClick={() => doCreate(true)}
                className="gc-mode-pill flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left active:scale-[0.98] disabled:opacity-60"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-400/20 text-xl">
                  {busy === 'umpire' ? <Loader2 className="h-5 w-5 animate-spin" /> : '🧑‍⚖️'}
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-black">Be the Umpire</span>
                  <span className="block text-[11px] font-semibold text-white/60">Referee the match · start, remove players, end · voice + text</span>
                </span>
              </button>
            </div>
            {error && <p className="mt-3 text-center text-xs font-bold text-rose-300">{error}</p>}
          </div>
        </div>
      )}

      {codeOpen && (
        <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60" onClick={() => setCodeOpen(false)}>
          <div className="gc-slide-up gc-sheet w-full rounded-t-[28px] p-5 pb-8" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/30" />
            <h3 className="text-center text-lg font-black">Join a private table</h3>
            <p className="mt-1 text-center text-xs text-purple-200/70">Enter the 6-digit code — play in an open seat or watch the match</p>
            <input
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
              inputMode="numeric"
              autoFocus
              placeholder="••••••"
              className="mt-4 w-full rounded-2xl border-2 border-yellow-300/50 bg-black/30 py-3 text-center text-3xl font-black tracking-[0.4em] text-yellow-300 outline-none placeholder:text-white/20 focus:border-yellow-300"
            />
            <button
              type="button"
              disabled={codeInput.length !== 6 || !!busy}
              onClick={() => doJoin(false)}
              className="gc-gold-btn mt-4 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-black disabled:opacity-50"
            >
              {busy === 'join' && <Loader2 className="h-4 w-4 animate-spin" />}
              Join as Player
            </button>
            <button
              type="button"
              disabled={codeInput.length !== 6 || !!busy}
              onClick={() => doJoin(true)}
              className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-500/20 py-3 text-sm font-black text-sky-100 ring-1 ring-sky-400/40 disabled:opacity-50"
            >
              {busy === 'watch-code' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />}
              Watch (text chat only)
            </button>
            {error && <p className="mt-3 text-center text-xs font-bold text-rose-300">{error}</p>}
          </div>
        </div>
      )}
    </div>
  )
}

export default GameCenter
