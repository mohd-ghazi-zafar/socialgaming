import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, Coins, Copy, Check, Users, Zap, Lock, KeyRound, ChevronDown, Loader2, Bot, Share2, MessageCircle, Send, X } from 'lucide-react'
import { getAuthToken, getGameMessagesApi, sendGameMessageApi, clearGameChatApi } from '../services/api'
import {
  createTable,
  ensureGameAuth,
  fetchStats,
  joinByCode,
  leaveTable,
  onGameEmoji,
  onGameUpdate,
  quickMatch,
  sendEmoji,
  sendMove,
  startTable,
} from './gameSocket'
import type { GameUpdate, ServerGame } from './gameSocket'
import { Avatar, ConfirmDialog, EmojiPicker, GAME_META, PlayerSeat, ResultModal, SEAT_COLORS, Toast, useNow } from './ui'
import type { SeatOpts } from './boards/types'
import { LudoBoard } from './boards/LudoBoard'
import { ChessBoard } from './boards/ChessBoard'
import { DominoBoard } from './boards/DominoBoard'
import { JakaroBoard } from './boards/JakaroBoard'

const GAMES: ServerGame[] = ['ludo', 'domino', 'chess', 'jakaro']
const BOARDS = { ludo: LudoBoard, chess: ChessBoard, domino: DominoBoard, jakaro: JakaroBoard }

/** Short "your turn" chime (no asset files needed). */
function chime() {
  try {
    const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'sine'
    o.frequency.setValueAtTime(880, ctx.currentTime)
    o.frequency.setValueAtTime(1320, ctx.currentTime + 0.09)
    g.gain.setValueAtTime(0.0001, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3)
    o.connect(g).connect(ctx.destination)
    o.start()
    o.stop(ctx.currentTime + 0.32)
    setTimeout(() => ctx.close(), 500)
  } catch {
    /* ignore */
  }
}

interface GameCenterProps {
  initialGame?: ServerGame | null
  coins?: number
  onClose: () => void
  onReward?: (coins: number) => void
}

export const GameCenter: React.FC<GameCenterProps> = ({ initialGame, coins = 0, onClose, onReward }) => {
  const [game, setGame] = useState<ServerGame>(initialGame || 'ludo')
  const [seats, setSeats] = useState<number>(GAME_META[initialGame || 'ludo'].defaultSeats)
  const [table, setTable] = useState<GameUpdate | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [toastText, setToastText] = useState<string | null>(null)
  const [emojis, setEmojis] = useState<Record<number, { text: string; id: number }>>({})
  const [confirmLeave, setConfirmLeave] = useState(false)
  const [codeOpen, setCodeOpen] = useState(false)
  const [codeInput, setCodeInput] = useState('')
  const [isGameChatOpen, setIsGameChatOpen] = useState(false)
  const [gameChatMsgs, setGameChatMsgs] = useState<Array<{ id: string; sender: string; text: string }>>([])
  const [gameChatInput, setGameChatInput] = useState('')
  const [rulesOpen, setRulesOpen] = useState(false)
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [copied, setCopied] = useState(false)
  const leftIds = useRef<Set<string>>(new Set())
  const rewarded = useRef<Set<string>>(new Set())
  const toastTimer = useRef<any>(null)
  const lastTurnRef = useRef<string>('')
  const now = useNow(500)

  const toast = useCallback((text: string) => {
    setToastText(text)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToastText(null), 1800)
  }, [])

  // ------------------------------------------------------------ socket wiring
  useEffect(() => {
    const off = onGameUpdate((u) => {
      if (leftIds.current.has(u.tableId)) return
      setTable((prev) => (prev && prev.tableId === u.tableId && prev.seq > u.seq ? prev : u))
      if (u.status !== 'waiting') setGame(u.game)
    })
    const offEmoji = onGameEmoji((e) => {
      setEmojis((prev) => ({ ...prev, [e.seat]: { text: e.emoji, id: Date.now() + Math.random() } }))
    })
    ensureGameAuth().then((res) => {
      if (!res.success) setError(res.message || 'Could not connect to the game server')
    })
    fetchStats().then((res) => res.success && setCounts(res.counts || {}))
    const t = setInterval(() => fetchStats().then((res) => res.success && setCounts(res.counts || {})), 15000)
    return () => {
      off()
      offEmoji()
      clearInterval(t)
    }
  }, [])

  // rewards + turn chime
  useEffect(() => {
    if (!table) return
    if (table.result && !rewarded.current.has(table.tableId)) {
      rewarded.current.add(table.tableId)
      const r = table.result.rewards?.[table.mySeat] || 0
      if (r > 0) onReward?.(r)
    }
    const turnKey = `${table.tableId}:${table.turnSeat}`
    if (table.status === 'playing' && table.turnSeat === table.mySeat && lastTurnRef.current !== turnKey) chime()
    lastTurnRef.current = turnKey
  }, [table, onReward])

  // ------------------------------------------------------------ actions
  const run = async (label: string, fn: () => Promise<any>) => {
    setBusy(label)
    setError(null)
    const res = await fn()
    setBusy(null)
    if (!res?.success) setError(res?.message || 'Something went wrong')
    return res
  }

  const doQuick = () => run('quick', () => quickMatch(game, seats))
  const doCreate = () => run('create', () => createTable(game, seats))
  const doJoin = async () => {
    const res = await run('join', () => joinByCode(codeInput.trim()))
    if (res?.success) {
      setCodeOpen(false)
      setCodeInput('')
    }
  }

  const exitTable = async () => {
    if (table) {
      leftIds.current.add(table.tableId)
      if (table.status !== 'finished') await leaveTable(table.tableId)
    }
    setTable(null)
    setConfirmLeave(false)
    setEmojis({})
  }

  const playAgain = async () => {
    const g = table?.game || game
    const n = table?.seatsCount || seats
    await exitTable()
    setGame(g)
    setSeats(n)
    run('quick', () => quickMatch(g, n))
  }

  const onMove = useCallback(
    async (key: string) => {
      if (!table) return
      const res = await sendMove(table.tableId, key)
      if (!res.success && res.message) toast(res.message)
    },
    [table, toast],
  )

  const pickGame = (g: ServerGame) => {
    setGame(g)
    setSeats(GAME_META[g].defaultSeats)
    setRulesOpen(false)
  }

  const meta = GAME_META[table?.game || game]
  const colors = SEAT_COLORS[table?.game || game]

  const renderSeat = (s: number, opts: SeatOpts = {}) => {
    if (!table) return null
    const p = table.players[s]
    const colorIdx = table.game === 'ludo' ? table.view?.colors?.[s] ?? s : s
    return (
      <PlayerSeat
        player={p}
        color={colors[colorIdx] || '#facc15'}
        active={table.status === 'playing' && table.turnSeat === s}
        deadline={table.deadline}
        turnMs={table.turnMs}
        isMe={s === table.mySeat}
        emoji={emojis[s] || null}
        align={opts.align}
        compact={opts.compact}
        badge={opts.badge}
        winner={!!table.result?.winners.includes(s)}
      />
    )
  }

  // ------------------------------------------------------------ table view
  if (table && table.status !== 'waiting') {
    const Board = BOARDS[table.game]
    return (
      <div className={`gc-root relative flex h-[100dvh] max-h-full w-full flex-1 flex-col overflow-hidden text-white ${meta.bgClass}`}>
        <div className="flex items-center gap-2 px-3 pt-3">
          <button
            type="button"
            onClick={() => (table.status === 'playing' ? setConfirmLeave(true) : exitTable())}
            className="flex h-9 w-9 items-center justify-center rounded-full gc-glass active:scale-90"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex-1">
            <div className="text-sm font-black leading-tight">
              {meta.title} <span className="text-xs font-bold text-white/50">{meta.arabic}</span>
            </div>
            <div className="text-[10px] font-semibold text-white/50">
              {table.seatsCount} players{table.private && table.code ? ` · Room ${table.code}` : ' · Quick match'}
            </div>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-black/35 px-2.5 py-1 text-xs font-black text-yellow-300">
            <Coins className="h-3.5 w-3.5" />
            {coins.toLocaleString()}
          </div>
        </div>

        <Board u={table} onMove={onMove} renderSeat={renderSeat} toast={toast} />

        {table.status === 'playing' && table.mySeat >= 0 && (
          <div className="absolute bottom-3 right-3 z-40">
            <EmojiPicker onPick={(e) => sendEmoji(table.tableId, e)} />
          </div>
        )}

        <Toast text={toastText} />

        {table.result && (
          <ResultModal
            result={table.result}
            players={table.players}
            mySeat={table.mySeat}
            colors={table.game === 'ludo' ? table.players.map((_, s) => colors[table.view?.colors?.[s] ?? s]) : colors}
            teams={table.game === 'jakaro'}
            onPlayAgain={playAgain}
            onExit={exitTable}
          />
        )}

        {confirmLeave && (
          <ConfirmDialog
            title="Leave the game?"
            message={
              table.seatsCount === 2
                ? 'Leaving now counts as a loss for you.'
                : 'A bot will take over your seat and you will not get the reward.'
            }
            confirmLabel="Leave"
            onConfirm={exitTable}
            onCancel={() => setConfirmLeave(false)}
          />
        )}
      </div>
    )
  }

  // ------------------------------------------------------------ waiting room
  if (table && table.status === 'waiting') {
    const filled = table.players.filter(Boolean).length
    const secs = table.fillAt ? Math.max(0, Math.ceil((table.fillAt - now) / 1000)) : null
    const me = table.players[table.mySeat]
    const isHost = me && table.hostId === me.userId
    const copyCode = async () => {
      try {
        await navigator.clipboard.writeText(table.code || '')
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      } catch {
        /* ignore */
      }
    }
    const share = async () => {
      const text = `Join my ${meta.title} room on UADA! Code: ${table.code}`
      try {
        if ((navigator as any).share) await (navigator as any).share({ text })
        else await navigator.clipboard.writeText(text)
      } catch {
        /* ignore */
      }
    }
    return (
      <div className="gc-root gc-bg-lobby relative flex h-[100dvh] max-h-full w-full flex-1 flex-col overflow-hidden text-white">
        <div className="flex items-center gap-2 px-3 pt-3">
          <button type="button" onClick={exitTable} className="flex h-9 w-9 items-center justify-center rounded-full gc-glass active:scale-90">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex-1 text-sm font-black">{meta.title}</div>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center px-6">
          <div className="relative mb-6 flex h-36 w-36 items-center justify-center">
            <div className="gc-radar absolute inset-4 rounded-full" />
            <div className="relative h-24 w-24 overflow-hidden rounded-full border-4 border-yellow-300 shadow-[0_0_30px_rgba(250,204,21,0.5)]">
              <img src={meta.cover} alt="" className="h-full w-full object-cover" />
            </div>
          </div>
          <h2 className="gc-gold-text text-2xl font-black">{table.private ? 'Private Room' : 'Finding players…'}</h2>
          <p className="mt-1 text-xs font-semibold text-purple-200/80">
            {filled}/{table.seatsCount} joined
            {!table.private && secs !== null && ` · bots fill empty seats in ${secs}s`}
          </p>

          {table.private && table.code && (
            <div className="mt-5 w-full max-w-[300px] rounded-3xl gc-glass p-4 text-center">
              <div className="text-[11px] font-bold uppercase tracking-widest text-purple-200/70">Invite code</div>
              <div className="mt-1 text-4xl font-black tracking-[0.25em] text-yellow-300">{table.code}</div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={copyCode} className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2 text-xs font-bold">
                  {copied ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />} {copied ? 'Copied' : 'Copy'}
                </button>
                <button type="button" onClick={share} className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2 text-xs font-bold">
                  <Share2 className="h-4 w-4" /> Share
                </button>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap justify-center gap-4">
            {table.players.map((p, s) => (
              <div key={s} className="flex w-[70px] flex-col items-center gap-1.5">
                {p ? (
                  <div className="gc-pop-in">
                    <Avatar player={p} size={56} ring={colors[s] || '#facc15'} />
                  </div>
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-dashed border-white/30 bg-white/5">
                    <Loader2 className="h-5 w-5 animate-spin text-white/40" />
                  </div>
                )}
                <span className="max-w-full truncate text-[11px] font-bold text-white/80">
                  {p ? (s === table.mySeat ? 'You' : p.name) : 'Waiting'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3 px-6 pb-8">
          {table.private && isHost && (
            <button type="button" onClick={() => run('start', () => startTable(table.tableId))} className="gc-gold-btn gc-shine flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-black">
              <Bot className="h-5 w-5" /> Start now {filled < table.seatsCount ? '(fill with bots)' : ''}
            </button>
          )}
          {table.private && !isHost && <p className="text-center text-xs text-white/60">Waiting for the host to start…</p>}
          <button type="button" onClick={exitTable} className="w-full rounded-2xl bg-white/10 py-3 text-sm font-bold text-white/80">
            Cancel
          </button>
          {error && <p className="text-center text-xs font-bold text-rose-300">{error}</p>}
        </div>
      </div>
    )
  }

  // ------------------------------------------------------------ lobby
  return (
    <div className="gc-root gc-bg-lobby relative flex h-[100dvh] max-h-full w-full flex-1 flex-col overflow-hidden text-white">
      <div className="flex items-center gap-2 px-3 pt-3">
        <button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full gc-glass active:scale-90">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <div className="gc-gold-text text-lg font-black leading-tight">Game Center</div>
          <div className="text-[10px] font-semibold text-purple-200/70">Real-time multiplayer</div>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-black/35 px-2.5 py-1 text-xs font-black text-yellow-300">
          <Coins className="h-3.5 w-3.5" />
          {coins.toLocaleString()}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-6">
        {/* game picker */}
        <div className="gc-scroll-x mt-3 flex gap-3 overflow-x-auto px-3 pb-2">
          {GAMES.map((g) => {
            const m = GAME_META[g]
            const active = g === game
            return (
              <button
                key={g}
                type="button"
                onClick={() => pickGame(g)}
                className={`relative w-[76px] shrink-0 overflow-hidden rounded-2xl transition-all ${active ? 'scale-105 ring-[3px] ring-yellow-300 shadow-[0_0_18px_rgba(250,204,21,0.5)]' : 'opacity-70'}`}
              >
                <img src={m.cover} alt={m.title} className="aspect-[1097/1434] w-full object-cover" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent pb-1 pt-4 text-center text-[11px] font-black">
                  {m.title}
                </span>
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
                <p className="mt-0.5 text-xs text-purple-100/80">{meta.tagline}</p>
                <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-green-500/20 px-2 py-0.5 text-[10px] font-bold text-green-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-400" />
                  {counts[game] || 0} playing now
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* mode */}
        {meta.seatOptions.length > 1 && (
          <div className="mx-3 mt-4">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-purple-200/70">Mode</div>
            <div className="flex gap-2">
              {meta.seatOptions.map((n) => (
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
        {game === 'jakaro' && <p className="mx-3 mt-3 text-[11px] font-semibold text-purple-200/70">4 players · 2 vs 2 teams</p>}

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
              onClick={doCreate}
              className="gc-purple-btn flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-black text-white transition disabled:opacity-60"
            >
              {busy === 'create' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              Private Room
            </button>
            <button
              type="button"
              onClick={() => setCodeOpen(true)}
              className="flex items-center justify-center gap-2 rounded-2xl gc-glass py-3 text-sm font-black text-white active:scale-95"
            >
              <KeyRound className="h-4 w-4" /> Join Code
            </button>
          </div>
          {error && <p className="rounded-xl bg-rose-500/15 px-3 py-2 text-center text-xs font-bold text-rose-200">{error}</p>}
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
            </ul>
          )}
        </div>
      </div>

      {codeOpen && (
        <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60" onClick={() => setCodeOpen(false)}>
          <div className="gc-slide-up w-full max-w-[471px] rounded-t-[28px] bg-gradient-to-b from-[#3b1a7a] to-[#1a0b3d] p-5 pb-8" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/30" />
            <h3 className="text-center text-lg font-black">Join a private room</h3>
            <p className="mt-1 text-center text-xs text-purple-200/70">Enter the 6-digit code from your friend</p>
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
              onClick={doJoin}
              className="gc-gold-btn mt-4 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-black disabled:opacity-50"
            >
              {busy === 'join' && <Loader2 className="h-4 w-4 animate-spin" />}
              Join Room
            </button>
            {error && <p className="mt-3 text-center text-xs font-bold text-rose-300">{error}</p>}
          </div>
        </div>
      )}

      {/* Floating In-Game Chat Button */}
      {table?.tableId && (
        <button
          type="button"
          onClick={() => {
            setIsGameChatOpen(true)
            const token = getAuthToken()
            if (token) {
              getGameMessagesApi(table.tableId, token)
                .then((res: any) => {
                  const list = res?.messages || res?.data || []
                  if (Array.isArray(list)) {
                    setGameChatMsgs(
                      list.map((m: any, i: number) => ({
                        id: String(m.id || i),
                        sender: m.sender_name || m.user_name || 'Player',
                        text: m.content || m.message || '',
                      }))
                    )
                  }
                })
                .catch(() => {})
            }
          }}
          className="fixed bottom-5 right-5 z-40 w-12 h-12 rounded-full bg-[#007AFF] text-white shadow-xl flex items-center justify-center cursor-pointer active:scale-95"
          title="In-Game Chat"
        >
          <MessageCircle className="w-5 h-5" />
        </button>
      )}

      {/* In-Game Chat Drawer */}
      {isGameChatOpen && table?.tableId && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center p-3"
          onClick={() => setIsGameChatOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] h-[60vh] bg-[#0F172A] text-white rounded-3xl p-4 flex flex-col border border-white/10 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
              <span className="text-sm font-black">In-Game Chat</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const token = getAuthToken()
                    if (token) clearGameChatApi(table.tableId, token).catch(() => {})
                    setGameChatMsgs([])
                  }}
                  className="text-[11px] font-bold text-white/60 hover:text-rose-400 cursor-pointer"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => setIsGameChatOpen(false)}
                  className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto py-3 space-y-2 no-scrollbar">
              {gameChatMsgs.length === 0 ? (
                <p className="text-center text-xs text-white/40 mt-10">No messages yet.</p>
              ) : (
                gameChatMsgs.map((m) => (
                  <div key={m.id} className="text-xs bg-white/5 rounded-xl px-3 py-2">
                    <span className="font-bold text-sky-400 mr-1.5">{m.sender}:</span>
                    <span>{m.text}</span>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                const clean = gameChatInput.trim()
                if (!clean) return
                const token = getAuthToken()
                if (token) {
                  sendGameMessageApi(table.tableId, { content: clean, message_type: 'text' }, token).catch(() => {})
                }
                setGameChatMsgs((prev) => [...prev, { id: String(Date.now()), sender: 'You', text: clean }])
                setGameChatInput('')
              }}
              className="pt-2 border-t border-white/10 flex items-center gap-2"
            >
              <input
                type="text"
                value={gameChatInput}
                onChange={(e) => setGameChatInput(e.target.value)}
                placeholder="Say something..."
                className="flex-1 bg-white/10 rounded-full px-3.5 py-2 text-xs text-white placeholder-white/40 focus:outline-none"
              />
              <button
                type="submit"
                className="w-8 h-8 rounded-full bg-[#007AFF] text-white flex items-center justify-center cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default GameCenter
