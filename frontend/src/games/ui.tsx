import React, { useEffect, useMemo, useState } from 'react'
import { sfx } from './sfx'
import { Coins, Crown, Smile, ThumbsUp, UserPlus, WifiOff } from 'lucide-react'
import { avatarSrc, QUICK_EMOJI, QUICK_PHRASES, serverNow } from './gameSocket'
import type { GameContext, GameMode, GamePlayer, GameResult, GameRole, ServerGame } from './gameSocket'

export interface GameMeta {
  id: ServerGame
  title: string
  arabic: string
  tagline: string
  cover: string
  seatOptions: number[]
  defaultSeats: number
  accent: string
  rules: string[]
}

export const GAME_META: Record<ServerGame, GameMeta> = {
  ludo: {
    id: 'ludo',
    title: 'Ludo',
    arabic: 'لودو',
    tagline: 'Roll the dice and race your 4 tokens home',
    cover: '/games/Ludo.jpeg',
    seatOptions: [2, 4],
    defaultSeats: 4,
    accent: '#f43f5e',
    rules: [
      'Roll a 6 to bring a token out of your yard.',
      'Land on an opponent to send them back home (not on ★ safe cells).',
      'A 6, a capture, or reaching home gives you another roll. Three 6s in a row loses the turn.',
      'First player to bring all 4 tokens home wins.',
    ],
  },
  chess: {
    id: 'chess',
    title: 'Chess',
    arabic: 'شطرنج',
    tagline: '1v1 classic chess with a 10-minute clock',
    cover: '/games/chess.jpeg',
    seatOptions: [2],
    defaultSeats: 2,
    accent: '#38bdf8',
    rules: [
      'Standard FIDE rules: castling, en passant and promotion.',
      'Each player has a 10-minute clock. Running out of time loses.',
      'Checkmate wins. Stalemate, repetition, 50-move rule and insufficient material are draws.',
    ],
  },
  domino: {
    id: 'domino',
    title: 'Domino',
    arabic: 'دومينو',
    tagline: '2 to 4 players · match the tiles',
    cover: '/games/domino.jpeg',
    seatOptions: [4],
    defaultSeats: 4,
    accent: '#f59e0b',
    rules: [
      '7 tiles each. Match a tile to either open end of the line.',
      'Cannot play? Draw until you can. When no tiles are left to draw, you pass.',
      'Empty your hand to win the round and score the pips left in the other hands. A blocked round goes to the lowest hand.',
      'Normal Domino: up to 4 players, everyone for themselves. The room owner can start with 2 or 3 players.',
      'Fasuli, 4 players: Team A (players 1 & 3) against Team B (players 2 & 4). Your partner sits opposite.',
      'There is no score limit. Tap back, then Finish match: when all players agree, the highest score wins.',
      'Domino 50, in voice rooms: up to 4 players, everyone for themselves. The first to reach 50 points wins.',
    ],
  },
  jakaro: {
    id: 'jakaro',
    title: 'Jakaro',
    arabic: 'جاكارو',
    tagline: '2 vs 2 team card & marble race',
    cover: '/games/Jackaroo.jpeg',
    seatOptions: [4],
    defaultSeats: 4,
    accent: '#c084fc',
    rules: [
      'Teams of 2 — your partner sits opposite you.',
      'A or K brings a marble out. A = 1 or 11, Q = 12, K = 13.',
      '4 moves backwards. 5 moves ANY marble 5. 7 can be split between two marbles. J moves 11 or swaps two marbles.',
      '10 moves 10, or makes the next player lose a card and the turn.',
      'Landing on a marble sends it home. A marble on its start cell is protected.',
      'No playable card? Burn one. When your marbles are home you move your partner’s. First team with all 8 home wins.',
      'Crazy: 2 Jokers play as any card, and turns are only 15 seconds.',
    ],
  },
}

// ------------------------------------------------------------------ modes

export interface ModeMeta {
  id: GameMode
  label: string
  desc: string
}

/** Which modes are offered in the Game Center ('game') and inside voice rooms ('room'). Mirrors server MODE_RULES. */
export const MODE_RULES: Record<GameContext, Record<ServerGame, GameMode[]>> = {
  game: { ludo: ['normal'], chess: ['normal'], domino: ['normal', 'fasuly'], jakaro: ['normal', 'crazy'] },
  room: { ludo: ['normal'], chess: ['normal'], domino: ['normal', 'fasuly', 'fifty'], jakaro: ['normal', 'crazy'] },
}

export const MODE_META: Record<ServerGame, Partial<Record<GameMode, ModeMeta>>> = {
  ludo: { normal: { id: 'normal', label: 'Ludo', desc: 'Race all 4 tokens home' } },
  chess: { normal: { id: 'normal', label: 'Chess', desc: '1v1 with a 10-minute clock' } },
  domino: {
    normal: { id: 'normal', label: 'Domino', desc: '4 Players · Individual Mode · Unlimited Score' },
    fasuly: { id: 'fasuly', label: 'Domino Fasuli', desc: '2 vs 2 · Team Mode · Unlimited Score' },
    fifty: { id: 'fifty', label: 'Domino 50', desc: 'Up to 4 Players · Individual Mode · First to 50 points' },
  },
  jakaro: {
    normal: { id: 'normal', label: 'Basic Jakaro', desc: '2 vs 2 · 25 s turns' },
    crazy: { id: 'crazy', label: 'Crazy Jakaro', desc: '2 Jokers play as any card · 15 s turns' },
  },
}

/** Domino in the Game Center. Casual offers only the normal game (see CASUAL_DOMINO), Battle all of these. */
export const DOMINO_CHOICES: { mode: GameMode; seats: number; label: string; desc: string }[] = [
  { mode: 'normal', seats: 4, label: MODE_META.domino.normal!.label, desc: MODE_META.domino.normal!.desc },
  { mode: 'fasuly', seats: 4, label: MODE_META.domino.fasuly!.label, desc: MODE_META.domino.fasuly!.desc },
]
export const CASUAL_DOMINO = DOMINO_CHOICES.filter((c) => c.mode === 'normal')
/** Voice rooms also have Domino 50. */
export const ROOM_DOMINO = [...DOMINO_CHOICES, { mode: 'fifty' as GameMode, seats: 4, label: MODE_META.domino.fifty!.label, desc: MODE_META.domino.fifty!.desc }]

export const modeLabel = (game: ServerGame, mode?: GameMode | null, seats?: number) =>
  (game === 'domino' && DOMINO_CHOICES.find((c) => c.mode === mode && c.seats === seats)?.label) || (mode && MODE_META[game]?.[mode]?.label) || GAME_META[game].title

/** Fasuli teams: A = players 1 & 3, B = players 2 & 4. */
export const TEAM_COLORS = ['#2dd4bf', '#fbbf24']
export const TEAM_NAMES = ['Team A', 'Team B']

export const GAME_ICON: Record<ServerGame, string> = { ludo: '🎲', chess: '♞', domino: '🁫', jakaro: '🃏' }

export const ROLE_META: Record<GameRole, { label: string; color: string; icon: string }> = {
  player: { label: 'Player', color: '#22c55e', icon: '🎮' },
  umpire: { label: 'Umpire', color: '#f59e0b', icon: '🧑‍⚖️' },
  viewer: { label: 'Viewer', color: '#38bdf8', icon: '👁' },
}

export const SEAT_COLORS: Record<ServerGame, string[]> = {
  ludo: ['#ef4444', '#22c55e', '#facc15', '#3b82f6'],
  chess: ['#f8fafc', '#1e293b'],
  domino: ['#f59e0b', '#38bdf8', '#f472b6', '#a3e635'],
  jakaro: ['#ef4444', '#3b82f6', '#facc15', '#22c55e'],
}

/** Re-render every `ms` to animate countdowns. */
export function useNow(ms = 250) {
  const [now, setNow] = useState(() => serverNow())
  useEffect(() => {
    const t = setInterval(() => setNow(serverNow()), ms)
    return () => clearInterval(t)
  }, [ms])
  return now
}

export const fmtClock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export const Avatar: React.FC<{ player: GamePlayer | null; size?: number; ring?: string }> = ({
  player,
  size = 44,
  ring = '#facc15',
}) => {
  const src = avatarSrc(player?.avatar)
  const [broken, setBroken] = useState(false)
  const initial = (player?.name || '?').trim().charAt(0).toUpperCase()
  return (
    <div
      className="relative rounded-full overflow-hidden flex items-center justify-center font-black text-white shrink-0"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, ${ring}, #4c1d95)`,
        boxShadow: `0 0 0 2px ${ring}, 0 3px 8px rgba(0,0,0,0.45)`,
        fontSize: size * 0.42,
      }}
    >
      {src && !broken ? (
        <img src={src} alt="" className="w-full h-full object-cover" onError={() => setBroken(true)} />
      ) : (
        player?.bot ? '🤖' : initial
      )}
    </div>
  )
}

interface SeatProps {
  player: GamePlayer | null
  color: string
  active: boolean
  deadline?: number | null
  turnMs?: number
  isMe?: boolean
  emoji?: { text: string; id: number } | null
  align?: 'left' | 'right' | 'center'
  compact?: boolean
  badge?: React.ReactNode
  winner?: boolean
  /** avatar only, at this size in px (no name or badge) */
  bare?: number
  inline?: boolean
}

/** Avatar with a draining countdown ring, name plate, status icons and emoji bubble. */
export const PlayerSeat: React.FC<SeatProps> = ({
  player,
  color,
  active,
  deadline,
  turnMs = 15000,
  isMe,
  emoji,
  align = 'center',
  compact,
  badge,
  winner,
  inline,
  bare,
}) => {
  const now = useNow(200)
  const size = bare ?? (compact ? 40 : 48)
  const r = size / 2 + 4
  const circ = 2 * Math.PI * r
  const remaining = active && deadline ? Math.max(0, deadline - now) : 0
  const frac = active && deadline ? Math.min(1, remaining / turnMs) : 0
  const urgent = active && remaining < 5000
  const flex = align === 'left' ? 'items-start' : align === 'right' ? 'items-end' : 'items-center'

  return (
    <div className={`relative flex select-none ${inline ? 'flex-row items-center gap-1' : `flex-col gap-1 ${flex}`}`} style={{ minWidth: size + 12 }}>
      <div className="relative shrink-0" style={{ width: size + 12, height: size + 12 }}>
        <svg className="absolute inset-0 -rotate-90" width={size + 12} height={size + 12}>
          <circle cx={(size + 12) / 2} cy={(size + 12) / 2} r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="4" />
          {active && (
            <circle
              cx={(size + 12) / 2}
              cy={(size + 12) / 2}
              r={r}
              fill="none"
              stroke={urgent ? '#ef4444' : '#4ade80'}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - frac)}
              style={{ transition: 'stroke-dashoffset 0.2s linear' }}
            />
          )}
        </svg>
        <div className={`absolute inset-[6px] ${active ? 'gc-bob' : ''}`}>
          <Avatar player={player} size={size} ring={color} />
        </div>
        {winner && <Crown className="absolute -top-3 left-1/2 -translate-x-1/2 h-5 w-5 text-yellow-300 fill-yellow-400 drop-shadow" />}
        {player?.left && <span className="gc-flag" aria-label="Surrendered">🏳️</span>}
        {player && !player.left && !player.online && (
          <span className="absolute -bottom-0.5 -right-0.5 rounded-full bg-red-600 border border-white/40 p-0.5">
            <WifiOff className="h-3 w-3 text-white" />
          </span>
        )}
        {emoji && (
          <div
            key={emoji.id}
            className="gc-emoji-bubble absolute left-1/2 -top-9 z-30 whitespace-nowrap rounded-2xl bg-white px-2.5 py-1 text-slate-900 shadow-xl"
            style={{ fontSize: emoji.text.length <= 2 ? 22 : 12, fontWeight: 800 }}
          >
            {emoji.text}
          </div>
        )}
      </div>
      {bare === undefined && <div className={inline ? 'flex min-w-0 flex-col items-start gap-0.5' : 'contents'}>
      <div
        className={`${inline ? 'max-w-[56px]' : 'max-w-[92px]'} truncate rounded-full px-2 py-0.5 text-[10px] font-bold ${
          isMe ? 'bg-black/55 text-yellow-300' : 'bg-black/40 text-white'
        }`}
        style={active && !isMe ? { boxShadow: `0 0 0 1.5px ${color}` } : undefined}
      >
        {player?.name || 'Waiting…'}
      </div>
      {badge}
      </div>}
    </div>
  )
}

/** Floating emoji / quick-phrase picker. */
export const EmojiPicker: React.FC<{ onPick: (e: string) => void }> = ({ onPick }) => {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="gc-round"
        aria-label="Reactions"
      >
        <Smile className="h-5 w-5" />
      </button>
      {open && (
        <div className="gc-pop-in absolute bottom-12 left-0 z-50 w-56 rounded-2xl bg-slate-900/95 border border-white/15 p-2 shadow-2xl">
          <div className="grid grid-cols-6 gap-1">
            {QUICK_EMOJI.map((e) => (
              <button
                key={e}
                type="button"
                className="h-8 rounded-lg text-xl hover:bg-white/10 active:scale-90"
                onClick={() => {
                  onPick(e)
                  setOpen(false)
                }}
              >
                {e}
              </button>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1">
            {QUICK_PHRASES.map((p) => (
              <button
                key={p}
                type="button"
                className="rounded-lg bg-white/10 py-1.5 text-[11px] font-bold text-white hover:bg-white/20 active:scale-95"
                onClick={() => {
                  onPick(p)
                  setOpen(false)
                }}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const Confetti: React.FC = () => {
  const pieces = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        dur: 2.2 + Math.random() * 1.6,
        color: ['#facc15', '#f472b6', '#38bdf8', '#4ade80', '#c084fc', '#fb923c'][i % 6],
        size: 6 + Math.random() * 6,
      })),
    [],
  )
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="gc-confetti absolute top-0 rounded-sm"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.5,
            background: p.color,
            animationDuration: `${p.dur}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  )
}

const MEDALS = ['🥇', '🥈', '🥉']

/** GAME OVER: everyone ranked, with a like and add-friend button. Closes itself when the countdown ends. */
export const ResultModal: React.FC<{
  result: GameResult
  players: (GamePlayer | null)[]
  mySeat: number
  colors: string[]
  onLike?: (p: GamePlayer) => void
  onAddFriend?: (p: GamePlayer) => Promise<boolean>
  onClose: () => void
  /** shown instead of the countdown when the match does not lead to another game */
  onPlayAgain?: () => void
}> = ({ result, players, mySeat, colors, onLike, onAddFriend, onClose, onPlayAgain }) => {
  const now = useNow(500)
  const [liked, setLiked] = useState<Record<number, boolean>>({})
  const [added, setAdded] = useState<Record<number, boolean>>({})
  const order = result.ranking?.length ? result.ranking : players.map((_, s) => s)
  const won = mySeat >= 0 && result.winners.includes(mySeat)
  const secs = result.nextAt ? Math.max(0, Math.ceil((result.nextAt - now) / 1000)) : null
  // partners share the first place
  const place = (s: number, i: number) => (result.winners.includes(s) ? 0 : result.winners.length > 1 && !result.draw ? 1 : i)
  useEffect(() => {
    if (won || (mySeat < 0 && !result.draw)) sfx.win()
    else if (!result.draw) sfx.lose()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div className="gc-over absolute inset-0 z-[80] flex flex-col items-center justify-center overflow-y-auto px-6 py-4">
      {!result.draw && <Confetti />}
      <div className="gc-over-rays" aria-hidden />
      <div className="gc-ribbon gc-pop-in">
        <span>GAME OVER</span>
      </div>
      <p className="relative mb-2 max-w-full truncate text-center text-[11px] font-bold text-white/75">{result.reason}</p>
      <div className="relative w-full max-w-[380px] space-y-1.5">
        {order.map((s, i) => {
          const p = players[s]
          if (!p) return null
          const coins = result.rewards?.[s] || 0
          const pos = place(s, i)
          return (
            <div key={s} className="gc-rank" data-first={!result.draw && result.winners.includes(s)}>
              <span className="w-9 shrink-0 text-center text-2xl font-black">{result.draw ? '🤝' : MEDALS[pos] || pos + 1}</span>
              <Avatar player={p} size={42} ring={colors[s]} />
              <div className="min-w-0 flex-1 leading-tight">
                <div className="truncate text-sm font-black" dir="auto">
                  {p.name}
                </div>
                <div className="mt-0.5 flex items-center gap-1 text-xs font-bold opacity-80">
                  {p.left && '🏳️ '}
                  <Coins className="h-3.5 w-3.5 text-amber-600" /> {coins >= 0 ? `+${coins}` : coins}
                </div>
              </div>
              {s !== mySeat && mySeat >= 0 && onLike && (
                <button
                  type="button"
                  disabled={liked[s]}
                  onClick={() => {
                    setLiked((l) => ({ ...l, [s]: true }))
                    onLike(p)
                  }}
                  className="gc-rank-btn"
                  aria-label={`Like ${p.name}`}
                >
                  <ThumbsUp className={`h-4 w-4 ${liked[s] ? 'fill-yellow-300 text-yellow-300' : ''}`} />
                </button>
              )}
              {s !== mySeat && mySeat >= 0 && onAddFriend && !p.bot && (
                <button
                  type="button"
                  disabled={added[s]}
                  onClick={async () => {
                    if (await onAddFriend(p)) setAdded((a) => ({ ...a, [s]: true }))
                  }}
                  className="gc-rank-btn"
                  aria-label={added[s] ? `Friend request sent to ${p.name}` : `Add ${p.name} as a friend`}
                >
                  {added[s] ? '✓' : <UserPlus className="h-4 w-4" />}
                </button>
              )}
            </div>
          )
        })}
      </div>
      {onPlayAgain && (
        <button type="button" onClick={onPlayAgain} className="gc-btn gc-btn-green relative mt-4 w-full max-w-[260px] py-3 text-base">
          Play again
        </button>
      )}
      <button type="button" onClick={onClose} className="relative mt-3 px-6 py-2 text-sm font-bold text-white underline underline-offset-4">
        Close{secs !== null ? `(${secs})` : ''}
      </button>
    </div>
  )
}

export const ConfirmDialog: React.FC<{
  title: string
  message?: string
  confirmLabel: string
  cancelLabel?: string
  /** highlight the confirm button instead of the cancel button */
  primary?: boolean
  /** a second way out, shown above the confirm button */
  extra?: { label: string; onClick: () => void }
  onConfirm: () => void
  onCancel: () => void
}> = ({ title, message, confirmLabel, cancelLabel = 'Stay', primary, extra, onConfirm, onCancel }) => (
  <div className="absolute inset-0 z-[90] flex items-center justify-center bg-black/65 p-6" onClick={onCancel}>
    <div className="gc-pop-in w-full max-w-[300px] rounded-[24px] bg-white p-5 text-center text-slate-900" onClick={(e) => e.stopPropagation()}>
      <h3 className="text-lg font-black leading-snug">{title}</h3>
      {message && <p className="mt-2 text-sm text-slate-500">{message}</p>}
      <button type="button" onClick={onCancel} className={`mt-5 w-full rounded-full py-3 text-sm font-bold ${primary ? 'bg-slate-100 text-slate-600' : 'gc-teal'}`}>
        {cancelLabel}
      </button>
      {extra && (
        <button type="button" onClick={extra.onClick} className="mt-2.5 w-full rounded-full bg-amber-400 py-3 text-sm font-bold text-amber-950">
          {extra.label}
        </button>
      )}
      <button type="button" onClick={onConfirm} className={`mt-2.5 w-full rounded-full py-3 text-sm font-bold ${primary ? 'gc-teal' : 'bg-slate-100 text-slate-600'}`}>
        {confirmLabel}
      </button>
    </div>
  </div>
)

/** Brief centered toast for game events. */
export const Toast: React.FC<{ text: string | null }> = ({ text }) =>
  text ? (
    <div key={text} className="gc-pop-in pointer-events-none absolute left-1/2 top-[34%] z-[60] max-w-[90%] -translate-x-1/2 truncate rounded-full bg-black/75 px-4 py-2 text-sm font-black text-yellow-300 shadow-xl border border-yellow-300/30">
      {text}
    </div>
  ) : null
