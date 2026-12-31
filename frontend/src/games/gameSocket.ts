import { getChatSocket } from '../services/chatSocket'
import { getAuthToken, normalizeImageUrl } from '../services/api'

export type ServerGame = 'ludo' | 'chess' | 'domino' | 'jakaro'
/** domino: normal = up to 4 players, fasuly = 4 players 2 vs 2, fifty = Domino 50 (voice rooms); jakaro also has crazy (jokers, fast) */
export type GameMode = 'normal' | 'fasuly' | 'fifty' | 'crazy'
/** 'game' = Game Center tables, 'room' = tables inside a voice room */
export type GameContext = 'game' | 'room'
export type GameRole = 'player' | 'umpire' | 'viewer'

export interface Watcher {
  userId: string
  name: string
  avatar: string | null
}

export interface ChatMsg {
  id: string
  userId?: string
  name?: string
  avatar?: string | null
  role?: GameRole
  seat?: number
  text: string
  ts: number
  system?: boolean
}

export interface RoomTable {
  tableId: string
  game: ServerGame
  mode: GameMode
  status: 'waiting' | 'playing' | 'finished'
  seatsCount: number
  players: (GamePlayer | null)[]
  umpire: Watcher | null
  viewers: number
  code: string | null
  stake?: number
  createdAt: number
}

export interface GamePlayer {
  seat: number
  userId: string | null
  name: string
  avatar: string | null
  online: boolean
  /** computer player (Domino only) */
  bot?: boolean
  /** surrendered / left the running match */
  left: boolean
  /** warnings given by the umpire */
  warnings?: number
}

export interface GameResult {
  winners: number[]
  draw?: boolean
  reason: string
  rewards: Record<number, number>
  /** seats from first to last place */
  ranking?: number[]
  /** when the same table opens for the next game (null: it does not) */
  nextAt?: number | null
}

export interface GameUpdate {
  tableId: string
  game: ServerGame
  mode?: GameMode
  context?: GameContext
  roomId?: string | null
  umpire?: Watcher | null
  myRole?: GameRole
  myId?: string
  canSpeak?: boolean
  viewers?: number
  viewerList?: Watcher[]
  /** I hand out the seats (umpire, or the player who made the room) */
  canManage?: boolean
  /** during a match: seats that are free for the next game */
  openSeats?: number
  /** viewers who already hold one of those seats */
  nextSeats?: Watcher[]
  code: string | null
  private: boolean
  hostId: string
  status: 'waiting' | 'playing' | 'finished'
  /** seats at the table; during a match the number of players in it */
  seatsCount: number
  /** players needed to start (less than seatsCount: can start before the table is full) */
  minPlayers?: number
  players: (GamePlayer | null)[]
  mySeat: number
  /** every seat is taken: when the match starts */
  startAt?: number | null
  /** unlimited games: seats that agreed to finish the match */
  finishVotes?: number[]
  /** Battle entry fee per player (0 = free) */
  stake?: number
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
const chatSubs = new Set<(e: { tableId: string; msg: ChatMsg }) => void>()
const closedSubs = new Set<(e: { tableId: string; reason: string }) => void>()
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
    s.on('game:chat', (e: any) => chatSubs.forEach((cb) => cb(e)))
    s.on('game:closed', (e: any) => closedSubs.forEach((cb) => cb(e)))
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

/** global matchmaking; a stake makes it a Battle */
export const quickMatch = (game: ServerGame, seats: number, mode: GameMode = 'normal', stake = 0) =>
  authed('game:quick', { game, seats, mode, stake })
/** "Match others": let strangers fill the open seats of my private room */
/** Domino: fill the empty seats with bots and start. */
export const playWithBots = (tableId: string) => authed('game:bots', { tableId })
export const matchOthers = (tableId: string) => authed('game:match', { tableId })
/** round-trip time to the game server in ms (null when it does not answer) */
export async function pingServer(): Promise<number | null> {
  const t0 = performance.now()
  const res = await call('game:ping', {}, 5000)
  return res.success ? Math.round(performance.now() - t0) : null
}
export const createTable = (game: ServerGame, seats: number, mode: GameMode = 'normal', asUmpire = false) =>
  authed('game:create', { game, seats, mode, asUmpire })
/** public Game Center tables that can be watched */
export const listLiveTables = (game?: ServerGame) => authed('game:live:list', { game })
export const watchByCode = (code: string) => authed('game:watch', { code })

// table voice (WebRTC signalling relayed by the game server) ------------------
export interface VoicePeer {
  userId: string
  canSpeak: boolean
  mic: boolean
}
export const voiceJoin = (tableId: string) => authed('game:voice:join', { tableId })
export const voiceLeave = (tableId: string) => call('game:voice:leave', { tableId }, 3000)
export const voiceSignal = (tableId: string, to: string, data: any) => call('game:voice:signal', { tableId, to, data })
export const voiceMic = (tableId: string, on: boolean) => call('game:voice:mic', { tableId, on })

/** subscribe to a raw game-socket event (voice signalling); also fires `connect` on reconnects */
export function onGameEvent(event: string, cb: (e: any) => void) {
  const s = socket()
  s.on(event, cb)
  return () => {
    s.off(event, cb)
  }
}
/** what is behind a room ID or invite link, without joining */
export const lookupRoom = (code: string) => authed('game:lookup', { code })
/** a Battle can only be joined by naming its entry fee */
export const joinByCode = (code: string, stake = 0) => authed('game:join', { code, stake })
/** Unlimited games: agree to finish (or take it back). The highest score wins once everybody agreed. */
export const finishMatch = (tableId: string, cancel = false) => authed('game:finish', { tableId, cancel })
export const startTable = (tableId: string) => authed('game:start', { tableId })
export const leaveTable = (tableId: string) => authed('game:leave', { tableId })
export const sendMove = (tableId: string, key: string) => authed('game:move', { tableId, key })
export const sendEmoji = (tableId: string, emoji: string) => authed('game:emoji', { tableId, emoji })
export const resync = () => authed('game:resync')
export const fetchStats = () => authed('game:stats')

export type UmpireAction = 'start' | 'kick' | 'warn' | 'end' | 'claim' | 'seat' | 'unseat'

// room games ---------------------------------------------------------------
export const createRoomTable = (roomId: string, game: ServerGame, mode: GameMode, asPlayer = false, seats?: number) =>
  authed('game:room:create', { roomId, game, mode, asPlayer, seats })
export const listRoomTables = (roomId: string) => authed('game:room:list', { roomId })
/** take a free seat; for a viewer of a running match: reserve one for the next game (or give it back) */
export const sitAtTable = (tableId: string, cancel = false) => authed('game:sit', { tableId, cancel })
export const watchTable = (tableId: string) => authed('game:watch', { tableId })
export const umpireAction = (tableId: string, action: UmpireAction, seat?: number, userId?: string | null) =>
  authed('game:umpire', { tableId, action, seat, userId })
export const sendTableChat = (tableId: string, text: string) => authed('game:chat', { tableId, text })
export const fetchTableChat = (tableId: string) => authed('game:chat:history', { tableId })

export function onTableChat(cb: (e: { tableId: string; msg: ChatMsg }) => void) {
  socket()
  chatSubs.add(cb)
  return () => {
    chatSubs.delete(cb)
  }
}

export function onTableClosed(cb: (e: { tableId: string; reason: string }) => void) {
  socket()
  closedSubs.add(cb)
  return () => {
    closedSubs.delete(cb)
  }
}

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
