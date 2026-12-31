import React, { useState, useEffect, useRef } from 'react'
import { useTheme } from '../services/themeContext'
import {
  Flame,
  PartyPopper,
  Search,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Plus,
  Crown,
  Gift,
  Send,
  X,
  ChevronLeft,
  Users,
  Lock,
  Sparkles,
  Gamepad2,
  Swords,
  Power,
  Shield,
  MessageSquare,
  Bell,
  Video,
  VideoOff,
  Maximize2,
  PictureInPicture2,
  Settings,
  KeyRound,
  Copy,
  Armchair,
  Eraser,
  MoreVertical,
  Palette,
  Check,
  ChevronRight,
  Share2,
  Ban,
  ClipboardList,
  Smile,
  Menu,
  MessageSquareText,
} from 'lucide-react'
import { RoomGames } from '../games/RoomGames'
import {
  viewAllUsers,
  getAuthToken,
  getStoredAuth,
  normalizeImageUrl,
  createRoomApi,
  viewMyRoomsApi,
  deleteRoomApi,
  addRoomMemberApi,
  removeRoomMemberApi,
  assignRoomGroupLeaderApi,
  muteRoomMemberApi,
  unmuteRoomMemberApi,
  viewAvailableRoomSeatsApi,
  addRoomSeatsApi,
  lockRoomSeatApi,
  unlockRoomSeatApi,
  takeRoomSeatApi,
  muteRoomSeatApi,
  unmuteRoomSeatApi,
  kickMemberFromSeatApi,
  getAllBannersApi,
  viewRoomAudioStageApi,
  viewRoomChatHistoryApi,
  sendRoomMessageApi,
  reactToRoomMessageApi,
  pinRoomMessageApi,
  removeRoomMessageApi,
  resolveRoomVideoApi,
  generateRoomPasswordApi,
  getRoomPasswordApi,
} from '../services/api'
import {
  getChatSocket,
  joinLiveRoom,
  leaveLiveRoom,
  emitRoomMicToggle,
} from '../services/chatSocket'
import { RoomVideoCallView } from '../components/room/RoomVideoCallView'
import { FloatingPipVideo, InlineStageVideo, parseVideoUrl } from '../components/room/FloatingPipVideo'
import {
  SpeakingWaveRing,
  MicEqualizer,
  WorldFloatMarquee,
  EnterRoomBanner,
  RoomRankStrip,
  RoomPkOverlay,
  GiftComboOverlay,
  OnlookersAndChatBar,
  RoomActivitySidebar,
  BackToLastRoomPill,
  RoomSponsorsModal,
  type RoomPkState,
  type RoomRankSponsor,
  type ChatFilterMode,
} from '../components/room/RoomOverlays'
import {
  RoomSettingsModal,
  DEFAULT_ROOM_SETTINGS,
  type RoomSettingsState,
  type AdminRecordEntry,
  type AdminPermissionEntry,
} from '../components/room/RoomSettingsModal'
import {
  StageModeSwitcher,
  AlternateStagePanel,
  RoomMusicPlayerModal,
  GameShellsModal,
  PreJoinPreviewModal,
  type StageMode,
} from '../components/room/RoomStageModes'
import {
  RoomLevelMedalsModal,
  SaluteFullscreenOverlay,
  AdvancedGiftModal,
  ClubActivitiesModal,
} from '../components/room/RoomSocialFeatures'
import {
  SuperPkExtrasPanel,
  RoomLinkModal,
  KickoutOverlay,
  PunishExitDialog,
} from '../components/room/RoomPkAndLink'
import { FlagSA, FlagEG } from '../components/common/SvgIcons'

interface RoomPageProps {
  onJoinRoom?: (roomId: string) => void
  onOpenSearch?: () => void
}

type RoomCategory = 'Recommend' | 'Game' | 'PK' | 'Super Winner'
type MainTab = 'Mine' | 'Explore' | 'Country'

interface DynamicVoiceRoom {
  id: string
  title: string
  subtitle?: string
  hostName: string
  avatarInitial: string
  avatarImage?: string | null
  avatarBg: string
  countryFlag?: React.FC<{ className?: string }>
  pkBadge?: boolean
  tierBadge?: string
  tierColor?: string
  levelTag: string
  listenersCount: number
  isHourlyTop?: boolean
  category: RoomCategory
  isMine?: boolean
  isLocked?: boolean
  pin?: string
  memberIds?: number[]
}

interface SeatMember {
  seatNumber: number
  userId?: number
  name?: string
  avatarImage?: string | null
  avatarInitial?: string
  isHost?: boolean
  isMuted?: boolean
  isSpeaking?: boolean
  isLocked?: boolean
  role?: 'owner' | 'leader' | 'member'
}

interface RoomChatMessage {
  id: string
  sender: string
  text: string
  type: 'chat' | 'system' | 'gift'
  timestamp: string
  isPinned?: boolean
  reactions?: Record<string, string>
}

const ROOM_THEMES: { id: string; name: string; gradient?: string; image?: string }[] = [
  { id: 'default', name: 'Default' },
  { id: 'voice-hall', name: 'Voice Hall', image: '/room-themes/ic_voice_room_bg.webp' },
  { id: 'candy', name: 'Candy', image: '/room-themes/candy_room_bg.webp' },
  { id: 'ninja', name: 'Ninja', image: '/room-themes/ninja_room_bg.webp' },
  { id: 'domino', name: 'Domino', image: '/room-themes/domino_room_bg.webp' },
  { id: 'domino-quick', name: 'Domino Gold', image: '/room-themes/domino_quick_room_bg.webp' },
  { id: 'ludo', name: 'Ludo Arena', image: '/room-themes/battle_ludo_room_bg.webp' },
  { id: 'uno', name: 'UNO Club', image: '/room-themes/uno_room_bg.webp' },
  { id: 'teal-mint', name: 'Teal Mint', gradient: 'linear-gradient(180deg, #14C4DC 0%, #2EDDAA 100%)' },
  { id: 'royal-purple', name: 'Royal', gradient: 'linear-gradient(180deg, #623AF4 0%, #865CFF 100%)' },
  { id: 'orchid-pink', name: 'Orchid', gradient: 'linear-gradient(180deg, #C157FF 0%, #FF62CB 100%)' },
  { id: 'sky-blue', name: 'Sky Blue', gradient: 'linear-gradient(180deg, #00CAFF 0%, #007FFF 100%)' },
  { id: 'amber-gold', name: 'Amber', gradient: 'linear-gradient(180deg, #FFB82C 0%, #FFE443 100%)' },
  { id: 'coral-rose', name: 'Coral', gradient: 'linear-gradient(180deg, #F77062 0%, #FE5196 100%)' },
]

const ROOM_GIFTS = [
  { id: 'rose', name: 'Rose Bouquet', icon: '🌹', coins: 10, tier: 'Basic', category: 'HOT' as const },
  { id: 'ring', name: 'Diamond Ring', icon: '💍', coins: 99, tier: 'CP', category: 'Token' as const },
  { id: 'watch', name: 'Gold Watch', icon: '⌚', coins: 199, tier: 'Bond', category: 'Token' as const },
  { id: 'blindbox', name: 'Blind Box', icon: '🎁', coins: 50, tier: 'Box', category: 'Lucky' as const },
  { id: 'crown', name: 'Royal Crown', icon: '👑', coins: 299, tier: 'Salute Lv.1', category: 'VIP' as const },
  { id: 'rocket', name: 'Space Rocket', icon: '🚀', coins: 500, tier: 'Salute Lv.2', category: 'World' as const },
  { id: 'car', name: 'Hyper Car', icon: '🏎️', coins: 999, tier: 'Salute Lv.3', category: 'World' as const },
  { id: 'trophy', name: 'Champion Cup', icon: '🏆', coins: 1500, tier: 'World Float', category: 'VIP' as const },
]

export const RoomPage: React.FC<RoomPageProps> = ({ onJoinRoom, onOpenSearch }) => {
  const [mainTab, setMainTab] = useState<MainTab>('Explore')
  const [activeFilter, setActiveFilter] = useState<RoomCategory>('Recommend')
  const [rooms, setRooms] = useState<DynamicVoiceRoom[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [toastMsg, setToastMsg] = useState('')

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [newRoomTitle, setNewRoomTitle] = useState('')
  const [newRoomCategory, setNewRoomCategory] = useState<RoomCategory>('Game')
  const [newRoomPin, setNewRoomPin] = useState('')
  const [isGiftsShowcaseOpen, setIsGiftsShowcaseOpen] = useState(false)
  const [isTierModalOpen, setIsTierModalOpen] = useState(false)
  const [isRoomRequestsOpen, setIsRoomRequestsOpen] = useState(false)

  // Active Inside-Room State
  const [activeRoom, setActiveRoom] = useState<DynamicVoiceRoom | null>(null)
  const [seats, setSeats] = useState<SeatMember[]>([])
  const [isMicOn, setIsMicOn] = useState(false)
  const [roomGamesOpen, setRoomGamesOpen] = useState(false)
  const [pipVideoUrl, setPipVideoUrl] = useState<string | null>(null)
  const [pipHiddenLocally, setPipHiddenLocally] = useState(false)
  const [pipMode, setPipMode] = useState<'inline' | 'floating'>('inline')
  const [pipSheetOpen, setPipSheetOpen] = useState(false)
  const [pipUrlInput, setPipUrlInput] = useState('')
  const [pipResolving, setPipResolving] = useState(false)
  const micBtnRef = useRef<HTMLButtonElement>(null)
  const [isCameraOn, setIsCameraOn] = useState(false)
  const [isSpeakerOn, setIsSpeakerOn] = useState(true)
  const [remoteVideoStreams, setRemoteVideoStreams] = useState<Record<string, MediaStream>>({})
  const [expandedVideoPeer, setExpandedVideoPeer] = useState<string | null>(null)
  const [isVideoCallPageOpen, setIsVideoCallPageOpen] = useState(false)
  const [roomMessages, setRoomMessages] = useState<RoomChatMessage[]>([])
  const [roomInput, setRoomInput] = useState('')
  const [isGiftDrawerOpen, setIsGiftDrawerOpen] = useState(false)
  const [floatingGift, setFloatingGift] = useState<{ id?: string; icon: string; name: string; count: number; tier?: string } | null>(null)
  const giftComboTimerRef = useRef<number | null>(null)
  const [lastGiftId, setLastGiftId] = useState<string | null>(null)
  const [lastGiftCount, setLastGiftCount] = useState(0)
  const [marqueeMessage, setMarqueeMessage] = useState<string | null>(null)
  const [enterBanner, setEnterBanner] = useState<{ name: string; badge?: string } | null>(null)
  const [chatFilter, setChatFilter] = useState<ChatFilterMode>('all')
  const [chatExpanded, setChatExpanded] = useState(false)
  const [isSponsorsOpen, setIsSponsorsOpen] = useState(false)
  const [lastRoomMemory, setLastRoomMemory] = useState<DynamicVoiceRoom | null>(null)
  const [roomCoverGradient, setRoomCoverGradient] = useState<string | null>(null)
  const [roomSettings, setRoomSettings] = useState<RoomSettingsState>(DEFAULT_ROOM_SETTINGS)
  const [adminRecords, setAdminRecords] = useState<AdminRecordEntry[]>([])
  const [adminPermsMap, setAdminPermsMap] = useState<Record<number, Omit<AdminPermissionEntry, 'userId' | 'name'>>>({})
  const [roomSponsors, setRoomSponsors] = useState<RoomRankSponsor[]>([
    { name: 'Room Host', coins: 350, tier: 'boss', avatarInitial: 'H' },
    { name: 'Star Player', coins: 180, tier: 'star', avatarInitial: 'S' },
  ])
  const [pkState, setPkState] = useState<RoomPkState>({
    active: false,
    leftScore: 0,
    rightScore: 0,
    leftLabel: 'Blue Team',
    rightLabel: 'Red Team',
    secondsLeft: 180,
    buffLevel: 1,
    result: 'none',
  })
  const [stageMode, setStageMode] = useState<StageMode>('seats')
  const [isMusicPlayerOpen, setIsMusicPlayerOpen] = useState(false)
  const [isGameShellsOpen, setIsGameShellsOpen] = useState(false)
  const [isLevelMedalsOpen, setIsLevelMedalsOpen] = useState(false)
  const [isClubModalOpen, setIsClubModalOpen] = useState(false)
  const [isRoomLinkOpen, setIsRoomLinkOpen] = useState(false)
  const [isPunishExitOpen, setIsPunishExitOpen] = useState(false)
  const [isPlayToolsOpen, setIsPlayToolsOpen] = useState(false)
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false)
  const [saluteOverlay, setSaluteOverlay] = useState<{ level: number; sender: string } | null>(null)
  const [kickoutName, setKickoutName] = useState<string | null>(null)
  const [preJoinRoom, setPreJoinRoom] = useState<DynamicVoiceRoom | null>(null)
  const [selectedSeatForMod, setSelectedSeatForMod] = useState<SeatMember | null>(null)
  const [isMembersModalOpen, setIsMembersModalOpen] = useState(false)
  const [memberSearch, setMemberSearch] = useState('')
  const [isRoomSettingsOpen, setIsRoomSettingsOpen] = useState(false)
  const [isPinModalOpen, setIsPinModalOpen] = useState(false)
  const [roomPinCode, setRoomPinCode] = useState<string | null>(null)
  const [isPinLoading, setIsPinLoading] = useState(false)
  const [isSeatPickerOpen, setIsSeatPickerOpen] = useState(false)
  const [seatsToAdd, setSeatsToAdd] = useState(5)
  const [isAddingSeats, setIsAddingSeats] = useState(false)
  const [confirmKickSeat, setConfirmKickSeat] = useState(false)
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false)
  const [isThemePickerOpen, setIsThemePickerOpen] = useState(false)
  const [roomThemeId, setRoomThemeId] = useState<string>('default')
  const [isRoomSettingsPageOpen, setIsRoomSettingsPageOpen] = useState(false)
  const [isBlacklistOpen, setIsBlacklistOpen] = useState(false)
  const [blacklistTab, setBlacklistTab] = useState<'permanent' | 'temporary'>('permanent')
  const [isAdminRecordsOpen, setIsAdminRecordsOpen] = useState(false)
  const [roomAnnouncement, setRoomAnnouncement] = useState('')
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false)
  const [announcementDraft, setAnnouncementDraft] = useState('')
  const [mutedMemberIds, setMutedMemberIds] = useState<Set<number>>(new Set())
  const [leaderMemberIds, setLeaderMemberIds] = useState<Set<number>>(new Set())
  const [activeMsgMenu, setActiveMsgMenu] = useState<string | null>(null)
  const msgHoldTimerRef = useRef<number | null>(null)
  const [managingRoom, setManagingRoom] = useState<DynamicVoiceRoom | null>(null)
  const roomHoldTimerRef = useRef<number | null>(null)
  const [roomDebugError, setRoomDebugError] = useState<string | null>(null)
  const [allUsersList, setAllUsersList] = useState<any[]>([])
  const [invitedUserIds, setInvitedUserIds] = useState<Set<number>>(new Set())
  const [handledInviteIds, setHandledInviteIds] = useState<Set<string>>(() => {
    try {
      const uid = getStoredAuth()?.user?.id || 'guest'
      const raw = localStorage.getItem(`uada_handled_room_invites_${uid}`)
      const parsed = raw ? JSON.parse(raw) : []
      return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set()
    } catch {
      return new Set()
    }
  })

  const markInviteHandled = (roomId: string) => {
    setHandledInviteIds((prev) => {
      const next = new Set(prev)
      next.add(String(roomId))
      try {
        const uid = myId || getStoredAuth()?.user?.id || 'guest'
        localStorage.setItem(`uada_handled_room_invites_${uid}`, JSON.stringify(Array.from(next)))
      } catch {}
      return next
    })
  }
  const [liveBanner, setLiveBanner] = useState<any | null>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const localStreamRef = useRef<MediaStream | null>(null)
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map())
  const remoteAudiosRef = useRef<Map<string, HTMLAudioElement>>(new Map())
  const myRoomMemberUidRef = useRef<string>('')
  const stageMemberUidsRef = useRef<Set<string>>(new Set())

  const currentUser = getStoredAuth()?.user
  const myName = currentUser?.name || 'Player'
  const myId = currentUser?.id || 0

  const showToast = (msg: string) => {
    setToastMsg(msg)
    setTimeout(() => setToastMsg(''), 2500)
  }

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [roomMessages])

  // Real-Time Live Room Socket & Chat History (/api/roomlive + LiveChatSocket)
  useEffect(() => {
    const roomUid = activeRoom?.id
    if (!roomUid || !roomUid.startsWith('ROOM-')) return

    const socketForPip = getChatSocket()
    const applyPipState = (payload: { room_uid?: string; url?: string | null; started_by?: string | null }) => {
      if (payload?.room_uid && payload.room_uid !== roomUid) return
      const nextUrl = payload?.url ? payload.url.trim() : null
      setPipVideoUrl(nextUrl)
      setPipHiddenLocally(false)
      try {
        if (nextUrl) localStorage.setItem(`uada_room_pip_${roomUid}`, nextUrl)
        else localStorage.removeItem(`uada_room_pip_${roomUid}`)
      } catch { }
      if (nextUrl && payload?.started_by && payload.started_by !== myName) {
        showToast(`${payload.started_by} started a room video`)
      }
    }

    socketForPip.on('room_pip_video_updated', applyPipState)

    const fetchActivePip = () => {
      socketForPip.emit('get_room_pip_video', { room_uid: roomUid }, (ack: any) => {
        if (!ack?.success) return
        const pv = ack.pip_video
        if (pv?.url) {
          applyPipState({ room_uid: roomUid, url: pv.url, started_by: pv.started_by })
        } else {
          setPipVideoUrl(null)
          setPipHiddenLocally(false)
          try {
            localStorage.removeItem(`uada_room_pip_${roomUid}`)
          } catch { }
        }
      })
    }
    fetchActivePip()

    let joinRetryTimer: number | null = null
    const doJoinLive = (retriesLeft = 2) => {
      fetchActivePip()
      joinLiveRoom(roomUid, myId, (ack: any) => {
        if (ack?.success === false && retriesLeft > 0) {
          joinRetryTimer = window.setTimeout(() => doJoinLive(retriesLeft - 1), 1200)
          return
        }
        if (ack?.my_member?.room_member_uid) {
          myRoomMemberUidRef.current = ack.my_member.room_member_uid
        }
        if (ack && 'pip_video' in ack) {
          const pv = ack.pip_video
          if (pv?.url) {
            applyPipState({ room_uid: roomUid, url: pv.url, started_by: pv.started_by })
          } else {
            setPipVideoUrl(null)
            setPipHiddenLocally(false)
            try {
              localStorage.removeItem(`uada_room_pip_${roomUid}`)
            } catch { }
          }
        }
        const stageMembers = ack?.stage?.members || ack?.stage?.seats || []
        if (Array.isArray(stageMembers)) {
          stageMembers.forEach((m: any) => {
            if (m?.room_member_uid && m.room_member_uid !== myRoomMemberUidRef.current) {
              stageMemberUidsRef.current.add(m.room_member_uid)
            }
          })
        }
      })
    }
    doJoinLive()

    const onSocketReconnect = () => doJoinLive(1)
    socketForPip.on('connect', onSocketReconnect)

    const token = getAuthToken()
    if (token) {
      viewRoomChatHistoryApi(roomUid, token)
        .then((res) => {
          const hist = res?.messages || res?.data || []
          if (Array.isArray(hist) && hist.length > 0) {
            const mapped: RoomChatMessage[] = hist
              .filter((m: any) => !(m.message_type === 'system' && /\bjoined\b/i.test(String(m.content || ''))))
              .map((m: any) => ({
                id: String(m.id || m.message_uid || Date.now()),
                sender: m.sender_name || m.user_name || 'Player',
                text: m.content || (m.message_type === 'voice' ? '🎙️ Voice Note' : '📎 Media'),
                type: m.message_type === 'system' ? 'system' : 'chat',
                timestamp: m.created_at
                  ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                  : 'Now',
              }))
            setRoomMessages((prev) => {
              const existingIds = new Set(prev.map((m) => m.id))
              const newOnes = mapped.filter((m: any) => !existingIds.has(m.id))
              return [...newOnes, ...prev]
            })
          }
        })
        .catch(() => { })

      viewRoomAudioStageApi(roomUid, token).catch(() => { })
    }

    const socket = getChatSocket()
    const handleNewRoomMsg = (m: any) => {
      if (m?.room_uid && m.room_uid !== roomUid) return
      const mapped: RoomChatMessage = {
        id: String(m.id || Date.now()),
        sender: m.sender_name || m.user_name || 'Player',
        text: m.content || (m.message_type === 'voice' ? '🎙️ Voice Note' : '📎 Media'),
        type: m.message_type === 'system' ? 'system' : 'chat',
        timestamp: m.created_at
          ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : 'Now',
      }
      setRoomMessages((prev) => {
        if (prev.some((x) => x.id === mapped.id)) return prev
        return [...prev, mapped]
      })
    }

    const handleMemberJoined = (data: any) => {
      if (data?.room_member_uid && data.room_member_uid !== myRoomMemberUidRef.current) {
        stageMemberUidsRef.current.add(data.room_member_uid)
      }
      if (data?.user_id) {
        const joinedId = Number(data.user_id)
        setActiveRoom((prev) => {
          if (!prev) return prev
          const existing = prev.memberIds || []
          if (existing.includes(joinedId)) return prev
          return {
            ...prev,
            memberIds: [...existing, joinedId],
            listenersCount: Math.max(prev.listenersCount, existing.length + 1),
          }
        })
      }
    }

    const handleMicChanged = (data: { user_id?: number; is_mic_on?: boolean }) => {
      if (!data?.user_id) return
      setSeats((prev) =>
        prev.map((s) =>
          Number(s.userId) === Number(data.user_id)
            ? { ...s, isMuted: !data.is_mic_on, isSpeaking: Boolean(data.is_mic_on) }
            : s
        )
      )
    }

    const handleMemberSpeaking = (data: { user_id?: number; is_speaking?: boolean }) => {
      if (!data?.user_id) return
      setSeats((prev) =>
        prev.map((s) =>
          Number(s.userId) === Number(data.user_id)
            ? { ...s, isSpeaking: Boolean(data.is_speaking) }
            : s
        )
      )
    }

    const createPeer = (peerUid: string) => {
      const existing = peerConnectionsRef.current.get(peerUid)
      if (existing) return existing

      const pc = new RTCPeerConnection({
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' },
        ],
      })

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          pc.addTrack(track, localStreamRef.current!)
        })
      }

      pc.onicecandidate = (e) => {
        if (e.candidate) {
          socket.emit('room_ice_candidate', {
            room_uid: roomUid,
            from_member_uid: myRoomMemberUidRef.current || String(myId),
            to_member_uid: peerUid,
            candidate: e.candidate,
          })
        }
      }

      pc.ontrack = (e) => {
        const [remoteStream] = e.streams
        if (!remoteStream) return
        let audio = remoteAudiosRef.current.get(peerUid)
        if (!audio) {
          audio = new Audio()
          audio.autoplay = true
          remoteAudiosRef.current.set(peerUid, audio)
        }
        audio.srcObject = remoteStream
        audio.muted = !isSpeakerOn
        audio.play().catch(() => { })
        if (remoteStream.getVideoTracks().length > 0) {
          setRemoteVideoStreams((prev) => ({ ...prev, [peerUid]: remoteStream }))
        }
      }

      peerConnectionsRef.current.set(peerUid, pc)
      return pc
    }

    const handleAudioOffer = async (data: { from_member_uid: string; offer: RTCSessionDescriptionInit }) => {
      try {
        const pc = createPeer(String(data.from_member_uid))
        await pc.setRemoteDescription(new RTCSessionDescription(data.offer))
        const answer = await pc.createAnswer()
        await pc.setLocalDescription(answer)
        socket.emit('room_audio_answer', {
          room_uid: roomUid,
          from_member_uid: myRoomMemberUidRef.current || String(myId),
          to_member_uid: String(data.from_member_uid),
          answer,
        })
      } catch (err) {
        console.debug('WebRTC offer error:', err)
      }
    }

    const handleAudioAnswer = async (data: { from_member_uid: string; answer: RTCSessionDescriptionInit }) => {
      try {
        const pc = peerConnectionsRef.current.get(String(data.from_member_uid))
        if (pc) {
          await pc.setRemoteDescription(new RTCSessionDescription(data.answer))
        }
      } catch (err) {
        console.debug('WebRTC answer error:', err)
      }
    }

    const handleIceCandidate = async (data: { from_member_uid: string; candidate: RTCIceCandidateInit }) => {
      try {
        const pc = peerConnectionsRef.current.get(String(data.from_member_uid))
        if (pc && data.candidate) {
          await pc.addIceCandidate(new RTCIceCandidate(data.candidate))
        }
      } catch { }
    }

    socket.on('new_room_message', handleNewRoomMsg)
    socket.on('room_member_joined_live', handleMemberJoined)
    socket.on('room_member_mic_changed', handleMicChanged)
    socket.on('room_member_speaking', handleMemberSpeaking)
    socket.on('room_audio_offer', handleAudioOffer)
    socket.on('room_audio_answer', handleAudioAnswer)
    socket.on('room_ice_candidate', handleIceCandidate)

    return () => {
      if (joinRetryTimer) window.clearTimeout(joinRetryTimer)
      leaveLiveRoom(roomUid)
      socketForPip.off('room_pip_video_updated', applyPipState)
      socketForPip.off('connect', onSocketReconnect)
      socket.off('new_room_message', handleNewRoomMsg)
      socket.off('room_member_joined_live', handleMemberJoined)
      socket.off('room_member_mic_changed', handleMicChanged)
      socket.off('room_member_speaking', handleMemberSpeaking)
      socket.off('room_audio_offer', handleAudioOffer)
      socket.off('room_audio_answer', handleAudioAnswer)
      socket.off('room_ice_candidate', handleIceCandidate)
      peerConnectionsRef.current.forEach((pc) => pc.close())
      peerConnectionsRef.current.clear()
      remoteAudiosRef.current.forEach((a) => {
        a.pause()
        a.srcObject = null
      })
      remoteAudiosRef.current.clear()
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop())
        localStreamRef.current = null
      }
    }
  }, [activeRoom?.id, myId])

  // Fetch real rooms & banners from backend database (with 6s live refresh)
  useEffect(() => {
    const token = getAuthToken()
    if (!token) {
      setIsLoading(false)
      return
    }

    const mapRooms = (roomsRes: any): DynamicVoiceRoom[] => {
      const backendRoomsRaw = roomsRes?.rooms || roomsRes?.data || []
      if (!Array.isArray(backendRoomsRaw)) return []
      return backendRoomsRaw.map((r: any, idx: number) => {
        const isHost = Number(r.user_id) === Number(myId)
        return {
          id: r.room_uid || `room-${r.id || idx}`,
          title: r.room_name || r.title || `Room #${r.room_uid || r.id}`,
          subtitle: isHost
            ? `Room #${r.room_uid || r.id} • Host: You`
            : `Room #${r.room_uid || r.id} • Invited`,
          hostName: isHost ? myName : 'Host',
          avatarInitial: (r.room_name || 'R').charAt(0).toUpperCase(),
          avatarImage: normalizeImageUrl(r.room_image || null),
          avatarBg: isHost
            ? 'bg-gradient-to-tr from-emerald-800 to-teal-900'
            : 'bg-gradient-to-tr from-indigo-800 to-purple-900',
          countryFlag: FlagSA,
          pkBadge: r.category === 'PK',
          tierBadge: isHost ? 'Legend' : 'Member',
          tierColor: isHost
            ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-amber-950'
            : 'bg-teal-400 text-[#04241d]',
          levelTag: `Lv.${r.room_level || 1}`,
          listenersCount: Array.isArray(r.members) ? Math.max(1, r.members.length) : 1,
          isHourlyTop: false,
          category: (r.category as RoomCategory) || 'Game',
          isMine: isHost,
          memberIds: Array.isArray(r.members) ? r.members.map((m: any) => Number(m)) : [],
        }
      })
    }

    Promise.all([
      viewAllUsers(token).catch(() => ({ users: [] })),
      viewMyRoomsApi(token).catch(() => ({ rooms: [], data: [] })),
      getAllBannersApi(token).catch(() => ({ banners: [], data: [] })),
    ])
      .then(([usersRes, myRoomsRes, bannersRes]) => {
        const bannersArr = bannersRes?.banners || bannersRes?.data || []
        if (Array.isArray(bannersArr) && bannersArr.length > 0) {
          setLiveBanner(bannersArr[0])
        }
        if (usersRes?.users && Array.isArray(usersRes.users)) {
          setAllUsersList(usersRes.users)
        }
        setRooms(mapRooms(myRoomsRes))
      })
      .catch((err) => {
        console.debug('Failed to fetch rooms from backend:', err.message)
      })
      .finally(() => {
        setIsLoading(false)
      })

    const roomPoll = setInterval(() => {
      const t = getAuthToken()
      if (!t) return
      viewMyRoomsApi(t)
        .then((res) => setRooms(mapRooms(res)))
        .catch(() => { })
    }, 6000)

    return () => clearInterval(roomPoll)
  }, [myId])

  useEffect(() => {
    if (rooms.length === 0) return
    try {
      const targetUid = sessionStorage.getItem('open_room_uid')
      if (targetUid) {
        const match = rooms.find((r) => r.id === targetUid)
        if (match) {
          sessionStorage.removeItem('open_room_uid')
          handleEnterRoom(match)
        }
      }
    } catch { }
  }, [rooms])

  useEffect(() => {
    if (!activeRoom?.id || !activeRoom.id.startsWith('ROOM-')) return
    const token = getAuthToken()
    if (!token) return
    const syncStage = () => {
      viewRoomAudioStageApi(activeRoom.id, token)
        .then((res: any) => {
          const stageSeats =
            res?.members ||
            res?.stage?.members ||
            res?.data?.members ||
            res?.seats ||
            res?.data?.seats ||
            res?.stage?.seats ||
            []
          if (!Array.isArray(stageSeats) || stageSeats.length === 0) return
          const stageRoom = res?.stage?.room || res?.room || res?.data?.room || res?.stage || {}
          const lockedArr: number[] = Array.isArray(stageRoom?.locked_seats)
            ? stageRoom.locked_seats.map(Number)
            : []
          const mutedSeatsArr: number[] = Array.isArray(stageRoom?.muted_seats)
            ? stageRoom.muted_seats.map(Number)
            : []
          const mutedMembersArr: string[] = Array.isArray(stageRoom?.muted_members)
            ? stageRoom.muted_members.map(String)
            : []
          setMutedMemberIds(new Set(mutedMembersArr.map(Number).filter((n) => Number.isFinite(n) && n > 0)))
          const leaderIdsFromStage = new Set<number>()
          stageSeats.forEach((st: any) => {
            const uid = Number(st?.user_id || 0)
            if (uid > 0 && st?.group_role === 'group_leader') {
              leaderIdsFromStage.add(uid)
            }
          })
          setLeaderMemberIds(leaderIdsFromStage)

          try {
            localStorage.setItem(
              `uada_room_state_${activeRoom.id}`,
              JSON.stringify({ lockedArr, mutedSeatsArr, mutedMembersArr })
            )
          } catch {}

          setSeats((prev) =>
            prev.map((s) => {
              const match = stageSeats.find(
                (st: any) => Number(st.seat_no || st.seat_number) === s.seatNumber
              )
              const seatLocked = lockedArr.includes(s.seatNumber) || Boolean(match?.is_locked)
              const seatMutedFromRoom = mutedSeatsArr.includes(s.seatNumber)
              if (match && (match.user_id || match.member_name || match.user_name || match.name)) {
                const uid = Number(match.user_id || 0)
                const isMemberServerMuted =
                  match.mic_allowed === false ||
                  seatMutedFromRoom ||
                  mutedMembersArr.includes(String(uid))
                if (uid === Number(myId) && myId !== 0 && isMemberServerMuted) {
                  setIsMicOn((cur) => (cur ? false : cur))
                  localStreamRef.current?.getAudioTracks().forEach((t) => (t.enabled = false))
                }
                const dirUser = allUsersList.find((u) => Number(u.id) === uid)
                const name =
                  match.member_name ||
                  match.user_name ||
                  match.name ||
                  match.username ||
                  dirUser?.name ||
                  `User ${uid}`
                const isActualHost =
                  (activeRoom.hostId && uid === Number(activeRoom.hostId)) ||
                  Boolean(match.is_host)
                return {
                  seatNumber: s.seatNumber,
                  userId: uid || undefined,
                  name,
                  avatarInitial: name.charAt(0).toUpperCase(),
                  avatarImage: normalizeImageUrl(
                    match.member_image ||
                    match.profile_image ||
                    dirUser?.profile_image ||
                    (uid === Number(myId) && myId !== 0 ? currentUser?.profile_image : null)
                  ),
                  isHost: isActualHost || match.group_role === 'group_leader',
                  role: isActualHost ? 'owner' : match.group_role === 'group_leader' ? 'leader' : 'member',
                  isLocked: seatLocked,
                  isMuted:
                    uid === Number(myId) && myId !== 0
                      ? isMemberServerMuted || !isMicOn
                      : isMemberServerMuted,
                  isSpeaking:
                    uid === Number(myId) && myId !== 0
                      ? !isMemberServerMuted && isMicOn
                      : !isMemberServerMuted && Boolean(s.isSpeaking),
                }
              }
              return {
                seatNumber: s.seatNumber,
                isLocked: seatLocked,
                isMuted: seatMutedFromRoom,
              }
            })
          )
        })
        .catch((err: any) => {
          setRoomDebugError(`Stage sync error: ${err?.message || 'Unknown error'}`)
        })
    }
    const timer = window.setInterval(syncStage, 3000)
    return () => window.clearInterval(timer)
  }, [activeRoom?.id, myId, isMicOn])

  useEffect(() => {
    if (!activeRoom?.id) return
    setSeats((prev) =>
      prev.map((s) =>
        (Number(s.userId) === Number(myId) && myId !== 0) || s.name === myName
          ? { ...s, isMuted: !isMicOn, isSpeaking: isMicOn }
          : s
      )
    )
  }, [isMicOn, activeRoom?.id])

  useEffect(() => {
    if (!activeRoom?.id || seats.length === 0) return
    try {
      localStorage.setItem(`uada_room_seats_${activeRoom.id}`, JSON.stringify(seats))
    } catch {}
  }, [seats, activeRoom?.id])

  useEffect(() => {
    if (!activeRoom?.id || roomMessages.length === 0) return
    try {
      localStorage.setItem(`uada_room_msgs_${activeRoom.id}`, JSON.stringify(roomMessages.slice(-100)))
    } catch {}
  }, [roomMessages, activeRoom?.id])

  // Enter a Room & initialize 8-seat stage + welcome chat + backend member/seat sync
  const handleEnterRoom = (room: DynamicVoiceRoom) => {
    setActiveRoom(room)
    setIsMicOn(room.isMine || false)
    setIsSpeakerOn(true)
    setInvitedUserIds(new Set(room.memberIds || []))
    try {
      setRoomThemeId(localStorage.getItem(`uada_room_theme_${room.id}`) || 'default')
    } catch {
      setRoomThemeId('default')
    }

    const token = getAuthToken()
    if (token && room.id.startsWith('ROOM-')) {
      addRoomMemberApi(room.id, myId, token).catch(() => { })
      viewRoomAudioStageApi(room.id, token)
        .then((res: any) => {
          const stageSeats =
            res?.stage?.members ||
            res?.members ||
            res?.data?.members ||
            res?.seats ||
            res?.data?.seats ||
            res?.stage?.seats ||
            []
          const stageRoom = res?.stage?.room || res?.room || res?.data?.room || res?.stage || {}
          const lockedArr: number[] = Array.isArray(stageRoom?.locked_seats)
            ? stageRoom.locked_seats.map(Number)
            : []
          const mutedSeatsArr: number[] = Array.isArray(stageRoom?.muted_seats)
            ? stageRoom.muted_seats.map(Number)
            : []
          const mutedMembersArr: string[] = Array.isArray(stageRoom?.muted_members)
            ? stageRoom.muted_members.map(String)
            : []
          setMutedMemberIds(new Set(mutedMembersArr.map(Number).filter((n) => Number.isFinite(n) && n > 0)))
          const leaderIdsFromStage = new Set<number>()
          stageSeats.forEach((st: any) => {
            const uid = Number(st?.user_id || 0)
            if (uid > 0 && st?.group_role === 'group_leader') {
              leaderIdsFromStage.add(uid)
            }
          })
          setLeaderMemberIds(leaderIdsFromStage)

          try {
            localStorage.setItem(
              `uada_room_state_${room.id}`,
              JSON.stringify({ lockedArr, mutedSeatsArr, mutedMembersArr })
            )
          } catch {}

          if (Array.isArray(stageSeats) && stageSeats.length > 0) {
            setSeats((prev) =>
              prev.map((s) => {
                const match = stageSeats.find(
                  (st: any) => Number(st.seat_no || st.seat_number) === s.seatNumber
                )
                const seatLocked = lockedArr.includes(s.seatNumber) || Boolean(match?.is_locked)
                const seatMutedFromRoom = mutedSeatsArr.includes(s.seatNumber)
                if (match && (match.user_id || match.member_name || match.user_name || match.name)) {
                  const uid = Number(match.user_id || 0)
                  const isMemberServerMuted =
                    match.mic_allowed === false ||
                    seatMutedFromRoom ||
                    mutedMembersArr.includes(String(uid))
                  if (uid === Number(myId) && myId !== 0 && isMemberServerMuted) {
                    setIsMicOn(false)
                    localStreamRef.current?.getAudioTracks().forEach((t) => (t.enabled = false))
                  }
                  const dirUser = allUsersList.find((u) => Number(u.id) === uid)
                  const name =
                    match.member_name ||
                    match.user_name ||
                    match.name ||
                    match.username ||
                    dirUser?.name ||
                    `User ${uid}`
                  return {
                    seatNumber: s.seatNumber,
                    userId: uid || undefined,
                    name,
                    avatarInitial: name.charAt(0).toUpperCase(),
                    avatarImage: normalizeImageUrl(
                    match.member_image ||
                    match.profile_image ||
                    dirUser?.profile_image ||
                    (uid === Number(myId) && myId !== 0 ? currentUser?.profile_image : null)
                  ),
                    isHost:
                      (room.hostId && uid === Number(room.hostId)) ||
                      match.group_role === 'group_leader' ||
                      Boolean(match.is_host),
                    isLocked: seatLocked,
                    isMuted: isMemberServerMuted,
                    isSpeaking: false,
                  }
                }
                return {
                  seatNumber: s.seatNumber,
                  isLocked: seatLocked,
                  isMuted: seatMutedFromRoom,
                }
              })
            )
          }
        })
        .catch(() => { })
    }

    const otherMemberIds = (room.memberIds || []).filter((id) => Number(id) !== Number(myId))
    const initialSeats: SeatMember[] = Array.from({ length: 12 }, (_, idx) => {
      if (idx === 0) {
        return {
          seatNumber: 1,
          name: room.hostName,
          avatarImage: room.avatarImage,
          avatarInitial: room.avatarInitial,
          isHost: true,
          isMuted: false,
          isSpeaking: true,
        }
      }
      const memberId = otherMemberIds[idx - 1]
      if (memberId) {
        const matchedUser = allUsersList.find((u) => Number(u.id) === Number(memberId))
        const memberName = matchedUser?.name || `Player #${memberId}`
        return {
          seatNumber: idx + 1,
          userId: Number(memberId),
          name: memberName,
          avatarImage: normalizeImageUrl(matchedUser?.profile_image),
          avatarInitial: memberName.charAt(0).toUpperCase(),
          isMuted: true,
          isSpeaking: false,
        }
      }
      return { seatNumber: idx + 1 }
    })

    let cachedSeats: SeatMember[] = []
    try {
      const rawSeats = localStorage.getItem(`uada_room_seats_${room.id}`)
      if (rawSeats) {
        const parsed = JSON.parse(rawSeats)
        if (Array.isArray(parsed) && parsed.length === 12) cachedSeats = parsed
      }
    } catch {}
    setSeats(cachedSeats.length > 0 ? cachedSeats : initialSeats)
    let savedMsgs: RoomChatMessage[] = []
    try {
      const raw = localStorage.getItem(`uada_room_msgs_${room.id}`)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) savedMsgs = parsed
      }
    } catch {}
    if (savedMsgs.length > 0) {
      setRoomMessages(
        savedMsgs.filter((m) => !(m.type === 'system' && /\bjoined\b/i.test(m.text || '')))
      )
    } else {
      setRoomMessages([])
    }

    if (onJoinRoom) {
      onJoinRoom(room.id)
    }
  }

  // Create a new Room via /api/rooms/create
  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newRoomTitle.trim()) {
      showToast('Please enter a room title')
      return
    }

    const token = getAuthToken()
    let roomUid = `ROOM-${Math.floor(100000 + Math.random() * 900000)}`

    if (token) {
      try {
        const res = await createRoomApi(
          {
            room_name: newRoomTitle.trim(),
            category: newRoomCategory,
            pin: newRoomPin.trim() || undefined,
          },
          token
        )
        roomUid = res?.room?.room_uid || res?.data?.room_uid || res?.room_uid || roomUid
      } catch (err: any) {
        console.debug('Backend room create fallback:', err.message)
      }
    }

    const created: DynamicVoiceRoom = {
      id: roomUid,
      title: newRoomTitle.trim(),
      subtitle: `Host: ${myName} • Live Voice`,
      hostName: myName,
      avatarInitial: myName.charAt(0).toUpperCase(),
      avatarImage: normalizeImageUrl(currentUser?.profile_image),
      avatarBg: 'bg-gradient-to-tr from-emerald-700 to-teal-900',
      countryFlag: FlagSA,
      pkBadge: newRoomCategory === 'PK',
      tierBadge: 'Legend',
      tierColor: 'bg-gradient-to-r from-amber-400 to-yellow-500 text-amber-950',
      levelTag: `Lv.${currentUser?.age || 25}`,
      listenersCount: 1,
      category: newRoomCategory,
      isMine: true,
      isLocked: Boolean(newRoomPin.trim()),
      pin: newRoomPin.trim() || undefined,
    }

    setRooms((prev) => [created, ...prev])
    setIsCreateModalOpen(false)
    setNewRoomTitle('')
    setNewRoomPin('')
    handleEnterRoom(created)
    showToast('Room created & live! 🎙️')
  }

  // Take or leave a mic seat (or open Host / Leader Seat Moderation Sheet)
  const handleSeatClick = (seat: SeatMember) => {
    const canModerate = Boolean(activeRoom?.isMine || (myId !== 0 && leaderMemberIds.has(myId)))
    const isTargetOwner = seat.role === 'owner' || (Boolean(seat.isHost) && seat.role !== 'leader')
    if (canModerate && !isTargetOwner) {
      setConfirmKickSeat(false)
      setSelectedSeatForMod(seat)
      return
    }

    if (seat.isLocked) {
      showToast(`Seat #${seat.seatNumber} is locked 🔒`)
      return
    }

    if (seat.isHost && !activeRoom?.isMine) {
      showToast('This seat is reserved for the Room Host')
      return
    }

    const alreadySeated = seats.find((s) => s.userId === myId && myId !== 0)
    if (seat.userId === myId && myId !== 0) {
      // Leave seat (persist to backend so 3s stage sync doesn't snap the user back)
      const prevSeatSnapshot = { ...seat }
      setSeats((prev) =>
        prev.map((s) => (s.seatNumber === seat.seatNumber ? { seatNumber: s.seatNumber } : s))
      )
      setIsMicOn(false)
      const token = getAuthToken()
      if (token && activeRoom?.id?.startsWith('ROOM-')) {
        kickMemberFromSeatApi(activeRoom.id, myId, token)
          .then(() => {
            showToast(`Left Seat #${seat.seatNumber}`)
          })
          .catch((err: any) => {
            setSeats((prev) =>
              prev.map((s) => (s.seatNumber === prevSeatSnapshot.seatNumber ? prevSeatSnapshot : s))
            )
            const msg = err?.message || 'Failed to leave seat'
            setRoomDebugError(`Leave seat #${seat.seatNumber} failed: ${msg}`)
            showToast(msg)
          })
      } else {
        showToast(`Left Seat #${seat.seatNumber}`)
      }
      return
    }

    if (seat.name && seat.userId !== myId) {
      showToast(`Seat #${seat.seatNumber} is occupied by ${seat.name}`)
      return
    }

    // Move or sit down
    const token = getAuthToken()
    if (token && activeRoom?.id?.startsWith('ROOM-')) {
      takeRoomSeatApi(activeRoom.id, seat.seatNumber, token).catch((err: any) => {
        setRoomDebugError(`Take seat #${seat.seatNumber} failed: ${err?.message || 'Unknown error'}`)
      })
    }
    setSeats((prev) =>
      prev.map((s) => {
        if (alreadySeated && s.seatNumber === alreadySeated.seatNumber) {
          return { seatNumber: s.seatNumber }
        }
        if (s.seatNumber === seat.seatNumber) {
          return {
            seatNumber: s.seatNumber,
            userId: myId || 999,
            name: myName,
            avatarImage: normalizeImageUrl(currentUser?.profile_image),
            avatarInitial: myName.charAt(0).toUpperCase(),
            isHost: seat.isHost,
            isMuted: !isMicOn,
            isSpeaking: isMicOn,
          }
        }
        return s
      })
    )
    setIsMicOn(true)
    showToast(`Joined Seat #${seat.seatNumber} 🎙️`)
  }

  // Send chat message inside room (/api/roomlive/:roomUid/send)
  const handleSendRoomMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!roomInput.trim()) return

    const content = roomInput.trim()
    setRoomInput('')

    const token = getAuthToken()
    if (token && activeRoom?.id?.startsWith('ROOM-')) {
      try {
        const res = await sendRoomMessageApi(activeRoom.id, { message_type: 'text', content }, token)
        const saved = res?.data || res?.message
        if (saved?.id) {
          setRoomMessages((prev) => {
            if (prev.some((x) => x.id === String(saved.id))) return prev
            return [
              ...prev,
              {
                id: String(saved.id),
                sender: myName,
                text: content,
                type: 'chat',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              },
            ]
          })
          return
        }
      } catch (err: any) {
        console.debug('Room message send fallback:', err.message)
      }
    }

    const msg: RoomChatMessage = {
      id: `msg-${Date.now()}`,
      sender: myName,
      text: content,
      type: 'chat',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setRoomMessages((prev) => [...prev, msg])
  }

  // Log an action into Admin Records
  const logAdminAction = (action: string) => {
    setAdminRecords((prev) => [
      {
        id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        actor: myName,
        action,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev.slice(0, 49),
    ])
  }

  // PK countdown timer
  useEffect(() => {
    if (!pkState.active || pkState.result !== 'none') return
    const timer = window.setInterval(() => {
      setPkState((prev) => {
        if (!prev.active || prev.result !== 'none') return prev
        if (prev.secondsLeft <= 1) {
          const result: RoomPkState['result'] =
            prev.leftScore > prev.rightScore ? 'left' : prev.rightScore > prev.leftScore ? 'right' : 'draw'
          setMarqueeMessage(
            result === 'draw'
              ? `PK ended in a draw (${prev.leftScore} - ${prev.rightScore})!`
              : `🏆 ${result === 'left' ? prev.leftLabel : prev.rightLabel} won the PK (${prev.leftScore} - ${prev.rightScore})!`
          )
          return { ...prev, secondsLeft: 0, result }
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 }
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [pkState.active, pkState.result])

  // Show sliding enter-room banner when entering a room
  useEffect(() => {
    if (!activeRoom?.id) return
    setEnterBanner({ name: myName, badge: activeRoom.isMine ? 'HOST' : 'VIP' })
    const t = window.setTimeout(() => setEnterBanner(null), 3500)
    return () => window.clearTimeout(t)
  }, [activeRoom?.id, myName])

  // Send gift inside room with combo counter, quantity, sponsors update & world-float marquee
  const handleSendGift = (gift: (typeof ROOM_GIFTS)[0], qty = 1, recipient?: string) => {
    const nextCount = lastGiftId === gift.id ? lastGiftCount + qty : qty
    setLastGiftId(gift.id)
    setLastGiftCount(nextCount)
    setFloatingGift({ id: gift.id, icon: gift.icon, name: gift.name, count: nextCount, tier: gift.tier })
    if (giftComboTimerRef.current) window.clearTimeout(giftComboTimerRef.current)
    giftComboTimerRef.current = window.setTimeout(() => {
      setFloatingGift(null)
      setLastGiftId(null)
      setLastGiftCount(0)
    }, 2200)

    const totalCoins = gift.coins * qty
    if (totalCoins >= 500) {
      setMarqueeMessage(`${myName} sent ${gift.icon} ${gift.name} x${nextCount} in ${activeRoom?.title || 'Room'}!`)
    }

    setRoomSponsors((prev) => {
      const idx = prev.findIndex((s) => s.name === myName)
      const updated =
        idx >= 0
          ? prev.map((s, i) => (i === idx ? { ...s, coins: s.coins + totalCoins } : s))
          : [...prev, { name: myName, coins: totalCoins, tier: totalCoins >= 500 ? 'boss' : 'star', avatarInitial: myName[0]?.toUpperCase() || 'P' }]
      return updated.sort((a, b) => b.coins - a.coins)
    })

    const msg: RoomChatMessage = {
      id: `gift-${Date.now()}-${nextCount}`,
      sender: myName,
      text: `sent ${gift.icon} ${gift.name}${qty > 1 ? ` x${qty}` : ''} (${totalCoins} coins) to ${recipient || activeRoom?.hostName || 'the room'}!`,
      type: 'gift',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setRoomMessages((prev) => [...prev, msg])
  }

  const triggerSalute = (level: number) => {
    if (!roomSettings.saluteAutoLaunch) return
    setSaluteOverlay({ level, sender: myName })
    window.setTimeout(() => setSaluteOverlay(null), 2600)
  }

  const triggerKickout = (name: string) => {
    setKickoutName(name)
    window.setTimeout(() => setKickoutName(null), 2200)
  }

  // Keep PiP state cleared when leaving a room
  useEffect(() => {
    if (!activeRoom?.id) {
      setPipVideoUrl(null)
      setPipHiddenLocally(false)
    }
  }, [activeRoom?.id])

  const emitPipVideo = (url: string | null) => {
    if (!activeRoom?.id) return
    const socket = getChatSocket()
    socket?.emit(
      'set_room_pip_video',
      {
        room_uid: activeRoom.id,
        url,
        started_by: myName,
      },
      (ack: any) => {
        if (ack && ack.success === false) {
          setRoomDebugError(`PiP sync failed: ${ack.message || 'Unknown error'}`)
        }
      }
    )
  }

  // Filtered rooms based on MainTab and Category
  const filteredRooms = rooms.filter((r) => {
    if (mainTab === 'Mine' && !r.isMine) return false
    if (activeFilter !== 'Recommend' && r.category !== activeFilter) return false
    return true
  })

  const { isDark } = useTheme()
  return (
    <div className="relative w-full max-w-[471px] mx-auto select-none bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen pb-6 transition-colors duration-200">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[100] bg-[#1D1D1F]/90 text-white backdrop-blur-md px-4 py-2 rounded-full font-medium text-xs shadow-lg animate-fade-in">
          {toastMsg}
        </div>
      )}

      {/* Top Bar with Tabs and Quick Actions */}
      <div
        className={`px-5 pt-4 pb-3.5 flex items-center justify-between gap-3 border-b transition-colors duration-200 ${isDark ? 'border-emerald-950/60 bg-[#07241C]/95' : 'border-white/60 bg-[#EBF0F5]/95 backdrop-blur-md'
          }`}
      >
        {/* Main Tabs */}
        <div className="flex items-center gap-4 text-xs sm:text-sm font-bold shrink-0">
          {(['Mine', 'Explore', 'Country'] as const).map((tab) => {
            const isActive = mainTab === tab
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setMainTab(tab)}
                className={`relative pb-1 transition-colors cursor-pointer whitespace-nowrap ${isActive
                    ? 'text-[var(--text-primary)] font-black text-sm sm:text-base'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
              >
                {tab}
                {isActive && (
                  <span className="absolute -bottom-1.5 inset-x-0 h-0.5 bg-[var(--accent)] rounded-full" />
                )}
              </button>
            )
          })}
        </div>

        {/* Right Action Icons: Room Requests, Create Room, News, Party, Search */}
        <div className="flex items-center gap-2.5 shrink-0">
          {(() => {
            const invitedCount = rooms.filter((r) => !r.isMine && !handledInviteIds.has(r.id)).length
            return (
              <button
                type="button"
                onClick={() => setIsRoomRequestsOpen(true)}
                className="neu-btn relative text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-full p-1.5 cursor-pointer"
                title="Room Requests & Invites"
              >
                <Bell className="w-4 h-4" />
                {invitedCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-3.5 h-3.5 px-1 bg-rose-500 text-white text-[9px] font-black rounded-full flex items-center justify-center">
                    {invitedCount}
                  </span>
                )}
              </button>
            )
          })()}

          <button
            type="button"
            onClick={onOpenSearch}
            className="neu-btn w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
            title="Search Rooms"
          >
            <Search className="w-4 h-4 stroke-[2.2]" />
          </button>
        </div>
      </div>

      {/* Long-Press Manage Room Bottom Sheet */}
      {managingRoom && (
        <div
          className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-end justify-center p-3 animate-fade-in"
          onClick={() => setManagingRoom(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] bg-[var(--bg-primary)] text-[var(--text-primary)] border border-black/10 dark:border-white/10 rounded-3xl p-4 space-y-2.5 shadow-2xl animate-slide-up"
          >
            <div className="w-10 h-1 rounded-full bg-[var(--text-muted)]/30 mx-auto mb-1" />
            <div className="flex items-center justify-between px-1 pb-2 border-b border-black/5 dark:border-white/10">
              <div>
                <h3 className="text-sm font-black">{managingRoom.title}</h3>
                <p className="text-[11px] text-[var(--text-muted)] font-mono">{managingRoom.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setManagingRoom(null)}
                className="neu-btn w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const r = managingRoom
                setManagingRoom(null)
                handleEnterRoom(r)
              }}
              className="neu-card w-full rounded-2xl px-4 py-3 text-left text-xs font-bold text-[var(--text-primary)] cursor-pointer"
            >
              Enter Room
            </button>

            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(managingRoom.id).catch(() => {})
                showToast(`Copied ${managingRoom.id}`)
                setManagingRoom(null)
              }}
              className="neu-card w-full rounded-2xl px-4 py-3 text-left text-xs font-bold text-[var(--text-primary)] cursor-pointer"
            >
              Copy Room ID
            </button>

            {!managingRoom.isMine ? (
              <button
                type="button"
                onClick={async () => {
                  const token = getAuthToken()
                  if (token && managingRoom.id.startsWith('ROOM-')) {
                    await removeRoomMemberApi(managingRoom.id, myId, token).catch(() => {})
                  }
                  setRooms((prev) => prev.filter((r) => r.id !== managingRoom.id))
                  showToast('Left room')
                  setManagingRoom(null)
                }}
                className="neu-card w-full rounded-2xl px-4 py-3 text-left text-xs font-bold text-rose-500 cursor-pointer"
              >
                Leave Room
              </button>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  const token = getAuthToken()
                  if (token && managingRoom.id.startsWith('ROOM-')) {
                    await deleteRoomApi(managingRoom.id, token).catch(() => {})
                  }
                  setRooms((prev) => prev.filter((r) => r.id !== managingRoom.id))
                  showToast('Room deleted')
                  setManagingRoom(null)
                }}
                className="neu-card w-full rounded-2xl px-4 py-3 text-left text-xs font-bold text-rose-500 cursor-pointer"
              >
                Delete Room
              </button>
            )}
          </div>
        </div>
      )}

      {/* Floating "Back to Last Room" Pill */}
      {!activeRoom && lastRoomMemory && (
        <BackToLastRoomPill
          roomTitle={lastRoomMemory.title}
          onReturn={() => {
            setActiveRoom(lastRoomMemory)
            setLastRoomMemory(null)
          }}
          onDismiss={() => setLastRoomMemory(null)}
        />
      )}

      {/* Floating Circular Create Room Button (bottom-right inside 471px frame) */}
      <div className="fixed bottom-24 left-1/2 -translate-x-1/2 w-full max-w-[471px] z-40 flex justify-end px-4 pointer-events-none">
        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="pointer-events-auto w-14 h-14 rounded-full flex items-center justify-center bg-[var(--accent)] hover:opacity-95 active:scale-95 text-white shadow-[0_8px_20px_rgba(0,122,255,0.35)] cursor-pointer transition-all"
          title="Create Voice/Game Room"
        >
          <Plus className="w-6 h-6 stroke-[3]" />
        </button>
      </div>

      {/* Event Banner (Live from /api/banner/all-banners with fallback) */}
      <div className="p-3">
        {(() => {
          const bannerImg = normalizeImageUrl(
            liveBanner?.banner_image || liveBanner?.image_url || liveBanner?.image
          )
          const bannerLink =
            typeof liveBanner?.redirect_url === 'string' && /^https?:\/\//i.test(liveBanner.redirect_url.trim())
              ? liveBanner.redirect_url.trim()
              : null
          return (
            <div
              onClick={() => {
                if (bannerLink) window.open(bannerLink, '_blank', 'noopener,noreferrer')
              }}
              className={`relative w-full rounded-2xl overflow-hidden bg-gradient-to-r from-red-900 via-rose-950 to-amber-950 p-4 border border-amber-500/40 shadow-xl flex flex-col justify-between min-h-[120px] ${
                bannerLink ? 'cursor-pointer' : ''
              }`}
            >
              {bannerImg && (
                <>
                  <img
                    src={bannerImg}
                    alt={liveBanner?.title || 'Banner'}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-black/25" />
                </>
              )}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <div className="flex flex-col min-w-0">
                  <span className="text-lg font-black text-amber-200 drop-shadow-md truncate">
                    {liveBanner?.title || 'اليوم الوطني المغربي 🇲🇦'}
                  </span>
                  {liveBanner ? (
                    liveBanner.description && (
                      <span className="text-[11px] text-amber-200/90 font-bold mt-0.5 truncate">
                        {liveBanner.description}
                      </span>
                    )
                  ) : (
                    <span className="text-[11px] text-amber-300/80 font-bold mt-0.5">
                      Moroccan National Celebration Arena
                    </span>
                  )}
                </div>
                <div className="bg-amber-500/20 border border-amber-400/50 rounded-full px-2.5 py-0.5 text-[10px] font-black text-amber-300 shrink-0 backdrop-blur-xs">
                  LIVE ARENA
                </div>
              </div>
              {!bannerImg && (
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(251,191,36,0.25)_0,transparent_50%)]" />
              )}
            </div>
          )
        })()}
      </div>

      {/* Room Gifts & Room Tier Quick Actions removed */}

      {/* Filter Category Pills removed */}

      {/* Skeleton Room Cards Loading */}
      {isLoading && (
        <div className="space-y-2.5 px-3 pt-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-slate-900/60 border border-emerald-900/30 rounded-2xl p-3 flex items-center justify-between animate-pulse"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-emerald-950/70 border border-emerald-800/30 shrink-0" />
                <div className="space-y-2">
                  <div className="h-3.5 bg-emerald-900/50 rounded-md w-32" />
                  <div className="flex items-center gap-2">
                    <div className="h-3 bg-emerald-900/40 rounded-full w-14" />
                    <div className="h-3 bg-emerald-900/30 rounded-full w-16" />
                  </div>
                </div>
              </div>
              <div className="flex -space-x-1.5 shrink-0">
                <div className="w-6 h-6 rounded-full bg-emerald-900/40 border border-slate-900" />
                <div className="w-6 h-6 rounded-full bg-emerald-900/50 border border-slate-900" />
                <div className="w-6 h-6 rounded-full bg-emerald-900/60 border border-slate-900" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && filteredRooms.length === 0 && (
        <div className="w-full mx-auto px-4 py-10 text-center flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-[#0a2620] border border-emerald-800/40 flex items-center justify-center text-teal-400">
            <Mic className="w-6 h-6" />
          </div>
          <p className="text-slate-300 text-xs font-semibold">
            {mainTab === 'Mine'
              ? "You haven't created a room yet."
              : 'No live rooms found in this category.'}
          </p>
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 py-2 rounded-full bg-[#00dfb6] text-[#06201a] font-black text-xs shadow-md cursor-pointer hover:bg-[#00c59e] active:scale-95 transition-all"
          >
            + Create Your Own Room
          </button>
        </div>
      )}

      {/* Voice Room Cards List */}
      {!isLoading && filteredRooms.length > 0 && (
        <div className="space-y-2.5 px-3 pt-2">
          {filteredRooms.map((room) => {
            const FlagIcon = room.countryFlag

            return (
              <div
                key={room.id}
                onClick={() => handleEnterRoom(room)}
                onPointerDown={() => {
                  if (roomHoldTimerRef.current) window.clearTimeout(roomHoldTimerRef.current)
                  roomHoldTimerRef.current = window.setTimeout(() => {
                    setManagingRoom(room)
                  }, 400)
                }}
                onPointerUp={() => {
                  if (roomHoldTimerRef.current) {
                    window.clearTimeout(roomHoldTimerRef.current)
                    roomHoldTimerRef.current = null
                  }
                }}
                onPointerLeave={() => {
                  if (roomHoldTimerRef.current) {
                    window.clearTimeout(roomHoldTimerRef.current)
                    roomHoldTimerRef.current = null
                  }
                }}
                onContextMenu={(e) => {
                  e.preventDefault()
                  setManagingRoom(room)
                }}
                className="neu-card relative active:scale-[0.98] transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] rounded-2xl p-3 flex items-center justify-between cursor-pointer overflow-hidden select-none"
              >
                {/* Hourly Top Ribbon */}
                {room.isHourlyTop && (
                  <div className="absolute top-0 right-12 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-[9px] font-black px-2 py-0.5 rounded-b-lg shadow-sm z-10">
                    Hourly Top
                  </div>
                )}

                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {/* Avatar Box */}
                  <div
                    className={`relative w-14 h-14 rounded-2xl ${room.avatarBg} flex items-center justify-center border border-white/10 shrink-0 shadow-inner overflow-hidden`}
                  >
                    {room.avatarImage ? (
                      <img
                        src={room.avatarImage}
                        alt={room.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-white text-xl font-black drop-shadow-md">
                        {room.avatarInitial}
                      </span>
                    )}
                    {room.isLocked && (
                      <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-black/70 flex items-center justify-center">
                        <Lock className="w-2.5 h-2.5 text-amber-400" />
                      </span>
                    )}
                  </div>

                  {/* Room Details */}
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-1.5">
                      {FlagIcon && <FlagIcon className="w-4 h-3 rounded-[2px] shrink-0" />}
                      <span className="text-sm font-extrabold text-[var(--text-primary)] truncate max-w-[165px]">
                        {room.title}
                      </span>
                    </div>

                    {room.subtitle && (
                      <span className="text-[10.5px] text-[var(--text-muted)] truncate mt-0.5">
                        {room.subtitle}
                      </span>
                    )}

                    {/* Badges Row */}
                    <div className="flex items-center gap-1.5 mt-1.5">
                      {room.pkBadge && (
                        <span className="bg-gradient-to-r from-red-600 to-rose-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md shadow-xs">
                          PK
                        </span>
                      )}
                      <span className="neu-inset text-[var(--text-muted)] text-[9px] font-bold px-2 py-0.5 rounded-md">
                        {room.levelTag}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Listener Count + Join Button + More Menu */}
                <div className="flex items-center gap-1.5 shrink-0 ml-2">
                  <div className="flex flex-col items-end gap-1.5">
                    <div className="neu-inset flex items-center gap-1 text-[var(--accent)] font-bold text-xs px-2.5 py-0.5 rounded-full">
                      <Volume2 className="w-3 h-3 animate-pulse" />
                      <span>{room.listenersCount}</span>
                    </div>
                    <span className="px-3.5 py-1 rounded-full bg-emerald-500 text-white text-[10.5px] font-black shadow-xs">
                      Join
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setManagingRoom(room)
                    }}
                    aria-label="Room options"
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer transition-colors"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ============================================================ */}
      {/* ROOM REQUESTS / INVITATIONS MODAL                            */}
      {/* ============================================================ */}
      {isRoomRequestsOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setIsRoomRequestsOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[var(--bg-primary)] text-[var(--text-primary)] border border-black/10 dark:border-white/10 rounded-3xl p-5 max-w-sm w-full shadow-2xl space-y-3 max-h-[75vh] flex flex-col"
          >
            <div className="flex items-center justify-between pb-2 border-b border-black/10 dark:border-white/10 shrink-0">
              <h3 className="text-base font-black flex items-center gap-2">
                <Bell className="w-4 h-4 text-[var(--accent)]" />
                <span>Room Requests & Invites</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsRoomRequestsOpen(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 py-1">
              {rooms.filter((r) => !r.isMine && !handledInviteIds.has(r.id)).length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] text-center py-6">
                  No pending room invitations.
                </p>
              ) : (
                rooms
                  .filter((r) => !r.isMine && !handledInviteIds.has(r.id))
                  .map((r) => (
                    <div
                      key={r.id}
                      className="neu-card rounded-2xl p-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-extrabold text-[var(--text-primary)] truncate">{r.title}</p>
                        <p className="text-[10.5px] text-[var(--text-muted)] truncate">{r.subtitle}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            markInviteHandled(r.id)
                            setIsRoomRequestsOpen(false)
                            handleEnterRoom(r)
                          }}
                          className="px-3 py-1 rounded-full bg-[var(--accent)] hover:opacity-90 text-white text-[10.5px] font-black cursor-pointer"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            markInviteHandled(r.id)
                            const token = getAuthToken()
                            if (token && r.id.startsWith('ROOM-')) {
                              removeRoomMemberApi(r.id, myId, token).catch(() => { })
                            }
                            setRooms((prev) => prev.filter((item) => item.id !== r.id))
                            showToast('Declined room invite')
                          }}
                          className="px-2.5 py-1 rounded-full bg-rose-500/15 hover:bg-rose-500/25 text-rose-500 text-[10.5px] font-bold cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* CREATE ROOM MODAL                                            */}
      {/* ============================================================ */}
      {isCreateModalOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setIsCreateModalOpen(false)}
        >
          <form
            onSubmit={handleCreateRoom}
            onClick={(e) => e.stopPropagation()}
            className="bg-[var(--bg-primary)] text-[var(--text-primary)] border border-black/10 dark:border-white/10 rounded-3xl p-5 max-w-sm w-full shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black flex items-center gap-2">
                <Mic className="w-5 h-5 text-[var(--accent)]" />
                <span>Create Voice / Game Room</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="neu-btn w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--text-muted)]">Room Title</label>
              <input
                type="text"
                value={newRoomTitle}
                onChange={(e) => setNewRoomTitle(e.target.value)}
                placeholder="e.g. Ludo Champions Lounge"
                className="neu-inset w-full rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--text-muted)] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                <span>Password (Optional)</span>
              </label>
              <input
                type="password"
                maxLength={6}
                placeholder="Leave empty for open room"
                className="neu-inset w-full rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[var(--accent)] hover:opacity-95 active:scale-95 text-white font-black text-xs shadow-lg transition-all cursor-pointer"
            >
              Launch Room Now
            </button>
          </form>
        </div>
      )}

      {/* ============================================================ */}
      {/* ROOM GIFTS SHOWCASE MODAL                                    */}
      {/* ============================================================ */}
      {isGiftsShowcaseOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setIsGiftsShowcaseOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#07221c] border border-emerald-800/50 rounded-3xl p-5 max-w-sm w-full shadow-2xl space-y-4 text-white"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black flex items-center gap-2">
                <Gift className="w-5 h-5 text-amber-400" />
                <span>Room Gifts Showcase</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsGiftsShowcaseOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {ROOM_GIFTS.map((g) => (
                <div
                  key={g.id}
                  className="bg-[#031914] border border-emerald-900/50 rounded-2xl p-3 flex flex-col items-center text-center gap-1"
                >
                  <span className="text-2xl">{g.icon}</span>
                  <span className="text-[11px] font-bold text-white">{g.name}</span>
                  <span className="text-[10px] font-bold text-amber-400">{g.coins} 🪙</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* ROOM TIER BENEFITS MODAL                                     */}
      {/* ============================================================ */}
      {isTierModalOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setIsTierModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#07221c] border border-emerald-800/50 rounded-3xl p-5 max-w-sm w-full shadow-2xl space-y-3 text-white"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black flex items-center gap-2">
                <Shield className="w-5 h-5 text-amber-400" />
                <span>Room Tier Benefits</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsTierModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="bg-[#031914] border border-slate-700/50 rounded-2xl p-3 flex items-center justify-between">
                <div>
                  <span className="font-black text-slate-300">Silver Room</span>
                  <p className="text-[11px] text-slate-400">Up to 8 voice seats & standard gifts</p>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-slate-400 text-slate-900 font-black text-[10px]">
                  Lv.1+
                </span>
              </div>
              <div className="bg-[#031914] border border-amber-500/30 rounded-2xl p-3 flex items-center justify-between">
                <div>
                  <span className="font-black text-amber-300">Gold Room</span>
                  <p className="text-[11px] text-slate-400">PK Battle mode & priority discovery</p>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-amber-300 text-amber-950 font-black text-[10px]">
                  Lv.10+
                </span>
              </div>
              <div className="bg-[#031914] border border-yellow-400/50 rounded-2xl p-3 flex items-center justify-between">
                <div>
                  <span className="font-black text-yellow-300">Legend Room</span>
                  <p className="text-[11px] text-slate-400">Hourly Top badge & custom themes</p>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-amber-400 to-yellow-500 text-amber-950 font-black text-[10px]">
                  Lv.25+
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* FULL-SCREEN ACTIVE VOICE & GAME ROOM INTERFACE               */}
      {/* ============================================================ */}
      {activeRoom && (
        <div
          className="fixed inset-0 z-[90] w-full max-w-[471px] mx-auto bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col h-full overflow-hidden animate-slide-up transition-all duration-300"
          style={(() => {
            const activeTheme = ROOM_THEMES.find((t) => t.id === roomThemeId)
            if (!activeTheme || activeTheme.id === 'default') return undefined
            if (activeTheme.image) {
              return {
                backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0.45) 100%), url("${activeTheme.image}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }
            }
            return activeTheme.gradient ? { background: activeTheme.gradient } : undefined
          })()}
        >
          {/* Floating Gift Combo Overlay + World Marquee + Enter Banner */}
          <GiftComboOverlay floatingGift={floatingGift} />
          <WorldFloatMarquee message={marqueeMessage} onDismiss={() => setMarqueeMessage(null)} />
          <EnterRoomBanner entry={enterBanner} />

          {/* Floating Error Capture Pill */}
          {roomDebugError && (
            <button
              type="button"
              onClick={() => setRoomDebugError(null)}
              className="fixed top-16 left-1/2 -translate-x-1/2 z-[120] max-w-[90%] px-3.5 py-1.5 rounded-full bg-rose-600 text-white text-[11px] font-bold shadow-xl flex items-center gap-2 cursor-pointer"
              title="Tap to dismiss"
            >
              <span className="truncate">{roomDebugError}</span>
              <span className="opacity-80">✕</span>
            </button>
          )}

          {/* 1. Room Header (2-row clean layout, no overlapping) */}
          <div
            className={`px-4 py-3.5 flex flex-col gap-3 border-b backdrop-blur-md shrink-0 transition-colors duration-200 ${
              roomThemeId !== 'default'
                ? 'border-white/15 bg-black/25 text-white'
                : isDark
                ? 'border-emerald-900/50 bg-[#07241C]/95'
                : 'border-black/5 bg-[#EBF0F5]/95'
            }`}
          >
            {/* Row 1: Back, Centered Title, iOS Power Leave Button */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  try {
                    sessionStorage.removeItem('open_room_uid')
                  } catch {}
                  setLastRoomMemory(activeRoom)
                  setActiveRoom(null)
                }}
                className="neu-btn w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-primary)] cursor-pointer shrink-0"
                title="Minimize / Back"
              >
                <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
              </button>

              <span className={`flex-1 text-center text-[15px] font-black truncate px-2 ${roomThemeId !== 'default' ? 'text-white drop-shadow-xs' : 'text-[var(--text-primary)]'}`}>
                {activeRoom.title}
              </span>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsRoomSettingsOpen(true)
                    const token = getAuthToken()
                    if (
                      token &&
                      activeRoom.id.startsWith('ROOM-') &&
                      (activeRoom.isMine || (myId !== 0 && leaderMemberIds.has(myId)))
                    ) {
                      getRoomPasswordApi(activeRoom.id, token)
                        .then((res: any) => {
                          const code = res?.data?.room_password || null
                          setRoomPinCode(code)
                          if (res?.data?.has_password) {
                            setActiveRoom((prev) => (prev ? { ...prev, isLocked: true } : prev))
                          }
                        })
                        .catch(() => {})
                    }
                  }}
                  className="neu-btn w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-primary)] cursor-pointer shrink-0 relative"
                  title="Room Options"
                  aria-label="Room Options"
                >
                  <MoreVertical className="w-4 h-4 stroke-[2.5]" />
                  {activeRoom.isLocked && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-[var(--bg-primary)]" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => (pkState.active ? setIsPunishExitOpen(true) : setIsLeaveConfirmOpen(true))}
                  className="neu-btn w-9 h-9 rounded-full flex items-center justify-center text-rose-500 cursor-pointer shrink-0"
                  title="Leave Room"
                >
                  <Power className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>
            </div>
          </div>

          {/* In-Room Rank Strip (Boss / Star medals) & Live PK Trigger */}
          <RoomRankStrip
            roomLevel={Math.max(1, Math.floor((roomSponsors[0]?.coins || 0) / 100) + 1)}
            sponsors={roomSponsors}
            onOpenSponsors={() => setIsSponsorsOpen(true)}
            pkActive={pkState.active}
            onStartPk={() => {
              if (pkState.active) {
                setPkState((prev) => ({ ...prev, active: false, result: 'none' }))
                return
              }
              setPkState({
                active: true,
                leftScore: 0,
                rightScore: 0,
                leftLabel: 'Blue Team',
                rightLabel: 'Red Team',
                secondsLeft: 180,
                buffLevel: 1,
                result: 'none',
              })
              logAdminAction('Started In-Room PK')
              setMarqueeMessage(`⚔️ PK battle started in ${activeRoom.title}!`)
            }}
            isDark={isDark}
            themed={roomThemeId !== 'default'}
          />

          {/* Interactive In-Room PK Bar & SuperPK Extras (commented out as requested)
          <RoomPkOverlay
            pk={pkState}
            onScoreLeft={() => setPkState((prev) => ({ ...prev, leftScore: prev.leftScore + 10 }))}
            onScoreRight={() => setPkState((prev) => ({ ...prev, rightScore: prev.rightScore + 10 }))}
            onClose={() => setPkState((prev) => ({ ...prev, active: false, result: 'none' }))}
          />
          <SuperPkExtrasPanel
            active={pkState.active}
            buffLevel={pkState.buffLevel}
            onUpgradeBuff={() => {
              setPkState((prev) => ({ ...prev, buffLevel: Math.min(5, prev.buffLevel + 1) }))
              showToast('SuperPK buff upgraded!')
            }}
            onClaimReward={() => showToast('PK reward claimed! +100 coins')}
          />
          */}

          {/* Stage Mode Switcher (Seats / Auction / Ceremony / Kiss) + quick feature pills */}
          <div className="flex items-center justify-between pr-3">
            <StageModeSwitcher
              mode={stageMode}
              onChange={setStageMode}
              isDark={isDark}
              themed={roomThemeId !== 'default'}
            />
            <div className="flex items-center gap-1 shrink-0 pb-1">
              <button
                type="button"
                onClick={() => setIsMusicPlayerOpen(true)}
                className="px-2 py-1 rounded-full bg-black/25 text-white text-[10px] font-bold cursor-pointer"
                title="Room BGM / Music Player"
              >
                🎵
              </button>
              <button
                type="button"
                onClick={() => setIsGameShellsOpen(true)}
                className="px-2 py-1 rounded-full bg-black/25 text-white text-[10px] font-bold cursor-pointer"
                title="Game Shells / Greedy Cat"
              >
                🐱
              </button>
              <button
                type="button"
                onClick={() => setIsRoomLinkOpen(true)}
                className="px-2 py-1 rounded-full bg-black/25 text-white text-[10px] font-bold cursor-pointer"
                title="Room-to-Room Link"
              >
                🔗
              </button>
              <button
                type="button"
                onClick={() => setIsLevelMedalsOpen(true)}
                className="px-2 py-1 rounded-full bg-black/25 text-white text-[10px] font-bold cursor-pointer"
                title="Level, Medals & Intimacy"
              >
                🏅
              </button>
              <button
                type="button"
                onClick={() => setIsClubModalOpen(true)}
                className="px-2 py-1 rounded-full bg-black/25 text-white text-[10px] font-bold cursor-pointer"
                title="Club, Tribe & Events"
              >
                📅
              </button>
            </div>
          </div>
          {stageMode !== 'seats' && (
            <AlternateStagePanel
              mode={stageMode}
              hostName={activeRoom.hostName}
              onToast={showToast}
            />
          )}

          {/* 2. Live Video Feeds (when active) + 8-Seat Voice Stage Grid */}
          {Object.keys(remoteVideoStreams).length > 0 && (
            <div className="px-3 pt-2 flex gap-2 overflow-x-auto shrink-0">
              {Object.entries(remoteVideoStreams).map(([peerUid, stream]) => (
                <div
                  key={peerUid}
                  className="relative w-32 h-24 rounded-xl overflow-hidden bg-black border border-emerald-700/60 shrink-0 group"
                >
                  <video
                    id={`room-video-${peerUid}`}
                    autoPlay
                    playsInline
                    ref={(el) => {
                      if (el && el.srcObject !== stream) el.srcObject = stream
                    }}
                    className="w-full h-full object-cover"
                  />
                  {/* Pop-out & PiP Controls */}
                  <div className="absolute top-1 right-1 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={async () => {
                        const vid = document.getElementById(`room-video-${peerUid}`) as HTMLVideoElement | null
                        if (vid && document.pictureInPictureEnabled) {
                          try {
                            await vid.requestPictureInPicture()
                          } catch {
                            showToast('PiP unavailable')
                          }
                        } else {
                          showToast('PiP not supported in this browser')
                        }
                      }}
                      className="p-1 rounded-full bg-black/65 hover:bg-black/90 text-white cursor-pointer"
                      title="Picture-in-Picture"
                    >
                      <PictureInPicture2 className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedVideoPeer(peerUid)}
                      className="p-1 rounded-full bg-black/65 hover:bg-black/90 text-white cursor-pointer"
                      title="Pop Out Video"
                    >
                      <Maximize2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pop-Out Expanded Video Modal */}
          {expandedVideoPeer && remoteVideoStreams[expandedVideoPeer] && (
            <div
              className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
              onClick={() => setExpandedVideoPeer(null)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-[430px] rounded-2xl overflow-hidden bg-black border border-emerald-700/60 shadow-2xl"
              >
                <video
                  autoPlay
                  playsInline
                  controls
                  ref={(el) => {
                    const s = remoteVideoStreams[expandedVideoPeer]
                    if (el && s && el.srcObject !== s) el.srcObject = s
                  }}
                  className="w-full max-h-[70vh] object-contain bg-black"
                />
                <button
                  type="button"
                  onClick={() => setExpandedVideoPeer(null)}
                  className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/70 hover:bg-black text-white cursor-pointer"
                  title="Close Pop-Out"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
          {/* Stage Container: Watch Party (Video + Horizontal Seats) OR 2 + 5 + 5 Grid */}
          <div
            className={`relative mx-3 mt-2 rounded-3xl p-3.5 flex flex-col gap-3 shrink-0 transition-colors duration-200 ${
              roomThemeId !== 'default'
                ? 'bg-black/25 backdrop-blur-sm ring-1 ring-white/20 text-white'
                : 'neu-card ring-1 ring-slate-900/25 dark:ring-white/25'
            }`}
          >
            {pipVideoUrl && !pipHiddenLocally && pipMode === 'inline' ? (
              <>
                <InlineStageVideo
                  url={pipVideoUrl}
                  onFloat={() => setPipMode('floating')}
                  onClose={() => setPipHiddenLocally(true)}
                />
                {/* Horizontal Scrollable Seats Carousel */}
                <div className="flex items-start gap-2.5 overflow-x-auto no-scrollbar pb-0.5 pt-0.5">
                  {seats.map((seat) => {
                    const isOccupied = Boolean(seat.name)
                    return (
                      <button
                        key={seat.seatNumber}
                        type="button"
                        onClick={() => handleSeatClick(seat)}
                        className="flex flex-col items-center gap-1 shrink-0 w-12 cursor-pointer group focus:outline-none"
                      >
                        <div
                          className={`relative w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                            isOccupied
                              ? seat.isSpeaking && !seat.isMuted
                                ? 'ring-2 ring-[var(--accent)] shadow-[0_0_12px_rgba(0,122,255,0.4)] bg-[#1D1D1F] text-white'
                                : 'ring-1 ring-black/15 dark:ring-white/20 bg-[#1D1D1F] text-white'
                              : 'neu-inset border border-dashed border-[var(--text-muted)]/35 group-hover:border-[var(--accent)]'
                          }`}
                        >
                          {isOccupied ? (
                            seat.avatarImage ? (
                              <img
                                src={seat.avatarImage}
                                alt={seat.name}
                                className="w-full h-full rounded-full object-cover"
                              />
                            ) : (
                              <span className="font-black text-white text-sm">{seat.avatarInitial}</span>
                            )
                          ) : seat.isLocked ? (
                            <Lock className="w-3.5 h-3.5 text-amber-400" />
                          ) : (
                            <Mic className="w-3.5 h-3.5 text-emerald-500/70" />
                          )}
                          {seat.isHost && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center shadow-sm">
                              <Crown className="w-2.5 h-2.5" />
                            </span>
                          )}
                          {isOccupied && (
                            <span
                              className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center border border-white/20 ${
                                seat.isMuted ? 'bg-rose-500 text-white' : 'bg-[#00dfb6] text-[#06201a]'
                              }`}
                            >
                              {seat.isMuted ? <MicOff className="w-2 h-2" /> : <Mic className="w-2 h-2" />}
                            </span>
                          )}
                        </div>
                        <span className="text-[9.5px] font-semibold text-[var(--text-muted)] truncate w-full text-center">
                          {seat.name || `${seat.seatNumber}`}
                        </span>
                      </button>
                    )
                  })}
                  <button
                    type="button"
                    onClick={() => setIsMembersModalOpen(true)}
                    className="flex flex-col items-center gap-1 shrink-0 w-12 cursor-pointer"
                    title="Invite & Manage Members"
                  >
                    <span className="neu-btn w-10 h-10 rounded-full flex items-center justify-center text-[var(--accent)]">
                      <Users className="w-4 h-4" />
                    </span>
                    <span className="text-[9.5px] font-semibold text-[var(--accent)]">Invite</span>
                  </button>
                </div>
              </>
            ) : (
              <>
            {/* Top-right Invite Button inside Stage */}
            <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsMembersModalOpen(true)}
                className="neu-btn px-2.5 py-1 rounded-full text-[10.5px] font-bold text-[var(--accent)] flex items-center gap-1 cursor-pointer"
                title="Invite & Manage Members"
              >
                <Users className="w-3 h-3" />
                <span>Invite</span>
              </button>
            </div>
            {/* Row 1: 2 Centered Upper Seats */}
            <div className="flex items-center justify-center gap-6">
              {seats.slice(0, 2).map((seat) => {
                const isOccupied = Boolean(seat.name)
                return (
                  <button
                    key={seat.seatNumber}
                    type="button"
                    onClick={() => handleSeatClick(seat)}
                    className="flex flex-col items-center gap-1.5 cursor-pointer group focus:outline-none"
                  >
                    <div
                      className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                        isOccupied
                          ? seat.isSpeaking && !seat.isMuted
                            ? 'ring-2 ring-[var(--accent)] shadow-[0_0_16px_rgba(0,122,255,0.4)] bg-[#1D1D1F] text-white'
                            : 'ring-1 ring-black/15 dark:ring-white/20 bg-[#1D1D1F] text-white'
                          : 'neu-inset border border-dashed border-[var(--text-muted)]/35 group-hover:border-[var(--accent)]'
                      }`}
                    >
                      <SpeakingWaveRing active={Boolean(isOccupied && seat.isSpeaking && !seat.isMuted)} />
                      {isOccupied ? (
                        seat.avatarImage ? (
                          <img
                            src={seat.avatarImage}
                            alt={seat.name}
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          <span className="font-black text-white text-base">{seat.avatarInitial}</span>
                        )
                      ) : seat.isLocked ? (
                        <Lock className="w-4 h-4 text-amber-400" />
                      ) : (
                        <Mic className="w-4 h-4 text-emerald-500/70 group-hover:text-[var(--accent)]" />
                      )}

                      {seat.isHost && (
                        <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center shadow-md">
                          <Crown className="w-3 h-3" />
                        </span>
                      )}

                      {isOccupied && (
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center border border-white/20 ${
                            seat.isMuted ? 'bg-rose-500 text-white' : 'bg-[#00dfb6] text-[#06201a]'
                          }`}
                        >
                          {seat.isMuted ? <MicOff className="w-2.5 h-2.5" /> : <Mic className="w-2.5 h-2.5" />}
                        </span>
                      )}
                    </div>

                    <span className="text-[10.5px] font-semibold text-[var(--text-muted)] truncate max-w-[78px] inline-flex items-center">
                      <span className="truncate">{seat.name || `Seat ${seat.seatNumber}`}</span>
                      <MicEqualizer active={Boolean(isOccupied && seat.isSpeaking && !seat.isMuted)} />
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Rows 2 & 3: 5 + 5 Seats */}
            <div className="grid grid-cols-5 gap-2.5">
            {seats.slice(2).map((seat) => {
              const isOccupied = Boolean(seat.name)
              const posClass = ''
              return (
                <button
                  key={seat.seatNumber}
                  type="button"
                  onClick={() => handleSeatClick(seat)}
                  className={`${posClass} flex flex-col items-center gap-1.5 cursor-pointer group focus:outline-none`}
                >
                  <div
                    className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                      isOccupied
                        ? seat.isSpeaking && !seat.isMuted
                          ? 'ring-2 ring-[var(--accent)] shadow-[0_0_16px_rgba(0,122,255,0.4)] bg-[#1D1D1F] text-white'
                          : 'ring-1 ring-black/15 dark:ring-white/20 bg-[#1D1D1F] text-white'
                        : 'neu-inset border border-dashed border-[var(--text-muted)]/35 group-hover:border-[var(--accent)]'
                    }`}
                  >
                    <SpeakingWaveRing active={Boolean(isOccupied && seat.isSpeaking && !seat.isMuted)} />
                    {isOccupied ? (
                      seat.avatarImage ? (
                        <img
                          src={seat.avatarImage}
                          alt={seat.name}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-base font-black text-white">
                          {seat.avatarInitial}
                        </span>
                      )
                    ) : seat.isLocked ? (
                      <Lock className="w-4 h-4 text-amber-400/90" />
                    ) : (
                      <Mic className="w-4 h-4 text-emerald-600/80 group-hover:text-[#00dfb6]" />
                    )}

                    {/* Host Crown */}
                    {seat.isHost && (
                      <span className="absolute -top-1.5 -right-1 w-5 h-5 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center shadow-md">
                        <Crown className="w-3 h-3 fill-amber-950" />
                      </span>
                    )}

                    {/* Mic Mute Badge */}
                    {isOccupied && (
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center border border-[#041f19] ${seat.isMuted ? 'bg-rose-500 text-white' : 'bg-[#00dfb6] text-[#06201a]'
                          }`}
                      >
                        {seat.isMuted ? (
                          <MicOff className="w-2.5 h-2.5" />
                        ) : (
                          <Mic className="w-2.5 h-2.5" />
                        )}
                      </span>
                    )}
                  </div>

                  <span className="text-[10.5px] font-semibold text-slate-300 truncate max-w-[64px]">
                    {seat.name || `Seat ${seat.seatNumber}`}
                  </span>
                </button>
              )
            })}
            </div>
              </>
            )}
          </div>

          {/* 3. Quick Game / PK Action Strip removed */}

          {/* Onlookers Stack + Chat Filter / Expand Selector */}
          <OnlookersAndChatBar
            filter={chatFilter}
            onFilterChange={setChatFilter}
            expanded={chatExpanded}
            onToggleExpand={() => setChatExpanded((prev) => !prev)}
            viewerCount={Math.max(activeRoom.listenersCount || 1, seats.filter((s) => s.name).length)}
            viewerInitials={seats.filter((s) => s.avatarInitial).map((s) => s.avatarInitial || 'U').concat([myName[0]?.toUpperCase() || 'P'])}
            isDark={isDark}
            themed={roomThemeId !== 'default'}
            onOpenMembers={() => setIsMembersModalOpen(true)}
          />

          {/* 4. Contained Live Room Chat Box + Right Sidebar (side-by-side, matching activity_voice_room.xml) */}
          <div
            className={`mx-3 my-1.5 flex items-end gap-2 overflow-hidden transition-all duration-200 ${
              chatExpanded ? 'flex-[2.2]' : 'flex-1'
            }`}
          >
            <div
              className={`relative flex-1 min-w-0 h-full rounded-3xl overflow-hidden flex flex-col transition-colors duration-200 ${
                roomThemeId !== 'default'
                  ? 'bg-black/20 backdrop-blur-[2px] ring-1 ring-white/15 text-white'
                  : 'neu-card ring-1 ring-slate-900/15 dark:ring-white/20'
              }`}
            >
            {roomMessages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (activeRoom?.id) {
                    try {
                      localStorage.removeItem(`uada_room_msgs_${activeRoom.id}`)
                    } catch {}
                  }
                  setRoomMessages([])
                  showToast('Chat history cleared')
                }}
                className="neu-btn absolute top-2.5 right-2.5 z-10 px-2.5 py-1 rounded-full text-[10px] font-bold text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                title="Clear Chat History"
              >
                Clear
              </button>
            )}
            <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 py-3 space-y-2.5">
              {/* Pinned Room Message Banner */}
              {(() => {
                const pinned = roomMessages.find((m) => m.isPinned)
                if (!pinned) return null
                return (
                  <div className="sticky top-0 z-10 px-3 py-1.5 rounded-xl bg-[#072921]/90 backdrop-blur-md border border-amber-400/40 flex items-center justify-between gap-2 text-[11px] shadow-md">
                    <span className="text-amber-300 font-bold truncate">
                      📌 {pinned.sender}: {pinned.text}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const token = getAuthToken()
                        if (token && activeRoom.id.startsWith('ROOM-')) {
                          pinRoomMessageApi(activeRoom.id, pinned.id, token).catch(() => { })
                        }
                        setRoomMessages((prev) =>
                          prev.map((m) => (m.id === pinned.id ? { ...m, isPinned: false } : m))
                        )
                      }}
                      className="text-amber-200 hover:text-white font-bold shrink-0 cursor-pointer"
                    >
                      Unpin
                    </button>
                  </div>
                )
              })()}

              {roomMessages
                .filter((msg) => chatFilter === 'all' || (chatFilter === 'gift' ? msg.type === 'gift' : msg.type === 'chat' || msg.type === 'system'))
                .map((msg) => {
                const isMe = msg.sender === myName
                const isMenuOpen = activeMsgMenu === msg.id
                const startHold = () => {
                  if (msg.type !== 'chat') return
                  if (msgHoldTimerRef.current) window.clearTimeout(msgHoldTimerRef.current)
                  msgHoldTimerRef.current = window.setTimeout(() => {
                    setActiveMsgMenu(msg.id)
                  }, 380)
                }
                const cancelHold = () => {
                  if (msgHoldTimerRef.current) {
                    window.clearTimeout(msgHoldTimerRef.current)
                    msgHoldTimerRef.current = null
                  }
                }
                return (
                  <div
                    key={msg.id}
                    onPointerDown={startHold}
                    onPointerUp={cancelHold}
                    onPointerLeave={cancelHold}
                    onTouchStart={startHold}
                    onTouchEnd={cancelHold}
                    onTouchMove={cancelHold}
                    onContextMenu={(e) => {
                      if (msg.type === 'chat') {
                        e.preventDefault()
                        setActiveMsgMenu(msg.id)
                      }
                    }}
                    className={`relative text-xs px-3 py-2 max-w-[85%] shadow-xs select-none transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${msg.type === 'chat' ? 'active:scale-95 cursor-pointer' : ''
                      } ${isMenuOpen ? 'scale-[1.03] ring-2 ring-[var(--accent)]/60 z-20' : ''} ${msg.type === 'system'
                        ? 'mx-auto text-center rounded-full bg-black/[0.04] dark:bg-white/[0.06] text-[var(--text-muted)] text-[11px] px-3.5 py-1'
                        : msg.type === 'gift'
                          ? 'mx-auto rounded-2xl bg-gradient-to-r from-amber-500/15 to-rose-500/15 border border-amber-400/30 text-amber-600 dark:text-amber-200 font-semibold'
                          : isMe
                            ? 'ml-auto rounded-2xl rounded-tr-sm bg-[#1D1D1F] text-white'
                            : isDark
                              ? 'mr-auto rounded-2xl rounded-tl-sm bg-[#1C1C1E] text-white border border-white/10'
                              : 'mr-auto rounded-2xl rounded-tl-sm bg-white text-[#1D1D1F] border border-black/5'
                      }`}
                  >
                    {msg.type === 'system' ? (
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                        <span>{msg.text}</span>
                      </span>
                    ) : (
                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <span
                              className={`font-black mr-1.5 ${isMe ? 'text-sky-300' : 'text-[var(--accent)]'
                                }`}
                            >
                              {msg.sender}:
                            </span>
                            <span className="break-words">{msg.text}</span>
                          </div>
                          {isMenuOpen && msg.type === 'chat' && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className={`neu-card absolute -top-11 ${isMe ? 'right-0' : 'left-0'
                                } z-30 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full shadow-xl animate-fade-in`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  const token = getAuthToken()
                                  if (token && activeRoom.id.startsWith('ROOM-')) {
                                    reactToRoomMessageApi(activeRoom.id, msg.id, '🔥', token).catch(() => { })
                                  }
                                  setRoomMessages((prev) =>
                                    prev.map((m) =>
                                      m.id === msg.id
                                        ? { ...m, reactions: { ...(m.reactions || {}), me: '🔥' } }
                                        : m
                                    )
                                  )
                                  setActiveMsgMenu(null)
                                }}
                                className="px-2 py-0.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-xs cursor-pointer"
                                title="React 🔥"
                              >
                                🔥
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const token = getAuthToken()
                                  if (token && activeRoom.id.startsWith('ROOM-')) {
                                    pinRoomMessageApi(activeRoom.id, msg.id, token).catch(() => { })
                                  }
                                  setRoomMessages((prev) =>
                                    prev.map((m) =>
                                      m.id === msg.id ? { ...m, isPinned: !m.isPinned } : m
                                    )
                                  )
                                  showToast(msg.isPinned ? 'Unpinned' : 'Pinned 📌')
                                  setActiveMsgMenu(null)
                                }}
                                className="px-2 py-0.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-[11px] font-bold text-[var(--text-primary)] cursor-pointer"
                                title="Pin"
                              >
                                {msg.isPinned ? 'Unpin' : 'Pin'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const token = getAuthToken()
                                  if (token && activeRoom.id.startsWith('ROOM-')) {
                                    removeRoomMessageApi(activeRoom.id, msg.id, token).catch(() => { })
                                  }
                                  setRoomMessages((prev) => prev.filter((m) => m.id !== msg.id))
                                  setActiveMsgMenu(null)
                                }}
                                className="px-2 py-0.5 rounded-full hover:bg-rose-500/15 text-[11px] font-bold text-rose-500 cursor-pointer"
                                title="Delete"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setActiveMsgMenu(null)}
                                className="px-1.5 py-0.5 text-[10px] text-[var(--text-muted)] cursor-pointer"
                                title="Close"
                              >
                                ✕
                              </button>
                            </div>
                          )}
                        </div>
                        {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                          <div className="flex items-center gap-1 text-[10px]">
                            <span className="px-1.5 py-0.2 rounded-full bg-black/10 dark:bg-white/10">
                              {Object.values(msg.reactions).join(' ')}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
              <div ref={chatEndRef} />
            </div>
            </div>
          </div>

          {/* Quick Emoji Popover (from bottom bar expression button) */}
          {isEmojiPickerOpen && (
            <div className="mx-3 mb-1 px-2.5 py-2 rounded-2xl bg-black/75 backdrop-blur-md border border-white/15 flex items-center justify-between gap-1 shrink-0">
              {['😂', '❤️', '🔥', '👏', '🎉', '😍', '👑', '🌹'].map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => {
                    setRoomInput((prev) => `${prev}${em}`)
                    setIsEmojiPickerOpen(false)
                  }}
                  className="text-xl hover:scale-125 active:scale-95 transition-transform cursor-pointer"
                >
                  {em}
                </button>
              ))}
            </div>
          )}

          {/* Professional Theme-Aware Tabbed Gift Panel */}
          <AdvancedGiftModal
            open={isGiftDrawerOpen}
            isDark={isDark}
            gifts={ROOM_GIFTS}
            receivers={[
              activeRoom.hostName || 'Host',
              'All on Mic',
              ...seats.filter((s) => s.name && s.name !== activeRoom.hostName).map((s) => s.name!).slice(0, 4),
            ]}
            onSend={(g, qty, recipient) => handleSendGift(g as (typeof ROOM_GIFTS)[0], qty, recipient)}
            onGrabLuckyBag={() => {
              showToast('🧧 You grabbed +75 coins from the Lucky Bag!')
              setMarqueeMessage(`${myName} grabbed a Lucky Bag in ${activeRoom.title}!`)
            }}
            onTriggerSalute={(lv) => triggerSalute(lv)}
            onClose={() => setIsGiftDrawerOpen(false)}
          />

          {/* Host Seat & Member Moderation Bottom Sheet */}
          {selectedSeatForMod && (
            <div
              className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-[2px] flex items-end justify-center animate-fade-in"
              onClick={() => setSelectedSeatForMod(null)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[471px] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-t-[28px] px-5 pt-2.5 pb-6 shadow-[0_-10px_40px_rgba(0,0,0,0.18)] border-t border-black/5 dark:border-white/10 animate-slide-up"
              >
                {/* Drag Handle */}
                <div className="w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-4" />

                {/* Header */}
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-3 min-w-0">
                    {selectedSeatForMod.avatarImage ? (
                      <img
                        src={selectedSeatForMod.avatarImage}
                        alt={selectedSeatForMod.name || 'Seat'}
                        className="w-11 h-11 rounded-full object-cover border border-black/10 dark:border-white/15 shrink-0"
                      />
                    ) : selectedSeatForMod.name ? (
                      <div className="w-11 h-11 rounded-full bg-[#1D1D1F] dark:bg-white/15 text-white flex items-center justify-center font-black text-base shrink-0">
                        {selectedSeatForMod.avatarInitial || selectedSeatForMod.name.charAt(0).toUpperCase()}
                      </div>
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-black/5 dark:bg-white/10 text-[var(--text-muted)] flex items-center justify-center shrink-0">
                        {selectedSeatForMod.isLocked ? (
                          <Lock className="w-5 h-5 text-amber-500" />
                        ) : (
                          <Mic className="w-5 h-5" />
                        )}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-[15px] font-bold tracking-tight truncate">
                          {selectedSeatForMod.name || `Seat #${selectedSeatForMod.seatNumber}`}
                        </h3>
                        {selectedSeatForMod.userId && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                              selectedSeatForMod.role === 'owner'
                                ? isDark
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : 'bg-amber-100 text-amber-700'
                                : selectedSeatForMod.role === 'leader' ||
                                  leaderMemberIds.has(selectedSeatForMod.userId)
                                ? isDark
                                  ? 'bg-indigo-500/20 text-indigo-300'
                                  : 'bg-indigo-100 text-indigo-700'
                                : isDark
                                ? 'bg-white/10 text-white/70'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {selectedSeatForMod.role === 'owner'
                              ? 'Owner'
                              : selectedSeatForMod.role === 'leader' ||
                                leaderMemberIds.has(selectedSeatForMod.userId)
                              ? 'Leader'
                              : 'Member'}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 mt-0.5">
                        <span>Seat #{selectedSeatForMod.seatNumber}</span>
                        <span>•</span>
                        <span
                          className={
                            selectedSeatForMod.isLocked
                              ? 'text-amber-600 dark:text-amber-400 font-medium'
                              : selectedSeatForMod.isMuted
                              ? 'text-rose-500 font-medium'
                              : selectedSeatForMod.name
                              ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                              : ''
                          }
                        >
                          {selectedSeatForMod.isLocked
                            ? 'Locked'
                            : selectedSeatForMod.isMuted
                            ? 'Muted'
                            : selectedSeatForMod.name
                            ? 'On mic'
                            : 'Empty'}
                        </span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedSeatForMod(null)}
                    aria-label="Close"
                    className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 flex items-center justify-center text-[var(--text-muted)] cursor-pointer transition-colors shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Primary CTA for empty unlocked seat */}
                {!selectedSeatForMod.name && !selectedSeatForMod.isLocked && (
                  <button
                    type="button"
                    onClick={() => {
                      const targetNum = selectedSeatForMod.seatNumber
                      const token = getAuthToken()
                      if (token && activeRoom?.id?.startsWith('ROOM-')) {
                        takeRoomSeatApi(activeRoom.id, targetNum, token).catch((err: any) => {
                          setRoomDebugError(`Take seat #${targetNum} failed: ${err?.message || 'Unknown error'}`)
                        })
                      }
                      setSeats((prev) =>
                        prev.map((s) => {
                          if (
                            (s.userId === myId && myId !== 0) ||
                            s.name === myName ||
                            (s.isHost && activeRoom?.isMine)
                          ) {
                            return { seatNumber: s.seatNumber }
                          }
                          if (s.seatNumber === targetNum) {
                            return {
                              seatNumber: targetNum,
                              userId: myId,
                              name: myName,
                              avatarInitial: myName.charAt(0).toUpperCase(),
                              avatarImage: normalizeImageUrl(currentUser?.profile_image),
                              isHost: activeRoom?.isMine,
                              isMuted: !isMicOn,
                              isSpeaking: isMicOn,
                            }
                          }
                          return s
                        })
                      )
                      showToast(`Moved to Seat #${targetNum}`)
                      setSelectedSeatForMod(null)
                    }}
                    className="w-full py-3 rounded-2xl bg-[var(--accent)] hover:opacity-95 active:scale-[0.99] text-white text-sm font-semibold flex items-center justify-center gap-2 mb-3.5 cursor-pointer transition-all shadow-sm"
                  >
                    <Mic className="w-4 h-4" />
                    <span>Take Seat #{selectedSeatForMod.seatNumber}</span>
                  </button>
                )}

                {/* Symmetrical Quick Actions Grid */}
                <div
                  className={`grid gap-2.5 ${
                    selectedSeatForMod.userId && activeRoom?.isMine
                      ? 'grid-cols-3'
                      : 'grid-cols-2'
                  }`}
                >
                  {/* Lock / Unlock Seat */}
                  <button
                    type="button"
                    onClick={() => {
                      const token = getAuthToken()
                      const targetSeatNo = selectedSeatForMod.seatNumber
                      const wasLocked = Boolean(selectedSeatForMod.isLocked)
                      setSeats((prev) =>
                        prev.map((s) =>
                          s.seatNumber === targetSeatNo
                            ? { ...s, isLocked: !wasLocked }
                            : s
                        )
                      )
                      if (token && activeRoom?.id) {
                        const fn = wasLocked ? unlockRoomSeatApi : lockRoomSeatApi
                        fn(activeRoom.id, targetSeatNo, token)
                          .then(() => {
                            showToast(wasLocked ? 'Seat unlocked' : 'Seat locked')
                          })
                          .catch((err: any) => {
                            // Revert optimistic lock state when backend rejects
                            setSeats((prev) =>
                              prev.map((s) =>
                                s.seatNumber === targetSeatNo
                                  ? { ...s, isLocked: wasLocked }
                                  : s
                              )
                            )
                            const msg = err?.message || 'Unknown error'
                            setRoomDebugError(`${wasLocked ? 'Unlock' : 'Lock'} seat failed: ${msg}`)
                            showToast(msg)
                          })
                      } else {
                        showToast(wasLocked ? 'Seat unlocked' : 'Seat locked')
                      }
                      setSelectedSeatForMod(null)
                    }}
                    className={`flex flex-col items-center justify-center gap-2 py-3.5 px-2 rounded-2xl border active:scale-[0.97] transition-all cursor-pointer ${
                      isDark
                        ? 'bg-white/[0.06] border-white/10 hover:bg-white/[0.1]'
                        : 'bg-white border-slate-200/90 shadow-xs hover:bg-slate-50'
                    }`}
                  >
                    <span className="w-10 h-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                      <Lock className="w-[18px] h-[18px] stroke-[2.25]" />
                    </span>
                    <span className="text-[11.5px] font-semibold leading-tight text-center text-[var(--text-primary)]">
                      {selectedSeatForMod.isLocked ? 'Unlock' : 'Lock'}
                    </span>
                  </button>

                  {/* Empty Seat: Mute / Unmute Seat */}
                  {!selectedSeatForMod.userId && (
                    <button
                      type="button"
                      onClick={() => {
                        const token = getAuthToken()
                        const targetSeatNo = selectedSeatForMod.seatNumber
                        const wasMuted = Boolean(selectedSeatForMod.isMuted)
                        setSeats((prev) =>
                          prev.map((s) =>
                            s.seatNumber === targetSeatNo
                              ? { ...s, isMuted: !wasMuted }
                              : s
                          )
                        )
                        if (token && activeRoom?.id) {
                          const fn = wasMuted ? unmuteRoomSeatApi : muteRoomSeatApi
                          fn(activeRoom.id, targetSeatNo, token)
                            .then(() => {
                              showToast(wasMuted ? 'Seat unmuted' : 'Seat muted')
                            })
                            .catch((err: any) => {
                              setSeats((prev) =>
                                prev.map((s) =>
                                  s.seatNumber === targetSeatNo
                                    ? { ...s, isMuted: wasMuted }
                                    : s
                                )
                              )
                              const msg = err?.message || 'Unknown error'
                              setRoomDebugError(`${wasMuted ? 'Unmute' : 'Mute'} seat failed: ${msg}`)
                              showToast(msg)
                            })
                        } else {
                          showToast(wasMuted ? 'Seat unmuted' : 'Seat muted')
                        }
                        setSelectedSeatForMod(null)
                      }}
                      className={`flex flex-col items-center justify-center gap-2 py-3.5 px-2 rounded-2xl border active:scale-[0.97] transition-all cursor-pointer ${
                        isDark
                          ? 'bg-white/[0.06] border-white/10 hover:bg-white/[0.1]'
                          : 'bg-white border-slate-200/90 shadow-xs hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          selectedSeatForMod.isMuted
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-200 text-slate-800'
                        }`}
                      >
                        {selectedSeatForMod.isMuted ? (
                          <Mic className="w-[18px] h-[18px] stroke-[2.25]" />
                        ) : (
                          <MicOff className="w-[18px] h-[18px] stroke-[2.25]" />
                        )}
                      </span>
                      <span className="text-[11.5px] font-semibold leading-tight text-center text-[var(--text-primary)]">
                        {selectedSeatForMod.isMuted ? 'Unmute' : 'Mute'}
                      </span>
                    </button>
                  )}

                  {/* Occupied Seat: Mute/Unmute Member + Make Leader */}
                  {selectedSeatForMod.userId && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const token = getAuthToken()
                          const wasMuted = Boolean(selectedSeatForMod.isMuted)
                          if (token && activeRoom?.id && selectedSeatForMod.userId) {
                            const fn = wasMuted ? unmuteRoomMemberApi : muteRoomMemberApi
                            fn(activeRoom.id, selectedSeatForMod.userId, token)
                              .then(() => {
                                setSeats((prev) =>
                                  prev.map((s) =>
                                    s.seatNumber === selectedSeatForMod.seatNumber
                                      ? { ...s, isMuted: !wasMuted }
                                      : s
                                  )
                                )
                                showToast(`${wasMuted ? 'Unmuted' : 'Muted'} ${selectedSeatForMod.name}`)
                              })
                              .catch((err: any) => {
                                setRoomDebugError(`${wasMuted ? 'Unmute' : 'Mute'} member failed: ${err?.message || 'Unknown error'}`)
                              })
                          }
                          setSelectedSeatForMod(null)
                        }}
                        className={`flex flex-col items-center justify-center gap-2 py-3.5 px-2 rounded-2xl border active:scale-[0.97] transition-all cursor-pointer ${
                          isDark
                            ? 'bg-white/[0.06] border-white/10 hover:bg-white/[0.1]'
                            : 'bg-white border-slate-200/90 shadow-xs hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            selectedSeatForMod.isMuted
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-200 text-slate-800'
                          }`}
                        >
                          {selectedSeatForMod.isMuted ? (
                            <Volume2 className="w-[18px] h-[18px] stroke-[2.25]" />
                          ) : (
                            <VolumeX className="w-[18px] h-[18px] stroke-[2.25]" />
                          )}
                        </span>
                        <span className="text-[11.5px] font-semibold leading-tight text-center text-[var(--text-primary)]">
                          {selectedSeatForMod.isMuted ? 'Unmute' : 'Mute'}
                        </span>
                      </button>

                      {activeRoom?.isMine && (
                        <button
                          type="button"
                          onClick={() => {
                            const token = getAuthToken()
                            const targetUid = selectedSeatForMod.userId
                            if (token && activeRoom?.id && targetUid) {
                              assignRoomGroupLeaderApi(activeRoom.id, targetUid, token)
                                .then(() => {
                                  setLeaderMemberIds((prev) => new Set([...prev, targetUid]))
                                  setSeats((prev) =>
                                    prev.map((s) =>
                                      s.userId === targetUid ? { ...s, role: 'leader', isHost: true } : s
                                    )
                                  )
                                  showToast(`${selectedSeatForMod.name} promoted to Leader`)
                                })
                                .catch((err: any) => {
                                  const msg = err?.message || 'Unknown error'
                                  setRoomDebugError(`Make leader failed: ${msg}`)
                                  showToast(msg)
                                })
                            }
                            setSelectedSeatForMod(null)
                          }}
                          className={`flex flex-col items-center justify-center gap-2 py-3.5 px-2 rounded-2xl border active:scale-[0.97] transition-all cursor-pointer ${
                            isDark
                              ? 'bg-white/[0.06] border-white/10 hover:bg-white/[0.1]'
                              : 'bg-white border-slate-200/90 shadow-xs hover:bg-slate-50'
                          }`}
                        >
                          <span className="w-10 h-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                            <Crown className="w-[18px] h-[18px] stroke-[2.25]" />
                          </span>
                          <span className="text-[11.5px] font-semibold leading-tight text-center text-[var(--text-primary)]">
                            {leaderMemberIds.has(selectedSeatForMod.userId) ? 'Leader' : 'Make Leader'}
                          </span>
                        </button>
                      )}
                    </>
                  )}
                </div>

                {/* Destructive Action (2-step confirm) */}
                {selectedSeatForMod.userId && (
                  !confirmKickSeat ? (
                    <button
                      type="button"
                      onClick={() => setConfirmKickSeat(true)}
                      className={`w-full mt-3.5 py-3 rounded-2xl border active:scale-[0.99] text-[13px] font-semibold flex items-center justify-center transition-all cursor-pointer ${
                        isDark
                          ? 'bg-rose-500/15 border-rose-500/30 text-rose-400 hover:bg-rose-500/20'
                          : 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100'
                      }`}
                    >
                      Kick from Seat
                    </button>
                  ) : (
                    <div className="mt-3.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmKickSeat(false)}
                        className={`flex-1 py-3 rounded-2xl border text-[13px] font-semibold cursor-pointer ${
                          isDark
                            ? 'bg-white/10 border-white/15 text-white'
                            : 'bg-slate-100 border-slate-200 text-slate-700'
                        }`}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const token = getAuthToken()
                          const targetUid = selectedSeatForMod.userId
                          const targetSeatNo = selectedSeatForMod.seatNumber
                          const targetName = selectedSeatForMod.name
                          if (token && activeRoom?.id && targetUid) {
                            kickMemberFromSeatApi(activeRoom.id, targetUid, token)
                              .then(() => {
                                setSeats((prev) =>
                                  prev.map((s) =>
                                    s.seatNumber === targetSeatNo
                                      ? { seatNumber: s.seatNumber }
                                      : s
                                  )
                                )
                                if (targetName) triggerKickout(targetName)
                                logAdminAction(`Removed ${targetName || `User #${targetUid}`} from seat ${targetSeatNo}`)
                                showToast(`Removed ${targetName} from seat`)
                              })
                              .catch((err: any) => {
                                const msg = err?.message || 'Unknown error'
                                setRoomDebugError(`Kick failed: ${msg}`)
                                showToast(msg)
                              })
                          }
                          setConfirmKickSeat(false)
                          setSelectedSeatForMod(null)
                        }}
                        className="flex-1 py-3 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white text-[13px] font-semibold cursor-pointer"
                      >
                        Confirm Kick
                      </button>
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {/* Top Options Panel sliding down from top (ported from dialog_voice_room_settings_layout.xml) */}
          {isRoomSettingsOpen && (
            <div
              className="fixed inset-0 z-[105] bg-black/45 backdrop-blur-[2px] flex items-start justify-center animate-fade-in"
              onClick={() => setIsRoomSettingsOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className={`w-full max-w-[471px] rounded-b-[24px] px-4 pt-6 pb-6 shadow-[0_12px_40px_rgba(0,0,0,0.22)] animate-slide-down ${
                  isDark
                    ? 'bg-[#0B2D24] text-white border-b border-white/10'
                    : 'bg-white text-[#232323] border-b border-black/5'
                }`}
              >
                {/* Row 1: Settings, Background, Lock, Share */}
                <div className="grid grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsRoomSettingsOpen(false)
                      setIsRoomSettingsPageOpen(true)
                    }}
                    className="flex flex-col items-center gap-2 py-1 cursor-pointer active:scale-95 transition-transform"
                  >
                    <span className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isDark ? 'bg-slate-500/20 text-slate-200' : 'bg-slate-100 text-slate-700'}`}>
                      <Settings className="w-5 h-5" />
                    </span>
                    <span className="text-[12px] font-medium text-center leading-tight">Settings</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsRoomSettingsOpen(false)
                      setIsThemePickerOpen(true)
                    }}
                    className="flex flex-col items-center gap-2 py-1 cursor-pointer active:scale-95 transition-transform"
                  >
                    <span className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isDark ? 'bg-fuchsia-500/20 text-fuchsia-300' : 'bg-fuchsia-50 text-fuchsia-600'}`}>
                      <Palette className="w-5 h-5" />
                    </span>
                    <span className="text-[12px] font-medium text-center leading-tight">Background</span>
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      if (!activeRoom.isMine && !(myId !== 0 && leaderMemberIds.has(myId))) {
                        showToast('Only host or leaders can manage room lock')
                        return
                      }
                      setIsRoomSettingsOpen(false)
                      setIsPinModalOpen(true)
                      setIsPinLoading(true)
                      const token = getAuthToken()
                      if (token && activeRoom.id.startsWith('ROOM-')) {
                        try {
                          const res: any = await getRoomPasswordApi(activeRoom.id, token)
                          setRoomPinCode(res?.data?.room_password || null)
                        } catch {
                          setRoomPinCode(null)
                        }
                      }
                      setIsPinLoading(false)
                    }}
                    className="flex flex-col items-center gap-2 py-1 cursor-pointer active:scale-95 transition-transform"
                  >
                    <span
                      className={`relative w-12 h-12 rounded-2xl flex items-center justify-center ${
                        activeRoom.isLocked || roomPinCode
                          ? isDark
                            ? 'bg-amber-500/30 text-amber-300 ring-1 ring-amber-400/50'
                            : 'bg-amber-100 text-amber-700 ring-1 ring-amber-300'
                          : isDark
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-amber-50 text-amber-600'
                      }`}
                    >
                      <KeyRound className="w-5 h-5" />
                      {(activeRoom.isLocked || roomPinCode) && (
                        <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#0B2D24]" />
                      )}
                    </span>
                    <span className="text-[12px] font-medium text-center leading-tight">
                      {activeRoom.isLocked || roomPinCode ? 'Locked' : 'Lock'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({ title: activeRoom.title, text: `Join my room ${activeRoom.id}` }).catch(() => {})
                      } else {
                        navigator.clipboard?.writeText(activeRoom.id).catch(() => {})
                        showToast(`Copied ${activeRoom.id}`)
                      }
                      setIsRoomSettingsOpen(false)
                    }}
                    className="flex flex-col items-center gap-2 py-1 cursor-pointer active:scale-95 transition-transform"
                  >
                    <span className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isDark ? 'bg-sky-500/20 text-sky-300' : 'bg-sky-50 text-sky-600'}`}>
                      <Share2 className="w-5 h-5" />
                    </span>
                    <span className="text-[12px] font-medium text-center leading-tight">Share</span>
                  </button>
                </div>

                {/* Row 2: Clean Chat, Members, Add Seats */}
                <div className="grid grid-cols-4 gap-2 mt-5">
                  <button
                    type="button"
                    onClick={() => {
                      setRoomMessages([])
                      showToast('Chat cleared')
                      setIsRoomSettingsOpen(false)
                    }}
                    className="flex flex-col items-center gap-2 py-1 cursor-pointer active:scale-95 transition-transform"
                  >
                    <span className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isDark ? 'bg-white/10 text-white/80' : 'bg-slate-100 text-slate-700'}`}>
                      <Eraser className="w-5 h-5" />
                    </span>
                    <span className="text-[12px] font-medium text-center leading-tight">Clean Chat</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsRoomSettingsOpen(false)
                      setIsMembersModalOpen(true)
                    }}
                    className="flex flex-col items-center gap-2 py-1 cursor-pointer active:scale-95 transition-transform"
                  >
                    <span className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isDark ? 'bg-indigo-500/20 text-indigo-300' : 'bg-indigo-50 text-indigo-600'}`}>
                      <Users className="w-5 h-5" />
                    </span>
                    <span className="text-[12px] font-medium text-center leading-tight">Members</span>
                  </button>

                  {activeRoom.isMine && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsRoomSettingsOpen(false)
                        setSeatsToAdd(5)
                        setIsSeatPickerOpen(true)
                      }}
                      className="flex flex-col items-center gap-2 py-1 cursor-pointer active:scale-95 transition-transform"
                    >
                      <span className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isDark ? 'bg-emerald-500/20 text-emerald-300' : 'bg-emerald-50 text-emerald-600'}`}>
                        <Armchair className="w-5 h-5" />
                      </span>
                      <span className="text-[12px] font-medium text-center leading-tight">Add Seats</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Complete Full-Screen Room Settings (all items from activity_voice_room_settings.xml + sub-screens) */}
          <RoomSettingsModal
            open={isRoomSettingsPageOpen}
            isDark={isDark}
            roomTitle={activeRoom.title}
            roomAnnouncement={roomAnnouncement}
            seatCount={seats.length}
            coverPreview={roomCoverGradient}
            settings={roomSettings}
            mutedMembers={Array.from(mutedMemberIds).map((id) => {
              const found = allUsersList.find((u) => Number(u.id) === id)
              return { id, name: found?.name || `User #${id}` }
            })}
            admins={Array.from(leaderMemberIds).map((uid) => {
              const found = allUsersList.find((u) => Number(u.id) === uid)
              const perms = adminPermsMap[uid] || {
                canMute: true,
                canKick: true,
                canLockSeat: true,
                canEditAnnouncement: false,
                canManageTheme: false,
              }
              return { userId: uid, name: found?.name || `Leader #${uid}`, ...perms }
            })}
            onClose={() => setIsRoomSettingsPageOpen(false)}
            onUpdateSettings={(patch, label) => {
              setRoomSettings((prev) => ({ ...prev, ...patch }))
              logAdminAction(label)
              showToast(label)
            }}
            onRenameRoom={(newName) => {
              setActiveRoom((prev) => (prev ? { ...prev, title: newName } : prev))
              setRooms((prev) => prev.map((r) => (r.id === activeRoom.id ? { ...r, title: newName } : r)))
              logAdminAction(`Renamed room to "${newName}"`)
              showToast('Room name updated')
            }}
            onPickCover={(gradient, label) => {
              setRoomCoverGradient(gradient)
              logAdminAction(`Changed cover to ${label}`)
              showToast(`Cover set: ${label}`)
            }}
            onOpenAnnouncement={() => {
              setAnnouncementDraft(roomAnnouncement)
              setIsAnnouncementModalOpen(true)
            }}
            onOpenAddSeats={() => {
              if (!activeRoom.isMine) {
                showToast('Only room owner can add seats')
                return
              }
              setSeatsToAdd(5)
              setIsSeatPickerOpen(true)
            }}
            onOpenThemePicker={() => setIsThemePickerOpen(true)}
            onClearChat={() => {
              setRoomMessages([])
              logAdminAction('Cleared room chat')
              showToast('Chat cleared')
            }}
            onOpenBlacklist={() => setIsBlacklistOpen(true)}
            onOpenAdminRecords={() => setIsAdminRecordsOpen(true)}
            onUnmuteMember={(userId) => {
              setMutedMemberIds((prev) => {
                const next = new Set(prev)
                next.delete(userId)
                return next
              })
              logAdminAction(`Unmuted user #${userId}`)
              showToast('Member unmuted')
            }}
            onToggleAdminPerm={(userId, key) => {
              setAdminPermsMap((prev) => {
                const current = prev[userId] || {
                  canMute: true,
                  canKick: true,
                  canLockSeat: true,
                  canEditAnnouncement: false,
                  canManageTheme: false,
                }
                const nextVal = !current[key]
                logAdminAction(`Updated admin #${userId} permission (${key}: ${nextVal ? 'On' : 'Off'})`)
                return { ...prev, [userId]: { ...current, [key]: nextVal } }
              })
            }}
          />

          {/* In-Room Ranking & Sponsors Modal */}
          <RoomSponsorsModal
            open={isSponsorsOpen}
            sponsors={roomSponsors}
            onClose={() => setIsSponsorsOpen(false)}
            isDark={isDark}
          />

          {/* Level / Medals / Intimacy Modal */}
          <RoomLevelMedalsModal
            open={isLevelMedalsOpen}
            roomLevel={Math.max(1, Math.floor((roomSponsors[0]?.coins || 0) / 100) + 1)}
            xp={roomSponsors.reduce((sum, s) => sum + s.coins, 0)}
            isDark={isDark}
            onClose={() => setIsLevelMedalsOpen(false)}
            onToast={showToast}
          />

          {/* Club / Tribe & Room Activities Modal */}
          <ClubActivitiesModal
            open={isClubModalOpen}
            isDark={isDark}
            onClose={() => setIsClubModalOpen(false)}
            onToast={showToast}
          />

          {/* Music / BGM Player Modal */}
          <RoomMusicPlayerModal
            open={isMusicPlayerOpen}
            isDark={isDark}
            onClose={() => setIsMusicPlayerOpen(false)}
            onToast={showToast}
          />

          {/* Game Shells & Greedy Cat Modal */}
          <GameShellsModal
            open={isGameShellsOpen}
            isDark={isDark}
            onClose={() => setIsGameShellsOpen(false)}
            onToast={showToast}
          />

          {/* Room-to-Room Link Modal */}
          <RoomLinkModal
            open={isRoomLinkOpen}
            isDark={isDark}
            onClose={() => setIsRoomLinkOpen(false)}
            onStartLink={(target, mins) => {
              logAdminAction(`Sent Room Link invite to ${target} (${mins}m)`)
              showToast(`Link invite sent to ${target} (${mins}m)`)
              setMarqueeMessage(`🔗 Linking with ${target} for ${mins} minutes!`)
            }}
          />

          {/* Pre-Join Room Preview Modal */}
          <PreJoinPreviewModal
            open={Boolean(preJoinRoom)}
            roomTitle={preJoinRoom?.title || ''}
            hostName={preJoinRoom?.hostName || ''}
            listenersCount={preJoinRoom?.listenersCount || 0}
            isDark={isDark}
            onCancel={() => setPreJoinRoom(null)}
            onConfirmJoin={() => {
              if (preJoinRoom) setActiveRoom(preJoinRoom)
              setPreJoinRoom(null)
            }}
          />

          {/* Fullscreen Salute Lv1-5, Kickout & Punish Exit */}
          <SaluteFullscreenOverlay salute={saluteOverlay} />
          <KickoutOverlay targetName={kickoutName} />
          <PunishExitDialog
            open={isPunishExitOpen}
            isDark={isDark}
            onCancel={() => setIsPunishExitOpen(false)}
            onConfirmExit={() => {
              setIsPunishExitOpen(false)
              setPkState((prev) => ({ ...prev, active: false, result: 'none' }))
              setActiveRoom(null)
            }}
          />

          {/* Announcement Editor Modal */}
          {isAnnouncementModalOpen && (
            <div
              className="fixed inset-0 z-[120] bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4 animate-fade-in"
              onClick={() => setIsAnnouncementModalOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[360px] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-3xl p-5 shadow-2xl border border-black/10 dark:border-white/10"
              >
                <h3 className="text-[16px] font-black mb-3">Room Announcement</h3>
                <textarea
                  rows={4}
                  value={announcementDraft}
                  onChange={(e) => setAnnouncementDraft(e.target.value)}
                  placeholder="Write a welcome message or room rules..."
                  className={`w-full rounded-2xl p-3 text-xs resize-none focus:outline-none border ${
                    isDark
                      ? 'bg-white/[0.06] border-white/10 text-white placeholder-white/40'
                      : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400'
                  }`}
                />
                <div className="flex items-center gap-2 mt-4">
                  <button
                    type="button"
                    onClick={() => setIsAnnouncementModalOpen(false)}
                    className={`flex-1 py-2.5 rounded-2xl border text-[13px] font-semibold cursor-pointer ${
                      isDark ? 'bg-white/10 border-white/15 text-white' : 'bg-slate-100 border-slate-200 text-slate-700'
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRoomAnnouncement(announcementDraft.trim())
                      setIsAnnouncementModalOpen(false)
                      showToast('Announcement saved')
                    }}
                    className="flex-1 py-2.5 rounded-2xl bg-[var(--accent)] text-white text-[13px] font-semibold cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Blacklist Screen (ported from activity_room_blacklist.xml) */}
          {isBlacklistOpen && (
            <div
              className={`fixed inset-0 z-[115] w-full max-w-[471px] mx-auto flex flex-col animate-fade-in ${
                isDark ? 'bg-[#041B15] text-white' : 'bg-white text-[#303030]'
              }`}
            >
              <div className={`h-14 px-3 flex items-center gap-2 shrink-0 border-b ${isDark ? 'bg-[#07241C] border-white/10' : 'bg-white border-black/5'}`}>
                <button
                  type="button"
                  onClick={() => setIsBlacklistOpen(false)}
                  className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5 stroke-[2.25]" />
                </button>
                <h2 className="text-[17px] font-bold">Blacklist</h2>
              </div>
              <div className="flex items-center gap-2 px-4 py-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setBlacklistTab('permanent')}
                  className={`px-3 py-1 rounded-full text-[12px] font-bold cursor-pointer ${
                    blacklistTab === 'permanent'
                      ? 'bg-[var(--accent)] text-white'
                      : isDark
                      ? 'bg-white/10 text-white/70'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Permanent
                </button>
                <button
                  type="button"
                  onClick={() => setBlacklistTab('temporary')}
                  className={`px-3 py-1 rounded-full text-[12px] font-bold cursor-pointer ${
                    blacklistTab === 'temporary'
                      ? 'bg-[var(--accent)] text-white'
                      : isDark
                      ? 'bg-white/10 text-white/70'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Temporary
                </button>
              </div>
              <div className="flex-1 flex flex-col items-center justify-center px-6 text-center text-[var(--text-muted)]">
                <Ban className="w-10 h-10 mb-2 opacity-40" />
                <p className="text-sm font-semibold">No {blacklistTab} banned users</p>
                <p className="text-xs mt-1 opacity-75">Connected to backend once blacklist API is live</p>
              </div>
            </div>
          )}

          {/* Admin Records Screen */}
          {isAdminRecordsOpen && (
            <div
              className={`fixed inset-0 z-[115] w-full max-w-[471px] mx-auto flex flex-col animate-fade-in ${
                isDark ? 'bg-[#041B15] text-white' : 'bg-white text-[#303030]'
              }`}
            >
              <div className={`h-14 px-3 flex items-center gap-2 shrink-0 border-b ${isDark ? 'bg-[#07241C] border-white/10' : 'bg-white border-black/5'}`}>
                <button
                  type="button"
                  onClick={() => setIsAdminRecordsOpen(false)}
                  className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5 stroke-[2.25]" />
                </button>
                <h2 className="text-[17px] font-bold">Admin Records</h2>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {adminRecords.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center px-6 text-center text-[var(--text-muted)]">
                    <ClipboardList className="w-10 h-10 mb-2 opacity-40" />
                    <p className="text-sm font-semibold">No admin records yet</p>
                    <p className="text-xs mt-1 opacity-75">Mutes, kicks, locks, and role changes will appear here</p>
                  </div>
                ) : (
                  adminRecords.map((rec) => (
                    <div
                      key={rec.id}
                      className={`px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2 ${
                        isDark ? 'bg-[#07241C]' : 'bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">{rec.action}</p>
                        <p className="text-[10.5px] opacity-65">by {rec.actor}</p>
                      </div>
                      <span className="text-[10px] font-semibold opacity-55 shrink-0">{rec.time}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Room Background / Theme Picker Sheet (ported from voice_room_settings_background_list & item_voice_room_background) */}
          {isThemePickerOpen && (
            <div
              className="fixed inset-0 z-[115] bg-black/55 backdrop-blur-[2px] flex items-end justify-center animate-fade-in"
              onClick={() => setIsThemePickerOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[471px] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-t-[28px] px-5 pt-2.5 pb-6 shadow-2xl border-t border-black/5 dark:border-white/10 animate-slide-up max-h-[75vh] flex flex-col"
              >
                <div className="w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-3 shrink-0" />
                <div className="flex items-center justify-between mb-4 shrink-0">
                  <h3 className="text-[16px] font-black">Room Theme</h3>
                  <button
                    type="button"
                    onClick={() => setIsThemePickerOpen(false)}
                    className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-[var(--text-muted)] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3 overflow-y-auto no-scrollbar pb-1">
                  {ROOM_THEMES.map((theme) => {
                    const isSelected = roomThemeId === theme.id
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => {
                          setRoomThemeId(theme.id)
                          try {
                            localStorage.setItem(`uada_room_theme_${activeRoom.id}`, theme.id)
                          } catch {}
                          showToast(`Theme set to ${theme.name}`)
                        }}
                        className={`relative aspect-[5/7] rounded-xl overflow-hidden cursor-pointer transition-all active:scale-[0.97] ${
                          isSelected
                            ? 'ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg-primary)]'
                            : 'border border-black/10 dark:border-white/10'
                        }`}
                        style={
                          theme.gradient
                            ? { background: theme.gradient }
                            : undefined
                        }
                      >
                        {theme.image ? (
                          <img
                            src={theme.image}
                            alt={theme.name}
                            className="w-full h-full object-cover"
                          />
                        ) : !theme.gradient ? (
                          <div className={`w-full h-full ${isDark ? 'bg-[#07241C]' : 'bg-[#EBF0F5]'}`} />
                        ) : null}

                        {isSelected && (
                          <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[var(--accent)] text-white flex items-center justify-center shadow-sm">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}

                        <span className="absolute inset-x-0 bottom-0 py-1.5 text-[11px] font-bold text-white bg-black/35 backdrop-blur-[2px] text-center">
                          {theme.name}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Leave Room Confirmation Modal */}
          {isLeaveConfirmOpen && (
            <div
              className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4 animate-fade-in"
              onClick={() => setIsLeaveConfirmOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[330px] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-3xl p-5 shadow-2xl border border-black/10 dark:border-white/10 text-center"
              >
                <div className={`w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center ${isDark ? 'bg-rose-500/20 text-rose-400' : 'bg-rose-50 text-rose-500'}`}>
                  <Power className="w-5 h-5 stroke-[2.5]" />
                </div>
                <h3 className="text-[16px] font-black">Leave Room?</h3>
                <p className="text-xs text-[var(--text-muted)] mt-1 mb-5">
                  Are you sure you want to leave <span className="font-semibold text-[var(--text-primary)]">{activeRoom.title}</span>?
                </p>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsLeaveConfirmOpen(false)}
                    className={`flex-1 py-2.5 rounded-2xl border text-[13px] font-semibold cursor-pointer ${
                      isDark
                        ? 'bg-white/10 border-white/15 text-white hover:bg-white/15'
                        : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Stay
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const roomId = activeRoom.id
                      const token = getAuthToken()
                      setIsLeaveConfirmOpen(false)
                      sessionStorage.removeItem('open_room_uid')
                      try {
                        localStorage.removeItem(`uada_room_seats_${roomId}`)
                      } catch { }
                      leaveLiveRoom(roomId)
                      setSeats((prev) =>
                        prev.map((s) =>
                          (s.userId === myId && myId !== 0) || s.name === myName
                            ? { seatNumber: s.seatNumber, isLocked: s.isLocked }
                            : s
                        )
                      )
                      setActiveRoom(null)
                      showToast('Left room')
                      if (token && roomId.startsWith('ROOM-')) {
                        await kickMemberFromSeatApi(roomId, myId, token).catch(() => { })
                        await removeRoomMemberApi(roomId, myId, token).catch(() => { })
                      }
                    }}
                    className="flex-1 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white text-[13px] font-semibold cursor-pointer"
                  >
                    Leave
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 6-Digit Room Lock PIN Modal (modeled on recovered dialog_voice_room_lock_setting) */}
          {isPinModalOpen && (
            <div
              className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4 animate-fade-in"
              onClick={() => setIsPinModalOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[360px] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-3xl p-6 shadow-2xl border border-black/10 dark:border-white/10 text-center"
              >
                <div className="flex justify-end -mt-2 -mr-2 mb-1">
                  <button
                    type="button"
                    onClick={() => setIsPinModalOpen(false)}
                    className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-[var(--text-muted)] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="text-[17px] font-black">Room Lock PIN</h3>
                <p className="text-xs text-[var(--text-muted)] mt-1 mb-5">
                  Share this 6-digit code with invited guests
                </p>

                <div className="flex items-center justify-center gap-2 mb-5" dir="ltr">
                  {Array.from({ length: 6 }).map((_, idx) => {
                    const digit = roomPinCode ? roomPinCode[idx] : ''
                    return (
                      <div
                        key={idx}
                        className={`w-10 h-14 rounded-xl border flex items-center justify-center text-2xl font-black ${
                          isDark
                            ? 'bg-white/[0.06] border-white/15 text-sky-300'
                            : 'bg-slate-50 border-slate-200 text-sky-600'
                        }`}
                      >
                        {isPinLoading ? '·' : digit || '—'}
                      </div>
                    )
                  })}
                </div>

                <div className="flex items-center gap-2">
                  {roomPinCode && (
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(roomPinCode).catch(() => {})
                        showToast('PIN copied')
                      }}
                      className={`flex-1 py-3 rounded-2xl border text-[13px] font-semibold cursor-pointer ${
                        isDark
                          ? 'bg-white/10 border-white/15 text-white'
                          : 'bg-slate-100 border-slate-200 text-slate-700'
                      }`}
                    >
                      Copy PIN
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isPinLoading}
                    onClick={async () => {
                      const token = getAuthToken()
                      if (!token || !activeRoom.id.startsWith('ROOM-')) return
                      setIsPinLoading(true)
                      try {
                        const res: any = await generateRoomPasswordApi(activeRoom.id, token)
                        const code = res?.data?.room_password || null
                        setRoomPinCode(code)
                        if (code) {
                          setActiveRoom((prev) => (prev ? { ...prev, isLocked: true } : prev))
                          setRooms((prev) =>
                            prev.map((r) => (r.id === activeRoom.id ? { ...r, isLocked: true } : r))
                          )
                        }
                        showToast('New 6-digit PIN generated')
                      } catch (err: any) {
                        showToast(err?.message || 'Could not generate PIN')
                      } finally {
                        setIsPinLoading(false)
                      }
                    }}
                    className="flex-1 py-3 rounded-2xl bg-[var(--accent)] hover:opacity-95 disabled:opacity-50 text-white text-[13px] font-semibold cursor-pointer"
                  >
                    {roomPinCode ? 'Regenerate' : 'Generate PIN'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Add Seats Picker Sheet (modeled on recovered dialog_seat_num_setting_layout) */}
          {isSeatPickerOpen && (
            <div
              className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-[2px] flex items-end justify-center animate-fade-in"
              onClick={() => setIsSeatPickerOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[471px] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-t-[28px] px-5 pt-3 pb-8 shadow-2xl border-t border-black/5 dark:border-white/10 animate-slide-up"
              >
                <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-white/25 mx-auto mb-4" />
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-[15px] font-black">Add Mic Seats</h3>
                  <button
                    type="button"
                    onClick={() => setIsSeatPickerOpen(false)}
                    className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-[var(--text-muted)] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-[var(--text-muted)] mb-4">
                  Currently {seats.length} seats on stage
                </p>

                <div className="grid grid-cols-4 gap-2.5 mb-5">
                  {[5, 10, 15, 20].map((count) => {
                    const selected = seatsToAdd === count
                    const rows = count / 5
                    return (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setSeatsToAdd(count)}
                        className={`py-3 rounded-2xl border text-center cursor-pointer transition-all flex flex-col items-center justify-center ${
                          selected
                            ? 'bg-[var(--accent)] border-[var(--accent)] text-white shadow-sm'
                            : isDark
                            ? 'bg-white/[0.06] border-white/10 text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-800'
                        }`}
                      >
                        <span className="font-bold text-sm leading-tight">+{count}</span>
                        <span className={`text-[10px] mt-0.5 ${selected ? 'text-white/80' : 'text-[var(--text-muted)]'}`}>
                          {rows} {rows === 1 ? 'row' : 'rows'}
                        </span>
                      </button>
                    )
                  })}
                </div>

                <button
                  type="button"
                  disabled={isAddingSeats}
                  onClick={async () => {
                    const token = getAuthToken()
                    if (!token || !activeRoom.id.startsWith('ROOM-')) return
                    setIsAddingSeats(true)
                    try {
                      await addRoomSeatsApi(activeRoom.id, seatsToAdd, token)
                      setSeats((prev) => {
                        const start = prev.length > 0 ? Math.max(...prev.map((s) => s.seatNumber)) : 0
                        const added: SeatMember[] = Array.from({ length: seatsToAdd }, (_, i) => ({
                          seatNumber: start + i + 1,
                        }))
                        return [...prev, ...added]
                      })
                      showToast(`Added ${seatsToAdd} seat${seatsToAdd > 1 ? 's' : ''}`)
                      setIsSeatPickerOpen(false)
                    } catch (err: any) {
                      showToast(err?.message || 'Could not add seats')
                    } finally {
                      setIsAddingSeats(false)
                    }
                  }}
                  className="w-full py-3 rounded-2xl bg-[var(--accent)] hover:opacity-95 disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
                >
                  {isAddingSeats
                    ? 'Adding...'
                    : `Add ${seatsToAdd} Seats (${seatsToAdd / 5} ${seatsToAdd / 5 === 1 ? 'row' : 'rows'})`}
                </button>
              </div>
            </div>
          )}

          {/* Invite & Manage Room Members Modal */}
          {isMembersModalOpen && (
            <div
              className="fixed inset-0 z-[100] bg-black/65 backdrop-blur-xs flex items-end justify-center p-3 animate-fade-in"
              onClick={() => setIsMembersModalOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="bg-[var(--bg-primary)] text-[var(--text-primary)] border border-black/10 dark:border-white/10 rounded-t-3xl sm:rounded-3xl px-4 pt-3 pb-5 w-full max-w-[440px] max-h-[78vh] flex flex-col shadow-2xl animate-slide-up"
              >
                {/* iOS Sheet Drag Handle */}
                <div className="w-10 h-1 rounded-full bg-[var(--text-muted)]/30 mx-auto mb-3 shrink-0" />

                <div className="flex items-center justify-between pb-3 shrink-0">
                  <h3 className="text-[15px] font-black flex items-center gap-2">
                    <Users className="w-4 h-4 text-[var(--accent)]" />
                    <span>Invite & Manage Members</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsMembersModalOpen(false)}
                    className="neu-btn w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Search Input */}
                <div className="neu-inset flex items-center gap-2 rounded-xl px-3 py-2 mb-3 shrink-0">
                  <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                  <input
                    type="text"
                    value={memberSearch}
                    onChange={(e) => setMemberSearch(e.target.value)}
                    placeholder="Search by name or ID..."
                    className="w-full bg-transparent text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none"
                  />
                  {memberSearch && (
                    <button
                      type="button"
                      onClick={() => setMemberSearch('')}
                      className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto no-scrollbar pt-1 pb-2 space-y-2.5 px-0.5">
                  {allUsersList
                    .filter((u) => {
                      if (Number(u.id) === Number(myId)) return false
                      if (!memberSearch.trim()) return true
                      const q = memberSearch.toLowerCase()
                      return (
                        (u.name || '').toLowerCase().includes(q) ||
                        String(u.user_uid || u.id).toLowerCase().includes(q)
                      )
                    })
                    .map((u) => {
                      const uid = Number(u.id)
                      const isInRoom = invitedUserIds.has(uid)
                      return (
                        <div
                          key={uid}
                          className="neu-card flex items-center justify-between p-3 rounded-2xl"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="neu-inset w-9 h-9 rounded-full flex items-center justify-center text-xs font-black text-[var(--text-primary)] shrink-0 overflow-hidden">
                              {u.profile_image ? (
                                <img
                                  src={normalizeImageUrl(u.profile_image) || ''}
                                  alt={u.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span>{u.name ? u.name.charAt(0).toUpperCase() : 'U'}</span>
                              )}
                            </div>
                            <div className="flex flex-col min-w-0">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="text-xs font-bold text-[var(--text-primary)] truncate">{u.name}</span>
                                {leaderMemberIds.has(uid) && (
                                  <span
                                    className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold shrink-0 ${
                                      isDark
                                        ? 'bg-amber-500/20 text-amber-300'
                                        : 'bg-amber-100 text-amber-700'
                                    }`}
                                  >
                                    Leader
                                  </span>
                                )}
                                {mutedMemberIds.has(uid) && (
                                  <span
                                    className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold shrink-0 ${
                                      isDark
                                        ? 'bg-rose-500/20 text-rose-300'
                                        : 'bg-rose-100 text-rose-700'
                                    }`}
                                  >
                                    Muted
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-[var(--text-muted)]">ID: {u.user_uid || uid}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {isInRoom ? (
                              <>
                                {(activeRoom.isMine || (myId !== 0 && leaderMemberIds.has(myId))) && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const token = getAuthToken()
                                      const wasMuted = mutedMemberIds.has(uid)
                                      if (token && activeRoom.id.startsWith('ROOM-')) {
                                        const fn = wasMuted ? unmuteRoomMemberApi : muteRoomMemberApi
                                        fn(activeRoom.id, uid, token)
                                          .then(() => {
                                            setMutedMemberIds((prev) => {
                                              const next = new Set(prev)
                                              if (wasMuted) next.delete(uid)
                                              else next.add(uid)
                                              return next
                                            })
                                            setSeats((prev) =>
                                              prev.map((s) =>
                                                s.userId === uid ? { ...s, isMuted: !wasMuted } : s
                                              )
                                            )
                                            showToast(`${wasMuted ? 'Unmuted' : 'Muted'} ${u.name}`)
                                          })
                                          .catch((err: any) => {
                                            showToast(err?.message || `Could not ${wasMuted ? 'unmute' : 'mute'} ${u.name}`)
                                          })
                                      }
                                    }}
                                    className={`px-2 py-1 rounded-full text-[10px] font-bold cursor-pointer border transition-colors ${
                                      mutedMemberIds.has(uid)
                                        ? isDark
                                          ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/30'
                                          : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                                        : isDark
                                        ? 'bg-white/10 border-white/15 text-white/90 hover:bg-white/15'
                                        : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                                    }`}
                                  >
                                    {mutedMemberIds.has(uid) ? 'Unmute' : 'Mute'}
                                  </button>
                                )}
                                {activeRoom.isMine && (
                                  <>
                                    {!leaderMemberIds.has(uid) && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const token = getAuthToken()
                                          if (token && activeRoom.id.startsWith('ROOM-')) {
                                            assignRoomGroupLeaderApi(activeRoom.id, uid, token)
                                              .then(() => {
                                                setLeaderMemberIds((prev) => new Set([...prev, uid]))
                                                setSeats((prev) =>
                                                  prev.map((s) =>
                                                    s.userId === uid ? { ...s, role: 'leader', isHost: true } : s
                                                  )
                                                )
                                                showToast(`${u.name} is now Group Leader 👑`)
                                              })
                                              .catch((err: any) => {
                                                showToast(err?.message || `Could not promote ${u.name}`)
                                              })
                                          }
                                        }}
                                        className={`px-2 py-1 rounded-full text-[10px] font-bold cursor-pointer border transition-colors ${
                                          isDark
                                            ? 'bg-amber-500/20 border-amber-500/30 text-amber-300 hover:bg-amber-500/30'
                                            : 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100'
                                        }`}
                                      >
                                        Leader
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const token = getAuthToken()
                                        if (token && activeRoom.id.startsWith('ROOM-')) {
                                          removeRoomMemberApi(activeRoom.id, uid, token)
                                            .then(() => {
                                              setInvitedUserIds((prev) => {
                                                const next = new Set(prev)
                                                next.delete(uid)
                                                return next
                                              })
                                              setSeats((prev) =>
                                                prev.map((s) =>
                                                  s.userId === uid ? { seatNumber: s.seatNumber } : s
                                                )
                                              )
                                              showToast(`Removed ${u.name} from room`)
                                            })
                                            .catch((err: any) => {
                                              showToast(err?.message || `Could not remove ${u.name}`)
                                            })
                                        }
                                      }}
                                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer border transition-colors ${
                                        isDark
                                          ? 'bg-rose-500/20 border-rose-500/30 text-rose-300 hover:bg-rose-500/30'
                                          : 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100'
                                      }`}
                                    >
                                      Remove
                                    </button>
                                  </>
                                )}
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={async () => {
                                  const token = getAuthToken()
                                  if (token && activeRoom.id.startsWith('ROOM-')) {
                                    try {
                                      await addRoomMemberApi(activeRoom.id, uid, token)
                                    } catch (err: any) {
                                      showToast(err.message || `Could not invite ${u.name}`)
                                      return
                                    }
                                  }
                                  setInvitedUserIds((prev) => new Set([...prev, uid]))
                                  setActiveRoom((prev) =>
                                    prev
                                      ? { ...prev, listenersCount: prev.listenersCount + 1 }
                                      : prev
                                  )
                                  setSeats((prev) => {
                                    if (prev.some((s) => s.userId === uid)) return prev
                                    const emptyIdx = prev.findIndex((s) => !s.name && !s.isLocked)
                                    if (emptyIdx === -1) return prev
                                    const next = [...prev]
                                    next[emptyIdx] = {
                                      seatNumber: next[emptyIdx].seatNumber,
                                      userId: uid,
                                      name: u.name,
                                      avatarImage: normalizeImageUrl(u.profile_image),
                                      avatarInitial: u.name ? u.name.charAt(0).toUpperCase() : 'U',
                                      isMuted: true,
                                      isSpeaking: false,
                                    }
                                    return next
                                  })
                                  showToast(`Added ${u.name} to room!`)
                                }}
                                className="px-3 py-1 rounded-full bg-[#00dfb6] hover:bg-[#00c59e] text-[#06201a] text-[10.5px] font-black cursor-pointer active:scale-95 transition-all"
                              >
                                + Invite
                              </button>
                            )}
                          </div>
                        </div>
                      )
                    })}
                </div>
              </div>
            </div>
          )}

          {/* Full-Screen Video Calling Page (commented out for audio-only rooms) */}
          {/* {isVideoCallPageOpen && (
            <RoomVideoCallView
              roomTitle={activeRoom.title}
              myName={myName}
              localStream={localStreamRef.current}
              remoteStreams={remoteVideoStreams}
              isMicOn={isMicOn}
              isCameraOn={isCameraOn}
              isSpeakerOn={isSpeakerOn}
              onToggleMic={() => {
                const next = !isMicOn
                setIsMicOn(next)
                if (localStreamRef.current) {
                  localStreamRef.current.getAudioTracks().forEach((t) => (t.enabled = next))
                }
                if (activeRoom.id.startsWith('ROOM-')) emitRoomMicToggle(activeRoom.id, next)
              }}
              onToggleCamera={async () => {
                const nextCam = !isCameraOn
                if (nextCam) {
                  try {
                    const stream = await navigator.mediaDevices.getUserMedia({
                      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
                      video: { width: { ideal: 480 }, height: { ideal: 360 }, frameRate: { ideal: 24, max: 30 } },
                    })
                    localStreamRef.current = stream
                    stream.getAudioTracks().forEach((t) => (t.enabled = isMicOn))
                    setIsCameraOn(true)
                    if (activeRoom.id.startsWith('ROOM-')) {
                      const socket = getChatSocket()
                      for (const peerUid of Array.from(stageMemberUidsRef.current)) {
                        let pc = peerConnectionsRef.current.get(peerUid)
                        if (!pc) {
                          pc = new RTCPeerConnection({
                            iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
                          })
                          pc.onicecandidate = (e) => {
                            if (e.candidate) {
                              socket.emit('room_ice_candidate', {
                                room_uid: activeRoom.id,
                                from_member_uid: myRoomMemberUidRef.current || String(myId),
                                to_member_uid: peerUid,
                                candidate: e.candidate,
                              })
                            }
                          }
                          pc.ontrack = (e) => {
                            const [remoteStream] = e.streams
                            if (!remoteStream) return
                            let audio = remoteAudiosRef.current.get(peerUid)
                            if (!audio) {
                              audio = new Audio()
                              audio.autoplay = true
                              remoteAudiosRef.current.set(peerUid, audio)
                            }
                            audio.srcObject = remoteStream
                            audio.muted = !isSpeakerOn
                            audio.play().catch(() => {})
                            if (remoteStream.getVideoTracks().length > 0) {
                              setRemoteVideoStreams((prev) => ({ ...prev, [peerUid]: remoteStream }))
                            }
                          }
                          peerConnectionsRef.current.set(peerUid, pc)
                        }
                        stream.getTracks().forEach((track) => {
                          const existingSender = pc!.getSenders().find((s) => s.track?.kind === track.kind)
                          if (existingSender) {
                            existingSender.replaceTrack(track).catch(() => {})
                          } else {
                            pc!.addTrack(track, stream)
                          }
                        })
                        const offer = await pc.createOffer()
                        await pc.setLocalDescription(offer)
                        socket.emit('room_audio_offer', {
                          room_uid: activeRoom.id,
                          from_member_uid: myRoomMemberUidRef.current || String(myId),
                          to_member_uid: peerUid,
                          offer,
                        })
                      }
                    }
                  } catch {
                    showToast('Camera permission denied')
                  }
                } else {
                  if (localStreamRef.current) {
                    localStreamRef.current.getVideoTracks().forEach((t) => t.stop())
                  }
                  setIsCameraOn(false)
                }
              }}
              onToggleSpeaker={() => setIsSpeakerOn((prev) => !prev)}
              onBackToStage={() => setIsVideoCallPageOpen(false)}
              onLeaveRoom={() => {
                setIsVideoCallPageOpen(false)
                setActiveRoom(null)
              }}
            />
          )} */}

          {/* 5. Bottom Control Dock (exact layout from reference & voice_room_bottom_bar_layout.xml) */}
          <form
            onSubmit={handleSendRoomMessage}
            className={`px-3 py-2.5 flex items-center gap-2 shrink-0 border-t transition-colors duration-200 ${
              roomThemeId !== 'default'
                ? 'bg-black/35 border-white/10 backdrop-blur-md'
                : isDark
                ? 'bg-[#07241C]/95 border-white/10'
                : 'bg-[var(--bg-primary)] border-black/5'
            }`}
          >
            {/* Speaker */}
            <button
              type="button"
              onClick={() => setIsSpeakerOn((prev) => !prev)}
              className="w-9 h-9 rounded-full bg-black/25 hover:bg-black/35 text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              title={isSpeakerOn ? 'Mute Speaker' : 'Unmute Speaker'}
            >
              {isSpeakerOn ? <Volume2 className="w-[18px] h-[18px]" /> : <VolumeX className="w-[18px] h-[18px] text-rose-400" />}
            </button>

            {/* Mic */}
            <button
              type="button"
              onClick={async () => {
                const next = !isMicOn
                if (next) {
                  const isSeated = seats.some(
                    (s) =>
                      (Number(s.userId) === Number(myId) && myId !== 0) ||
                      s.name === myName ||
                      (s.isHost && activeRoom?.isMine)
                  )
                  if (!isSeated) {
                    showToast('Take a seat on the stage to speak 🎙️')
                    return
                  }
                  const mySeat = seats.find(
                    (s) =>
                      (Number(s.userId) === Number(myId) && myId !== 0) ||
                      s.name === myName ||
                      (s.isHost && activeRoom?.isMine)
                  )
                  try {
                    const rawState = activeRoom?.id
                      ? localStorage.getItem(`uada_room_state_${activeRoom.id}`)
                      : null
                    if (rawState) {
                      const parsed = JSON.parse(rawState)
                      const isMutedByMember =
                        Array.isArray(parsed?.mutedMembersArr) &&
                        parsed.mutedMembersArr.includes(String(myId))
                      const isMutedBySeat =
                        mySeat &&
                        Array.isArray(parsed?.mutedSeatsArr) &&
                        parsed.mutedSeatsArr.includes(mySeat.seatNumber)
                      if (isMutedByMember || isMutedBySeat) {
                        setRoomDebugError('You are muted by the room host')
                        return
                      }
                    }
                  } catch {}
                  try {
                    if (!localStreamRef.current) {
                      localStreamRef.current = await navigator.mediaDevices.getUserMedia({
                        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
                      })
                    }
                    localStreamRef.current.getAudioTracks().forEach((t) => (t.enabled = true))
                    setIsMicOn(true)
                    setSeats((prev) =>
                      prev.map((s) =>
                        Number(s.userId) === Number(myId) ||
                        s.name === myName ||
                        (s.isHost && activeRoom?.isMine)
                          ? { ...s, isMuted: false, isSpeaking: true }
                          : s
                      )
                    )
                    if (activeRoom?.id?.startsWith('ROOM-')) {
                      emitRoomMicToggle(activeRoom.id, true)
                      const socket = getChatSocket()
                      const targets = Array.from(stageMemberUidsRef.current)
                      for (const peerUid of targets) {
                        let pc = peerConnectionsRef.current.get(peerUid)
                        if (!pc) {
                          pc = new RTCPeerConnection({
                            iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
                          })
                          localStreamRef.current.getTracks().forEach((track) => {
                            pc!.addTrack(track, localStreamRef.current!)
                          })
                          pc.onicecandidate = (e) => {
                            if (e.candidate) {
                              socket.emit('room_ice_candidate', {
                                room_uid: activeRoom.id,
                                from_member_uid: myRoomMemberUidRef.current || String(myId),
                                to_member_uid: peerUid,
                                candidate: e.candidate,
                              })
                            }
                          }
                          pc.ontrack = (e) => {
                            const [remoteStream] = e.streams
                            if (!remoteStream) return
                            let audio = remoteAudiosRef.current.get(peerUid)
                            if (!audio) {
                              audio = new Audio()
                              audio.autoplay = true
                              remoteAudiosRef.current.set(peerUid, audio)
                            }
                            audio.srcObject = remoteStream
                            audio.muted = !isSpeakerOn
                            audio.play().catch(() => { })
                          }
                          peerConnectionsRef.current.set(peerUid, pc)
                        }
                        const offer = await pc.createOffer()
                        await pc.setLocalDescription(offer)
                        socket.emit('room_audio_offer', {
                          room_uid: activeRoom.id,
                          from_member_uid: myRoomMemberUidRef.current || String(myId),
                          to_member_uid: peerUid,
                          offer,
                        })
                      }
                    }
                    showToast('Microphone On')
                  } catch {
                    showToast('Microphone permission denied')
                    setIsMicOn(false)
                  }
                } else {
                  if (localStreamRef.current) {
                    localStreamRef.current.getAudioTracks().forEach((t) => (t.enabled = false))
                  }
                  setIsMicOn(false)
                  setSeats((prev) =>
                    prev.map((s) =>
                      Number(s.userId) === Number(myId) || (s.isHost && activeRoom?.isMine)
                        ? { ...s, isMuted: true, isSpeaking: false }
                        : s
                    )
                  )
                  if (activeRoom?.id?.startsWith('ROOM-')) {
                    emitRoomMicToggle(activeRoom.id, false)
                  }
                  showToast('Microphone Muted')
                }
              }}
              className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer shrink-0 transition-colors ${
                isMicOn ? 'bg-[#00dfb6] text-[#06201a]' : 'bg-black/25 hover:bg-black/35 text-white'
              }`}
              ref={micBtnRef}
              title={isMicOn ? 'Mute Mic' : 'Unmute Mic'}
            >
              {isMicOn ? <Mic className="w-[18px] h-[18px]" /> : <MicOff className="w-[18px] h-[18px]" />}
            </button>

            {/* Emoji / Expression */}
            <button
              type="button"
              onClick={() => setIsEmojiPickerOpen((prev) => !prev)}
              className="w-9 h-9 rounded-full bg-black/25 hover:bg-black/35 text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              title="Emoji"
            >
              <Smile className="w-[18px] h-[18px]" />
            </button>

            {/* Say something... input pill */}
            <div className="flex-1 min-w-0 h-9 flex items-center gap-1.5 rounded-full bg-black/25 px-3.5">
              <input
                id="room-chat-input"
                name="roomChatMessage"
                type="text"
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value)}
                placeholder="Say something..."
                className="bg-transparent text-[13px] font-medium text-white placeholder-white/60 focus:outline-none flex-1 min-w-0"
              />
              {roomInput.trim() && (
                <button
                  type="submit"
                  className="text-emerald-300 hover:text-white cursor-pointer shrink-0"
                  title="Send"
                >
                  <Send className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Menu / Play Tools (with red dot) */}
            <button
              type="button"
              onClick={() => setIsPlayToolsOpen(true)}
              className="relative w-9 h-9 rounded-full bg-black/25 hover:bg-black/35 text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              title="Room Tools"
            >
              <Menu className="w-[18px] h-[18px]" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-1 ring-black/40" />
            </button>

            {/* Gift */}
            <button
              type="button"
              onClick={() => setIsGiftDrawerOpen((prev) => !prev)}
              className="w-9 h-9 rounded-full bg-black/25 hover:bg-black/35 text-rose-400 flex items-center justify-center cursor-pointer shrink-0 active:scale-95 transition-transform"
              title="Send Gift"
            >
              <Gift className="w-[19px] h-[19px]" />
            </button>

            {/* Private Chat / Messages */}
            <button
              type="button"
              onClick={() => setIsMembersModalOpen(true)}
              className="w-9 h-9 rounded-full bg-black/25 hover:bg-black/35 text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              title="Members & Chat"
            >
              <MessageSquareText className="w-[18px] h-[18px]" />
            </button>
          </form>

          {/* Play Tools Bottom Sheet (replaces the removed right-side Game/Lucky/Bonus/Mute sidebar) */}
          {isPlayToolsOpen && (
            <div
              className="fixed inset-0 z-[125] bg-black/50 backdrop-blur-[2px] flex items-end justify-center"
              onClick={() => setIsPlayToolsOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className={`w-full max-w-[471px] rounded-t-3xl p-4 pb-6 ${
                  isDark ? 'bg-[#07241C] text-white' : 'bg-white text-slate-900'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-black">Room Tools</h3>
                  <button type="button" onClick={() => setIsPlayToolsOpen(false)} className="p-1 cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-2.5 text-center">
                  {[
                    { label: 'Games', emoji: '🎮', onClick: () => setRoomGamesOpen(true) },
                    { label: 'Lucky Bag', emoji: '🧧', onClick: () => setIsGiftDrawerOpen(true) },
                    { label: 'Bonus', emoji: '🪙', onClick: () => setIsRoomSettingsPageOpen(true) },
                    { label: 'Mute List', emoji: '🔇', onClick: () => setIsRoomSettingsPageOpen(true) },
                    { label: 'Music', emoji: '🎵', onClick: () => setIsMusicPlayerOpen(true) },
                    { label: 'Shells', emoji: '🐱', onClick: () => setIsGameShellsOpen(true) },
                    { label: 'Room Link', emoji: '🔗', onClick: () => setIsRoomLinkOpen(true) },
                    { label: 'Medals', emoji: '🏅', onClick: () => setIsLevelMedalsOpen(true) },
                    { label: 'Events', emoji: '📅', onClick: () => setIsClubModalOpen(true) },
                    ...((activeRoom.isMine || pipVideoUrl)
                      ? [{
                          label: 'PiP Video',
                          emoji: '📺',
                          onClick: () => {
                            setPipUrlInput(pipVideoUrl || '')
                            setPipSheetOpen(true)
                          },
                        }]
                      : []),
                  ].map((tool) => (
                    <button
                      key={tool.label}
                      type="button"
                      onClick={() => {
                        setIsPlayToolsOpen(false)
                        tool.onClick()
                      }}
                      className={`p-2.5 rounded-2xl flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform ${
                        isDark ? 'bg-white/5 hover:bg-white/10' : 'bg-slate-50 hover:bg-slate-100'
                      }`}
                    >
                      <span className="text-xl">{tool.emoji}</span>
                      <span className="text-[10.5px] font-bold">{tool.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {pipVideoUrl && !pipHiddenLocally && pipMode === 'floating' && (
            <FloatingPipVideo
              url={pipVideoUrl}
              title={activeRoom.title}
              onClose={() => {
                setPipHiddenLocally(true)
                setPipMode('inline')
              }}
            />
          )}

          {pipSheetOpen && (
            <div
              className="fixed inset-0 z-[105] bg-black/50 backdrop-blur-[2px] flex items-end justify-center animate-fade-in"
              onClick={() => setPipSheetOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[471px] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-t-[28px] px-5 pt-2.5 pb-6 shadow-[0_-10px_40px_rgba(0,0,0,0.2)] border-t border-black/5 dark:border-white/10 space-y-4"
              >
                <div className="w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto" />
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-[15px] font-black">Floating Video (PiP)</h3>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Paste a YouTube, Vimeo, or direct .mp4 video link
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPipSheetOpen(false)}
                    className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <input
                  type="url"
                  value={pipUrlInput}
                  onChange={(e) => setPipUrlInput(e.target.value)}
                  placeholder="YouTube, Instagram Reel, TikTok, Vimeo, Facebook, or .mp4"
                  className="neu-inset w-full rounded-2xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#007AFF]/40"
                />

                {pipUrlInput.trim() && (() => {
                  const preview = parseVideoUrl(pipUrlInput)
                  if (!preview) {
                    return (
                      <p className="text-[11px] font-medium text-rose-500">
                        Enter a valid video URL or uploaded /uploads/... path
                      </p>
                    )
                  }
                  if (preview.warning) {
                    return (
                      <p className="text-[11px] font-medium text-amber-700 dark:text-amber-300 leading-snug">
                        ⚠ {preview.warning}{' '}
                        <a
                          href={preview.openUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline font-bold hover:opacity-80"
                        >
                          Open link ↗
                        </a>
                      </p>
                    )
                  }
                  return (
                    <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                      ✓ {preview.label} {preview.isEmbedConverted ? '(auto-converted to embed)' : 'ready'}
                    </p>
                  )
                })()}

                <div className="flex items-center gap-2">
                  {pipVideoUrl && activeRoom.isMine && (
                    <button
                      type="button"
                      onClick={() => {
                        setPipVideoUrl(null)
                        setPipHiddenLocally(false)
                        setPipUrlInput('')
                        setPipSheetOpen(false)
                        try {
                          localStorage.removeItem(`uada_room_pip_${activeRoom.id}`)
                        } catch { }
                        emitPipVideo(null)
                        showToast('Video stopped for everyone')
                      }}
                      className="px-4 py-2.5 rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400 text-xs font-bold cursor-pointer"
                    >
                      Stop for All
                    </button>
                  )}
                  {pipVideoUrl && !activeRoom.isMine && pipHiddenLocally && (
                    <button
                      type="button"
                      onClick={() => {
                        setPipHiddenLocally(false)
                        setPipSheetOpen(false)
                      }}
                      className="flex-1 py-2.5 rounded-2xl bg-[#007AFF] text-white text-xs font-bold cursor-pointer"
                    >
                      Show Room Video
                    </button>
                  )}
                  {activeRoom.isMine && (
                    <button
                      type="button"
                      disabled={!pipUrlInput.trim() || pipResolving}
                      onClick={async () => {
                        const clean = pipUrlInput.trim()
                        if (!clean) return
                        const preview = parseVideoUrl(clean)
                        let finalUrl = clean

                        // If it's a social media link (not already a direct .mp4 or /uploads/ file),
                        // ask the VPS backend to download & cache it as a clean MP4 for everyone.
                        if (preview && preview.kind !== 'direct') {
                          setPipResolving(true)
                          try {
                            const token = getAuthToken()
                            const res = await resolveRoomVideoApi(clean, token)
                            if (res?.videoUrl) {
                              finalUrl = res.videoUrl
                              showToast(
                                res.cached
                                  ? 'Playing cached HD video for everyone'
                                  : 'Downloaded video! Playing for everyone'
                              )
                            }
                          } catch (err: any) {
                            // Gracefully fall back to embed iframe if yt-dlp isn't installed or fails
                            if (preview.warning) {
                              setPipResolving(false)
                              showToast(err?.message || 'Could not download this link on server')
                              return
                            }
                            showToast('Using embed player (server downloader unavailable)')
                          } finally {
                            setPipResolving(false)
                          }
                        } else {
                          showToast('Playing video for everyone')
                        }

                        setPipVideoUrl(finalUrl)
                        setPipHiddenLocally(false)
                        try {
                          localStorage.setItem(`uada_room_pip_${activeRoom.id}`, finalUrl)
                        } catch { }
                        emitPipVideo(finalUrl)
                        setPipSheetOpen(false)
                      }}
                      className="flex-1 py-2.5 rounded-2xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
                    >
                      {pipResolving ? 'Downloading MP4...' : 'Play for Everyone'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {roomGamesOpen && (
            <RoomGames
              roomId={activeRoom.id}
              onClose={() => setRoomGamesOpen(false)}
              voice={{
                on: isMicOn,
                toggle: () => micBtnRef.current?.click(),
                mics: Object.fromEntries(seats.filter((s) => s.userId).map((s) => [String(s.userId), !s.isMuted])),
              }}
            />
          )}        </div>
      )}
    </div>
  )
}
