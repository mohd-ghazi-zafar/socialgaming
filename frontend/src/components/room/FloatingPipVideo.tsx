import React, { useMemo, useRef, useState } from 'react'
import { X, Maximize2, Minimize2, PictureInPicture2, ExternalLink, GripHorizontal } from 'lucide-react'
import { normalizeImageUrl } from '../../services/api'

interface FloatingPipVideoProps {
  url: string
  onClose: () => void
  title?: string
}

export type ParsedVideo =
  | { kind: 'youtube' | 'vimeo' | 'instagram' | 'tiktok' | 'dailymotion' | 'facebook' | 'twitch' | 'iframe'; embedUrl: string; openUrl: string; label: string; isEmbedConverted?: boolean; isVertical?: boolean; warning?: string }
  | { kind: 'direct'; src: string; openUrl: string; label: string; isEmbedConverted?: boolean; isVertical?: boolean; warning?: string }

export function parseVideoUrl(raw: string): ParsedVideo | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  // Handle uploaded server/gallery videos (/uploads/...)
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('uploads/')) {
    const normalized = normalizeImageUrl(trimmed.startsWith('/') ? trimmed : `/${trimmed}`)
    if (normalized) return { kind: 'direct', src: normalized, openUrl: normalized, label: 'Uploaded Video' }
  }

  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
  let parsed: URL
  try {
    parsed = new URL(withProto)
  } catch {
    return null
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) return null

  const host = parsed.hostname.replace(/^(?:www|m|mobile)\./i, '').toLowerCase()

  // YouTube (watch, youtu.be, shorts, embed, live)
  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const v = parsed.searchParams.get('v')
    const match = parsed.pathname.match(/^\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{6,})/)
    const id = v || match?.[1]
    if (id) {
      const isShorts = parsed.pathname.startsWith('/shorts/')
      return {
        kind: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1&modestbranding=1&iv_load_policy=3`,
        openUrl: withProto,
        label: isShorts ? 'YouTube Shorts' : 'YouTube',
        isEmbedConverted: true,
        isVertical: isShorts,
      }
    }
  }
  if (host === 'youtu.be') {
    const id = parsed.pathname.replace(/^\//, '').split('/')[0]
    if (id) {
      const isShorts = parsed.pathname.startsWith('/shorts/')
      return {
        kind: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1&modestbranding=1&iv_load_policy=3`,
        openUrl: withProto,
        label: isShorts ? 'YouTube Shorts' : 'YouTube',
        isEmbedConverted: true,
        isVertical: isShorts,
      }
    }
  }

  // Instagram (posts & reels require /embed/ to avoid X-Frame-Options: deny)
  if (host === 'instagram.com') {
    const match = parsed.pathname.match(/^\/(p|reel|reels|tv)\/([a-zA-Z0-9_-]+)/)
    if (match) {
      const kind = match[1] === 'reels' ? 'reel' : match[1]
      return {
        kind: 'instagram',
        embedUrl: `https://www.instagram.com/${kind}/${match[2]}/embed/`,
        openUrl: withProto,
        label: `Instagram ${kind === 'p' ? 'Post' : 'Reel'}`,
        isEmbedConverted: true,
        isVertical: kind === 'reel',
      }
    }
    return {
      kind: 'instagram',
      embedUrl: withProto,
      openUrl: withProto,
      label: 'Instagram',
      warning: 'Instagram blocks homepages in iframes. Paste a specific /reel/... or /p/... link.',
    }
  }

  // TikTok
  if (host === 'tiktok.com') {
    const match = parsed.pathname.match(/\/video\/(\d+)/)
    if (match?.[1]) {
      return {
        kind: 'tiktok',
        embedUrl: `https://www.tiktok.com/embed/v2/${match[1]}`,
        openUrl: withProto,
        label: 'TikTok',
        isEmbedConverted: true,
        isVertical: true,
      }
    }
  }

  // Facebook Watch / Video
  if (host === 'facebook.com' || host === 'fb.watch') {
    if (host === 'facebook.com' && /^\/share\//i.test(parsed.pathname)) {
      return {
        kind: 'facebook',
        embedUrl: withProto,
        openUrl: withProto,
        label: 'Facebook Video',
        warning:
          'Facebook /share/ links cannot be embedded directly. Open the link, copy the full URL (facebook.com/watch?v=... or /videos/... or /reel/...), and paste it here.',
      }
    }
    const isReel = /^\/reel\//i.test(parsed.pathname)
    return {
      kind: 'facebook',
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(withProto)}&show_text=false&autoplay=true`,
      openUrl: withProto,
      label: isReel ? 'Facebook Reel' : 'Facebook Video',
      isEmbedConverted: true,
      isVertical: isReel,
    }
  }

  // Twitch
  if (host === 'twitch.tv') {
    const vidMatch = parsed.pathname.match(/^\/videos\/(\d+)/)
    const chan = parsed.pathname.replace(/^\//, '').split('/')[0]
    const parent = typeof window !== 'undefined' ? window.location.hostname : 'localhost'
    if (vidMatch?.[1]) {
      return {
        kind: 'twitch',
        embedUrl: `https://player.twitch.tv/?video=${vidMatch[1]}&parent=${encodeURIComponent(parent)}`,
        openUrl: withProto,
        label: 'Twitch VOD',
        isEmbedConverted: true,
      }
    }
    if (chan) {
      return {
        kind: 'twitch',
        embedUrl: `https://player.twitch.tv/?channel=${encodeURIComponent(chan)}&parent=${encodeURIComponent(parent)}`,
        openUrl: withProto,
        label: 'Twitch Live',
        isEmbedConverted: true,
      }
    }
  }

  // Dailymotion
  if (host === 'dailymotion.com' || host === 'dai.ly') {
    const match =
      host === 'dai.ly'
        ? [null, parsed.pathname.replace(/^\//, '').split('/')[0]]
        : parsed.pathname.match(/\/video\/([a-zA-Z0-9]+)/)
    if (match?.[1]) {
      return {
        kind: 'dailymotion',
        embedUrl: `https://www.dailymotion.com/embed/video/${match[1]}?autoplay=1&ui-start-screen-info=0&sharing-enable=0`,
        openUrl: withProto,
        label: 'Dailymotion',
        isEmbedConverted: true,
      }
    }
  }

  // Vimeo
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const match = parsed.pathname.match(/\/(?:video\/)?(\d+)/)
    if (match?.[1]) {
      return {
        kind: 'vimeo',
        embedUrl: `https://player.vimeo.com/video/${match[1]}?autoplay=1&title=0&byline=0&portrait=0`,
        openUrl: withProto,
        label: 'Vimeo',
        isEmbedConverted: true,
      }
    }
  }

  // Direct video files
  if (/\.(mp4|webm|ogg|mov|m4v|mkv)(\?.*)?$/i.test(parsed.pathname)) {
    return { kind: 'direct', src: withProto, openUrl: withProto, label: 'Direct Video' }
  }

  return { kind: 'iframe', embedUrl: withProto, openUrl: withProto, label: 'Web Embed' }
}

interface InlineStageVideoProps {
  url: string
  onFloat: () => void
  onClose: () => void
}

export const InlineStageVideo: React.FC<InlineStageVideoProps> = ({ url, onFloat, onClose }) => {
  const videoInfo = useMemo(() => parseVideoUrl(url), [url])
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [naturalAspect, setNaturalAspect] = useState<string | null>(null)
  if (!videoInfo) return null

  const handleNativePip = async () => {
    const el = videoRef.current
    if (!el || typeof el.requestPictureInPicture !== 'function') return
    try {
      if (document.pictureInPictureElement === el) await document.exitPictureInPicture()
      else await el.requestPictureInPicture()
    } catch { }
  }

  // Pick a matching aspect ratio for each platform / video type
  const aspectClass =
    videoInfo.kind === 'direct' && naturalAspect
      ? ''
      : videoInfo.isVertical
        ? 'aspect-[9/16] max-h-[420px] w-auto'
        : videoInfo.kind === 'instagram'
          ? 'aspect-[4/5] max-h-[420px] w-auto'
          : 'aspect-video w-full'

  return (
    <div className="relative w-full rounded-2xl overflow-hidden bg-black flex items-center justify-center">
      {videoInfo.warning ? (
        <div className="w-full h-[210px] flex flex-col items-center justify-center p-4 text-center gap-2 text-white/80 text-xs">
          <p>{videoInfo.warning}</p>
          <a
            href={videoInfo.openUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold"
          >
            Open in New Tab
          </a>
        </div>
      ) : videoInfo.kind === 'direct' ? (
        <div
          className={`relative flex items-center justify-center max-h-[420px] w-full ${aspectClass}`}
          style={naturalAspect ? { aspectRatio: naturalAspect, maxHeight: '420px', width: 'auto', maxWidth: '100%' } : undefined}
        >
          <video
            ref={videoRef}
            src={videoInfo.src}
            controls
            autoPlay
            muted
            playsInline
            onLoadedMetadata={(e) => {
              const v = e.currentTarget
              if (v.videoWidth > 0 && v.videoHeight > 0) {
                setNaturalAspect(`${v.videoWidth} / ${v.videoHeight}`)
              }
            }}
            className="w-full h-full object-contain object-center"
          />
        </div>
      ) : (
        <div
          className={`relative ${aspectClass} max-w-full`}
          style={{
            height: videoInfo.isVertical || videoInfo.kind === 'instagram' ? 'min(420px, 60vh)' : undefined,
          }}
        >
          <iframe
            key={videoInfo.embedUrl}
            src={videoInfo.embedUrl}
            title="Room Stage Video"
            width="100%"
            height="100%"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            className="w-full h-full border-0 block"
          />
        </div>
      )}
    </div>
  )
}

export const FloatingPipVideo: React.FC<FloatingPipVideoProps> = ({ url, onClose, title }) => {
  const videoInfo = useMemo(() => parseVideoUrl(url), [url])
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 12, y: 76 })

  if (!videoInfo) return null

  const width = expanded ? 320 : 220

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return
    const dx = e.clientX - dragRef.current.startX
    const dy = e.clientY - dragRef.current.startY
    const maxX = Math.max(8, window.innerWidth - width - 8)
    const maxY = Math.max(8, window.innerHeight - 180)
    setPos({
      x: Math.min(maxX, Math.max(8, dragRef.current.origX + dx)),
      y: Math.min(maxY, Math.max(8, dragRef.current.origY + dy)),
    })
  }

  const handlePointerUp = () => {
    dragRef.current = null
  }

  const handleNativePip = async () => {
    const el = videoRef.current
    if (!el || typeof el.requestPictureInPicture !== 'function') return
    try {
      if (document.pictureInPictureElement === el) {
        await document.exitPictureInPicture()
      } else {
        await el.requestPictureInPicture()
      }
    } catch {
      // Browser blocked PiP or unsupported
    }
  }

  return (
    <div
      style={{ width, left: pos.x, top: pos.y }}
      className="fixed z-[92] rounded-2xl overflow-hidden bg-[#0F1115] border border-white/15 shadow-[0_14px_38px_rgba(0,0,0,0.55)] select-none"
    >
      {/* Draggable header bar */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="flex items-center justify-between gap-1 px-2.5 py-1.5 bg-black/80 text-white cursor-grab active:cursor-grabbing touch-none"
      >
        <div className="flex items-center gap-1 min-w-0">
          <GripHorizontal className="w-3.5 h-3.5 text-white/50 shrink-0" />
          <span className="text-[10px] font-bold truncate text-white/90">
            {title || 'Room Video'}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {videoInfo.kind === 'direct' && (
            <button
              type="button"
              onClick={handleNativePip}
              className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer"
              title="System Picture-in-Picture"
            >
              <PictureInPicture2 className="w-3 h-3" />
            </button>
          )}
          <a
            href={videoInfo.openUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center"
            title="Open video link"
          >
            <ExternalLink className="w-3 h-3" />
          </a>
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer"
            title={expanded ? 'Shrink' : 'Expand'}
          >
            {expanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-6 h-6 rounded-full hover:bg-rose-500/80 flex items-center justify-center cursor-pointer"
            title="Close video"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Video viewport */}
      <div className="relative w-full aspect-video bg-black">
        {videoInfo.kind === 'direct' ? (
          <video
            ref={videoRef}
            src={videoInfo.src}
            controls
            autoPlay
            muted
            playsInline
            className="w-full h-full object-contain"
          />
        ) : (
          <iframe
            src={videoInfo.embedUrl}
            title="Floating Room Video"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            className="w-full h-full border-0"
          />
        )}
      </div>
    </div>
  )
}
