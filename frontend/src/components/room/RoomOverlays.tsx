import React, { useEffect, useState } from 'react'
import {
  Crown,
  Sparkles,
  Swords,
  Trophy,
  X,
  ChevronDown,
  ChevronUp,
  Gamepad2,
  Gift,
  Coins,
  VolumeX,
  ArrowLeft,
  Flame,
  Filter,
  Users,
} from 'lucide-react'
import { GiftLottie } from './GiftLottie'
import './roomEffects.css'

export interface RoomPkState {
  active: boolean
  leftScore: number
  rightScore: number
  leftLabel: string
  rightLabel: string
  secondsLeft: number
  buffLevel: number
  result: 'none' | 'left' | 'right' | 'draw'
}

export interface RoomRankSponsor {
  name: string
  coins: number
  tier: 'boss' | 'star' | 'vip'
  avatarInitial: string
}

export type ChatFilterMode = 'all' | 'chat' | 'gift'

/** Animated soundwave ring rendered around speaking seat avatars */
export const SpeakingWaveRing: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null
  return (
    <>
      <span className="cn-wave-ring" />
      <span className="cn-wave-ring cn-wave-ring--delay" />
    </>
  )
}

/** Tiny 3-bar equalizer indicator for active mic / music seats */
export const MicEqualizer: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null
  return (
    <span className="inline-flex items-end gap-[2px] h-3 ml-1" aria-hidden="true">
      <span className="cn-eq-bar" />
      <span className="cn-eq-bar" />
      <span className="cn-eq-bar" />
    </span>
  )
}

/** Top world-float marquee banner (big gifts, PK wins, announcements) */
export const WorldFloatMarquee: React.FC<{
  message: string | null
  onDismiss: () => void
}> = ({ message, onDismiss }) => {
  if (!message) return null
  return (
    <div className="fixed top-2 left-1/2 -translate-x-1/2 z-[125] w-[92%] max-w-[440px] pointer-events-auto">
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 text-white shadow-xl border border-white/25 overflow-hidden">
        <Flame className="w-3.5 h-3.5 shrink-0 fill-amber-200 text-amber-100" />
        <div className="flex-1 overflow-hidden text-[11px] font-bold">
          <span className="cn-marquee-text">{message}</span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="text-white/80 hover:text-white cursor-pointer shrink-0"
          aria-label="Dismiss banner"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}

/** Sliding enter-room banner for VIPs / members joining */
export const EnterRoomBanner: React.FC<{
  entry: { name: string; badge?: string } | null
}> = ({ entry }) => {
  if (!entry) return null
  return (
    <div className="pointer-events-none fixed top-28 left-3 right-3 z-[105] max-w-[447px] mx-auto">
      <div className="cn-enter-banner inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-emerald-600/95 via-teal-500/95 to-cyan-500/95 text-white shadow-lg border border-white/30">
        <Sparkles className="w-3.5 h-3.5 text-amber-200" />
        {entry.badge && (
          <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-amber-950 text-[9px] font-black uppercase">
            {entry.badge}
          </span>
        )}
        <span className="text-[11px] font-extrabold">{entry.name}</span>
        <span className="text-[10.5px] opacity-90">entered the room</span>
      </div>
    </div>
  )
}

/** Compact header rank strip (Boss / Star medals) — PK button commented out */
export const RoomRankStrip: React.FC<{
  roomLevel: number
  sponsors: RoomRankSponsor[]
  onOpenSponsors: () => void
  onStartPk?: () => void
  pkActive?: boolean
  isDark: boolean
  themed: boolean
}> = ({ roomLevel, sponsors, onOpenSponsors, isDark, themed }) => {
  const boss = sponsors[0]
  return (
    <div className="px-3 py-1.5 flex items-center justify-between gap-2 shrink-0">
      <button
        type="button"
        onClick={onOpenSponsors}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-bold cursor-pointer transition-transform active:scale-95 ${
          themed
            ? 'bg-black/30 text-white border border-white/15 backdrop-blur-xs'
            : isDark
            ? 'bg-white/10 text-amber-200 border border-amber-400/25'
            : 'bg-amber-50 text-amber-900 border border-amber-200'
        }`}
        title="View In-Room Ranking & Sponsors"
      >
        <span className="cn-medal-glow inline-flex items-center justify-center w-4 h-4 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-500 text-amber-950">
          <Crown className="w-2.5 h-2.5" />
        </span>
        <span>Lv.{roomLevel}</span>
        {boss && (
          <span className="opacity-85 truncate max-w-[140px]">
            • {boss.name} ({boss.coins})
          </span>
        )}
      </button>

      {/* PK Battle button commented out as requested
      <button
        type="button"
        onClick={onStartPk}
        ...
      >
        <Swords className="w-3 h-3" />
        <span>{pkActive ? 'PK Live' : 'Start PK'}</span>
      </button>
      */}
    </div>
  )
}

/** Interactive In-Room PK / SuperPK progress bar + result overlay */
export const RoomPkOverlay: React.FC<{
  pk: RoomPkState
  onScoreLeft: () => void
  onScoreRight: () => void
  onClose: () => void
}> = ({ pk, onScoreLeft, onScoreRight, onClose }) => {
  if (!pk.active && pk.result === 'none') return null
  const total = Math.max(1, pk.leftScore + pk.rightScore)
  const leftPct = Math.round((pk.leftScore / total) * 100)
  const rightPct = 100 - leftPct
  const mm = String(Math.floor(pk.secondsLeft / 60)).padStart(2, '0')
  const ss = String(pk.secondsLeft % 60).padStart(2, '0')

  return (
    <div className="mx-3 mb-2 rounded-2xl bg-black/55 backdrop-blur-md border border-white/15 p-2.5 text-white shadow-lg shrink-0">
      <div className="flex items-center justify-between text-[10px] font-black mb-1.5">
        <span className="text-sky-300">
          {pk.leftLabel}: {pk.leftScore}
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
          <span className="cn-pk-vs w-2 h-2 rounded-full bg-rose-500 inline-block" />
          {pk.result === 'none' ? `PK ${mm}:${ss}` : pk.result === 'draw' ? 'DRAW!' : pk.result === 'left' ? `${pk.leftLabel} WINS!` : `${pk.rightLabel} WINS!`}
          {pk.buffLevel > 0 && <span className="ml-1 text-[9px] text-amber-200">x{pk.buffLevel}</span>}
        </span>
        <span className="text-rose-300">
          {pk.rightLabel}: {pk.rightScore}
        </span>
      </div>

      {/* Split bar */}
      <div className="relative h-3 rounded-full overflow-hidden bg-slate-800 flex">
        <div
          className="h-full bg-gradient-to-r from-sky-500 to-cyan-400 transition-all duration-300"
          style={{ width: `${Math.max(8, Math.min(92, leftPct))}%` }}
        />
        <div
          className="h-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all duration-300"
          style={{ width: `${Math.max(8, Math.min(92, rightPct))}%` }}
        />
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 px-1.5 py-0 rounded-full bg-amber-400 text-amber-950 text-[8.5px] font-black shadow">
          VS
        </span>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        {pk.result === 'none' ? (
          <>
            <button
              type="button"
              onClick={onScoreLeft}
              className="px-2 py-0.5 rounded-full bg-sky-500/25 hover:bg-sky-500/40 text-sky-200 text-[10px] font-bold cursor-pointer"
            >
              +10 Blue
            </button>
            <button
              type="button"
              onClick={onScoreRight}
              className="px-2 py-0.5 rounded-full bg-rose-500/25 hover:bg-rose-500/40 text-rose-200 text-[10px] font-bold cursor-pointer"
            >
              +10 Red
            </button>
          </>
        ) : (
          <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-amber-300">
            <Trophy className="w-3.5 h-3.5" /> Match complete
          </span>
        )}
        <button
          type="button"
          onClick={onClose}
          className="ml-auto text-[10px] font-bold text-white/70 hover:text-white cursor-pointer"
        >
          End
        </button>
      </div>
    </div>
  )
}

/** Gift combo badge + full-size animated Lottie gift pop */
export const GiftComboOverlay: React.FC<{
  floatingGift: { id?: string; icon: string; name: string; count: number; tier?: string } | null
}> = ({ floatingGift }) => {
  if (!floatingGift) return null
  return (
    <div className="fixed inset-0 pointer-events-none z-[115] flex flex-col items-center justify-center">
      <div className="cn-gift-float flex flex-col items-center">
        <GiftLottie
          giftId={floatingGift.id}
          fallbackIcon={floatingGift.icon}
          size={112}
          className="drop-shadow-2xl"
        />
        <div className="mt-2 flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-amber-950 font-black text-xs shadow-xl">
          <span>{floatingGift.name}</span>
          {floatingGift.count > 1 && (
            <span
              key={floatingGift.count}
              className="cn-combo-pop px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-black"
            >
              x{floatingGift.count}
            </span>
          )}
        </div>
        {floatingGift.tier && (
          <span className="mt-1 px-2 py-0.5 rounded-full bg-black/60 text-amber-200 text-[9.5px] font-bold uppercase tracking-wide">
            {floatingGift.tier}
          </span>
        )}
      </div>
    </div>
  )
}

/** Onlookers avatar stack + compact chat selector pill (exact layout of onLookersAndMsgSelectorContainer + voice_room_onlookers_layout.xml) */
export const OnlookersAndChatBar: React.FC<{
  filter: ChatFilterMode
  onFilterChange: (next: ChatFilterMode) => void
  expanded: boolean
  onToggleExpand: () => void
  viewerCount: number
  viewerInitials: string[]
  isDark: boolean
  themed: boolean
  onOpenMembers: () => void
}> = ({
  filter,
  onFilterChange,
  expanded,
  onToggleExpand,
  viewerCount,
  viewerInitials,
  isDark,
  themed,
  onOpenMembers,
}) => {
  const [menuOpen, setMenuOpen] = useState(false)
  const pillBase = themed
    ? 'bg-black/30 text-white border border-white/15 backdrop-blur-xs'
    : isDark
    ? 'bg-black/35 text-white border border-white/15'
    : 'bg-black/25 text-white border border-white/25 backdrop-blur-xs'

  const uniqueInitials = viewerInitials.slice(0, 3)

  return (
    <div className="relative mx-3 mt-1.5 mb-1.5 h-8 flex items-center justify-between gap-2 shrink-0 z-20">
      {/* Left: msgSelectorContainer (32dp pill: expand icon | filter icon + arrow) */}
      <div className="relative">
        <div className={`h-8 inline-flex items-center rounded-full px-2 ${pillBase}`}>
          <button
            type="button"
            onClick={onToggleExpand}
            className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-white/15 cursor-pointer"
            title={expanded ? 'Collapse chat' : 'Expand chat'}
          >
            {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
          <span className="w-[0.5px] h-4 bg-white/30 mx-1" />
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="h-6 flex items-center gap-0.5 px-1 rounded-full hover:bg-white/15 cursor-pointer"
            title={`Filter: ${filter}`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold capitalize hidden sm:inline">
              {filter === 'all' ? '' : filter}
            </span>
            <ChevronDown className="w-3 h-3 opacity-80" />
          </button>
        </div>

        {menuOpen && (
          <div
            className={`absolute left-0 bottom-9 min-w-[100px] rounded-xl p-1 shadow-xl border ${
              isDark
                ? 'bg-[#07241C] border-white/15 text-white'
                : 'bg-white border-black/10 text-slate-800'
            }`}
          >
            {(['all', 'chat', 'gift'] as ChatFilterMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  onFilterChange(mode)
                  setMenuOpen(false)
                }}
                className={`w-full px-3 py-1.5 rounded-lg text-left text-[11px] font-bold capitalize cursor-pointer ${
                  filter === mode
                    ? 'bg-emerald-500/20 text-emerald-500'
                    : 'hover:bg-black/5 dark:hover:bg-white/10'
                }`}
              >
                {mode === 'all' ? 'All Messages' : mode === 'chat' ? 'Chat Only' : 'Gifts Only'}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right: voice_room_onlookers_layout (avatar strip + separate count pill) */}
      <button
        type="button"
        onClick={onOpenMembers}
        className="h-8 flex items-center gap-2 cursor-pointer active:scale-95 transition-transform"
        title="Viewers in room"
      >
        <span className="flex items-center -space-x-2">
          {uniqueInitials.map((init, idx) => (
            <span
              key={`${init}-${idx}`}
              className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 text-[10px] font-black text-white flex items-center justify-center ring-1 ring-white/50 shadow-xs"
            >
              {init}
            </span>
          ))}
        </span>
        <span className={`h-8 px-2.5 rounded-full inline-flex items-center gap-1 text-[12px] font-semibold tabular-nums ${pillBase}`}>
          <Users className="w-3.5 h-3.5 opacity-90" />
          <span>{viewerCount}</span>
        </span>
      </button>
    </div>
  )
}

/** Right-side activity sidebar matching include_sidebar_source.xml (rounded-lg translucent tiles, never overlaps chat) */
export const RoomActivitySidebar: React.FC<{
  onOpenGames: () => void
  onOpenBonus: () => void
  onOpenLuckyBag: () => void
  onOpenMuteList: () => void
}> = ({ onOpenGames, onOpenBonus, onOpenLuckyBag, onOpenMuteList }) => {
  const tileClass =
    'w-[46px] h-[46px] rounded-[8px] bg-black/30 hover:bg-black/45 text-white border border-white/15 backdrop-blur-xs flex flex-col items-center justify-center gap-0.5 cursor-pointer active:scale-95 transition-all'

  return (
    <div className="flex flex-col items-end gap-1.5 shrink-0 pb-1">
      <button type="button" onClick={onOpenGames} className={tileClass} title="Room Games">
        <Gamepad2 className="w-4 h-4 text-indigo-300" />
        <span className="text-[8.5px] font-bold leading-none opacity-90">Game</span>
      </button>
      <button type="button" onClick={onOpenLuckyBag} className={tileClass} title="Lucky Bag">
        <Gift className="w-4 h-4 text-amber-300" />
        <span className="text-[8.5px] font-bold leading-none opacity-90">Lucky</span>
      </button>
      <button type="button" onClick={onOpenBonus} className={tileClass} title="Room Bonus">
        <Coins className="w-4 h-4 text-emerald-300" />
        <span className="text-[8.5px] font-bold leading-none opacity-90">Bonus</span>
      </button>
      <button type="button" onClick={onOpenMuteList} className={tileClass} title="Mute List">
        <VolumeX className="w-4 h-4 text-slate-200" />
        <span className="text-[8.5px] font-bold leading-none opacity-90">Mute</span>
      </button>
    </div>
  )
}

/** Floating "Back to last room" pill */
export const BackToLastRoomPill: React.FC<{
  roomTitle: string | null
  onReturn: () => void
  onDismiss: () => void
}> = ({ roomTitle, onReturn, onDismiss }) => {
  if (!roomTitle) return null
  return (
    <div className="fixed left-3 bottom-24 z-[90] flex items-center gap-1 bg-[#07241C]/95 text-white px-2.5 py-1.5 rounded-full shadow-xl border border-emerald-400/30">
      <button
        type="button"
        onClick={onReturn}
        className="flex items-center gap-1.5 text-[11px] font-bold cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5 text-emerald-300" />
        <span className="max-w-[130px] truncate">{roomTitle}</span>
      </button>
      <button
        type="button"
        onClick={onDismiss}
        className="ml-1 text-white/60 hover:text-white cursor-pointer"
        aria-label="Dismiss"
      >
        <X className="w-3 h-3" />
      </button>
    </div>
  )
}

/** In-Room Ranking & Sponsors modal */
export const RoomSponsorsModal: React.FC<{
  open: boolean
  sponsors: RoomRankSponsor[]
  onClose: () => void
  isDark: boolean
}> = ({ open, sponsors, onClose, isDark }) => {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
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
          <h3 className="text-[15px] font-black flex items-center gap-1.5">
            <Crown className="w-4 h-4 text-amber-400" />
            In-Room Ranking
          </h3>
          <button type="button" onClick={onClose} className="p-1 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-2 max-h-72 overflow-y-auto">
          {sponsors.map((s, idx) => (
            <div
              key={`${s.name}-${idx}`}
              className={`flex items-center justify-between px-3 py-2.5 rounded-2xl ${
                isDark ? 'bg-white/5' : 'bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="w-6 text-center text-xs font-black text-amber-500">
                  #{idx + 1}
                </span>
                <span className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-rose-500 text-white font-black text-xs flex items-center justify-center">
                  {s.avatarInitial}
                </span>
                <div>
                  <p className="text-xs font-bold">{s.name}</p>
                  <p className="text-[10px] uppercase font-bold text-amber-500">{s.tier}</p>
                </div>
              </div>
              <span className="text-xs font-black text-amber-500">{s.coins} 🪙</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
