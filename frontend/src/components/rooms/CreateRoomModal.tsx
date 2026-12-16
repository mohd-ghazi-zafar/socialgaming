import React, { useState } from 'react'
import { X, Mic, Lock } from 'lucide-react'
import type { CreateRoomConfig, GameType } from '../../types/contracts'

interface CreateRoomModalProps {
  isOpen: boolean
  onClose: () => void
  onCreateRoom: (config: CreateRoomConfig) => void
  defaultGame?: GameType
}

export const CreateRoomModal: React.FC<CreateRoomModalProps> = ({
  isOpen,
  onClose,
  onCreateRoom,
  defaultGame = 'ludo',
}) => {
  const [title, setTitle] = useState('')
  const [pin, setPin] = useState('')
  const [validationError, setValidationError] = useState('')

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setValidationError('Please enter a room title.')
      return
    }
    setValidationError('')
    onCreateRoom({
      title: title.trim(),
      gameType: defaultGame,
      maxSeats: 10,
      isPrivate: Boolean(pin.trim()),
      pin: pin.trim() || undefined,
      enableVoice: true,
      minStake: 0,
    })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-[var(--bg-primary)] text-[var(--text-primary)] border border-black/10 dark:border-white/10 rounded-3xl p-5 shadow-2xl space-y-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="text-base font-black flex items-center gap-2">
            <Mic className="w-5 h-5 text-[var(--accent)]" />
            <span>Create Room</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="neu-btn w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Room Title */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[var(--text-muted)]">Room Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Ludo Champions Lounge"
            className="neu-inset w-full rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
            required
          />
        </div>

        {/* Optional Password / PIN */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[var(--text-muted)] flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            <span>Password (Optional)</span>
          </label>
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Leave empty for open room"
            maxLength={6}
            className="neu-inset w-full rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
          />
        </div>

        {validationError && (
          <p className="text-xs font-semibold text-rose-500">{validationError}</p>
        )}

        <button
          type="submit"
          className="w-full py-3 rounded-full bg-[var(--accent)] hover:opacity-95 active:scale-95 text-white font-black text-xs shadow-lg transition-all cursor-pointer"
        >
          Launch Room Now
        </button>
      </form>
    </div>
  )
}
