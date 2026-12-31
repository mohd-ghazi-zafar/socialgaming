import type React from 'react'
import type { GameUpdate } from '../gameSocket'

export interface SeatOpts {
  align?: 'left' | 'right' | 'center'
  compact?: boolean
  badge?: React.ReactNode
  /** avatar with name + badge beside it instead of below (saves height on phones) */
  inline?: boolean
  /** avatar only, at this size in px */
  bare?: number
}

export interface BoardProps {
  u: GameUpdate
  onMove: (key: string) => void
  renderSeat: (seat: number, opts?: SeatOpts) => React.ReactNode
  toast: (text: string) => void
  /** true when the local user is a viewer/umpire (u.mySeat === -1): board is read-only, no hand is shown */
  spectator?: boolean
}
