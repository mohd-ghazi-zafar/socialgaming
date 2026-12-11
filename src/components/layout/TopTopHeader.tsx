import React from 'react'
import { Search, Sun, Moon } from 'lucide-react'
import { useTheme } from '../../services/themeContext'
import {
  CoinIcon,
  GiftBoxIcon,
  Top1RankBadge,
  LanternsHeaderBg,
} from '../common/SvgIcons'

interface TopTopHeaderProps {
  user?: any
  coins?: number
  onWalletClick?: () => void
  onGiftClick?: () => void
  onRankClick?: () => void
  onSearchClick?: () => void
  onProfileClick?: () => void
}

export const TopTopHeader: React.FC<TopTopHeaderProps> = ({
  user,
  coins = 0,
  onWalletClick,
  onGiftClick,
  onRankClick,
  onSearchClick,
  onProfileClick,
}) => {
  const { isDark, toggleTheme } = useTheme()
  const displayName = user?.name || 'Player'
  const avatarInitial = displayName.trim().charAt(0).toUpperCase() || 'U'

  return (
    <header
      className={`relative w-full overflow-hidden select-none transition-colors duration-200 ${
        isDark ? 'bg-[#041B15]' : 'bg-[#EBF0F5]/95 backdrop-blur-md border-b border-white/60'
      }`}
    >
      {/* Decorative Night Skyline & Lanterns SVG Vector Backdrop (Dark Mode only) */}
      {isDark && (
        <div className="absolute inset-0 pointer-events-none opacity-40">
          <LanternsHeaderBg className="w-full h-full object-cover" />
        </div>
      )}

      <div className="relative z-10 px-5 pt-4 pb-4 flex flex-col gap-3">
        {/* Top App Bar with Controls */}
        <div className="flex items-center justify-between gap-3">
          {/* Left: Avatar, Coin Pill, and Gift Box */}
          <div className="flex items-center gap-3">
            {/* Dynamic Profile Avatar Button */}
            <button
              type="button"
              onClick={onProfileClick}
              className="relative w-9 h-9 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-400 p-[1.5px] shadow-md cursor-pointer transition-transform active:scale-95 focus:outline-none overflow-hidden"
              title={`Profile (${displayName})`}
            >
              {user?.profile_image ? (
                <img
                  src={user.profile_image}
                  alt={displayName}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <div className="w-full h-full rounded-full bg-[#07362d] flex items-center justify-center font-bold text-base text-white">
                  {avatarInitial}
                </div>
              )}
            </button>

            {/* Coin Balance Pill */}
            <button
              type="button"
              onClick={onWalletClick}
              className="neu-btn flex items-center gap-1.5 rounded-full py-1 px-2.5 cursor-pointer text-[var(--text-primary)]"
              title="Wallet Balance"
            >
              <CoinIcon className="w-4 h-4" />
              <span className="text-xs font-bold tracking-wide">{coins}</span>
              <span
                className={`w-4 h-4 rounded-full font-black text-xs flex items-center justify-center leading-none ${
                  isDark ? 'bg-teal-400 text-[#041d18]' : 'bg-[#007AFF] text-white'
                }`}
              >
                +
              </span>
            </button>

            {/* 3D Pink Gift Box Button */}
            <button
              type="button"
              onClick={onGiftClick}
              className="cursor-pointer transition-transform duration-200 active:scale-90 hover:scale-105"
              title="Daily Gift Box"
            >
              <GiftBoxIcon className="w-7 h-7" />
            </button>
          </div>

          {/* Right: TOP1 Leaderboard, Theme Toggle & Search */}
          <div className="flex items-center gap-3">
            {/* TOP 1 Profile Badge */}
            <button
              type="button"
              onClick={onRankClick}
              className="cursor-pointer transition-transform duration-200 active:scale-90 hover:scale-105"
              title="Top 1 Ranking"
            >
              <Top1RankBadge className="w-8 h-8" />
            </button>

            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={toggleTheme}
              className={`neu-btn w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${
                isDark ? 'text-amber-300' : 'text-[#1D1D1F]'
              }`}
              title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Search Glass Button */}
            <button
              type="button"
              onClick={onSearchClick}
              className="neu-btn w-8 h-8 rounded-full flex items-center justify-center cursor-pointer text-[var(--text-primary)]"
              title="Search"
            >
              <Search className="w-5 h-5 stroke-[2.2]" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
