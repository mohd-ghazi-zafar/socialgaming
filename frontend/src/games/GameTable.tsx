import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, Bot, Check, ChevronDown, ChevronUp, Coins, Copy, Crown, Eye, Flag, Loader2, Lock, Mic, MicOff, Send, Share2, UserX, Volume2, VolumeX } from 'lucide-react'
import {
  fetchTableChat,
  leaveTable,
  onGameEmoji,
  onGameUpdate,
  onTableChat,
  onTableClosed,
  sendEmoji,
  sendMove,
  sendTableChat,
  startTable,
  umpireAction,
} from './gameSocket'
import type { ChatMsg, GameUpdate, UmpireAction } from './gameSocket'
import {
  Avatar,
  ConfirmDialog,
  EmojiPicker,
  GAME_ICON,
  GAME_META,
  PlayerSeat,
  ResultModal,
  ROLE_META,
  SEAT_COLORS,
  Toast,
  modeLabel,
  scoreboard,
  useNow,
} from './ui'
import type { SeatOpts } from './boards/types'
import { LudoBoard } from './boards/LudoBoard'
import { ChessBoard } from './boards/ChessBoard'
import { DominoBoard } from './boards/DominoBoard'
import { JakaroBoard } from './boards/JakaroBoard'
import { isMuted, setMuted, sfx } from './sfx'
import './games.css'

const BOARDS = { ludo: LudoBoard, chess: ChessBoard, domino: DominoBoard, jakaro: JakaroBoard }

/** Voice hook-up: Game Center uses table voice (tableVoice.ts), rooms reuse the voice room's mic. */
export interface VoiceControl {
  on: boolean
  toggle: () => void
  /** userId -> mic live (table voice only) */
  mics?: Record<string, boolean>
  error?: string | null
}

const MicDot: React.FC<{ on?: boolean; className?: string }> = ({ on, className = '' }) =>
  on ? (
    <span className={`gc-mic-dot absolute flex h-3.5 w-3.5 items-center justify-center rounded-full bg-green-500 ring-2 ring-black/40 ${className}`}>
      <Mic className="h-2 w-2 text-white" />
    </span>
  ) : null

// ============================================================== state hook

/**
 * Owns the live table for a screen: subscribes to game updates, emoji reactions and
 * "table closed" notices. `exit()` leaves the table (players forfeit / viewers just drop off).
 */
export function useGameTable(filter?: (u: GameUpdate) => boolean) {
  const [table, setTable] = useState<GameUpdate | null>(null)
  const [emojis, setEmojis] = useState<Record<number, { text: string; id: number }>>({})
  const [notice, setNotice] = useState<string | null>(null)
  const leftIds = useRef<Set<string>>(new Set())
  const filterRef = useRef(filter)
  filterRef.current = filter
  const tableRef = useRef<GameUpdate | null>(null)
  tableRef.current = table

  useEffect(() => {
    const off = onGameUpdate((u) => {
      if (leftIds.current.has(u.tableId)) return
      if (filterRef.current && !filterRef.current(u)) return
      setTable((prev) => (prev && prev.tableId === u.tableId && prev.seq > u.seq ? prev : u))
    })
    const offEmoji = onGameEmoji((e) => setEmojis((prev) => ({ ...prev, [e.seat]: { text: e.emoji, id: Date.now() + Math.random() } })))
    const offClosed = onTableClosed((e) => {
      setTable((prev) => {
        if (prev && prev.tableId === e.tableId) {
          leftIds.current.add(e.tableId)
          setNotice(e.reason)
          return null
        }
        return prev
      })
    })
    return () => {
      off()
      offEmoji()
      offClosed()
    }
  }, [])

  const exit = useCallback(async () => {
    const cur = tableRef.current
    setTable(null)
    setEmojis({})
    if (cur) {
      leftIds.current.add(cur.tableId)
      if (cur.status !== 'finished' || cur.myRole !== 'player') await leaveTable(cur.tableId)
    }
  }, [])

  /** allow receiving updates for a table we left earlier (e.g. re-joining it) */
  const allow = useCallback((tableId: string) => leftIds.current.delete(tableId), [])

  return { table, setTable, emojis, exit, allow, notice, clearNotice: () => setNotice(null) }
}

// ============================================================== shared pieces

const SeatChipLabel = ['P1', 'P2', 'P3', 'P4']

const Scoreboard: React.FC<{ u: GameUpdate; colorOf: (s: number) => string; mics?: Record<string, boolean> }> = ({ u, colorOf, mics }) => {
  const sb = scoreboard(u)
  if (!sb.entries.length) return null
  const best = Math.max(...sb.entries.map((e) => e.value))
  const lead = (s: number) => best > 0 && sb.entries.find((e) => e.seat === s)?.value === best
  // names only fit with 2 players; with 3–4 the chip stacks P# over the score (names are on the seats)
  const showNames = sb.entries.length <= 2
  const chip = (s: number, compact = false) => {
    const p = u.players[s]
    const e = sb.entries.find((x) => x.seat === s)!
    const active = u.status === 'playing' && u.turnSeat === s
    return (
      <div
        key={s}
        className={`gc-score-chip relative flex min-w-0 flex-1 items-center gap-1.5 rounded-xl px-1.5 py-1 ${active ? 'gc-score-active' : ''}`}
        style={{ ['--seat' as any]: colorOf(s) }}
      >
        <div className="relative shrink-0">
          <Avatar player={p} size={compact ? 20 : 24} ring={colorOf(s)} />
          {lead(s) && <Crown className="absolute -top-2 left-1/2 h-3 w-3 -translate-x-1/2 fill-yellow-400 text-yellow-300" />}
          <MicDot on={!!p?.userId && !!mics?.[p.userId]} className="-bottom-1 -right-1" />
        </div>
        <div className="min-w-0 flex-1 leading-none">
          <div className="text-[8px] font-black tracking-wider text-white/45">{compact && s === u.mySeat ? <span className="text-yellow-300">YOU</span> : SeatChipLabel[s]}</div>
          {compact ? (
            <div className="mt-0.5 text-[11px] font-black tabular-nums text-yellow-300">{e.text}</div>
          ) : (
            <div className="truncate text-[10px] font-bold text-white/90">{s === u.mySeat ? 'You' : p?.name || '—'}</div>
          )}
        </div>
        {!compact && <div className="shrink-0 text-[12px] font-black tabular-nums text-yellow-300">{e.text}</div>}
      </div>
    )
  }
  return (
    <div className="gc-scoreboard min-w-0 flex-1 rounded-2xl px-2 pb-1.5 pt-1">
      {sb.teams ? (
        <div className="mb-1 flex items-center justify-between px-0.5 text-[9px] font-black uppercase">
          <span className="text-rose-300">
            Team A <span className="text-[12px] text-yellow-300">{sb.teamText?.[0]}</span>
          </span>
          <span className="tracking-wider text-white/45">{sb.title}</span>
          <span className="text-sky-300">
            <span className="text-[12px] text-yellow-300">{sb.teamText?.[1]}</span> Team B
          </span>
        </div>
      ) : (
        <div className="mb-1 flex items-center justify-between px-0.5 text-[9px] font-black uppercase tracking-[0.14em] text-yellow-200/70">
          <span>Scoreboard</span>
          <span className="text-white/45">{sb.title}</span>
        </div>
      )}
      {sb.teams ? (
        <div className="flex items-stretch gap-2.5">
          {sb.teams.map((team, ti) => (
            <div key={ti} className="flex min-w-0 flex-1 gap-1">{team.filter((s) => s < u.seatsCount).map((s) => chip(s, true))}</div>
          ))}
        </div>
      ) : (
        <div className="flex gap-1.5">{sb.entries.map((e) => chip(e.seat, !showNames))}</div>
      )}
    </div>
  )
}

/**
 * Instagram-live style chat: always on screen under the board, newest message at the bottom, older ones
 * rise and fade out. The arrow opens a taller view with the history.
 */
const LiveChat: React.FC<{ msgs: ChatMsg[]; colorOf: (s: number) => string }> = ({ msgs, colorOf }) => {
  const [open, setOpen] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const pinned = useRef(true) // stop auto-scrolling while the user reads older messages
  useEffect(() => {
    const el = listRef.current
    if (el && pinned.current) el.scrollTop = el.scrollHeight
  }, [msgs, open])
  const toggle = () => {
    pinned.current = true
    setOpen((o) => !o)
  }
  return (
    <div className="gc-live relative z-30 mx-2 mt-1 shrink-0">
      <div className="gc-live-panel absolute inset-x-0 bottom-0" data-open={open}>
        <div
          ref={listRef}
          role="log"
          aria-label="Table chat"
          className="gc-live-feed gc-scroll-y flex h-full flex-col overflow-y-auto px-1.5 pb-1 pr-10"
          onScroll={(e) => {
            const el = e.currentTarget
            pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24
          }}
        >
          <div className="mt-auto" />
          {msgs.length === 0 && <p className="py-1 text-[11px] font-semibold text-white/50">No messages yet — say hi 👋</p>}
          {msgs.map((m) => {
            if (m.system)
              return (
                <div key={m.id} className="gc-live-msg shrink-0 py-0.5 text-[11px] font-bold text-yellow-200/85" dir="auto">
                  {m.text}
                </div>
              )
            const role = ROLE_META[m.role || 'viewer']
            const seat = m.seat !== undefined && m.seat >= 0 ? m.seat : null
            return (
              <div key={m.id} className="gc-live-msg flex shrink-0 items-start gap-1.5 py-[3px]">
                <Avatar player={{ name: m.name || '?', avatar: m.avatar || null } as any} size={20} ring={seat !== null ? colorOf(seat) : role.color} />
                <div className="min-w-0 flex-1 break-words text-[12px] leading-[1.35]">
                  <span className="font-black text-white/75">{m.name}</span>
                  <span className="mx-1 rounded-full px-1.5 py-px text-[8px] font-black uppercase" style={{ background: role.color + '40', color: role.color }}>
                    {seat !== null ? SeatChipLabel[seat] : role.label}
                  </span>
                  <bdi className="font-semibold text-white">{m.text}</bdi>
                </div>
              </div>
            )
          })}
        </div>
        <button
          type="button"
          onClick={toggle}
          className="gc-icon-btn absolute bottom-1 right-0 flex h-8 w-8 items-center justify-center rounded-full"
          aria-label={open ? 'Collapse chat' : 'Expand chat'}
          aria-expanded={open}
        >
          {open ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
        </button>
      </div>
    </div>
  )
}

const ChatInput: React.FC<{ tableId: string; toast: (t: string) => void }> = ({ tableId, toast }) => {
  const [text, setText] = useState('')
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const clean = text.trim()
    if (!clean) return
    setText('')
    const res = await sendTableChat(tableId, clean)
    if (!res.success) {
      setText((cur) => cur || clean) // give the message back so it is not lost
      toast(res.message || 'Could not send')
    }
  }
  return (
    <form onSubmit={submit} className="flex h-10 min-w-0 flex-1 items-center rounded-full bg-white/10 pl-3.5 pr-1 focus-within:bg-white/15">
      {/* 16px font: iOS zooms the page into smaller inputs */}
      <input
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, 200))}
        placeholder="Say something…"
        aria-label="Chat message"
        dir="auto"
        enterKeyHint="send"
        className="h-full w-0 min-w-0 flex-1 bg-transparent text-[16px] text-white outline-none placeholder:text-[13px] placeholder:text-white/45"
      />
      {text.trim() && (
        <button type="submit" className="gc-gold-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full" aria-label="Send">
          <Send className="h-4 w-4" />
        </button>
      )}
    </form>
  )
}

/** UMPIRE box beside the scoreboard. Tables without a human umpire are refereed by the server ("Auto"). */
const UmpireCard: React.FC<{ u: GameUpdate; mine: boolean; mic?: boolean; onClick: () => void }> = ({ u, mine, mic, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`gc-scoreboard flex w-[62px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 active:scale-95 ${mine ? 'ring-2 ring-amber-400' : ''}`}
    aria-label={u.umpire ? `Umpire: ${mine ? 'you' : u.umpire.name}` : 'Umpire: automatic'}
  >
    <span className="text-[8px] font-black uppercase tracking-wider text-yellow-200/70">Umpire</span>
    <span className="relative">
      {u.umpire ? (
        <Avatar player={u.umpire as any} size={24} ring="#f59e0b" />
      ) : (
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400/20 text-sm">🧑‍⚖️</span>
      )}
      <MicDot on={mic} className="-bottom-1 -right-1" />
    </span>
    <span className="max-w-full truncate text-[9px] font-bold text-white/85">{u.umpire ? (mine ? 'You' : u.umpire.name) : 'Auto'}</span>
  </button>
)

/** The umpire's controls: start / remove before the match, warn / end during it. */
const UmpireSheet: React.FC<{
  u: GameUpdate
  busy: boolean
  colorOf: (s: number) => string
  onAction: (action: UmpireAction, seat?: number) => void
  onEnd: () => void
  onClose: () => void
}> = ({ u, busy, colorOf, onAction, onEnd, onClose }) => (
  <div className="absolute inset-0 z-[70] flex items-end justify-center bg-black/55" onClick={onClose}>
    <div className="gc-slide-up gc-sheet max-h-[75%] w-full overflow-y-auto rounded-t-[26px] p-4 pb-6" onClick={(e) => e.stopPropagation()}>
      <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25" />
      <h3 className="text-center text-base font-black">🧑‍⚖️ Umpire controls</h3>
      <p className="mt-0.5 text-center text-[11px] font-semibold text-white/50">You supervise the match · voice + text</p>
      <div className="mt-3 space-y-1.5">
        {u.players.map((p, s) => (
          <div key={s} className="flex items-center gap-2.5 rounded-xl bg-white/5 px-2.5 py-2">
            <Avatar player={p} size={32} ring={colorOf(s)} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-bold">
                <span className="text-white/45">{SeatChipLabel[s]}</span> {p?.name || 'Open seat'}
              </div>
              <div className="text-[10px] font-semibold text-white/50">
                {!p ? 'Waiting for a player' : p.bot ? 'Bot' : p.left ? 'Left the match' : p.online ? 'Online' : 'Offline'}
                {!!p?.warnings && <span className="text-amber-300"> · ⚠️ {p.warnings}</span>}
              </div>
            </div>
            {u.status === 'waiting' && p && (
              <button type="button" disabled={busy} onClick={() => onAction('kick', s)} className="flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-2 text-[11px] font-black disabled:opacity-60">
                <UserX className="h-3.5 w-3.5" /> Remove
              </button>
            )}
            {u.status === 'playing' && p && !p.bot && !p.left && (
              <button type="button" disabled={busy} onClick={() => onAction('warn', s)} className="rounded-xl bg-amber-500 px-3 py-2 text-[11px] font-black text-amber-950 disabled:opacity-60">
                ⚠️ Warn
              </button>
            )}
          </div>
        ))}
      </div>
      {u.status === 'playing' && (
        <button type="button" disabled={busy} onClick={onEnd} className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-b from-rose-500 to-rose-700 py-3 text-sm font-black disabled:opacity-60">
          <Flag className="h-4 w-4" /> End match
        </button>
      )}
    </div>
  </div>
)

const PeopleSheet: React.FC<{ u: GameUpdate; onClose: () => void; colorOf: (s: number) => string; mics?: Record<string, boolean> }> = ({ u, onClose, colorOf, mics }) => (
  <div className="absolute inset-0 z-[70] flex items-end justify-center bg-black/55" onClick={onClose}>
    <div className="gc-slide-up gc-sheet max-h-[70%] w-full overflow-y-auto rounded-t-[26px] p-4 pb-6" onClick={(e) => e.stopPropagation()}>
      <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25" />
      <h3 className="text-center text-base font-black">In this match</h3>
      <div className="mt-3 text-[10px] font-black uppercase tracking-widest text-white/50">Players · voice + text</div>
      <div className="mt-2 grid grid-cols-4 gap-2">
        {u.players.map((p, s) => (
          <div key={s} className="flex flex-col items-center gap-1">
            <div className="relative">
              <Avatar player={p} size={40} ring={colorOf(s)} />
              <MicDot on={!!p?.userId && !!mics?.[p.userId]} className="-bottom-0.5 -right-0.5" />
            </div>
            <span className="max-w-full truncate text-[10px] font-bold">{p ? (s === u.mySeat ? 'You' : p.name) : 'Empty'}</span>
          </div>
        ))}
      </div>
      {!u.umpire && (
        <div className="mt-4 rounded-2xl bg-amber-400/10 px-3 py-2 text-[11px] font-semibold text-amber-100/85">
          🧑‍⚖️ No human umpire at this table — the game server checks every move and the clock.
        </div>
      )}
      {u.umpire && (
        <>
          <div className="mt-4 text-[10px] font-black uppercase tracking-widest text-white/50">Umpire · match referee</div>
          <div className="mt-2 flex items-center gap-2 rounded-2xl bg-amber-400/10 p-2">
            <Avatar player={u.umpire as any} size={34} ring="#f59e0b" />
            <span className="flex-1 text-sm font-bold">{u.umpire.name}</span>
            {mics?.[u.umpire.userId] ? <Mic className="h-4 w-4 text-green-400" /> : null}
            <span className="text-lg">🧑‍⚖️</span>
          </div>
        </>
      )}
      <div className="mt-4 text-[10px] font-black uppercase tracking-widest text-white/50">Viewers ({u.viewers || 0}) · text chat only</div>
      <div className="mt-2 space-y-1.5">
        {(u.viewerList || []).map((w) => (
          <div key={w.userId} className="flex items-center gap-2 rounded-xl bg-white/5 px-2 py-1.5">
            <Avatar player={w as any} size={26} ring="#38bdf8" />
            <span className="flex-1 truncate text-xs font-bold">{w.name}</span>
            <MicOff className="h-3.5 w-3.5 text-white/40" />
          </div>
        ))}
        {(u.viewers || 0) > (u.viewerList || []).length && <p className="text-center text-[10px] text-white/40">+{(u.viewers || 0) - (u.viewerList || []).length} more</p>}
        {!u.viewers && <p className="text-[11px] text-white/40">Nobody is watching yet.</p>}
      </div>
    </div>
  </div>
)

// ============================================================== table screen

export interface TableScreenProps {
  table: GameUpdate
  emojis: Record<number, { text: string; id: number }>
  coins?: number
  /** leave / close the table */
  onExit: () => void
  /** shown on the result modal for players (Game Center) */
  onPlayAgain?: () => void
  exitLabel?: string
  /** voice control (Game Center: table voice, rooms: the room mic) */
  voice?: VoiceControl
}

export const TableScreen: React.FC<TableScreenProps> = ({ table, emojis, coins, onExit, onPlayAgain, exitLabel, voice }) => {
  const [toastText, setToastText] = useState<string | null>(null)
  const [confirmLeave, setConfirmLeave] = useState(false)
  const [confirmEnd, setConfirmEnd] = useState(false)
  const [umpireOpen, setUmpireOpen] = useState(false)
  const [peopleOpen, setPeopleOpen] = useState(false)
  const [msgs, setMsgs] = useState<ChatMsg[]>([])
  const [muted, setMutedState] = useState(isMuted())
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const toastTimer = useRef<any>(null)
  const lastTurnRef = useRef('')
  const now = useNow(500)

  const u = table
  const meta = GAME_META[u.game]
  const role = u.myRole || (u.mySeat >= 0 ? 'player' : 'viewer')
  const spectator = u.mySeat < 0
  const colors = SEAT_COLORS[u.game]
  const colorOf = useCallback(
    (s: number) => colors[u.game === 'ludo' ? u.view?.colors?.[s] ?? s : s] || '#facc15',
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [u.game, u.view?.colors],
  )

  const toast = useCallback((text: string) => {
    setToastText(text)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToastText(null), 1800)
  }, [])

  // chat: history + live
  useEffect(() => {
    setMsgs([])
    let alive = true
    fetchTableChat(u.tableId).then((res) => {
      if (!alive || !res.success || !Array.isArray(res.messages)) return
      const history = res.messages as ChatMsg[]
      const seen = new Set(history.map((m) => m.id))
      setMsgs((prev) => [...history, ...prev.filter((m) => !seen.has(m.id))]) // keep what arrived meanwhile
    })
    const off = onTableChat((e) => {
      if (e.tableId !== u.tableId) return
      setMsgs((prev) => (prev.some((m) => m.id === e.msg.id) ? prev : [...prev.slice(-79), e.msg]))
    })
    return () => {
      alive = false
      off()
    }
  }, [u.tableId])

  // turn chime
  useEffect(() => {
    const key = `${u.tableId}:${u.turnSeat}`
    if (u.status === 'playing' && u.turnSeat === u.mySeat && u.mySeat >= 0 && lastTurnRef.current !== key) sfx.turn()
    lastTurnRef.current = key
    if (u.events?.some((e: any) => e.type === 'umpire-end')) toast('Match ended by the umpire')
    const warn = u.events?.find((e: any) => e.type === 'umpire-warn')
    if (warn) toast(warn.seat === u.mySeat ? `⚠️ The umpire warned you (${warn.count})` : `⚠️ ${u.players[warn.seat]?.name || 'Player'} was warned`)
  }, [u, toast])

  const voiceError = voice?.error
  useEffect(() => {
    if (voiceError) toast(voiceError)
  }, [voiceError, toast])
  const mics = voice?.mics

  const onMove = useCallback(
    async (key: string) => {
      if (spectator) return
      const res = await sendMove(u.tableId, key)
      if (!res.success && res.message) toast(res.message)
    },
    [u.tableId, spectator, toast],
  )

  const renderSeat = (s: number, opts: SeatOpts = {}) => (
    <PlayerSeat
      player={u.players[s]}
      color={colorOf(s)}
      active={u.status === 'playing' && u.turnSeat === s}
      deadline={u.deadline}
      turnMs={u.turnMs}
      isMe={s === u.mySeat}
      emoji={emojis[s] || null}
      align={opts.align}
      compact={opts.compact}
      inline={opts.inline}
      badge={opts.badge}
      winner={!!u.result?.winners.includes(s)}
    />
  )

  const toggleSound = () => {
    setMuted(!muted)
    setMutedState(!muted)
  }

  const umpire = async (action: UmpireAction, seat?: number) => {
    setBusy(true)
    const res = await umpireAction(u.tableId, action, seat)
    setBusy(false)
    if (!res.success && res.message) toast(res.message)
  }

  const header = (
    <div className="gc-topbar flex items-center gap-2 px-3 pb-2 pt-3">
      <button
        type="button"
        onClick={() => (u.status === 'playing' && role === 'player' ? setConfirmLeave(true) : onExit())}
        className="gc-icon-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full active:scale-90"
        aria-label="Back"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>
      <div className="gc-game-badge flex min-w-0 flex-1 items-center gap-2 rounded-full py-1 pl-1 pr-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#ffe58a] to-[#c58b1c] text-lg shadow-inner">{GAME_ICON[u.game]}</span>
        <div className="min-w-0 leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="gc-gold-text text-[15px] font-black uppercase tracking-wide">{meta.title}</span>
            <span className="rounded-full bg-yellow-400/90 px-1.5 py-px text-[9px] font-black uppercase text-yellow-950">{modeLabel(u.game, u.mode)}</span>
          </div>
          <div className="truncate text-[10px] font-semibold text-white/55">
            {u.context === 'room' ? 'Room match' : u.private ? `Private · ${u.code}` : 'Quick match'} · {u.seatsCount} players
          </div>
        </div>
      </div>
      <button type="button" onClick={() => setPeopleOpen(true)} className="gc-icon-btn flex h-9 shrink-0 items-center gap-1 rounded-full px-2.5 text-xs font-black" aria-label="Viewers">
        <Eye className="h-4 w-4 text-sky-300" />
        {u.viewers || 0}
      </button>
      {coins !== undefined && (
        <div className="gc-coin-pill flex h-9 shrink-0 items-center gap-1 rounded-full px-2.5 text-xs font-black text-yellow-200">
          <Coins className="h-4 w-4 text-yellow-300" />
          {coins.toLocaleString()}
        </div>
      )}
    </div>
  )

  const roleStrip =
    role !== 'player' ? (
      <div className="mx-2 mt-1.5 flex text-[10px] font-bold">
        <span className="flex items-center gap-1 rounded-full px-2 py-0.5" style={{ background: ROLE_META[role].color + '26', color: ROLE_META[role].color }}>
          {ROLE_META[role].icon} You are {role === 'umpire' ? 'the umpire' : 'watching'} · {role === 'viewer' ? 'text chat only' : 'voice + text'}
        </span>
      </div>
    ) : null

  const umpireCard = (
    <UmpireCard
      u={u}
      mine={role === 'umpire'}
      mic={!!u.umpire && !!mics?.[u.umpire.userId]}
      onClick={() => (role === 'umpire' ? setUmpireOpen(true) : setPeopleOpen(true))}
    />
  )

  const sheets = (
    <>
      {peopleOpen && <PeopleSheet u={u} onClose={() => setPeopleOpen(false)} colorOf={colorOf} mics={mics} />}
      {umpireOpen && role === 'umpire' && (
        <UmpireSheet
          u={u}
          busy={busy}
          colorOf={colorOf}
          onAction={umpire}
          onEnd={() => {
            setUmpireOpen(false)
            setConfirmEnd(true)
          }}
          onClose={() => setUmpireOpen(false)}
        />
      )}
    </>
  )

  const bottomBar = (
    <div className="gc-actionbar relative z-40 mx-2 mb-2 mt-1 flex shrink-0 items-center gap-2 rounded-2xl px-2 py-1.5">
      <ChatInput tableId={u.tableId} toast={toast} />
      <div className="flex shrink-0 items-center gap-1.5">
        {voice &&
          (u.canSpeak ? (
            <button
              type="button"
              onClick={voice.toggle}
              className={`gc-icon-btn flex h-10 w-10 items-center justify-center rounded-full active:scale-90 ${voice.on ? 'gc-mic-on' : ''}`}
              aria-label={voice.on ? 'Mute mic' : 'Unmute mic'}
            >
              {voice.on ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5 text-white/60" />}
            </button>
          ) : (
            <button type="button" onClick={() => toast('Viewers can listen and type, but not speak')} className="gc-icon-btn relative flex h-10 w-10 items-center justify-center rounded-full opacity-60" aria-label="Voice locked">
              <MicOff className="h-5 w-5" />
              <Lock className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-rose-500 p-0.5" />
            </button>
          ))}
        <button type="button" onClick={toggleSound} className="gc-icon-btn flex h-10 w-10 items-center justify-center rounded-full active:scale-90" aria-label="Sound">
          {muted ? <VolumeX className="h-5 w-5 text-white/60" /> : <Volume2 className="h-5 w-5" />}
        </button>
      </div>
      <div className="flex shrink-0 items-center empty:hidden">
        {role === 'umpire' && u.status !== 'finished' && (
          <button type="button" onClick={() => setUmpireOpen(true)} className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-b from-amber-300 to-amber-600 text-xl shadow-lg active:scale-95" aria-label="Umpire controls">
            🧑‍⚖️
          </button>
        )}
        {role === 'player' && u.status === 'playing' && <EmojiPicker onPick={(e) => sendEmoji(u.tableId, e)} />}
      </div>
    </div>
  )

  // ------------------------------------------------------------ waiting room
  if (u.status === 'waiting') {
    const filled = u.players.filter(Boolean).length
    const secs = u.fillAt ? Math.max(0, Math.ceil((u.fillAt - now) / 1000)) : null
    const me = u.players[u.mySeat]
    const isHost = !!me && u.hostId === me.userId && !u.umpire
    const copyCode = async () => {
      try {
        await navigator.clipboard.writeText(u.code || '')
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      } catch {
        /* ignore */
      }
    }
    const share = async () => {
      const text = `Join my ${meta.title} (${modeLabel(u.game, u.mode)}) table! Code: ${u.code}`
      try {
        if ((navigator as any).share) await (navigator as any).share({ text })
        else await navigator.clipboard.writeText(text)
      } catch {
        /* ignore */
      }
    }
    return (
      <div className="gc-root gc-bg-lobby relative flex h-full w-full flex-1 flex-col overflow-hidden text-white">
        {header}
        <div className="gc-scroll-y flex flex-1 flex-col items-center overflow-y-auto px-5 pt-3">
          <div className="relative mb-2 flex h-24 w-24 shrink-0 items-center justify-center">
            <div className="gc-radar absolute inset-3 rounded-full" />
            <div className="relative h-[72px] w-[72px] overflow-hidden rounded-full border-4 border-yellow-300 shadow-[0_0_30px_rgba(250,204,21,0.5)]">
              <img src={meta.cover} alt="" className="h-full w-full object-cover" />
            </div>
          </div>
          <h2 className="gc-gold-text text-2xl font-black">{u.context === 'room' ? 'Room Match' : u.private ? 'Private Table' : 'Finding players…'}</h2>
          <p className="mt-1 text-xs font-semibold text-purple-200/80">
            {modeLabel(u.game, u.mode)} · {filled}/{u.seatsCount} players
            {!u.private && secs !== null && ` · bots fill empty seats in ${secs}s`}
          </p>
          {u.umpire && role !== 'umpire' && <p className="mt-1.5 text-[11px] font-bold text-amber-200">🧑‍⚖️ Umpire: {u.umpire.name}</p>}
          {roleStrip}

          {u.code && (
            <div className="gc-frame mt-2.5 w-full max-w-[320px] rounded-3xl p-2.5 text-center">
              <div className="text-[10px] font-bold uppercase tracking-widest text-purple-200/70">Invite code</div>
              <div className="mt-0.5 text-3xl font-black tracking-[0.25em] text-yellow-300">{u.code}</div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button type="button" onClick={copyCode} className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2 text-xs font-bold">
                  {copied ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />} {copied ? 'Copied' : 'Copy'}
                </button>
                <button type="button" onClick={share} className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2 text-xs font-bold">
                  <Share2 className="h-4 w-4" /> Share
                </button>
              </div>
            </div>
          )}

          <div className="mt-3 grid w-full max-w-[340px] shrink-0 grid-cols-4 gap-2">
            {u.players.map((p, s) => (
              <div key={s} className="relative flex flex-col items-center gap-1">
                <span className="text-[9px] font-black text-white/45">{SeatChipLabel[s]}</span>
                {p ? (
                  <div className="gc-pop-in">
                    <Avatar player={p} size={52} ring={colorOf(s)} />
                  </div>
                ) : (
                  <div className="flex h-[52px] w-[52px] items-center justify-center rounded-full border-2 border-dashed border-white/30 bg-white/5">
                    <Loader2 className="h-5 w-5 animate-spin text-white/40" />
                  </div>
                )}
                <span className="max-w-full truncate text-[10px] font-bold text-white/80">{p ? (s === u.mySeat ? 'You' : p.name) : 'Open'}</span>
                {role === 'umpire' && p && (
                  <button type="button" onClick={() => umpire('kick', s)} className="absolute -right-0.5 top-3 rounded-full bg-rose-600 p-1 shadow" aria-label={`Remove ${p.name}`}>
                    <UserX className="h-3 w-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
          {(u.viewers || 0) > 0 && (
            <button type="button" onClick={() => setPeopleOpen(true)} className="mt-4 flex items-center gap-1.5 rounded-full bg-sky-400/10 px-3 py-1 text-[11px] font-bold text-sky-200">
              <Eye className="h-3.5 w-3.5" /> {u.viewers} watching
            </button>
          )}
        </div>

        <div className="space-y-2.5 px-5 pb-3 pt-2">
          {role === 'umpire' && (
            <button type="button" disabled={busy} onClick={() => umpire('start')} className="gc-gold-btn gc-shine flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-black disabled:opacity-60">
              🧑‍⚖️ Start match {filled < u.seatsCount ? '(bots fill open seats)' : ''}
            </button>
          )}
          {isHost && (
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true)
                const res = await startTable(u.tableId)
                setBusy(false)
                if (!res.success && res.message) toast(res.message)
              }}
              className="gc-gold-btn gc-shine flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-black disabled:opacity-60"
            >
              <Bot className="h-5 w-5" /> Start now {filled < u.seatsCount ? '(fill with bots)' : ''}
            </button>
          )}
          {isHost && u.private && (
            <button type="button" disabled={busy} onClick={() => umpire('claim')} className="gc-icon-btn flex w-full items-center justify-center gap-2 rounded-2xl py-2.5 text-xs font-black disabled:opacity-60">
              🧑‍⚖️ Be the umpire instead
            </button>
          )}
          {u.private && !isHost && role !== 'umpire' && <p className="text-center text-xs text-white/60">Waiting for the {u.umpire ? 'umpire' : 'host'} to start…</p>}
        </div>
        <LiveChat msgs={msgs} colorOf={colorOf} />
        {bottomBar}
        <Toast text={toastText} />
        {sheets}
      </div>
    )
  }

  // ------------------------------------------------------------ live match
  const Board = BOARDS[u.game]
  return (
    <div className={`gc-root relative flex h-full w-full flex-1 flex-col overflow-hidden text-white ${meta.bgClass}`}>
      {header}
      <div className="mx-2 mt-1 flex shrink-0 items-stretch gap-1.5">
        <Scoreboard u={u} colorOf={colorOf} mics={mics} />
        {umpireCard}
      </div>
      {roleStrip}
      <div className="gc-arena relative mx-2 mt-1.5 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[22px]">
        <div className="gc-arena-inner relative flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden rounded-[19px]">
          <Board u={u} onMove={onMove} renderSeat={renderSeat} toast={toast} spectator={spectator} />
        </div>
      </div>
      <LiveChat msgs={msgs} colorOf={colorOf} />
      {bottomBar}

      <Toast text={toastText} />
      {sheets}

      {u.result && (
        <ResultModal
          result={u.result}
          players={u.players}
          mySeat={u.mySeat}
          colors={u.players.map((_, s) => colorOf(s))}
          teams={u.game === 'jakaro' || !!u.view?.teams}
          onPlayAgain={role === 'player' && u.context !== 'room' ? onPlayAgain : undefined}
          onExit={onExit}
          exitLabel={exitLabel}
        />
      )}

      {confirmLeave && (
        <ConfirmDialog
          title="Leave the game?"
          message={u.seatsCount === 2 ? 'Leaving now counts as a loss for you.' : 'A bot will take over your seat and you will not get the reward.'}
          confirmLabel="Leave"
          onConfirm={() => {
            setConfirmLeave(false)
            onExit()
          }}
          onCancel={() => setConfirmLeave(false)}
        />
      )}
      {confirmEnd && (
        <ConfirmDialog
          title="End this match?"
          message="The match stops for everyone and is recorded as ended by the umpire (no winner)."
          confirmLabel="End match"
          onConfirm={() => {
            setConfirmEnd(false)
            umpire('end')
          }}
          onCancel={() => setConfirmEnd(false)}
        />
      )}
    </div>
  )
}
