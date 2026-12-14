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
function assembly(name) {
  const group = new THREE.Group()
  group.name = name
  function part(id, ...shapes) {
    for (const shape of shapes) {
      if (!shape.index) shape.setIndex(Array.from({ length: shape.attributes.position.count }, (_, i) => i))
    }
    const geometry = shapes.length === 1 ? shapes[0] : mergeGeometries(shapes)
    if (shapes.length > 1) shapes.forEach(shape => shape.dispose())
    const mesh = new THREE.Mesh(geometry, new THREE.MeshPhysicalMaterial())
    mesh.name = partNames[id]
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
  const height = Math.max(...heights) - bottom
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
      const radiusX = Math.abs(positions[(end * stride + segments * 0.75) * 3])
      const radiusZ = Math.abs(positions[(end * stride + segments * 0.5) * 3 + 2])
      // A separate perimeter gives the end faces crisp machined edges.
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

// Smooth ridges with a short run-out above and below the milled area.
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

// One quadrant of a radiused rectangle, moving from the broad front to
// the narrow side. A shallow crown on the glass bends softbox reflections.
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

function perfume() {
  const { group, part } = assembly('Haute Perfume Flacon')
  const wall = [1.25, 0.64, 0.234, 0.05]
  part('body', bottle([
    [0, 1.118, 0.524, 0.19, 0.032],
    [0.009, 1.154, 0.554, 0.21, 0.035],
    [0.032, 1.19, 0.585, 0.217, 0.038],
    [0.067, 1.22, 0.614, 0.22, 0.043],
    [0.108, 1.242, 0.634, 0.23, 0.046],
    [0.155, ...wall], [0.19, ...wall], [2.25, ...wall], [2.285, ...wall],
    [2.332, 1.246, 0.636, 0.238, 0.049],
    [2.37, 1.232, 0.622, 0.24, 0.047],
    [2.411, 1.209, 0.601, 0.242, 0.044],
    [2.457, 1.158, 0.556, 0.243, 0.04],
    [2.482, 1.11, 0.526, 0.246, 0.033],
    [2.497, 1.04, 0.498, 0.248, 0.03],
    [2.503, 0.928, 0.464, 0.28, 0.015],
    [2.508, 0.58, 0.435, 0.395, 0],
  ]))
  part('liquid', bottle([
    [0.202, 0.904, 0.385, 0.193, 0.03],
    [0.212, 1.026, 0.444, 0.207, 0.033],
    [0.239, 1.094, 0.481, 0.222, 0.037],
    [0.28, 1.129, 0.51, 0.218, 0.041],
    [0.34, 1.144, 0.52, 0.212, 0.045],
    [0.42, 1.148, 0.524, 0.21, 0.045],
    [2.176, 1.148, 0.524, 0.21, 0.045],
    [2.223, 1.143, 0.521, 0.217, 0.045],
    [2.265, 1.126, 0.511, 0.219, 0.045],
    [2.284, 1.113, 0.505, 0.219, 0.044],
    [2.279, 1.103, 0.496, 0.215, 0.042],
  ]))

  // Match the glass tessellation exactly, with a slight surface offset.
  // Map by length along the face to keep art proportions at the corners.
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

  part('hardware',
    fluted(0.645, 2.825, 3.536, 88, 0.017),
    ring(0.629, 3.551, 3.6, 0.022),
    ring(0.436, 2.572, 2.602),
  )
  part('trim',
    // Rolled neck flange, two-step atomizer collar and turned cap bands.
    ring(0.493, 2.501, 2.577, 0.022),
    turned([[2.593, 0.41], [2.607, 0.438], [2.624, 0.441], [2.718, 0.441],
      [2.731, 0.449], [2.742, 0.505], [2.751, 0.519], [2.775, 0.519]]),
    ring(0.647, 2.759, 2.837, 0.017),
    ring(0.642, 3.53, 3.561, 0.009),
    // Fine inlay following the bevel of the glass heel.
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

function roundedRect(width, height, radius) {
  const w = width / 2, h = height / 2, r = radius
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
    uv.setXY(i, (position.getX(i) - min.x) / (max.x - min.x), (position.getY(i) - min.y) / (max.y - min.y))
  }
  return shape3D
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
    // Open rolled seam around a recessed lid.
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
    // A stamped annular groove, pull ring, rivet and breakaway score.
    turned([[3.529, 0.685], [3.548, 0.714], [3.556, 0.699], [3.551, 0.676],
      [3.539, 0.651], [3.537, 0.63], [3.543, 0.612], [3.553, 0.59], [3.554, 0.571]]),
    press(tab, 0.013, 0.009).rotateX(-Math.PI / 2).translate(0, 3.565, -0.064),
    ring(0.058, 3.554, 3.595, 0.009, 48), score,
  )
  return group
}

function boxPanel(w, h, y, angle, depth) {
  return new THREE.PlaneGeometry(w, h).translate(0, y, depth).rotateY(angle)
}

function box() {
  const { group, part } = assembly('Monolith Packaging Box')
  function block(w, d, y0, y1, b) {
    return bottle([
      [y0, w - b, d - b, 0.026], [y0 + b * 0.23, w - b * 0.38, d - b * 0.38, 0.029],
      [y0 + b, w, d, 0.036], [y0 + 2 * b, w, d, 0.036],
      [y1 - 2 * b, w, d, 0.036], [y1 - b, w, d, 0.036],
      [y1 - b * 0.23, w - b * 0.38, d - b * 0.38, 0.029], [y1, w - b, d - b, 0.026],
    ])
  }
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
  // Preserve the radiused corners while mapping the whole face on both sides.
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

const models = { perfume, serum, can, box, card }

export function createProduct(id = 'perfume') {
  if (!Object.hasOwn(models, id)) throw new Error('Unknown product type.')
  return models[id]()
}
