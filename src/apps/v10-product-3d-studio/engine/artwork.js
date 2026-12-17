import * as THREE from 'three'

export const patterns = [
  { id: 'wave', name: 'Gold Wave', short: 'Gold Wave', defaultFoil: true },
  { id: 'grid', name: 'Hex Grid', short: 'Hex Grid', defaultFoil: true },
  { id: 'satin', name: 'Satin Gradient', short: 'Satin', defaultFoil: false },
  { id: 'guilloche', name: 'Guilloche Sun', short: 'Guilloche Sun', defaultFoil: true },
  { id: 'carbon', name: 'Carbon Weave', short: 'Carbon Weave', defaultFoil: false },
  { id: 'obsidian_marble', name: 'Obsidian Marble', short: 'Obsidian Marble', defaultFoil: false },
  { id: 'art_deco', name: 'Art Deco Flute', short: 'Art Deco Flute', defaultFoil: true },
  { id: 'diamond_quilt', name: 'Diamond Quilt', short: 'Diamond Quilt', defaultFoil: true },
  { id: 'damascus', name: 'Damascus Gold', short: 'Damascus Gold', defaultFoil: true },
  { id: 'brushed_titan', name: 'Brushed Titan', short: 'Brushed Titan', defaultFoil: false },
  { id: 'rose_silk', name: 'Rose Silk', short: 'Rose Silk', defaultFoil: false },
  { id: 'micro_knurl', name: 'Micro Knurl', short: 'Micro Knurl', defaultFoil: true },
  { id: 'terrazzo', name: 'Terrazzo Luxe', short: 'Terrazzo Luxe', defaultFoil: false },
  { id: 'champagne_ray', name: 'Champagne Ray', short: 'Champagne Ray', defaultFoil: false },
  { id: 'pinstripe', name: 'Pinstripe', short: 'Pinstripe', defaultFoil: true },
  { id: 'emerald_lattice', name: 'Emerald Lattice', short: 'Emerald Lattice', defaultFoil: false },
  { id: 'halo_rings', name: 'Halo Rings', short: 'Halo Rings', defaultFoil: true },
  { id: 'monogram_grid', name: 'Monogram Grid', short: 'Monogram Grid', defaultFoil: true },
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

function seededRandom(seed = 1337) {
  let state = seed >>> 0
  return () => ((state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296)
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
  const TAU = Math.PI * 2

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
  } else if (id === 'guilloche') {
    // Watchmaking rose-engine concentric sunburst guilloche
    const cx = 0.5, cy = 0.5
    ctx.lineWidth = weight * 0.0014
    for (let r = 0.04; r <= 0.68; r += 0.022) {
      const lobes = 24
      const amp = 0.0065 + r * 0.014
      const phase = r * 28
      ctx.beginPath()
      for (let i = 0; i <= 360; i++) {
        const a = (i / 360) * TAU
        const rad = r + Math.sin(a * lobes + phase) * amp
        const x = cx + Math.cos(a) * rad
        const y = cy + Math.sin(a) * rad
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.stroke()
    }
    ctx.lineWidth = weight * 0.001
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * TAU
      ctx.beginPath()
      ctx.moveTo(cx + Math.cos(a) * 0.06, cy + Math.sin(a) * 0.06)
      ctx.lineTo(cx + Math.cos(a) * 0.72, cy + Math.sin(a) * 0.72)
      ctx.stroke()
    }
  } else if (id === 'carbon') {
    // 2x2 luxury twill woven carbon fiber
    ctx.fillStyle = '#0d0f13'
    ctx.fillRect(0, 0, 1, 1)
    const cells = 24
    const s = 1 / cells
    for (let row = 0; row < cells; row++) {
      for (let col = 0; col < cells; col++) {
        const phase = (col + row) % 4
        const x = col * s
        const y = row * s
        const horiz = phase < 2
        const g = horiz
          ? ctx.createLinearGradient(x, y, x + s, y)
          : ctx.createLinearGradient(x, y, x, y + s)
        if (horiz) {
          g.addColorStop(0, '#14171d')
          g.addColorStop(0.35, '#2e333e')
          g.addColorStop(0.55, '#464d5c')
          g.addColorStop(1, '#111318')
        } else {
          g.addColorStop(0, '#0c0e12')
          g.addColorStop(0.4, '#252932')
          g.addColorStop(0.65, '#3a404d')
          g.addColorStop(1, '#0c0e12')
        }
        ctx.fillStyle = g
        ctx.fillRect(x + s * 0.04, y + s * 0.04, s * 0.92, s * 0.92)
      }
    }
  } else if (id === 'obsidian_marble') {
    // Nero Marquina obsidian stone veined with organic 24K gold fractures
    const bg = ctx.createLinearGradient(0, 0, 1, 1)
    bg.addColorStop(0, '#0a0b0e')
    bg.addColorStop(0.5, '#15171d')
    bg.addColorStop(1, '#0a0b0e')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 1, 1)
    const rand = seededRandom(4219)
    // Subtle mineral smoke clouds
    for (let i = 0; i < 26; i++) {
      const x = rand(), y = rand(), r = 0.14 + rand() * 0.24
      const rg = ctx.createRadialGradient(x, y, 0, x, y, r)
      rg.addColorStop(0, 'rgba(255,255,255,0.045)')
      rg.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = rg
      ctx.beginPath()
      ctx.arc(x, y, r, 0, TAU)
      ctx.fill()
    }
    // Periodic multi-pass kintsugi gold & pearl veins
    const drawVein = (yBase, slope, amp, freq, color, width, alpha) => {
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.strokeStyle = color
      ctx.lineWidth = weight * width
      ctx.lineCap = 'round'
      for (const dy of [-1, 0, 1]) {
        ctx.beginPath()
        for (let i = 0; i <= 200; i++) {
          const x = i / 200
          const wobble = Math.sin(x * TAU * freq + yBase * 9) * amp
            + Math.sin(x * TAU * (freq * 2) - yBase * 5) * amp * 0.42
            + Math.cos(x * TAU * (freq * 4) + yBase * 13) * amp * 0.16
          const y = yBase + x * slope + wobble + dy
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
      ctx.restore()
    }
    drawVein(0.24, 0.5, 0.065, 1, '#9c7338', 0.011, 0.35)
    drawVein(0.24, 0.5, 0.065, 1, '#f7cf86', 0.0038, 0.92)
    drawVein(0.68, -0.5, 0.055, 2, '#d8aa62', 0.006, 0.45)
    drawVein(0.68, -0.5, 0.055, 2, '#fff0c7', 0.0022, 0.9)
    drawVein(0.46, 0.25, 0.045, 3, '#c8d0dc', 0.0024, 0.28)
    drawVein(0.84, 0.5, 0.038, 2, '#e8bc6e', 0.0028, 0.65)
  } else if (id === 'art_deco') {
    // 1920s Chrysler-style repeating stepped fan arches & vertical fluting
    const cols = 6, rows = 6
    const cw = 1 / cols, ch = 1 / rows
    for (let r = -1; r <= rows + 1; r++) {
      for (let c = -1; c <= cols + 1; c++) {
        const cx = (c + (r % 2 === 0 ? 0 : 0.5)) * cw
        const cy = r * ch + ch
        for (let k = 1; k <= 4; k++) {
          ctx.lineWidth = weight * (k === 4 ? 0.0028 : 0.0015)
          ctx.beginPath()
          ctx.arc(cx, cy, (k / 4) * cw * 0.52, Math.PI, TAU)
          ctx.stroke()
        }
        ctx.lineWidth = weight * 0.0012
        for (let ray = -2; ray <= 2; ray++) {
          const a = -Math.PI / 2 + ray * 0.28
          ctx.beginPath()
          ctx.moveTo(cx, cy)
          ctx.lineTo(cx + Math.cos(a) * cw * 0.52, cy + Math.sin(a) * cw * 0.52)
          ctx.stroke()
        }
      }
    }
  } else if (id === 'diamond_quilt') {
    // Haute couture Matelasse double-stitched quilting with center studs
    const n = 8
    const step = 1 / n
    for (let i = -n; i <= n * 2; i++) {
      const p = i * step
      for (const off of [-0.006, 0.006]) {
        ctx.lineWidth = weight * (off < 0 ? 0.0024 : 0.0013)
        ctx.setLineDash(off < 0 ? [] : [0.009, 0.007])
        ctx.beginPath()
        ctx.moveTo(p + off, 0)
        ctx.lineTo(p + 1 + off, 1)
        ctx.moveTo(p + off, 0)
        ctx.lineTo(p - 1 + off, 1)
        ctx.stroke()
      }
    }
    ctx.setLineDash([])
    ctx.fillStyle = '#f8cd83'
    for (let row = 0; row <= n; row++) {
      for (let col = 0; col <= n; col++) {
        const x = col * step
        const y = row * step
        ctx.beginPath()
        ctx.arc(x, y, 0.0095, 0, TAU)
        ctx.fill()
      }
    }
  } else if (id === 'damascus') {
    // Flowing periodic Damascus liquid-gold topographic wave contours
    const lines = 34
    for (let l = 0; l < lines; l++) {
      const base = l / lines
      ctx.lineWidth = weight * (l % 4 === 0 ? 0.003 : 0.0015)
      ctx.beginPath()
      for (let i = 0; i <= 256; i++) {
        const x = i / 256
        const wave = Math.sin(x * TAU * 2 + base * TAU * 2) * 0.045
          + Math.cos(x * TAU * 3 - base * TAU) * 0.025
          + Math.sin(x * TAU * 5 + base * TAU * 3) * 0.011
        const y = base + wave
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
  } else if (id === 'brushed_titan') {
    // Anisotropic raw brushed titanium horizontal grain with specular sheen
    const g = ctx.createLinearGradient(0, 0, 1, 0)
    g.addColorStop(0, '#5a606b')
    g.addColorStop(0.24, '#9aa2af')
    g.addColorStop(0.45, '#cfd5de')
    g.addColorStop(0.62, '#7b828e')
    g.addColorStop(0.84, '#b8c0cc')
    g.addColorStop(1, '#5a606b')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 1, 1)
    const rand = seededRandom(8812)
    for (let i = 0; i < 420; i++) {
      const y = rand()
      const bright = rand() > 0.5
      ctx.strokeStyle = bright ? 'rgba(255,255,255,0.16)' : 'rgba(12,15,20,0.18)'
      ctx.lineWidth = weight * (0.0008 + rand() * 0.0016)
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(1, y)
      ctx.stroke()
    }
  } else if (id === 'rose_silk') {
    // Lustrous champagne-rose pleated silk wave drape
    const g = ctx.createLinearGradient(0, 0, 1, 1)
    for (const [pos, col] of [
      [0, '#361c1d'], [0.16, '#87514e'], [0.34, '#dfa698'], [0.48, '#ffdfd3'],
      [0.64, '#be7e75'], [0.84, '#5a2e2e'], [1, '#361c1d'],
    ]) {
      g.addColorStop(pos * 0.5, col)
      g.addColorStop(pos * 0.5 + 0.5, col)
    }
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 1, 1)
    ctx.strokeStyle = 'rgba(255,235,224,0.22)'
    for (let i = 0; i < 40; i++) {
      const y0 = i / 40
      ctx.lineWidth = weight * 0.0018
      ctx.beginPath()
      for (let k = 0; k <= 160; k++) {
        const x = k / 160
        const y = y0 + Math.sin(x * TAU * 2 + y0 * TAU) * 0.022
        if (k === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
  } else if (id === 'micro_knurl') {
    // Precision Clous de Paris / CNC diamond pyramid knurling grid
    const n = 22
    const s = 1 / n
    ctx.lineWidth = weight * 0.0015
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const x = c * s, y = r * s
        const cx = x + s * 0.5, cy = y + s * 0.5
        ctx.fillStyle = 'rgba(248,205,131,0.18)'
        ctx.beginPath()
        ctx.moveTo(cx, y)
        ctx.lineTo(x + s, cy)
        ctx.lineTo(cx, cy)
        ctx.closePath()
        ctx.fill()
        ctx.beginPath()
        ctx.moveTo(cx, y)
        ctx.lineTo(x + s, cy)
        ctx.lineTo(cx, y + s)
        ctx.lineTo(x, cy)
        ctx.closePath()
        ctx.stroke()
      }
    }
  } else if (id === 'terrazzo') {
    // Dark architectural slate terrazzo with gold, alabaster & bronze mineral shards
    ctx.fillStyle = '#15171c'
    ctx.fillRect(0, 0, 1, 1)
    const rand = seededRandom(5507)
    const palette = ['#f4c675', '#d9a452', '#ebe4d8', '#7d5a34', '#383d48', '#c6b8a2', '#f9dfaa']
    for (let i = 0; i < 190; i++) {
      const cx = rand(), cy = rand()
      const rad = 0.012 + rand() * 0.036
      const sides = 3 + Math.floor(rand() * 4)
      const rot = rand() * TAU
      const color = palette[Math.floor(rand() * palette.length)]
      const pts = []
      for (let v = 0; v < sides; v++) {
        const a = rot + (v / sides) * TAU + (rand() - 0.5) * 0.45
        const r = rad * (0.62 + rand() * 0.55)
        pts.push([Math.cos(a) * r, Math.sin(a) * r])
      }
      ctx.fillStyle = color
      for (const ox of [-1, 0, 1]) {
        for (const oy of [-1, 0, 1]) {
          if (cx + ox < -0.1 || cx + ox > 1.1 || cy + oy < -0.1 || cy + oy > 1.1) continue
          ctx.beginPath()
          pts.forEach(([px, py], idx) => {
            if (idx === 0) ctx.moveTo(cx + ox + px, cy + oy + py)
            else ctx.lineTo(cx + ox + px, cy + oy + py)
          })
          ctx.closePath()
          ctx.fill()
        }
      }
    }
  } else if (id === 'champagne_ray') {
    // Warm champagne-gold radial sunburst beams & horological bezel ticks
    const rg = ctx.createRadialGradient(0.5, 0.5, 0.02, 0.5, 0.5, 0.72)
    rg.addColorStop(0, '#fff2cf')
    rg.addColorStop(0.32, '#dfae62')
    rg.addColorStop(0.7, '#755226')
    rg.addColorStop(1, '#231910')
    ctx.fillStyle = rg
    ctx.fillRect(0, 0, 1, 1)
    const beams = 36
    for (let i = 0; i < beams; i++) {
      const a0 = (i / beams) * TAU
      const a1 = ((i + 0.48) / beams) * TAU
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,246,216,0.16)' : 'rgba(20,13,6,0.14)'
      ctx.beginPath()
      ctx.moveTo(0.5, 0.5)
      ctx.arc(0.5, 0.5, 0.75, a0, a1)
      ctx.closePath()
      ctx.fill()
    }
    ctx.strokeStyle = 'rgba(255,233,182,0.55)'
    ctx.lineWidth = weight * 0.0022
    ctx.beginPath()
    ctx.arc(0.5, 0.5, 0.42, 0, TAU)
    ctx.stroke()
  } else if (id === 'pinstripe') {
    // Savile Row alternating bold & twin fine metallic pinstripes
    const cols = 16
    const step = 1 / cols
    for (let i = 0; i < cols; i++) {
      const x = i * step
      ctx.lineWidth = weight * (i % 2 === 0 ? 0.0034 : 0.0014)
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, 1)
      ctx.stroke()
      if (i % 2 === 0) {
        ctx.lineWidth = weight * 0.0011
        ctx.beginPath()
        ctx.moveTo(x + step * 0.16, 0)
        ctx.lineTo(x + step * 0.16, 1)
        ctx.stroke()
      } else {
        ctx.fillStyle = '#f8cd83'
        for (let d = 0; d < 24; d++) {
          ctx.beginPath()
          ctx.arc(x + step * 0.5, (d + 0.5) / 24, 0.0032, 0, TAU)
          ctx.fill()
        }
      }
    }
  } else if (id === 'emerald_lattice') {
    // Imperial emerald lacquer backdrop with geometric gold trellis fretwork
    const bg = ctx.createLinearGradient(0, 0, 1, 1)
    bg.addColorStop(0, '#04231b')
    bg.addColorStop(0.5, '#0c4738')
    bg.addColorStop(1, '#04231b')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 1, 1)
    const n = 6, s = 1 / n
    ctx.strokeStyle = '#efc474'
    ctx.lineWidth = weight * 0.0028
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const x = c * s, y = r * s
        const m = s * 0.24
        ctx.beginPath()
        ctx.moveTo(x + m, y)
        ctx.lineTo(x + s - m, y)
        ctx.lineTo(x + s, y + m)
        ctx.lineTo(x + s, y + s - m)
        ctx.lineTo(x + s - m, y + s)
        ctx.lineTo(x + m, y + s)
        ctx.lineTo(x, y + s - m)
        ctx.lineTo(x, y + m)
        ctx.closePath()
        ctx.stroke()
        ctx.lineWidth = weight * 0.0014
        ctx.beginPath()
        ctx.arc(x + s * 0.5, y + s * 0.5, s * 0.18, 0, TAU)
        ctx.stroke()
        ctx.lineWidth = weight * 0.0028
      }
    }
  } else if (id === 'halo_rings') {
    // Overlapping minimalist architectural orbital rings & precision nodes
    const n = 4, s = 1 / n
    for (let r = -1; r <= n + 1; r++) {
      for (let c = -1; c <= n + 1; c++) {
        const cx = c * s + s * 0.5
        const cy = r * s + s * 0.5
        ctx.lineWidth = weight * 0.0026
        ctx.beginPath()
        ctx.arc(cx, cy, s * 0.56, 0, TAU)
        ctx.stroke()
        ctx.lineWidth = weight * 0.0013
        ctx.beginPath()
        ctx.arc(cx, cy, s * 0.34, 0, TAU)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(cx - 0.018, cy)
        ctx.lineTo(cx + 0.018, cy)
        ctx.moveTo(cx, cy - 0.018)
        ctx.lineTo(cx, cy + 0.018)
        ctx.stroke()
      }
    }
  } else if (id === 'monogram_grid') {
    // Maison-grade repeating diamond-lozenge & 4-point star monogram lattice
    const n = 8, s = 1 / n
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const cx = (c + 0.5) * s
        const cy = (r + 0.5) * s
        const alt = (r + c) % 2 === 0
        ctx.lineWidth = weight * 0.002
        if (alt) {
          // 4-point maison star crest
          const R = s * 0.36, m = s * 0.10
          ctx.beginPath()
          ctx.moveTo(cx, cy - R)
          ctx.quadraticCurveTo(cx + m, cy - m, cx + R, cy)
          ctx.quadraticCurveTo(cx + m, cy + m, cx, cy + R)
          ctx.quadraticCurveTo(cx - m, cy + m, cx - R, cy)
          ctx.quadraticCurveTo(cx - m, cy - m, cx, cy - R)
          ctx.closePath()
          ctx.stroke()
        } else {
          // Interlocking diamond lozenge + inner dot
          const d = s * 0.34
          ctx.beginPath()
          ctx.moveTo(cx, cy - d)
          ctx.lineTo(cx + d, cy)
          ctx.lineTo(cx, cy + d)
          ctx.lineTo(cx - d, cy)
          ctx.closePath()
          ctx.stroke()
          ctx.beginPath()
          ctx.arc(cx, cy, s * 0.11, 0, TAU)
          ctx.stroke()
        }
      }
    }
  } else throw new Error('Unknown artwork preset.')
  return tile
}

const previews = new Map()
export function patternPreview(id) {
  if (!previews.has(id)) {
    const preview = canvas(240, 150)
    const ctx = preview.getContext('2d')
    const bg = ctx.createLinearGradient(0, 0, 180, 150)
    bg.addColorStop(0, '#101114')
    bg.addColorStop(0.55, '#2a2826')
    bg.addColorStop(1, '#141416')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 240, 150)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(drawPattern(id, 512, 1.7), 0, -35, 240, 220)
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
