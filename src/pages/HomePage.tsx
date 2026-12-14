import React, { useState } from 'react'
import { useTheme } from '../services/themeContext'
import { createRoomApi, getAuthToken } from '../services/api'
import { TopTopHeader } from '../components/layout/TopTopHeader'
import { CasualGamesHeader } from '../components/home/CasualGamesHeader'
import { GameCardsGrid } from '../components/home/GameCardsGrid'
import { HomeRoomsSection } from '../components/home/HomeRoomsSection'
import { CreateRoomModal } from '../components/rooms/CreateRoomModal'
import type { CreateRoomConfig, GameType } from '../types/contracts'

interface HomePageProps {
  user?: any
  coins?: number
  onJoinRoomSession: (roomId: string, pin?: string) => void
  onQuickMatchLaunch: (game: GameType) => void
  onOpenWallet?: () => void
  onOpenSearch?: () => void
  onOpenMessages?: (friend: any) => void
}

export const HomePage: React.FC<HomePageProps> = ({
  user,
  coins = 0,
  onJoinRoomSession,
  onQuickMatchLaunch,
  onOpenWallet,
  onOpenSearch,
  onOpenMessages,
}) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  const handleCreateRoom = async (config: CreateRoomConfig) => {
    const token = getAuthToken()
    if (token) {
      try {
        const res = await createRoomApi({ room_name: config.title }, token)
        const roomUid = (res as any)?.room?.room_uid || (res as any)?.data?.room_uid || (res as any)?.room_uid
        if (roomUid) {
          onJoinRoomSession(roomUid, config.pin)
          return
        }
      } catch {}
    }
    onJoinRoomSession(`room-${Date.now().toString().slice(-4)}`, config.pin)
  }

  const handleSelectGame = (gameId: string) => {
    if (
      gameId === 'ludo' ||
      gameId === 'chess' ||
      gameId === 'domino' ||
      gameId === 'jackaroo'
    ) {
      onQuickMatchLaunch(gameId as GameType)
    } else if (gameId === 'draw_guess') {
      alert('🎨 Launching Draw & Guess lobby...')
    } else if (gameId === 'more') {
      alert('🎮 Opening All Games directory...')
    } else {
      alert(`Launching ${gameId.toUpperCase()} lobby...`)
    }
  }

  return (
    <div className="relative w-full max-w-[471px] mx-auto select-none min-h-full transition-colors duration-200 bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* 1. Authentic TopTop Header Bar with Real SVGs & Interactive Controls */}
      <TopTopHeader
        user={user}
        coins={coins}
        onWalletClick={onOpenWallet}
        onGiftClick={() => onTopUpCoins?.(500)}
        onRankClick={() => console.debug('Top 1 Global Rank Leaderboard')}
        onSearchClick={onOpenSearch || (() => console.debug('Search Players and Rooms'))}
        onProfileClick={onOpenWallet}
      />

      {/* 2. Casual Games Section Header */}
      <CasualGamesHeader onCreatePrivateRoom={() => setIsCreateModalOpen(true)} />

      {/* 3. Six 3D Game Cards with Arabesque Crests & SVG Art */}
      <GameCardsGrid onSelectGame={handleSelectGame} />

      {/* 4. User's Rooms List */}
      <HomeRoomsSection
        onJoinRoom={(roomId) => onJoinRoomSession(roomId)}
        onCreateRoom={() => setIsCreateModalOpen(true)}
      />

      {/* Create Room Modal */}
      <CreateRoomModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreateRoom={handleCreateRoom}
      />
    </div>
  )
}
