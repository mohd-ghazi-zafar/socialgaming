import React, { useState } from 'react'
import {
  Swords,
  Link2,
  X,
  Trophy,
  AlertTriangle,
  Zap,
  ShieldAlert,
} from 'lucide-react'
import './roomEffects.css'

/** SuperPK Tasks, Buffs & Reward Claim Panel */
export const SuperPkExtrasPanel: React.FC<{
  active: boolean
  buffLevel: number
  onUpgradeBuff: () => void
  onClaimReward: () => void
}> = ({ active, buffLevel, onUpgradeBuff, onClaimReward }) => {
  const [claimed, setClaimed] = useState(false)
  if (!active) return null

  return (
    <div className="mx-3 mb-2 px-3 py-2 rounded-2xl bg-gradient-to-r from-indigo-900/90 to-purple-900/90 border border-amber-400/30 text-white flex items-center justify-between gap-2 text-[10.5px] shrink-0">
      <div className="flex items-center gap-1.5 font-bold">
        <Zap className="w-3.5 h-3.5 text-amber-300" />
        <span>SuperPK Buff x{buffLevel}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onUpgradeBuff}
          className="px-2.5 py-1 rounded-full bg-amber-400 text-amber-950 font-black cursor-pointer"
        >
          Upgrade Buff
        </button>
        <button
          type="button"
          disabled={claimed}
          onClick={() => {
            setClaimed(true)
            onClaimReward()
          }}
          className={`px-2.5 py-1 rounded-full font-black cursor-pointer inline-flex items-center gap-1 ${
            claimed ? 'bg-white/15 text-white/50' : 'bg-emerald-500 text-white'
          }`}
        >
          <Trophy className="w-3 h-3" /> {claimed ? 'Claimed' : 'Reward'}
        </button>
      </div>
    </div>
  )
}

/** Room-to-Room Link Invite, Duration & Result Modal */
export const RoomLinkModal: React.FC<{
  open: boolean
  isDark: boolean
  onClose: () => void
  onStartLink: (targetName: string, minutes: number) => void
}> = ({ open, isDark, onClose, onStartLink }) => {
  const [duration, setDuration] = useState(5)
  const [target, setTarget] = useState('Royal Party Hall')
  const [status, setStatus] = useState<'idle' | 'linked'>('idle')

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
          <h3 className="text-sm font-black flex items-center gap-1.5">
            <Link2 className="w-4 h-4 text-cyan-400" /> Room-to-Room Link
          </h3>
          <button type="button" onClick={onClose} className="p-1 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[11px] font-bold opacity-65 mb-2">Select partner room</p>
        <div className="space-y-1.5 mb-3">
          {['Royal Party Hall', 'Pro Ludo Arena', 'Night Chill Lounge'].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setTarget(name)}
              className={`w-full px-3.5 py-2.5 rounded-xl text-left text-xs font-bold cursor-pointer ${
                target === name
                  ? 'bg-cyan-500/20 text-cyan-400 ring-1 ring-cyan-400/40'
                  : isDark
                  ? 'bg-white/5'
                  : 'bg-slate-50'
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        <p className="text-[11px] font-bold opacity-65 mb-2">Duration</p>
        <div className="flex gap-2 mb-4">
          {[3, 5, 10, 15].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setDuration(m)}
              className={`flex-1 py-2 rounded-xl text-xs font-black cursor-pointer ${
                duration === m ? 'bg-cyan-500 text-white' : isDark ? 'bg-white/10' : 'bg-slate-100'
              }`}
            >
              {m}m
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setStatus('linked')
            onStartLink(target, duration)
            onClose()
          }}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-black text-xs cursor-pointer flex items-center justify-center gap-1.5"
        >
          <Swords className="w-4 h-4" />
          {status === 'linked' ? 'Send Another Link Invite' : `Invite ${target} (${duration}m)`}
        </button>
      </div>
    </div>
  )
}

/** Fullscreen Kickout Animation Overlay */
export const KickoutOverlay: React.FC<{
  targetName: string | null
}> = ({ targetName }) => {
  if (!targetName) return null
  return (
    <div className="fixed inset-0 z-[145] pointer-events-none flex items-center justify-center bg-black/45">
      <div className="cn-combo-pop px-6 py-4 rounded-3xl bg-rose-600 text-white text-center shadow-2xl border border-white/25">
        <ShieldAlert className="w-8 h-8 mx-auto mb-1" />
        <p className="text-base font-black">{targetName} Removed</p>
        <p className="text-xs opacity-90">Removed from the room stage</p>
      </div>
    </div>
  )
}

/** Punish Exit Confirmation Dialog (modeled on game_room_punish_exit_dialog.xml) */
export const PunishExitDialog: React.FC<{
  open: boolean
  isDark: boolean
  onCancel: () => void
  onConfirmExit: () => void
}> = ({ open, isDark, onCancel, onConfirmExit }) => {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[140] bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div
        className={`w-full max-w-[330px] rounded-3xl p-5 text-center shadow-2xl ${
          isDark ? 'bg-[#07241C] text-white' : 'bg-white text-slate-900'
        }`}
      >
        <AlertTriangle className="w-9 h-9 mx-auto text-amber-500 mb-2" />
        <h3 className="text-base font-black">Leave Active Match?</h3>
        <p className="text-xs opacity-75 mt-1">
          Leaving during an active PK or game round may forfeit your current bonus streak.
        </p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-white text-xs font-black cursor-pointer"
          >
            Stay
          </button>
          <button
            type="button"
            onClick={onConfirmExit}
            className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-black cursor-pointer"
          >
            Leave Anyway
          </button>
        </div>
      </div>
    </div>
  )
}
