import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { gzipSync, gunzipSync, strFromU8, strToU8, zipSync } from 'fflate'
import { disposeSurface } from '../engine/surfaces.js'
import component from './ProductConfigurator.jsx?raw'
import viewer from './viewer.js?raw'
import stylesheet from './viewer.css?raw'

function download(bytes, name, type) {
  const url = URL.createObjectURL(new Blob([bytes], { type }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

function slug(name) {
  return String(name || '').trim().replace(/[^\p{L}\p{N}._-]+/gu, '-').slice(0, 90) || 'product'
}

async function toGLB(group) {
  let mesh = false
  group.traverseVisible(object => { if (object.isMesh) mesh = true })
  if (!mesh) throw new Error('Show at least one product part before exporting.')
  group.updateMatrixWorld(true)
  const data = await new GLTFExporter().parseAsync(group, {
    binary: true,
    onlyVisible: true,
    maxTextureSize: 4096,
  })
  return new Uint8Array(data)
}

export async function downloadGLB(group, filename = 'product.glb') {
  const bytes = await toGLB(group)
  download(bytes, slug(filename.replace(/\.glb$/i, '')) + '.glb', 'model/gltf-binary')
}

function encodeModel(bytes) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(',') + 1))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(new Blob([gzipSync(bytes, { level: 4 })]))
  })
}

function scriptJSON(object) {
  return JSON.stringify(object).replace(/[<>&\u2028\u2029]/g, char =>
    '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0'))
}

function standalone(bundle, catalog) {
  const compressed = Uint8Array.from(atob(bundle), ch => ch.charCodeAt(0))
  const runtime = strFromU8(gunzipSync(compressed)).replace(/<\/script/gi, '<\\/script')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Product configurator</title>
<style>
${stylesheet}
.v10-3d-studio-app.v10-shop-container { --viewer-height: 100svh }
</style>
</head>
<body class="v10-3d-studio-app v10-shop-container">
<main class="v10-shop"></main>
<noscript>Enable JavaScript to use the interactive product configurator.</noscript>
<script>
${runtime}
</script>
<script type="application/json" id="catalog">${scriptJSON(catalog)}</script>
<script>
const catalog = JSON.parse(document.getElementById('catalog').textContent)
document.title = catalog.product.name
ShopViewer.mountConfigurator(document.querySelector('main'), catalog)
</script>
</body>
</html>`
}

const guide = `# Product configurator

## Standalone HTML

Open index.html in a browser with JavaScript and WebGL 2. All models, textures,
styles and runtime code are inside this single file. It also works offline.
To embed it, upload index.html to your site and use a responsive iframe.

    <iframe src="/configurator/index.html" title="Product configurator"
      style="width:100%;height:clamp(660px,90vh,960px);border:0" loading="lazy"></iframe>

## React component

Copy react/ and models/ alongside each other into your React project.
The component uses React 18+, Three.js 0.180.0 and fflate 0.8.x.
With Vite, install the viewer dependencies and import the component.

    npm install three@0.180.0 fflate@^0.8.2

    import ProductConfigurator from './react/ProductConfigurator.jsx'

    export default function ProductPage() {
      return <ProductConfigurator
        onVariantChange={(index, name) => console.log(index, name)}
      />
    }

The optional initialVariant prop is a zero-based finish index. Pass product
with name, description, price and specs strings to replace the catalog copy.
Editing react/catalog.js affects the React version only.

## 3D models

models/product.glb contains the selected finish. The other GLBs contain
the alternate finishes. Each is a binary glTF 2.0 file with embedded maps.
`

// Only public product fields and swatch colors go into the catalog. The studio
// project, private host data and original uploaded files are never serialized.
export async function downloadWidget({
  variants, activeIndex = 0, buildGroup, product, onProgress = () => {},
}) {
  if (!variants?.length) throw new Error('Save a colorway before exporting the storefront.')
  if (!variants[activeIndex]) activeIndex = 0
  onProgress(1)
  const { default: bundle } = await import('virtual:v10-storefront')
  const copy = {}
  for (const field of ['name', 'description', 'price', 'specs']) {
    copy[field] = String(product[field] ?? '')
  }
  const catalog = {
    product: copy,
    activeIndex,
    variants: variants.map(({ name, colors }) => ({ name, colors: colors || [] })),
  }
  const assets = {}
  const embedded = []
  let reactCatalog = 'const catalog = ' + scriptJSON(catalog) + '\n'
  for (let index = 0; index < variants.length; index++) {
    const group = await buildGroup(variants[index])
    let bytes
    try {
      bytes = await toGLB(group)
    } finally {
      // The geometry and original maps are shared with the live product.
      group.traverse(node => { if (node.isMesh) disposeSurface(node) })
    }
    const path = index === activeIndex ? 'models/product.glb' : 'models/finish-' + (index + 1) + '.glb'
    assets[path] = bytes
    reactCatalog += 'catalog.variants[' + index + '].src = new URL("../' + path + '", import.meta.url).href\n'
    embedded.push({ ...catalog.variants[index], embedded: await encodeModel(bytes) })
    onProgress(Math.round(84 * (index + 1) / variants.length))
    await new Promise(resolve => setTimeout(resolve, 0))
  }
  const html = standalone(bundle, { ...catalog, variants: embedded })
  assets['index.html'] = strToU8(html)
  assets['react/catalog.js'] = strToU8(reactCatalog + 'export default catalog\n')
  assets['react/ProductConfigurator.jsx'] = strToU8(component)
  assets['react/viewer.js'] = strToU8(viewer)
  assets['react/viewer.css'] = strToU8(stylesheet)
  assets['README.md'] = strToU8(guide)
  onProgress(90)
  await new Promise(resolve => setTimeout(resolve, 0))
  const archive = zipSync(assets, { level: 3 })
  download(archive, slug(copy.name) + '-configurator.zip', 'application/zip')
  onProgress(100)
}
