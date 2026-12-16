import type React from 'react'
import type { GameUpdate } from '../gameSocket'

export interface SeatOpts {
  align?: 'left' | 'right' | 'center'
  compact?: boolean
  badge?: React.ReactNode
}

export interface BoardProps {
  u: GameUpdate
  onMove: (key: string) => void
  renderSeat: (seat: number, opts?: SeatOpts) => React.ReactNode
  toast: (text: string) => void
}
