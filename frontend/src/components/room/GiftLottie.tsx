import React from 'react'
import { GiftArtwork } from './GiftArtwork'

const DETAILED_GIFT_IDS = new Set([
  'rose',
  'ring',
  'crown',
  'car',
  'watch',
  'rocket',
  'blindbox',
  'trophy',
])

export const GiftLottie: React.FC<{
  giftId?: string
  fallbackIcon: string
  size?: number
  className?: string
}> = ({ giftId, fallbackIcon, size = 50, className = '' }) => {
  if (giftId && DETAILED_GIFT_IDS.has(giftId)) {
    return <GiftArtwork giftId={giftId} size={size} className={className} />
  }

  return (
    <span
      className={`inline-flex items-center justify-center leading-none ${className}`}
      style={{ fontSize: Math.round(size * 0.72) }}
    >
      {fallbackIcon}
    </span>
  )
}
