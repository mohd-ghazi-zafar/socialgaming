// Client-side image & video compression/trimming to keep uploads under Nginx's 10 MB limit.

export const MAX_TOTAL_UPLOAD_BYTES = 8.5 * 1024 * 1024 // 8.5 MB (safe headroom under 10 MB)
const HARD_UPLOAD_LIMIT_BYTES = 9.2 * 1024 * 1024
const IMAGE_SKIP_BYTES = 450 * 1024 // Leave tiny images untouched
const MAX_IMAGE_DIM = 1600
const MAX_VIDEO_DURATION_SEC = 25
const MIN_VIDEO_DURATION_SEC = 8

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function replaceExtension(filename: string, newExt: string): string {
  const base = filename.replace(/\.[^.]+$/, '') || 'media'
  return `${base}${newExt}`
}

async function loadImageSource(file: File): Promise<{
  source: CanvasImageSource
  width: number
  height: number
  cleanup: () => void
}> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file)
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      }
    } catch {
      // Fallback to HTMLImageElement below
    }
  }

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      resolve({
        source: img,
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        cleanup: () => URL.revokeObjectURL(url),
      })
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error(`Could not decode image "${file.name}"`))
    }
    img.src = url
  })
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error('Failed to encode compressed image'))
      },
      mimeType,
      quality
    )
  })
}

export async function compressImageFile(
  file: File,
  targetMaxBytes: number
): Promise<{ file: File; note?: string }> {
  if (file.size <= Math.min(IMAGE_SKIP_BYTES, targetMaxBytes)) {
    return { file }
  }

  const { source, width, height, cleanup } = await loadImageSource(file)
  try {
    let scale = Math.min(1, MAX_IMAGE_DIM / Math.max(width, height))
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return { file }

    const qualities = [0.82, 0.72, 0.6, 0.48]
    let bestBlob: Blob | null = null

    for (let pass = 0; pass < 3; pass++) {
      const targetW = Math.max(1, Math.round(width * scale))
      const targetH = Math.max(1, Math.round(height * scale))
      canvas.width = targetW
      canvas.height = targetH
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, targetW, targetH)
      ctx.drawImage(source, 0, 0, targetW, targetH)

      for (const q of qualities) {
        const blob = await canvasToBlob(canvas, 'image/jpeg', q)
        if (!bestBlob || blob.size < bestBlob.size) {
          bestBlob = blob
        }
        if (blob.size <= targetMaxBytes) {
          const outFile = new File([blob], replaceExtension(file.name, '.jpg'), {
            type: 'image/jpeg',
            lastModified: Date.now(),
          })
          if (outFile.size >= file.size && file.size <= targetMaxBytes) {
            return { file }
          }
          return {
            file: outFile,
            note: `${file.name}: ${formatBytes(file.size)} → ${formatBytes(outFile.size)}`,
          }
        }
      }
      // Reduce dimensions further if still above target
      scale *= 0.72
    }

    if (bestBlob && bestBlob.size < file.size) {
      const outFile = new File([bestBlob], replaceExtension(file.name, '.jpg'), {
        type: 'image/jpeg',
        lastModified: Date.now(),
      })
      return {
        file: outFile,
        note: `${file.name}: ${formatBytes(file.size)} → ${formatBytes(outFile.size)}`,
      }
    }

    return { file }
  } finally {
    cleanup()
  }
}

function pickSupportedVideoMimeType(): string | null {
  if (typeof MediaRecorder === 'undefined') return null
  const candidates = [
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8',
    'video/webm',
  ]
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime
  }
  return null
}

function loadVideoMetadata(video: HTMLVideoElement, url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const onLoaded = () => {
      cleanup()
      resolve()
    }
    const onError = () => {
      cleanup()
      reject(new Error('Could not read video metadata'))
    }
    const cleanup = () => {
      video.removeEventListener('loadedmetadata', onLoaded)
      video.removeEventListener('error', onError)
    }
    video.addEventListener('loadedmetadata', onLoaded)
    video.addEventListener('error', onError)
    video.src = url
    video.load()
  })
}

export async function compressVideoFile(
  file: File,
  targetMaxBytes: number,
  onProgress?: (percent: number) => void
): Promise<{ file: File; note?: string }> {
  if (file.size <= targetMaxBytes) {
    return { file }
  }

  const mimeType = pickSupportedVideoMimeType()
  if (!mimeType) {
    throw new Error(
      `Video "${file.name}" is ${formatBytes(file.size)} and this browser cannot compress it. Please upload a smaller video (under ${formatBytes(targetMaxBytes)}).`
    )
  }

  const url = URL.createObjectURL(file)
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  video.crossOrigin = 'anonymous'

  try {
    await loadVideoMetadata(video, url)

    const rawDuration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 15
    const srcW = video.videoWidth || 1280
    const srcH = video.videoHeight || 720

    // Reserve headroom for container overhead & audio track
    const audioBps = 64_000
    const totalBitsBudget = targetMaxBytes * 0.85 * 8

    // Trim long videos so bitrate stays watchable and encoding stays fast
    let targetDuration = Math.min(rawDuration, MAX_VIDEO_DURATION_SEC)
    const minNeededDuration = totalBitsBudget / 350_000
    if (targetDuration > minNeededDuration && minNeededDuration >= MIN_VIDEO_DURATION_SEC) {
      targetDuration = minNeededDuration
    }
    const wasTrimmed = targetDuration < rawDuration - 0.5

    const computedVideoBps = Math.floor(totalBitsBudget / targetDuration - audioBps)
    const videoBitsPerSecond = Math.max(250_000, Math.min(2_200_000, computedVideoBps))

    // Pick output resolution proportional to bitrate
    const maxEdge = videoBitsPerSecond >= 900_000 ? 720 : videoBitsPerSecond >= 500_000 ? 540 : 480
    const scale = Math.min(1, maxEdge / Math.max(srcW, srcH))
    const outW = Math.max(2, Math.round((srcW * scale) / 2) * 2)
    const outH = Math.max(2, Math.round((srcH * scale) / 2) * 2)

    const canvas = document.createElement('canvas')
    canvas.width = outW
    canvas.height = outH
    const ctx = canvas.getContext('2d')
    if (!ctx || typeof canvas.captureStream !== 'function') {
      throw new Error(
        `Video "${file.name}" is ${formatBytes(file.size)} and cannot be compressed in this browser. Please upload a smaller clip.`
      )
    }

    const canvasStream = canvas.captureStream(24)

    // Best-effort audio track preservation from the video element
    const anyVideo = video as HTMLVideoElement & {
      captureStream?: () => MediaStream
      mozCaptureStream?: () => MediaStream
    }
    const videoStream = anyVideo.captureStream?.() || anyVideo.mozCaptureStream?.()
    if (videoStream) {
      const audioTracks = videoStream.getAudioTracks()
      if (audioTracks.length > 0) {
        canvasStream.addTrack(audioTracks[0])
      }
    }

    const recorder = new MediaRecorder(canvasStream, {
      mimeType,
      videoBitsPerSecond,
      audioBitsPerSecond: audioBps,
    })

    const chunks: Blob[] = []
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data)
    }

    const recordingDone = new Promise<Blob>((resolve, reject) => {
      recorder.onstop = () => {
        resolve(new Blob(chunks, { type: 'video/webm' }))
      }
      recorder.onerror = () => {
        reject(new Error(`Failed while compressing "${file.name}"`))
      }
    })

    let rafId = 0
    let stopped = false

    const stopRecording = () => {
      if (stopped) return
      stopped = true
      if (rafId) cancelAnimationFrame(rafId)
      try {
        video.pause()
      } catch {
        // ignore
      }
      if (recorder.state !== 'inactive') {
        recorder.stop()
      }
    }

    const drawFrame = () => {
      if (stopped) return
      ctx.drawImage(video, 0, 0, outW, outH)
      const pct = Math.min(99, Math.round((video.currentTime / targetDuration) * 100))
      onProgress?.(pct)
      if (video.currentTime >= targetDuration || video.ended) {
        stopRecording()
        return
      }
      rafId = requestAnimationFrame(drawFrame)
    }

    video.currentTime = 0
    recorder.start(250)
    await video.play()
    rafId = requestAnimationFrame(drawFrame)

    // Hard safety timeout so encoding never hangs indefinitely
    const safetyTimer = window.setTimeout(stopRecording, Math.ceil(targetDuration * 1000) + 4000)
    let blob: Blob
    try {
      blob = await recordingDone
    } finally {
      window.clearTimeout(safetyTimer)
      stopRecording()
      canvasStream.getTracks().forEach((t) => t.stop())
    }

    onProgress?.(100)

    const outFile = new File([blob], replaceExtension(file.name, '.webm'), {
      type: 'video/webm',
      lastModified: Date.now(),
    })

    if (outFile.size > HARD_UPLOAD_LIMIT_BYTES) {
      throw new Error(
        `Video "${file.name}" is still ${formatBytes(outFile.size)} after compression. Please trim it shorter before uploading.`
      )
    }

    const action = wasTrimmed
      ? `trimmed to ${Math.round(targetDuration)}s & compressed`
      : 'compressed'
    return {
      file: outFile,
      note: `${file.name}: ${formatBytes(file.size)} → ${formatBytes(outFile.size)} (${action})`,
    }
  } finally {
    URL.revokeObjectURL(url)
    video.removeAttribute('src')
    video.load()
  }
}

export async function prepareProductMediaFiles(
  files: File[],
  onStatus?: (message: string) => void
): Promise<{ files: File[]; notes: string[] }> {
  if (files.length === 0) return { files: [], notes: [] }

  const totalRaw = files.reduce((sum, f) => sum + f.size, 0)
  const hasLargeImage = files.some((f) => f.type.startsWith('image/') && f.size > IMAGE_SKIP_BYTES)
  if (totalRaw <= MAX_TOTAL_UPLOAD_BYTES && !hasLargeImage) {
    return { files, notes: [] }
  }

  const results: File[] = new Array(files.length)
  const notes: string[] = []
  const videoIndices: number[] = []
  const imageIndices: number[] = []

  files.forEach((f, idx) => {
    if (f.type.startsWith('video/')) videoIndices.push(idx)
    else if (f.type.startsWith('image/')) imageIndices.push(idx)
    else results[idx] = f
  })

  // Step 1: Compress images first so we know exact remaining budget for videos
  const perImageBudget = Math.max(
    300 * 1024,
    Math.min(1.5 * 1024 * 1024, Math.floor((MAX_TOTAL_UPLOAD_BYTES * 0.5) / Math.max(1, imageIndices.length)))
  )

  let usedBytes = 0
  for (let i = 0; i < imageIndices.length; i++) {
    const idx = imageIndices[i]
    const file = files[idx]
    if (file.size > IMAGE_SKIP_BYTES) {
      onStatus?.(`Compressing image ${i + 1}/${imageIndices.length}...`)
    }
    const res = await compressImageFile(file, perImageBudget)
    results[idx] = res.file
    usedBytes += res.file.size
    if (res.note) notes.push(res.note)
  }

  // Step 2: Compress/trim videos to fit within the remaining budget
  const remainingBytes = Math.max(512 * 1024, MAX_TOTAL_UPLOAD_BYTES - usedBytes)
  const perVideoBudget = Math.floor(remainingBytes / Math.max(1, videoIndices.length))

  for (let i = 0; i < videoIndices.length; i++) {
    const idx = videoIndices[i]
    const file = files[idx]
    if (file.size > perVideoBudget) {
      onStatus?.(`Compressing video ${i + 1}/${videoIndices.length}... 0%`)
    }
    const res = await compressVideoFile(file, perVideoBudget, (pct) => {
      onStatus?.(`Compressing video ${i + 1}/${videoIndices.length}... ${pct}%`)
    })
    results[idx] = res.file
    usedBytes += res.file.size
    if (res.note) notes.push(res.note)
  }

  if (usedBytes > HARD_UPLOAD_LIMIT_BYTES) {
    throw new Error(
      `Total media size is ${formatBytes(usedBytes)} after compression (limit is ~9 MB). Please remove a file or upload shorter clips.`
    )
  }

  return { files: results, notes }
}
