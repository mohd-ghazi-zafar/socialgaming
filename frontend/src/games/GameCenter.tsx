import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, Coins, Eye, Loader2, Minus, Plus, ScrollText, Search, X } from 'lucide-react'
import { createTable, ensureGameAuth, fetchStats, joinByCode, leaveTable, listLiveTables, lookupRoom, playWithBots, quickMatch, resync, watchByCode, watchTable } from './gameSocket'
import type { GameMode, RoomTable, ServerGame } from './gameSocket'
import { Avatar, CASUAL_DOMINO, ConfirmDialog, DOMINO_CHOICES, GAME_META, MODE_META, MODE_RULES, modeLabel } from './ui'
import { TableScreen, useGameTable } from './GameTable'
import { useTableVoice } from './tableVoice'
import { GameArt } from './art'
import './games.css'

interface GameCenterProps {
  initialGame?: ServerGame | null
  coins?: number
  /** room ID from an invite link: join it right away */
  joinCode?: string | null
  onJoinCodeUsed?: () => void
  onClose: () => void
  /** coins won (+) or lost (−) in a match */
  onCoins?: (delta: number) => void
}

/** Battle entry fees — mirrors STAKES on the server. */
const STAKES = [800, 1000, 1500, 2000, 3000, 5000]

interface Choice {
  label: string
  desc: string
  mode: GameMode
  seats: number
}

/** What "Casual" and "Battle" let you pick for a game. */
function choicesFor(game: ServerGame): Choice[] {
  const meta = GAME_META[game]
  if (game === 'ludo') {
    return [...meta.seatOptions]
      .reverse()
      .map((n) => ({ label: `Ludo · ${n} players`, desc: MODE_META.ludo.normal!.desc, mode: 'normal' as GameMode, seats: n }))
  }
  if (game === 'domino') return DOMINO_CHOICES
  return MODE_RULES.game[game].map((m) => ({ label: modeLabel(game, m), desc: MODE_META[game][m]?.desc || '', mode: m, seats: meta.defaultSeats }))
}

/** mode cards: the last card of three keeps the yellow of the second of two */
const CARD_COLORS = ['gc-btn-blue', 'gc-btn-yellow', 'gc-btn-green']

type Sheet = null | 'casual' | 'battle' | 'bots' | 'bet' | 'create' | 'search' | 'rules'

export const GameCenter: React.FC<GameCenterProps> = ({ initialGame, joinCode, onJoinCodeUsed, coins = 0, onClose, onCoins }) => {
  const [game, setGame] = useState<ServerGame>(initialGame || 'ludo')
  const [sheet, setSheet] = useState<Sheet>(null)
  const [choice, setChoice] = useState<Choice>(() => choicesFor(initialGame || 'ludo')[0])
  const [bet, setBet] = useState(0) // index into STAKES
  const [asUmpire, setAsUmpire] = useState(false)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [live, setLive] = useState<RoomTable[]>([])
  const [playing, setPlaying] = useState(0)

  const [ask, setAsk] = useState<{ title: string; message: string; confirmLabel: string; onConfirm: () => void } | null>(null)

  // Game Center tables, plus a voice-room table joined by its room ID or invite link
  const roomTable = useRef<string | null>(null)
  const { table, emojis, exit, allow, notice, clearNotice } = useGameTable((u) => u.context !== 'room' || u.tableId === roomTable.current)
  // table voice: players + umpire talk, viewers listen (voice-room tables use the room's own mic)
  const ownVoice = !!table && table.context !== 'room'
  const voice = useTableVoice(ownVoice ? table!.tableId : null, ownVoice && !!table!.canSpeak, ownVoice)

  // rooms of this game that can be joined or watched
  useEffect(() => {
    if (table) return
    let alive = true
    const load = () => {
      listLiveTables(game).then((res) => alive && res.success && setLive(res.tables || []))
      fetchStats().then((res) => alive && res.success && setPlaying(res.counts?.[game] || 0))
    }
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
  }, [])

  const usedCode = useRef<string | null>(null)
  useEffect(() => {
    if (!joinCode || usedCode.current === joinCode) return
    usedCode.current = joinCode
    joinRoom(joinCode, true).then(() => onJoinCodeUsed?.())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [joinCode])

  // ------------------------------------------------------------ coins: every match is settled exactly once
  const settled = useRef(new Set<string>())
  const settle = useCallback(
    (key: string, delta: number) => {
      if (settled.current.has(key)) return
      settled.current.add(key)
      if (delta) onCoins?.(delta)
    },
    [onCoins],
  )
  const lastTable = useRef(table)
  useEffect(() => {
    const prev = lastTable.current
    lastTable.current = table
    if (prev?.stake && prev.status === 'playing' && prev.mySeat >= 0 && table && table.tableId !== prev.tableId) {
      settle(`${prev.tableId}:`, -prev.stake) // joined another room out of a running Battle
    }
    if (table) {
      setGame(table.game)
      setSheet(null)
      if (table.result && table.mySeat >= 0) settle(`${table.tableId}:${table.result.nextAt || ''}`, table.result.rewards?.[table.mySeat] || 0)
    } else if (prev?.stake && prev.status === 'playing' && prev.mySeat >= 0) {
      settle(`${prev.tableId}:`, -prev.stake) // left a running Battle: the entry fee is lost
    }
  }, [table, settle])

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

  const enter = async (label: string, fn: () => Promise<any>) => {
    const res = await run(label, fn)
    if (res?.success && res.tableId) {
      if (res.context === 'room') roomTable.current = res.tableId
      allow(res.tableId)
      resync()
      setSheet(null)
      setCode('')
    }
    return res
  }

  /** Join by room ID. From an invite link a full or running room is opened to watch. */
  const joinRoom = async (id: string, fromLink = false) => {
    const room = await run('join', () => lookupRoom(id))
    if (!room?.success) return
    setGame(room.game)
    if (fromLink && !room.myRole && !room.canPlay) return enter('watch', () => watchByCode(id))
    const fee = room.canPlay && !room.myRole ? room.stake : 0
    if (fee > coins) return setError(`This Battle costs ${fee} coins and you have ${coins}.`)
    const go = () => enter('join', () => joinByCode(id, fee))
    if (!fee && !room.inMatch) return go()
    setAsk({
      title: fee ? 'Join this Battle?' : 'Join this room?',
      message: `${fee ? `The entry fee is ${fee} coins.` : ''}${room.inMatch ? ' You are still in a match: joining surrenders it.' : ''}`.trim(),
      confirmLabel: 'Join',
      onConfirm: () => {
        setAsk(null)
        go()
      },
    })
  }

  const choices = choicesFor(game)
  const casual = game === 'domino' ? CASUAL_DOMINO : choices
  const open = (next: 'casual' | 'battle' | 'bots' | 'create' | 'search' | 'rules') => {
    setError(null)
    if (next === 'create') {
      setChoice(choices[0])
      setAsUmpire(false)
    }
    if (casual.length === 1 && next === 'casual') return start(casual[0], 0)
    if (choices.length === 1 && next === 'battle') {
      setChoice(choices[0])
      return setSheet('bet')
    }
    setSheet(next)
  }
  const start = (c: Choice, stake: number) => enter('quick', () => quickMatch(game, c.seats, c.mode, stake))
  /** Domino practice: a private table whose other seats are bots */
  const startBots = (c: Choice) =>
    enter('quick', async () => {
      const room = await createTable(game, c.seats, c.mode, false)
      if (!room.success) return room
      const res = await playWithBots(room.tableId!)
      if (!res.success) leaveTable(room.tableId!)
      return res.success ? room : res
    })
  const pick = (c: Choice) => {
    setChoice(c)
    if (sheet === 'battle') setSheet('bet')
    else if (sheet === 'bots') startBots(c)
    else start(c, 0)
  }

  const askDialog = ask && <ConfirmDialog {...ask} primary cancelLabel="Cancel" onCancel={() => setAsk(null)} />

  // ------------------------------------------------------------ table (waiting room or live match)
  if (table) {
    const again = table.stake && coins >= table.stake ? { game: table.game, seats: table.seatsCount, mode: table.mode as GameMode, stake: table.stake } : null
    return (
      <div className="relative flex h-[100dvh] max-h-full w-full flex-none flex-col overflow-hidden">
        {askDialog}
        <TableScreen
          table={table}
          emojis={emojis}
          onExit={exit}
          onPlayAgain={
            again
              ? async () => {
                  await exit()
                  enter('quick', () => quickMatch(again.game, again.seats, again.mode, again.stake))
                }
              : undefined
          }
          voice={ownVoice ? { on: voice.micOn, toggle: voice.toggleMic, mics: voice.mics, error: voice.error } : undefined}
        />
      </div>
    )
  }

  // ------------------------------------------------------------ game page
  const meta = GAME_META[game]
  const stake = STAKES[bet]
  const errorLine = error && <p className="mt-3 rounded-xl bg-rose-600/90 px-3 py-2 text-center text-xs font-bold text-white">{error}</p>
  const joining = busy === 'join' || busy === 'watch'

  return (
    <div className="gc-root gc-page relative flex h-[100dvh] max-h-full w-full flex-none flex-col overflow-hidden text-white" data-game={game}>
      <div className="flex shrink-0 items-center justify-between px-3 pt-3">
        <button type="button" onClick={onClose} className="gc-round" aria-label="Back">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1.5 text-sm font-black" aria-label={`${coins} coins`}>
          <Coins className="h-4 w-4 text-yellow-300" /> {coins.toLocaleString()}
        </div>
      </div>

      <div className="gc-scroll-y flex-1 overflow-y-auto px-6 pb-6">
        <div className="relative flex justify-center pt-4">
          <GameArt game={game} className="w-[62%] max-w-[250px]" />
          <button type="button" onClick={() => open('rules')} className="absolute -right-2 top-3 flex w-14 flex-col items-center gap-0.5 rounded-xl bg-black/35 py-2 text-[11px] font-bold active:scale-95">
            <ScrollText className="h-5 w-5 text-amber-300" /> Rule
          </button>
        </div>
        <div className="mx-auto mt-3 w-fit min-w-[190px] rounded-full bg-black/35 px-6 py-2.5 text-center text-base font-bold">{meta.title}</div>
        <p className="mt-1.5 text-center text-[11px] font-semibold text-white/70">{playing} playing now</p>

        <div className="mx-auto mt-3 max-w-[340px] space-y-3">
          <button type="button" disabled={!!busy} onClick={() => open('casual')} className="gc-btn gc-btn-yellow w-full py-3.5 text-lg">
            {busy === 'quick' && <Loader2 className="h-5 w-5 animate-spin" />} Casual
          </button>
          <button type="button" disabled={!!busy} onClick={() => open('battle')} className="gc-btn gc-btn-green w-full py-3.5 text-lg">
            Battle
          </button>
          {game === 'domino' && (
            <button type="button" disabled={!!busy} onClick={() => open('bots')} className="gc-btn gc-btn-blue w-full py-3.5 text-lg">
              🤖 Play with Bots
            </button>
          )}
          <div className="grid grid-cols-2 gap-3">
            <button type="button" disabled={!!busy} onClick={() => open('create')} className="gc-btn gc-btn-purple py-3 text-base">
              Create
            </button>
            <button type="button" disabled={!!busy} onClick={() => open('search')} className="gc-btn gc-btn-purple py-3 text-base">
              Search
            </button>
          </div>
          {!sheet && errorLine}
        </div>

        <h2 className="mt-6 text-base font-bold">Recommended Rooms</h2>
        <div className="mt-2 space-y-2.5">
          {live.length === 0 && <p className="rounded-2xl bg-black/25 px-4 py-5 text-center text-xs font-semibold text-white/65">No open {meta.title} rooms right now. Tap Casual to be the first.</p>}
          {live.map((t) => {
            const seated = t.players.filter(Boolean)
            const canPlay = t.status === 'waiting' && seated.length < t.seatsCount && !t.stake
            return (
              <div key={t.tableId} className="flex items-center gap-2.5 rounded-2xl bg-black/30 px-3 py-2.5">
                <div className="flex -space-x-2">
                  {seated.map((p, i) => (
                    <Avatar key={i} player={p} size={34} />
                  ))}
                </div>
                <div className="min-w-0 flex-1 leading-tight">
                  <div className="truncate text-sm font-bold" dir="auto">
                    {seated[0]?.name || 'Open room'}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] font-semibold text-white/60">
                    {modeLabel(t.game, t.mode, t.seatsCount)} · {seated.length}/{t.seatsCount}
                    {!!t.stake && ` · Bet ${t.stake}`} · <Eye className="inline h-3 w-3" /> {t.viewers}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!!busy}
                  onClick={() => (canPlay && t.code ? enter('join', () => joinByCode(t.code!)) : enter('watch', () => watchTable(t.tableId)))}
                  className="shrink-0 rounded-full bg-white/20 px-4 py-1.5 text-xs font-bold active:scale-95 disabled:opacity-60"
                >
                  {canPlay ? 'Join' : 'Watch'}
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* MODE: which variant to play */}
      {(sheet === 'casual' || sheet === 'battle' || sheet === 'bots') && (
        <div className="gc-overlay" onClick={() => setSheet(null)}>
          <div className="gc-slide-up gc-dark-sheet" role="dialog" aria-label="Mode" onClick={(e) => e.stopPropagation()}>
            <div className="relative py-4 text-center text-base font-bold">
              MODE
              <button type="button" onClick={() => setSheet(null)} className="absolute right-1 top-3 p-1" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 pb-6">
              {(sheet === 'casual' ? casual : choices).map((c, i) => (
                <button key={c.label} type="button" disabled={!!busy} onClick={() => pick(c)} className={`gc-btn gc-mode ${CARD_COLORS[choices.length === 3 && i ? 3 - i : i % 2]} w-full`}>
                  <span className="flex-1 text-left">
                    <span className="block text-lg">{c.label}</span>
                    <span className="block text-[11px] font-bold opacity-90">{c.desc}</span>
                  </span>
                  {busy === 'quick' && choice === c ? <Loader2 className="h-6 w-6 animate-spin" /> : <span className="gc-ticket" aria-hidden>★</span>}
                </button>
              ))}
              {errorLine}
            </div>
          </div>
        </div>
      )}

      {/* Battle: entry fee */}
      {sheet === 'bet' && (
        <div className="gc-overlay items-center px-4" onClick={() => setSheet(null)}>
          <div className="gc-bet gc-pop-in" role="dialog" aria-label="Choose bets" onClick={(e) => e.stopPropagation()}>
            <div className="relative py-3.5 text-center text-xl font-black">
              Choose Bets
              <button type="button" onClick={() => setSheet(null)} className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-blue-800 ring-2 ring-white/40" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="gc-bet-body">
              <div className="flex items-center justify-between rounded-lg border-2 border-white bg-indigo-600 p-2">
                <button type="button" disabled={bet === 0} onClick={() => setBet(bet - 1)} className="gc-btn gc-btn-blue h-11 w-11" aria-label="Lower bet">
                  <Minus className="h-6 w-6" strokeWidth={4} />
                </button>
                <span className="flex items-center gap-2 text-2xl font-black tabular-nums" aria-live="polite">
                  {stake} <Coins className="h-6 w-6 text-yellow-300" />
                </span>
                <button type="button" disabled={bet === STAKES.length - 1} onClick={() => setBet(bet + 1)} className="gc-btn gc-btn-blue h-11 w-11" aria-label="Higher bet">
                  <Plus className="h-6 w-6" strokeWidth={4} />
                </button>
              </div>
              <p className="mt-3 text-center text-sm font-bold">
                Bet range: {STAKES[0]} ~ {STAKES[STAKES.length - 1]}
              </p>
              <p className="mt-0.5 text-center text-[11px] font-semibold text-white/80">
                {choice.label} · the winners share the bets
              </p>
              <button type="button" disabled={!!busy || coins < stake} onClick={() => start(choice, stake)} className="gc-btn gc-btn-green mt-4 w-full py-4 text-xl">
                {busy === 'quick' && <Loader2 className="h-5 w-5 animate-spin" />} {coins < stake ? 'Not enough coins' : 'Start'}
              </button>
              {errorLine}
            </div>
          </div>
        </div>
      )}

      {/* Create a private room */}
      {sheet === 'create' && (
        <div className="gc-overlay" onClick={() => setSheet(null)}>
          <div className="gc-slide-up gc-white-sheet" role="dialog" aria-label="Create room" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setSheet(null)} className="absolute right-4 top-4" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-sm font-bold">Select Mode</h3>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              {choices.map((c) => (
                <button key={c.label} type="button" className="gc-pill" data-on={c.label === choice.label} onClick={() => setChoice(c)}>
                  {c.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500">{choice.desc}</p>
            <h3 className="mt-5 text-sm font-bold">Select Bet</h3>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <span className="gc-pill" data-on="true">
                Free
              </span>
            </div>
            <h3 className="mt-5 text-sm font-bold">Your Role</h3>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <button type="button" className="gc-pill" data-on={!asUmpire} onClick={() => setAsUmpire(false)}>
                Player
              </button>
              <button type="button" className="gc-pill" data-on={asUmpire} onClick={() => setAsUmpire(true)}>
                Umpire
              </button>
            </div>
            {errorLine}
            <button type="button" disabled={!!busy} onClick={() => enter('create', () => createTable(game, choice.seats, choice.mode, asUmpire))} className="gc-teal mt-7 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-base font-bold disabled:opacity-60">
              {busy === 'create' && <Loader2 className="h-4 w-4 animate-spin" />} Create
            </button>
          </div>
        </div>
      )}

      {/* Search by room ID */}
      {sheet === 'search' && (
        <div className="absolute inset-0 z-50 flex flex-col bg-white px-4 pt-4 text-slate-900" role="dialog" aria-label="Search">
          <div className="flex items-center gap-3">
            <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full bg-slate-100 px-4">
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                value={code}
                onChange={(e) => {
                  setError(null)
                  setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                }}
                inputMode="numeric"
                autoFocus
                placeholder="Search by Room ID"
                aria-label="Room ID"
                className="w-0 min-w-0 flex-1 bg-transparent text-base outline-none"
              />
            </label>
            <button type="button" onClick={() => setSheet(null)} className="text-sm font-bold">
              Cancel
            </button>
          </div>
          <p className="mt-6 text-center text-sm text-slate-500">Ask your friend for the 6-digit Room ID, then play in an open seat or watch the match.</p>
          <button type="button" disabled={code.length !== 6 || joining} onClick={() => joinRoom(code)} className="gc-teal mt-5 flex items-center justify-center gap-2 rounded-full py-3.5 text-base font-bold disabled:opacity-40">
            {busy === 'join' && <Loader2 className="h-4 w-4 animate-spin" />} Join room
          </button>
          <button type="button" disabled={code.length !== 6 || joining} onClick={() => enter('watch', () => watchByCode(code))} className="mt-2.5 flex items-center justify-center gap-2 rounded-full bg-slate-100 py-3.5 text-sm font-bold text-slate-600 disabled:opacity-40">
            <Eye className="h-4 w-4" /> Watch
          </button>
          {errorLine}
        </div>
      )}

      {askDialog}

      {sheet === 'rules' && (
        <div className="gc-overlay" onClick={() => setSheet(null)}>
          <div className="gc-slide-up gc-dark-sheet" role="dialog" aria-label="Rules" onClick={(e) => e.stopPropagation()}>
            <div className="relative py-4 text-center text-base font-bold">
              {meta.title} rules
              <button type="button" onClick={() => setSheet(null)} className="absolute right-1 top-3 p-1" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <ol className="list-decimal space-y-2 pb-8 pl-5 pr-2 text-sm text-white/85">
              {meta.rules.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  )
}

export default GameCenter
