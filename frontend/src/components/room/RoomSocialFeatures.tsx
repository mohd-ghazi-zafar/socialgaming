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

/** Advanced Gift Drawer: Quantity (x1/x10/x66/x99), Probability Draw, Expiring Tips & Grabbable Lucky Bag */
export const AdvancedGiftModal: React.FC<{
  open: boolean
  gifts: { id: string; name: string; icon: string; coins: number; tier?: string }[]
  onSend: (gift: { id: string; name: string; icon: string; coins: number; tier?: string }, qty: number) => void
  onGrabLuckyBag: () => void
  onTriggerSalute: (level: number) => void
  onClose: () => void
}> = ({ open, gifts, onSend, onGrabLuckyBag, onTriggerSalute, onClose }) => {
  const [qty, setQty] = useState(1)
  const [probResult, setProbResult] = useState<string | null>(null)
  const [luckyBagAvailable, setLuckyBagAvailable] = useState(true)

  if (!open) return null

  return (
    <div className="px-3 py-3 bg-[#06241d] border-t border-emerald-800/50 shrink-0 text-white">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-black text-amber-300 flex items-center gap-1.5">
          <Gift className="w-3.5 h-3.5" />
          Gifts, Lucky Bag & Draw
        </span>
        <span className="inline-flex items-center gap-1 text-[10px] text-rose-300 font-bold">
          <Clock className="w-3 h-3" /> 1 gift expiring in 2h
        </span>
        <button type="button" onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Lucky Bag + Probability Draw Row */}
      <div className="flex gap-2 mb-2.5">
        <button
          type="button"
          onClick={() => {
            if (!luckyBagAvailable) return
            setLuckyBagAvailable(false)
            onGrabLuckyBag()
          }}
          className={`flex-1 py-1.5 rounded-xl text-[10.5px] font-black cursor-pointer ${
            luckyBagAvailable
              ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-amber-950'
              : 'bg-white/10 text-white/50'
          }`}
        >
          {luckyBagAvailable ? '🧧 Grab Lucky Bag!' : 'Lucky Bag Claimed'}
        </button>
        <button
          type="button"
          onClick={() => {
            const mults = ['x2', 'x5', 'x10', 'x25', 'x50']
            const hit = mults[Math.floor(Math.random() * mults.length)]
            setProbResult(`Lucky Draw hit ${hit} coins!`)
          }}
          className="flex-1 py-1.5 rounded-xl bg-fuchsia-600/85 hover:bg-fuchsia-500 text-white text-[10.5px] font-black cursor-pointer"
        >
          🎰 Probability Draw
        </button>
      </div>

      {probResult && (
        <p className="text-center text-[10.5px] font-black text-amber-300 mb-2">{probResult}</p>
      )}

      {/* Gifts Grid (animated Lottie gifts) */}
      <div className="grid grid-cols-3 gap-2">
        {gifts.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => {
              onSend(g, qty)
              if (g.tier?.startsWith('Salute')) {
                const lv = Number(g.tier.replace(/\D/g, '')) || 1
                onTriggerSalute(lv)
              }
            }}
            className="relative bg-[#031914] hover:bg-[#0b2f27] active:scale-95 border border-emerald-700/50 hover:border-amber-400/50 rounded-2xl p-2 flex flex-col items-center gap-0.5 cursor-pointer transition-all"
          >
            {g.tier && g.tier !== 'Basic' && (
              <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[8px] font-black uppercase">
                {g.tier.replace('Salute ', '')}
              </span>
            )}
            <GiftLottie giftId={g.id} fallbackIcon={g.icon} size={46} />
            <span className="text-[10.5px] font-bold text-white leading-tight">{g.name}</span>
            <span className="text-[9.5px] text-amber-400 font-bold tabular-nums">{(g.coins * qty).toLocaleString()} 🪙</span>
          </button>
        ))}
      </div>

      {/* Quantity Selector */}
      <div className="mt-2.5 flex items-center justify-between gap-1.5">
        <span className="text-[10px] font-bold text-white/60">Quantity:</span>
        <div className="flex gap-1.5">
          {[1, 10, 66, 99].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setQty(n)}
              className={`px-2.5 py-1 rounded-full text-[10px] font-black cursor-pointer ${
                qty === n ? 'bg-amber-400 text-amber-950' : 'bg-white/10 text-white/80'
              }`}
            >
              x{n}
            </button>
          ))}
        </div>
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
