import * as THREE from 'three'
import { acquireTile, canvas, createLayer } from './artwork.js'
export { artworkDefaults, patterns, patternPreview } from './artwork.js'

function finish(id, name, color, metalness, roughness, clearcoat, grain = 0, transmission = 0,
  thickness = 0.4, ior = 1.5, clearcoatRoughness = 0.12) {
  return { id, name, color, metalness, roughness, clearcoat, clearcoatRoughness,
    grain, transmission, thickness, ior }
}

export const presets = [
  finish('gold', '24K Brushed Gold', '#f4bd63', 1, 0.245, 0.2, 0.45),
  finish('rose', '18K Rose Gold', '#e8a38c', 0.98, 0.26, 0.2, 0.28),
  finish('titanium', 'Raw Brushed Titanium', '#b0b6c1', 0.96, 0.37, 0.12, 0.7),
  finish('obsidian', 'Obsidian Anodized Matte', '#16191e', 0.72, 0.41, 0.09, 0.42),
  finish('crystal', 'Optical Crystal Glass', '#f6fcff', 0, 0.055, 0.24, 0, 0.94, 1.4, 1.52, 0.05),
  finish('amber', 'Smoked Amber Glass', '#b76424', 0, 0.11, 0.3, 0, 0.82, 1.1, 1.52),
  finish('frost', 'Frosted Satin Glass', '#daf0f3', 0, 0.47, 0.07, 0.28, 0.85, 0.72, 1.46, 0.42),
  finish('carton', 'Soft-Touch Packaging Carton', '#b4a088', 0.03, 0.79, 0.04, 0.68),
  finish('porcelain', 'High-Gloss Porcelain', '#fff7ec', 0, 0.15, 0.94, 0, 0, 0.4, 1.5, 0.08),
]

const [gold, , titanium, obsidian, crystal, , , carton] = presets
const brass = { ...gold, id: 'brass', name: 'Brushed Brass', color: '#d5a75d', roughness: 0.31 }
const emerald = { ...obsidian, color: '#075040', roughness: 0.28, clearcoat: 0.43 }

export function getSurfaces(productId, variantIndex = 0) {
  const i = variantIndex
  const trim = [gold, titanium, brass][i]
  const base = [obsidian, titanium, emerald][i]
  const surfaces = {
    body: { ...base },
    hardware: { ...trim },
    label: finish('decal', 'Printed Decal', '#17181c', 0.02, 0.45, 0.03),
    trim: { ...trim },
    pedestal: finish('pedestal', 'Dark Marble', '#28282b', 0.24, 0.31, 0.35, 0.18),
  }
  if (productId === 'perfume') {
    surfaces.body = [
      finish('smoke', 'Smoked Crystal', '#817972', 0, 0.07, 0.18, 0, 0.954, 0.32, 1.52, 0.08),
      { ...crystal, thickness: 0.32 },
      { ...crystal, color: '#55c59e', thickness: 0.32 },
    ][i]
    surfaces.hardware = { ...base, clearcoat: 0.22, roughness: 0.3 }
    surfaces.liquid = finish('liquid', 'Liquid Core', ['#16151a', '#abc4d4', '#046846'][i],
      0.18, 0.24, 0.18)
  } else if (productId === 'serum') {
    surfaces.body = { ...base, metalness: 0.25, clearcoat: 0.64 }
    surfaces.bulb = finish('rubber', 'Soft Rubber', i === 1 ? '#d6d9de' : '#17181a', 0, 0.71, 0, 0.45)
  } else if (productId === 'box') {
    surfaces.body = { ...carton, color: base.color }
    surfaces.hardware = { ...carton, color: base.color, roughness: 0.52 }
  } else if (productId === 'can') {
    surfaces.hardware = { ...titanium }
  } else if (productId === 'card') {
    surfaces.body = { ...base, metalness: 0.91, grain: 0.58 }
  } else if (productId === 'champagne') {
    surfaces.body = [
      finish('emerald-glass', 'Grand Cru Dark Glass', '#112a1d', 0, 0.06, 0.35, 0, 0.86, 0.55, 1.52, 0.06),
      { ...crystal, color: '#e6f5ec', thickness: 0.45 },
      finish('amber-glass', 'Vintage Smoked Glass', '#3a2210', 0, 0.08, 0.32, 0, 0.84, 0.55, 1.52, 0.08),
    ][i]
    surfaces.liquid = finish('liquid', 'Champagne Cuvée', ['#e3bc62', '#f7dfa0', '#d8a64e'][i], 0.08, 0.14, 0.35)
    surfaces.hardware = { ...trim, roughness: 0.22 }
  } else if (productId === 'decanter') {
    surfaces.body = [
      { ...crystal, thickness: 0.9 },
      finish('smoke', 'Smoked Crystal', '#9a928a', 0, 0.055, 0.26, 0, 0.93, 0.85, 1.54, 0.05),
      { ...crystal, color: '#ebf6ff', thickness: 0.95 },
    ][i]
    surfaces.liquid = finish('liquid', 'Aged Single Malt', ['#9f4a12', '#c86c1e', '#7c3208'][i], 0.05, 0.12, 0.45)
    surfaces.hardware = [ { ...crystal, thickness: 0.7 }, { ...gold }, { ...titanium } ][i]
  } else if (productId === 'creamjar') {
    surfaces.body = [
      finish('porcelain', 'High-Gloss Porcelain', '#f6f1e8', 0, 0.14, 0.92, 0),
      finish('frost', 'Frosted Satin Glass', '#dcecef', 0, 0.42, 0.14, 0.2, 0.78, 0.65, 1.48, 0.35),
      { ...obsidian, clearcoat: 0.72, roughness: 0.18 },
    ][i]
    surfaces.hardware = { ...trim, roughness: 0.24 }
  } else if (productId === 'watchbox') {
    surfaces.body = { ...obsidian, color: ['#15171c', '#241812', '#0b2b22'][i], roughness: 0.46, clearcoat: 0.42, grain: 0.36 }
    surfaces.hardware = { ...surfaces.body, clearcoat: 0.58, roughness: 0.34 }
  } else if (productId === 'artbook') {
    surfaces.body = { ...carton, color: ['#1b1d23', '#eae4d8', '#0c392e'][i], roughness: 0.74, grain: 0.65 }
    surfaces.hardware = finish('pages', 'Gilded Paper Block', '#f4eee2', 0.12, 0.72, 0.04, 0.32)
  } else if (productId === 'shoppingbag') {
    surfaces.body = { ...carton, color: ['#18191e', '#f1ece2', '#0c3a2f'][i], roughness: 0.78, grain: 0.55 }
    surfaces.hardware = finish('cord', 'Satin Rope Cord', ['#d5b06b', '#222429', '#e2c180'][i], 0.15, 0.58, 0.12, 0.48)
  } else if (productId === 'pouch') {
    surfaces.body = { ...carton, color: ['#1a1c21', '#e8e2d6', '#103b31'][i], metalness: 0.18, roughness: 0.56, clearcoat: 0.14, grain: 0.44 }
    surfaces.hardware = { ...surfaces.body, roughness: 0.44 }
  } else if (productId === 'candle') {
    surfaces.body = [
      finish('ceramic', 'Architectural Matte Ceramic', '#1d1e22', 0.04, 0.64, 0.08, 0.52),
      finish('porcelain', 'Alabaster Vessel', '#f4efe6', 0, 0.24, 0.48, 0.18),
      finish('emerald-vessel', 'Deep Forest Glass', '#0b382d', 0, 0.18, 0.42, 0, 0.72, 0.55, 1.5),
    ][i]
    surfaces.liquid = finish('wax', 'Natural Soy Wax', '#f5efe3', 0, 0.52, 0.18, 0.14)
    surfaces.hardware = finish('wick', 'Charred Wick', '#24201c', 0, 0.9, 0)
  } else if (productId === 'smartphone') {
    surfaces.body = [
      { ...titanium, color: '#2b2d33', roughness: 0.28 },
      { ...titanium, color: '#d7dce3', roughness: 0.24 },
      { ...gold, color: '#d8be96', roughness: 0.26 },
    ][i]
    surfaces.hardware = { ...obsidian, clearcoat: 0.85, roughness: 0.12 }
    surfaces.label = finish('decal', 'OLED Screen Surface', '#0a0d14', 0.06, 0.08, 0.95)
  } else if (productId === 'laptop') {
    surfaces.body = [
      { ...titanium, color: '#262930', roughness: 0.29 },
      { ...titanium, color: '#cfd4dc', roughness: 0.25 },
      { ...gold, color: '#d9c3a2', roughness: 0.28 },
    ][i]
    surfaces.hardware = { ...obsidian, color: '#14161a', roughness: 0.48, metalness: 0.25 }
    surfaces.trim = { ...obsidian, color: '#0c0d10', clearcoat: 0.85, roughness: 0.1 }
    surfaces.label = finish('decal', 'Retina Display Surface', '#0a0d14', 0.05, 0.07, 0.95)
  } else if (productId === 'chronowatch') {
    surfaces.body = [
      { ...titanium, color: '#30343c', roughness: 0.22 },
      { ...titanium, color: '#d8dde5', roughness: 0.18 },
      { ...gold, color: '#e6b86a', roughness: 0.22 },
    ][i]
    surfaces.trim = [gold, titanium, brass][i]
    surfaces.hardware = { ...obsidian, color: ['#15171c', '#202229', '#1c1512'][i], roughness: 0.56, metalness: 0.18, grain: 0.45 }
    surfaces.label = finish('decal', 'Sapphire Dial Face', '#0d1018', 0.12, 0.1, 0.92)
  } else if (productId === 'droppervial') {
    surfaces.body = [
      finish('amber-vial', 'Apothecary Amber Glass', '#8c4714', 0, 0.08, 0.34, 0, 0.84, 0.55, 1.52, 0.06),
      { ...crystal, thickness: 0.42 },
      finish('emerald-vial', 'Laboratory Emerald Glass', '#0b4738', 0, 0.08, 0.34, 0, 0.82, 0.52, 1.52, 0.06),
    ][i]
    surfaces.liquid = finish('liquid', 'Essence Elixir', ['#e2a43b', '#9ed1e6', '#21a67a'][i], 0.06, 0.14, 0.38)
    surfaces.hardware = { ...trim, roughness: 0.22 }
    surfaces.bulb = finish('rubber', 'Precision Dropper Bulb', i === 1 ? '#d8dce2' : '#16171a', 0, 0.72, 0, 0.42)
  } else if (productId === 'lipstick') {
    surfaces.body = [
      { ...obsidian, color: '#14161b', clearcoat: 0.75, roughness: 0.18 },
      { ...gold, color: '#f0be6a', roughness: 0.22 },
      { ...emerald, clearcoat: 0.78, roughness: 0.18 },
    ][i]
    surfaces.trim = [gold, { ...presets[1] }, brass][i]
    surfaces.hardware = finish('velvet', 'Velvet Rouge Bullet', ['#8f1428', '#b5384c', '#6e1626'][i], 0.04, 0.38, 0.22, 0.16)
  } else if (productId === 'lotionpump') {
    surfaces.body = [
      finish('porcelain', 'Matte Porcelain Vessel', '#f4efe6', 0, 0.28, 0.42, 0.12),
      finish('frost', 'Frosted Cosmetic Glass', '#dcecef', 0, 0.44, 0.12, 0.22, 0.78, 0.55, 1.48, 0.34),
      { ...obsidian, color: '#16191f', clearcoat: 0.62, roughness: 0.24 },
    ][i]
    surfaces.hardware = { ...obsidian, color: ['#15171c', '#e6e8ec', '#191b20'][i], roughness: 0.36, clearcoat: 0.28 }
    surfaces.trim = [gold, titanium, brass][i]
  } else if (productId === 'spiritsbottle') {
    surfaces.body = [
      { ...crystal, thickness: 0.85 },
      finish('smoke', 'Smoked Reserve Glass', '#786e65', 0, 0.06, 0.28, 0, 0.91, 0.82, 1.53, 0.06),
      finish('emerald-glass', 'Botanical Reserve Glass', '#133223', 0, 0.07, 0.32, 0, 0.84, 0.78, 1.52, 0.06),
    ][i]
    surfaces.liquid = finish('liquid', 'Reserve Oak Spirit', ['#a64f14', '#c97622', '#82380c'][i], 0.06, 0.12, 0.42)
    surfaces.hardware = { ...obsidian, color: ['#2a1b12', '#17181c', '#3c2516'][i], roughness: 0.48, clearcoat: 0.32, grain: 0.4 }
    surfaces.trim = [gold, titanium, brass][i]
  } else if (productId === 'reeddiffuser') {
    surfaces.body = [
      finish('smoke', 'Smoked Apothecary Glass', '#6c655e', 0, 0.07, 0.28, 0, 0.9, 0.62, 1.52, 0.06),
      { ...crystal, thickness: 0.65 },
      finish('amber', 'Warm Amber Fragrance Glass', '#9c541a', 0, 0.09, 0.3, 0, 0.82, 0.62, 1.52, 0.08),
    ][i]
    surfaces.liquid = finish('liquid', 'Parfum Diffuser Oil', ['#dfa852', '#e8d8b4', '#c98834'][i], 0.05, 0.14, 0.35)
    surfaces.hardware = finish('rattan', 'Charcoal Rattan Reeds', ['#1e1b18', '#b89464', '#26201a'][i], 0.02, 0.82, 0.04, 0.55)
    surfaces.trim = [gold, titanium, brass][i]
  } else if (productId === 'coffeetin') {
    surfaces.body = [
      { ...obsidian, color: '#17191e', metalness: 0.78, roughness: 0.36, grain: 0.38 },
      { ...titanium, color: '#bfc5ce', roughness: 0.30, grain: 0.52 },
      { ...emerald, metalness: 0.68, roughness: 0.32, grain: 0.34 },
    ][i]
    surfaces.hardware = { ...surfaces.body, roughness: 0.26 }
    surfaces.trim = [gold, titanium, brass][i]
  } else if (productId === 'cylindertube') {
    surfaces.body = { ...carton, color: ['#1a1c22', '#efeae0', '#0d372c'][i], roughness: 0.76, grain: 0.62 }
    surfaces.hardware = { ...surfaces.body, roughness: 0.68 }
    surfaces.trim = [gold, titanium, brass][i]
  } else if (productId === 'supplementjar') {
    surfaces.body = [
      finish('amber', 'UV-Shield Amber Glass', '#803d10', 0, 0.10, 0.32, 0, 0.78, 0.72, 1.52, 0.08),
      { ...obsidian, color: '#14161b', clearcoat: 0.68, roughness: 0.20 },
      finish('emerald-glass', 'Apothecary Green Glass', '#0b3d2e', 0, 0.10, 0.30, 0, 0.78, 0.72, 1.52, 0.08),
    ][i]
    surfaces.hardware = { ...obsidian, color: ['#15161a', '#d8dce3', '#16181c'][i], roughness: 0.34, metalness: 0.42 }
    surfaces.trim = [gold, titanium, brass][i]
  } else if (productId === 'glassplaque') {
    surfaces.body = [
      { ...crystal, color: '#eef7ff', thickness: 1.25, ior: 1.54 },
      finish('smoke', 'Smoked Crystal Monolith', '#8e96a2', 0, 0.05, 0.28, 0, 0.92, 1.15, 1.54, 0.05),
      { ...crystal, color: '#d8f4ec', thickness: 1.2, ior: 1.54 },
    ][i]
    surfaces.hardware = { ...obsidian, color: ['#15171c', '#2b2e35', '#102922'][i], roughness: 0.28, clearcoat: 0.45, grain: 0.22 }
    surfaces.trim = [gold, titanium, brass][i]
    surfaces.label = finish('decal', 'Engraved Crystal Face', '#14171f', 0.04, 0.16, 0.65)
  } else if (productId === 'ultrawide') {
    surfaces.body = [
      { ...titanium, color: '#24272e', roughness: 0.30 },
      { ...titanium, color: '#cfd5de', roughness: 0.24 },
      { ...obsidian, color: '#15171c', roughness: 0.34 },
    ][i]
    surfaces.hardware = [
      { ...titanium, color: '#3b3f48', roughness: 0.26 },
      { ...titanium, color: '#d8dde5', roughness: 0.22 },
      { ...gold, color: '#d9b574', roughness: 0.26 },
    ][i]
    surfaces.trim = { ...obsidian, color: '#0d0e12', clearcoat: 0.8, roughness: 0.12 }
    surfaces.label = finish('decal', '21:9 Curved OLED Screen', '#090c14', 0.05, 0.07, 0.95)
  } else if (productId === 'protablet') {
    surfaces.body = [
      { ...titanium, color: '#282b33', roughness: 0.26 },
      { ...titanium, color: '#d4d9e2', roughness: 0.22 },
      { ...gold, color: '#dbc39f', roughness: 0.25 },
    ][i]
    surfaces.hardware = { ...obsidian, color: '#181a20', roughness: 0.36, metalness: 0.55 }
    surfaces.trim = [titanium, gold, brass][i]
    surfaces.label = finish('decal', 'Liquid Retina Screen', '#0a0d14', 0.05, 0.07, 0.95)
  } else if (productId === 'studiospeaker') {
    surfaces.body = [
      { ...obsidian, color: '#1a1c21', metalness: 0.22, roughness: 0.66, grain: 0.72 },
      { ...carton, color: '#dfd9ce', metalness: 0.08, roughness: 0.74, grain: 0.68 },
      { ...emerald, metalness: 0.26, roughness: 0.58, grain: 0.64 },
    ][i]
    surfaces.hardware = { ...obsidian, color: '#111216', clearcoat: 0.82, roughness: 0.12 }
    surfaces.trim = [gold, titanium, brass][i]
  } else if (productId === 'vipcardcase') {
    surfaces.body = { ...carton, color: ['#15171c', '#ece6db', '#0b3228'][i], roughness: 0.64, clearcoat: 0.16, grain: 0.52 }
    surfaces.hardware = { ...obsidian, color: ['#1d2027', '#26282e', '#103f32'][i], roughness: 0.52, grain: 0.38 }
    surfaces.trim = [gold, titanium, brass][i]
  } else if (productId === 'boutiquetag') {
    surfaces.body = { ...carton, color: ['#18191f', '#f4efe6', '#0d362b'][i], roughness: 0.78, grain: 0.58 }
    surfaces.hardware = finish('cord', 'Braided Silk Cord', ['#d4ae6a', '#23252b', '#e2c07d'][i], 0.12, 0.62, 0.08, 0.45)
    surfaces.trim = [gold, titanium, brass][i]
  }
  return surfaces
}

export function extractSurface(mesh) {
  const mat = mesh.material
  return finish('imported', mat.name || mesh.name || 'Original material',
    '#' + (mat.color?.getHexString() || 'ffffff'), mat.metalness ?? 0, mat.roughness ?? 0.5,
    mat.clearcoat ?? 0, 0, mat.transmission ?? 0, mat.thickness ?? 0.4, mat.ior ?? 1.5,
    mat.clearcoatRoughness ?? 0.12)
}

// Stable noise means project files and their renders reproduce the same finish.
function noise() {
  let state = 142849
  return () => ((state = Math.imul(1664525, state) + 1013904223 >>> 0) / 4294967296)
}

function grainTexture(amount, brushed) {
  const size = 512
  const field = canvas(size)
  const image = new ImageData(size, size)
  const random = noise()
  for (let row = 0; row < size; row++) {
    const stripe = random()
    for (let col = 0; col < size; col++) {
      const k = (row * size + col) * 4
      const sample = brushed ? stripe * 0.82 + random() * 0.18 : random()
      image.data[k] = image.data[k + 2] = image.data[k + 3] = 255
      image.data[k + 1] = 255 * (1 - amount * sample * 0.84)
    }
  }
  field.getContext('2d').putImageData(image, 0, 0)
  const texture = new THREE.CanvasTexture(field)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = 4
  return texture
}

function marbleTexture() {
  const random = noise()
  const values = Float32Array.from({ length: 256 * 256 }, random)
  const at = (x, y) => values[(x & 255) + ((y & 255) << 8)]
  const smooth = x => x * x * (3 - 2 * x)
  const mix = THREE.MathUtils.lerp
  function field(x, y) {
    const i = Math.floor(x), j = Math.floor(y)
    const u = smooth(x - i), v = smooth(y - j)
    return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), v)
  }
  const size = 768
  const tile = canvas(size)
  const image = new ImageData(size, size)
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const x = i * 4 / size, y = j * 4 / size
    const warp = field(3 * x, 3 * y) * 0.23 + field(9 * x, 9 * y) * 0.085
      + field(25 * x, 25 * y) * 0.032 + field(66 * x, 66 * y) * 0.014
    const line = Math.abs(Math.sin((x + y * 0.68 + warp + field(x, y) * 1.25) * 3.5))
    const vein = 92 * Math.exp(-line * 42) + 33 * Math.exp(-line * 9)
    const value = 117 + warp * 120 + vein + random() * 14
    const k = 4 * (j * size + i)
    image.data[k] = image.data[k + 1] = image.data[k + 2] = value
    image.data[k + 3] = 255
  }
  tile.getContext('2d').putImageData(image, 0, 0)
  const texture = new THREE.CanvasTexture(tile)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

// Top and side meshes, previews and export passes can share procedural maps.
const resources = new Map()
function sharedMap(entry, slot, key, generate) {
  if (entry[slot] === key) return resources.get(key)?.map || null
  const current = resources.get(entry[slot])
  if (current && --current.refs === 0) {
    current.map.dispose()
    resources.delete(entry[slot])
  }
  entry[slot] = key
  if (!key) return null
  if (!resources.has(key)) resources.set(key, { map: generate(), refs: 0 })
  const value = resources.get(key)
  value.refs++
  return value.map
}

const states = new WeakMap()
function releaseLayer(state) {
  if (!state.layer) return
  for (const mat of [state.material, state.importedMaterial]) {
    if (mat?.map !== state.layer.map) continue
    mat.map = mat.metalnessMap = mat.roughnessMap = mat.normalMap = null
  }
  state.layer.dispose()
  state.layer = state.layerKey = null
}

function clearLayer(state) {
  state.tile?.release()
  releaseLayer(state)
  state.tile = null
}

function copyPhysical(base) {
  const material = new THREE.MeshPhysicalMaterial()
  if (base.isMeshPhysicalMaterial) material.copy(base)
  else if (base.isMeshStandardMaterial) {
    THREE.MeshStandardMaterial.prototype.copy.call(material, base)
    material.defines.PHYSICAL = ''
  } else {
    material.side = base.side
    material.vertexColors = base.vertexColors
    material.transparent = base.transparent
    material.opacity = base.opacity
  }
  return material
}

function newState(mesh) {
  const base = mesh.material
  const custom = mesh.userData.part?.startsWith('custom')
  const original = custom ? extractSurface(mesh) : null
  const material = new THREE.MeshPhysicalMaterial({ side: base.side })
  const state = { base, custom, original, material, generation: 0 }
  states.set(mesh, state)
  return state
}

export function disposeSurface(mesh) {
  const state = states.get(mesh)
  if (!state) return
  state.generation++
  clearLayer(state)
  sharedMap(state, 'grain', null)
  sharedMap(state, 'stone', null)
  state.material.dispose()
  state.importedMaterial?.dispose()
  mesh.material = state.base
  states.delete(mesh)
}

export async function applySurface(mesh, settings, artwork = null) {
  const state = states.get(mesh) || newState(mesh)
  const { base, custom, original } = state
  const generation = ++state.generation
  const decal = mesh.userData.part === 'label'
  const art = artwork?.source ? artwork : null
  const { color, metalness, roughness, clearcoat, clearcoatRoughness,
    transmission, ior, thickness, grain } = settings
  const imported = custom && settings.id === 'imported'
  const brushed = metalness > 0.52
  const grainMap = sharedMap(state, 'grain', grain ? 'grain:' + grain + ':' + brushed : null,
    () => grainTexture(grain, brushed))
  if (art?.source !== state.tile?.source) clearLayer(state)
  if (custom && !art && Object.keys(original).every(key => original[key] === settings[key])) {
    mesh.material = base
    return
  }
  if (art) {
    state.tile ||= acquireTile(art.source)
    const tile = await state.tile.promise
    if (generation !== state.generation) return
    const key = [settings.id, color, art.foil, art.blend]
    if (art.foil) key.push(art.foilColor, roughness, metalness, grain)
    if (!decal) key.push(art.scaleX, art.scaleY, art.offsetX, art.offsetY, art.rotation, art.opacity)
    const signature = key.join('|')
    if (state.layerKey !== signature) {
      releaseLayer(state)
      state.layer = createLayer(tile, settings, art, decal, custom ? base : null, grainMap)
      state.layerKey = signature
    }
    state.layer.transform(art)
  }

  // Preserve PBR extensions when editing an import, but a new finish should not
  // inherit unrequested maps, vertex colors or emissive contributions.
  if (imported) state.importedMaterial ||= copyPhysical(base)
  const material = imported ? state.importedMaterial : state.material
  mesh.material = material
  const { layer } = state
  const stone = sharedMap(state, 'stone', settings.marble ? 'stone' : null, marbleTexture)
  material.name = settings.name
  material.color.set(layer ? '#ffffff' : color)
  if (stone) material.color.multiplyScalar(2.6)
  material.map = layer?.map || stone || (imported ? base.map : null)
  material.roughnessMap = layer?.metal || grainMap || (imported ? base.roughnessMap : null)
  material.metalnessMap = layer?.metal || grainMap || (imported ? base.metalnessMap : null)
  material.roughness = layer?.metal ? 1 : Math.min(1, roughness / (1 - grain * 0.42))
  material.metalness = layer?.metal ? 1 : metalness
  material.normalMap = layer?.normalMap || (imported ? base.normalMap : null)
  if (layer) {
    const sign = !layer.map.flipY && !mesh.geometry.attributes.tangent ? -1 : 1
    material.normalScale.set(art.emboss * 2, sign * art.emboss * 2)
  } else if (base.normalScale) material.normalScale.copy(base.normalScale)
  material.clearcoat = clearcoat
  material.clearcoatRoughness = clearcoatRoughness
  material.transmission = transmission
  material.thickness = thickness
  material.ior = ior
  if (decal) {
    material.transparent = true
    material.depthWrite = false
    material.opacity = art?.opacity ?? (settings.id === 'decal' ? 0 : 1)
    material.visible = material.opacity > 0
    mesh.renderOrder = 2
  }
  material.needsUpdate = true
}

// The ray may have crossed a transparent region between foil strokes.
export function hitArtwork(mesh, uv) {
  const { map, visible, opacity } = mesh.material
  if (!visible || !opacity) return false
  if (mesh.userData.part !== 'label' || !map || !uv) return true
  const p = map.transformUv(uv.clone())
  const { width, height } = map.image
  return map.image.getContext('2d').getImageData(
    Math.min(width - 1, Math.floor(p.x * width)),
    Math.min(height - 1, Math.floor(p.y * height)), 1, 1,
  ).data[3] > 16
}
