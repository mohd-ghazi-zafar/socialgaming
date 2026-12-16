import { getChatSocket } from '../services/chatSocket'
import { getAuthToken, normalizeImageUrl } from '../services/api'

export type ServerGame = 'ludo' | 'chess' | 'domino' | 'jakaro'

export interface GamePlayer {
  seat: number
  userId: string | null
  name: string
  avatar: string | null
  bot: boolean
  online: boolean
  left: boolean
}

export interface GameResult {
  winners: number[]
  draw?: boolean
  reason: string
  rewards: Record<number, number>
}

export interface GameUpdate {
  tableId: string
  game: ServerGame
  code: string | null
  private: boolean
  hostId: string
  status: 'waiting' | 'playing' | 'finished'
  seatsCount: number
  players: (GamePlayer | null)[]
  mySeat: number
  fillAt: number | null
  seq: number
  serverNow: number
  turnSeat?: number | null
  deadline?: number | null
  turnMs?: number
  clocks?: number[] | null
  view?: any
  legal?: any[]
  events?: any[]
  result?: GameResult | null
}

export interface Ack {
  success: boolean
  message?: string
  [k: string]: any
}

const updateSubs = new Set<(u: GameUpdate) => void>()
const emojiSubs = new Set<(e: { tableId: string; seat: number; emoji: string }) => void>()
let wired = false
let helloPromise: Promise<Ack> | null = null
let clockSkew = 0

/** server time ≈ Date.now() + clockSkew */
export const serverNow = () => Date.now() + clockSkew

function socket() {
  const s = getChatSocket()
  if (!wired) {
    wired = true
    s.on('game:update', (u: GameUpdate) => {
      if (u?.serverNow) clockSkew = u.serverNow - Date.now()
      updateSubs.forEach((cb) => cb(u))
    })
    s.on('game:emoji', (e: any) => emojiSubs.forEach((cb) => cb(e)))
    // re-authenticate after every reconnect so the server re-attaches us to our table
    s.on('connect', () => {
      helloPromise = null
      ensureGameAuth().catch(() => {})
    })
  }
  return s
}

function call(event: string, payload: any = {}, timeoutMs = 10000): Promise<Ack> {
  const s = socket()
  return new Promise((resolve) => {
    let done = false
    const timer = setTimeout(() => {
      if (done) return
      done = true
      resolve({
        success: false,
        message: s.connected
          ? 'Game server did not respond. Make sure the backend with the games module is deployed.'
          : 'Cannot reach the game server. Check your connection.',
      })
    }, timeoutMs)
    s.emit(event, payload, (res: Ack) => {
      if (done) return
      done = true
      clearTimeout(timer)
      resolve(res || { success: false })
    })
  })
}

export function ensureGameAuth(): Promise<Ack> {
  const token = getAuthToken()
  if (!token) return Promise.resolve({ success: false, message: 'Please log in to play.' })
  if (!helloPromise) {
    helloPromise = call('game:hello', { token }).then((res) => {
      if (!res.success) helloPromise = null
      return res
    })
  }
  return helloPromise
}

async function authed(event: string, payload: any = {}) {
  const hello = await ensureGameAuth()
  if (!hello.success) return hello
  return call(event, payload)
}

export const quickMatch = (game: ServerGame, seats: number) => authed('game:quick', { game, seats })
export const createTable = (game: ServerGame, seats: number) => authed('game:create', { game, seats })
export const joinByCode = (code: string) => authed('game:join', { code })
export const startTable = (tableId: string) => authed('game:start', { tableId })
export const leaveTable = (tableId: string) => authed('game:leave', { tableId })
export const sendMove = (tableId: string, key: string) => authed('game:move', { tableId, key })
export const sendEmoji = (tableId: string, emoji: string) => authed('game:emoji', { tableId, emoji })
export const resync = () => authed('game:resync')
export const fetchStats = () => authed('game:stats')

export function onGameUpdate(cb: (u: GameUpdate) => void) {
  socket()
  updateSubs.add(cb)
  return () => {
    updateSubs.delete(cb)
  }
}

export function onGameEmoji(cb: (e: { tableId: string; seat: number; emoji: string }) => void) {
  socket()
  emojiSubs.add(cb)
  return () => {
    emojiSubs.delete(cb)
  }
}

export function avatarSrc(url: string | null | undefined) {
  if (!url) return null
  if (url.startsWith('/avatars/')) return import.meta.env.BASE_URL + url.slice(1)
  return normalizeImageUrl(url)
}

export const QUICK_EMOJI = ['😀', '😂', '😎', '😡', '😭', '👍', '👏', '🔥', '❤️', '🎉', '🤔', '💩']
export const QUICK_PHRASES = ['GG', 'Nice move!', 'Hurry up!', 'Oops!']
