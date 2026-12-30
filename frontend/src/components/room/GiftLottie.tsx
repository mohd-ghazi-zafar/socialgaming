import React from 'react'
import Lottie from 'lottie-react'
import roseAnim from '../../assets/lottie/rose.json'
import diceAnim from '../../assets/lottie/dice.json'
import crownAnim from '../../assets/lottie/crown.json'
import rocketAnim from '../../assets/lottie/rocket.json'
import dragonAnim from '../../assets/lottie/dragon.json'
import trophyAnim from '../../assets/lottie/trophy.json'

const GIFT_ANIMATIONS: Record<string, object> = {
  rose: roseAnim,
  dice: diceAnim,
  crown: crownAnim,
  rocket: rocketAnim,
  dragon: dragonAnim,
  trophy: trophyAnim,
}

export const GiftLottie: React.FC<{
  giftId?: string
  fallbackIcon: string
  size?: number
  className?: string
}> = ({ giftId, fallbackIcon, size = 44, className = '' }) => {
  const data = giftId ? GIFT_ANIMATIONS[giftId] : undefined
  if (!data) {
    return (
      <span
        className={`inline-flex items-center justify-center leading-none ${className}`}
        style={{ fontSize: Math.round(size * 0.72) }}
      >
        {fallbackIcon}
      </span>
    )
  }

  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <Lottie
        animationData={data}
        loop
        autoplay
        style={{ width: size, height: size }}
      />
    </div>
  )
}
