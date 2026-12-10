import React from 'react'
import {
  ChevronLeft,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  PhoneOff,
  PictureInPicture2,
  Users,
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

  return (
    <div className="fixed inset-0 z-[105] w-full max-w-[471px] mx-auto bg-[#03120e] text-white flex flex-col h-full overflow-hidden animate-slide-up">
      {/* Top Bar */}
      <div className="px-3.5 py-3 flex items-center justify-between border-b border-emerald-900/50 bg-[#051d17]/95 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBackToStage}
            className="p-1.5 rounded-full bg-emerald-950/80 text-slate-200 hover:text-white cursor-pointer"
            title="Back to Voice Stage"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
          </button>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-black truncate">{roomTitle}</span>
            <span className="text-[10.5px] text-teal-400 font-semibold flex items-center gap-1">
              <Users className="w-3 h-3" />
              <span>{remoteEntries.length + 1} in video call</span>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onBackToStage}
          className="px-3 py-1 rounded-full bg-[#0a2921] hover:bg-[#0e362c] text-teal-300 border border-emerald-700/50 text-[11px] font-bold cursor-pointer"
        >
          Stage View
        </button>
      </div>

      {/* Video Grid */}
      <div className="flex-1 p-3 overflow-y-auto grid grid-cols-2 gap-2.5 content-start">
        {/* Local User Tile */}
        <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#07221c] border border-emerald-800/60 shadow-lg flex items-center justify-center">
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
              <div className="w-14 h-14 rounded-full bg-emerald-900/70 flex items-center justify-center text-xl font-black">
                {myName.charAt(0).toUpperCase()}
              </div>
              <span className="text-[11px] text-slate-400 font-semibold">Camera Off</span>
            </div>
          )}
          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
            <span className="px-2 py-0.5 rounded-full bg-black/60 text-[10.5px] font-bold truncate">
              {myName} (You)
            </span>
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center ${
                isMicOn ? 'bg-[#00dfb6] text-[#06201a]' : 'bg-rose-500 text-white'
              }`}
            >
              {isMicOn ? <Mic className="w-3 h-3" /> : <MicOff className="w-3 h-3" />}
            </span>
          </div>
        </div>

        {/* Remote Participants */}
        {remoteEntries.map(([peerUid, stream]) => (
          <div
            key={peerUid}
            className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-black border border-emerald-800/60 shadow-lg"
          >
            <video
              id={`call-video-${peerUid}`}
              autoPlay
              playsInline
              ref={(el) => {
                if (el && el.srcObject !== stream) el.srcObject = stream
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
              className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 hover:bg-black/85 text-white cursor-pointer"
              title="Picture-in-Picture"
            >
              <PictureInPicture2 className="w-3.5 h-3.5" />
            </button>
            <div className="absolute bottom-2 left-2">
              <span className="px-2 py-0.5 rounded-full bg-black/60 text-[10.5px] font-bold">
                Member {peerUid.slice(0, 8)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Call Controls */}
      <div className="px-4 py-4 bg-[#051d17] border-t border-emerald-900/50 flex items-center justify-center gap-4 shrink-0">
        <button
          type="button"
          onClick={onToggleMic}
          className={`w-12 h-12 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
            isMicOn
              ? 'bg-[#00dfb6] text-[#06201a]'
              : 'bg-[#0a2921] text-slate-200 border border-emerald-800/60'
          }`}
          title={isMicOn ? 'Mute Mic' : 'Unmute Mic'}
        >
          {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
        </button>

        <button
          type="button"
          onClick={onToggleCamera}
          className={`w-12 h-12 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
            isCameraOn
              ? 'bg-[#00dfb6] text-[#06201a]'
              : 'bg-[#0a2921] text-slate-200 border border-emerald-800/60'
          }`}
          title={isCameraOn ? 'Turn Camera Off' : 'Turn Camera On'}
        >
          {isCameraOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
        </button>

        <button
          type="button"
          onClick={onToggleSpeaker}
          className="w-12 h-12 rounded-full bg-[#0a2921] text-slate-200 border border-emerald-800/60 flex items-center justify-center cursor-pointer"
          title={isSpeakerOn ? 'Mute Speaker' : 'Unmute Speaker'}
        >
          {isSpeakerOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>

        <button
          type="button"
          onClick={onLeaveRoom}
          className="w-12 h-12 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-lg cursor-pointer"
          title="End / Leave Call"
        >
          <PhoneOff className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
}
