import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Eye, Gamepad2, Loader2, Plus, RefreshCw, X } from 'lucide-react'
import { createRoomTable, ensureGameAuth, leaveTable, listRoomTables, resync, sitAtTable, watchTable } from './gameSocket'
import type { GameMode, RoomTable, ServerGame } from './gameSocket'
import { Avatar, GAME_ICON, GAME_META, ROOM_DOMINO, MODE_META, MODE_RULES, SEAT_COLORS, modeLabel } from './ui'
import { TableScreen, useGameTable } from './GameTable'
import type { VoiceControl } from './GameTable'
import './games.css'

const ROOM_GAMES: ServerGame[] = ['domino', 'jakaro', 'ludo', 'chess']

interface RoomGamesProps {
  roomId: string
  onClose: () => void
  /** the voice room's mic (players & umpire can speak, viewers cannot) */
  voice?: VoiceControl
}

/**
 * Games inside a voice room. Separate from the Game Center: room tables use the room modes
 * (Domino 50 / Fasuli, Jakaro Basic / Crazy, …), are run by an umpire and can be watched by any
 * number of viewers (text chat only).
 */
export const RoomGames: React.FC<RoomGamesProps> = ({ roomId, onClose, voice }) => {
  const [tab, setTab] = useState<'live' | 'create'>('live')
  const [tables, setTables] = useState<RoomTable[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [game, setGame] = useState<ServerGame>('domino')
  const [mode, setMode] = useState<GameMode>(MODE_RULES.room.domino[0])
  const [seats, setSeats] = useState(ROOM_DOMINO[0].seats) // domino only; other games have a fixed size here
  const [asPlayer, setAsPlayer] = useState(false)

  const { table, emojis, exit, allow, notice, clearNotice } = useGameTable((u) => u.context === 'room' && u.roomId === roomId)

  // viewers/umpires stop watching when the panel closes; seated players keep their seat
  const tableRef = useRef(table)
  tableRef.current = table
  useEffect(
    () => () => {
      const t = tableRef.current
      if (t && t.myRole === 'viewer') leaveTable(t.tableId)
    },
    [],
  )

  const refresh = useCallback(async () => {
    const res = await listRoomTables(roomId)
    setLoading(false)
    if (res.success) setTables(res.tables || [])
    else if (res.message) setError(res.message)
  }, [roomId])

  useEffect(() => {
    ensureGameAuth().then((res) => {
      if (!res.success) setError(res.message || 'Could not connect to the game server')
      else resync() // returns us to a room match we are still part of
    })
    refresh()
    const t = setInterval(refresh, 4000)
    return () => clearInterval(t)
  }, [refresh])

  useEffect(() => {
    if (notice) {
      setError(notice)
      clearNotice()
      refresh()
    }
  }, [notice, clearNotice, refresh])

  const run = async (label: string, fn: () => Promise<any>) => {
    setBusy(label)
    setError(null)
    const res = await fn()
    setBusy(null)
    if (!res?.success) setError(res?.message || 'Something went wrong')
    return res
  }

  const pickGame = (g: ServerGame) => {
    setGame(g)
    setMode(MODE_RULES.room[g][0])
    setSeats(ROOM_DOMINO[0].seats)
  }

  const create = async () => {
    const res = await run('create', () => createRoomTable(roomId, game, mode, asPlayer, game === 'domino' ? seats : undefined))
    if (res?.success) allow(res.tableId)
  }
  const sit = async (id: string) => {
    allow(id)
    await run('sit:' + id, () => sitAtTable(id))
  }
  const watch = async (id: string) => {
    allow(id)
    await run('watch:' + id, () => watchTable(id))
  }

  const leave = async () => {
    await exit()
    refresh()
  }

  if (table) {
    return (
      <div className="absolute inset-0 z-[60] flex flex-col">
        <TableScreen table={table} emojis={emojis} onExit={leave} voice={voice} />
      </div>
    )
  }

  const statusChip = (t: RoomTable) => {
    const filled = t.players.filter(Boolean).length
    if (t.status === 'playing')
      return (
        <span className="flex items-center gap-1 rounded-full bg-rose-500/20 px-2 py-0.5 text-[9px] font-black text-rose-200">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" /> LIVE
        </span>
      )
    if (t.status === 'finished') return <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-black text-white/60">FINISHED</span>
    return <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[9px] font-black text-emerald-200">WAITING {filled}/{t.seatsCount}</span>
  }

  return (
    <div className="gc-root absolute inset-0 z-[60] flex items-end justify-center bg-black/60" onClick={onClose}>
      <div className="gc-slide-up gc-sheet flex max-h-[88%] w-full flex-col rounded-t-[28px] text-white" onClick={(e) => e.stopPropagation()}>
        <div className="px-4 pt-3">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25" />
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-b from-[#ffe58a] to-[#c58b1c] text-yellow-950 shadow">
              <Gamepad2 className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <div className="gc-gold-text text-lg font-black leading-tight">Room Games</div>
              <div className="text-[10px] font-semibold text-white/50">4 players · umpire · unlimited viewers</div>
            </div>
            <button type="button" onClick={onClose} className="gc-icon-btn flex h-8 w-8 items-center justify-center rounded-full" aria-label="Close">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-1 rounded-full bg-black/30 p-1">
            {(['live', 'create'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`rounded-full py-2 text-xs font-black transition ${tab === k ? 'bg-yellow-400 text-yellow-950 shadow' : 'text-white/70'}`}
              >
                {k === 'live' ? `Tables${tables.length ? ` (${tables.length})` : ''}` : 'Create table'}
              </button>
            ))}
          </div>
        </div>

        <div className="gc-scroll-y flex-1 overflow-y-auto px-4 pb-6 pt-3">
          {error && <p className="mb-3 rounded-xl bg-rose-500/15 px-3 py-2 text-center text-xs font-bold text-rose-200">{error}</p>}

          {tab === 'live' && (
            <div className="space-y-3">
              {loading && (
                <div className="flex justify-center py-10">
                  <Loader2 className="h-6 w-6 animate-spin text-white/50" />
                </div>
              )}
              {!loading && tables.length === 0 && (
                <div className="py-8 text-center">
                  <div className="text-4xl">🎲</div>
                  <p className="mt-2 text-sm font-bold">No games in this room yet</p>
                  <p className="mt-1 text-xs text-white/50">Create a table and invite the room to play or watch.</p>
                  <button type="button" onClick={() => setTab('create')} className="gc-gold-btn mx-auto mt-4 flex items-center gap-1.5 rounded-2xl px-5 py-2.5 text-sm font-black">
                    <Plus className="h-4 w-4" /> Create table
                  </button>
                </div>
              )}
              {tables.map((t) => {
                const free = t.status === 'waiting' && t.players.some((p) => !p)
                const colors = SEAT_COLORS[t.game]
                return (
                  <div key={t.tableId} className="gc-frame rounded-2xl p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{GAME_ICON[t.game]}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-black">{GAME_META[t.game].title}</span>
                          <span className="rounded-full bg-yellow-400/90 px-1.5 py-px text-[9px] font-black uppercase text-yellow-950">{modeLabel(t.game, t.mode, t.seatsCount)}</span>
                          {statusChip(t)}
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-[10px] font-semibold text-white/50">
                          {t.umpire && <span>🧑‍⚖️ {t.umpire.name}</span>}
                          <span className="flex items-center gap-0.5">
                            <Eye className="h-3 w-3" /> {t.viewers}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-2.5 flex items-center gap-2">
                      <div className="flex flex-1 gap-1.5">
                        {t.players.map((p, s) => (
                          <div key={s} className="flex flex-col items-center gap-0.5">
                            {p ? (
                              <Avatar player={p} size={30} ring={colors[s] || '#facc15'} />
                            ) : (
                              <div className="h-[30px] w-[30px] rounded-full border-2 border-dashed border-white/25 bg-white/5" />
                            )}
                            <span className="text-[8px] font-black text-white/40">P{s + 1}</span>
                          </div>
                        ))}
                      </div>
                      {free && (
                        <button type="button" disabled={!!busy} onClick={() => sit(t.tableId)} className="gc-gold-btn flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-black disabled:opacity-60">
                          {busy === 'sit:' + t.tableId ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : '🎮'} Play
                        </button>
                      )}
                      {t.status !== 'finished' && (
                        <button type="button" disabled={!!busy} onClick={() => watch(t.tableId)} className="gc-icon-btn flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-black disabled:opacity-60">
                          {busy === 'watch:' + t.tableId ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Eye className="h-3.5 w-3.5" />} Watch
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
              {tables.length > 0 && (
                <button type="button" onClick={refresh} className="mx-auto flex items-center gap-1 text-[11px] font-bold text-white/50">
                  <RefreshCw className="h-3 w-3" /> Refresh
                </button>
              )}
            </div>
          )}

          {tab === 'create' && (
            <div>
              <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-purple-200/70">Game</div>
              <div className="grid grid-cols-4 gap-2">
                {ROOM_GAMES.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => pickGame(g)}
                    className={`relative overflow-hidden rounded-2xl transition-all ${g === game ? 'ring-[3px] ring-yellow-300 shadow-[0_0_14px_rgba(250,204,21,0.45)]' : 'opacity-65'}`}
                  >
                    <img src={GAME_META[g].cover} alt={GAME_META[g].title} className="aspect-[3/4] w-full object-cover" />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent pb-1 pt-3 text-center text-[10px] font-black">{GAME_META[g].title}</span>
                  </button>
                ))}
              </div>

              <div className="mb-2 mt-4 text-[11px] font-bold uppercase tracking-wider text-purple-200/70">Room mode</div>
              <div className="grid grid-cols-2 gap-2">
                {(game === 'domino' ? ROOM_DOMINO : MODE_RULES.room[game].map((m) => ({ mode: m, seats: 0, label: MODE_META[game]?.[m]?.label, desc: MODE_META[game]?.[m]?.desc }))).map((mm) => {
                  const pick = () => {
                    setMode(mm.mode)
                    setSeats(mm.seats)
                  }
                  return (
                    <button key={`${mm.mode}${mm.seats}`} type="button" data-on={mode === mm.mode && (game !== 'domino' || seats === mm.seats)} onClick={pick} className="gc-mode-pill rounded-2xl px-3 py-2.5 text-left">
                      <div className="text-sm font-black">
                        {GAME_ICON[game]} {mm.label}
                      </div>
                      <div className="mt-0.5 text-[10px] font-semibold leading-tight text-white/60">{mm.desc}</div>
                    </button>
                  )
                })}
              </div>

              <div className="mb-2 mt-4 text-[11px] font-bold uppercase tracking-wider text-purple-200/70">Your role</div>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" data-on={!asPlayer} onClick={() => setAsPlayer(false)} className="gc-mode-pill rounded-2xl px-3 py-2.5 text-left">
                  <div className="text-sm font-black">🧑‍⚖️ Umpire</div>
                  <div className="mt-0.5 text-[10px] font-semibold leading-tight text-white/60">Run the match: start, remove players, end</div>
                </button>
                <button type="button" data-on={asPlayer} onClick={() => setAsPlayer(true)} className="gc-mode-pill rounded-2xl px-3 py-2.5 text-left">
                  <div className="text-sm font-black">🎮 Player</div>
                  <div className="mt-0.5 text-[10px] font-semibold leading-tight text-white/60">Take seat P1 and play</div>
                </button>
              </div>

              <div className="mt-4 rounded-2xl bg-black/25 p-3 text-[11px] leading-relaxed text-white/70">
                <b className="text-white">Players</b> (up to {game === 'domino' ? seats : game === 'chess' ? 2 : 4}) — voice + text chat · <b className="text-white">Viewers</b> (unlimited) — text chat only ·{' '}
                <b className="text-white">Umpire</b> — match referee. {game === 'domino' && mode !== 'fasuly' ? 'The match can start with 2, 3 or 4 players.' : 'The match starts when real players have taken every seat.'}
              </div>

              <button
                type="button"
                disabled={!!busy}
                onClick={create}
                className="gc-gold-btn gc-shine mt-4 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-black disabled:opacity-60"
              >
                {busy === 'create' ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-5 w-5" />}
                Create {modeLabel(game, mode, seats)}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default RoomGames
