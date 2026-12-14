import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(import.meta.dirname, '..', 'dist');
const template = readFileSync(join(dist, 'index.html'), 'utf8');
const origin = 'https://aitoolsprosmart.com';

// Public landing pages only. Use the default tab for visitors without saved preferences.
const pages = [
  {
    "route": "stock",
    "title": "150MP Commercial Stock Photography & 4K Unbranded Luxury Vaults | Visionary Factory V10",
    "description": "License 100% IP-safe, unbranded 150MP Master Print JPG, 4K UHD & WebP commercial photography bundles.",
    "image": "/og/og-stock-vault-1.jpg",
    "alt": "Diamond photography from Stock Vault I"
  },
  {
    "route": "stock-2",
    "title": "Optical Camera Archive II — 150MP & 4K Commercial Stock Vaults | Visionary Factory V10",
    "description": "License 100% IP-safe, unbranded 150MP Master Print JPG, 4K UHD & WebP commercial photography bundles across Optical, Cinema, Macro, IMAX Worlds & Imperial Relics.",
    "image": "/og/og-stock-vault-2.jpg",
    "alt": "Stock Vault II commercial photography collection"
  },
  {
    "route": "ai-agents",
    "title": "White-Label AI Agents & Enterprise Hermes Multi-Agent Systems | AI Tools Pro Smart",
    "description": "Acquire 29+ turnkey White-Label AI Agents, 15 Nous Hermes Function-Calling Agents, and 5 Enterprise Multi-Agent Hermes Systems ($5,900-$14,500) with zero monthly SaaS fees.",
    "image": "/og/og-ai-agents.jpg",
    "alt": "Computing infrastructure for enterprise AI agents",
    "socialTitle": "V10 White-Label AI Systems & Enterprise Hermes Multi-Agent Suite",
    "socialDescription": "Production-ready B2B AI architectures, 15 White-Label Hermes Agents, 5 Enterprise Multi-Agent Systems, Aurelia Pulse 24/7 Booking Bar, and 170-City Lead Hunter."
  },
  {
    "route": "pdf-translator",
    "title": "AI PDF Translation Across 160+ Languages | Visionary Factory V10",
    "description": "Translate PDF documents up to 1,000 pages with true Neural AI across 160+ languages (any-to-any) while preserving exact page geometry, tables, typography, and illustrations.",
    "image": "/og/og-pdf-translator.jpg",
    "alt": "Two floating smoked-glass document slabs flanking a glowing optical crystal translation prism"
  },
  {
    "route": "ui-ux",
    "title": "UI/UX Design Hub for Agencies and Studios | Visionary Factory V10",
    "description": "Explore the V10 UI/UX design collection, from high-resolution interfaces and layered PSD files to presentation assets for client proposals.",
    "image": "/og/og-ui-ux-vault.jpg",
    "alt": "Luxury watch interface for the UI/UX Hub"
  },
  {
    "route": "ui-ux/vault",
    "title": "V10 Master Vault | Premium B2B UI/UX Assets",
    "description": "Exclusive B2B repository for 150MP UI/UX designs, Master PSDs, and cinematic commercial pitches.",
    "image": "/og/og-ui-ux-vault.jpg",
    "alt": "Luxury watch interface from the V10 UI/UX Vault"
  },
  {
    "route": "ui-ux/showcases",
    "title": "Luxury React Website Showcases | Visionary Factory V10",
    "description": "Explore multi-page React website designs for luxury real estate, private aviation, yacht charters, fine jewelry, watches and restaurants.",
    "image": "/og/og-luxury-showcases.jpg",
    "alt": "Luxury property from the React showcase collection"
  },
  {
    "route": "portfolio",
    "title": "Corporate Portfolio & Documents | V8 Smart",
    "description": "Explore the V8 Smart corporate portfolio, browse selected projects on Behance and review company documents for your next creative partnership.",
    "image": "/og/og-portfolio.jpg",
    "alt": "Jewelry photography from the corporate portfolio"
  },
  {
    "route": "standard-mockup",
    "title": "150MP Executive Plaques Extreme | V10 Master Engine",
    "description": "150MP Billboard, Architectural Wall, and Executive Glass Plaque Mockups engineered for B2B presentations and enterprise campaigns.",
    "image": "/og/og-stock-vault-1.jpg",
    "alt": "Diamond imagery for commercial mockups"
  },
  {
    "route": "apps/product-3d-studio",
    "title": "V10 · 3D Product Studio | 4K PBR Renders, 360° 60FPS Video & GLB",
    "description": "Interactive browser-based 3D PBR Product Studio for 4K renders, deterministic 360° 1080p 60FPS turntable videos, .GLB model exports, and white-label storefront configurators.",
    "image": "/og/og-product-3d-studio.jpg",
    "alt": "V10 3D Product Studio interactive PBR viewport"
  },
  {
    "route": "apps",
    "title": "V10 Enterprise Browser Applications Suite | 8 Zero-Server B2B Studios",
    "description": "Launch 8 browser-native B2B studios: Billboard Perspective Mockup Studio, 60FPS Scroll-Website Builder, Studio Cleanroom, Michelin Culinary Studio, Executive Proposal & ROI Studio, 3D Product Studio, Client Vault & Neural PDF Translator.",
    "image": "/og/og-apps-suite.jpg",
    "alt": "V10 Enterprise Browser Application Suite hub"
  },
  {
    "route": "apps/mockup-composer",
    "title": "V10 · Billboard & Perspective Mockup Studio | 4-Corner Homography & Curved Warp",
    "description": "HTML5 Canvas perspective and curved-billboard compositor with subdivided 4-corner homography, glass specular sheen, ambient shadow blend, and clean sRGB PNG/WebP export.",
    "image": "/og/og-mockup-composer.jpg",
    "alt": "V10 Billboard and Perspective Mockup Studio compositor"
  },
  {
    "route": "apps/scroll-engine-studio",
    "title": "V10 · 60FPS Scroll-Website Builder | Video-to-WebP & White-Label HTML/ZIP",
    "description": "Extract 60-150 WebP frames from video in your browser, author 0-100% scroll timeline callouts in Sunlit Luxury or Obsidian themes, and export standalone white-label HTML/ZIP bundles.",
    "image": "/og/og-scroll-engine-studio.jpg",
    "alt": "V10 60FPS Scroll-Website Builder studio"
  },
  {
    "route": "apps/asset-cleanroom",
    "title": "V10 · Studio Cleanroom & Batch Aspect Converter | 16:9, 21:9, 9:16 & 1:1",
    "description": "Drag-and-drop batch image and video aspect converter with Smart Center Crop, Frosted Ambient Blur Fill, Studio Matte Frame, EXIF/AI metadata stripping, and batch ZIP download.",
    "image": "/og/og-asset-cleanroom.jpg",
    "alt": "V10 Studio Cleanroom and Batch Aspect Converter"
  },
  {
    "route": "apps/culinary-studio",
    "title": "V10 · Michelin Culinary & Hospitality Menu Studio | 6 Languages, QR & Vector PDF",
    "description": "Tasting menu and sommelier pairing studio for fine-dining restaurants, hotels, and superyachts with 3 luxury palettes, 6 languages, live QR mobile preview, and print-ready vector PDF export.",
    "image": "/og/og-culinary-studio.jpg",
    "alt": "V10 Michelin Culinary and Hospitality Menu Studio"
  },
  {
    "route": "apps/agency-pitch-deck",
    "title": "V10 · Executive B2B Proposal, ROI & License Studio | Proposals & Moodboards",
    "description": "Interactive agency proposal, commercial IP license, visual moodboard, and ROI calculator studio with .JSON brief persistence and print-ready executive PDF export.",
    "image": "/og/og-agency-pitch-deck.jpg",
    "alt": "V10 Executive B2B Proposal, ROI and License Studio"
  }
];

function escapeHtml(text) {
  return text.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function render({ route, title, description, image, alt, socialTitle = title, socialDescription = description }) {
  const url = origin + '/' + route;
  const photo = origin + image;
  if (!existsSync(join(dist, image))) throw new Error('Missing preview: ' + image);
  const values = new Map(Object.entries({
    title, description, canonical: url, thumbnail: photo,
    'og:site_name': 'Visionary Factory V10',
    'og:type': 'website',
    'og:title': socialTitle,
    'og:description': socialDescription,
    'og:url': url,
    'og:image': photo,
    'og:image:secure_url': photo,
    'og:image:type': 'image/jpeg',
    'og:image:width': '1200',
    'og:image:height': '675',
    'og:image:alt': alt,
    'twitter:card': 'summary_large_image',
    'twitter:title': socialTitle,
    'twitter:description': socialDescription,
    'twitter:image': photo,
  }));

  // Only replace existing tag values. Leave scripts (including JSON-LD) untouched.
  const end = template.indexOf('</head>');
  if (end < 0) throw new Error('Missing closing head tag');
  const seen = new Set();
  const tags = /<script\b[^>]*>[\s\S]*?<\/script>|<title\b[^>]*>[^<]*<\/title>|<(?:meta|link)\b[^>]*>/gi;
  const head = template.slice(0, end).replace(tags, tag => {
    if (tag.startsWith('<script')) return tag;
    const key = tag.startsWith('<title') ? 'title' : tag.match(/\s(?:name|property|rel)="([^"]+)"/)?.[1];
    if (!values.has(key)) return tag;
    if (seen.has(key)) throw new Error('Duplicate tag: ' + key);
    seen.add(key);
    const value = escapeHtml(values.get(key));
    if (key === 'title') return tag.replace(/>[^<]*</, () => '>' + value + '<');
    const attr = key === 'canonical' ? 'href' : 'content';
    const pattern = new RegExp(attr + '="[^"]*"');
    if (!pattern.test(tag)) throw new Error('Missing attribute for ' + key);
    return tag.replace(pattern, () => attr + '="' + value + '"');
  });
  for (const key of values.keys()) {
    if (!seen.has(key)) throw new Error('Missing template tag: ' + key);
  }
  return head + template.slice(end);
}

for (const page of pages) {
  const html = render(page);
  const dir = join(dist, page.route);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
}
console.log('Generated ' + pages.length + ' static social previews.');
