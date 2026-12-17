import { environment, rendererFor } from './stage'
import { countFrames, muxFrames, timebase } from './webm'

const TOTAL_FRAMES = 360
const TARGET_FPS = 60
const FRAME_US = 1e6 / TARGET_FPS

function demoStamp(ctx) {
  ctx.save()
  ctx.font='600 12px sans-serif'
  ctx.fillStyle='rgba(16,16,18,.68)'
  ctx.beginPath()
  ctx.roundRect(ctx.canvas.width-235,ctx.canvas.height-50,214,29,5)
  ctx.fill()
  ctx.fillStyle='#f5e2bd'
  ctx.fillText('V10 3D ENGINE • DEMO PREVIEW',ctx.canvas.width-224,ctx.canvas.height-31)
  ctx.restore()
}

function abortError() {
  return new DOMException('Recording canceled', 'AbortError')
}

function waitPaint(ms) {
  return new Promise(resolve => {
    const start = performance.now()
    requestAnimationFrame(() => {
      const remaining = ms - (performance.now() - start)
      if (remaining > 1) setTimeout(resolve, remaining)
      else resolve()
    })
  })
}

// Primary deterministic path: render each 1-degree turntable angle and feed it
// directly into WebCodecs with exact 60 FPS timestamps and queue backpressure.
async function encodeWebCodecs(canvas, draw, onProgress, signal) {
  if (!window.VideoEncoder || !window.VideoFrame) return null
  const { width, height } = canvas
  const bitrate = width === 1920 ? 20_000_000 : 10_000_000
  const candidates = [
    { codec: 'vp8', codecId: 'V_VP8', width, height, framerate: TARGET_FPS, bitrate, latencyMode: 'quality' },
    { codec: 'vp8', codecId: 'V_VP8', width, height, framerate: TARGET_FPS, bitrate, latencyMode: 'realtime' },
    { codec: 'vp8', codecId: 'V_VP8', width, height, framerate: TARGET_FPS, bitrate },
  ]
  let selected = null
  for (const candidate of candidates) {
    try {
      const { codecId, ...config } = candidate
      const support = await VideoEncoder.isConfigSupported(config)
      if (support.supported) {
        selected = { config, codecId }
        break
      }
    } catch { /* unsupported codec candidate */ }
  }
  if (!selected) return null

  const packets = []
  let failure = null
  let encoder = null
  try {
    encoder = new VideoEncoder({
      error: err => { failure = err },
      output(chunk) {
        const bytes = new Uint8Array(chunk.byteLength)
        chunk.copyTo(bytes)
        packets.push({ key: chunk.type === 'key', bytes })
      },
    })
    encoder.configure(selected.config)

    for (let i = 0; i < TOTAL_FRAMES; i++) {
      if (signal?.aborted) throw abortError()
      if (failure) throw failure
      draw(i / TOTAL_FRAMES)
      const timestamp = Math.round(i * FRAME_US)
      const duration = Math.round((i + 1) * FRAME_US) - timestamp
      const frame = new VideoFrame(canvas, { timestamp, duration })
      try {
        encoder.encode(frame, { keyFrame: i % TARGET_FPS === 0 })
      } finally {
        frame.close()
      }
      // Keep encoder queue bounded so GPU/CPU backpressure never drops frames.
      if (encoder.encodeQueueSize >= 8) {
        await new Promise(resolve => {
          const done = () => { encoder.removeEventListener('dequeue', done); resolve() }
          encoder.addEventListener('dequeue', done, { once: true })
          setTimeout(done, 120)
        })
        if (encoder.encodeQueueSize >= 12) await encoder.flush()
      }
      if (i % 2 === 0 || i === TOTAL_FRAMES - 1) {
        onProgress(Math.min(99, Math.floor(((i + 1) / TOTAL_FRAMES) * 100)))
        await new Promise(resolve => setTimeout(resolve, 0))
      }
    }

    await encoder.flush()
    if (signal?.aborted) throw abortError()
    if (failure) throw failure
    if (packets.length !== TOTAL_FRAMES) return null
    onProgress(100)
    return muxFrames(packets, width, height, TARGET_FPS, selected.codecId)
  } catch (err) {
    if (signal?.aborted || err?.name === 'AbortError') throw abortError()
    return null
  } finally {
    if (encoder && encoder.state !== 'closed') encoder.close()
  }
}

// Deterministic fallback when WebCodecs is unavailable: manual frame capture
// via captureStream(0) + explicit track.requestFrame() per rendered angle, then
// re-timed to an exact 60 FPS WebM timebase.
async function recordStream(canvas, draw, onProgress, signal) {
  if (!canvas.captureStream || !window.MediaRecorder) {
    throw Error('WebM recording is unavailable in this browser.')
  }
  const mimeType = ['video/webm;codecs=vp8', 'video/webm;codecs=vp9', 'video/webm']
    .find(t => MediaRecorder.isTypeSupported(t))
  if (!mimeType) throw Error('WebM is unsupported. Try a current version of Chrome or Edge.')

  const stream = canvas.captureStream(0)
  const [track] = stream.getVideoTracks()
  const chunks = []
  let recorder
  let stopped = false

  const finish = new Promise((resolve, reject) => {
    try {
      recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: canvas.width === 1920 ? 20_000_000 : 10_000_000,
      })
      recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data) }
      recorder.onerror = e => reject(e.error || Error('MediaRecorder failed.'))
      recorder.onstop = () => {
        stopped = true
        if (chunks.length) resolve(new Blob(chunks, { type: 'video/webm' }))
        else reject(Error('The browser did not return any video frames.'))
      }
    } catch (err) {
      reject(err)
    }
  })

  const onAbort = () => {
    if (recorder && recorder.state !== 'inactive') {
      try { recorder.stop() } catch { /* recorder already inactive */ }
    }
  }
  signal?.addEventListener('abort', onAbort, { once: true })

  try {
    if (signal?.aborted) throw abortError()
    recorder.start(500)
    await waitPaint(30)
    for (let step = 0; step < TOTAL_FRAMES; step++) {
      if (signal?.aborted) throw abortError()
      draw(step / TOTAL_FRAMES)
      track?.requestFrame?.()
      onProgress(Math.min(99, Math.floor(((step + 1) / TOTAL_FRAMES) * 100)))
      // Give MediaRecorder's compositor enough pacing (~22ms > 1/60s) to commit
      // each explicitly requested frame without coalescing adjacent angles.
      await waitPaint(22)
    }
    if (signal?.aborted) throw abortError()
    // Let the final requested frame flush into the encoder before stopping.
    await waitPaint(80)
    if (recorder.state !== 'inactive') recorder.stop()
    const raw = await finish
    const retimed = await timebase(raw, TARGET_FPS)
    onProgress(100)
    return retimed
  } catch (err) {
    if (!stopped && recorder && recorder.state !== 'inactive') {
      try { recorder.stop() } catch { /* recorder already inactive */ }
    }
    if (signal?.aborted || err?.name === 'AbortError') throw abortError()
    throw err
  } finally {
    signal?.removeEventListener('abort', onAbort)
    stream.getTracks().forEach(t => t.stop())
  }
}

export async function captureFrames({scene,camera,turntable,initial,pro,video,motion='spin',onProgress,signal,preview}) {
  const width=pro?(video?1920:3840):1280
  const height=width*9/16
  const output=document.createElement('canvas')
  output.width=width
  output.height=height
  const ctx=output.getContext('2d',{alpha:!video,willReadFrequently:video})
  ctx.imageSmoothingQuality='high'
  const render=rendererFor(document.createElement('canvas'))
  const limit=Math.min(render.capabilities.maxTextureSize,render.getContext().getParameter(render.getContext().MAX_RENDERBUFFER_SIZE))
  const ratio=video?1:Math.min(pro?1.25:1.5,limit/width)
  const lens=camera.clone()
  lens.aspect=width/height
  lens.updateProjectionMatrix()
  let env
  try {
    if (ratio<1) throw Error('This GPU cannot render the selected resolution.')
    env=environment(render)
    scene.environment=env.texture
    render.setSize(Math.floor(width*ratio),Math.floor(height*ratio),false)
    function draw(fraction) {
      turntable.rotation.y = motion === 'pendulum'
        ? initial + Math.sin(2 * Math.PI * fraction) * (Math.PI * 0.24)
        : initial + 2 * Math.PI * fraction
      render.render(scene,lens)
      if(render.getContext().isContextLost()) throw Error('GPU memory limit reached. Close other 3D views and retry.')
      ctx.clearRect(0,0,width,height)
      if(video && scene.background===null) {
        ctx.fillStyle='#17171a'
        ctx.fillRect(0,0,width,height)
      }
      ctx.drawImage(render.domElement,0,0,width,height)
      if(!pro) demoStamp(ctx)
      if(video && preview?.current) preview.current.getContext('2d').drawImage(output,0,0,320,180)
    }
    draw(0)
    if(video) {
      const encoded = await encodeWebCodecs(output, draw, onProgress, signal)
      if (encoded && await countFrames(encoded) === TOTAL_FRAMES) return encoded
      return await recordStream(output, draw, onProgress, signal)
    }
    return await new Promise((resolve,reject)=>output.toBlob(b=>b?resolve(b):reject(Error('PNG encoding failed.')),'image/png'))
  } finally {
    env?.dispose()
    render.dispose()
    render.forceContextLoss()
  }
}
