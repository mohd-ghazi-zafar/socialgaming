import React, { useEffect, useMemo, useState } from 'react'
import { sfx } from './sfx'
import { Bot, WifiOff, Crown, Coins, X, Smile } from 'lucide-react'
import { avatarSrc, QUICK_EMOJI, QUICK_PHRASES, serverNow } from './gameSocket'
import type { GameContext, GameMode, GamePlayer, GameResult, GameRole, GameUpdate, ServerGame } from './gameSocket'

export interface GameMeta {
  id: ServerGame
  title: string
  arabic: string
  tagline: string
  cover: string
  seatOptions: number[]
  defaultSeats: number
  accent: string
  bgClass: string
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
    bgClass: 'gc-bg-ludo',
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
    bgClass: 'gc-bg-chess',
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
    tagline: 'Double-six draw game — first to 61 points',
    cover: '/games/domino.jpeg',
    seatOptions: [2, 3, 4],
    defaultSeats: 2,
    accent: '#f59e0b',
    bgClass: 'gc-bg-domino',
    rules: [
      'Everyone gets 7 tiles. Match a tile to either open end of the line.',
      'Cannot play? Draw from the boneyard. If it is empty, pass.',
      'Empty your hand to win the round and score the pips left in all other hands.',
      'A blocked round goes to the lowest hand. First to 61 points wins.',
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
    bgClass: 'gc-bg-jakaro',
    rules: [
      'Teams of 2 — your partner sits opposite you.',
      'A or K brings a marble out. A = 1 or 11, Q = 12, K = 13.',
      '4 moves backwards. 5 moves ANY marble 5. 7 can be split between two marbles. J swaps two marbles.',
      'Landing on a marble sends it home. A marble on its start cell is protected.',
      'No playable card? Burn one. When your marbles are home you move your partner’s. First team with all 8 home wins.',
    ],
  },
}

// ------------------------------------------------------------------ modes

export interface ModeMeta {
  id: GameMode
  label: string
  short: string
  desc: string
  /** fixed seat count for this mode (undefined = game's seat options) */
  seats?: number[]
  teams?: boolean
}

/** Which modes are offered in the Game Center ('game') and inside voice rooms ('room'). Mirrors server MODE_RULES. */
export const MODE_RULES: Record<GameContext, Record<ServerGame, GameMode[]>> = {
  game: { ludo: ['normal'], chess: ['normal'], domino: ['normal', 'fasuly'], jakaro: ['normal', 'crazy'] },
  room: { ludo: ['normal'], chess: ['normal'], domino: ['fasuly', 'fifty'], jakaro: ['normal', 'crazy'] },
}

export const MODE_META: Record<ServerGame, Partial<Record<GameMode, ModeMeta>>> = {
  ludo: { normal: { id: 'normal', label: 'Classic', short: 'Classic', desc: 'Race all 4 tokens home' } },
  chess: { normal: { id: 'normal', label: 'Classic', short: '10 min', desc: '1v1 with a 10-minute clock' } },
  domino: {
    normal: { id: 'normal', label: 'Normal', short: 'Normal', desc: 'Standard rules · first to 61' },
    fasuly: { id: 'fasuly', label: 'Fasuly', short: '2 vs 2', desc: 'Partners sit opposite · team to 61', seats: [4], teams: true },
    fifty: { id: 'fifty', label: '50', short: 'To 50', desc: 'Room match · first to 50 points' },
  },
  jakaro: {
    normal: { id: 'normal', label: 'Normal', short: 'Normal', desc: 'Classic 2 vs 2 · 25 s turns', teams: true },
    crazy: { id: 'crazy', label: 'Crazy', short: 'Jokers', desc: '2 Jokers play as any card · 15 s turns', teams: true },
  },
}

export const modeLabel = (game: ServerGame, mode?: GameMode | null) => MODE_META[game]?.[mode || 'normal']?.label || 'Classic'

export const GAME_ICON: Record<ServerGame, string> = { ludo: '🎲', chess: '♞', domino: '🁫', jakaro: '🃏' }

export const ROLE_META: Record<GameRole, { label: string; color: string; icon: string }> = {
  player: { label: 'Player', color: '#22c55e', icon: '🎮' },
  umpire: { label: 'Umpire', color: '#f59e0b', icon: '🧑‍⚖️' },
  viewer: { label: 'Viewer', color: '#38bdf8', icon: '👁' },
}

// ------------------------------------------------------------------ scoreboard

export interface ScoreEntry {
  seat: number
  value: number
  text: string
}

const CHESS_VALUE: Record<string, number> = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 }

/** Live standings for the RESULT / SCOREBOARD strip (P1..P4). */
export function scoreboard(u: GameUpdate): { entries: ScoreEntry[]; teams?: [number[], number[]]; teamText?: [string, string]; title: string } {
  const v = u.view || {}
  const n = u.seatsCount
  const seats = Array.from({ length: n }, (_, s) => s)
  switch (u.game) {
    case 'ludo': {
      const entries = seats.map((s) => {
        const home = ((v.tokens?.[s] as number[]) || []).filter((p) => p >= 56).length
        return { seat: s, value: home, text: `${home}/4` }
      })
      return { entries, title: 'Tokens home' }
    }
    case 'chess': {
      const mat = (c: 'w' | 'b') => ((v.captured?.[c] as string[]) || []).reduce((a, p) => a + (CHESS_VALUE[p[1]] || 0), 0)
      const entries = seats.map((s) => {
        const m = mat(s === 0 ? 'w' : 'b')
        return { seat: s, value: m, text: `+${m}` }
      })
      return { entries, title: 'Material' }
    }
    case 'domino': {
      const entries = seats.map((s) => ({ seat: s, value: v.scores?.[s] ?? 0, text: `${v.scores?.[s] ?? 0}` }))
      if (v.teams) {
        const ts = (v.teamScores as number[]) || [0, 0]
        return { entries, teams: [[0, 2], [1, 3]], teamText: [`${ts[0]}`, `${ts[1]}`], title: `Target ${v.target ?? ''}` }
      }
      return { entries, title: `Target ${v.target ?? ''}` }
    }
    case 'jakaro': {
      const homeOf = (s: number) => ((v.marbles?.[s] as number[]) || []).filter((p) => p >= 76).length
      const entries = seats.map((s) => ({ seat: s, value: homeOf(s), text: `${homeOf(s)}/4` }))
      return {
        entries,
        teams: [[0, 2], [1, 3]],
        teamText: [`${homeOf(0) + homeOf(2)}/8`, `${homeOf(1) + homeOf(3)}/8`],
        title: 'Marbles home',
      }
    }
  }
  return { entries: [], title: '' }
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
        initial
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
}) => {
  const now = useNow(200)
  const size = compact ? 40 : 48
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
        {player?.bot && (
          <span className="absolute -bottom-0.5 -right-0.5 rounded-full bg-slate-800 border border-white/30 p-0.5">
            <Bot className="h-3 w-3 text-cyan-300" />
          </span>
        )}
        {player && !player.bot && !player.online && (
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
      <div className={inline ? 'flex min-w-0 flex-col items-start gap-0.5' : 'contents'}>
      <div
        className={`${inline ? 'max-w-[70px]' : 'max-w-[92px]'} truncate rounded-full px-2 py-0.5 text-[10px] font-bold ${
          isMe ? 'bg-yellow-400 text-yellow-950' : 'bg-black/40 text-white'
        }`}
        style={active && !isMe ? { boxShadow: `0 0 0 1.5px ${color}` } : undefined}
      >
        {isMe ? 'You' : player?.name || 'Waiting…'}
      </div>
      {badge}
      </div>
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
        className="flex h-10 w-10 items-center justify-center rounded-full gc-glass text-yellow-300 active:scale-90 transition"
        title="Reactions"
      >
        <Smile className="h-5 w-5" />
      </button>
      {open && (
        <div className="gc-pop-in absolute bottom-12 right-0 z-50 w-56 rounded-2xl bg-slate-900/95 border border-white/15 p-2 shadow-2xl">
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

export const ResultModal: React.FC<{
  result: GameResult
  players: (GamePlayer | null)[]
  mySeat: number
  colors: string[]
  teams?: boolean
  onPlayAgain?: () => void
  onExit: () => void
  exitLabel?: string
}> = ({ result, players, mySeat, colors, teams, onPlayAgain, onExit, exitLabel = 'Lobby' }) => {
  const watching = mySeat < 0
  const won = !watching && result.winners.includes(mySeat)
  const reward = watching ? 0 : result.rewards?.[mySeat] || 0
  const winnerNames = result.winners.map((s) => players[s]?.name).filter(Boolean).join(' & ')
  const title = result.draw ? (result.winners.length ? 'Draw' : 'Match Over') : watching ? `${winnerNames || 'Winner'} wins!` : won ? 'You Win!' : 'You Lose'
  useEffect(() => {
    if (won || (watching && !result.draw)) sfx.win()
    else if (!watching && !result.draw) sfx.lose()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div className="absolute inset-0 z-[80] flex items-center justify-center bg-black/70 p-5">
      {(won || (watching && !result.draw)) && <Confetti />}
      <div className="gc-pop-in relative w-full max-w-[340px] rounded-[28px] p-[3px]" style={{ background: 'linear-gradient(180deg,#ffe58a,#c58b1c)' }}>
        <div className="rounded-[26px] bg-gradient-to-b from-[#3b1a7a] to-[#1a0b3d] px-5 pb-5 pt-10 text-center">
          <div className="absolute -top-9 left-1/2 -translate-x-1/2 flex h-[72px] w-[72px] items-center justify-center rounded-full gc-gold-btn text-4xl">
            {result.draw ? '🤝' : won || watching ? '🏆' : '💔'}
          </div>
          <h2 className="gc-gold-text text-3xl font-black tracking-tight">{title}</h2>
          <p className="mt-1 text-xs font-semibold text-purple-200/80">{result.reason}</p>

          <div className="mt-4 space-y-2">
            {players.map((p, s) =>
              p ? (
                <div
                  key={s}
                  className={`flex items-center gap-3 rounded-2xl px-3 py-2 ${
                    result.winners.includes(s) ? 'bg-yellow-400/20 border border-yellow-300/50' : 'bg-white/5 border border-white/10'
                  }`}
                >
                  <Avatar player={p} size={34} ring={colors[s] || '#facc15'} />
                  <span className="flex-1 truncate text-left text-sm font-bold text-white">
                    {s === mySeat ? 'You' : p.name}
                    {teams && <span className="ml-1 text-[10px] text-purple-200/70">Team {s % 2 === 0 ? 'A' : 'B'}</span>}
                  </span>
                  {result.winners.includes(s) && <Crown className="h-4 w-4 text-yellow-300 fill-yellow-400" />}
                  <span className="flex items-center gap-1 text-xs font-black text-yellow-300">
                    <Coins className="h-3.5 w-3.5" />+{result.rewards?.[s] || 0}
                  </span>
                </div>
              ) : null,
            )}
          </div>

          {reward > 0 && (
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-black/30 px-4 py-1.5 text-sm font-black text-yellow-300">
              <Coins className="h-4 w-4" /> +{reward} coins
            </div>
          )}

          <div className={`mt-5 grid gap-3 ${onPlayAgain ? 'grid-cols-2' : 'grid-cols-1'}`}>
            <button type="button" onClick={onExit} className="rounded-2xl gc-purple-btn py-3 text-sm font-black text-white transition">
              {exitLabel}
            </button>
            {onPlayAgain && (
              <button type="button" onClick={onPlayAgain} className="rounded-2xl gc-gold-btn py-3 text-sm font-black transition">
                Play Again
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export const ConfirmDialog: React.FC<{
  title: string
  message: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}> = ({ title, message, confirmLabel, onConfirm, onCancel }) => (
  <div className="absolute inset-0 z-[90] flex items-center justify-center bg-black/65 p-6" onClick={onCancel}>
    <div className="gc-pop-in w-full max-w-[300px] rounded-3xl bg-gradient-to-b from-[#3b1a7a] to-[#1a0b3d] border border-white/15 p-5 text-center" onClick={(e) => e.stopPropagation()}>
      <button type="button" onClick={onCancel} className="absolute right-3 top-3 text-white/50">
        <X className="h-4 w-4" />
      </button>
      <h3 className="text-lg font-black text-white">{title}</h3>
      <p className="mt-2 text-sm text-purple-100/80">{message}</p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" onClick={onCancel} className="rounded-2xl bg-white/10 py-2.5 text-sm font-bold text-white">
          Stay
        </button>
        <button type="button" onClick={onConfirm} className="rounded-2xl bg-gradient-to-b from-rose-500 to-rose-700 py-2.5 text-sm font-black text-white shadow-lg">
          {confirmLabel}
        </button>
      </div>
    </div>
  </div>
)

/** Brief centered toast for game events. */
export const Toast: React.FC<{ text: string | null }> = ({ text }) =>
  text ? (
    <div key={text} className="gc-pop-in pointer-events-none absolute left-1/2 top-[18%] z-[60] -translate-x-1/2 whitespace-nowrap rounded-full bg-black/75 px-4 py-2 text-sm font-black text-yellow-300 shadow-xl border border-yellow-300/30">
      {text}
    </div>
  ) : null
