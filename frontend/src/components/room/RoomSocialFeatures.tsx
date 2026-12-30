import React, { useState } from 'react'
import {
  Award,
  Heart,
  Gift,
  Sparkles,
  Users,
  Calendar,
  X,
  Check,
  Clock,
  Shield,
} from 'lucide-react'
import { GiftLottie } from './GiftLottie'
import './roomEffects.css'

/** Room Level-Up, Member Privileges, Medals & On-Mic Intimacy Modal */
export const RoomLevelMedalsModal: React.FC<{
  open: boolean
  roomLevel: number
  xp: number
  isDark: boolean
  onClose: () => void
  onToast: (msg: string) => void
}> = ({ open, roomLevel, xp, isDark, onClose, onToast }) => {
  const [medalsOff, setMedalsOff] = useState(false)
  const [tab, setTab] = useState<'level' | 'medals' | 'intimacy'>('level')
  if (!open) return null

  const pct = Math.min(100, (xp % 500) / 5)

  return (
    <div
      className="fixed inset-0 z-[130] bg-black/55 backdrop-blur-[2px] flex items-end justify-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-[471px] rounded-t-3xl p-4 pb-6 max-h-[80vh] overflow-y-auto ${
          isDark ? 'bg-[#07241C] text-white' : 'bg-white text-slate-900'
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-black flex items-center gap-1.5">
            <Award className="w-4 h-4 text-amber-400" /> Level, Medals & Intimacy
          </h3>
          <button type="button" onClick={onClose} className="p-1 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-2 mb-4">
          {(['level', 'medals', 'intimacy'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`flex-1 py-2 rounded-xl text-xs font-bold capitalize cursor-pointer ${
                tab === t
                  ? 'bg-amber-400 text-amber-950'
                  : isDark
                  ? 'bg-white/10'
                  : 'bg-slate-100'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === 'level' && (
          <div className="space-y-3">
            <div className={`p-4 rounded-2xl ${isDark ? 'bg-white/5' : 'bg-amber-50'}`}>
              <div className="flex items-center justify-between text-xs font-black">
                <span>Room Level {roomLevel}</span>
                <span className="text-amber-500">{xp % 500} / 500 XP</span>
              </div>
              <div className="mt-2 h-2.5 rounded-full bg-black/15 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-rose-500 transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
            <div className="space-y-2">
              {[
                { lv: 'Lv.1', desc: 'Custom room theme & 12 seats' },
                { lv: 'Lv.3', desc: 'Room PK buffs & Sponsor crown badge' },
                { lv: 'Lv.5', desc: 'Priority Discover boost & VIP enter banner' },
              ].map((p) => (
                <div
                  key={p.lv}
                  className={`px-3.5 py-2.5 rounded-xl flex items-center gap-2.5 text-xs ${
                    isDark ? 'bg-white/5' : 'bg-slate-50'
                  }`}
                >
                  <Shield className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="font-black text-amber-500">{p.lv}</span>
                  <span className="opacity-85">{p.desc}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'medals' && (
          <div className="space-y-3">
            <div className={`px-4 py-3 rounded-xl flex items-center justify-between ${isDark ? 'bg-white/5' : 'bg-slate-50'}`}>
              <span className="text-xs font-bold">Hide Room Medals on Seat</span>
              <button
                type="button"
                onClick={() => {
                  const next = !medalsOff
                  setMedalsOff(next)
                  onToast(next ? 'Room medals hidden' : 'Room medals visible')
                }}
                className={`px-3 py-1 rounded-full text-[11px] font-black cursor-pointer ${
                  medalsOff ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-white'
                }`}
              >
                {medalsOff ? 'Hidden' : 'Shown'}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              {['👑 Boss', '⭐ Star', '🔥 Streak', '💎 Supporter', '🎤 Host', '🏆 Champion'].map((m) => (
                <div key={m} className={`p-3 rounded-xl text-xs font-bold ${isDark ? 'bg-white/5' : 'bg-slate-50'}`}>
                  {m}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'intimacy' && (
          <div className="space-y-2.5">
            {[
              { pair: 'Seat 1 ↔ Seat 2', lv: 'Intimacy Lv.4', pts: '1,240 pts' },
              { pair: 'Host ↔ Star Player', lv: 'Intimacy Lv.2', pts: '480 pts' },
            ].map((row) => (
              <div
                key={row.pair}
                className={`px-4 py-3 rounded-2xl flex items-center justify-between ${
                  isDark ? 'bg-pink-500/10 border border-pink-400/20' : 'bg-pink-50 border border-pink-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                  <div>
                    <p className="text-xs font-black">{row.pair}</p>
                    <p className="text-[10.5px] opacity-70">{row.lv}</p>
                  </div>
                </div>
                <span className="text-xs font-black text-rose-500">{row.pts}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/** Fullscreen Salute Lv1–5 Celebration Overlay */
export const SaluteFullscreenOverlay: React.FC<{
  salute: { level: number; sender: string } | null
}> = ({ salute }) => {
  if (!salute) return null
  return (
    <div className="fixed inset-0 z-[140] pointer-events-none flex items-center justify-center bg-black/35">
      <div className="cn-combo-pop px-7 py-5 rounded-3xl bg-gradient-to-br from-amber-400 via-rose-500 to-purple-600 text-white text-center shadow-2xl border-2 border-white/40">
        <Sparkles className="w-8 h-8 mx-auto mb-1 text-amber-100" />
        <p className="text-xl font-black tracking-wide">SALUTE LV.{salute.level}</p>
        <p className="text-xs font-bold opacity-90 mt-0.5">{salute.sender} honored the room!</p>
      </div>
    </div>
  )
}

export interface GiftCatalogItem {
  id: string
  name: string
  icon: string
  coins: number
  tier?: string
  category?: 'HOT' | 'Lucky' | 'Token' | 'World' | 'VIP' | 'Bag'
}

/** Professional, theme-aware tabbed Gift Panel matching dialog_gift_panel.xml & gift_panel_coin_and_send.xml */
export const AdvancedGiftModal: React.FC<{
  open: boolean
  isDark: boolean
  gifts: GiftCatalogItem[]
  receivers?: string[]
  coinBalance?: number
  onSend: (gift: GiftCatalogItem, qty: number, recipient: string) => void
  onGrabLuckyBag: () => void
  onTriggerSalute: (level: number) => void
  onClose: () => void
}> = ({
  open,
  isDark,
  gifts,
  receivers = ['Host', 'All on Mic'],
  coinBalance = 12450,
  onSend,
  onGrabLuckyBag,
  onTriggerSalute,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'HOT' | 'Lucky' | 'Token' | 'World' | 'VIP' | 'Bag'>('HOT')
  const [selectedId, setSelectedId] = useState<string>(gifts[0]?.id || 'rose')
  const [selectedRecipient, setSelectedRecipient] = useState<string>(receivers[0] || 'Host')
  const [qty, setQty] = useState(1)
  const [effectsOn, setEffectsOn] = useState(true)
  const [probResult, setProbResult] = useState<string | null>(null)
  const [luckyBagAvailable, setLuckyBagAvailable] = useState(true)

  if (!open) return null

  const tabs: ('HOT' | 'Lucky' | 'Token' | 'World' | 'VIP' | 'Bag')[] = [
    'HOT',
    'Lucky',
    'Token',
    'World',
    'VIP',
    'Bag',
  ]

  const filtered =
    activeTab === 'HOT'
      ? gifts
      : activeTab === 'Bag'
      ? gifts.slice(0, 2)
      : gifts.filter((g) => g.category === activeTab)

  const displayGifts = filtered.length > 0 ? filtered : gifts
  const selectedGift = displayGifts.find((g) => g.id === selectedId) || displayGifts[0]
  const totalCost = (selectedGift?.coins || 0) * qty

  const shellClass = isDark
    ? 'bg-[#0B1218]/98 text-white border-t border-white/10 shadow-[0_-16px_48px_rgba(0,0,0,0.6)]'
    : 'bg-white/98 text-slate-900 border-t border-slate-200 shadow-[0_-12px_40px_rgba(15,23,42,0.14)]'

  const cardIdle = isDark
    ? 'bg-white/[0.04] border-white/[0.08] hover:bg-white/[0.08]'
    : 'bg-slate-50 border-slate-200/80 hover:bg-slate-100/80'

  const cardActive = isDark
    ? 'bg-gradient-to-b from-amber-500/20 to-rose-500/10 border-amber-400 ring-1 ring-amber-400/50 shadow-[0_0_20px_rgba(251,191,36,0.18)]'
    : 'bg-gradient-to-b from-amber-50 to-rose-50 border-amber-500 ring-1 ring-amber-400/50 shadow-[0_4px_14px_rgba(245,158,11,0.16)]'

  const handleSendClick = () => {
    if (!selectedGift) return
    onSend(selectedGift, qty, selectedRecipient)
    if (effectsOn && selectedGift.tier?.startsWith('Salute')) {
      const lv = Number(selectedGift.tier.replace(/\D/g, '')) || 1
      onTriggerSalute(lv)
    }
  }

  return (
    <div className={`shrink-0 backdrop-blur-xl transition-colors duration-200 ${shellClass}`}>
      {/* Header Row */}
      <div className={`px-3.5 pt-3 pb-2 flex items-center justify-between gap-2 border-b ${isDark ? 'border-white/[0.07]' : 'border-slate-100'}`}>
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-gradient-to-br from-amber-400 to-rose-500 text-white shadow-xs shrink-0">
            <Gift className="w-3.5 h-3.5" />
          </span>
          <span className="text-[13px] font-black tracking-tight truncate">Gift Store</span>
          <span className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold ${isDark ? 'bg-rose-500/15 text-rose-300' : 'bg-rose-50 text-rose-600'}`}>
            <Clock className="w-2.5 h-2.5" /> 1 expiring
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setEffectsOn((v) => !v)}
            className={`px-2 py-1 rounded-full text-[9.5px] font-bold cursor-pointer transition-colors ${
              effectsOn
                ? isDark
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/25'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : isDark
                ? 'bg-white/10 text-white/50'
                : 'bg-slate-100 text-slate-400'
            }`}
            title="Toggle gift animation/sound effects"
          >
            {effectsOn ? 'FX On' : 'FX Off'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer ${isDark ? 'hover:bg-white/10 text-white/70' : 'hover:bg-slate-100 text-slate-500'}`}
            aria-label="Close gift panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Receiver Selector Strip */}
      <div className="px-3.5 pt-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        <span className={`text-[10px] font-bold shrink-0 ${isDark ? 'text-white/50' : 'text-slate-400'}`}>
          Send to:
        </span>
        {receivers.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setSelectedRecipient(name)}
            className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold shrink-0 cursor-pointer transition-all ${
              selectedRecipient === name
                ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-white shadow-xs'
                : isDark
                ? 'bg-white/[0.06] text-white/75 hover:bg-white/[0.12]'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {/* Category Tabs (matching gift_panel.json) */}
      <div className={`px-3.5 mt-2 flex items-center gap-4 border-b overflow-x-auto no-scrollbar ${isDark ? 'border-white/[0.07]' : 'border-slate-100'}`}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`relative pb-2 text-[11.5px] font-extrabold shrink-0 cursor-pointer transition-colors ${
                isActive
                  ? isDark
                    ? 'text-amber-300'
                    : 'text-rose-600'
                  : isDark
                  ? 'text-white/50 hover:text-white/80'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              {tab}
              {isActive && (
                <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full bg-gradient-to-r from-amber-400 to-rose-500" />
              )}
            </button>
          )
        })}
      </div>

      {/* Compact Lucky Bag & Probability Draw Strip */}
      <div className="px-3.5 pt-2.5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (!luckyBagAvailable) return
            setLuckyBagAvailable(false)
            onGrabLuckyBag()
          }}
          className={`flex-1 py-1.5 px-2.5 rounded-xl text-[10.5px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
            luckyBagAvailable
              ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-amber-950 shadow-xs active:scale-95'
              : isDark
              ? 'bg-white/[0.06] text-white/40'
              : 'bg-slate-100 text-slate-400'
          }`}
        >
          <span>🧧</span>
          <span>{luckyBagAvailable ? 'Grab Lucky Bag' : 'Bag Claimed'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            const mults = ['x2', 'x5', 'x10', 'x25', 'x50']
            const hit = mults[Math.floor(Math.random() * mults.length)]
            setProbResult(`Lucky Draw hit ${hit}!`)
          }}
          className={`flex-1 py-1.5 px-2.5 rounded-xl text-[10.5px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all ${
            isDark
              ? 'bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-400/30 hover:bg-fuchsia-500/30'
              : 'bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200 hover:bg-fuchsia-100'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{probResult || 'Probability Draw'}</span>
        </button>
      </div>

      {/* 4-Column Detailed 3D Gift Grid */}
      <div className="px-3.5 py-2.5 grid grid-cols-4 gap-2 max-h-[210px] overflow-y-auto no-scrollbar">
        {displayGifts.map((g) => {
          const isSelected = selectedGift?.id === g.id
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedId(g.id)}
              className={`relative rounded-2xl border p-1.5 pt-2 flex flex-col items-center gap-0.5 cursor-pointer transition-all active:scale-95 ${
                isSelected ? cardActive : cardIdle
              }`}
            >
              {g.tier && g.tier !== 'Basic' && (
                <span
                  className={`absolute top-1 right-1 px-1.5 py-[1px] rounded-full text-[7.5px] font-black uppercase tracking-tight ${
                    isDark
                      ? 'bg-amber-400/20 text-amber-300'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {g.tier.replace('Salute ', '')}
                </span>
              )}
              <GiftLottie
                giftId={g.id}
                fallbackIcon={g.icon}
                size={46}
                className={isSelected ? 'scale-105 transition-transform' : 'transition-transform'}
              />
              <span className="text-[10px] font-bold leading-tight truncate max-w-full">
                {g.name}
              </span>
              <span
                className={`text-[9.5px] font-extrabold tabular-nums ${
                  isDark ? 'text-amber-300' : 'text-amber-600'
                }`}
              >
                {g.coins.toLocaleString()} 🪙
              </span>
            </button>
          )
        })}
      </div>

      {/* Bottom Coin Balance + Quantity + Send Bar (gift_panel_coin_and_send.xml) */}
      <div className={`px-3.5 py-2.5 border-t flex items-center justify-between gap-2 ${isDark ? 'bg-black/30 border-white/[0.08]' : 'bg-slate-50/90 border-slate-200/80'}`}>
        <div className={`px-2.5 py-1.5 rounded-full text-[11px] font-black tabular-nums shrink-0 flex items-center gap-1 ${isDark ? 'bg-white/[0.08] text-amber-300' : 'bg-amber-50 text-amber-700 border border-amber-200/80'}`}>
          <span>🪙</span>
          <span>{coinBalance.toLocaleString()}</span>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {[1, 10, 66, 99].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setQty(n)}
              className={`px-2 py-1 rounded-full text-[10px] font-black cursor-pointer shrink-0 transition-colors ${
                qty === n
                  ? isDark
                    ? 'bg-amber-400 text-amber-950'
                    : 'bg-slate-900 text-white'
                  : isDark
                  ? 'bg-white/[0.08] text-white/70 hover:bg-white/[0.14]'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              x{n}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleSendClick}
          className="px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white text-[11.5px] font-black shadow-md cursor-pointer active:scale-95 transition-transform shrink-0"
        >
          Send {totalCost > 0 ? `(${totalCost.toLocaleString()})` : ''}
        </button>
      </div>
    </div>
  )
}

/** Club / Tribe Rooms & Scheduled Room Activities Modal */
export const ClubActivitiesModal: React.FC<{
  open: boolean
  isDark: boolean
  onClose: () => void
  onToast: (msg: string) => void
}> = ({ open, isDark, onClose, onToast }) => {
  const [subscribedIds, setSubscribedIds] = useState<string[]>([])
  if (!open) return null

  const activities = [
    { id: 'act-1', title: 'Friday Ludo Championship', time: 'Tonight • 9:00 PM', subs: 42 },
    { id: 'act-2', title: 'Tribe Voice Karaoke Night', time: 'Tomorrow • 8:00 PM', subs: 29 },
  ]

  return (
    <div
      className="fixed inset-0 z-[130] bg-black/55 backdrop-blur-[2px] flex items-end justify-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-[471px] rounded-t-3xl p-4 pb-6 max-h-[80vh] overflow-y-auto ${
          isDark ? 'bg-[#07241C] text-white' : 'bg-white text-slate-900'
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-black flex items-center gap-1.5">
            <Users className="w-4 h-4 text-emerald-500" /> Club, Tribe & Activities
          </h3>
          <button type="button" onClick={onClose} className="p-1 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[11px] font-bold uppercase opacity-60 mb-2 flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" /> Upcoming Room Events
        </p>
        <div className="space-y-2 mb-4">
          {activities.map((a) => {
            const subbed = subscribedIds.includes(a.id)
            return (
              <div
                key={a.id}
                className={`p-3 rounded-2xl flex items-center justify-between gap-2 ${
                  isDark ? 'bg-white/5' : 'bg-slate-50'
                }`}
              >
                <div>
                  <p className="text-xs font-black">{a.title}</p>
                  <p className="text-[10.5px] opacity-65">
                    {a.time} • {a.subs + (subbed ? 1 : 0)} subscribers
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSubscribedIds((prev) =>
                      prev.includes(a.id) ? prev.filter((id) => id !== a.id) : [...prev, a.id]
                    )
                    onToast(subbed ? 'Unsubscribed' : `Subscribed to ${a.title}`)
                  }}
                  className={`px-3 py-1.5 rounded-full text-[10.5px] font-black cursor-pointer inline-flex items-center gap-1 ${
                    subbed ? 'bg-emerald-500/20 text-emerald-500' : 'bg-emerald-500 text-white'
                  }`}
                >
                  {subbed && <Check className="w-3 h-3" />}
                  {subbed ? 'Going' : 'Remind Me'}
                </button>
              </div>
            )
          })}
        </div>

        <p className="text-[11px] font-bold uppercase opacity-60 mb-2">Active Club & Tribe Rooms</p>
        <div className="grid grid-cols-2 gap-2">
          {['ClickNova Pro Club', 'Night Owls Tribe', 'Domino Legends', 'VIP Voice Lounge'].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => onToast(`Viewing ${name}`)}
              className={`p-3 rounded-2xl text-left text-xs font-bold cursor-pointer ${
                isDark ? 'bg-white/5 hover:bg-white/10' : 'bg-slate-50 hover:bg-slate-100'
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
