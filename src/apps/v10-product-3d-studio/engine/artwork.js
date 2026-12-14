import * as THREE from 'three'

export const patterns = [
  { id: 'wave', name: 'Obsidian Wave' },
  { id: 'grid', name: 'Architectural Grid' },
  { id: 'satin', name: 'Satin Gradient' },
]

export const artworkDefaults = {
  source: 'wave', scaleX: 1, scaleY: 1, offsetX: 0, offsetY: 0,
  rotation: 0, opacity: 1, blend: 0, foil: true, emboss: 0.35,
}

export function canvas(width, height = width) {
  const node = document.createElement('canvas')
  node.width = width
  node.height = height
  return node
}

// Cyclic splines match in value and slope at the seam of the can and serum sleeve.
function curve(points, x) {
  const p = x * points.length
  const i = Math.floor(p)
  const t = p - i
  const sample = n => points[(i + n + points.length) % points.length]
  const a = sample(-1), b = sample(0), c = sample(1), d = sample(2)
  return b + t * 0.5 * (c - a + t * (2 * a - 5 * b + 4 * c - d
    + t * (3 * (b - c) + d - a)))
}

function ribbon(ctx, a, b, count, weight) {
  for (let index = 0; index < count; index++) {
    const t = index / (count - 1)
    const path = a.map((start, i) => THREE.MathUtils.lerp(start, b[i], t))
    ctx.lineWidth = weight * (index === 0 || index === count - 1 ? 1.5 : 1)
    ctx.beginPath()
    for (let i = 0; i <= 384; i++) {
      const x = i / 384
      ctx.lineTo(x, curve(path, x))
    }
    ctx.stroke()
  }
}

function drawPattern(id, size, weight = 1) {
  const tile = canvas(size)
  const ctx = tile.getContext('2d')
  ctx.scale(size, size)
  ctx.strokeStyle = '#f8cd83'
  if (id === 'wave') {
    ribbon(ctx,
      [0.55, 0.69, 0.72, 0.60, 0.43, 0.32, 0.26, 0.34],
      [0.53, 0.51, 0.56, 0.69, 0.75, 0.64, 0.45, 0.43], 22, weight * 0.0026)
    ribbon(ctx,
      [0.63, 0.78, 0.81, 0.70, 0.51, 0.37, 0.39, 0.49],
      [0.46, 0.48, 0.53, 0.54, 0.53, 0.51, 0.46, 0.42], 10, weight * 0.0018)
  } else if (id === 'grid') {
    for (let i = -16; i <= 32; i++) {
      const step = i / 16
      ctx.lineWidth = weight * (i % 4 === 0 ? 0.003 : 0.0011)
      ctx.beginPath()
      ctx.moveTo(step, 0)
      ctx.lineTo(step + 1, 1)
      ctx.moveTo(step, 0)
      ctx.lineTo(step - 1, 1)
      if (i % 2 === 0) {
        ctx.moveTo(step, 0)
        ctx.lineTo(step, 1)
      }
      ctx.stroke()
    }
  } else if (id === 'satin') {
    // A repeating satin weave avoids a visible edge where the label meets itself.
    const gradient = ctx.createLinearGradient(0, 0, 1, 1)
    for (const [position, color] of [
      [0, '#31251e'], [0.17, '#946342'], [0.42, '#efc082'], [0.5, '#fff1ce'],
      [0.63, '#bf8a58'], [0.87, '#61412c'], [1, '#31251e'],
    ]) {
      gradient.addColorStop(position * 0.5, color)
      gradient.addColorStop(position * 0.5 + 0.5, color)
    }
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 1, 1)
  } else throw new Error('Unknown artwork preset.')
  return tile
}

const previews = new Map()
export function patternPreview(id) {
  if (!previews.has(id)) {
    const preview = canvas(288, 180)
    const ctx = preview.getContext('2d')
    const bg = ctx.createLinearGradient(0, 0, 210, 180)
    bg.addColorStop(0, '#101114')
    bg.addColorStop(0.55, '#2e2b29')
    bg.addColorStop(1, '#141416')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 288, 180)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(drawPattern(id, 768, 1.75), 0, -42, 288, 264)
    previews.set(id, preview.toDataURL())
  }
  return previews.get(id)
}

async function decodeArtwork(source) {
  if (patterns.some(p => p.id === source)) return drawPattern(source, 1536)
  if (!/^data:image\/(png|jpe?g|webp|svg\+xml)[;,]/i.test(source))
    throw new Error('Use a local PNG, JPEG, WebP or SVG graphic.')
  const image = new Image()
  image.src = source
  try {
    await image.decode()
  } catch {
    throw new Error('This graphic could not be decoded. Check the file and try another image.')
  }
  const width = image.naturalWidth || 1024
  const height = image.naturalHeight || 1024
  const ratio = Math.min(source.startsWith('data:image/svg') ? Infinity : 1, 2048 / Math.max(width, height))
  const tile = canvas(Math.max(1, Math.round(width * ratio)), Math.max(1, Math.round(height * ratio)))
  tile.getContext('2d', { willReadFrequently: true }).drawImage(image, 0, 0, tile.width, tile.height)
  return tile
}

// Alpha identifies cutouts. For flattened artwork, estimate the paper's luminance
// from the perimeter so both light-on-dark and dark-on-light prints have relief.
function generateMasks(image) {
  const { width: w, height: h } = image
  const pixels = image.getContext('2d').getImageData(0, 0, w, h).data
  const relief = new Uint8Array(w * h)
  let transparent = 0, perimeter = 0, count = 0
  for (let i = 0; i < relief.length; i++) {
    const j = i * 4
    const luma = 0.2126 * pixels[j] + 0.7152 * pixels[j + 1] + 0.0722 * pixels[j + 2]
    if (pixels[j + 3] < 220) transparent++
    if (i < w || i >= w * (h - 1) || i % w === 0 || i % w === w - 1) {
      perimeter += luma
      count++
    }
    relief[i] = luma
  }
  const cutout = transparent > relief.length * 0.005
  const paper = perimeter / count
  const mask = new ImageData(w, h)
  for (let i = 0; i < relief.length; i++) {
    const j = i * 4
    const signal = cutout ? 0.87 + 0.13 * relief[i] / 255
      : Math.min(1, Math.abs(relief[i] - paper) / Math.max(110, paper, 255 - paper) * 1.35)
    relief[i] = Math.round(signal * pixels[j + 3])
    mask.data[j] = mask.data[j + 1] = mask.data[j + 2] = 255
    mask.data[j + 3] = relief[i]
  }
  const normals = new ImageData(w, h)
  // Derive a tangent-space normal from periodic height differences. The same
  // relief works in the viewport, the GLB and the self-contained storefront.
  for (let y = 0; y < h; y++) {
    const top = ((y + h - 1) % h) * w
    const bottom = ((y + 1) % h) * w
    const row = y * w
    for (let x = 0; x < w; x++) {
      const dx = relief[row + (x + w - 1) % w] - relief[row + (x + 1) % w]
      const dy = relief[bottom + x] - relief[top + x]
      const length = 127.5 / Math.sqrt(dx * dx + dy * dy + 144 * 144)
      const j = (row + x) * 4
      normals.data[j] = 127.5 + dx * length
      normals.data[j + 1] = 127.5 + dy * length
      normals.data[j + 2] = 127.5 + 144 * length
      normals.data[j + 3] = 255
    }
  }
  const stencil = canvas(w, h)
  stencil.getContext('2d').putImageData(mask, 0, 0)
  const normal = canvas(w, h)
  normal.getContext('2d').putImageData(normals, 0, 0)
  return { image, stencil, normal }
}

// Share decoding across synchronous edits and all faces of an assembly. Drop
// uploaded data as soon as its last associated surface is released.
const pending = new Map()
export function acquireTile(source) {
  if (!pending.has(source)) pending.set(source, {
    refs: 0, promise: decodeArtwork(source).then(generateMasks),
  })
  const entry = pending.get(source)
  entry.refs++
  return {
    source,
    promise: entry.promise,
    release() {
      if (--entry.refs === 0) pending.delete(source)
    },
  }
}

function tint(stencil, color) {
  const tile = canvas(stencil.width, stencil.height)
  const ctx = tile.getContext('2d')
  ctx.drawImage(stencil, 0, 0)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = color
  ctx.fillRect(0, 0, tile.width, tile.height)
  ctx.globalCompositeOperation = 'source-over'
  return tile
}

function transform(texture, art) {
  const angle = THREE.MathUtils.degToRad(art.rotation)
  const sx = 1 / Math.max(art.scaleX, 0.001), sy = 1 / Math.max(art.scaleY, 0.001)
  const x = 0.5 + art.offsetX, y = 0.5 + art.offsetY
  const c = Math.cos(angle), s = Math.sin(angle)
  // Fold the center into offset. glTF texture transforms do not have a pivot.
  texture.rotation = angle
  texture.repeat.set(sx, sy)
  texture.offset.set(0.5 - sx * (x * c + y * s), 0.5 - sy * (y * c - x * s))
  texture.updateMatrix()
}

// Custom meshes need the print transformed separately from their existing
// texture. Bake only that case, keeping built-in UV edits entirely on the GPU.
function paint(ctx, image, art, opacity, bake) {
  const { width, height } = ctx.canvas
  ctx.save()
  ctx.globalAlpha = opacity
  if (bake) {
    const pattern = ctx.createPattern(image, 'repeat')
    const matrix = new DOMMatrix()
      .scale(width, height)
      .translate(0.5 + art.offsetX, 0.5 - art.offsetY)
      .rotate(-art.rotation)
      .scale(art.scaleX / image.width, art.scaleY / image.height)
      .translate(-image.width / 2, -image.height / 2)
    pattern.setTransform(matrix)
    ctx.fillStyle = pattern
    ctx.fillRect(0, 0, width, height)
  } else ctx.drawImage(image, 0, 0, width, height)
  ctx.restore()
}

function makeMap(image, flipY, color = false) {
  const texture = new THREE.CanvasTexture(image)
  texture.flipY = flipY
  if (color) texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = 8
  return texture
}

function packed(roughness, metalness) {
  return 'rgb(255,' + Math.round(roughness * 255) + ',' + Math.round(metalness * 255) + ')'
}

export function createLayer(tile, settings, art, decal, base, grainMap) {
  const { image, stencil, normal } = tile
  const bake = !decal
  const width = bake ? Math.max(1024, image.width) : image.width
  const height = bake ? Math.max(1024, image.height) : image.height
  const diffuse = canvas(width, height)
  const ctx = diffuse.getContext('2d', { willReadFrequently: decal })
  if (bake || art.blend || settings.id !== 'decal') {
    ctx.globalAlpha = bake || settings.id !== 'decal' ? 1 : art.blend
    ctx.fillStyle = settings.color
    ctx.fillRect(0, 0, width, height)
    if (base?.map?.image && settings.id === 'imported') {
      ctx.globalAlpha = 1 - art.blend
      ctx.globalCompositeOperation = 'multiply'
      ctx.drawImage(base.map.image, 0, 0, width, height)
      ctx.globalCompositeOperation = 'source-over'
    }
    ctx.globalAlpha = 1
  }
  const ink = art.foil ? canvas(image.width, image.height) : image
  if (art.foil) {
    const print = ink.getContext('2d')
    print.drawImage(image, 0, 0)
    print.globalCompositeOperation = 'source-atop'
    print.drawImage(tint(stencil, art.foilColor || '#ffd27b'), 0, 0)
  }
  const alpha = bake ? art.opacity : 1
  paint(ctx, ink, art, alpha, bake)
  const map = makeMap(diffuse, !base || base.map?.flipY === true, true)
  let metal = null
  if (art.foil) {
    const orm = canvas(width, height)
    const channels = orm.getContext('2d')
    channels.fillStyle = packed(settings.roughness, settings.metalness)
    channels.fillRect(0, 0, width, height)
    const foil = packed(0.11 + 0.27 * settings.roughness, 0.91 + 0.09 * settings.metalness)
    paint(channels, tint(stencil, foil), art, alpha, bake)
    if (grainMap) {
      channels.globalCompositeOperation = 'multiply'
      channels.drawImage(grainMap.image, 0, 0, width, height)
    }
    metal = makeMap(orm, map.flipY)
  }
  let relief = normal
  if (bake) {
    relief = canvas(width, height)
    const normals = relief.getContext('2d')
    normals.fillStyle = '#8080ff'
    normals.fillRect(0, 0, width, height)
    paint(normals, normal, art, alpha, true)
  }
  const normalMap = makeMap(relief, map.flipY)
  const textures = [map, metal, normalMap].filter(Boolean)
  return {
    map, metal, normalMap,
    transform(next) {
      if (!bake) for (const texture of textures) transform(texture, next)
    },
    dispose() {
      for (const texture of textures) texture.dispose()
    },
  }
}
