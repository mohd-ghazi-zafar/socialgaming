import React, { useState, useEffect } from 'react'
import { Mic, Volume2, Plus } from 'lucide-react'
import { viewMyRoomsApi, getAuthToken, getStoredAuth } from '../../services/api'
import { useTheme } from '../../services/themeContext'

interface HomeRoomsSectionProps {
  onJoinRoom?: (roomId: string) => void
  onCreateRoom?: () => void
}

export const HomeRoomsSection: React.FC<HomeRoomsSectionProps> = ({
  onJoinRoom,
  onCreateRoom,
}) => {
  const { isDark } = useTheme()
  const [rooms, setRooms] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const myId = getStoredAuth()?.user?.id

  useEffect(() => {
    const token = getAuthToken()
    if (!token) {
      setIsLoading(false)
      return
    }

    viewMyRoomsApi(token)
      .then((res) => {
        const list = res?.rooms || res?.data || []
        if (Array.isArray(list)) {
          setRooms(list)
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false))
  }, [])

  return (
    <div className="relative w-full px-4 pt-3 pb-8 select-none font-sans">
      {/* Apple-style Section Header */}
      <div className="flex items-center justify-between mb-3 px-0.5">
        <div className="flex items-center gap-2">
          <div
            className={`w-6 h-6 rounded-lg flex items-center justify-center ${
              isDark ? 'bg-emerald-500/15' : 'bg-[#007AFF]/10'
            }`}
          >
            <Mic className={`w-3.5 h-3.5 ${isDark ? 'text-emerald-400' : 'text-[#007AFF]'}`} />
          </div>
          <span
            className={`text-[15px] font-semibold tracking-tight ${
              isDark ? 'text-white' : 'text-[#1D1D1F]'
            }`}
          >
            My Rooms
          </span>
          <span className={`text-xs font-medium ${isDark ? 'text-emerald-300/60' : 'text-[#86868B]'}`}>
            ({rooms.length})
          </span>
        </div>

        {onCreateRoom && (
          <button
            type="button"
            onClick={onCreateRoom}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#007AFF] hover:bg-[#0062CC] active:scale-95 text-white text-xs font-semibold shadow-xs cursor-pointer transition-all duration-150"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>New</span>
          </button>
        )}
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="neu-card w-full rounded-2xl p-3.5 flex items-center justify-between animate-pulse"
            >
              <div className="flex items-center gap-3">
                <div className="neu-inset w-11 h-11 rounded-2xl" />
                <div className="space-y-2">
                  <div className="neu-inset h-3.5 rounded-md w-28" />
                  <div className="neu-inset h-2.5 rounded-md w-20" />
                </div>
              </div>
              <div className="neu-inset h-7 w-14 rounded-full" />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && rooms.length === 0 && (
        <div className="neu-card w-full rounded-2xl p-6 text-center flex flex-col items-center gap-2.5">
          <div className="neu-inset w-11 h-11 rounded-full flex items-center justify-center text-[var(--accent)]">
            <Mic className="w-5 h-5" />
          </div>
          <p className="text-xs text-[var(--text-muted)] font-medium">No rooms yet.</p>
          {onCreateRoom && (
            <button
              type="button"
              onClick={onCreateRoom}
              className="px-4 py-1.5 rounded-full bg-[var(--accent)] text-white font-semibold text-xs cursor-pointer transition-all active:scale-95"
            >
              + Create Room
            </button>
          )}
        </div>
      )}

      {/* Neumorphic 60:30:10 Room Cards */}
      {!isLoading && rooms.length > 0 && (
        <div className="space-y-3">
          {rooms.map((r: any, idx: number) => {
            const roomUid = r.room_uid || `room-${r.id || idx}`
            const title = r.room_name || r.title || `Room #${roomUid}`
            const isHost = Number(r.user_id) === Number(myId)
            const memberCount = Array.isArray(r.members) ? Math.max(1, r.members.length) : 1

            return (
              <div
                key={roomUid}
                onClick={() => onJoinRoom?.(roomUid)}
                className="neu-card w-full active:scale-[0.98] rounded-2xl p-3.5 flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1 mr-2">
                  <div className="neu-inset w-11 h-11 rounded-2xl flex items-center justify-center text-[var(--text-primary)] font-bold text-base shrink-0">
                    {title.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[14px] font-semibold text-[var(--text-primary)] truncate tracking-tight">
                      {title}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] truncate font-medium">
                      {roomUid} • {isHost ? 'Host' : 'Invited'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="neu-inset flex items-center gap-1 text-[var(--text-muted)] text-xs font-medium px-2.5 py-1 rounded-full">
                    <Volume2 className="w-3.5 h-3.5 text-[var(--accent)]" />
                    <span>{memberCount}</span>
                  </span>
                  <span className="px-3.5 py-1.5 rounded-full bg-[#007AFF] text-white text-xs font-semibold shadow-2xs">
                    Join
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
