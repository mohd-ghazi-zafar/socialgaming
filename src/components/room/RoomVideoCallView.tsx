import React from 'react'
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  PhoneOff,
  PictureInPicture2,
  Users,
  LayoutGrid,
} from 'lucide-react'

interface RoomVideoCallViewProps {
  roomTitle: string
  myName: string
  localStream: MediaStream | null
  remoteStreams: Record<string, MediaStream>
  isMicOn: boolean
  isCameraOn: boolean
  isSpeakerOn: boolean
  onToggleMic: () => void
  onToggleCamera: () => void
  onToggleSpeaker: () => void
  onBackToStage: () => void
  onLeaveRoom: () => void
}

export const RoomVideoCallView: React.FC<RoomVideoCallViewProps> = ({
  roomTitle,
  myName,
  localStream,
  remoteStreams,
  isMicOn,
  isCameraOn,
  isSpeakerOn,
  onToggleMic,
  onToggleCamera,
  onToggleSpeaker,
  onBackToStage,
  onLeaveRoom,
}) => {
  const remoteEntries = Object.entries(remoteStreams)
  const totalCount = remoteEntries.length + 1

  const gridClass =
    totalCount === 1
      ? 'grid-cols-1'
      : totalCount === 2
      ? 'grid-cols-1 grid-rows-2'
      : 'grid-cols-2'

  return (
    <div className="fixed inset-0 z-[105] w-full max-w-[471px] mx-auto bg-[#202124] text-white flex flex-col h-full overflow-hidden animate-slide-up">
      {/* Google Meet Top Header */}
      <div className="px-4 py-3 flex items-center justify-between bg-[#202124]/95 border-b border-white/10 shrink-0">
        <div className="flex flex-col min-w-0">
          <span className="text-sm font-bold tracking-tight truncate">{roomTitle}</span>
          <span className="text-[11px] text-[#9aa0a6] flex items-center gap-1.5">
            <Users className="w-3 h-3 text-[#8ab4f8]" />
            <span>{totalCount} in call</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onBackToStage}
          className="px-3 py-1.5 rounded-full bg-[#303134] hover:bg-[#3c4043] text-[#e8eaed] text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
          title="Back to Voice Stage"
        >
          <LayoutGrid className="w-3.5 h-3.5 text-[#8ab4f8]" />
          <span>Stage</span>
        </button>
      </div>

      {/* Responsive Bento Grid */}
      <div className="flex-1 p-3 overflow-y-auto grid grid-cols-2 auto-rows-[minmax(170px,1fr)] gap-2.5">
        {/* Local User Bento Tile */}
        <div
          className={`relative rounded-3xl overflow-hidden bg-[#3c4043] flex items-center justify-center ${
            totalCount === 1
              ? 'col-span-2 row-span-2 min-h-[360px]'
              : totalCount === 2
              ? 'col-span-2 min-h-[220px]'
              : totalCount === 3
              ? 'col-span-2 min-h-[200px]'
              : 'col-span-1 min-h-[170px]'
          } ${isMicOn ? 'ring-2 ring-[#8ab4f8]' : 'border border-white/10'}`}
        >
          {isCameraOn && localStream && localStream.getVideoTracks().length > 0 ? (
            <video
              autoPlay
              muted
              playsInline
              ref={(el) => {
                if (el && el.srcObject !== localStream) el.srcObject = localStream
              }}
              className="w-full h-full object-cover scale-x-[-1]"
            />
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="w-16 h-16 rounded-full bg-[#1a73e8] flex items-center justify-center text-2xl font-bold shadow-md">
                {myName.charAt(0).toUpperCase()}
              </div>
            </div>
          )}

          {/* Top-right Mic Status */}
          <div className="absolute top-2.5 right-2.5">
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center ${
                isMicOn ? 'bg-[#1a73e8] text-white' : 'bg-black/60 text-white'
              }`}
            >
              {isMicOn ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5 text-[#f28b82]" />}
            </span>
          </div>

          {/* Bottom-left Name Pill */}
          <div className="absolute bottom-2.5 left-2.5">
            <span className="px-2.5 py-1 rounded-md bg-black/55 backdrop-blur-xs text-[11px] font-medium text-[#e8eaed]">
              {myName} (You)
            </span>
          </div>
        </div>

        {/* Remote Participants Bento Tiles */}
        {remoteEntries.map(([peerUid, stream]) => (
          <div
            key={peerUid}
            className={`relative rounded-3xl overflow-hidden bg-[#3c4043] border border-white/10 flex items-center justify-center ${
              totalCount === 2 ? 'col-span-2 min-h-[220px]' : 'col-span-1 min-h-[170px]'
            }`}
          >
            <video
              id={`call-video-${peerUid}`}
              autoPlay
              playsInline
              ref={(el) => {
                if (el && el.srcObject !== stream) {
                  el.srcObject = stream
                  el.play().catch(() => {})
                }
              }}
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={async () => {
                const vid = document.getElementById(`call-video-${peerUid}`) as HTMLVideoElement | null
                if (vid && document.pictureInPictureEnabled) {
                  await vid.requestPictureInPicture().catch(() => {})
                }
              }}
              className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/60 hover:bg-black/85 text-white cursor-pointer"
              title="Picture-in-Picture"
            >
              <PictureInPicture2 className="w-3.5 h-3.5" />
            </button>
            <div className="absolute bottom-2.5 left-2.5">
              <span className="px-2.5 py-1 rounded-md bg-black/55 backdrop-blur-xs text-[11px] font-medium text-[#e8eaed]">
                Participant {peerUid.slice(0, 8)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Google Meet Bottom Floating Control Bar */}
      <div className="px-4 py-4 bg-[#202124] flex items-center justify-center shrink-0">
        <div className="flex items-center gap-3 bg-[#303134] px-4 py-2.5 rounded-full shadow-xl border border-white/10">
          <button
            type="button"
            onClick={onToggleMic}
            className={`w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
              isMicOn
                ? 'bg-[#3c4043] hover:bg-[#4a4e52] text-white'
                : 'bg-[#ea4335] hover:bg-[#d93025] text-white'
            }`}
            title={isMicOn ? 'Mute Mic' : 'Unmute Mic'}
          >
            {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={onToggleCamera}
            className={`w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
              isCameraOn
                ? 'bg-[#3c4043] hover:bg-[#4a4e52] text-white'
                : 'bg-[#ea4335] hover:bg-[#d93025] text-white'
            }`}
            title={isCameraOn ? 'Turn Camera Off' : 'Turn Camera On'}
          >
            {isCameraOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={onToggleSpeaker}
            className="w-11 h-11 rounded-full bg-[#3c4043] hover:bg-[#4a4e52] text-white flex items-center justify-center cursor-pointer transition-colors"
            title={isSpeakerOn ? 'Mute Speaker' : 'Unmute Speaker'}
          >
            {isSpeakerOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={onLeaveRoom}
            className="px-5 h-11 rounded-full bg-[#ea4335] hover:bg-[#d93025] text-white flex items-center justify-center shadow-md cursor-pointer transition-colors"
            title="Leave Call"
          >
            <PhoneOff className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  )
}
