import * as THREE from 'three'

export const RIM_FINISHES = {
  gold: {
    id: 'gold',
    name: '18K Gold Rim',
    color: '#e6ba6b',
    metalness: 0.98,
    roughness: 0.22,
    clearcoat: 0.35,
    clearcoatRoughness: 0.12,
    transmission: 0,
    thickness: 0.4,
    ior: 1.5,
    grain: 0.35,
  },
  titanium: {
    id: 'titanium',
    name: 'Brushed Titanium Rim',
    color: '#b5bcc7',
    metalness: 0.95,
    roughness: 0.33,
    clearcoat: 0.14,
    clearcoatRoughness: 0.18,
    transmission: 0,
    thickness: 0.4,
    ior: 1.5,
    grain: 0.65,
  },
  acrylic: {
    id: 'acrylic',
    name: 'Clear Acrylic Rim',
    color: '#f2f9ff',
    metalness: 0.0,
    roughness: 0.06,
    clearcoat: 0.85,
    clearcoatRoughness: 0.06,
    transmission: 0.9,
    thickness: 0.75,
    ior: 1.49,
    grain: 0,
  },
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian Rim',
    color: '#17191f',
    metalness: 0.74,
    roughness: 0.32,
    clearcoat: 0.45,
    clearcoatRoughness: 0.12,
    transmission: 0,
    thickness: 0.4,
    ior: 1.5,
    grain: 0.35,
  },
}

function loadImg(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(Error('Could not decode 2D photo.'))
    img.src = src
  })
}

/**
 * Smart Canvas Background Remover + Tight Alpha Cropper.
 * Preserves existing transparent PNG cutouts or strips solid/studio corner
 * backdrops using edge BFS flood-fill + configurable tolerance & feathering.
 */
export async function processPhotoCutout(photoDataUrl, { removeBg = true, tolerance = 34, feather = 18 } = {}) {
  const img = await loadImg(photoDataUrl)
  const maxDim = 1024
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1))
  const w = Math.max(32, Math.round((img.naturalWidth || 512) * scale))
  const h = Math.max(32, Math.round((img.naturalHeight || 512) * scale))

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0, w, h)
  const imgData = ctx.getImageData(0, 0, w, h)
  const data = imgData.data

  // Check whether image already carries significant alpha transparency at edges
  let transparentCorners = 0
  const cornerPts = [0, (w - 1) * 4, ((h - 1) * w) * 4, ((h - 1) * w + (w - 1)) * 4]
  for (const idx of cornerPts) if (data[idx + 3] < 40) transparentCorners++
  const alreadyTransparent = transparentCorners >= 2

  if (removeBg && !alreadyTransparent) {
    // Average 4 corner 3x3 patches to estimate studio background color
    let br = 0, bg = 0, bb = 0, cnt = 0
    for (const [cx, cy] of [[1, 1], [w - 2, 1], [1, h - 2], [w - 2, h - 2]]) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const px = Math.min(w - 1, Math.max(0, cx + dx))
          const py = Math.min(h - 1, Math.max(0, cy + dy))
          const k = (py * w + px) * 4
          br += data[k]; bg += data[k + 1]; bb += data[k + 2]; cnt++
        }
      }
    }
    br /= cnt; bg /= cnt; bb /= cnt

    const tol = Math.max(6, Number(tolerance) || 34)
    const fth = Math.max(2, Number(feather) || 18)
    const hardLimit = tol
    const softLimit = tol + fth * 2.2

    const visited = new Uint8Array(w * h)
    const queue = new Int32Array(w * h)
    let head = 0, tail = 0

    const distAt = (p) => {
      const k = p * 4
      const dr = data[k] - br
      const dg = data[k + 1] - bg
      const db = data[k + 2] - bb
      return Math.sqrt(dr * dr + dg * dg + db * db)
    }

    const pushIfBg = (x, y) => {
      const p = y * w + x
      if (visited[p]) return
      if (distAt(p) <= softLimit) {
        visited[p] = 1
        queue[tail++] = p
      }
    }

    for (let x = 0; x < w; x++) { pushIfBg(x, 0); pushIfBg(x, h - 1) }
    for (let y = 0; y < h; y++) { pushIfBg(0, y); pushIfBg(w - 1, y) }

    while (head < tail) {
      const p = queue[head++]
      const d = distAt(p)
      if (d <= hardLimit) {
        data[p * 4 + 3] = 0
      } else {
        const alpha = Math.round(((d - hardLimit) / Math.max(1, softLimit - hardLimit)) * 255)
        data[p * 4 + 3] = Math.min(data[p * 4 + 3], Math.max(0, Math.min(255, alpha)))
      }
      // Continue flood-fill through pixels close enough to studio backdrop
      if (d <= hardLimit + fth * 0.9) {
        const x = p % w
        const y = (p - x) / w
        if (x > 0) pushIfBg(x - 1, y)
        if (x + 1 < w) pushIfBg(x + 1, y)
        if (y > 0) pushIfBg(x, y - 1)
        if (y + 1 < h) pushIfBg(x, y + 1)
      }
    }
    ctx.putImageData(imgData, 0, 0)
  }

  // Tightly crop to non-transparent bounding box
  let minX = w, minY = h, maxX = 0, maxY = 0
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 28) {
        if (x < minX) minX = x
        if (y < minY) minY = y
        if (x > maxX) maxX = x
        if (y > maxY) maxY = y
      }
    }
  }
  if (maxX <= minX + 4 || maxY <= minY + 4) {
    minX = 0; minY = 0; maxX = w - 1; maxY = h - 1
  }
  const pad = Math.max(4, Math.round(Math.max(maxX - minX, maxY - minY) * 0.02))
  const cx = Math.max(0, minX - pad)
  const cy = Math.max(0, minY - pad)
  const cw = Math.min(w - cx, maxX - minX + 1 + pad * 2)
  const ch = Math.min(h - cy, maxY - minY + 1 + pad * 2)

  const cropped = document.createElement('canvas')
  cropped.width = cw
  cropped.height = ch
  cropped.getContext('2d').drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch)

  return {
    canvas: cropped,
    cutoutDataUrl: cropped.toDataURL('image/png'),
    width: cw,
    height: ch,
    alreadyTransparent,
  }
}

/**
 * Traces the outer silhouette contour of a transparent cutout canvas into a
 * smooth normalized THREE.Shape so ExtrudeGeometry forms a true 3D hero cutout.
 */
function traceSilhouetteShape(cutoutCanvas, worldW, worldH) {
  const gridSize = 144
  const aspect = cutoutCanvas.width / Math.max(1, cutoutCanvas.height)
  const gw = aspect >= 1 ? gridSize : Math.max(28, Math.round(gridSize * aspect))
  const gh = aspect >= 1 ? Math.max(28, Math.round(gridSize / aspect)) : gridSize

  const maskCanvas = document.createElement('canvas')
  maskCanvas.width = gw + 4
  maskCanvas.height = gh + 4
  const mctx = maskCanvas.getContext('2d', { willReadFrequently: true })
  mctx.drawImage(cutoutCanvas, 2, 2, gw, gh)
  const d = mctx.getImageData(0, 0, gw + 4, gh + 4).data
  const mw = gw + 4, mh = gh + 4

  const isOpaque = (x, y) => x >= 0 && y >= 0 && x < mw && y < mh && d[(y * mw + x) * 4 + 3] > 64

  // Find topmost-leftmost opaque pixel
  let sx = -1, sy = -1
  for (let y = 1; y < mh - 1 && sx < 0; y++) {
    for (let x = 1; x < mw - 1; x++) {
      if (isOpaque(x, y)) { sx = x; sy = y; break }
    }
  }

  // Fallback to rounded card silhouette if mask is solid rectangle or empty
  if (sx < 0) {
    const r = Math.min(worldW, worldH) * 0.05
    const s = new THREE.Shape()
    const hw = worldW / 2, hh = worldH / 2
    s.moveTo(-hw + r, -hh); s.lineTo(hw - r, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + r)
    s.lineTo(hw, hh - r); s.quadraticCurveTo(hw, hh, hw - r, hh)
    s.lineTo(-hw + r, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - r)
    s.lineTo(-hw, -hh + r); s.quadraticCurveTo(-hw, -hh, -hw + r, -hh)
    return s
  }

  // Moore-Neighbor boundary tracing
  const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]
  const pts = []
  let cx = sx, cy = sy, backDir = 6
  const maxSteps = mw * mh * 2

  for (let step = 0; step < maxSteps; step++) {
    pts.push([cx, cy])
    let found = false
    for (let k = 0; k < 8; k++) {
      const idx = (backDir + 1 + k) % 8
      const nx = cx + dirs[idx][0]
      const ny = cy + dirs[idx][1]
      if (isOpaque(nx, ny)) {
        cx = nx; cy = ny
        backDir = (idx + 4) % 8
        found = true
        break
      }
    }
    if (!found || (cx === sx && cy === sy && pts.length > 8)) break
  }

  if (pts.length < 12) {
    const s = new THREE.Shape()
    s.moveTo(-worldW / 2, -worldH / 2)
    s.lineTo(worldW / 2, -worldH / 2)
    s.lineTo(worldW / 2, worldH / 2)
    s.lineTo(-worldW / 2, worldH / 2)
    s.closePath()
    return s
  }

  // Subsample + Chaikin corner-cutting smoothing for clean bevels
  const stepN = Math.max(1, Math.floor(pts.length / 110))
  let poly = pts.filter((_, i) => i % stepN === 0).map(([x, y]) => [
    ((x - 2) / gw - 0.5) * worldW,
    (0.5 - (y - 2) / gh) * worldH,
  ])

  for (let pass = 0; pass < 2; pass++) {
    const next = []
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i]
      const b = poly[(i + 1) % poly.length]
      next.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25])
      next.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75])
    }
    poly = next
  }

  const shape = new THREE.Shape()
  shape.moveTo(poly[0][0], poly[0][1])
  for (let i = 1; i < poly.length; i++) shape.lineTo(poly[i][0], poly[i][1])
  shape.closePath()
  return shape
}

/**
 * Generates luminance-derived Sobel Normal Map + Roughness Map from the cutout photo
 * so studio softboxes & rim lights sweep naturally across surface contours.
 */
function buildReliefTextures(cutoutCanvas, reliefStrength = 1.4) {
  const size = 512
  const w = size
  const h = Math.max(64, Math.round(size * (cutoutCanvas.height / Math.max(1, cutoutCanvas.width))))
  const tmp = document.createElement('canvas')
  tmp.width = w; tmp.height = h
  const tctx = tmp.getContext('2d', { willReadFrequently: true })
  tctx.drawImage(cutoutCanvas, 0, 0, w, h)
  const src = tctx.getImageData(0, 0, w, h).data

  const lum = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) {
    const k = i * 4
    lum[i] = (0.299 * src[k] + 0.587 * src[k + 1] + 0.114 * src[k + 2]) / 255
  }

  const normCanvas = document.createElement('canvas')
  normCanvas.width = w; normCanvas.height = h
  const nctx = normCanvas.getContext('2d')
  const nImg = nctx.createImageData(w, h)

  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = w; roughCanvas.height = h
  const rctx = roughCanvas.getContext('2d')
  const rImg = rctx.createImageData(w, h)

  const at = (x, y) => lum[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))]
  const s = Number(reliefStrength) || 1.4

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const gx = (at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1)) -
        (at(x - 1, y - 1) + 2 * at(x - 1, y) + at(x - 1, y + 1))
      const gy = (at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1)) -
        (at(x - 1, y - 1) + 2 * at(x, y - 1) + at(x + 1, y - 1))
      const nx = -gx * s
      const ny = gy * s
      const nz = 1
      const inv = 1 / Math.hypot(nx, ny, nz)
      const k = (y * w + x) * 4
      nImg.data[k] = Math.round((nx * inv * 0.5 + 0.5) * 255)
      nImg.data[k + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255)
      nImg.data[k + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255)
      nImg.data[k + 3] = 255

      // Brighter specular areas get slightly smoother roughness for realistic studio sweep
      const roughVal = Math.round((0.52 - lum[y * w + x] * 0.34) * 255)
      rImg.data[k] = rImg.data[k + 1] = rImg.data[k + 2] = Math.max(36, Math.min(220, roughVal))
      rImg.data[k + 3] = 255
    }
  }
  nctx.putImageData(nImg, 0, 0)
  rctx.putImageData(rImg, 0, 0)

  const normalMap = new THREE.CanvasTexture(normCanvas)
  normalMap.anisotropy = 4
  const roughnessMap = new THREE.CanvasTexture(roughCanvas)
  roughnessMap.anisotropy = 4
  return { normalMap, roughnessMap }
}

/**
 * Builds a complete, pedestal-ready Three.js Group from a 2D product photo spec:
 *  - custom0 ("Photo Hero Surface"): Front/Back textured silhouette with luminance relief
 *  - custom1 ("Beveled 3D Rim"): Extruded depth & beveled metallic/acrylic rim
 */
export async function buildPhoto3DGroup(spec) {
  const {
    name = '2D Photo Hero',
    photoDataUrl,
    removeBg = true,
    tolerance = 34,
    feather = 18,
    depth = 0.28,
    rimFinish = 'gold',
    reliefStrength = 1.6,
  } = spec

  const cutout = await processPhotoCutout(photoDataUrl, { removeBg, tolerance, feather })
  const aspect = cutout.width / Math.max(1, cutout.height)
  const maxH = 3.25
  const maxW = 3.7
  let worldH = maxH
  let worldW = worldH * aspect
  if (worldW > maxW) {
    worldW = maxW
    worldH = worldW / aspect
  }

  const shape = traceSilhouetteShape(cutout.canvas, worldW, worldH)
  const d = Math.max(0.06, Math.min(0.85, Number(depth) || 0.28))
  const bevel = Math.min(0.045, d * 0.24)

  // Rim mesh (full extruded bevelled silhouette)
  const rimGeom = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.85,
    bevelSegments: 4,
    curveSegments: 12,
  })
  rimGeom.computeBoundingBox()
  const rb = rimGeom.boundingBox
  const rCenterX = (rb.min.x + rb.max.x) / 2
  const rMinY = rb.min.y
  const rCenterZ = (rb.min.z + rb.max.z) / 2
  rimGeom.translate(-rCenterX, -rMinY, -rCenterZ)

  // Front & back textured hero plates flush on the extruded faces
  const plateFront = new THREE.ShapeGeometry(shape, 12)
  const posF = plateFront.attributes.position
  const uvF = plateFront.attributes.uv
  for (let i = 0; i < posF.count; i++) {
    const x = posF.getX(i)
    const y = posF.getY(i)
    uvF.setXY(i, x / worldW + 0.5, y / worldH + 0.5)
  }
  const plateBack = plateFront.clone()
  plateBack.rotateY(Math.PI)
  // Flip X UVs on back face so artwork isn't mirrored backwards
  const uvB = plateBack.attributes.uv
  for (let i = 0; i < uvB.count; i++) uvB.setX(i, 1 - uvB.getX(i))

  const halfZ = d / 2 + bevel + 0.004
  plateFront.translate(-rCenterX, -rMinY, halfZ)
  plateBack.translate(-rCenterX, -rMinY, -halfZ)

  const colorMap = new THREE.CanvasTexture(cutout.canvas)
  colorMap.colorSpace = THREE.SRGBColorSpace
  colorMap.anisotropy = 8
  const { normalMap, roughnessMap } = buildReliefTextures(cutout.canvas, reliefStrength)

  const faceMat = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    map: colorMap,
    normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap,
    roughness: 0.42,
    metalness: 0.08,
    clearcoat: 0.36,
    clearcoatRoughness: 0.16,
    alphaTest: 0.08,
  })

  const rimPreset = RIM_FINISHES[rimFinish] || RIM_FINISHES.gold
  const rimMat = new THREE.MeshPhysicalMaterial({
    color: rimPreset.color,
    metalness: rimPreset.metalness,
    roughness: rimPreset.roughness,
    clearcoat: rimPreset.clearcoat,
    clearcoatRoughness: rimPreset.clearcoatRoughness,
    transmission: rimPreset.transmission,
    thickness: rimPreset.thickness,
    ior: rimPreset.ior,
  })

  const frontMesh = new THREE.Mesh(plateFront, faceMat)
  frontMesh.name = 'Photo Hero Front'
  frontMesh.userData.part = 'custom0'

  const backMesh = new THREE.Mesh(plateBack, faceMat.clone())
  backMesh.name = 'Photo Hero Back'
  backMesh.userData.part = 'custom2'

  const rimMesh = new THREE.Mesh(rimGeom, rimMat)
  rimMesh.name = rimPreset.name
  rimMesh.userData.part = 'custom1'

  const group = new THREE.Group()
  group.name = name
  group.add(rimMesh, frontMesh, backMesh)
  return { group, cutoutDataUrl: cutout.cutoutDataUrl }
}
