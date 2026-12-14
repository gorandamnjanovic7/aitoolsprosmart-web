import { landing } from './art/landing'
import { interior } from './art/interior'
import { packaging } from './art/packaging'

// Self-contained vector proofs stay sharp at 3× without loading remote images.
function illustration(content) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="3200" height="1800"
    viewBox="0 0 1600 900" font-family="Arial, sans-serif">
    <defs>
      <filter id="soft" x="-50%" y="-150%" width="200%" height="400%">
        <feGaussianBlur stdDeviation="17"/>
      </filter>
    </defs>
    ${content}
  </svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

let cover
let samples

export function sampleCover() {
  return cover ??= illustration(landing(true))
}

export function sampleAssets() {
  return samples ??= [
    { id: 'landing', name: '1. Web & UI Landing Design', url: illustration(landing()) },
    { id: 'interior', name: '2. Architectural / Interior Render', url: illustration(interior()) },
    { id: 'packaging', name: '3. Luxury Packaging Campaign', url: illustration(packaging()) },
  ]
}
