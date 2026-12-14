import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { gunzipSync } from 'fflate'

// No customer-controlled string goes through innerHTML.
const template = `
  <div class="shop-stage">
    <div class="shop-view"></div>
    <div class="shop-status" role="status">Preparing 3D view…</div>
    <span class="shop-gesture">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 6C3.5 7 1 9 1 11.5 1 15 6 18 12 18s11-3 11-6.5C23 9 20.5 7 17 6M6 2l2 4-4 2"/>
      </svg>
      Drag to rotate
    </span>
    <button type="button" class="shop-reset" title="Reset view" aria-label="Reset view">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 4v6h6M4 9a9 9 0 1 1 1.2 9"/>
      </svg>
    </button>
  </div>
  <section class="shop-product">
    <div class="shop-eyebrow">Interactive collection</div>
    <h2></h2>
    <div class="shop-price"></div>
    <p class="shop-description"></p>
    <div class="shop-line">
      <strong>Finish</strong><span class="shop-finish" aria-live="polite"></span>
    </div>
    <div class="shop-swatches" role="group" aria-label="Choose a finish"></div>
    <details>
      <summary>Product details</summary>
      <p class="shop-specs"></p>
    </details>
  </section>
`

function createScene(element) {
  const renderer = new THREE.WebGLRenderer({
    alpha: true, antialias: true, preserveDrawingBuffer: true,
  })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  const canvas = renderer.domElement
  canvas.setAttribute('aria-label', 'Interactive 3D view. Drag to rotate, scroll to zoom or use arrow keys.')
  canvas.tabIndex = 0
  element.append(canvas)

  const scene = new THREE.Scene()
  const room = new RoomEnvironment()
  room.traverse(node => {
    if (node.isPointLight) node.intensity = 260
    if (node.material?.isMeshLambertMaterial) node.material.emissiveIntensity *= .55
  })
  for (const x of [-3, 3]) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(.85, 6),
      new THREE.MeshBasicMaterial({color:new THREE.Color(7, 6.6, 6)}))
    strip.position.set(x, 0, 2)
    strip.lookAt(0, 0, 0)
    room.add(strip)
  }
  const pmrem = new THREE.PMREMGenerator(renderer)
  const env = pmrem.fromScene(room, 0.04)
  room.dispose()
  pmrem.dispose()
  scene.environment = env.texture
  scene.environmentIntensity = .94
  const key = new THREE.DirectionalLight(0xfff3db, 2.2)
  key.position.set(3, 6, 4)
  const rim = new THREE.DirectionalLight(0xffedd0, 3)
  rim.position.set(-3, 4, -3)
  scene.add(key, rim, new THREE.HemisphereLight(0xfff9f0, 0xe8d9bf, 0.48))

  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 200)
  const controls = new OrbitControls(camera, canvas)
  controls.enablePan = false
  controls.maxPolarAngle = Math.PI * 0.64
  controls.minPolarAngle = Math.PI * 0.17
  const front = new THREE.Vector3(0.29, 0.14, 1).normalize()
  const product = new THREE.Group()
  scene.add(product)
  let size = new THREE.Vector3(1, 1, 1)
  let distance = 0
  function draw() {
    renderer.render(scene, camera)
  }
  function reset() {
    camera.position.copy(front).multiplyScalar(distance)
    controls.update()
    draw()
  }
  function fit() {
    const previous = distance
    const paddedWidth = Math.hypot(size.x, size.z)
    const paddedHeight = size.y + size.z * 0.15
    const extent = Math.max(paddedWidth / camera.aspect, paddedHeight)
    distance = 0.64 * extent / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) + size.z / 2
    controls.minDistance = distance * 0.52
    controls.maxDistance = distance * 2
    if (previous) camera.position.multiplyScalar(distance / previous)
    else camera.position.copy(front).multiplyScalar(distance)
    controls.update()
    draw()
  }
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = element
    if (!width || !height) return
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    fit()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(element)
  controls.addEventListener('change', draw)
  canvas.addEventListener('keydown', event => {
    const keys = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
    const direction = keys[event.key]
    if (!direction) return
    event.preventDefault()
    const orbit = new THREE.Spherical().setFromVector3(camera.position)
    orbit.theta += direction[0] * Math.PI / 12
    orbit.phi += direction[1] * Math.PI / 12
    camera.position.setFromSpherical(orbit)
    controls.update()
  })
  resize()
  return {
    reset,
    show(model) {
      product.clear()
      const box = new THREE.Box3().setFromObject(model)
      box.getSize(size)
      const center = box.getCenter(new THREE.Vector3())
      product.position.copy(center).negate()
      product.add(model)
      fit()
    },
    dispose() {
      observer.disconnect()
      controls.dispose()
      env.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}

function release(model) {
  const resources = new Set()
  model.traverse(node => {
    if (node.geometry) resources.add(node.geometry)
    if (node.skeleton) resources.add(node.skeleton)
    for (const material of [].concat(node.material || [])) {
      resources.add(material)
      for (const value of Object.values(material)) {
        if (value?.isTexture) resources.add(value)
      }
    }
  })
  for (const resource of resources) {
    if (resource.isTexture) resource.image?.close?.()
    resource.dispose()
  }
}

async function loadModel(variant) {
  const loader = new GLTFLoader()
  if (variant.src) return (await loader.loadAsync(variant.src)).scene
  const binary = atob(variant.embedded)
  const packed = new Uint8Array(binary.length)
  for (let i = 0; i < packed.length; i++) packed[i] = binary.charCodeAt(i)
  return (await loader.parseAsync(gunzipSync(packed).buffer, '')).scene
}

export function mountConfigurator(root, { product, variants, activeIndex = 0, onChange, load = loadModel, disposeModel = release }) {
  root.innerHTML = template
  const find = selector => root.querySelector(selector)
  find('h2').textContent = product.name
  find('.shop-price').textContent = product.price || ''
  find('.shop-description').textContent = product.description || ''
  find('.shop-specs').textContent = product.specs || ''
  if (!product.specs) find('details').remove()
  const status = find('.shop-status')
  const models = new Map()
  let selected = -1
  let current = -1
  let disposed = false
  let viewport
  try {
    viewport = createScene(find('.shop-view'))
  } catch {
    status.textContent = 'Please enable WebGL 2 to view this product.'
    find('.shop-gesture').remove()
    find('.shop-reset').remove()
  }
  find('.shop-reset')?.addEventListener('click', () => viewport.reset())
  const buttons = variants.map(({ name, colors }, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.setAttribute('aria-label', name)
    button.title = name
    const [primary = '#302d2a', trim = primary] = colors.filter(hex => /^#[a-f\d]{6}$/i.test(hex))
    button.style.setProperty('--primary', primary)
    button.style.setProperty('--trim', trim)
    button.addEventListener('click', () => choose(index))
    find('.shop-swatches').append(button)
    return button
  })
  function mark(index) {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)))
    find('.shop-finish').textContent = variants[index].name
  }
  async function choose(index, notify = true) {
    selected = index
    mark(index)
    if (!viewport) return
    if (!models.has(index)) {
      status.hidden = false
      status.textContent = 'Preparing 3D view…'
      models.set(index, load(variants[index]))
    }
    try {
      const model = await models.get(index)
      if (disposed || selected !== index) return
      viewport.show(model)
      status.hidden = true
      current = index
    } catch {
      models.delete(index)
      if (disposed || selected !== index) return
      if (current !== -1) mark(current)
      status.hidden = false
      status.textContent = 'This finish could not load. Select it again to retry.'
      return
    }
    if (notify) onChange?.(index, variants[index].name)
  }
  choose(variants[activeIndex] ? activeIndex : 0, false)
  return () => {
    disposed = true
    for (const model of models.values()) model.then(disposeModel, () => {})
    viewport?.dispose()
    root.replaceChildren()
  }
}
