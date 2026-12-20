import { landing } from './art/landing'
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
    {
      id: 'web-portal',
      name: '1. Web & Luxury Portal Design',
      shortName: '1. Web & Luxury Portal',
      category: 'Luxury UI/UX',
      url: illustration(landing()),
    },
    {
      id: 'arch-villa',
      name: '2. Ultra-Prime Architectural Villa Render',
      shortName: '2. Architectural Villa',
      category: 'Architecture & Villas',
      url: '/vile/1.webp',
    },
    {
      id: 'parfum-packaging',
      name: '3. Luxury Parfum Packaging Campaign',
      shortName: '3. Parfum Packaging',
      category: 'Parfum & Packaging',
      url: illustration(packaging()),
    },
    {
      id: 'horology-macro',
      name: '4. Swiss Haute Horlogerie Macro',
      shortName: '4. Haute Horlogerie',
      category: 'Watches & Horology',
      url: '/watches/2.png',
    },
    {
      id: 'supercar-studio',
      name: '5. Supercar Bespoke Studio',
      shortName: '5. Supercar Studio',
      category: 'Auto & Supercars',
      url: '/6.webp',
    },
    {
      id: 'superyacht-hospitality',
      name: '6. Superyacht & Michelin Hospitality',
      shortName: '6. Superyacht & Michelin',
      category: 'Yachts & Hospitality',
      url: '/yachts/1.webp',
    },
  ]
}
