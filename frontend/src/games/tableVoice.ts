import { useCallback, useEffect, useRef, useState } from 'react'
import { onGameEvent, voiceJoin, voiceLeave, voiceMic, voiceSignal } from './gameSocket'
import type { VoicePeer } from './gameSocket'

/**
 * Table voice for Game Center matches: a small WebRTC mesh whose signalling is relayed by
 * the game server (game:voice:*).
 *  - players + umpire can speak (their mic is sent to everyone at the table)
 *  - viewers only listen: they never send audio and are never linked to each other
 * The newcomer sends the offers; on an offer collision the smaller user id keeps its own.
 */

const ICE: RTCIceServer[] = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }]

// how loud the other players are (0..1), shared by every table
let voiceVolume = (() => {
  const v = typeof localStorage !== 'undefined' ? localStorage.getItem('gc_voice_volume') : null
  return v === null || Number.isNaN(Number(v)) ? 1 : Number(v)
})()
const playing = new Set<HTMLAudioElement>()
export const getVoiceVolume = () => voiceVolume
export function setVoiceVolume(v: number) {
  voiceVolume = v
  playing.forEach((a) => (a.volume = v))
  try {
    localStorage.setItem('gc_voice_volume', String(v))
  } catch {
    /* ignore */
  }
}

interface Link {
  pc: RTCPeerConnection
  audio?: HTMLAudioElement
  pending: RTCIceCandidateInit[]
}

export interface TableVoice {
  /** my mic is live */
  micOn: boolean
  /** userId -> mic on, for everyone in table voice */
  mics: Record<string, boolean>
  /** joined the table's voice channel */
  connected: boolean
  error: string | null
  toggleMic: () => void
}

export function useTableVoice(tableId: string | null, canSpeak: boolean, enabled = true): TableVoice {
  const [micOn, setMicOn] = useState(false)
  const [mics, setMics] = useState<Record<string, boolean>>({})
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const links = useRef(new Map<string, Link>())
  const meRef = useRef('')
  const trackRef = useRef<MediaStreamTrack | null>(null)
  const micRef = useRef(false)
  const speakRef = useRef(canSpeak)
  speakRef.current = canSpeak

  useEffect(() => {
    if (!tableId || !enabled || typeof RTCPeerConnection === 'undefined') return
    let alive = true
    const iSpeak = canSpeak

    const close = (id: string) => {
      const l = links.current.get(id)
      if (!l) return
      links.current.delete(id)
      l.pc.onicecandidate = null
      l.pc.ontrack = null
      try {
        l.pc.close()
      } catch {
        /* ignore */
      }
      if (l.audio) {
        playing.delete(l.audio)
        l.audio.srcObject = null
        l.audio.remove()
      }
    }
    const closeAll = () => [...links.current.keys()].forEach(close)

    const attachTrack = (l: Link) => {
      const tr = l.pc.getTransceivers()[0]
      if (tr && iSpeak && trackRef.current) tr.sender.replaceTrack(trackRef.current).catch(() => {})
    }

    const make = (id: string) => {
      close(id)
      const pc = new RTCPeerConnection({ iceServers: ICE })
      const link: Link = { pc, pending: [] }
      links.current.set(id, link)
      pc.onicecandidate = (e) => {
        if (e.candidate) voiceSignal(tableId, id, { type: 'ice', candidate: e.candidate.toJSON() })
      }
      pc.ontrack = (e) => {
        if (!link.audio) {
          const a = document.createElement('audio')
          a.autoplay = true
          a.setAttribute('playsinline', '')
          a.style.display = 'none'
          a.volume = voiceVolume
          playing.add(a)
          document.body.appendChild(a)
          link.audio = a
        }
        link.audio.srcObject = e.streams[0] || new MediaStream([e.track])
        link.audio.play().catch(() => {})
      }
      return link
    }

    const flush = async (l: Link) => {
      for (const c of l.pending.splice(0)) await l.pc.addIceCandidate(c).catch(() => {})
    }

    const offer = async (id: string) => {
      const l = make(id)
      l.pc.addTransceiver('audio', { direction: iSpeak ? 'sendrecv' : 'recvonly' })
      attachTrack(l)
      await l.pc.setLocalDescription(await l.pc.createOffer())
      voiceSignal(tableId, id, { type: 'offer', sdp: l.pc.localDescription })
    }

    const join = async () => {
      closeAll()
      const res = await voiceJoin(tableId)
      if (!alive) return
      if (!res.success) {
        setConnected(false)
        setError(res.message || 'Voice is unavailable')
        return
      }
      setError(null)
      meRef.current = String(res.me || '')
      setConnected(true)
      const peers: VoicePeer[] = res.peers || []
      const m: Record<string, boolean> = {}
      for (const p of peers) {
        m[p.userId] = p.mic
        if (iSpeak || p.canSpeak) offer(p.userId).catch((err) => console.warn('[voice] offer', err))
      }
      setMics(m)
      if (iSpeak && micRef.current) voiceMic(tableId, true)
    }

    const offs = [
      onGameEvent('game:voice:signal', async (e: any) => {
        if (!alive || e?.tableId !== tableId) return
        const from = String(e.from)
        const d = e.data || {}
        try {
          if (d.type === 'offer') {
            const cur = links.current.get(from)
            if (cur && cur.pc.signalingState === 'have-local-offer' && meRef.current < from) return // keep my own offer
            const l = make(from)
            await l.pc.setRemoteDescription(d.sdp)
            const tr = l.pc.getTransceivers()[0]
            if (tr) tr.direction = iSpeak ? 'sendrecv' : 'recvonly'
            attachTrack(l)
            await l.pc.setLocalDescription(await l.pc.createAnswer())
            voiceSignal(tableId, from, { type: 'answer', sdp: l.pc.localDescription })
            await flush(l)
          } else if (d.type === 'answer') {
            const l = links.current.get(from)
            if (l && l.pc.signalingState === 'have-local-offer') {
              await l.pc.setRemoteDescription(d.sdp)
              await flush(l)
            }
          } else if (d.type === 'ice' && d.candidate) {
            const l = links.current.get(from)
            if (!l) return
            if (l.pc.remoteDescription) await l.pc.addIceCandidate(d.candidate).catch(() => {})
            else l.pending.push(d.candidate)
          }
        } catch (err) {
          console.warn('[voice] signal', err)
        }
      }),
      onGameEvent('game:voice:peer', (e: any) => {
        if (!alive || e?.tableId !== tableId) return
        close(String(e.userId)) // the newcomer sends us a fresh offer
        setMics((m) => ({ ...m, [e.userId]: !!e.mic }))
      }),
      onGameEvent('game:voice:gone', (e: any) => {
        if (!alive || e?.tableId !== tableId) return
        close(String(e.userId))
        setMics((m) => {
          const n = { ...m }
          delete n[e.userId]
          return n
        })
      }),
      onGameEvent('game:voice:mic', (e: any) => {
        if (!alive || e?.tableId !== tableId) return
        setMics((m) => ({ ...m, [e.userId]: !!e.on }))
      }),
      // the server forgets voice members on disconnect: rejoin after a reconnect
      onGameEvent('connect', () => alive && join()),
    ]

    join()

    return () => {
      alive = false
      offs.forEach((off) => off())
      closeAll()
      voiceLeave(tableId)
      setConnected(false)
      setMics({})
    }
  }, [tableId, canSpeak, enabled])

  // a new table (or losing the right to speak) turns the mic off and releases it
  useEffect(() => {
    return () => {
      trackRef.current?.stop()
      trackRef.current = null
      micRef.current = false
      setMicOn(false)
    }
  }, [tableId, canSpeak])

  const toggleMic = useCallback(async () => {
    if (!tableId || !speakRef.current) return
    if (!trackRef.current) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
        trackRef.current = stream.getAudioTracks()[0] || null
      } catch {
        setError('Allow microphone access to talk')
        return
      }
      if (!trackRef.current) return
      links.current.forEach((l) => l.pc.getTransceivers()[0]?.sender.replaceTrack(trackRef.current).catch(() => {}))
    }
    const next = !micRef.current
    micRef.current = next
    trackRef.current.enabled = next
    setMicOn(next)
    setError(null)
    voiceMic(tableId, next)
  }, [tableId])

  return { micOn, mics, connected, error, toggleMic }
}
