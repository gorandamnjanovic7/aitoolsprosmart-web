import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export { importProduct, restoreProduct } from './localModel.js'

const TAU = Math.PI * 2
const partNames = {
  body: 'Body',
  hardware: 'Cap / Hardware',
  label: 'Label Surface',
  trim: 'Accent / Trim',
  liquid: 'Liquid Core',
  bulb: 'Dropper Bulb',
}

// Batch by editable part. Every built-in has just one draw per physical material.
function assembly(name, customPartNames = {}) {
  const group = new THREE.Group()
  group.name = name
  function part(id, ...shapes) {
    for (const shape of shapes) {
      if (!shape.index) shape.setIndex(Array.from({ length: shape.attributes.position.count }, (_, i) => i))
    }
    const geometry = shapes.length === 1 ? shapes[0] : mergeGeometries(shapes)
    if (shapes.length > 1) shapes.forEach(shape => shape.dispose())
    const mesh = new THREE.Mesh(geometry, new THREE.MeshPhysicalMaterial())
    mesh.name = customPartNames[id] || partNames[id]
    mesh.userData.part = id
    group.add(mesh)
  }
  return { group, part }
}

// Sweep rows [height, ...section parameters] from the foot upwards. Duplicate
// the texture seam at the back, then weld only its normals for seamless metal.
function loft(rows, segments, sample, { close = true, caps = true } = {}) {
  const positions = [], uvs = [], indices = []
  const stride = segments + 1
  const heights = rows.map(row => row[0])
  const bottom = Math.min(...heights)
  const height = Math.max(...heights) - bottom || 1
  rows.forEach((row, j) => {
    const v = (row[0] - bottom) / height
    for (let i = 0; i <= segments; i++) {
      const [x, z, u = i / segments] = sample(row, i / segments)
      positions.push(x, row[0], z)
      uvs.push(u, v)
      if (i < segments && j < rows.length - 1) {
        const n = j * stride + i
        indices.push(n, n + 1, n + stride, n + stride, n + 1, n + stride + 1)
      }
    }
  })
  if (caps) {
    for (const end of [0, rows.length - 1]) {
      const center = positions.length / 3
      positions.push(0, rows[end][0], 0)
      uvs.push(0.5, 0.5)
      const radiusX = Math.abs(positions[(end * stride + Math.floor(segments * 0.75)) * 3]) || 1
      const radiusZ = Math.abs(positions[(end * stride + Math.floor(segments * 0.5)) * 3 + 2]) || 1
      for (let i = 0; i < segments; i++) {
        const n = (end * stride + i) * 3
        positions.push(positions[n], positions[n + 1], positions[n + 2])
        uvs.push(0.5 + 0.5 * positions[n] / radiusX, 0.5 + (end ? -0.5 : 0.5) * positions[n + 2] / radiusZ)
        const a = center + 1 + i
        const b = center + 1 + (i + 1) % segments
        if (end) indices.push(center, a, b)
        else indices.push(center, b, a)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  if (close) {
    const normal = geometry.attributes.normal
    const a = new THREE.Vector3(), b = new THREE.Vector3()
    for (let i = 0; i < rows.length * stride; i += stride) {
      a.fromBufferAttribute(normal, i).add(b.fromBufferAttribute(normal, i + segments)).normalize()
      normal.setXYZ(i, a.x, a.y, a.z)
      normal.setXYZ(i + segments, a.x, a.y, a.z)
    }
  }
  return geometry
}

function roundSection([, radius], u) {
  const angle = TAU * (u - 0.5)
  return [Math.sin(angle) * radius, Math.cos(angle) * radius]
}

const turned = (rows, steps = 128) => loft(rows, steps, roundSection)
const sleeve = (radius, y0, y1) => loft([[y0, radius], [y1, radius]], 160, roundSection, { caps: false })

function ring(r, y0, y1, bevel = 0.008, steps = 128) {
  const b = Math.min(bevel, (y1 - y0) * 0.45)
  return turned([
    [y0, r - b], [y0 + b * 0.28, r - b * 0.28], [y0 + b, r],
    [y1 - b, r], [y1 - b * 0.28, r - b * 0.28], [y1, r - b],
  ], steps)
}

function fluted(r, y0, y1, count, depth) {
  const b = Math.min(depth * 2, 0.03)
  const rows = [
    [y0, r - b, 0], [y0 + b * 0.3, r - b * 0.32, 0], [y0 + b, r, 0.7], [y0 + b * 2, r, 1],
    [y1 - b * 2, r, 1], [y1 - b, r, 0.7], [y1 - b * 0.3, r - b * 0.32, 0], [y1, r - b, 0],
  ]
  return loft(rows, count * 8, ([y, radius, relief], u) => {
    const valley = (0.5 + 0.5 * Math.cos(TAU * u * count)) ** 2
    return roundSection([y, radius - depth * relief * valley], u)
  })
}

function quadrant([, w, d, r, crown = 0], t) {
  let x, z
  if (t <= 16) {
    x = (w - r) * t / 16
    z = d
  } else if (t < 32) {
    const angle = Math.PI * (t - 16) / 32
    x = w - r + r * Math.sin(angle)
    z = d - r + r * Math.cos(angle)
  } else {
    x = w
    z = (d - r) * (40 - t) / 8
  }
  return [x + crown * 0.4 * (1 - (z / d) ** 2), z + crown * (1 - (x / w) ** 2)]
}

function bottleSection(row, u) {
  const p = (u - 0.5) * 160
  const [x, z] = quadrant(row, 40 - Math.abs(40 - Math.abs(p)))
  return [Math.sign(p) * x, Math.abs(p) > 40 ? -z : z]
}

const bottle = rows => loft(rows, 160, bottleSection)

function roundedRect(width, height, radius) {
  const w = width / 2, h = height / 2, r = Math.min(radius, w * 0.9, h * 0.9)
  const path = new THREE.Shape()
  path.moveTo(w - r, h)
  path.lineTo(-w + r, h)
  path.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI)
  path.lineTo(-w, -h + r)
  path.absarc(-w + r, -h + r, r, Math.PI, 1.5 * Math.PI)
  path.lineTo(w - r, -h)
  path.absarc(w - r, -h + r, r, 1.5 * Math.PI, TAU)
  path.lineTo(w, h - r)
  path.absarc(w - r, h - r, r, 0, Math.PI / 2)
  return path
}

function press(shape, depth, bevel, curveSegments = 10) {
  const shape3D = new THREE.ExtrudeGeometry(shape, {
    depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments,
  })
  shape3D.computeBoundingBox()
  const { min, max } = shape3D.boundingBox
  const { position, uv } = shape3D.attributes
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, (position.getX(i) - min.x) / (max.x - min.x || 1), (position.getY(i) - min.y) / (max.y - min.y || 1))
  }
  return shape3D
}

function boxPanel(w, h, y, angle, depth) {
  return new THREE.PlaneGeometry(w, h).translate(0, y, depth).rotateY(angle)
}

function block(w, d, y0, y1, b, r = 0.036) {
  const rb = Math.max(0.012, r - 0.01)
  return bottle([
    [y0, w - b, d - b, rb], [y0 + b * 0.25, w - b * 0.35, d - b * 0.35, rb + 0.004],
    [y0 + b, w, d, r], [y0 + 2 * b, w, d, r],
    [y1 - 2 * b, w, d, r], [y1 - b, w, d, r],
    [y1 - b * 0.25, w - b * 0.35, d - b * 0.35, rb + 0.004], [y1, w - b, d - b, rb],
  ])
}

// ============================================================================
// ORIGINAL 5 FLAGSHIP PROCEDURAL MODELS
// ============================================================================

function perfume() {
  const { group, part } = assembly('Haute Perfume Flacon')
  const wall = [1.25, 0.64, 0.234, 0.05]
  part('body', bottle([
    [0, 1.118, 0.524, 0.19, 0.032], [0.009, 1.154, 0.554, 0.21, 0.035],
    [0.032, 1.19, 0.585, 0.217, 0.038], [0.067, 1.22, 0.614, 0.22, 0.043],
    [0.108, 1.242, 0.634, 0.23, 0.046], [0.155, ...wall], [0.19, ...wall], [2.25, ...wall], [2.285, ...wall],
    [2.332, 1.246, 0.636, 0.238, 0.049], [2.37, 1.232, 0.622, 0.24, 0.047],
    [2.411, 1.209, 0.601, 0.242, 0.044], [2.457, 1.158, 0.556, 0.243, 0.04],
    [2.482, 1.11, 0.526, 0.246, 0.033], [2.497, 1.04, 0.498, 0.248, 0.03],
    [2.503, 0.928, 0.464, 0.28, 0.015], [2.508, 0.58, 0.435, 0.395, 0],
  ]))
  part('liquid', bottle([
    [0.202, 0.904, 0.385, 0.193, 0.03], [0.212, 1.026, 0.444, 0.207, 0.033],
    [0.239, 1.094, 0.481, 0.222, 0.037], [0.28, 1.129, 0.51, 0.218, 0.041],
    [0.34, 1.144, 0.52, 0.212, 0.045], [0.42, 1.148, 0.524, 0.21, 0.045],
    [2.176, 1.148, 0.524, 0.21, 0.045], [2.223, 1.143, 0.521, 0.217, 0.045],
    [2.265, 1.126, 0.511, 0.219, 0.045], [2.284, 1.113, 0.505, 0.219, 0.044],
    [2.279, 1.103, 0.496, 0.215, 0.042],
  ]))
  const span = 26
  const distance = [0]
  let last = quadrant([0, ...wall], 0)
  for (let i = 1; i <= span; i++) {
    const [x, z] = quadrant([0, ...wall], i)
    distance.push(distance[i - 1] + Math.hypot(x - last[0], z - last[1]))
    last = [x, z]
  }
  part('label', loft([[0.19, ...wall], [2.25, ...wall]], span * 2, (row, u) => {
    const k = Math.round((u - 0.5) * 2 * span)
    const [x, z] = quadrant(row, Math.abs(k))
    const angle = Math.max(0, Math.abs(k) - 16) * Math.PI / 32
    return [
      Math.sign(k) * (x + 0.003 * Math.sin(angle)),
      z + 0.003 * Math.cos(angle),
      0.5 + Math.sign(k) * 0.5 * distance[Math.abs(k)] / distance[span],
    ]
  }, { close: false, caps: false }))
  part('hardware', fluted(0.645, 2.825, 3.536, 88, 0.017), ring(0.629, 3.551, 3.6, 0.022), ring(0.436, 2.572, 2.602))
  part('trim',
    ring(0.493, 2.501, 2.577, 0.022),
    turned([[2.593, 0.41], [2.607, 0.438], [2.624, 0.441], [2.718, 0.441],
      [2.731, 0.449], [2.742, 0.505], [2.751, 0.519], [2.775, 0.519]]),
    ring(0.647, 2.759, 2.837, 0.017),
    ring(0.642, 3.53, 3.561, 0.009),
    loft([[0.144, 1.253, 0.643, 0.232, 0.049], [0.155, 1.254, 0.644, 0.234, 0.05],
      [0.17, 1.254, 0.644, 0.234, 0.05]], 160, bottleSection, { caps: false }),
  )
  return group
}

function serum() {
  const { group, part } = assembly('Cosmetic Serum')
  part('body', turned([
    [0, 0.664], [0.006, 0.696], [0.024, 0.73], [0.05, 0.754], [0.078, 0.768],
    [0.124, 0.775], [0.17, 0.775], [2.025, 0.775], [2.065, 0.774],
    [2.112, 0.767], [2.157, 0.752], [2.203, 0.722], [2.239, 0.684],
    [2.266, 0.64], [2.291, 0.578], [2.307, 0.512], [2.322, 0.436],
    [2.341, 0.403], [2.368, 0.395], [2.425, 0.395],
  ], 160))
  part('label', sleeve(0.778, 0.17, 2.025))
  part('trim', ring(0.527, 2.308, 2.395, 0.018), ring(0.473, 2.396, 2.423),
    ring(0.485, 2.851, 2.895, 0.014), ring(0.318, 2.887, 2.919, 0.013))
  part('hardware', ring(0.501, 2.417, 2.857, 0.027))
  part('bulb', turned([
    [2.914, 0.283], [2.923, 0.285], [2.948, 0.281], [2.99, 0.267],
    [3.043, 0.254], [3.102, 0.247], [3.285, 0.243], [3.346, 0.237],
    [3.403, 0.225], [3.456, 0.206], [3.505, 0.178], [3.54, 0.148],
    [3.565, 0.118], [3.583, 0.086], [3.596, 0.044], [3.6, 0.012],
  ]))
  return group
}

function can() {
  const { group, part } = assembly('Craft Beverage Can')
  part('body', turned([
    [0.089, 0.632], [0.09, 0.713], [0.095, 0.743], [0.111, 0.784], [0.187, 0.863],
    [0.209, 0.879], [0.236, 0.888], [0.273, 0.89], [0.301, 0.89],
    [3.21, 0.89], [3.234, 0.889], [3.261, 0.885], [3.294, 0.872],
    [3.328, 0.851], [3.456, 0.752], [3.492, 0.735], [3.521, 0.731], [3.55, 0.731],
  ], 160))
  part('label', sleeve(0.893, 0.273, 3.21))
  part('trim',
    turned([[0, 0.671], [0.002, 0.69], [0.014, 0.711], [0.027, 0.719], [0.069, 0.726],
      [0.086, 0.736], [0.099, 0.752]]),
    loft([[3.51, 0.71], [3.516, 0.742], [3.526, 0.757], [3.543, 0.761], [3.574, 0.761],
      [3.59, 0.754], [3.599, 0.74], [3.6, 0.726], [3.594, 0.712], [3.581, 0.706],
      [3.535, 0.692]], 128, roundSection, { caps: false }),
  )
  const tab = roundedRect(0.328, 0.608, 0.144)
  const finger = new THREE.Path()
  finger.absellipse(0, 0.131, 0.113, 0.117, 0, TAU, true)
  const nose = new THREE.Path()
  nose.absellipse(0, -0.173, 0.102, 0.065, 0, TAU, true)
  tab.holes.push(finger, nose)
  const score = new THREE.TorusGeometry(0.218, 0.007, 8, 64)
    .scale(1.12, 1, 1).rotateX(-Math.PI / 2).translate(0, 3.553, 0.332)
  part('hardware',
    turned([[3.529, 0.685], [3.548, 0.714], [3.556, 0.699], [3.551, 0.676],
      [3.539, 0.651], [3.537, 0.63], [3.543, 0.612], [3.553, 0.59], [3.554, 0.571]]),
    press(tab, 0.013, 0.009).rotateX(-Math.PI / 2).translate(0, 3.565, -0.064),
    ring(0.058, 3.554, 3.595, 0.009, 48), score,
  )
  return group
}

function box() {
  const { group, part } = assembly('Monolith Packaging Box')
  part('body', block(1.25, 0.756, 0, 2.936, 0.025))
  part('hardware', block(1.25, 0.756, 2.992, 3.6, 0.026))
  part('trim', block(1.236, 0.742, 2.93, 2.997, 0.009),
    block(1.252, 0.758, 0.127, 0.144, 0.003))
  part('label', boxPanel(2.428, 2.749, 1.525, 0, 0.759),
    boxPanel(1.44, 2.749, 1.525, Math.PI / 2, 1.253),
    boxPanel(1.44, 2.749, 1.525, -Math.PI / 2, 1.253))
  return group
}

function card() {
  const { group, part } = assembly('Executive Titanium Card')
  const h = 2.648
  const face = press(roundedRect(4.17, h - 0.03, 0.139), 0.054, 0.009)
  part('body', face.translate(0, h / 2, -0.027))
  part('trim', press(roundedRect(4.188, h - 0.012, 0.148), 0.019, 0.006)
    .translate(0, h / 2, -0.0095))
  const decal = new THREE.ShapeGeometry(roundedRect(4.17, h - 0.03, 0.139))
  const { position, uv } = decal.attributes
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, 0.5 + position.getX(i) / 4.17, 0.5 + position.getY(i) / (h - 0.03))
  }
  decal.translate(0, h / 2, 0.038)
  part('label', decal, decal.clone().rotateY(Math.PI))

  const pads = []
  function contact(shape, x, y) {
    pads.push(press(shape, 0.006, 0.003, 3).translate(-1.182 + x, 1.397 + y, 0.041))
  }
  contact(roundedRect(0.24, 0.278, 0.057), 0, 0)
  for (const sign of [-1, 1]) {
    contact(roundedRect(0.211, 0.119, 0.019), sign * 0.246, 0)
    contact(roundedRect(0.24, 0.097, 0.015), 0, sign * 0.207)
    for (const row of [-1, 1]) {
      contact(roundedRect(0.211, 0.174, 0.031), sign * 0.246, row * 0.168)
    }
  }
  part('hardware', ...pads)
  return group
}

// ============================================================================
// +10 NEW LUXURY B2B PROCEDURAL 3D MODELS (15 TOTAL)
// ============================================================================

// 6. Champagne / Wine Bottle
function champagne() {
  const { group, part } = assembly('Grand Cru Champagne Bottle')
  part('body', turned([
    [0, 0.56], [0.02, 0.62], [0.07, 0.665], [0.16, 0.685], [1.56, 0.685],
    [1.74, 0.678], [1.94, 0.642], [2.14, 0.568], [2.34, 0.458], [2.56, 0.342],
    [2.78, 0.268], [3.05, 0.228], [3.34, 0.216], [3.48, 0.218], [3.55, 0.246], [3.6, 0.226],
  ], 160))
  part('liquid', turned([
    [0.14, 0.59], [0.22, 0.625], [1.55, 0.625], [1.9, 0.585],
    [2.26, 0.45], [2.62, 0.275], [2.95, 0.195],
  ], 96))
  // Distortion-free wrap sleeve over the straight barrel
  part('label', sleeve(0.688, 0.34, 1.52))
  // Metallic champagne foil capsule covering top neck + crown
  part('hardware', turned([
    [2.74, 0.285], [2.95, 0.248], [3.26, 0.226], [3.48, 0.23],
    [3.56, 0.256], [3.61, 0.244], [3.62, 0.218],
  ], 128))
  part('trim',
    ring(0.289, 2.71, 2.765, 0.012),
    ring(0.69, 0.14, 0.17, 0.008),
  )
  return group
}

// 7. Crystal Whiskey Decanter
function decanter() {
  const { group, part } = assembly('Crystal Whiskey Decanter')
  const wall = [1.28, 0.72, 0.16, 0.028]
  part('body', bottle([
    [0, 1.18, 0.62, 0.14, 0.015], [0.06, 1.24, 0.68, 0.15, 0.022],
    [0.16, ...wall], [2.12, ...wall],
    [2.22, 1.25, 0.69, 0.17, 0.026], [2.32, 1.12, 0.6, 0.19, 0.02],
    [2.42, 0.82, 0.46, 0.21, 0.012], [2.52, 0.48, 0.42, 0.32, 0],
    [2.74, 0.44, 0.42, 0.36, 0], [2.82, 0.5, 0.48, 0.42, 0],
  ]))
  part('liquid', bottle([
    [0.34, 1.14, 0.58, 0.14, 0.02], [0.42, 1.16, 0.6, 0.14, 0.02],
    [1.82, 1.16, 0.6, 0.14, 0.02], [1.88, 1.13, 0.57, 0.14, 0.018],
  ]))
  part('label', boxPanel(1.94, 1.48, 1.16, 0, 0.752))
  // Heavy faceted architectural crystal/metal stopper
  part('hardware',
    turned([[2.82, 0.34], [2.98, 0.34]], 64),
    block(0.62, 0.42, 2.98, 3.58, 0.045, 0.08),
  )
  part('trim',
    ring(0.495, 2.75, 2.84, 0.018),
    loft([[0.28, 1.284, 0.724, 0.16, 0.028], [0.32, 1.284, 0.724, 0.16, 0.028]], 160, bottleSection, { caps: false }),
  )
  return group
}

// 8. Cosmetic Cream Jar
function creamjar() {
  const { group, part } = assembly('Haute Cosmetic Cream Jar')
  part('body', turned([
    [0, 1.18], [0.02, 1.24], [0.08, 1.3], [0.16, 1.33], [1.24, 1.33],
    [1.32, 1.31], [1.38, 1.24], [1.42, 1.18],
  ], 160))
  part('label', sleeve(1.334, 0.22, 1.18))
  part('trim',
    ring(1.345, 1.35, 1.43, 0.014, 160),
    ring(1.24, 0.0, 0.045, 0.01, 160),
  )
  part('hardware', turned([
    [1.43, 1.32], [1.46, 1.345], [1.9, 1.345], [1.96, 1.32], [2.0, 1.26], [2.02, 1.12],
  ], 160))
  return group
}

// 9. Watch Presentation Box
function watchbox() {
  const { group, part } = assembly('Horology Watch Presentation Box')
  // Wide luxury case with plush angled display stance
  part('body', block(1.72, 1.22, 0, 1.12, 0.032, 0.065))
  part('hardware', block(1.72, 1.22, 1.19, 1.88, 0.036, 0.065))
  // Metallic reveal band + precision push-clasp button
  const clasp = press(roundedRect(0.36, 0.18, 0.05), 0.06, 0.012).translate(0, 1.155, 1.2)
  part('trim',
    block(1.7, 1.2, 1.115, 1.195, 0.01, 0.055),
    block(1.726, 1.226, 0.09, 0.12, 0.004, 0.065),
    clasp,
  )
  // Front & top crest Label Surfaces
  const topPanel = new THREE.PlaneGeometry(2.8, 1.9).rotateX(-Math.PI / 2).translate(0, 1.884, 0)
  part('label',
    boxPanel(2.96, 0.86, 0.56, 0, 1.224),
    topPanel,
  )
  return group
}

// 10. Hardcover Art Book
function artbook() {
  const { group, part } = assembly('Hardcover Collector Art Monograph')
  // Standing architectural hardcover monograph (slightly angled for sculptural presence)
  const coverH = 3.42, coverW = 2.48, spineD = 0.52
  const frontBoard = block(coverW / 2, 0.032, 0, coverH, 0.008, 0.016).translate(0, 0, spineD / 2)
  const backBoard = block(coverW / 2, 0.032, 0, coverH, 0.008, 0.016).translate(0, 0, -spineD / 2)
  const spineWall = block(0.036, spineD / 2 + 0.032, 0, coverH, 0.008, 0.018).translate(-coverW / 2, 0, 0)
  part('body', frontBoard, backBoard, spineWall)
  // Recessed gilded page block
  part('hardware', block(coverW / 2 - 0.06, spineD / 2 - 0.03, 0.06, coverH - 0.06, 0.006, 0.01).translate(0.02, 0, 0))
  // Metallic spine bands + bookmark ribbon tab
  part('trim',
    block(0.044, spineD / 2 + 0.036, 0.42, 0.48, 0.004, 0.012).translate(-coverW / 2, 0, 0),
    block(0.044, spineD / 2 + 0.036, 2.94, 3.0, 0.004, 0.012).translate(-coverW / 2, 0, 0),
  )
  // Distortion-free full front cover + spine Label Surfaces
  const spineLabel = new THREE.PlaneGeometry(spineD * 0.82, coverH * 0.84).rotateY(-Math.PI / 2).translate(-coverW / 2 - 0.039, coverH / 2, 0)
  part('label',
    boxPanel(coverW - 0.14, coverH - 0.14, coverH / 2, 0, spineD / 2 + 0.036),
    spineLabel,
  )
  return group
}

// 11. Boutique Shopping Bag
function shoppingbag() {
  const { group, part } = assembly('Maison Boutique Shopping Bag')
  // Tapered gusseted luxury carrier silhouette
  part('body', bottle([
    [0, 1.48, 0.62, 0.045, 0.01], [0.04, 1.5, 0.64, 0.045, 0.012],
    [1.6, 1.44, 0.56, 0.045, 0.01], [2.78, 1.38, 0.48, 0.045, 0.008],
    [2.84, 1.37, 0.47, 0.04, 0.006],
  ]))
  // Satin braided arch rope handles (front + back)
  const makeHandle = (zSign) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.56, 2.52, zSign * 0.485),
      new THREE.Vector3(-0.52, 3.16, zSign * 0.51),
      new THREE.Vector3(0, 3.48, zSign * 0.52),
      new THREE.Vector3(0.52, 3.16, zSign * 0.51),
      new THREE.Vector3(0.56, 2.52, zSign * 0.485),
    ])
    return new THREE.TubeGeometry(curve, 48, 0.038, 14, false)
  }
  part('hardware', makeHandle(1), makeHandle(-1))
  // Metallic cord eyelets + bottom reinforcement bar
  const eyelets = []
  for (const zSign of [-1, 1]) {
    for (const xSign of [-1, 1]) {
      eyelets.push(
        new THREE.TorusGeometry(0.062, 0.016, 10, 28).translate(xSign * 0.56, 2.52, zSign * 0.492)
      )
    }
  }
  part('trim',
    ...eyelets,
    loft([[0.06, 1.505, 0.645, 0.045, 0.012], [0.1, 1.505, 0.645, 0.045, 0.012]], 160, bottleSection, { caps: false }),
  )
  // Flat front & back Label Surface panels following the gentle taper
  const makeBagFace = (zSign) => {
    const g = new THREE.PlaneGeometry(2.58, 2.16)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i)
      const t = (y + 1.08) / 2.16
      const zDepth = 0.635 - t * 0.145
      pos.setZ(i, zSign * (zDepth + 0.016))
      if (zSign < 0) pos.setX(i, -pos.getX(i))
    }
    g.translate(0, 1.38, 0)
    g.computeVertexNormals()
    return g
  }
  part('label', makeBagFace(1), makeBagFace(-1))
  return group
}

// 12. Stand-Up Coffee / Supplement Pouch
function pouch() {
  const { group, part } = assembly('Stand-Up Specialty Pouch')
  // Soft gusseted stand-up pouch tapering from oval base to crisp heat-sealed top fin
  part('body', bottle([
    [0, 1.18, 0.54, 0.28, 0.04], [0.12, 1.24, 0.58, 0.28, 0.06],
    [0.52, 1.28, 0.56, 0.26, 0.08], [1.35, 1.27, 0.48, 0.24, 0.09],
    [2.18, 1.24, 0.34, 0.18, 0.07], [2.78, 1.22, 0.18, 0.11, 0.04],
    [3.12, 1.21, 0.07, 0.05, 0.015], [3.46, 1.21, 0.045, 0.03, 0.005],
  ]))
  // Matte heat-seal crimp top bar + degassing aroma valve
  const valve = ring(0.14, 0, 0.03, 0.008, 48).rotateX(Math.PI / 2).translate(0, 2.55, 0.305)
  part('hardware', block(1.215, 0.052, 3.16, 3.46, 0.006, 0.012), valve)
  part('trim', block(1.22, 0.056, 3.09, 3.14, 0.005, 0.012))
  // Gently curved front Label Surface conforming cleanly to pouch belly
  const rows = [
    [0.42, 1.06, 0.585], [1.05, 1.06, 0.56], [1.68, 1.04, 0.485], [2.32, 1.02, 0.355], [2.85, 1.0, 0.2],
  ]
  part('label', loft(rows, 44, ([, w, z], u) => {
    const s = (u - 0.5) * 2
    const x = s * w
    const arch = Math.cos(s * Math.PI * 0.42)
    return [x, z * (0.78 + 0.24 * arch) + 0.014, u]
  }, { close: false, caps: false }))
  return group
}

// 13. Architectural Candle Vessel
function candle() {
  const { group, part } = assembly('Architectural Luxury Candle')
  // Thick sculpted ceramic/glass vessel
  part('body', turned([
    [0, 1.04], [0.02, 1.1], [0.09, 1.15], [0.16, 1.165], [2.18, 1.165],
    [2.26, 1.155], [2.32, 1.12], [2.34, 1.02], [2.12, 1.01], [2.1, 0.99],
  ], 160))
  // Smooth soy wax pool recessed inside vessel
  part('liquid', turned([[2.02, 0.98], [2.1, 1.0], [2.12, 0.99]], 128))
  // Braided cotton wick + metallic wick base
  part('hardware',
    turned([[2.11, 0.028], [2.36, 0.024], [2.42, 0.016]], 24),
    ring(0.11, 2.1, 2.13, 0.005, 32),
  )
  // Brushed brass rim & base collar
  part('trim',
    ring(1.175, 2.24, 2.32, 0.014, 160),
    ring(1.12, 0.0, 0.055, 0.01, 160),
  )
  part('label', sleeve(1.169, 0.36, 1.98))
  return group
}

// 14. Flagship Smartphone
function smartphone() {
  const { group, part } = assembly('Flagship Titanium Smartphone', { label: 'Screen Surface' })
  const w = 1.66, h = 3.44, d = 0.16, r = 0.24
  // Machined titanium frame standing cleanly on pedestal
  part('body', press(roundedRect(w, h, r), d, 0.024, 18).translate(0, h / 2 + 0.024, -d / 2))
  // Polished edge bezel + side action/power buttons
  const powerBtn = press(roundedRect(0.032, 0.38, 0.012), 0.04, 0.005, 4).translate(w / 2 + 0.02, 2.25, -0.02)
  const volUp = press(roundedRect(0.032, 0.26, 0.012), 0.04, 0.005, 4).translate(-w / 2 - 0.02, 2.48, -0.02)
  const volDn = press(roundedRect(0.032, 0.26, 0.012), 0.04, 0.005, 4).translate(-w / 2 - 0.02, 2.14, -0.02)
  part('trim',
    press(roundedRect(w + 0.018, h + 0.018, r + 0.01), d * 0.45, 0.01, 18).translate(0, h / 2 + 0.024, -d * 0.225),
    powerBtn, volUp, volDn,
  )
  // Rear triple-lens Pro camera plateau + sapphire lens barrels
  const island = press(roundedRect(0.76, 0.78, 0.16), 0.06, 0.014, 10).translate(-0.34, 2.9, -d / 2 - 0.07)
  const lenses = [
    [-0.52, 3.08], [-0.52, 2.72], [-0.18, 2.9],
  ].map(([lx, ly]) => ring(0.145, 0, 0.05, 0.012, 48).rotateX(-Math.PI / 2).translate(lx, ly, -d / 2 - 0.085))
  const dynamicIsland = press(roundedRect(0.42, 0.11, 0.05), 0.006, 0.002, 8).translate(0, 3.24, d / 2 + 0.029)
  part('hardware', island, ...lenses, dynamicIsland)

  // Distortion-free edge-to-edge OLED Screen Surface
  const screen = new THREE.ShapeGeometry(roundedRect(w - 0.12, h - 0.12, r - 0.05), 18)
  const { position, uv } = screen.attributes
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, 0.5 + position.getX(i) / (w - 0.12), 0.5 + position.getY(i) / (h - 0.12))
  }
  screen.translate(0, h / 2 + 0.024, d / 2 + 0.028)
  part('label', screen)
  return group
}

// 15. Executive Laptop
function laptop() {
  const { group, part } = assembly('Executive Unibody Laptop', { label: 'Screen Surface' })
  const baseW = 3.56, baseD = 2.42, baseH = 0.11
  const lidTilt = -0.26 // ~105 degree executive open angle

  // Precision milled unibody base deck + hinged display lid
  const deck = block(baseW / 2, baseD / 2, 0, baseH, 0.018, 0.095)
  const lid = press(roundedRect(baseW - 0.04, 2.26, 0.09), 0.065, 0.012, 12)
    .translate(0, 1.13, -0.032)
    .rotateX(lidTilt)
    .translate(0, baseH + 0.02, -baseD / 2 + 0.08)
  part('body', deck, lid)

  // Keyboard well + glass haptic trackpad + precision rubber feet
  const kbWell = block(1.48, 0.58, baseH - 0.002, baseH + 0.018, 0.006, 0.035).translate(0, 0, -0.26)
  const trackpad = block(0.62, 0.38, baseH - 0.002, baseH + 0.012, 0.004, 0.035).translate(0, 0, 0.68)
  const hinge = ring(0.052, -1.12, 1.12, 0.012, 32).rotateZ(Math.PI / 2).translate(0, baseH + 0.02, -baseD / 2 + 0.08)
  // Individual keycap rows for realistic macro studio reflections
  const keys = []
  for (let row = 0; row < 5; row++) {
    const cols = row === 4 ? 7 : 13
    const kw = (2.82 / cols) - 0.03
    for (let col = 0; col < cols; col++) {
      const kx = -1.41 + (col + 0.5) * (2.82 / cols)
      const kz = -0.74 + row * 0.225
      keys.push(new THREE.BoxGeometry(kw, 0.022, 0.18).translate(kx, baseH + 0.02, kz))
    }
  }
  part('hardware', kbWell, trackpad, hinge, ...keys)

  // Chamfered thumb-notch & perimeter bezel accent
  const screenBezel = press(roundedRect(baseW - 0.1, 2.2, 0.075), 0.01, 0.004, 12)
    .translate(0, 1.13, 0.036)
    .rotateX(lidTilt)
    .translate(0, baseH + 0.02, -baseD / 2 + 0.08)
  part('trim', screenBezel)

  // Distortion-free 16:10 Retina Display Screen Surface
  const screen = new THREE.PlaneGeometry(baseW - 0.24, 2.02)
    .translate(0, 1.14, 0.054)
    .rotateX(lidTilt)
    .translate(0, baseH + 0.02, -baseD / 2 + 0.08)
  part('label', screen)
  return group
}

// ============================================================================
// +15 NEW HIGH-CRAFT LUXURY 3D PBR MODELS (30 TOTAL)
// ============================================================================

// Helper: planar rounded disc or shape with clean normalized [0,1] UVs
function normalizedShapeFace(shape, width, height, curveSegments = 18) {
  const geom = new THREE.ShapeGeometry(shape, curveSegments)
  const { position, uv } = geom.attributes
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, 0.5 + position.getX(i) / width, 0.5 + position.getY(i) / height)
  }
  return geom
}

// 16. Chrono Watch (Luxury timepiece case, lugs, crown, pushers & dial face)
function chronowatch() {
  const { group, part } = assembly('Haute Horology Chrono Watch', { label: 'Dial Face' })
  const cy = 1.62
  const tilt = -0.22
  const orient = g => g.rotateX(tilt).translate(0, cy, 0)

  // Sculpted watch case barrel & stepped caseback
  const caseBarrel = turned([
    [-0.22, 0.92], [-0.18, 1.04], [-0.1, 1.1], [0.1, 1.1], [0.16, 1.04], [0.18, 0.98],
  ], 128).rotateX(Math.PI / 2)
  // 4 tapered sculpted lugs (top/bottom, left/right)
  const lugs = []
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      lugs.push(
        press(roundedRect(0.24, 0.58, 0.07), 0.22, 0.025, 8)
          .translate(sx * 0.66, sy * 1.14, -0.14)
      )
    }
  }
  part('body', orient(caseBarrel), ...lugs.map(orient))

  // Fluted chamfered bezel ring + winding crown + 2 chrono pushers
  const bezel = new THREE.TorusGeometry(0.98, 0.095, 24, 96).translate(0, 0, 0.16)
  const rehaut = new THREE.TorusGeometry(0.90, 0.032, 16, 80).translate(0, 0, 0.18)
  const crown = fluted(0.145, 0, 0.19, 28, 0.012).rotateZ(-Math.PI / 2).translate(1.07, 0, 0.01)
  const crownGuard = press(roundedRect(0.14, 0.44, 0.05), 0.18, 0.018, 6).translate(1.08, 0, -0.09)
  const pusherTop = turned([[0, 0.075], [0.13, 0.075], [0.16, 0.095], [0.19, 0.088]], 36)
    .rotateZ(-Math.PI / 2 + 0.52).translate(0.93, 0.54, 0.01)
  const pusherBot = turned([[0, 0.075], [0.13, 0.075], [0.16, 0.095], [0.19, 0.088]], 36)
    .rotateZ(-Math.PI / 2 - 0.52).translate(0.93, -0.54, 0.01)
  // 12 precision applied baton hour indices + center hands boss
  const markers = []
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU
    const isQuarter = i % 3 === 0
    const len = isQuarter ? 0.15 : 0.10
    const w = isQuarter ? 0.038 : 0.022
    markers.push(
      new THREE.BoxGeometry(w, len, 0.024)
        .translate(0, 0.77, 0.19)
        .rotateZ(-a)
    )
  }
  const hourHand = new THREE.BoxGeometry(0.042, 0.44, 0.018).translate(0, 0.18, 0.215).rotateZ(0.62)
  const minHand = new THREE.BoxGeometry(0.03, 0.64, 0.018).translate(0, 0.28, 0.228).rotateZ(-0.98)
  const centerPin = ring(0.052, 0, 0.045, 0.01, 28).rotateX(Math.PI / 2).translate(0, 0, 0.205)
  part('trim', orient(bezel), orient(rehaut), orient(crown), orient(crownGuard),
    orient(pusherTop), orient(pusherBot), ...markers.map(orient), orient(hourHand), orient(minHand), orient(centerPin))

  // Architectural watch bracelet / curved strap display loop resting firmly on y = 0
  const strapLinks = []
  const strapSteps = 18
  for (let i = 0; i < strapSteps; i++) {
    const t = i / (strapSteps - 1)
    const theta = -Math.PI * 0.42 + t * Math.PI * 1.84
    const rx = 0.62
    const ry = 1.18
    const yPos = 1.48 + Math.sin(theta) * ry
    const zPos = -0.68 + Math.cos(theta) * rx
    if (zPos > 0.15 && Math.abs(yPos - cy) < 1.05) continue
    const link = new THREE.BoxGeometry(1.06, 0.24, 0.14)
      .rotateX(-theta + Math.PI / 2)
      .translate(0, Math.max(0.11, yPos), zPos)
    strapLinks.push(link)
  }
  // Sculpted display cushion plinth keeping watch firmly grounded at y = 0
  const standBase = block(0.88, 0.68, 0, 0.22, 0.022, 0.08).translate(0, 0, -0.35)
  const standNeck = block(0.46, 0.24, 0.18, 1.08, 0.018, 0.05).translate(0, 0, -0.45)
  part('hardware', standBase, standNeck, ...strapLinks)

  // Clean distortion-free circular Dial Face (normalized [0,1] UVs)
  const dial = new THREE.CircleGeometry(0.90, 96)
  const { position, uv } = dial.attributes
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, 0.5 + position.getX(i) / 1.80, 0.5 + position.getY(i) / 1.80)
  }
  dial.translate(0, 0, 0.175)
  part('label', orient(dial))
  return group
}

// 17. Dropper Vial (Laboratory essence glass ampoule)
function droppervial() {
  const { group, part } = assembly('Laboratory Essence Dropper Vial')
  part('body', turned([
    [0, 0.45], [0.02, 0.50], [0.08, 0.54], [0.16, 0.55], [1.96, 0.55],
    [2.05, 0.54], [2.14, 0.49], [2.22, 0.39], [2.28, 0.28], [2.42, 0.28],
  ], 144))
  part('liquid',
    turned([
      [0.14, 0.45], [0.20, 0.48], [1.78, 0.48], [1.84, 0.46], [1.86, 0.42],
    ], 96),
    turned([[0.28, 0.048], [2.35, 0.055]], 32),
  )
  part('label', sleeve(0.554, 0.22, 1.88))
  part('trim',
    ring(0.365, 2.34, 2.42, 0.012, 96),
    ring(0.34, 2.86, 2.91, 0.01, 96),
    ring(0.24, 2.90, 2.94, 0.01, 96),
  )
  part('hardware', fluted(0.355, 2.41, 2.87, 56, 0.011))
  part('bulb', turned([
    [2.93, 0.215], [3.02, 0.205], [3.26, 0.198], [3.40, 0.185],
    [3.50, 0.155], [3.56, 0.11], [3.59, 0.055], [3.60, 0.01],
  ], 96))
  return group
}

// 18. Lipstick Tube (Gold/obsidian luxury cosmetic cylinder with angled bullet)
function lipstick() {
  const { group, part } = assembly('Haute Couture Lipstick Tube')
  // Weighted cylindrical outer base case
  part('body', turned([
    [0, 0.50], [0.02, 0.55], [0.07, 0.585], [0.14, 0.59], [1.66, 0.59],
    [1.70, 0.58], [1.72, 0.54],
  ], 144))
  // Polished gold reveal collar + inner twist swivel turret
  part('trim',
    ring(0.596, 0.0, 0.07, 0.012, 144),
    ring(0.598, 1.66, 1.79, 0.014, 144),
    turned([
      [1.78, 0.47], [1.82, 0.495], [2.62, 0.495], [2.68, 0.485], [2.72, 0.45],
    ], 128),
    ring(0.504, 2.58, 2.66, 0.01, 128),
  )
  // Sculpted angled teardrop lipstick bullet emerging from turret
  const bulletRows = [
    [2.68, 0.415], [2.95, 0.415], [3.12, 0.405],
    [3.28, 0.375], [3.42, 0.315], [3.54, 0.21], [3.60, 0.04],
  ]
  const bullet = loft(bulletRows, 96, ([, r], u) => {
    const a = TAU * (u - 0.5)
    return [Math.sin(a) * r, Math.cos(a) * r, u]
  })
  // Adjust bullet vertex Y for clean diagonal couture tip cut
  const bPos = bullet.attributes.position
  for (let i = 0; i < bPos.count; i++) {
    const y = bPos.getY(i)
    const z = bPos.getZ(i)
    if (y > 3.04) {
      const k = (y - 3.04) / 0.56
      bPos.setY(i, y - z * k * 0.58)
    }
  }
  bullet.computeVertexNormals()
  part('hardware', bullet)
  part('label', sleeve(0.594, 0.16, 1.58))
  return group
}

// 19. Lotion Pump (Tall luxury skincare dispenser bottle)
function lotionpump() {
  const { group, part } = assembly('Luxury Skincare Lotion Pump')
  part('body', turned([
    [0, 0.62], [0.02, 0.68], [0.09, 0.725], [0.18, 0.735], [2.28, 0.735],
    [2.36, 0.72], [2.44, 0.66], [2.52, 0.54], [2.58, 0.38], [2.66, 0.36],
  ], 160))
  part('label', sleeve(0.739, 0.22, 2.18))
  part('trim',
    ring(0.742, 0.0, 0.05, 0.01, 144),
    ring(0.415, 2.58, 2.86, 0.016, 128),
    ring(0.24, 2.85, 3.02, 0.01, 96),
  )
  // Dispenser actuator head + sculpted horizontal nozzle beak pointing forward (+Z)
  const head = turned([
    [3.01, 0.31], [3.04, 0.335], [3.46, 0.335], [3.51, 0.315], [3.55, 0.24], [3.56, 0.04],
  ], 128)
  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 3.30, 0.24),
    new THREE.Vector3(0, 3.30, 0.66),
    new THREE.Vector3(0, 3.24, 0.94),
    new THREE.Vector3(0, 3.12, 1.04),
  ])
  const spout = new THREE.TubeGeometry(spoutCurve, 32, 0.092, 24, false)
  const spoutTip = ring(0.092, 0, 0.04, 0.008, 32).translate(0, 3.08, 1.04)
  part('hardware', head, spout, spoutTip)
  return group
}

// 20. Spirits Bottle (Heavy-base architectural whiskey / reserve wine bottle)
function spiritsbottle() {
  const { group, part } = assembly('Reserve Heavy-Base Spirits Bottle')
  part('body', turned([
    [0, 0.74], [0.03, 0.80], [0.10, 0.84], [0.22, 0.855], [2.16, 0.855],
    [2.28, 0.84], [2.42, 0.76], [2.56, 0.58], [2.66, 0.37], [2.74, 0.31],
    [3.18, 0.30], [3.23, 0.345], [3.29, 0.345], [3.32, 0.30],
  ], 160))
  part('liquid', turned([
    [0.34, 0.75], [0.42, 0.78], [2.12, 0.78], [2.24, 0.73], [2.36, 0.62],
  ], 112))
  part('label', sleeve(0.859, 0.44, 1.98))
  // Heavy T-bar wood/metal closure + inner cork
  part('hardware',
    turned([[2.86, 0.24], [3.32, 0.25]], 64),
    turned([[3.31, 0.41], [3.34, 0.44], [3.56, 0.44], [3.60, 0.40], [3.62, 0.28]], 128),
  )
  part('trim',
    ring(0.862, 0.24, 0.29, 0.01, 144),
    ring(0.325, 2.74, 2.86, 0.012, 112),
    ring(0.446, 3.31, 3.37, 0.01, 112),
  )
  return group
}

// 21. Reed Diffuser (Architectural glass fragrance vessel with fanned reeds)
function reeddiffuser() {
  const { group, part } = assembly('Architectural Reed Diffuser')
  part('body', turned([
    [0, 0.78], [0.03, 0.86], [0.12, 0.91], [0.24, 0.92], [1.62, 0.92],
    [1.76, 0.89], [1.90, 0.78], [2.00, 0.56], [2.06, 0.38], [2.18, 0.36],
  ], 160))
  part('liquid', turned([
    [0.18, 0.82], [0.26, 0.84], [1.50, 0.84], [1.58, 0.81],
  ], 112))
  part('label', sleeve(0.924, 0.34, 1.52))
  part('trim',
    ring(0.425, 2.02, 2.24, 0.016, 128),
    ring(0.87, 0.0, 0.055, 0.01, 144),
  )
  // 7 sculptural fanned aroma reeds rising gracefully from the collar
  const reedSpecs = [
    [0, 0, 0, 0, 3.60],
    [-0.08, 0.04, 0.22, 0.06, 3.54],
    [0.09, 0.05, -0.24, 0.08, 3.56],
    [-0.10, -0.06, 0.32, -0.14, 3.46],
    [0.11, -0.05, -0.30, -0.12, 3.48],
    [-0.04, 0.09, 0.12, 0.24, 3.50],
    [0.05, -0.09, -0.14, -0.24, 3.44],
  ]
  const reeds = reedSpecs.map(([ox, oz, rz, rx, topY]) => {
    const h = topY - 1.35
    return new THREE.CylinderGeometry(0.024, 0.026, h, 16)
      .translate(0, h / 2, 0)
      .rotateZ(rz)
      .rotateX(rx)
      .translate(ox, 1.35, oz)
  })
  part('hardware', ...reeds)
  return group
}

// 22. Coffee Tin (Matte metallic cylindrical canister with airtight lid)
function coffeetin() {
  const { group, part } = assembly('Artisan Metallic Coffee Tin')
  part('body', turned([
    [0.05, 0.92], [0.09, 0.98], [0.16, 0.99], [2.66, 0.99], [2.72, 0.97], [2.74, 0.94],
  ], 160))
  part('label', sleeve(0.994, 0.24, 2.52))
  part('hardware',
    turned([
      [2.76, 1.00], [2.80, 1.025], [3.14, 1.025], [3.18, 1.00],
      [3.20, 0.93], [3.16, 0.88], [3.14, 0.05],
    ], 160),
    ring(0.28, 3.16, 3.30, 0.022, 96),
  )
  part('trim',
    ring(1.005, 0.0, 0.085, 0.015, 160),
    ring(1.01, 2.71, 2.77, 0.012, 160),
    ring(1.032, 3.11, 3.17, 0.012, 160),
  )
  return group
}

// 23. Cylinder Tube (Telescopic luxury packaging canister)
function cylindertube() {
  const { group, part } = assembly('Telescopic Luxury Cylinder Tube')
  // Lower rigid paperboard barrel
  part('body', turned([
    [0, 0.78], [0.03, 0.825], [0.08, 0.835], [2.42, 0.835], [2.45, 0.82], [2.46, 0.79],
  ], 160))
  // Recessed inner metallic neck reveal + bottom foil band
  part('trim',
    turned([[2.44, 0.795], [2.66, 0.795]], 144),
    ring(0.84, 0.0, 0.055, 0.01, 160),
    ring(0.842, 2.41, 2.455, 0.008, 160),
  )
  // Upper telescopic slip lid
  part('hardware', turned([
    [2.64, 0.815], [2.67, 0.838], [3.50, 0.838], [3.56, 0.82], [3.59, 0.76], [3.60, 0.08],
  ], 160))
  part('label', sleeve(0.839, 0.18, 2.34))
  return group
}

// 24. Supplement Jar (Wide-mouth dark amber/obsidian apothecary jar)
function supplementjar() {
  const { group, part } = assembly('Apothecary Supplement Jar')
  part('body', turned([
    [0, 0.86], [0.03, 0.93], [0.11, 0.97], [0.20, 0.98], [2.08, 0.98],
    [2.20, 0.96], [2.32, 0.89], [2.40, 0.80], [2.50, 0.78],
  ], 160))
  part('label', sleeve(0.984, 0.24, 1.98))
  part('trim',
    ring(0.82, 2.40, 2.48, 0.014, 144),
    ring(0.865, 3.04, 3.10, 0.014, 144),
  )
  part('hardware',
    fluted(0.855, 2.47, 3.05, 80, 0.014),
    turned([[3.04, 0.85], [3.10, 0.82], [3.12, 0.72]], 128),
  )
  return group
}

// 25. Glass Plaque (Beveled executive crystal award monolith on plinth base)
function glassplaque() {
  const { group, part } = assembly('Executive Beveled Crystal Plaque', { label: 'Engraved Face' })
  // Heavy architectural plinth base
  part('hardware', block(1.42, 0.56, 0, 0.42, 0.032, 0.05))
  // Precision mounting channel + 2 brushed corner accent studs
  const studL = ring(0.068, 0, 0.34, 0.012, 36).rotateX(Math.PI / 2).translate(-0.88, 0.76, -0.17)
  const studR = ring(0.068, 0, 0.34, 0.012, 36).rotateX(Math.PI / 2).translate(0.88, 0.76, -0.17)
  part('trim',
    block(1.26, 0.24, 0.40, 0.54, 0.014, 0.03),
    block(1.426, 0.566, 0.06, 0.095, 0.004, 0.05),
    studL, studR,
  )
  // Thick beveled optical crystal award monolith
  const slab = press(roundedRect(2.36, 2.86, 0.08), 0.20, 0.062, 12)
    .translate(0, 1.97, -0.10)
  part('body', slab)
  // Flat distortion-free engraved/printed front face
  const face = new THREE.PlaneGeometry(2.12, 2.58).translate(0, 1.97, 0.165)
  part('label', face)
  return group
}

// 26. Ultrawide Display (Curved 21:9 studio monitor on CNC stand)
function ultrawide() {
  const { group, part } = assembly('Curved 21:9 Studio Ultrawide Display', { label: 'Screen Surface' })
  const spanW = 4.24
  const screenH = 1.78
  const y0 = 0.88
  const y1 = y0 + screenH
  const curveR = 7.2
  const segs = 64

  const arcPoint = (u, rOffset = 0) => {
    const theta = (u - 0.5) * (spanW / curveR)
    const r = curveR + rOffset
    return [Math.sin(theta) * r, curveR - Math.cos(theta) * r]
  }

  // Curved rear unibody aluminum shell (outward -Z normals) + front backing (+Z normals)
  const shellRows = [
    [y0 - 0.07, 0.10], [y0 - 0.02, 0.16], [y0 + 0.08, 0.20],
    [y1 - 0.08, 0.20], [y1 + 0.02, 0.16], [y1 + 0.07, 0.10],
  ]
  const backShell = loft(shellRows, segs, ([, backOff], u) => {
    const rev = 1 - u
    const [x, z] = arcPoint(rev, 0)
    const edgeTaper = Math.cos((rev - 0.5) * Math.PI)
    return [x, z - backOff * (0.45 + 0.55 * edgeTaper), u]
  }, { close: false, caps: false })
  const frontBacking = loft([[y0 - 0.07, 0], [y1 + 0.07, 0]], segs, (_, u) => {
    const [x, z] = arcPoint(u, 0)
    return [x, z - 0.012, u]
  }, { close: false, caps: false })
  const topCap = loft([[y1 + 0.07, -0.012], [y1 + 0.071, -0.10]], segs, ([, dz], u) => {
    const [x, z] = arcPoint(u, 0)
    return [x, z + dz, u]
  }, { close: false, caps: false })
  const botCap = loft([[y0 - 0.071, -0.10], [y0 - 0.07, -0.012]], segs, ([, dz], u) => {
    const [x, z] = arcPoint(u, 0)
    return [x, z + dz, u]
  }, { close: false, caps: false })
  part('body', backShell, frontBacking, topCap, botCap)

  // Slim metallic curved bezel bars (top, bottom, left, right)
  const bezelTop = loft([[y1 + 0.01, 0], [y1 + 0.065, 0]], segs, (_, u) => {
    const [x, z] = arcPoint(u, 0.015)
    return [x, z, u]
  }, { close: false, caps: false })
  const bezelBot = loft([[y0 - 0.08, 0], [y0 - 0.005, 0]], segs, (_, u) => {
    const [x, z] = arcPoint(u, 0.015)
    return [x, z, u]
  }, { close: false, caps: false })
  const sideL = new THREE.BoxGeometry(0.055, screenH + 0.14, 0.09).translate(-spanW / 2 - 0.01, (y0 + y1) / 2, 0.27)
  const sideR = new THREE.BoxGeometry(0.055, screenH + 0.14, 0.09).translate(spanW / 2 + 0.01, (y0 + y1) / 2, 0.27)
  part('trim', bezelTop, bezelBot, sideL, sideR)

  // CNC weighted base plate + swept rear stand spine + VESA hub
  const foot = block(1.16, 0.62, 0, 0.085, 0.018, 0.06).translate(0, 0, -0.05)
  const spine = block(0.24, 0.08, 0.06, 1.88, 0.015, 0.03).rotateX(0.14).translate(0, 0, -0.44)
  const hub = block(0.44, 0.16, 1.46, 2.02, 0.02, 0.05).translate(0, 0, -0.22)
  part('hardware', foot, spine, hub)

  // Curved 21:9 OLED Screen Surface with exact arc-length [0,1] UVs
  const screen = loft([[y0 + 0.01, 0], [y1 - 0.01, 0]], segs, (_, u) => {
    const [x, z] = arcPoint(u, 0.028)
    return [x, z, u]
  }, { close: false, caps: false })
  part('label', screen)
  return group
}

// 27. Pro Tablet (Ultra-thin aluminum slate screen with docked stylus)
function protablet() {
  const { group, part } = assembly('Ultra-Thin Pro Studio Tablet', { label: 'Screen Surface' })
  const w = 3.24, h = 2.34, d = 0.105, r = 0.16
  const tilt = -0.16
  const cy = h / 2 + 0.08
  const place = g => g.rotateX(tilt).translate(0, cy, 0)

  // Unibody aluminum slate body
  part('body', place(press(roundedRect(w, h, r), d, 0.016, 16).translate(0, 0, -d / 2)))

  // Diamond-cut perimeter trim + docked magnetic stylus on top edge
  const rim = press(roundedRect(w + 0.014, h + 0.014, r + 0.008), d * 0.42, 0.008, 16)
    .translate(0, 0, -d * 0.21)
  const stylus = turned([[0, 0.036], [0.10, 0.052], [1.76, 0.052], [1.84, 0.044]], 32)
    .rotateZ(Math.PI / 2).translate(0.92, h / 2 + 0.068, 0)
  const volBtns = press(roundedRect(0.32, 0.024, 0.01), 0.032, 0.004, 4).translate(1.12, h / 2 + 0.016, -0.016)
  part('trim', place(rim), place(stylus), place(volBtns))

  // Rear Pro camera plateau + minimalist floating studio kickstand resting on y = 0
  const camIsland = place(press(roundedRect(0.42, 0.42, 0.09), 0.04, 0.008, 8).translate(-1.26, 0.84, -d / 2 - 0.045))
  const lens1 = place(ring(0.095, 0, 0.038, 0.008, 36).rotateX(-Math.PI / 2).translate(-1.35, 0.93, -d / 2 - 0.055))
  const lens2 = place(ring(0.095, 0, 0.038, 0.008, 36).rotateX(-Math.PI / 2).translate(-1.17, 0.75, -d / 2 - 0.055))
  const kickFoot = block(1.08, 0.34, 0, 0.06, 0.012, 0.04).translate(0, 0, -0.44)
  const kickArm = block(0.86, 0.04, 0.04, 1.15, 0.008, 0.02).rotateX(0.38).translate(0, 0, -0.58)
  part('hardware', camIsland, lens1, lens2, kickFoot, kickArm)

  // Clean edge-to-edge Liquid Retina Screen Surface
  const screen = normalizedShapeFace(roundedRect(w - 0.18, h - 0.18, r - 0.05), w - 0.18, h - 0.18, 16)
    .translate(0, 0, d / 2 + 0.020)
  part('label', place(screen))
  return group
}

// 28. Studio Speaker (Brushed acoustic architectural cylinder / monolith)
function studiospeaker() {
  const { group, part } = assembly('Architectural Acoustic Studio Speaker')
  // Acoustic textile/brushed cylinder monolith
  part('body', turned([
    [0.14, 0.86], [0.18, 0.93], [0.26, 0.95], [2.82, 0.95], [2.90, 0.93], [2.96, 0.86], [2.98, 0.78],
  ], 160))
  // Heavy isolation plinth base + top milled aluminum control halo
  part('trim',
    turned([[0, 0.80], [0.02, 0.84], [0.13, 0.84], [0.16, 0.82]], 144),
    ring(0.956, 0.18, 0.24, 0.012, 160),
    ring(0.954, 2.86, 2.94, 0.016, 160),
    ring(0.68, 2.96, 3.01, 0.012, 128),
  )
  // Recessed top capacitive touch control glass disc + precision acoustic tweeter rings
  part('hardware',
    turned([[2.95, 0.65], [3.00, 0.64], [3.01, 0.04]], 128),
    ring(0.18, 2.99, 3.025, 0.008, 64),
    ring(0.958, 2.48, 2.52, 0.008, 160),
    ring(0.958, 0.42, 0.46, 0.008, 160),
  )
  // Full-wrap acoustic grille Label Surface
  part('label', sleeve(0.954, 0.50, 2.44))
  return group
}

// 29. VIP Card Case (Rigid luxury magnetic presentation folio box)
function vipcardcase() {
  const { group, part } = assembly('VIP Magnetic Presentation Folio Case')
  const w = 3.24, h = 2.26, d = 0.46
  // Standing architectural rigid presentation folio (front & back slabs + spine)
  part('body',
    block(w / 2, d / 2, 0, h, 0.022, 0.06),
  )
  // Recessed magnetic flap fold reveal & inner metallic lining frame
  part('hardware',
    block(w / 2 - 0.03, d / 2 - 0.04, 0.05, h - 0.05, 0.012, 0.04).translate(0.05, 0, 0),
  )
  // Contrasting metallic foil trim reveal band + magnetic front clasp tab
  const clasp = press(roundedRect(0.38, 0.18, 0.05), 0.04, 0.01, 8).translate(w / 2 - 0.34, h / 2, d / 2 + 0.01)
  part('trim',
    block(w / 2 + 0.008, 0.028, 0.14, h - 0.14, 0.006, 0.02).translate(0, 0, d / 2 - 0.02),
    block(w / 2 + 0.006, d / 2 + 0.006, 0.08, 0.115, 0.004, 0.055),
    clasp,
  )
  // Crisp flat front & back folio cover Label Surfaces
  part('label',
    boxPanel(w - 0.18, h - 0.18, h / 2, 0, d / 2 + 0.006),
    boxPanel(w - 0.18, h - 0.18, h / 2, Math.PI, d / 2 + 0.006),
  )
  return group
}

// 30. Boutique Tag (Thick foil-rimmed apparel hang-tag with brass grommet & cord)
function boutiquetag() {
  const { group, part } = assembly('Maison Foil-Rimmed Boutique Tag')
  const w = 1.88, h = 2.94, d = 0.088, r = 0.14
  const cy = h / 2 + 0.02
  // Thick luxury cotton-board tag slab
  part('body', press(roundedRect(w, h, r), d, 0.016, 12).translate(0, cy, -d / 2))
  // Metallic foil perimeter bevel edge + front & back brass eyelet grommets
  const grommetF = new THREE.TorusGeometry(0.115, 0.028, 14, 48).translate(0, 2.64, d / 2 + 0.016)
  const grommetB = new THREE.TorusGeometry(0.115, 0.028, 14, 48).translate(0, 2.64, -d / 2 - 0.016)
  const grommetHole = ring(0.092, -d / 2 - 0.018, d / 2 + 0.018, 0.008, 40).rotateX(Math.PI / 2).translate(0, 2.64, 0)
  part('trim',
    press(roundedRect(w + 0.024, h + 0.024, r + 0.012), d * 0.42, 0.009, 12).translate(0, cy, -d * 0.21),
    grommetF, grommetB, grommetHole,
  )
  // Braided satin hanging cord loop arching gracefully through the eyelet + cord lock bead
  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 2.64, 0.06),
    new THREE.Vector3(-0.22, 3.12, 0.03),
    new THREE.Vector3(0, 3.58, 0),
    new THREE.Vector3(0.22, 3.12, -0.03),
    new THREE.Vector3(0, 2.64, -0.06),
  ])
  const cord = new THREE.TubeGeometry(cordCurve, 56, 0.026, 14, false)
  const lockBead = ring(0.068, 3.00, 3.12, 0.016, 36)
  part('hardware', cord, lockBead)
  // Front & back hang-tag print faces with exact [0,1] UVs
  const frontFace = normalizedShapeFace(roundedRect(w - 0.14, h - 0.14, r - 0.04), w - 0.14, h - 0.14, 12)
    .translate(0, cy, d / 2 + 0.020)
  const backFace = normalizedShapeFace(roundedRect(w - 0.14, h - 0.14, r - 0.04), w - 0.14, h - 0.14, 12)
    .rotateY(Math.PI)
    .translate(0, cy, -d / 2 - 0.020)
  part('label', frontFace, backFace)
  return group
}

const models = {
  perfume, serum, can, box, card,
  champagne, decanter, creamjar, watchbox, artbook,
  shoppingbag, pouch, candle, smartphone, laptop,
  chronowatch, droppervial, lipstick, lotionpump, spiritsbottle,
  reeddiffuser, coffeetin, cylindertube, supplementjar, glassplaque,
  ultrawide, protablet, studiospeaker, vipcardcase, boutiquetag,
}

export function createProduct(id = 'perfume') {
  if (!Object.hasOwn(models, id)) throw new Error('Unknown product type.')
  return models[id]()
}
