import React, { useState, useEffect, useRef } from 'react'
import { useTheme } from '../services/themeContext'
import { CommentDrawer } from '../components/social/CommentDrawer'
import {
  Heart,
  MessageCircle,
  UserPlus,
  Edit3,
  Camera,
  RotateCw,
  Crop,
  Send,
  Check,
  Image as ImageIcon,
  Trash2,
  Smile,
  X,
  Plus,
  Loader2,
} from 'lucide-react'
import {
  viewAllMoments,
  viewUserMoments,
  postMoment,
  reactToMoment,
  getMomentCommentsApi,
  postMomentCommentApi,
  deleteMomentCommentApi,
  removeMoment,
  getAuthToken,
  getStoredAuth,
  normalizeImageUrl,
  sendFollowRequest,
} from '../services/api'
import { getChatSocket } from '../services/chatSocket'

function formatRelativeTime(dateStr?: string): string {
  if (!dateStr) return 'Recently'
  const ts = new Date(dateStr).getTime()
  if (Number.isNaN(ts)) return 'Recently'
  const diffSec = Math.floor((Date.now() - ts) / 1000)
  if (diffSec < 60) return 'Just now'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  const diffDay = Math.floor(diffHr / 24)
  if (diffDay < 7) return `${diffDay}d ago`
  return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' })
}

interface MomentItem {
  id: number
  caption: string
  image_url: string
  created_at: string
  user_id: number
  user_uid: string
  user_name: string
  user_profile_image: string | null
  total_reactions: number
  reaction_breakdown?: Record<string, number>
  my_reaction?: string | null
}

const REACTION_EMOJIS: Record<string, string> = {
  like: '👍',
  love: '❤️',
  haha: '😂',
  wow: '😮',
  fire: '🔥',
  sad: '😢',
}

export const MomentPage: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'recommended' | 'mine'>('recommended')
  const [moments, setMoments] = useState<MomentItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [followedUsers, setFollowedUsers] = useState<Record<number, boolean>>({})

  // Post Moment Form States (supports multiple photo uploads)
  const [isPosting, setIsPosting] = useState(false)
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null)
  const [commentsList, setCommentsList] = useState<any[]>([])
  const [commentsLoading, setCommentsLoading] = useState(false)
  const [commentsError, setCommentsError] = useState<string | null>(null)
  const [expandedCaptions, setExpandedCaptions] = useState<Record<number, boolean>>({})
  const [heartBurstId, setHeartBurstId] = useState<number | null>(null)
  const [lightboxImage, setLightboxImage] = useState<{ urls: string[]; index: number } | null>(null)
  const lightboxTouchStartX = useRef<number | null>(null)
  const lastImageTapRef = useRef<{ id: number; ts: number }>({ id: -1, ts: 0 })
  const [editingPhotoIdx, setEditingPhotoIdx] = useState<number | null>(null)
  const [photoTransforms, setPhotoTransforms] = useState<
    Record<
      number,
      { rotate: number; aspect: '1:1' | '4:5' | '16:9' | 'custom'; zoom?: number; panX?: number; panY?: number }
    >
  >({})
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null)
  const pinchStartDistRef = useRef<{ dist: number; zoom: number } | null>(null)
  const [caption, setCaption] = useState('')
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [previewUrls, setPreviewUrls] = useState<string[]>([])
  const [uploadProgress, setUploadProgress] = useState<{ current: number; total: number } | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  // Active Reaction Picker
  const [openReactionMomentId, setOpenReactionMomentId] = useState<number | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const showToast = (msg: string) => {
    setToastMsg(msg)
    setTimeout(() => setToastMsg(''), 2500)
  }

  // Load moments from backend database
  const loadMoments = async () => {
    const token = getAuthToken()
    if (!token) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    try {
      if (activeSubTab === 'recommended') {
        const res = await viewAllMoments(token)
        if (res?.moments && Array.isArray(res.moments)) {
          setMoments(res.moments)
        }
      } else {
        const currentUserId = getStoredAuth()?.user?.id
        if (currentUserId) {
          const res = await viewUserMoments(currentUserId, token)
          if (res?.moments && Array.isArray(res.moments)) {
            setMoments(res.moments)
          }
        }
      }
    } catch (err: any) {
      console.debug('Failed to fetch moments:', err.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadMoments()
  }, [activeSubTab])

  // Real-time Socket.IO sync for new moments & live comments
  useEffect(() => {
    const socket = getChatSocket()
    if (!socket) return

    const onMomentCreated = (moment: any) => {
      if (!moment?.id) return
      setMoments((prev) => {
        if (prev.some((m) => Number(m.id) === Number(moment.id))) return prev
        return [moment, ...prev]
      })
    }

    const onCommentAdded = (payload: any) => {
      const mId = Number(payload?.moment_id)
      const c = payload?.comment
      if (!mId || !c) return
      setMoments((prev) =>
        prev.map((m) =>
          Number(m.id) === mId
            ? { ...m, total_comments: Number((m as any).total_comments || 0) + 1 }
            : m
        )
      )
      setActiveCommentPostId((openId) => {
        if (openId && Number(openId) === mId) {
          setCommentsList((prev) => {
            if (prev.some((item) => String(item.id) === String(c.id))) return prev
            return [
              ...prev,
              {
                id: String(c.id),
                userId: Number(c.user_id || 0),
                authorName: c.user_name || 'Player',
                authorAvatar: normalizeImageUrl(c.user_profile_image || c.profile_image) || '/avatars/glasses-boy.webp',
                text: c.comment || c.content || '',
                createdAt: formatRelativeTime(c.created_at),
                likesCount: 0,
                isLiked: false,
              },
            ]
          })
        }
        return openId
      })
    }

    const onCommentDeleted = (payload: any) => {
      const mId = Number(payload?.moment_id)
      const cId = String(payload?.comment_id || '')
      if (!cId) return
      setCommentsList((prev) => prev.filter((item) => String(item.id) !== cId))
      if (mId) {
        setMoments((prev) =>
          prev.map((m) =>
            Number(m.id) === mId
              ? { ...m, total_comments: Math.max(0, Number((m as any).total_comments || 0) - 1) }
              : m
          )
        )
      }
    }

    socket.on('moment_created', onMomentCreated)
    socket.on('moment_comment_added', onCommentAdded)
    socket.on('moment_comment_deleted', onCommentDeleted)
    return () => {
      socket.off('moment_created', onMomentCreated)
      socket.off('moment_comment_added', onCommentAdded)
      socket.off('moment_comment_deleted', onCommentDeleted)
    }
  }, [])

  // Keyboard support for full-screen lightbox
  useEffect(() => {
    if (!lightboxImage) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxImage(null)
      if (e.key === 'ArrowLeft') {
        setLightboxImage((prev) => (prev ? { ...prev, index: Math.max(0, prev.index - 1) } : null))
      }
      if (e.key === 'ArrowRight') {
        setLightboxImage((prev) =>
          prev ? { ...prev, index: Math.min(prev.urls.length - 1, prev.index + 1) } : null
        )
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxImage])

  // Handle Multi-Image Selection (up to 9 photos)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files || [])
    if (newFiles.length === 0) return

    // Allow adding up to 9 photos total
    const combinedFiles = [...selectedFiles, ...newFiles].slice(0, 6)
    setSelectedFiles(combinedFiles)

    // Generate fresh preview URLs
    previewUrls.forEach((url) => URL.revokeObjectURL(url))
    const newPreviews = combinedFiles.map((file) => URL.createObjectURL(file))
    setPreviewUrls(newPreviews)

    // Reset input value so same files can be re-selected if removed
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Remove single photo from selection
  const handleRemovePhoto = (indexToRemove: number) => {
    if (previewUrls[indexToRemove]) {
      URL.revokeObjectURL(previewUrls[indexToRemove])
    }
    const updatedFiles = selectedFiles.filter((_, idx) => idx !== indexToRemove)
    const updatedPreviews = previewUrls.filter((_, idx) => idx !== indexToRemove)
    setSelectedFiles(updatedFiles)
    setPreviewUrls(updatedPreviews)
  }

  // Clear all selected photos
  const handleClearPhotos = () => {
    previewUrls.forEach((url) => URL.revokeObjectURL(url))
    setSelectedFiles([])
    setPreviewUrls([])
  }

  // Submit Post(s) to Backend
  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault()
    const token = getAuthToken()
    if (!token) return showToast('Please log in first')

    if (selectedFiles.length === 0) {
      return showToast('Please select at least one photo for your moment')
    }

    setIsSubmitting(true)
    const total = selectedFiles.length
    setUploadProgress({ current: 1, total })

    try {
      const formData = new FormData()
      selectedFiles.forEach((file) => {
        formData.append('images', file)
      })
      if (caption.trim()) {
        formData.append('caption', caption.trim())
      }

      await postMoment(formData, token)

      showToast(
        total === 1
          ? 'Moment posted successfully!'
          : `Moment with ${total} photos posted!`
      )
      setCaption('')
      handleClearPhotos()
      setIsPosting(false)
      loadMoments()
    } catch (err: any) {
      showToast(err.message || 'Failed to post moment')
    } finally {
      setIsSubmitting(false)
      setUploadProgress(null)
    }
  }

  // Toggle or Set Reaction (like, love, haha, wow, fire, sad)
  const handleReact = async (momentId: number, reactionType: string = 'like') => {
    const token = getAuthToken()
    if (!token) return showToast('Please log in first')

    // Optimistic UI update
    setMoments((prev) =>
      prev.map((m) => {
        if (m.id !== momentId) return m
        const isRemoving = m.my_reaction === reactionType
        const newReaction = isRemoving ? null : reactionType
        const diff = isRemoving ? -1 : m.my_reaction ? 0 : 1
        return {
          ...m,
          total_reactions: Math.max(0, m.total_reactions + diff),
          my_reaction: newReaction,
        }
      })
    )
    setOpenReactionMomentId(null)

    try {
      await reactToMoment(momentId, reactionType, token)
    } catch (err: any) {
      console.debug('Failed to react to moment:', err.message)
    }
  }

  // Delete Moment
  const handleDeleteMoment = async (momentId: number) => {
    const token = getAuthToken()
    if (!token) return

    if (!window.confirm('Are you sure you want to delete this moment?')) return

    try {
      await removeMoment(momentId, token)
      setMoments((prev) => prev.filter((m) => m.id !== momentId))
      showToast('Moment deleted')
    } catch (err: any) {
      showToast(err.message || 'Failed to delete moment')
    }
  }

  // Follow User
  const handleFollowUser = async (userId: number) => {
    let token = getAuthToken()
    if (!token) {
      token = await ensureActiveAuthToken()
    }
    if (!token) return showToast('Please log in to follow players')

    const currentUserId = getStoredAuth()?.user?.id
    if (currentUserId && Number(currentUserId) === Number(userId)) {
      showToast('You cannot follow yourself')
      return
    }

    try {
      const res = await sendFollowRequest(userId, token)
      setFollowedUsers((prev) => ({ ...prev, [userId]: true }))
      showToast(res.message || 'Follow request sent!')
    } catch (err: any) {
      const msg = err.message || ''
      if (msg.toLowerCase().includes('already')) {
        setFollowedUsers((prev) => ({ ...prev, [userId]: true }))
        showToast('Follow request already pending!')
      } else if (msg.toLowerCase().includes('yourself')) {
        showToast('You cannot follow yourself')
      } else {
        showToast(msg || 'Unable to send follow request')
      }
    }
  }

  const currentUserId = getStoredAuth()?.user?.id

  const { isDark } = useTheme()
  return (
    <div className="relative w-full max-w-[471px] mx-auto select-none bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen pb-6 font-sans transition-colors duration-200">
      {/* Toast Alert removed for clean Instagram-style UI */}

      {/* Top Header */}
      <div
        className={`px-5 pt-4 pb-3.5 flex items-center justify-between border-b sticky top-0 z-30 transition-colors duration-200 ${
          isDark ? 'border-emerald-950/60 bg-[#07241C]/95' : 'border-white/60 bg-[#EBF0F5]/95 backdrop-blur-md'
        }`}
      >
        <div className="flex items-center gap-5 text-sm font-bold">
          <button
            type="button"
            onClick={() => setActiveSubTab('mine')}
            className={`transition-colors cursor-pointer ${
              activeSubTab === 'mine'
                ? 'text-[var(--text-primary)] font-black text-base relative'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Mine
            {activeSubTab === 'mine' && (
              <span className="absolute -bottom-2.5 inset-x-0 h-0.5 bg-[var(--accent)] rounded-full" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('recommended')}
            className={`transition-colors cursor-pointer ${
              activeSubTab === 'recommended'
                ? 'text-[var(--text-primary)] font-black text-base relative'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Recommended
            {activeSubTab === 'recommended' && (
              <span className="absolute -bottom-2.5 inset-x-0 h-0.5 bg-[var(--accent)] rounded-full" />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIsPosting(!isPosting)}
          className="neu-btn w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-primary)] cursor-pointer transition-all"
          title="Share Moment"
        >
          <Camera className="w-4 h-4 stroke-[2.2]" />
        </button>
      </div>

      {/* Full-Screen Tip-to-Tip Instagram/X Style Composer Overlay */}
      {isPosting && (
        <form
          onSubmit={handleCreatePost}
          className="fixed inset-0 z-50 max-w-[471px] mx-auto bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col animate-slide-down"
        >
          {/* Overlay Top Bar */}
          <div className="px-4 py-3.5 flex items-center justify-between border-b border-black/5 dark:border-white/10">
            <button
              type="button"
              onClick={() => {
                setIsPosting(false)
                setEditingPhotoIdx(null)
              }}
              className="neu-btn w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
            <span className="text-sm font-extrabold tracking-tight">New Moment</span>
            <button
              type="submit"
              disabled={isSubmitting || (!caption.trim() && selectedFiles.length === 0)}
              className="px-4 py-1.5 rounded-full bg-[var(--accent)] disabled:opacity-40 text-white text-xs font-black cursor-pointer transition-all active:scale-95"
            >
              {isSubmitting ? 'Sharing...' : 'Share'}
            </button>
          </div>

          {/* Composer Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="What's happening in your gaming world?"
              rows={4}
              className="neu-inset w-full rounded-2xl p-3.5 text-[13px] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40 resize-none"
            />

            {/* Traditional Full-Screen Photo Editor Modal */}
            {editingPhotoIdx !== null && previewUrls[editingPhotoIdx] && (
              <div className="fixed inset-0 left-1/2 -translate-x-1/2 w-full z-[70] max-w-[471px] bg-black text-white flex flex-col">
                <div className="px-4 py-3.5 flex items-center justify-between border-b border-white/10">
                  <button
                    type="button"
                    onClick={() => setEditingPhotoIdx(null)}
                    className="text-xs font-semibold text-white/70 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <span className="text-sm font-bold">Edit Photo #{editingPhotoIdx + 1}</span>
                  <button
                    type="button"
                    onClick={() => setEditingPhotoIdx(null)}
                    className="text-xs font-bold text-[#007AFF] cursor-pointer"
                  >
                    Done
                  </button>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center p-6 overflow-hidden gap-4">
                  <div
                    onPointerDown={(e) => {
                      if (e.pointerType === 'touch') return
                      const cur = photoTransforms[editingPhotoIdx]
                      dragStartRef.current = {
                        x: e.clientX,
                        y: e.clientY,
                        panX: cur?.panX || 0,
                        panY: cur?.panY || 0,
                      }
                    }}
                    onPointerMove={(e) => {
                      if (!dragStartRef.current || e.pointerType === 'touch') return
                      const dx = e.clientX - dragStartRef.current.x
                      const dy = e.clientY - dragStartRef.current.y
                      const nextX = dragStartRef.current.panX + dx
                      const nextY = dragStartRef.current.panY + dy
                      setPhotoTransforms((prev) => ({
                        ...prev,
                        [editingPhotoIdx]: {
                          rotate: prev[editingPhotoIdx]?.rotate || 0,
                          aspect: prev[editingPhotoIdx]?.aspect || '1:1',
                          zoom: prev[editingPhotoIdx]?.zoom || 1,
                          panX: nextX,
                          panY: nextY,
                        },
                      }))
                    }}
                    onPointerUp={() => {
                      dragStartRef.current = null
                    }}
                    onTouchStart={(e) => {
                      if (e.touches.length === 2) {
                        const dx = e.touches[0].clientX - e.touches[1].clientX
                        const dy = e.touches[0].clientY - e.touches[1].clientY
                        pinchStartDistRef.current = {
                          dist: Math.hypot(dx, dy),
                          zoom: photoTransforms[editingPhotoIdx]?.zoom || 1,
                        }
                        dragStartRef.current = null
                      } else if (e.touches.length === 1) {
                        const cur = photoTransforms[editingPhotoIdx]
                        dragStartRef.current = {
                          x: e.touches[0].clientX,
                          y: e.touches[0].clientY,
                          panX: cur?.panX || 0,
                          panY: cur?.panY || 0,
                        }
                      }
                    }}
                    onTouchMove={(e) => {
                      if (e.touches.length === 2 && pinchStartDistRef.current) {
                        const dx = e.touches[0].clientX - e.touches[1].clientX
                        const dy = e.touches[0].clientY - e.touches[1].clientY
                        const dist = Math.hypot(dx, dy)
                        const nextZoom = Math.min(
                          3,
                          Math.max(1, pinchStartDistRef.current.zoom * (dist / pinchStartDistRef.current.dist))
                        )
                        setPhotoTransforms((prev) => ({
                          ...prev,
                          [editingPhotoIdx]: {
                            rotate: prev[editingPhotoIdx]?.rotate || 0,
                            aspect: prev[editingPhotoIdx]?.aspect || '1:1',
                            panX: prev[editingPhotoIdx]?.panX || 0,
                            panY: prev[editingPhotoIdx]?.panY || 0,
                            zoom: nextZoom,
                          },
                        }))
                      } else if (e.touches.length === 1 && dragStartRef.current) {
                        const dx = e.touches[0].clientX - dragStartRef.current.x
                        const dy = e.touches[0].clientY - dragStartRef.current.y
                        const nextX = dragStartRef.current.panX + dx
                        const nextY = dragStartRef.current.panY + dy
                        setPhotoTransforms((prev) => ({
                          ...prev,
                          [editingPhotoIdx]: {
                            rotate: prev[editingPhotoIdx]?.rotate || 0,
                            aspect: prev[editingPhotoIdx]?.aspect || '1:1',
                            zoom: prev[editingPhotoIdx]?.zoom || 1,
                            panX: nextX,
                            panY: nextY,
                          },
                        }))
                      }
                    }}
                    onTouchEnd={() => {
                      dragStartRef.current = null
                      pinchStartDistRef.current = null
                    }}
                    className={`relative w-full max-w-[340px] touch-none cursor-grab active:cursor-grabbing ${
                      photoTransforms[editingPhotoIdx]?.aspect === '4:5'
                        ? 'aspect-[4/5]'
                        : photoTransforms[editingPhotoIdx]?.aspect === '16:9'
                        ? 'aspect-video'
                        : photoTransforms[editingPhotoIdx]?.aspect === 'custom'
                        ? 'aspect-[3/4]'
                        : 'aspect-square'
                    } rounded-xl overflow-hidden bg-black flex items-center justify-center border border-white/25`}
                  >
                    <img
                      src={previewUrls[editingPhotoIdx]}
                      alt={`Edit ${editingPhotoIdx + 1}`}
                      draggable={false}
                      style={{
                        transform: `translate(${photoTransforms[editingPhotoIdx]?.panX || 0}px, ${
                          photoTransforms[editingPhotoIdx]?.panY || 0
                        }px) rotate(${photoTransforms[editingPhotoIdx]?.rotate || 0}deg) scale(${
                          photoTransforms[editingPhotoIdx]?.zoom || 1
                        })`,
                      }}
                      className={`w-full h-full select-none ${
                        photoTransforms[editingPhotoIdx]?.aspect === 'custom'
                          ? 'object-contain'
                          : 'object-cover'
                      }`}
                    />

                    {/* Rule-of-Thirds 3x3 Crop Grid Overlay */}
                    <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3">
                      {Array.from({ length: 9 }).map((_, cellIdx) => (
                        <div
                          key={cellIdx}
                          className="border border-white/25"
                        />
                      ))}
                    </div>
                  </div>

                  {/* Custom Zoom / Crop Slider */}
                  {photoTransforms[editingPhotoIdx]?.aspect === 'custom' && (
                    <div className="w-full max-w-[300px] flex items-center gap-3 text-xs text-white/80">
                      <span className="font-semibold">Zoom</span>
                      <input
                        type="range"
                        min={1}
                        max={2}
                        step={0.05}
                        value={photoTransforms[editingPhotoIdx]?.zoom || 1}
                        onChange={(e) => {
                          const z = parseFloat(e.target.value)
                          setPhotoTransforms((prev) => ({
                            ...prev,
                            [editingPhotoIdx]: {
                              rotate: prev[editingPhotoIdx]?.rotate || 0,
                              aspect: 'custom',
                              zoom: z,
                            },
                          }))
                        }}
                        className="flex-1 accent-[#007AFF] cursor-pointer"
                      />
                      <span className="w-9 text-right font-mono">
                        {(photoTransforms[editingPhotoIdx]?.zoom || 1).toFixed(1)}x
                      </span>
                    </div>
                  )}
                </div>

                <div className="px-5 pt-4 pb-20 border-t border-white/10 flex items-center justify-between gap-3 bg-black">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(['1:1', '4:5', '16:9', 'custom'] as const).map((ratio) => {
                      const current = photoTransforms[editingPhotoIdx]?.aspect || '1:1'
                      return (
                        <button
                          key={ratio}
                          type="button"
                          onClick={() =>
                            setPhotoTransforms((prev) => ({
                              ...prev,
                              [editingPhotoIdx]: {
                                rotate: prev[editingPhotoIdx]?.rotate || 0,
                                aspect: ratio,
                              },
                            }))
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                            current === ratio
                              ? 'bg-[#007AFF] text-white'
                              : 'bg-white/10 text-white/70 hover:text-white'
                          }`}
                        >
                          {ratio}
                        </button>
                      )
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setPhotoTransforms((prev) => ({
                        ...prev,
                        [editingPhotoIdx]: {
                          aspect: prev[editingPhotoIdx]?.aspect || '1:1',
                          rotate: ((prev[editingPhotoIdx]?.rotate || 0) + 90) % 360,
                        },
                      }))
                    }
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
                  >
                    <RotateCw className="w-4 h-4" />
                    <span>Rotate</span>
                  </button>
                </div>
              </div>
            )}

          {/* Multi-Photo Grid Preview if Selected */}
          {previewUrls.length > 0 && (
            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-2">
                {previewUrls.map((url, idx) => (
                  <div
                    key={idx}
                    onClick={() => setEditingPhotoIdx(idx)}
                    className={`relative ${
                      photoTransforms[idx]?.aspect === '4:5'
                        ? 'aspect-[4/5]'
                        : photoTransforms[idx]?.aspect === '16:9'
                        ? 'aspect-video'
                        : 'aspect-square'
                    } rounded-xl overflow-hidden shadow-md group bg-black/40 cursor-pointer transition-all ${
                      editingPhotoIdx === idx
                        ? 'ring-2 ring-[var(--accent)] scale-[0.98]'
                        : 'border border-black/10 dark:border-white/10'
                    }`}
                  >
                    <img
                      src={url}
                      alt={`Preview ${idx + 1}`}
                      style={{
                        transform: `rotate(${photoTransforms[idx]?.rotate || 0}deg)`,
                      }}
                      className="w-full h-full object-cover transition-transform duration-200"
                    />

                    {/* Photo index badge */}
                    <span className="absolute bottom-1.5 left-1.5 bg-black/50 backdrop-blur-md text-white text-[10px] font-semibold w-5 h-5 rounded-full flex items-center justify-center">
                      {idx + 1}
                    </span>

                    {/* Delete photo button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleRemovePhoto(idx)
                      }}
                      className="absolute top-1 right-1 bg-black/80 hover:bg-rose-600 text-white rounded-full p-1 transition-colors cursor-pointer shadow-sm"
                      title="Remove photo"
                    >
                      <X className="w-3 h-3 stroke-[2.5]" />
                    </button>
                  </div>
                ))}

                {/* Add more photo card if < 9 */}
                {selectedFiles.length < 6 && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="neu-inset aspect-square rounded-xl border border-dashed border-[var(--text-muted)]/40 hover:border-[var(--accent)] flex flex-col items-center justify-center gap-1 text-[var(--text-muted)] hover:text-[var(--accent)] transition-all cursor-pointer"
                  >
                    <Plus className="w-5 h-5" />
                    <span className="text-[10px] font-bold">Add more</span>
                  </button>
                )}
              </div>

              {/* Status info bar */}
              <div className="flex items-center justify-between text-[11px] text-slate-400 px-0.5">
                <span>
                  {selectedFiles.length} of 6 photo{selectedFiles.length > 1 ? 's' : ''} selected
                </span>
                <button
                  type="button"
                  onClick={handleClearPhotos}
                  className="text-rose-400 hover:text-rose-300 font-semibold cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              disabled={selectedFiles.length >= 6}
              onClick={() => fileInputRef.current?.click()}
              className="text-slate-300 hover:text-[#00dfb6] disabled:opacity-40 transition-colors flex items-center gap-1.5 text-xs font-semibold p-1 cursor-pointer"
            >
              <ImageIcon className="w-4 h-4 text-[#00dfb6]" />
              <span>
                {selectedFiles.length === 0
                  ? 'Add photos (up to 6)'
                  : selectedFiles.length < 6
                  ? `+ Add more (${selectedFiles.length}/6)`
                  : 'Max 6 photos'}
              </span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              multiple
              className="hidden"
            />
          </div>
          </div>
        </form>
      )}

      {/* Skeleton Moments Feed Loading (Theme-Aware) */}
      {isLoading && (
        <div className="space-y-3 p-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="neu-card rounded-2xl p-4 space-y-3 animate-pulse"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-full bg-black/10 dark:bg-white/10 shrink-0" />
                  <div className="space-y-1.5">
                    <div className="h-3.5 bg-black/10 dark:bg-white/10 rounded-md w-28" />
                    <div className="h-2.5 bg-black/5 dark:bg-white/5 rounded-md w-16" />
                  </div>
                </div>
                <div className="h-3 w-10 bg-black/5 dark:bg-white/5 rounded-md" />
              </div>
              <div className="w-full h-48 bg-black/5 dark:bg-white/5 rounded-xl" />
              <div className="space-y-1.5">
                <div className="h-3 bg-black/10 dark:bg-white/10 rounded-md w-3/4" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sample Post Preview when Feed is Empty */}
      {!isLoading && moments.length === 0 && (
        <div className="p-3 space-y-3">
          <div className="neu-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#007AFF] to-teal-400 flex items-center justify-center font-bold text-white ring-1 ring-[var(--accent)] shadow-xs">
                  G
                </div>
                <div className="flex flex-col">
                  <span className="text-[13px] font-bold text-[var(--text-primary)]">
                    Ghazi Zafar
                  </span>
                  <span className="text-[10px] text-[var(--text-muted)] font-mono">
                    Sample Post • Just now
                  </span>
                </div>
              </div>
              <span className="neu-inset text-[10px] font-bold text-[var(--accent)] px-2.5 py-1 rounded-full">
                Ludo Winner
              </span>
            </div>

            <p className="text-[13px] text-[var(--text-primary)] leading-relaxed">
              Just won a 4-player Ludo match in the voice room! Who wants to challenge next? 🎲🔥
            </p>

            <div className="flex items-center gap-4 pt-1 text-xs font-semibold text-[var(--text-muted)]">
              <span className="flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                <span>24</span>
              </span>
              <span className="flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4" />
                <span>6</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Moments Feed from Real Backend Database */}
      {!isLoading && moments.length > 0 && (
        <div className="space-y-3 p-3">
          {moments.map((post) => {
            const isOwner = Number(post.user_id) === Number(currentUserId)
            const avatarUrl = normalizeImageUrl(post.user_profile_image)
            const rawImages: string[] = Array.isArray(post.image_urls)
              ? post.image_urls
              : Array.isArray(post.images)
              ? post.images
              : post.image_url
              ? [post.image_url]
              : post.image_urls
              ? [post.image_urls]
              : post.images
              ? [post.images]
              : post.image
              ? [post.image]
              : []
            const postImgUrls = rawImages
              .map((img) => normalizeImageUrl(img))
              .filter(Boolean) as string[]
            const initial = post.user_name ? post.user_name.trim().charAt(0).toUpperCase() : 'U'
            const formattedTime = formatRelativeTime(post.created_at)

            return (
              <div
                key={post.id}
                className="neu-card rounded-2xl p-4 space-y-3 relative"
              >
                {/* Post Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-800 to-indigo-950 flex items-center justify-center font-bold text-white ring-1 ring-[var(--accent)] overflow-hidden shadow-xs">
                      {avatarUrl ? (
                        <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span>{initial}</span>
                      )}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[13px] font-bold text-[var(--text-primary)]">{post.user_name}</span>
                      <span className="text-[10px] text-[var(--text-muted)] font-mono">
                        {post.user_uid}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Delete button for post owner */}
                    {isOwner ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteMoment(post.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 transition-colors"
                        title="Delete Moment"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={Boolean(followedUsers[post.user_id])}
                        onClick={() => handleFollowUser(post.user_id)}
                        className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                          followedUsers[post.user_id]
                            ? 'bg-emerald-600 text-white cursor-default'
                            : 'bg-teal-500/20 text-teal-300 hover:bg-teal-500/30 cursor-pointer'
                        }`}
                        title={followedUsers[post.user_id] ? 'Request Pending' : 'Follow Player'}
                      >
                        {followedUsers[post.user_id] ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <UserPlus className="w-4 h-4" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Post Image(s) — Single or Responsive Grid (Double-tap to like) */}
                {postImgUrls.length > 0 && (
                  <div
                    className="relative"
                    onClick={() => {
                      const now = Date.now()
                      if (lastImageTapRef.current.id === post.id && now - lastImageTapRef.current.ts < 300) {
                        lastImageTapRef.current = { id: -1, ts: 0 }
                        setHeartBurstId(post.id)
                        setTimeout(() => setHeartBurstId((cur) => (cur === post.id ? null : cur)), 650)
                        if (post.my_reaction !== 'like') {
                          handleReact(post.id, 'like')
                        }
                      } else {
                        lastImageTapRef.current = { id: post.id, ts: now }
                      }
                    }}
                  >
                    {heartBurstId === post.id && (
                      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
                        <Heart className="w-16 h-16 text-white fill-rose-500 drop-shadow-2xl animate-ping" />
                      </div>
                    )}
                {postImgUrls.length === 1 && (
                  <button
                    type="button"
                    onClick={() => setLightboxImage({ urls: postImgUrls, index: 0 })}
                    className="block w-full rounded-xl overflow-hidden bg-black/5 dark:bg-black/30 cursor-pointer"
                  >
                    <img
                      src={postImgUrls[0]}
                      alt={post.caption || 'Moment photo'}
                      className="w-full h-auto max-h-[480px] object-contain mx-auto"
                      loading="lazy"
                    />
                  </button>
                )}
                {postImgUrls.length === 2 && (
                  <div className="grid grid-cols-2 gap-1.5 rounded-xl overflow-hidden">
                    {postImgUrls.map((url, idx) => (
                      <button
                        key={`${post.id}-img-${idx}`}
                        type="button"
                        onClick={() => setLightboxImage({ urls: postImgUrls, index: idx })}
                        className="relative aspect-[4/5] w-full overflow-hidden bg-black/5 dark:bg-black/30 cursor-pointer"
                      >
                        <img
                          src={url}
                          alt={`${post.caption || 'Moment photo'} ${idx + 1}`}
                          className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-200"
                          loading="lazy"
                        />
                      </button>
                    ))}
                  </div>
                )}
                {postImgUrls.length === 3 && (
                  <div className="grid grid-cols-2 grid-rows-2 gap-1.5 h-[280px] rounded-xl overflow-hidden">
                    {postImgUrls.map((url, idx) => (
                      <button
                        key={`${post.id}-img-${idx}`}
                        type="button"
                        onClick={() => setLightboxImage({ urls: postImgUrls, index: idx })}
                        className={`relative w-full h-full overflow-hidden bg-black/5 dark:bg-black/30 cursor-pointer ${
                          idx === 0 ? 'row-span-2' : ''
                        }`}
                      >
                        <img
                          src={url}
                          alt={`${post.caption || 'Moment photo'} ${idx + 1}`}
                          className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-200"
                          loading="lazy"
                        />
                      </button>
                    ))}
                  </div>
                )}
                {postImgUrls.length === 4 && (
                  <div className="grid grid-cols-2 gap-1.5 rounded-xl overflow-hidden">
                    {postImgUrls.map((url, idx) => (
                      <button
                        key={`${post.id}-img-${idx}`}
                        type="button"
                        onClick={() => setLightboxImage({ urls: postImgUrls, index: idx })}
                        className="relative aspect-square w-full overflow-hidden bg-black/5 dark:bg-black/30 cursor-pointer"
                      >
                        <img
                          src={url}
                          alt={`${post.caption || 'Moment photo'} ${idx + 1}`}
                          className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-200"
                          loading="lazy"
                        />
                      </button>
                    ))}
                  </div>
                )}
                {postImgUrls.length >= 5 && (
                  <div className="grid grid-cols-3 gap-1.5 rounded-xl overflow-hidden">
                    {postImgUrls.map((url, idx) => (
                      <button
                        key={`${post.id}-img-${idx}`}
                        type="button"
                        onClick={() => setLightboxImage({ urls: postImgUrls, index: idx })}
                        className="relative aspect-square w-full overflow-hidden bg-black/5 dark:bg-black/30 cursor-pointer"
                      >
                        <img
                          src={url}
                          alt={`${post.caption || 'Moment photo'} ${idx + 1}`}
                          className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-200"
                          loading="lazy"
                        />
                      </button>
                    ))}
                  </div>
                )}
                  </div>
                )}

                {/* Post Caption (Expandable) */}
                {post.caption && (
                  <p className="text-xs text-[var(--text-primary)] leading-relaxed font-medium break-words">
                    {post.caption.length > 140 && !expandedCaptions[post.id]
                      ? `${post.caption.slice(0, 140)}... `
                      : `${post.caption} `}
                    {post.caption.length > 140 && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCaptions((prev) => ({ ...prev, [post.id]: !prev[post.id] }))
                        }
                        className="text-[var(--text-muted)] font-semibold hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        {expandedCaptions[post.id] ? 'less' : 'more'}
                      </button>
                    )}
                  </p>
                )}

                {/* Reaction Picker Bar (Popover) */}
                {openReactionMomentId === post.id && (
                  <div className="absolute bottom-12 right-4 bg-[#051c17] border border-teal-500/40 rounded-full px-2.5 py-1.5 flex items-center gap-2 shadow-2xl z-20 animate-scale-up">
                    {Object.entries(REACTION_EMOJIS).map(([type, emoji]) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => handleReact(post.id, type)}
                        className="text-base hover:scale-125 transition-transform p-0.5 cursor-pointer"
                        title={type}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}

                {/* Post Footer Actions */}
                <div className="flex items-center justify-between text-xs text-slate-400 pt-1.5 border-t border-emerald-950/60">
                  <span className="text-[11px]">{formattedTime}</span>

                  <div className="flex items-center gap-4">
                    {/* Reaction Button */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() =>
                          openReactionMomentId === post.id
                            ? setOpenReactionMomentId(null)
                            : setOpenReactionMomentId(post.id)
                        }
                        className={`flex items-center gap-1 transition-colors cursor-pointer ${
                          post.my_reaction ? 'text-[#00dfb6] font-bold' : 'hover:text-white'
                        }`}
                      >
                        {post.my_reaction && REACTION_EMOJIS[post.my_reaction] ? (
                          <span className="text-sm">{REACTION_EMOJIS[post.my_reaction]}</span>
                        ) : (
                          <Heart
                            className={`w-4 h-4 ${post.my_reaction ? 'fill-current' : ''}`}
                          />
                        )}
                        <span>{post.total_reactions || 0}</span>
                      </button>
                    </div>

                    {/* Comments Button */}
                    <button
                      type="button"
                      onClick={() => {
                        const pid = String(post.id)
                        setActiveCommentPostId(pid)
                        setCommentsList([])
                        setCommentsError(null)
                        setCommentsLoading(true)
                        const token = getAuthToken()
                        if (token) {
                          getMomentCommentsApi(pid, token)
                            .then((res: any) => {
                              const list = res?.comments || res?.data || []
                              if (Array.isArray(list)) {
                                setCommentsList(
                                  list.map((c: any, idx: number) => ({
                                    id: String(c.id || idx),
                                    userId: Number(c.user_id || 0),
                                    authorName: c.user_name || c.author_name || 'Player',
                                    authorAvatar: normalizeImageUrl(c.user_profile_image || c.profile_image) || '/avatars/glasses-boy.webp',
                                    text: c.content || c.comment || '',
                                    createdAt: formatRelativeTime(c.created_at),
                                    likesCount: Number(c.likes_count || 0),
                                    isLiked: false,
                                  }))
                                )
                              }
                            })
                            .catch((err: any) => {
                              setCommentsError(err?.message || 'Could not load comments.')
                            })
                            .finally(() => setCommentsLoading(false))
                        } else {
                          setCommentsLoading(false)
                        }
                      }}
                      className="flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{post.total_comments ?? 0}</span>
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Comments Drawer */}
      <CommentDrawer
        isOpen={Boolean(activeCommentPostId)}
        onClose={() => {
          setActiveCommentPostId(null)
          setCommentsList([])
          setCommentsError(null)
        }}
        momentId={activeCommentPostId || ''}
        comments={commentsList}
        currentUserId={Number(currentUserId || 0)}
        isLoading={commentsLoading}
        errorMsg={commentsError}
        onAddComment={async (momentId, text) => {
          const token = getAuthToken()
          if (!token || !momentId) return
          setCommentsError(null)
          try {
            const res: any = await postMomentCommentApi(momentId, text, token)
            const saved = res?.comment || res?.data
            setCommentsList((prev) => {
              if (saved?.id && prev.some((c) => String(c.id) === String(saved.id))) return prev
              return [
                ...prev,
                {
                  id: String(saved?.id || Date.now()),
                  userId: Number(saved?.user_id || currentUserId || 0),
                  authorName: saved?.user_name || getStoredAuth()?.user?.name || 'You',
                  authorAvatar:
                    normalizeImageUrl(
                      saved?.user_profile_image ||
                        saved?.profile_image ||
                        getStoredAuth()?.user?.profile_image
                    ) || '/avatars/glasses-boy.webp',
                  text: saved?.comment || text,
                  createdAt: formatRelativeTime(saved?.created_at),
                  likesCount: 0,
                  isLiked: false,
                },
              ]
            })
            setMoments((prev) =>
              prev.map((m) =>
                String(m.id) === String(momentId)
                  ? { ...m, total_comments: Number((m as any).total_comments || 0) + 1 }
                  : m
              )
            )
          } catch (err: any) {
            setCommentsError(err?.message || 'Failed to post comment. Please try again.')
          }
        }}
        onDeleteComment={async (commentId) => {
          const token = getAuthToken()
          if (!token) return
          setCommentsError(null)
          try {
            await deleteMomentCommentApi(commentId, token)
            setCommentsList((prev) => prev.filter((c) => String(c.id) !== String(commentId)))
            if (activeCommentPostId) {
              setMoments((prev) =>
                prev.map((m) =>
                  String(m.id) === String(activeCommentPostId)
                    ? { ...m, total_comments: Math.max(0, Number((m as any).total_comments || 0) - 1) }
                    : m
                )
              )
            }
          } catch (err: any) {
            setCommentsError(err?.message || 'Could not delete comment.')
          }
        }}
      />
      {/* Full-Screen Photo Lightbox (Swipe + Keyboard) */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[110] bg-black/95 flex flex-col items-center justify-center p-4 touch-pan-y"
          onClick={() => setLightboxImage(null)}
          onTouchStart={(e) => {
            lightboxTouchStartX.current = e.touches[0]?.clientX ?? null
          }}
          onTouchEnd={(e) => {
            const startX = lightboxTouchStartX.current
            const endX = e.changedTouches[0]?.clientX ?? null
            lightboxTouchStartX.current = null
            if (startX === null || endX === null || lightboxImage.urls.length < 2) return
            const dx = endX - startX
            if (dx > 50) {
              setLightboxImage((prev) =>
                prev ? { ...prev, index: Math.max(0, prev.index - 1) } : null
              )
            } else if (dx < -50) {
              setLightboxImage((prev) =>
                prev ? { ...prev, index: Math.min(prev.urls.length - 1, prev.index + 1) } : null
              )
            }
          }}
        >
          <div className="w-full max-w-[471px] flex items-center justify-between mb-3 px-1" onClick={(e) => e.stopPropagation()}>
            <span className="text-xs font-semibold text-white/80">
              {lightboxImage.urls.length > 1
                ? `${lightboxImage.index + 1} / ${lightboxImage.urls.length}`
                : 'Photo'}
            </span>
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              aria-label="Close photo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <img
            src={lightboxImage.urls[lightboxImage.index]}
            alt="Full view"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[75vh] object-contain rounded-lg"
          />
          {lightboxImage.urls.length > 1 && (
            <div className="flex items-center gap-3 mt-4" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                disabled={lightboxImage.index === 0}
                onClick={() =>
                  setLightboxImage((prev) =>
                    prev ? { ...prev, index: Math.max(0, prev.index - 1) } : null
                  )
                }
                className="px-4 py-1.5 rounded-full bg-white/15 text-white text-xs font-semibold disabled:opacity-30 cursor-pointer"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={lightboxImage.index === lightboxImage.urls.length - 1}
                onClick={() =>
                  setLightboxImage((prev) =>
                    prev
                      ? { ...prev, index: Math.min(prev.urls.length - 1, prev.index + 1) }
                      : null
                  )
                }
                className="px-4 py-1.5 rounded-full bg-white/15 text-white text-xs font-semibold disabled:opacity-30 cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
