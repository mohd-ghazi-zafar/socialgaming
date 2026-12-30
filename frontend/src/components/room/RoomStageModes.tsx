import React, { useEffect, useState } from 'react'
import {
  Gavel,
  Sparkles,
  Heart,
  Music,
  Play,
  Pause,
  SkipForward,
  Volume2,
  X,
  Gamepad2,
  Maximize2,
  Cat,
  Globe,
  Users,
  Mic,
} from 'lucide-react'
import './roomEffects.css'

export type StageMode = 'seats' | 'auction' | 'ceremony' | 'kiss'
export type GameShellKind = 'pure' | 'lite' | 'landscape' | 'maka' | 'greedy_cat' | 'web_game'

/** Stage mode switcher pill bar (Seats / Auction / Ceremony / Kiss) */
export const StageModeSwitcher: React.FC<{
  mode: StageMode
  onChange: (next: StageMode) => void
  isDark: boolean
  themed: boolean
}> = ({ mode, onChange, isDark, themed }) => {
  const items: { id: StageMode; label: string; icon: React.ReactNode }[] = [
    { id: 'seats', label: 'Seats', icon: <Mic className="w-3 h-3" /> },
    { id: 'auction', label: 'Auction', icon: <Gavel className="w-3 h-3" /> },
    { id: 'ceremony', label: 'Ceremony', icon: <Sparkles className="w-3 h-3" /> },
    { id: 'kiss', label: 'Kiss', icon: <Heart className="w-3 h-3" /> },
  ]
  const base = themed
    ? 'bg-black/30 text-white border border-white/15'
    : isDark
    ? 'bg-white/10 text-white border border-white/10'
    : 'bg-white/90 text-slate-700 border border-black/5'

  return (
    <div className="px-3 pb-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onChange(item.id)}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold shrink-0 cursor-pointer transition-all ${
            mode === item.id
              ? 'bg-[var(--accent)] text-white shadow-sm'
              : `${base} opacity-80 hover:opacity-100`
          }`}
        >
          {item.icon}
          <span>{item.label}</span>
        </button>
      ))}
    </div>
  )
}

/** Alternate Room Stage Panel (Auction / Ceremony / Kiss) */
export const AlternateStagePanel: React.FC<{
  mode: Exclude<StageMode, 'seats'>
  hostName: string
  onToast: (msg: string) => void
}> = ({ mode, hostName, onToast }) => {
  const [bid, setBid] = useState(120)
  const [topBidder, setTopBidder] = useState(hostName)
  const [countdown, setCountdown] = useState(45)
  const [ceremonyHearts, setCeremonyHearts] = useState(18)
  const [kissSpin, setKissSpin] = useState<string>('Tap Spin to match!')

  useEffect(() => {
    if (mode !== 'auction') return
    const t = window.setInterval(() => setCountdown((s) => (s > 0 ? s - 1 : 45)), 1000)
    return () => window.clearInterval(t)
  }, [mode])

  if (mode === 'auction') {
    return (
      <div className="mx-3 mb-2 rounded-3xl bg-gradient-to-br from-amber-600/90 via-orange-600/85 to-rose-700/90 text-white p-4 shadow-xl border border-amber-300/30">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wide">
            <Gavel className="w-4 h-4" /> Live Auction Stage
          </span>
          <span className="px-2 py-0.5 rounded-full bg-black/35 text-[10.5px] font-black tabular-nums">
            00:{String(countdown).padStart(2, '0')}
          </span>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div>
            <p className="text-[11px] opacity-85">Current Highest Bid</p>
            <p className="text-2xl font-black">{bid} 🪙</p>
            <p className="text-[10.5px] opacity-80">Leader: {topBidder}</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => {
                setBid((b) => b + 50)
                setTopBidder('You')
                onToast('Bid placed (+50 coins)')
              }}
              className="px-3.5 py-2 rounded-xl bg-amber-300 text-amber-950 font-black text-xs cursor-pointer active:scale-95 transition-transform"
            >
              Bid +50
            </button>
            <button
              type="button"
              onClick={() => {
                setBid((b) => b + 200)
                setTopBidder('You')
                onToast('Power Bid placed (+200 coins)!')
              }}
              className="px-3.5 py-1.5 rounded-xl bg-black/30 text-white font-bold text-[10.5px] cursor-pointer"
            >
              +200
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (mode === 'ceremony') {
    return (
      <div className="mx-3 mb-2 rounded-3xl bg-gradient-to-br from-fuchsia-600/90 via-purple-600/90 to-indigo-700/90 text-white p-4 shadow-xl border border-fuchsia-300/30 text-center">
        <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wide">
          <Sparkles className="w-4 h-4 text-amber-200" /> Ceremony Stage
        </span>
        <p className="text-[11px] opacity-85 mt-1">Celebrate hosts, weddings & VIP milestones</p>
        <div className="my-3 flex items-center justify-center gap-4">
          <span className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center font-black text-lg ring-2 ring-amber-300">
            👑
          </span>
          <span className="text-xl animate-pulse">✨</span>
          <span className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center font-black text-lg ring-2 ring-pink-300">
            💎
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setCeremonyHearts((c) => c + 1)
            onToast('Sent ceremony applause!')
          }}
          className="px-4 py-1.5 rounded-full bg-white text-purple-700 font-black text-xs cursor-pointer active:scale-95 transition-transform"
        >
          Send Blessings ({ceremonyHearts})
        </button>
      </div>
    )
  }

  return (
    <div className="mx-3 mb-2 rounded-3xl bg-gradient-to-br from-pink-500/90 via-rose-500/90 to-red-600/90 text-white p-4 shadow-xl border border-pink-200/30 text-center">
      <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wide">
        <Heart className="w-4 h-4 fill-white" /> Kiss & Match Stage
      </span>
      <p className="mt-2 text-xs font-bold">{kissSpin}</p>
      <button
        type="button"
        onClick={() => {
          const outcomes = ['Seat 1 ↔ Seat 2 matched! 💋', 'Gift Challenge! 🌹', 'Song Duet! 🎤', 'Bonus Round! ✨']
          const pick = outcomes[Math.floor(Math.random() * outcomes.length)]
          setKissSpin(pick)
          onToast(pick)
        }}
        className="mt-3 px-4 py-2 rounded-full bg-white text-rose-600 font-black text-xs cursor-pointer active:scale-95 transition-transform"
      >
        Spin Match Wheel
      </button>
    </div>
  )
}

/** Compact In-Room BGM / Music Player Bar */
const TRACKS = [
  { id: 'chill', title: 'Midnight Chill Beats', artist: 'Room BGM' },
  { id: 'ludo', title: 'Ludo Arena Theme', artist: 'Game Mix' },
  { id: 'party', title: 'Social Party Pulse', artist: 'Club Loop' },
]

export const RoomMusicPlayerModal: React.FC<{
  open: boolean
  isDark: boolean
  onClose: () => void
  onToast: (msg: string) => void
}> = ({ open, isDark, onClose, onToast }) => {
  const [trackIdx, setTrackIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [volume, setVolume] = useState(70)

  if (!open) return null
  const track = TRACKS[trackIdx]

  return (
    <div
      className="fixed inset-0 z-[130] bg-black/50 backdrop-blur-[2px] flex items-end justify-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-[471px] rounded-t-3xl p-5 pb-7 ${
          isDark ? 'bg-[#07241C] text-white' : 'bg-white text-slate-900'
        }`}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-black flex items-center gap-1.5">
            <Music className="w-4 h-4 text-emerald-500" /> Room BGM & Music Player
          </h3>
          <button type="button" onClick={onClose} className="p-1 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className={`p-4 rounded-2xl mb-4 flex items-center justify-between ${isDark ? 'bg-white/5' : 'bg-slate-50'}`}>
          <div>
            <p className="text-sm font-black">{track.title}</p>
            <p className="text-xs opacity-65">{track.artist}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !playing
                setPlaying(next)
                onToast(next ? `Playing: ${track.title}` : 'Music paused')
              }}
              className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center cursor-pointer active:scale-95"
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={() => setTrackIdx((i) => (i + 1) % TRACKS.length)}
              className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${
                isDark ? 'bg-white/10' : 'bg-slate-200'
              }`}
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-4">
          <Volume2 className="w-4 h-4 opacity-70" />
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="flex-1 accent-emerald-500"
          />
          <span className="text-xs font-bold w-8 text-right">{volume}%</span>
        </div>

        <div className="space-y-1.5">
          {TRACKS.map((t, idx) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTrackIdx(idx)
                setPlaying(true)
              }}
              className={`w-full px-3.5 py-2.5 rounded-xl flex items-center justify-between text-xs font-bold cursor-pointer ${
                idx === trackIdx
                  ? 'bg-emerald-500/15 text-emerald-500'
                  : isDark
                  ? 'bg-white/5 hover:bg-white/10'
                  : 'bg-slate-50 hover:bg-slate-100'
              }`}
            >
              <span>{t.title}</span>
              <span className="opacity-60">{t.artist}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Pre-Join Room Preview Modal (modeled on activity_voiceroom_pre.xml) */
export const PreJoinPreviewModal: React.FC<{
  open: boolean
  roomTitle: string
  hostName: string
  listenersCount: number
  isDark: boolean
  onConfirmJoin: () => void
  onCancel: () => void
}> = ({ open, roomTitle, hostName, listenersCount, isDark, onConfirmJoin, onCancel }) => {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[135] bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div
        className={`w-full max-w-[340px] rounded-3xl p-5 text-center shadow-2xl ${
          isDark ? 'bg-[#07241C] text-white' : 'bg-white text-slate-900'
        }`}
      >
        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white text-2xl font-black flex items-center justify-center shadow-lg">
          {roomTitle[0]?.toUpperCase() || 'R'}
        </div>
        <h3 className="mt-3 text-base font-black">{roomTitle}</h3>
        <p className="text-xs opacity-70 mt-0.5">Host: {hostName}</p>
        <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-500 text-xs font-bold">
          <Users className="w-3.5 h-3.5" /> {listenersCount} inside now
        </div>
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
              isDark ? 'bg-white/10' : 'bg-slate-100'
            }`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirmJoin}
            className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-white text-xs font-black cursor-pointer active:scale-95 transition-transform"
          >
            Enter Room
          </button>
        </div>
      </div>
    </div>
  )
}

/** Alternate Game Room Shells + Greedy Cat + Web Game Container */
export const GameShellsModal: React.FC<{
  open: boolean
  isDark: boolean
  onClose: () => void
  onToast: (msg: string) => void
}> = ({ open, isDark, onClose, onToast }) => {
  const [selected, setSelected] = useState<GameShellKind>('greedy_cat')
  const [catRound, setCatRound] = useState('Pick a food slot & tap Spin!')

  if (!open) return null

  const shells: { id: GameShellKind; label: string; icon: React.ReactNode }[] = [
    { id: 'greedy_cat', label: 'Greedy Cat', icon: <Cat className="w-3.5 h-3.5" /> },
    { id: 'pure', label: 'Pure', icon: <Gamepad2 className="w-3.5 h-3.5" /> },
    { id: 'lite', label: 'Lite', icon: <Gamepad2 className="w-3.5 h-3.5" /> },
    { id: 'landscape', label: 'Landscape', icon: <Maximize2 className="w-3.5 h-3.5" /> },
    { id: 'maka', label: 'Maka', icon: <Gamepad2 className="w-3.5 h-3.5" /> },
    { id: 'web_game', label: 'Web Game', icon: <Globe className="w-3.5 h-3.5" /> },
  ]

  return (
    <div
      className="fixed inset-0 z-[130] bg-black/55 backdrop-blur-[2px] flex items-end justify-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-[471px] rounded-t-3xl p-4 pb-6 ${
          isDark ? 'bg-[#07241C] text-white' : 'bg-white text-slate-900'
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-black flex items-center gap-1.5">
            <Gamepad2 className="w-4 h-4 text-indigo-400" /> Game Room Shells
          </h3>
          <button type="button" onClick={onClose} className="p-1 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar mb-4">
          {shells.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelected(s.id)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10.5px] font-bold shrink-0 cursor-pointer ${
                selected === s.id
                  ? 'bg-indigo-600 text-white'
                  : isDark
                  ? 'bg-white/10 text-white/80'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {s.icon}
              <span>{s.label}</span>
            </button>
          ))}
        </div>

        {selected === 'greedy_cat' ? (
          <div className="rounded-2xl bg-gradient-to-br from-amber-500/20 to-rose-500/20 border border-amber-400/30 p-4 text-center">
            <p className="text-2xl mb-1">🐱 🍕 🍔 🍣 🍩</p>
            <p className="text-xs font-bold mb-3">{catRound}</p>
            <button
              type="button"
              onClick={() => {
                const foods = ['🍕 Pizza x5', '🍔 Burger x10', '🍣 Sushi x15', '🍩 Donut x5']
                const pick = foods[Math.floor(Math.random() * foods.length)]
                setCatRound(`Winner: ${pick}!`)
                onToast(`Greedy Cat picked ${pick}`)
              }}
              className="px-5 py-2 rounded-full bg-amber-400 text-amber-950 font-black text-xs cursor-pointer active:scale-95"
            >
              Spin Round
            </button>
          </div>
        ) : (
          <div className={`rounded-2xl p-5 text-center border ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-black/5'}`}>
            <p className="text-sm font-black capitalize">{selected.replace('_', ' ')} Shell Mode</p>
            <p className="text-xs opacity-70 mt-1">
              Container ready to mount your embedded {selected.replace('_', ' ')} game module inside the active room.
            </p>
            <button
              type="button"
              onClick={() => {
                onToast(`Switched shell preview to ${selected.replace('_', ' ')}`)
                onClose()
              }}
              className="mt-3 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-black cursor-pointer"
            >
              Launch Shell
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
