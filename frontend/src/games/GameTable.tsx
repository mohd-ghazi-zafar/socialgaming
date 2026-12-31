import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Armchair, Check, ChevronDown, ChevronLeft, ChevronUp, Copy, ExternalLink, Eye, Flag, House, Loader2, Lock, Mic, MicOff, MoreHorizontal, Plus, Send, Settings, UserX, Vibrate, Volume2, VolumeX, Wifi } from 'lucide-react'
import {
  fetchTableChat,
  leaveTable,
  matchOthers,
  playWithBots,
  finishMatch,
  onGameEmoji,
  onGameUpdate,
  onTableChat,
  onTableClosed,
  pingServer,
  sendEmoji,
  sendMove,
  sendTableChat,
  sitAtTable,
  startTable,
  umpireAction,
} from './gameSocket'
import type { ChatMsg, GamePlayer, GameUpdate, UmpireAction, Watcher } from './gameSocket'
import {
  Avatar,
  ConfirmDialog,
  EmojiPicker,
  GAME_META,
  PlayerSeat,
  ResultModal,
  ROLE_META,
  SEAT_COLORS,
  Toast,
  modeLabel,
  TEAM_COLORS,
  useNow,
} from './ui'
import type { SeatOpts } from './boards/types'
import { LudoBoard } from './boards/LudoBoard'
import { ChessBoard } from './boards/ChessBoard'
import { DominoBoard } from './boards/DominoBoard'
import { JakaroBoard } from './boards/JakaroBoard'
import { getVolume, haptic, isMuted, isVibrationOn, setMuted, setVibration, setVolume, sfx } from './sfx'
import { getVoiceVolume, setVoiceVolume } from './tableVoice'
import { GameArt } from './art'
import { inviteLink } from './invite'
import { getAuthToken, sendFollowRequest } from '../services/api'
import './games.css'

const BOARDS = { ludo: LudoBoard, chess: ChessBoard, domino: DominoBoard, jakaro: JakaroBoard }

/** Voice hook-up: Game Center uses table voice (tableVoice.ts), rooms reuse the voice room's mic. */
export interface VoiceControl {
  on: boolean
  toggle: () => void
  /** userId -> mic live */
  mics?: Record<string, boolean>
  error?: string | null
}

const MicDot: React.FC<{ on?: boolean; className?: string }> = ({ on, className = '' }) =>
  on ? (
    <span className={`gc-mic-dot absolute flex h-3.5 w-3.5 items-center justify-center rounded-full bg-green-500 ring-2 ring-black/40 ${className}`}>
      <Mic className="h-2 w-2 text-white" />
    </span>
  ) : null

/** The umpire's own seat: photo, name and a mic that is always shown (green = live, red = off). */
const UmpireSeat: React.FC<{ umpire?: Watcher | null; mic?: boolean; me?: boolean; size?: number; row?: boolean; onClick: () => void }> = ({ umpire, mic, me, size = 48, row, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`gc-ump flex min-w-0 items-center ${row ? 'gap-2.5 text-left' : 'w-[56px] flex-col gap-1.5'}`}
    aria-label={umpire ? `Umpire: ${me ? 'you' : umpire.name}${mic === undefined ? '' : mic ? ', mic on' : ', mic off'}` : 'Umpire: automatic'}
  >
    <span className="relative shrink-0">
      {umpire ? (
        <Avatar player={umpire as any} size={size} ring="#f59e0b" />
      ) : (
        <span className="gc-ump-auto flex items-center justify-center rounded-full" style={{ width: size, height: size, fontSize: size * 0.52 }}>
          🧑‍⚖️
        </span>
      )}
      {umpire && mic !== undefined && (
        <span className={`gc-ump-mic ${mic ? 'gc-mic-dot bg-green-500' : 'bg-rose-500'}`}>{mic ? <Mic className="h-2.5 w-2.5" /> : <MicOff className="h-2.5 w-2.5" />}</span>
      )}
    </span>
    <span className={`flex min-w-0 max-w-full flex-col ${row ? '' : 'items-center'}`}>
      <span className="max-w-full truncate text-[11px] font-bold leading-4">{umpire ? (me ? 'You' : umpire.name) : 'Auto'}</span>
      <span className="gc-ump-label">Umpire</span>
    </span>
  </button>
)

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
      await leaveTable(cur.tableId)
    }
  }, [])

  /** allow receiving updates for a table we left earlier (e.g. re-joining it) */
  const allow = useCallback((tableId: string) => leftIds.current.delete(tableId), [])

  return { table, setTable, emojis, exit, allow, notice, clearNotice: () => setNotice(null) }
}

// ============================================================== shared pieces

const SeatChipLabel = ['P1', 'P2', 'P3', 'P4']

/**
 * Instagram-live style chat: always on screen under the board, newest message at the bottom, older ones
 * rise and fade out. The arrow opens a taller view with the history.
 */
const LiveChat: React.FC<{ msgs: ChatMsg[]; colorOf: (s: number) => string }> = ({ msgs, colorOf }) => {
  const [open, setOpen] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const pinned = useRef(true) // stop auto-scrolling while the user reads older messages
  // before paint: otherwise a scroll event in between looks like the user scrolling up
  useLayoutEffect(() => {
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
          {msgs.length === 0 && <p className="gc-live-sys py-1 text-[11px] font-semibold text-white/50">No messages yet — say hi 👋</p>}
          {msgs.map((m) => {
            if (m.system)
              return (
                <div key={m.id} className="gc-live-msg gc-live-sys shrink-0 py-0.5 text-[11px] font-bold text-yellow-200/85" dir="auto">
                  {m.text}
                </div>
              )
            const role = ROLE_META[m.role || 'viewer']
            const seat = m.seat !== undefined && m.seat >= 0 ? m.seat : null
            return (
              <div key={m.id} className="gc-live-msg flex shrink-0 items-start gap-1.5 py-[3px]">
                <Avatar player={{ name: m.name || '?', avatar: m.avatar || null } as any} size={20} ring={seat !== null ? colorOf(seat) : role.color} />
                <div className="min-w-0 flex-1 break-words text-[12px] leading-[1.35]">
                  <span className="gc-live-name font-black text-white/75">{m.name}</span>
                  <span className="mx-1 rounded-full px-1.5 py-px text-[8px] font-black uppercase" style={{ background: role.color + '40', color: role.color }}>
                    {seat !== null ? SeatChipLabel[seat] : role.label}
                  </span>
                  <bdi className="gc-live-text font-semibold text-white">{m.text}</bdi>
                </div>
              </div>
            )
          })}
        </div>
        <button
          type="button"
          onClick={toggle}
          className="gc-icon-btn gc-live-toggle absolute bottom-1 right-0 flex h-8 w-8 items-center justify-center rounded-full"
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
    <form onSubmit={submit} className="gc-say flex h-10 min-w-0 flex-1 items-center rounded-full bg-white/10 pl-3.5 pr-1 focus-within:bg-white/15">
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

/** Bottom sheet with the room ID and ways to send it to friends. */
const InviteSheet: React.FC<{ u: GameUpdate; onClose: () => void }> = ({ u, onClose }) => {
  const [copied, setCopied] = useState<'id' | 'link' | 'text' | null>(null)
  const link = inviteLink(u.code || '')
  const text = `I've opened a ${modeLabel(u.game, u.mode, u.seatsCount)} room and I'm waiting for you! Tap to join: ${link}\nOr open ${GAME_META[u.game].title}, tap Search and enter Room ID ${u.code}`
  const copy = async (what: 'id' | 'link' | 'text', value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(what)
      setTimeout(() => setCopied(null), 1500)
    } catch {
      /* clipboard not available: the ID is on screen */
    }
  }
  const more = async () => {
    if (!(navigator as any).share) return copy('text', text)
    try {
      await (navigator as any).share({ text })
    } catch {
      /* cancelled */
    }
  }
  const btn = 'flex w-20 flex-col items-center gap-1.5 text-xs text-slate-600'
  return (
    <div className="absolute inset-0 z-[70] flex items-end justify-center bg-black/55" onClick={onClose}>
      <div className="gc-slide-up gc-white-sheet pb-8 text-center" role="dialog" aria-label="Invite friends" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-bold">Invite friends to room</h3>
        <button type="button" onClick={() => copy('id', u.code || '')} className="mx-auto mt-3 flex items-center gap-2 rounded-full border border-slate-200 px-5 py-2 text-base" aria-label="Copy room ID">
          Room ID: <b className="tabular-nums">{u.code}</b> {copied === 'id' ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4 text-slate-400" />}
        </button>
        <button type="button" onClick={() => copy('link', link)} className="mx-auto mt-2 flex max-w-full items-center gap-2 rounded-full border border-slate-200 px-5 py-2 text-sm" aria-label="Copy invite link">
          <span className="min-w-0 truncate">{link.replace(/^https?:\/\//, '')}</span> {copied === 'link' ? <Check className="h-4 w-4 shrink-0 text-green-600" /> : <Copy className="h-4 w-4 shrink-0 text-slate-400" />}
        </button>
        <div className="mt-5 flex justify-center gap-5">
          <a className={btn} href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-white">
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
                <path d="M3 21l1.6-5A9 9 0 1 1 8 19.4L3 21Z" />
                <path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.8-2.2-1.2-1 .9a6 6 0 0 1-2.2-2.2l.9-1L10.8 7.5 9 8.5Z" fill="currentColor" stroke="none" />
              </svg>
            </span>
            WhatsApp
          </a>
          <button type="button" className={btn} onClick={() => copy('text', text)}>
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-400 text-white">
              <Copy className="h-6 w-6" />
            </span>
            {copied === 'text' ? 'Copied' : 'Copy invite'}
          </button>
          <button type="button" className={btn} onClick={more}>
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sky-400 text-white">
              <MoreHorizontal className="h-6 w-6" />
            </span>
            Other
          </button>
        </div>
      </div>
    </div>
  )
}

const SettingsSheet: React.FC<{ voice: boolean; onClose: () => void }> = ({ voice, onClose }) => {
  const [vol, setVol] = useState(getVolume())
  const [chat, setChat] = useState(getVoiceVolume())
  const [vib, setVib] = useState(isVibrationOn())
  const slider = (label: string, icon: React.ReactNode, value: number, onChange: (v: number) => void, onDone?: () => void) => (
    <label className="flex items-center gap-3 px-4 py-3.5">
      {icon}
      <span className="w-20 text-base">{label}</span>
      <input type="range" min={0} max={1} step={0.05} value={value} onChange={(e) => onChange(Number(e.target.value))} onPointerUp={onDone} className="gc-range min-w-0 flex-1" aria-label={label} />
    </label>
  )
  return (
    <div className="absolute inset-0 z-[70] flex items-end justify-center bg-black/55" onClick={onClose}>
      <div className="gc-slide-up gc-dark-sheet pb-8" role="dialog" aria-label="Setting" onClick={(e) => e.stopPropagation()}>
        <h3 className="py-4 text-center text-lg font-bold">Setting</h3>
        <div className="rounded-xl bg-white/5">
          {slider('Sounds', <Volume2 className="h-6 w-6 text-white/50" />, vol, (v) => (setVol(v), setVolume(v)), () => sfx.turn())}
          {voice && slider('Chat', <Mic className="h-6 w-6 text-white/50" />, chat, (v) => (setChat(v), setVoiceVolume(v)))}
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={vib}
          onClick={() => {
            setVib(!vib)
            setVibration(!vib)
            haptic(20)
          }}
          className="mt-3 flex w-full items-center gap-3 rounded-xl bg-white/5 px-4 py-3.5 text-base"
        >
          <Vibrate className="h-6 w-6 text-white/50" /> Vibration
          <span className="gc-switch ml-auto" data-on={vib} />
        </button>
      </div>
    </div>
  )
}

/** Live round-trip time to the game server. */
const Ping: React.FC = () => {
  const [ms, setMs] = useState<number | null>(null)
  useEffect(() => {
    let alive = true
    const check = () => pingServer().then((v) => alive && setMs(v))
    check()
    const t = setInterval(check, 6000)
    return () => {
      alive = false
      clearInterval(t)
    }
  }, [])
  if (ms === null) return null
  return (
    <span className={`gc-tag ${ms < 200 ? 'text-lime-400' : ms < 500 ? 'text-amber-300' : 'text-rose-400'}`} aria-label={`Connection ${ms} milliseconds`}>
      <Wifi className="h-4 w-4" /> {ms}ms
    </span>
  )
}

/**
 * Seats and match control for whoever runs the room. Umpire and room owner: give seats to viewers and
 * take them back (during a match: for the next game). Umpire only: warn players and end the match.
 */
const ManageSheet: React.FC<{
  u: GameUpdate
  busy: boolean
  umpire: boolean
  colorOf: (s: number) => string
  onAction: (action: UmpireAction, seat?: number, userId?: string | null) => void
  onEnd: () => void
  onInvite: () => void
  onClose: () => void
}> = ({ u, busy, umpire, colorOf, onAction, onEnd, onInvite, onClose }) => {
  const waiting = u.status === 'waiting'
  const next = u.nextSeats || []
  const free = waiting ? u.players.filter((p) => !p).length : Math.max(0, (u.openSeats || 0) - next.length)
  const viewers = (u.viewerList || []).filter((w) => !next.some((x) => x.userId === w.userId))
  const head = 'mb-1.5 mt-4 text-[10px] font-black uppercase tracking-widest text-white/50'
  const row = 'flex items-center gap-2.5 rounded-xl bg-white/5 px-2.5 py-2'
  const remove = 'flex shrink-0 items-center gap-1 rounded-xl bg-rose-600 px-3 py-2 text-[11px] font-black disabled:opacity-60'
  const chair = (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/35 text-white/60">
      <Armchair className="h-4 w-4" />
    </span>
  )
  return (
    <div className="absolute inset-0 z-[70] flex items-end justify-center bg-black/55" onClick={onClose}>
      <div className="gc-slide-up gc-sheet gc-scroll-y max-h-[80%] w-full overflow-y-auto rounded-t-[26px] p-4 pb-6" role="dialog" aria-label={umpire ? 'Umpire controls' : 'Manage seats'} onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25" />
        <h3 className="text-center text-base font-black">{umpire ? '🧑‍⚖️ Umpire controls' : 'Manage seats'}</h3>
        <div className={head}>{waiting ? 'Seats' : 'Playing now'}</div>
        <div className="space-y-1.5">
          {u.players.map((p, s) => (
            <div key={s} className={row}>
              {p ? <Avatar player={p} size={32} ring={colorOf(s)} /> : chair}
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-bold">
                  <span className="text-white/45">{SeatChipLabel[s]}</span> {p ? (s === u.mySeat ? 'You' : p.name) : 'Open seat'}
                </div>
                <div className="text-[10px] font-semibold text-white/50">
                  {!p ? 'Give it to a viewer below' : p.left ? 'Left the match' : p.online ? 'Online' : 'Offline'}
                  {!!p?.warnings && <span className="text-amber-300"> · ⚠️ {p.warnings}</span>}
                </div>
              </div>
              {waiting && p && s !== u.mySeat && (
                <button type="button" disabled={busy} onClick={() => onAction('kick', s, p.userId)} className={remove} aria-label={`Remove ${p.name}`}>
                  <UserX className="h-3.5 w-3.5" /> Remove
                </button>
              )}
              {umpire && u.status === 'playing' && p && !p.left && (
                <button type="button" disabled={busy} onClick={() => onAction('warn', s)} className="rounded-xl bg-amber-500 px-3 py-2 text-[11px] font-black text-amber-950 disabled:opacity-60">
                  ⚠️ Warn
                </button>
              )}
            </div>
          ))}
        </div>
        {!waiting && (u.openSeats || 0) > 0 && (
          <>
            <div className={head}>Next game</div>
            <div className="space-y-1.5">
              {next.map((w) => (
                <div key={w.userId} className={row}>
                  <Avatar player={w as any} size={32} ring="#38bdf8" />
                  <span className="min-w-0 flex-1 truncate text-xs font-bold">{w.name}</span>
                  <button type="button" disabled={busy} onClick={() => onAction('unseat', undefined, w.userId)} className={remove} aria-label={`Remove ${w.name} from the next game`}>
                    <UserX className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              ))}
              {free > 0 && (
                <div className={row}>
                  {chair}
                  <span className="text-xs font-bold text-white/70">
                    {free} open {free === 1 ? 'seat' : 'seats'}
                  </span>
                </div>
              )}
            </div>
          </>
        )}
        {(waiting || (u.openSeats || 0) > 0) && (
          <>
            <div className={head}>Viewers ({viewers.length})</div>
            <div className="space-y-1.5">
              {viewers.map((w) => (
                <div key={w.userId} className={row}>
                  <Avatar player={w as any} size={32} ring="#38bdf8" />
                  <span className="min-w-0 flex-1 truncate text-xs font-bold">{w.name}</span>
                  <button type="button" disabled={busy || !free} onClick={() => onAction('seat', undefined, w.userId)} className="flex shrink-0 items-center gap-1 rounded-xl bg-emerald-500 px-3 py-2 text-[11px] font-black text-emerald-950 disabled:opacity-40" aria-label={`Give ${w.name} a seat`}>
                    <Armchair className="h-3.5 w-3.5" /> Give seat
                  </button>
                </div>
              ))}
              {!viewers.length && (
                <div className={row}>
                  <span className="min-w-0 flex-1 text-xs font-semibold text-white/60">Nobody else is watching.</span>
                  <button type="button" onClick={onInvite} className="shrink-0 rounded-xl bg-white/15 px-3 py-2 text-[11px] font-black">
                    Invite
                  </button>
                </div>
              )}
              {viewers.length > 0 && !free && <p className="pt-1 text-center text-[11px] font-semibold text-white/50">{waiting ? 'All seats are taken. Remove a player to give the seat to a viewer.' : 'All seats for the next game are taken.'}</p>}
            </div>
          </>
        )}
        {umpire && u.status === 'playing' && (
          <button type="button" disabled={busy} onClick={onEnd} className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-b from-rose-500 to-rose-700 py-3 text-sm font-black disabled:opacity-60">
            <Flag className="h-4 w-4" /> End match
          </button>
        )}
      </div>
    </div>
  )
}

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
          🧑‍⚖️ Auto umpire — the game server checks every move and the clock. For a human umpire, create a room and choose Umpire.
        </div>
      )}
      {u.umpire && (
        <>
          <div className="mt-4 text-[10px] font-black uppercase tracking-widest text-white/50">Umpire · match referee</div>
          <div className="mt-2 flex items-center gap-2 rounded-2xl bg-amber-400/10 p-2">
            <Avatar player={u.umpire as any} size={34} ring="#f59e0b" />
            <span className="flex-1 text-sm font-bold">{u.umpire.name}</span>
            {mics && (mics[u.umpire.userId] ? <Mic className="h-4 w-4 text-green-400" /> : <MicOff className="h-4 w-4 text-rose-400" />)}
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
  /** leave / close the table */
  onExit: () => void
  /** queue again after a Battle (free rooms continue with the next game by themselves) */
  onPlayAgain?: () => void
  /** voice control (Game Center: table voice, rooms: the room mic) */
  voice?: VoiceControl
}

/**
 * Tells the boards how much room they have: --arena-h (px) and data-fit (0 tight, 1, 2 roomy).
 * Measured here because CSS container units (cqh) came out as 0 inside the real app page.
 */
const arenaRef = (el: HTMLDivElement | null) => {
  if (!el) return
  const measure = () => {
    const spare = el.clientHeight - el.clientWidth
    el.style.setProperty('--arena-h', `${el.clientHeight}px`)
    el.dataset.fit = spare >= 215 ? '2' : spare >= 150 ? '1' : '0'
  }
  measure()
  const ro = new ResizeObserver(measure)
  ro.observe(el)
  return () => ro.disconnect()
}

export const TableScreen: React.FC<TableScreenProps> = ({ table, emojis, onExit, onPlayAgain, voice }) => {
  const [toastText, setToastText] = useState<string | null>(null)
  const [confirmLeave, setConfirmLeave] = useState(false)
  const [confirmEnd, setConfirmEnd] = useState(false)
  const [manageOpen, setManageOpen] = useState(false)
  const [peopleOpen, setPeopleOpen] = useState(false)
  const [msgs, setMsgs] = useState<ChatMsg[]>([])
  const [muted, setMutedState] = useState(isMuted())
  const [busy, setBusy] = useState(false)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [resultClosed, setResultClosed] = useState(false)
  const toastTimer = useRef<any>(null)
  const lastTurnRef = useRef('')
  const now = useNow(500)

  const u = table
  const role = u.myRole || (u.mySeat >= 0 ? 'player' : 'viewer')
  const spectator = u.mySeat < 0
  const colors = SEAT_COLORS[u.game]
  const colorOf = useCallback(
    (s: number) => (u.game === 'domino' && u.mode === 'fasuly' ? TEAM_COLORS[s % 2] : null) || colors[u.game === 'ludo' ? u.view?.colors?.[s] ?? s : s] || '#facc15',
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [u.game, u.mode, u.view?.colors],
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

  // a new match (or the waiting room after one) brings the result screen back
  useEffect(() => {
    if (u.status !== 'finished') setResultClosed(false)
  }, [u.status])

  // turn chime
  useEffect(() => {
    const key = `${u.tableId}:${u.turnSeat}`
    if (u.status === 'playing' && u.turnSeat === u.mySeat && u.mySeat >= 0 && lastTurnRef.current !== key) sfx.turn()
    lastTurnRef.current = key
    if (u.events?.some((e: any) => e.type === 'umpire-end')) toast('Match ended by the umpire')
    const warn = u.events?.find((e: any) => e.type === 'umpire-warn')
    if (u.status === 'playing') u.events?.forEach((e: any) => e.type === 'left' && toast(`🏳️ ${u.players[e.seat]?.name || 'Player'} surrendered`))
    if (warn) toast(warn.seat === u.mySeat ? `⚠️ The umpire warned you (${warn.count})` : `⚠️ ${u.players[warn.seat]?.name || 'Player'} was warned`)
  }, [u, toast])

  const voiceError = voice?.error
  useEffect(() => {
    if (voiceError) toast(voiceError)
  }, [voiceError, toast])
  const mics = voice?.mics
  // my own mic is known here; the others come from the table or room voice (undefined: not known)
  const umpireMic = !voice || !u.umpire ? undefined : role === 'umpire' ? voice.on : mics ? !!mics[u.umpire.userId] : undefined

  // the owner can move me between a seat and the viewers
  const lastRole = useRef({ id: u.tableId, role })
  useEffect(() => {
    const was = lastRole.current
    lastRole.current = { id: u.tableId, role }
    if (was.id !== u.tableId || was.role === role) return
    if (was.role === 'viewer' && role === 'player') toast('You have a seat now!')
    if (was.role === 'player' && role === 'viewer') toast('You were removed from your seat')
  }, [u.tableId, role, toast])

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
      bare={opts.bare}
      badge={opts.badge}
      winner={!!u.result?.winners.includes(s)}
    />
  )

  const toggleSound = () => {
    setMuted(!muted)
    setMutedState(!muted)
  }

  const umpire = async (action: UmpireAction, seat?: number, userId?: string | null) => {
    setBusy(true)
    const res = await umpireAction(u.tableId, action, seat, userId)
    setBusy(false)
    if (!res.success && res.message) toast(res.message)
  }

  // Domino (except Domino 50) has no score limit: the match ends when everybody at the table agrees
  const unlimited = u.game === 'domino' && u.mode !== 'fifty' && u.status === 'playing'
  const votes = u.finishVotes || []
  const act = async (fn: () => Promise<any>) => {
    setBusy(true)
    const res = await fn()
    setBusy(false)
    if (!res.success && res.message) toast(res.message)
  }

  const leave = () => (role === 'player' && u.status !== 'finished' ? setConfirmLeave(true) : onExit())

  const openUmpire = () => (role === 'umpire' ? setManageOpen(true) : setPeopleOpen(true))
  // only the umpire would be in the row under the header
  const solo = u.status !== 'waiting' && u.game !== 'domino' && !u.openSeats

  const header = (
    <div className="gc-head relative z-50 flex shrink-0 items-center gap-2 px-3 pb-1.5 pt-3">
      <button type="button" onClick={leave} className="gc-round" aria-label="Back">
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button type="button" onClick={() => setPeopleOpen(true)} className="gc-tag" aria-label={`${u.viewers || 0} spectators`}>
        <Eye className="h-4 w-4" /> {u.viewers || 0}
      </button>
      <Ping />
      {/* short screens: the umpire sits up here so the board keeps its size (see .gc-seatbar[data-solo]) */}
      {solo && (
        <span className="gc-head-ump">
          <UmpireSeat umpire={u.umpire} mic={umpireMic} me={role === 'umpire'} size={34} onClick={openUmpire} />
        </span>
      )}
      <span className="flex-1" />
      <button type="button" onClick={() => setSettingsOpen(true)} className="gc-round gc-head-settings" aria-label="Settings">
        <Settings className="h-5 w-5" />
      </button>
      <button type="button" onClick={() => setInviteOpen(true)} className="gc-round" aria-label="Share room">
        <ExternalLink className="h-5 w-5" />
      </button>
    </div>
  )

  const next = u.nextSeats || []
  const nextFree = Math.max(0, (u.openSeats || 0) - next.length)
  // a viewer sees the own reservation as "You"
  const reservedByMe = (w: Watcher) => role === 'viewer' && w.userId === u.myId
  const tapOpenSeat = () => {
    if (u.canManage) setManageOpen(true)
    else if (role === 'viewer') act(() => sitAtTable(u.tableId))
    else toast('Viewers can take this seat for the next game')
  }

  /** during a match: the umpire's seat on the left, the seats that are free for the next game on the right */
  const seatBar = (
    <div className="gc-seatbar relative z-30 flex shrink-0 items-center gap-2 px-3 pb-1.5" data-solo={solo}>
      <UmpireSeat row umpire={u.umpire} mic={umpireMic} me={role === 'umpire'} size={36} onClick={openUmpire} />
      <span className="flex-1" />
      {role === 'viewer' && !u.openSeats && <span className="text-[11px] font-bold text-white/75">You are watching</span>}
      {!!u.openSeats && (
        <div className="flex items-center gap-2" role="group" aria-label="Seats for the next game">
          {nextFree > 0 && <span className="text-right text-[10px] font-bold leading-tight text-white/80">{role === 'viewer' && !next.some(reservedByMe) ? 'Tap to play' : 'Free for'}<br />next game</span>}
          {next.map((w) => (
            <button
              key={w.userId}
              type="button"
              disabled={busy}
              onClick={() => (u.canManage ? setManageOpen(true) : reservedByMe(w) ? act(() => sitAtTable(u.tableId, true)) : setPeopleOpen(true))}
              className="gc-pop-in relative"
              aria-label={reservedByMe(w) ? 'You play in the next game. Tap to give the seat back' : `${w.name} plays in the next game`}
            >
              <Avatar player={w as any} size={34} ring={reservedByMe(w) ? '#4ade80' : '#38bdf8'} />
              <span className="gc-next">{reservedByMe(w) ? 'YOU' : 'NEXT'}</span>
            </button>
          ))}
          {Array.from({ length: nextFree }, (_, i) => (
            <button key={i} type="button" disabled={busy} onClick={tapOpenSeat} className="gc-chair h-9 w-9" aria-label="Open seat for the next game">
              <Armchair className="h-[18px] w-[18px]" />
              {(u.canManage || role === 'viewer') && <Plus className="gc-chair-plus" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )

  const sheets = (
    <>
      {inviteOpen && <InviteSheet u={u} onClose={() => setInviteOpen(false)} />}
      {settingsOpen && <SettingsSheet voice={!!mics && u.context !== 'room'} onClose={() => setSettingsOpen(false)} />}
      {confirmLeave && (
        <ConfirmDialog
          title="Are you sure you want to leave?"
          message={u.status === 'playing' ? `You will surrender this match${u.stake ? ` and lose your ${u.stake} coins` : ''}.` : undefined}
          confirmLabel="Leave Room"
          extra={
            unlimited && u.mySeat >= 0 && !votes.includes(u.mySeat)
              ? {
                  label: 'Finish match · highest score wins',
                  onClick: () => {
                    setConfirmLeave(false)
                    act(() => finishMatch(u.tableId))
                  },
                }
              : undefined
          }
          onConfirm={() => {
            setConfirmLeave(false)
            onExit()
          }}
          onCancel={() => setConfirmLeave(false)}
        />
      )}
      {peopleOpen && <PeopleSheet u={u} onClose={() => setPeopleOpen(false)} colorOf={colorOf} mics={mics} />}
      {manageOpen && u.canManage && (
        <ManageSheet
          u={u}
          busy={busy}
          umpire={role === 'umpire'}
          colorOf={colorOf}
          onAction={umpire}
          onEnd={() => {
            setManageOpen(false)
            setConfirmEnd(true)
          }}
          onInvite={() => {
            setManageOpen(false)
            setInviteOpen(true)
          }}
          onClose={() => setManageOpen(false)}
        />
      )}
    </>
  )

  const bottomBar = (
    <div className="gc-bar relative z-40 flex shrink-0 items-center gap-2 px-3 pb-3 pt-1.5">
      <button type="button" onClick={toggleSound} className="gc-round" aria-label={muted ? 'Turn sound on' : 'Turn sound off'}>
        {muted ? <VolumeX className="h-5 w-5 text-white/60" /> : <Volume2 className="h-5 w-5" />}
      </button>
      {voice && (
        <button
          type="button"
          onClick={() => (u.canSpeak ? voice.toggle() : toast('Viewers can listen and type, but not speak'))}
          className={`gc-round relative ${voice.on ? 'gc-mic-on' : ''}`}
          aria-label={!u.canSpeak ? 'Voice locked' : voice.on ? 'Mute mic' : 'Unmute mic'}
        >
          {voice.on ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
          {!u.canSpeak && <Lock className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-rose-500 p-0.5" />}
        </button>
      )}
      {role === 'player' && u.status === 'playing' && <EmojiPicker onPick={(e) => sendEmoji(u.tableId, e)} />}
      <ChatInput tableId={u.tableId} toast={toast} />
      {role === 'umpire' && u.status !== 'finished' && (
        <button type="button" onClick={() => setManageOpen(true)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-amber-300 to-amber-600 text-xl active:scale-95" aria-label="Umpire controls">
          🧑‍⚖️
        </button>
      )}
    </div>
  )

  // ------------------------------------------------------------ waiting room
  if (u.status === 'waiting') {
    const filled = u.players.filter(Boolean).length
    const full = filled === u.seatsCount
    const enough = filled >= (u.minPlayers ?? u.seatsCount) // Domino can start before the table is full
    const secs = u.startAt ? Math.max(0, Math.ceil((u.startAt - now) / 1000)) : null
    const me = u.players[u.mySeat]
    const isHost = !!me && u.hostId === me.userId && !u.umpire
    const runsRoom = isHost || role === 'umpire'
    const canSit = role === 'viewer' && !full && !u.stake
    return (
      <div className="gc-root gc-room relative flex h-full w-full flex-1 flex-col overflow-hidden text-white" data-game={u.game}>
        {header}
        <div className="gc-scroll-y flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-6 pb-2">
          <div className="flex min-h-[120px] w-full flex-1 flex-col items-center justify-center py-2">
            <GameArt game={u.game} className="max-h-[230px] min-h-0 w-[64%] flex-1" />
            <h2 className="mt-1 shrink-0 text-lg font-black">{modeLabel(u.game, u.mode, u.seatsCount)}</h2>
            {!!u.stake && <p className="shrink-0 text-xs font-bold text-yellow-200">Battle · bet {u.stake} coins</p>}
          </div>

          <div className="w-full max-w-[340px] shrink-0 space-y-3">
            {!u.private && (
              <p className="flex items-center justify-center gap-2 py-1 text-sm font-bold" aria-live="polite">
                {secs !== null ? (
                  <>
                    <span className="gc-count">{secs}</span> The game is about to start
                  </>
                ) : (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Finding players… {filled}/{u.seatsCount}
                  </>
                )}
              </p>
            )}
            {runsRoom && (u.private || (enough && !full)) && (
              <button type="button" disabled={busy || !enough} onClick={() => act(() => (role === 'umpire' ? umpireAction(u.tableId, 'start') : startTable(u.tableId)))} className="gc-btn gc-btn-yellow w-full rounded-full py-3.5 text-base">
                {enough && !full ? `Start with ${filled} players` : 'Start'}
              </button>
            )}
            {u.private && !runsRoom && (
              <p className="py-2 text-center text-sm font-bold text-white/80">
                {enough ? `Waiting for the ${u.umpire ? 'umpire' : 'room owner'} to start…` : `Waiting for players… ${filled}/${u.seatsCount}`}
              </p>
            )}
            {canSit && (
              <button type="button" disabled={busy} onClick={() => act(() => sitAtTable(u.tableId))} className="gc-btn gc-btn-yellow w-full rounded-full py-3 text-base">
                Take a seat
              </button>
            )}
            <div className="grid auto-cols-fr grid-flow-col gap-3">
              <button type="button" onClick={() => setInviteOpen(true)} className="gc-btn gc-btn-green rounded-full py-3.5 text-base">
                {u.private ? 'Invite friends' : 'Invite'}
              </button>
              {u.private && isHost && u.context !== 'room' && !full && (
                <button type="button" disabled={busy} onClick={() => act(() => matchOthers(u.tableId))} className="gc-btn gc-btn-blue rounded-full py-3.5 text-base">
                  Match others
                </button>
              )}
            </div>
            {u.game === 'domino' && isHost && u.context !== 'room' && !u.stake && !full && (u.private || filled === 1) && (
              <button type="button" disabled={busy} onClick={() => act(() => playWithBots(u.tableId))} className="gc-btn gc-btn-purple w-full rounded-full py-3 text-base">
                🤖 Play with bots
              </button>
            )}
          </div>

          <div className="mt-5 flex shrink-0 justify-center gap-1.5">
            <UmpireSeat umpire={u.umpire} mic={umpireMic} me={role === 'umpire'} onClick={openUmpire} />
            <span className="mx-0.5 h-12 w-px shrink-0 bg-white/25" />
            {u.players.map((p, s) => {
              const canRemove = !!u.canManage && !!p && s !== u.mySeat
              return (
                <div key={s} className="relative flex w-[56px] flex-col items-center gap-1.5">
                  {p ? (
                    <div className={`gc-pop-in relative ${p.online ? '' : 'opacity-50'}`} title={p.online ? undefined : 'Offline'}>
                      <Avatar player={p} size={48} ring={colorOf(s)} />
                      <MicDot on={!!p.userId && !!mics?.[p.userId]} className="-bottom-0.5 -right-0.5" />
                    </div>
                  ) : u.canManage || canSit ? (
                    <button type="button" disabled={busy} onClick={tapOpenSeat} className="gc-chair h-12 w-12" aria-label={u.canManage ? 'Open seat: give it to a viewer' : 'Take this seat'}>
                      <Armchair className="h-6 w-6" />
                      <Plus className="gc-chair-plus" />
                    </button>
                  ) : (
                    <span className="gc-chair h-12 w-12" aria-label="Open seat">
                      <Armchair className="h-6 w-6" />
                    </span>
                  )}
                  <span className="flex h-4 max-w-full items-center gap-0.5 text-[11px] font-semibold">
                    {p && p.userId === u.hostId && <House className="h-3.5 w-3.5 shrink-0 rounded-full bg-amber-500 p-0.5" aria-label="Room owner" />}
                    <span className="truncate">{p?.name}</span>
                  </span>
                  {canRemove && (
                    <button type="button" disabled={busy} onClick={() => umpire('kick', s, p!.userId)} className="absolute -right-0.5 -top-1.5 rounded-full bg-rose-600 p-1.5 shadow" aria-label={`Remove ${p!.name}`}>
                      <UserX className="h-3 w-3" />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
          {u.canManage && role === 'player' && (
            <div className="mt-2 flex shrink-0 justify-center gap-5 text-xs font-bold text-white/80">
              <button type="button" onClick={() => setManageOpen(true)} className="py-1 underline underline-offset-4">
                Manage seats
              </button>
              {isHost && u.private && (
                <button type="button" disabled={busy} onClick={() => umpire('claim')} className="py-1 underline underline-offset-4 disabled:opacity-60">
                  🧑‍⚖️ Be the umpire
                </button>
              )}
            </div>
          )}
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
  const like = (p: GamePlayer) => sendTableChat(u.tableId, `👍 ${p.name}`)
  const addFriend = async (p: GamePlayer) => {
    try {
      const res: any = await sendFollowRequest(p.userId, getAuthToken())
      toast(res?.success === false ? res.message || 'Could not send the request' : `Friend request sent to ${p.name}`)
      return res?.success !== false
    } catch (err: any) {
      toast(err?.message || 'Could not send the request')
      return false
    }
  }
  return (
    <div className="gc-root gc-play relative flex h-full w-full flex-1 flex-col overflow-hidden text-white" data-game={u.game} data-mode={u.mode}>
      {header}
      {seatBar}
      {unlimited && votes.length > 0 && (
        <div className="gc-finish gc-pop-in" role="status">
          <span className="min-w-0 flex-1 truncate">
            {votes.includes(u.mySeat) ? 'Waiting for the others to agree…' : `${u.players[votes[0]]?.name || 'A player'} wants to finish the match`}
          </span>
          {u.mySeat >= 0 && (
            <button type="button" disabled={busy} onClick={() => act(() => finishMatch(u.tableId, votes.includes(u.mySeat)))}>
              {votes.includes(u.mySeat) ? 'Cancel' : 'Agree'}
            </button>
          )}
        </div>
      )}
      <div ref={arenaRef} className="gc-arena-inner relative flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden">
        <Board u={u} onMove={onMove} renderSeat={renderSeat} toast={toast} spectator={spectator} />
      </div>
      <LiveChat msgs={msgs} colorOf={colorOf} />
      {bottomBar}

      <Toast text={toastText} />
      {sheets}

      {u.result && !resultClosed && (
        <ResultModal
          result={u.result}
          players={u.players}
          mySeat={u.mySeat}
          colors={u.players.map((_, s) => colorOf(s))}
          onLike={like}
          onAddFriend={addFriend}
          onPlayAgain={role === 'player' ? onPlayAgain : undefined}
          onClose={() => (u.result?.nextAt ? setResultClosed(true) : onExit())}
        />
      )}

      {confirmEnd && (
        <ConfirmDialog
          title="End this match?"
          message={u.game === 'domino' ? 'The match stops for everyone. The highest score wins.' : 'The match stops for everyone and has no winner.'}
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
