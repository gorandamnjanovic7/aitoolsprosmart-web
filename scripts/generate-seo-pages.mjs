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
    "title": "V10 Enterprise Browser Applications Suite | 25 Zero-Server B2B Studios",
    "description": "Launch 25 zero-server browser-native B2B production & agency ops studios: Packaging Die-Line & Gold-Foil Studio, Director's Storyboard & 60FPS Animatic Studio, Client Visual Proofing & Sign-Off Room, Agency EXIF Scrubber & SHA-256 Provenance Vault, Custom AI Brand Book (70-Prompt Vault), Ad Pre-Flight & Eye-Tracking Heatmap Lab, Neural PDF Translator (160+ languages) & 18 more studios.",
    "image": "/og/og-apps-suite.jpg",
    "alt": "V10 Enterprise Browser Application Suite hub"
  },
  {
    "route": "apps/mockup-composer",
    "title": "V10 · Billboard & Perspective Mockup Studio | Day/Night LED, 20m–100m OOH & 4K Pitch Board",
    "description": "HTML5 Canvas 4-corner perspective homography and curved billboard warp with Daylight/Golden Hour/Night Neon LED lighting, 20m/50m/100m + Drive-By OOH legibility simulator, and 3840x2160 4K Client Pitch Board PNG export.",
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
    "title": "V10 · Executive B2B Proposal, ROI & License Studio | 3-Tier Quotes, Live Deal Room & e-Sign PDF",
    "description": "Interactive 3-tier Essential/Pro/Enterprise agency proposals with toggleable add-ons, USD/EUR/GBP/CHF currency, delivery milestones, live ?proposal= Client Deal Room, Canvas e-Signature contract lock, and Executed Contract & Invoice PDF.",
    "image": "/og/og-agency-pitch-deck.jpg",
    "alt": "V10 Executive B2B Proposal, ROI and License Studio"
  },
  {
    "route": "apps/ad-campaign-engine",
    "title": "V10 · 20-Format Ad Campaign Engine | Meta, LinkedIn, Google, 4K CTV & 21:9 / 16:16 OOH Billboards",
    "description": "Simultaneously render and batch-export 20 paid-media and OOH ad formats from 300x250 Google Display to 3840x2160 YouTube/CTV 4K, 3840x1646 21:9 Ultra-Wide Highway Billboards, and 2560x2560 16:16 Monumental Square LED Billboards with clean commercial scenes, smart crop, safe-zone overlays, and 1-click ZIP.",
    "image": "/og/og-ad-campaign-engine.jpg",
    "alt": "V10 20-Format Ad Campaign Engine studio"
  },
  {
    "route": "apps/brand-book-studio",
    "title": "V10 · Executive Brand Book & Identity Guidelines Studio | WCAG 2.1 & Vector PDF",
    "description": "Create executive brand identity books in the browser with luxury monogram crests, 5-swatch HEX/RGB/CMYK/Pantone & WCAG 2.1 contrast matrix, clear-space visualizer, live Glass Plaque & Wall previews, Vector PDF & CSS/JSON tokens.",
    "image": "/og/og-brand-book-studio.jpg",
    "alt": "V10 Executive Brand Book and Identity Guidelines Studio"
  },
  {
    "route": "apps/before-after-studio",
    "title": "V10 · Before / After Retouch & Revision Proofing Studio | Loupe, Diff & HTML Embed",
    "description": "Interactive Before/After retouching and client revision proofing studio with Horizontal, Vertical & Onion-Skin curtains, 2x/4x synchronized loupe, pixel-difference heatmap, callout pins, 4K PNG/PDF proof, and standalone HTML embed.",
    "image": "/og/og-before-after-studio.jpg",
    "alt": "V10 Before and After Retouch and Revision Proofing Studio"
  },
  {
    "route": "apps/prepress-preflight",
    "title": "V10 · 300 DPI Large-Format & Pre-Press Preflight Studio | CMYK TAC & Cert PDF",
    "description": "Preflight mega-billboards, city light totems, luxury magazines, packaging die-lines, and 150MP gallery prints with live effective-DPI & viewing-distance metrics, CMYK TAC >300% & out-of-gamut heatmaps, crop-marked PNG, and signed Preflight PDF.",
    "image": "/og/og-prepress-preflight.jpg",
    "alt": "V10 300 DPI Large-Format and Pre-Press Preflight Studio"
  },
  {
    "route": "apps/ux-audit-studio",
    "title": "V10 · B2B UI/UX & Conversion Teardown Studio | 6-Pillar Scorecard & ROI Proposal PDF",
    "description": "Interactive B2B website and app UX teardown studio with numbered friction pins, 6-pillar weighted conversion scorecard, live monthly revenue ROI simulator, and multi-page Executive UX Audit & Redesign Proposal Vector PDF.",
    "image": "/og/og-ux-audit-studio.jpg",
    "alt": "V10 B2B UI/UX and Conversion Teardown Studio"
  },
  {
    "route": "apps/scope-gatekeeper",
    "title": "V10 · Scope Creep & Change-Order Gatekeeper | Revision Token Lock & Addendum PDF",
    "description": "Enforce contracted revision caps with a visual Revision Token Tracker, Out-of-Scope Lock, Rush Turnaround Multipliers (1.0x-2.0x), multi-currency pricing, and formal Change-Order Addendum Vector PDF export.",
    "image": "/og/og-scope-gatekeeper.jpg",
    "alt": "V10 Scope Creep and Change-Order Gatekeeper monolith visual"
  },
  {
    "route": "apps/onboarding-validator",
    "title": "V10 · Smart Client Onboarding & Asset Validator | 300 DPI, Alpha, HEX/CMYK & Intake ZIP",
    "description": "Inspect client brand assets live in-browser for 300 DPI print readiness, alpha transparency, aspect ratio, and EXIF metadata, extract dominant HEX/RGB/CMYK palettes, and export Validated Intake .ZIP + Audit Certificate PDF.",
    "image": "/og/og-onboarding-validator.jpg",
    "alt": "V10 Smart Client Onboarding and Asset Validator optical scanner visual"
  },
  {
    "route": "apps/retainer-roi-studio",
    "title": "V10 · Executive Retainer ROI & CSV Report Studio | Blended ROAS & Boardroom Vector PDF",
    "description": "Parse Meta, Google, LinkedIn, and Shopify CSV exports privately in the browser with live Blended ROAS, CPA/CPL, CTR, Top Creative Winners, Next-Month Scaling Simulator, and White-Label Boardroom Vector PDF export.",
    "image": "/og/og-retainer-roi-studio.jpg",
    "alt": "V10 Executive Retainer ROI and CSV Report Studio financial sculpture visual"
  },
  {
    "route": "apps/ip-clearance-dossier",
    "title": "V10 · IP, AI-Metadata & Brand-Safety Clearance Dossier | Web Crypto SHA-256 & Clean ZIP",
    "description": "Audit campaign files for residual EXIF, PNG tEXt/iTXt, and AI workflow chunks, compute real Web Crypto SHA-256 hashes, sanitize to clean sRGB, and export Signed Commercial IP Clearance Dossier PDF + Sanitized Master .ZIP.",
    "image": "/og/og-ip-clearance-dossier.jpg",
    "alt": "V10 IP, AI-Metadata and Brand-Safety Clearance Dossier vault seal visual"
  },
  {
    "route": "apps/campaign-localizer",
    "title": "V10 · Multi-Market Campaign Localizer & Layout Stress-Tester | 16 Markets & Arabic RTL",
    "description": "Render and stress-test global luxury campaigns across 16 markets including Arabic RTL, detect +30%-45% German/French/Polish typography overflow, format local currencies, and export 16-Market Banner .ZIP + Localization QA PDF.",
    "image": "/og/og-campaign-localizer.jpg",
    "alt": "V10 Multi-Market Campaign Localizer global orbital gallery visual"
  },
  {
    "route": "apps/sow-profit-architect",
    "title": "V10 · Agency Profit Guard & SOW Contract Architect | 40-75% Margin & Ready-to-Sign SOW PDF",
    "description": "Protect true agency net profit margins across team roles and overhead, apply Rush/IP/Exclusivity multipliers, set 50/30/20 milestones and protective legal clauses, and export a multi-page Ready-to-Sign SOW Vector PDF.",
    "image": "/og/og-sow-profit-architect.jpg",
    "alt": "V10 Agency Profit Guard and SOW Contract Architect drafting scale visual"
  },
  {
    "route": "apps/ad-preflight-lab",
    "title": "V10 · Ad Pre-Flight & Eye-Tracking Heatmap Lab | 3s Saliency, 6-Channel Safe-Zones & 4K Board",
    "description": "Predictive 3-second visual attention & eye-tracking heatmap lab with Web Worker perceptual saliency, #1-#4 fixation paths, interactive ROI attention boxes, 6-channel live UI dead-zone collision simulator, 300 DPI print specs, CMYK TAC audit, 4K Diagnostic Board PNG, Audit PDF & 6-Channel ZIP.",
    "image": "/og/og-ad-preflight-lab.jpg",
    "alt": "V10 Ad Pre-Flight and Eye-Tracking Heatmap Lab thermal saliency studio visual"
  },
  {
    "route": "apps/brand-book-engine",
    "title": "V10 · Custom AI Brand Book & Prompt Engine Architect | 70-Prompt Vault & Client .HTML Engine",
    "description": "Lock a client's visual identity (HEX-to-material descriptors, Camera x Lens optics, lighting rig & strict IP-safe guardrails) across 70 commercial English master prompts and export standalone locked Client .HTML Prompt Generators, Executive Brand Visual Bible PDFs & .TXT/.JSON vaults.",
    "image": "/og/og-brand-book-engine.jpg",
    "alt": "V10 Custom AI Brand Book and Prompt Engine Architect obsidian monograph and optical lens visual"
  },
  {
    "route": "apps/packaging-dieline-studio",
    "title": "V10 · Packaging Die-Line & Gold-Foil Pre-Press Studio | Parametric mm, 24K Foil & SVG/PDF/4K",
    "description": "Generate parametric WxHxD (mm) packaging die-lines across 5 luxury templates with 3mm/5mm bleed and board caliper compensation, color-coded 2D Cut/Fold/Bleed/Glue schematic, 24K Gold Foil & Spot-UV light sweep simulator, separated Pre-Press .SVG, Vector PDF & 4K Presentation Board.",
    "image": "/og/og-packaging-dieline-studio.jpg",
    "alt": "V10 Packaging Die-Line and 24K Gold Foil Pre-Press Studio luxury packaging visual"
  },
  {
    "route": "apps/storyboard-animatic-studio",
    "title": "V10 · Director's Storyboard, Animatic & Motion-Prompt Studio | 60FPS Animatic & AI Video Prompts",
    "description": "Build 6-to-12-shot commercial storyboards with a 60FPS HTML5 Canvas Live Animatic Player, SMPTE timecode, VO subtitles, 15s/30s/60s runtime checks, auto-compiled Runway Gen-4, Google Veo, Kling 4.0 & Luma motion prompts, Director Treatment PDF, 4K Contact Sheet & fflate Production ZIP.",
    "image": "/og/og-storyboard-animatic-studio.jpg",
    "alt": "V10 Director Storyboard, 60FPS Animatic and Motion-Prompt Studio cinema lens visual"
  },
  {
    "route": "apps/client-proofing-room",
    "title": "V10 · Client Visual Proofing & Revision Sign-Off Room | A/B Wipe, 4x Loupe & Handwritten e-Sign PDF",
    "description": "Run white-label visual proofing with Single Master, A/B Split Wipe & Side-by-Side views, 4x Pixel Magnifier Loupe, spatial numbered Revision Pins, shareable ?proof= rooms, HTML5 Canvas handwritten approval sign-off (V10-APPR-XXXX), Certificate PDF & 4K Annotated Revision Board PNG.",
    "image": "/og/og-client-proofing-room.jpg",
    "alt": "V10 Client Visual Proofing and Revision Sign-Off Room optical loupe visual"
  },
  {
    "route": "apps/ip-provenance-vault",
    "title": "V10 · Agency EXIF Scrubber, IPTC Copyright & Provenance Vault | Batch AI-Chunk Strip & SHA-256",
    "description": "Scan and losslessly scrub 1-50+ PNG, JPEG & WebP masters locally in your browser: strip PNG tEXt/iTXt AI prompt leaks and JPEG EXIF/GPS headers, embed clean Agency Copyright metadata, compute genuine Web Crypto SHA-256 digests, and export Scrubbed Masters .ZIP + Clearance Certificate PDF.",
    "image": "/og/og-ip-provenance-vault.jpg",
    "alt": "V10 Agency EXIF Scrubber, IPTC Copyright and SHA-256 Provenance Vault obsidian prism visual"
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
