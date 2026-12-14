// Re-time a video-only MediaRecorder stream without decoding or re-encoding it.
// Chromium can emit a BlockGroup with a separate alpha plane for every frame.
const SEGMENT = 0x18538067, INFO = 0x1549a966, TRACKS = 0x1654ae6b
const CLUSTER = 0x1f43b675, CUES = 0x1c53bb6b
const TICKS = 10_000 // 100 µs per tick, with signed 16-bit offsets inside clusters

function check(condition) {
  if (!condition) throw Error('Unsupported WebM layout')
}

function number(bytes) {
  let n = 0
  for (const byte of bytes) n = n * 256 + byte
  return n
}

function readVint(bytes, start, id = false) {
  const lead = bytes[start]
  check(lead)
  const length = Math.clz32(lead) - 23
  const end = start + length
  check(end <= bytes.length && (!id || length <= 4))
  let value = id ? lead : lead ^ (128 >> (length - 1))
  for (let i = start + 1; i < end; i++) value = value * 256 + bytes[i]
  return { value, end, unknown: !id && value === 2 ** (length * 7) - 1 }
}

function* elements(bytes) {
  let pos = 0
  while (pos < bytes.length) {
    const { value: id, end } = readVint(bytes, pos, true)
    const size = readVint(bytes, end)
    let next = size.end + size.value
    if (size.unknown) {
      check(id === SEGMENT || id === CLUSTER)
      next = bytes.length
      if (id === CLUSTER) {
        // Unknown-sized live clusters end at the next level-one element.
        next = size.end
        while (next < bytes.length) {
          const child = readVint(bytes, next, true)
          if (child.value > 0xffffff) break
          const childSize = readVint(bytes, child.end)
          check(!childSize.unknown)
          next = childSize.end + childSize.value
        }
      }
    }
    check(next <= bytes.length)
    yield { id, data: bytes.subarray(size.end, next), raw: bytes.subarray(pos, next) }
    pos = next
  }
}

function integer(n, length = Math.max(1, Math.ceil(Math.log2(n + 1) / 8))) {
  const bytes = new Uint8Array(length)
  for (let i = length - 1; i >= 0; i--) {
    bytes[i] = n & 255
    n = Math.floor(n / 256)
  }
  return bytes
}

function tag(id, ...parts) {
  const length = parts.reduce((total, part) => total + part.length, 0)
  const width = Math.ceil(Math.log2(length + 2) / 7)
  const key = integer(id)
  const bytes = new Uint8Array(key.length + width + length)
  bytes.set(key)
  bytes.set(integer(length + 2 ** (7 * width), width), key.length)
  let offset = key.length + width
  for (const part of parts) {
    bytes.set(part, offset)
    offset += part.length
  }
  return bytes
}

function videoBlock(element, track) {
  const simple = element.id === 0xa3
  const parts = simple ? [] : [...elements(element.data)]
  const block = simple ? element : parts.find(p => p.id === 0xa1)
  const { value, end } = readVint(block.data, 0)
  const flags = block.data[end + 2]
  check(value === track && block.data.length > end + 3 && !(flags & 6)) // no lacing
  const key = simple ? !!(flags & 128) : !parts.some(p => p.id === 0xfb)
  return {
    key,
    write(offset, duration, previous) {
      block.data.set(integer(offset, 2), end)
      if (simple) return block.raw
      // Retain BlockAdditions, including the original encoded alpha data.
      const keep = parts.filter(p => ![0x9b, 0xfb, 0xbf].includes(p.id)).map(p => p.raw)
      if (!key) keep.push(tag(0xfb, integer(previous, 2)))
      return tag(0xa0, ...keep, tag(0x9b, integer(duration)))
    },
  }
}

async function parseStream(blob) {
  const file = [...elements(new Uint8Array(await blob.arrayBuffer()))]
  const [header, segment] = file
  check(file.length === 2 && header.id === 0x1a45dfa3 && segment.id === SEGMENT)
  const text = new TextDecoder()
  check([...elements(header.data)].some(p => p.id === 0x4282 && text.decode(p.data) === 'webm'))
  const level = [...elements(segment.data)]
  const entries = [...elements(level.find(p => p.id === TRACKS).data)].filter(p => p.id === 0xae)
  check(entries.length === 1)
  const fields = [...elements(entries[0].data)]
  const get = id => fields.find(p => p.id === id).data
  const track = number(get(0xd7))
  check(number(get(0x83)) === 1 && /^V_VP[89]$/.test(text.decode(get(0x86))))
  const blocks = []
  for (const item of level) {
    if (item.id !== CLUSTER) continue
    for (const child of elements(item.data)) {
      if (child.id === 0xa3 || child.id === 0xa0) blocks.push(videoBlock(child, track))
    }
  }
  check(blocks[0]?.key)
  const meta = [...elements(level.find(p => p.id === INFO).data)]
  return {
    header: header.raw, track, blocks,
    apps: meta.filter(p => p.id === 0x4d80 || p.id === 0x5741).map(p => p.raw),
    fields: fields.filter(p => p.id !== 0x23e383 && p.id !== 0xbf).map(p => p.raw),
  }
}

function writeStream({ header, track, blocks, apps, fields }, fps) {
  check(Number.isFinite(fps) && fps >= 1 && fps <= 240 && blocks[0]?.key)
  const duration = new Uint8Array(8)
  new DataView(duration.buffer).setFloat64(0, blocks.length * TICKS / fps)
  const info = tag(INFO, tag(0x2ad7b1, integer(1e9 / TICKS)), tag(0x4489, duration), ...apps)
  const tracks = tag(TRACKS, tag(0xae, ...fields, tag(0x23e383, integer(Math.round(1e9 / fps)))))

  // Calculate each timestamp from its frame number to avoid cumulative drift.
  const tick = i => Math.round(i * TICKS / fps)
  const clusters = [], keys = []
  let position = 0
  for (let i = 0; i < blocks.length;) {
    const start = tick(i)
    if (blocks[i].key) keys.push({ time: start, position })
    const content = [tag(0xe7, integer(start))]
    do {
      const t = tick(i)
      content.push(blocks[i].write(t - start, tick(i + 1) - t, tick(i - 1) - t))
      i++
    } while (i < blocks.length && !blocks[i].key && tick(i) - start <= 32767)
    const cluster = tag(CLUSTER, ...content)
    clusters.push(cluster)
    position += cluster.length
  }
  // Fixed-width positions keep the Cues table size stable before the clusters.
  const cues = base => tag(CUES, ...keys.map(key => tag(0xbb,
    tag(0xb3, integer(key.time)), tag(0xb7, tag(0xf7, integer(track)),
      tag(0xf1, integer(base + key.position, 8))))))
  const index = cues(info.length + tracks.length + cues(0).length)
  return new Blob([header, tag(SEGMENT, info, tracks, index, ...clusters)], { type: 'video/webm' })
}

export async function countFrames(blob) {
  try {
    return (await parseStream(blob)).blocks.length
  } catch {
    return null
  }
}

export async function timebase(blob, fps = 60) {
  try {
    return writeStream(await parseStream(blob), fps)
  } catch {
    return blob
  }
}

// WebCodecs emits one raw VP8/VP9 packet for each explicitly supplied video frame.
export function muxFrames(packets, width, height, fps = 60, codecId = 'V_VP8') {
  check([width, height].every(n => Number.isInteger(n) && n > 0 && n < 16384))
  const text = value => new TextEncoder().encode(value)
  const header = tag(0x1a45dfa3,
    tag(0x4286, integer(1)), tag(0x42f7, integer(1)), tag(0x42f2, integer(4)),
    tag(0x42f3, integer(8)), tag(0x4282, text('webm')), tag(0x4287, integer(4)), tag(0x4285, integer(2)))
  const apps = [tag(0x4d80, text('WebM')), tag(0x5741, text('WebCodecs'))]
  const fields = [
    tag(0xd7, integer(1)), tag(0x73c5, integer(1)), tag(0x83, integer(1)),
    tag(0x86, text(codecId)), tag(0xe0, tag(0xb0, integer(width)), tag(0xba, integer(height))),
  ]
  const blocks = packets.map(({ key, bytes }) => {
    check(bytes instanceof Uint8Array && bytes.length > 0)
    return {
      key,
      write: offset => tag(0xa3, new Uint8Array([0x81, (offset >> 8) & 255, offset & 255, key ? 128 : 0]), bytes),
    }
  })
  return writeStream({ header, track: 1, blocks, apps, fields }, fps)
}
