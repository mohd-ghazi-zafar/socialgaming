import React from 'react'
import { Plus } from 'lucide-react'

interface CasualGamesHeaderProps {
  onCreatePrivateRoom: () => void
}

export const CasualGamesHeader: React.FC<CasualGamesHeaderProps> = ({
  onCreatePrivateRoom,
}) => {
  return (
    <div className="w-full flex items-center justify-between px-5 pt-4 pb-2 select-none">
      <h2 className="text-[17px] font-extrabold text-[var(--text-primary)] tracking-tight">
        Casual Games
      </h2>

      <button
        type="button"
        onClick={onCreatePrivateRoom}
        className="neu-btn flex items-center gap-1 rounded-full px-3.5 py-1.5 cursor-pointer"
        title="Create Private Room"
      >
        <span className="text-xs font-bold text-[var(--text-primary)]">Private room</span>
        <Plus className="w-3.5 h-3.5 text-[var(--accent)] stroke-[2.5]" />
      </button>
    </div>
  )
}
