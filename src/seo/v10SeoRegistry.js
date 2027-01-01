// ============================================================================
// Visionary Factory V10 — Master B2B SEO Registry (Single Source of Truth)
// Consumed by:
//   - src/seo/V10SeoHelmet.jsx (Client-side React Helmet + JSON-LD)
//   - scripts/generate-seo-pages.mjs (Static pre-rendering for Googlebot & LinkedIn)
//   - scripts/v10-auto-audit-sync.mjs (Canonical sitemap.xml & health audit)
//
// STRICT PRIVACY INVARIANT:
//   - Allowlist architecture: ONLY verified public canonical routes live here.
//   - Private, admin, login-only, and hidden routes are NEVER listed in this
//     public catalog and automatically receive `noindex, nofollow, noarchive`.
// ============================================================================

export const SITE_ORIGIN = 'https://aitoolsprosmart.com';
export const SITE_NAME = 'Visionary Factory V10';
export const BRAND_ORG_NAME = 'Visionary Factory V10 — AI Tools Pro Smart';
export const BRAND_EMAIL = 'info@aitoolsprosmart.com';
export const BRAND_LOGO = '/logo.png';
export const DEFAULT_OG_IMAGE = '/og-cover-v10.jpg';

export const ROBOTS_INDEX =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
export const ROBOTS_GOOGLEBOT =
  'index, follow, max-image-preview:large, max-snippet:-1';
export const ROBOTS_NOINDEX = 'noindex, nofollow, noarchive';

const STANDALONE_TOOL_SEO_ENTRIES = [
  {
    path: '/apps/pdf',
    title: 'Neural PDF Translator Studio | 160+ Languages | V10',
    description:
      'Translate PDF manuals, catalogs, and technical books up to 1,000 pages across 160+ languages while preserving exact tables, typography, and layout geometry.',
    image: '/og/og-pdf-translator.jpg',
    imageAlt: 'V10 Neural PDF Translator optical crystal prism and layout-locked document slabs',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Neural PDF Translator Pro License',
      price: '399',
      applicationCategory: 'BusinessApplication',
    },
  },
];

const STUDIO_SEO_ENTRIES = [
  {
    path: '/apps/product-3d-studio',
    title: '3D Product Studio | 4K PBR Renders & 360 Turntables',
    description:
      'Render 4K PBR product visuals, 360-degree 60FPS turntable videos, .GLB exports, and white-label storefront configurators directly inside your browser.',
    image: '/og/og-product-3d-studio.jpg',
    imageAlt: 'V10 3D Product Studio browser PBR viewport and luxury packaging models',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 3D Product Studio License',
      lowPrice: '790',
      highPrice: '2490',
      applicationCategory: 'DesignApplication',
    },
  },
  {
    path: '/apps/scroll-engine-studio',
    title: '60FPS Scroll-Website Builder | Video-to-WebP Studio',
    description:
      'Convert product videos into 60FPS scroll-animated luxury websites in-browser with WebP frame extraction, timeline callouts, and white-label HTML/ZIP export.',
    image: '/og/og-scroll-engine-studio.jpg',
    imageAlt: 'V10 60FPS Scroll-Website Builder interactive timeline and viewport',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 60FPS Scroll-Website Builder License',
      lowPrice: '590',
      highPrice: '2290',
      applicationCategory: 'DeveloperApplication',
    },
  },
  {
    path: '/apps/storyboard-animatic-studio',
    title: 'Storyboard & 60FPS Animatic Studio | AI Video Prompts',
    description:
      'Author 6-to-12-shot commercial storyboards with a 60FPS Canvas Animatic player, SMPTE timecode, Runway/Veo/Kling motion prompts, and 4K Contact Sheet PDFs.',
    image: '/og/og-storyboard-animatic-studio.jpg',
    imageAlt: 'V10 Director Storyboard, 60FPS Animatic and Motion-Prompt Studio',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Storyboard & Animatic Studio License',
      lowPrice: '490',
      highPrice: '1790',
      applicationCategory: 'MultimediaApplication',
    },
  },
  {
    path: '/apps/ad-preflight-lab',
    title: 'Ad Pre-Flight & Eye-Tracking Heatmap Lab | 6-Channel',
    description:
      'Predict 3-second visual attention with browser eye-tracking heatmaps, fixation paths, 6-channel UI safe-zones, CMYK ink checks, and 4K Diagnostic Board PDFs.',
    image: '/og/og-ad-preflight-lab.jpg',
    imageAlt: 'V10 Ad Pre-Flight and Eye-Tracking Heatmap Lab thermal saliency studio',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Ad Pre-Flight & Heatmap Lab License',
      lowPrice: '490',
      highPrice: '1890',
      applicationCategory: 'BusinessApplication',
    },
  },
  {
    path: '/apps/ad-campaign-engine',
    title: '20-Format Ad Campaign Engine | Meta, 4K CTV & OOH LED',
    description:
      'Render and batch-export 20 paid-media and OOH ad formats from Meta Reels to 4K CTV, 21:9 highway LEDs, and 16:16 square billboards in one ZIP click.',
    image: '/og/og-ad-campaign-engine.jpg',
    imageAlt: 'V10 20-Format Ad Campaign Engine multi-ratio production studio',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 20-Format Ad Campaign Engine License',
      lowPrice: '490',
      highPrice: '1890',
      applicationCategory: 'DesignApplication',
    },
  },
  {
    path: '/apps/mockup-composer',
    title: 'Billboard & Perspective Mockup Studio | 4K Pitch Board',
    description:
      'Composite client artwork onto blank 150MP billboards, walls, and glass plaques with 4-corner homography, Day/Night LED lighting, and 4K Pitch Board PNGs.',
    image: '/og/og-mockup-composer.jpg',
    imageAlt: 'V10 Billboard and Perspective Mockup Studio 4-corner compositor',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Billboard & Perspective Mockup Studio License',
      lowPrice: '390',
      highPrice: '1690',
      applicationCategory: 'DesignApplication',
    },
  },
  {
    path: '/apps/prepress-preflight',
    title: '300 DPI Pre-Press Preflight Studio | CMYK TAC & Bleed',
    description:
      'Audit 16 print formats across billboards, magazines, flyers, and packaging with effective-DPI metrics, CMYK TAC over-ink heatmaps, and signed Preflight PDFs.',
    image: '/og/og-prepress-preflight.jpg',
    imageAlt: 'V10 300 DPI Large-Format and Pre-Press Preflight Studio',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 300 DPI Pre-Press Preflight Studio License',
      lowPrice: '590',
      highPrice: '1990',
      applicationCategory: 'DesignApplication',
    },
  },
  {
    path: '/apps/asset-cleanroom',
    title: 'Asset Cleanroom & Batch Aspect Converter | EXIF Strip',
    description:
      'Batch-convert mixed agency photos and videos to exact 16:9, 21:9, 9:16, 4:5, or 1:1 with Smart Crop, EXIF/AI metadata stripping, and sRGB ZIP export.',
    image: '/og/og-asset-cleanroom.jpg',
    imageAlt: 'V10 Studio Cleanroom and Batch Aspect Ratio Converter',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Asset Cleanroom Studio License',
      lowPrice: '399',
      highPrice: '1490',
      applicationCategory: 'MultimediaApplication',
    },
  },
  {
    path: '/apps/packaging-dieline-studio',
    title: 'Packaging Die-Line & 24K Gold Foil Pre-Press Studio',
    description:
      'Build parametric mm packaging die-lines with 3mm/5mm bleed, Cut/Fold/Glue vector layers, 24K Gold Foil & Spot-UV light sweep, SVG, PDF, and 4K boards.',
    image: '/og/og-packaging-dieline-studio.jpg',
    imageAlt: 'V10 Packaging Die-Line and 24K Gold Foil Pre-Press Studio',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Packaging Die-Line Studio License',
      lowPrice: '490',
      highPrice: '1890',
      applicationCategory: 'DesignApplication',
    },
  },
  {
    path: '/apps/brand-book-engine',
    title: 'Custom AI Brand Book & Prompt Engine Architect | V10',
    description:
      'Lock client HEX material DNA, camera optics, lighting rigs, and IP-safe rules across 80 commercial prompts with standalone Client .HTML and Brand Bible PDFs.',
    image: '/og/og-brand-book-engine.jpg',
    imageAlt: 'V10 Custom AI Brand Book and Prompt Engine Architect studio',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Custom AI Brand Book Engine License',
      lowPrice: '499',
      highPrice: '1690',
      applicationCategory: 'DesignApplication',
    },
  },
  {
    path: '/apps/brand-book-studio',
    title: 'Executive Brand Book & Identity Guidelines | V10 App',
    description:
      'Generate executive brand books in-browser with monogram crests, 5-swatch HEX/CMYK/Pantone tables, WCAG 2.1 contrast matrices, Vector PDFs, and CSS tokens.',
    image: '/og/og-brand-book-studio.jpg',
    imageAlt: 'V10 Executive Brand Book and Identity Guidelines Studio',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Executive Brand Book Studio License',
      lowPrice: '499',
      highPrice: '1990',
      applicationCategory: 'DesignApplication',
    },
  },
  {
    path: '/apps/culinary-studio',
    title: 'Michelin Culinary & Hospitality Menu Studio | QR & PDF',
    description:
      'Design multi-course fine-dining tasting menus and sommelier pairings across 5 languages (EN/FR/IT/DE/ES) with custom QR table stands and vector print PDFs.',
    image: '/og/og-culinary-studio.jpg',
    imageAlt: 'V10 Michelin Culinary and Hospitality Menu Studio',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Culinary & Hospitality Menu Studio License',
      lowPrice: '349',
      highPrice: '1390',
      applicationCategory: 'BusinessApplication',
    },
  },
  {
    path: '/apps/ux-audit-studio',
    title: 'B2B UI/UX & Conversion Teardown Studio | White-Label',
    description:
      'Audit client portals with draggable numbered UX friction pins, a 6-pillar B2B CRO scorecard, multi-currency ROI modeling, and 3-page White-Label Proposal PDFs.',
    image: '/og/og-ux-audit-studio.jpg',
    imageAlt: 'V10 B2B UI/UX and Conversion Teardown Studio',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 B2B UI/UX Audit Studio License',
      lowPrice: '499',
      highPrice: '1890',
      applicationCategory: 'BusinessApplication',
    },
  },
  {
    path: '/apps/before-after-studio',
    title: 'Before & After Retouch & Revision Proofing Studio | V10',
    description:
      'Prove retouching and redesign quality with split curtains, 2x/4x synchronized optical loupes, pixel-diff heatmaps, draggable pins, and offline HTML embeds.',
    image: '/og/og-before-after-studio.jpg',
    imageAlt: 'V10 Before and After Retouch and Revision Proofing Studio',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Before/After Proofing Studio License',
      lowPrice: '349',
      highPrice: '1290',
      applicationCategory: 'DesignApplication',
    },
  },
  {
    path: '/apps/client-vault',
    title: 'Client Proofing Vault | PIN Rooms & Invoice-Gated ZIP',
    description:
      'Deliver branded PIN-gated client proofing rooms with custom studio watermarks, 3x optical loupes, comment pins, and invoice-gated unlocked Master ZIP delivery.',
    image: '/og/og-ui-ux-vault.jpg',
    imageAlt: 'V10 Client Proofing Vault private PIN review workspace',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Client Proofing Vault License',
      lowPrice: '199',
      highPrice: '690',
      applicationCategory: 'BusinessApplication',
    },
  },
  {
    path: '/apps/agency-pitch-deck',
    title: 'Executive B2B Proposal, ROI & e-Sign Contract Studio',
    description:
      'Close high-ticket B2B retainers with 3-tier editable quotes, USD/EUR/GBP/CHF ROI models, live client deal rooms, Canvas e-Signature, and executed contract PDFs.',
    image: '/og/og-agency-pitch-deck.jpg',
    imageAlt: 'V10 Executive B2B Proposal, ROI and License Studio',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Executive Proposal & ROI Studio License',
      lowPrice: '399',
      highPrice: '1490',
      applicationCategory: 'BusinessApplication',
    },
  },
  {
    path: '/apps/client-proofing-room',
    title: 'Client Visual Proofing & Handwritten Sign-Off Room',
    description:
      'Run white-label visual proofing with A/B split wipes, 4x pixel loupes, spatial revision pins, shareable client rooms, and handwritten e-Sign Certificate PDFs.',
    image: '/og/og-client-proofing-room.jpg',
    imageAlt: 'V10 Client Visual Proofing and Revision Sign-Off Room',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Client Visual Proofing Room License',
      lowPrice: '399',
      highPrice: '1490',
      applicationCategory: 'BusinessApplication',
    },
  },
  {
    path: '/apps/scope-gatekeeper',
    title: 'Scope Creep & Change-Order Gatekeeper | Agency Ops',
    description:
      'Protect agency margins from unpaid revisions with revision token locks, VAT and deposit math, visual scope proofs, Canvas e-Signature, and Change-Order PDFs.',
    image: '/og/og-scope-gatekeeper.jpg',
    imageAlt: 'V10 Scope Creep and Change-Order Gatekeeper studio',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Scope Creep Gatekeeper License',
      lowPrice: '499',
      highPrice: '1690',
      applicationCategory: 'BusinessApplication',
    },
  },
  {
    path: '/apps/onboarding-validator',
    title: 'Client Onboarding & 300 DPI Asset Validator | Suite',
    description:
      'Validate incoming client files in-browser against 300 DPI print, 4K UHD, and Web HD gates with palette extraction, remediation summaries, and Intake ZIP packs.',
    image: '/og/og-onboarding-validator.jpg',
    imageAlt: 'V10 Smart Client Onboarding and Asset Validator optical scanner',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Client Onboarding Validator License',
      lowPrice: '399',
      highPrice: '1490',
      applicationCategory: 'BusinessApplication',
    },
  },
  {
    path: '/apps/retainer-roi-studio',
    title: 'Executive Retainer ROI & CSV Report Studio | Boardroom',
    description:
      'Transform Meta, Google, LinkedIn, and Shopify CSV exports privately in-browser into multi-currency ROAS, CPA, and scaling boardroom Vector PDF reports.',
    image: '/og/og-retainer-roi-studio.jpg',
    imageAlt: 'V10 Executive Retainer ROI and CSV Report Studio',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Executive Retainer ROI Studio License',
      lowPrice: '449',
      highPrice: '1590',
      applicationCategory: 'BusinessApplication',
    },
  },
  {
    path: '/apps/ip-clearance-dossier',
    title: 'IP & AI-Metadata Clearance Dossier | SHA-256 Clean ZIP',
    description:
      'Audit campaign masters for residual EXIF, PNG AI workflow chunks, and brand risks, compute real Web Crypto SHA-256 hashes, and export signed IP Clearance PDFs.',
    image: '/og/og-ip-clearance-dossier.jpg',
    imageAlt: 'V10 IP, AI-Metadata and Brand-Safety Clearance Dossier vault seal',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 IP Clearance Dossier License',
      lowPrice: '499',
      highPrice: '1790',
      applicationCategory: 'SecurityApplication',
    },
  },
  {
    path: '/apps/campaign-localizer',
    title: 'Multi-Market Campaign Localizer | 16 Markets & RTL QA',
    description:
      'Stress-test global luxury ad campaigns across 16 markets including Arabic RTL, detect German/French text overflow, format currencies, and export 16-Market ZIPs.',
    image: '/og/og-campaign-localizer.jpg',
    imageAlt: 'V10 Multi-Market Campaign Localizer global orbital gallery',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Multi-Market Campaign Localizer License',
      lowPrice: '499',
      highPrice: '1790',
      applicationCategory: 'BusinessApplication',
    },
  },
  {
    path: '/apps/sow-profit-architect',
    title: 'Agency Profit Guard & SOW Contract Architect | V10',
    description:
      'Engineer 40-75% agency net profit margins across roles, overhead, rush and IP multipliers, 50/30/20 milestones, and export ready-to-sign SOW Vector PDFs.',
    image: '/og/og-sow-profit-architect.jpg',
    imageAlt: 'V10 Agency Profit Guard and SOW Contract Architect studio',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 SOW Profit Architect License',
      lowPrice: '499',
      highPrice: '1790',
      applicationCategory: 'BusinessApplication',
    },
  },
  {
    path: '/apps/ip-provenance-vault',
    title: 'Agency EXIF Scrubber & SHA-256 Provenance Vault | V10',
    description:
      'Batch-scrub 1-50+ PNG, JPEG, and WebP masters locally in-browser: strip AI prompt chunks and GPS EXIF, embed Agency Copyright, and export SHA-256 certificates.',
    image: '/og/og-ip-provenance-vault.jpg',
    imageAlt: 'V10 Agency EXIF Scrubber, IPTC Copyright and SHA-256 Provenance Vault',
    schemaType: 'SoftwareApplication',
    priority: '0.85',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Agency EXIF Scrubber & Provenance Vault License',
      lowPrice: '399',
      highPrice: '1490',
      applicationCategory: 'SecurityApplication',
    },
  },
];

export const STUDIO_SEO_COUNT = STUDIO_SEO_ENTRIES.length;

const CORE_PUBLIC_SEO_ENTRIES = [
  {
    path: '/',
    title: 'Visionary Factory V10 | AI Workforce, 60FPS Web & 150MP',
    description:
      'Enterprise B2B platform for White-Label AI Workforce, 60FPS Luxury Web Portals, 150MP Commercial Stock, 4K Motion Ads, and zero-server agency browser studios.',
    image: '/og-cover-v10.jpg',
    imageWidth: 1200,
    imageHeight: 630,
    imageAlt: 'Visionary Factory V10 enterprise AI workforce, 60FPS luxury portals and 150MP commercial visuals',
    schemaType: 'Home',
    priority: '1.0',
    changefreq: 'weekly',
  },
  {
    path: '/stock',
    title: '150MP Ultra Print & 4K Commercial Stock Vault I | V10',
    description:
      'License 100% IP-safe, unbranded 150MP Master Print JPG, 4K UHD, and WebP luxury photography collections engineered for global B2B ad campaigns and OOH print.',
    image: '/og/og-stock-vault-1.jpg',
    imageAlt: '150MP Commercial Stock Photography Vault I diamond visual',
    schemaType: 'CollectionPage',
    priority: '0.9',
    changefreq: 'weekly',
    offer: {
      name: 'V10 150MP Commercial Stock Vault I Bundles',
      lowPrice: '49',
      highPrice: '1490',
      category: 'Commercial Stock Photography',
    },
  },
  {
    path: '/stock-2',
    title: 'Optical Archive II | 150MP & 4K Commercial Stock Vault',
    description:
      'Acquire IP-safe 150MP Master Print and 4K commercial photography bundles across Optical Cinema, Macro Horology, IMAX Worlds, Home Tech, and Imperial Relics.',
    image: '/og/og-stock-vault-2.jpg',
    imageAlt: 'Optical Camera Archive II 150MP commercial stock photography collection',
    schemaType: 'CollectionPage',
    priority: '0.9',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Optical Archive II Commercial Stock Bundles',
      lowPrice: '49',
      highPrice: '1490',
      category: 'Commercial Stock Photography',
    },
  },
  {
    path: '/standard-mockup',
    title: '150MP Billboard, Wall & Glass Plaque Mockups | V10',
    description:
      'License clean blank 150MP billboard, architectural wall, and executive glass plaque mockups engineered for B2B agency presentations and luxury brand pitches.',
    image: '/og/og-mockup-composer.jpg',
    imageAlt: '150MP Billboard, Architectural Wall and Executive Glass Plaque Mockups',
    schemaType: 'CollectionPage',
    priority: '0.9',
    changefreq: 'weekly',
    offer: {
      name: 'V10 150MP Executive Mockup Bundles',
      lowPrice: '39',
      highPrice: '690',
      category: 'Commercial Presentation Mockups',
    },
  },
  {
    path: '/video-ads',
    title: '4K Commercial Video Ad Vault & Live Brand Simulator',
    description:
      'License unbranded 4K commercial motion packs and commission bespoke Kling 4.0 and Seedance 2.5 luxury ad campaigns with instant clean ZIP master delivery.',
    image: '/og/og-storyboard-animatic-studio.jpg',
    imageAlt: 'V10 4K Commercial Video Ad Vault and Live Brand Simulator',
    schemaType: 'CollectionPage',
    priority: '0.9',
    changefreq: 'weekly',
    offer: {
      name: 'V10 4K Commercial Motion & Bespoke Video Ads',
      lowPrice: '199',
      highPrice: '2490',
      category: 'Commercial Video Production',
    },
  },
  {
    path: '/turnkey-kits',
    title: 'Enterprise Turnkey SaaS Kits & White-Glove AI Systems | V10',
    description:
      'Acquire $3,500–$10,000 Enterprise Turnkey SaaS Launch & 150MP Rebranding Kits, Micro-SaaS in a Box, and White-Label VIP AI Concierge systems with full source ownership.',
    image: '/og/og-ai-agents.jpg',
    imageAlt: 'V10 Enterprise Turnkey SaaS Kits, 150MP Rebranding Systems and White-Label VIP Concierge',
    schemaType: 'CollectionPage',
    priority: '0.9',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Enterprise Turnkey SaaS Kits & White-Glove Systems',
      lowPrice: '490',
      highPrice: '14500',
      category: 'Enterprise Turnkey SaaS Systems',
    },
  },
  {
    path: '/ai-agents',
    title: '58 Autonomous BYOK AI Agents & n8n Workflow Vault | V10',
    description:
      'Explore 58 sanitized BYOK n8n autonomous AI agents with free pre-purchase setup guides, turnkey .ZIP packages, and the All-58 Master Vault bundle.',
    image: '/og/og-ai-agents.jpg',
    imageAlt: 'V10 58 Autonomous BYOK AI Agents and Sanitized n8n Workflow Vault',
    schemaType: 'CollectionPage',
    priority: '0.9',
    changefreq: 'weekly',
    offer: {
      name: 'V10 58 Autonomous BYOK AI Agents & Master Vault',
      lowPrice: '199',
      highPrice: '9900',
      category: 'Enterprise AI Automation',
    },
  },
  {
    path: '/ai-workflows',
    title: '29 Autonomous n8n Business Workflows Vault | BYOK | V10',
    description:
      'Acquire 29 sanitized BYOK n8n business automation workflows with free pre-purchase Setup Guides, turnkey .ZIP packages, and the 29-Workflow Master Bundle.',
    image: '/og/og-ai-agents.jpg',
    imageAlt: 'V10 29 Autonomous n8n Business Workflows Vault',
    schemaType: 'CollectionPage',
    priority: '0.9',
    changefreq: 'weekly',
    offer: {
      name: 'V10 29 Autonomous n8n Business Workflows Vault',
      lowPrice: '199',
      highPrice: '4990',
      category: 'Autonomous n8n Workflows',
    },
  },
  {
    path: '/hermes-agents',
    title: '15 Hermes White-Label AI Client Agents | Nous Hermes 3',
    description:
      'Deploy 15 white-label Nous Hermes 3 function-calling AI client agents for sales, finance, legal, HR, clinics, and e-commerce with free Setup Guides and .ZIP delivery.',
    image: '/og/og-ai-agents.jpg',
    imageAlt: 'V10 15 Hermes White-Label AI Client Agents Suite',
    schemaType: 'CollectionPage',
    priority: '0.9',
    changefreq: 'weekly',
    offer: {
      name: 'V10 15 Hermes White-Label AI Client Agents',
      lowPrice: '1650',
      highPrice: '5990',
      category: 'White-Label AI Client Agents',
    },
  },
  {
    path: '/enterprise-agents',
    title: '14 Flagship & Multi-Agent Enterprise AI Systems | V10',
    description:
      'Explore 14 Flagship Core engines and Multi-Agent Enterprise Hermes Operating Systems with 3-agent orchestration, private RAG vaults, and turnkey .ZIP delivery.',
    image: '/og/og-ai-agents.jpg',
    imageAlt: 'V10 14 Flagship and Multi-Agent Enterprise AI Systems',
    schemaType: 'CollectionPage',
    priority: '0.9',
    changefreq: 'weekly',
    offer: {
      name: 'V10 14 Flagship & Multi-Agent Enterprise AI Systems',
      lowPrice: '2900',
      highPrice: '14500',
      category: 'Enterprise Multi-Agent AI Systems',
    },
  },
  {
    path: '/ui-ux',
    title: 'UI/UX Design Systems, Turnkey Kits & 60FPS Portals',
    description:
      'Explore Visionary Factory V10 UI/UX design systems, 150MP layered Master PSD vaults, turnkey B2B brand kits, and 60FPS interactive luxury web showcases.',
    image: '/og/og-ui-ux-vault.jpg',
    imageAlt: 'V10 UI/UX Design Systems and luxury web architecture hub',
    schemaType: 'CollectionPage',
    priority: '0.9',
    changefreq: 'weekly',
    offer: {
      name: 'V10 UI/UX Design Systems & Web Kits',
      lowPrice: '149',
      highPrice: '2490',
      category: 'UI/UX Design Systems',
    },
  },
  {
    path: '/ui-ux/vault',
    title: 'V10 UI/UX Master Vault | 150MP Interfaces & PSD Kits',
    description:
      'Access exclusive B2B 150MP UI/UX interface architectures, layered Master PSD kits, and executive presentation systems engineered for agencies and studios.',
    image: '/og/og-ui-ux-vault.jpg',
    imageAlt: 'V10 UI/UX Master Vault luxury watch interface system',
    schemaType: 'CollectionPage',
    priority: '0.9',
    changefreq: 'weekly',
    offer: {
      name: 'V10 UI/UX Master Vault Packages',
      lowPrice: '149',
      highPrice: '1990',
      category: 'UI/UX Interface Vault',
    },
  },
  {
    path: '/ui-ux/showcases',
    title: '60FPS Luxury Web Showcases & 10-in-1 Restaurants | V10',
    description:
      'Inspect 60FPS scroll-exploded luxury web portals across 10 sunlit restaurants, private aviation fleets, superyachts, Swiss horology, high jewelry, and villas.',
    image: '/og/og-luxury-showcases.jpg',
    imageAlt: 'V10 60FPS Interactive Luxury Web Showcases portfolio',
    schemaType: 'CollectionPage',
    priority: '0.9',
    changefreq: 'weekly',
    offer: {
      name: 'V10 60FPS Luxury Web Portal Licenses',
      lowPrice: '490',
      highPrice: '2490',
      category: 'Interactive Luxury Web Portals',
    },
  },
  {
    path: '/ui-ux/commercial',
    title: 'Commercial UI/UX Operations & Agency Licensing | V10',
    description:
      'Configure B2B commercial UI/UX licensing, multi-client agency deployment rights, and enterprise buyout terms for Visionary Factory V10 web systems.',
    image: '/og/og-ui-ux-vault.jpg',
    imageAlt: 'V10 Commercial UI/UX Operations and B2B licensing desk',
    schemaType: 'CollectionPage',
    priority: '0.75',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Commercial UI/UX Agency Licensing',
      lowPrice: '299',
      highPrice: '4900',
      category: 'Commercial Design Licensing',
    },
  },
  {
    path: '/cloud-saas',
    title: 'V10 5-in-1 Agency Cloud OS Suite | White-Label SaaS ($549)',
    description:
      'Own all 5 full-stack React 19 + Vite + Supabase white-label Agency Cloud OS platforms — Client Portal, DealDesk CPQ, ConciergeBot AI RAG, AuditMagnet SEO/AI Scanner & ScopeGuard SLA — $549 one-time with full source code & reseller rights.',
    image: '/og/og-apps-suite.jpg',
    imageAlt: 'V10 5-in-1 Agency Cloud OS White-Label SaaS Suite for agencies and resellers',
    schemaType: 'SoftwareApplication',
    priority: '0.95',
    changefreq: 'weekly',
    offer: {
      name: 'V10 5-in-1 Agency Cloud OS White-Label Master Suite',
      lowPrice: '149',
      highPrice: '549',
      applicationCategory: 'BusinessApplication',
    },
  },
  {
    path: '/apps',
    title: `V10 B2B Browser Studios | ${STUDIO_SEO_COUNT} Zero-Server Agency Apps`,
    description:
      `Launch ${STUDIO_SEO_COUNT} zero-server browser studios for 3D PBR renders, 20-format ads, packaging die-lines, eye-tracking heatmaps, SHA-256 IP clearance, and client proofing.`,
    image: '/og/og-apps-suite.jpg',
    imageAlt: `V10 Enterprise Browser Applications Suite featuring ${STUDIO_SEO_COUNT} B2B studios`,
    schemaType: 'SoftwareApplication',
    priority: '0.9',
    changefreq: 'weekly',
    offer: {
      name: `V10 Enterprise Browser Suite (${STUDIO_SEO_COUNT} Studios)`,
      lowPrice: '199',
      highPrice: '7900',
      applicationCategory: 'BusinessApplication',
    },
  },
  {
    path: '/pdf-translator',
    title: 'Neural AI PDF Translator | 160+ Languages Layout Lock',
    description:
      'Translate technical manuals, catalogs, and enterprise PDFs up to 1,000 pages across 160+ languages with true Neural AI and 100% preserved DTP layout geometry.',
    image: '/og/og-pdf-translator.jpg',
    imageAlt: 'V10 Neural AI PDF Translator preserving tables, typography, and illustrations',
    schemaType: 'SoftwareApplication',
    priority: '0.9',
    changefreq: 'weekly',
    offer: {
      name: 'V10 Neural AI PDF Translator License',
      price: '399',
      applicationCategory: 'BusinessApplication',
    },
  },
  {
    path: '/portfolio',
    title: 'Corporate Portfolio & B2B Architecture Credentials | V10',
    description:
      'Review Visionary Factory V10 corporate credentials, 150MP production blueprints, enterprise IP-safe protocols, and agency licensing documentation.',
    image: '/og/og-portfolio.jpg',
    imageAlt: 'Visionary Factory V10 corporate portfolio and enterprise credentials',
    schemaType: 'CollectionPage',
    priority: '0.8',
    changefreq: 'weekly',
  },
];

const TURNKEY_KITS_SEO_ENTRIES = [
  // Private Aviation Kits (5)
  {
    path: '/aviation-charter-kit',
    title: 'Private Aviation Charter Web Kit | Luxury B2B Portal',
    description:
      'Turnkey Private Aviation Charter React web kit built with 150MP sunlit cabin photography, fleet specs, and executive charter inquiry UX for aviation brands.',
    image: '/web/aviation/preview.webp',
    imageAlt: 'Private Aviation Charter Kit luxury jet web portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Private Aviation Charter Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/aviation-cloudline-kit',
    title: 'Cloudline Prestige Aviation Web Kit | Turnkey Portal',
    description:
      'Cloudline Prestige turnkey private jet website system featuring stratospheric editorial storytelling, fleet range calculators, and white-label B2B source code.',
    image: '/web/aviation/preview.webp',
    imageAlt: 'Cloudline Prestige private aviation web portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Cloudline Prestige Aviation Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/aviation-midnight-kit',
    title: 'Midnight Altitude Aviation Web Kit | Obsidian Portal',
    description:
      'Midnight Altitude nocturnal private aviation React portal engineered for ultra-long-range jet operators, nocturnal VIP charters, and bespoke aerospace studios.',
    image: '/web/aviation/preview.webp',
    imageAlt: 'Midnight Altitude nocturnal private aviation portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Midnight Altitude Aviation Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/aviation-runway-kit',
    title: 'Runway Reserve Private Jet Web Kit | Turnkey Portal',
    description:
      'Runway Reserve turnkey React web architecture built for private jet terminals, FBO lounges, and fractional aircraft operators with instant B2B deployment.',
    image: '/web/aviation/preview.webp',
    imageAlt: 'Runway Reserve private aviation FBO web portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Runway Reserve Aviation Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/aviation-skyglass-kit',
    title: 'Skyglass Aviation Flagship Web Kit | Luxury Portal',
    description:
      'Skyglass Aviation panoramic React web kit designed for bespoke jet charter houses, showcasing glass-cockpit performance telemetry and cabin sanctuary layouts.',
    image: '/web/aviation/preview.webp',
    imageAlt: 'Skyglass Aviation flagship luxury jet portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Skyglass Aviation Web Kit', price: '490', category: 'Luxury Web Kit' },
  },

  // Superyacht Kits (5)
  {
    path: '/superyacht-charter-kit',
    title: 'Aqua Superyacht Charter Web Kit | Luxury Marine Portal',
    description:
      'Turnkey Aqua Superyacht Charter React portal built for Mediterranean yacht brokers, showcasing vessel decks, crew manifests, and VIP charter booking flows.',
    image: '/web/superyachts/preview.webp',
    imageAlt: 'Aqua Superyacht Charter Kit luxury maritime web portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Aqua Superyacht Charter Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/aegean-yacht-kit',
    title: 'Aegean Yacht Escape Web Kit | Sunlit Marine Portal',
    description:
      'Aegean Yacht Escape turnkey React website crafted for Cyclades and Riviera superyacht fleets with sunlit maritime editorial grids and itinerary showcases.',
    image: '/web/superyachts/preview.webp',
    imageAlt: 'Aegean Yacht Escape sunlit superyacht portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Aegean Yacht Escape Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/nautilus-yacht-kit',
    title: 'Nautilus Night Charter Web Kit | Explorer Yacht Portal',
    description:
      'Nautilus Night Charter obsidian superyacht React portal engineered for explorer vessels, twilight deck salons, and ultra-high-net-worth charter brokerage.',
    image: '/web/superyachts/preview.webp',
    imageAlt: 'Nautilus Night Charter superyacht web portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Nautilus Night Charter Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/sapphire-yacht-kit',
    title: 'Sapphire Voyage Superyacht Web Kit | Turnkey Portal',
    description:
      'Sapphire Voyage turnkey React marine platform for flagship superyacht shipyards and charter desks with crisp deck plans, specs, and bespoke concierge routing.',
    image: '/web/superyachts/preview.webp',
    imageAlt: 'Sapphire Voyage superyacht brokerage portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Sapphire Voyage Yacht Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/tideglass-yacht-kit',
    title: 'Tideglass Yacht Society Web Kit | Private Fleet Portal',
    description:
      'Tideglass Yacht Society private members maritime React portal featuring champagne coastal palettes, yacht syndicate memberships, and white-label source code.',
    image: '/web/superyachts/preview.webp',
    imageAlt: 'Tideglass Yacht Society private marine portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Tideglass Yacht Society Web Kit', price: '490', category: 'Luxury Web Kit' },
  },

  // Watch / Horology Kits (5)
  {
    path: '/abyss-chronograph',
    title: 'Abyss Chronograph Watch Web Kit | Haute Horlogerie',
    description:
      'Abyss Chronograph turnkey React horology portal showcasing dive-grade titanium cases, macro caliber photography, and private collector allocation UX.',
    image: '/web/watches/preview.webp',
    imageAlt: 'Abyss Chronograph Swiss watch luxury web portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Abyss Chronograph Watch Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/atelier-horology',
    title: 'Atelier Horology Swiss Watch Web Kit | Turnkey Portal',
    description:
      'Atelier Horology bespoke mechanical timepiece React portal built for independent Geneva watchmakers with movement specs, salon booking, and clean source code.',
    image: '/web/watches/preview.webp',
    imageAlt: 'Atelier Horology mechanical timepiece web showcase',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Atelier Horology Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/meridian-watch-house',
    title: 'Meridian Watch House Web Kit | Swiss Horology Portal',
    description:
      'Meridian Watch House editorial React storefront engineered for GMT and dress watch maisons with refined serif typography and collector waitlist workflows.',
    image: '/web/watches/preview.webp',
    imageAlt: 'Meridian Watch House luxury timepiece portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Meridian Watch House Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/lumen-watch-collective',
    title: 'Lumen Watch Collective Web Kit | Horology Showcase',
    description:
      'Lumen Watch Collective modern horology React portal tailored for sapphire-case limited editions, collector archives, and boutique appointment scheduling.',
    image: '/web/watches/preview.webp',
    imageAlt: 'Lumen Watch Collective luxury horology portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Lumen Watch Collective Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/monarch-timepieces',
    title: 'Monarch Timepieces Tourbillon Web Kit | Luxury Portal',
    description:
      'Monarch Timepieces flagship gold-and-obsidian React portal crafted for tourbillon ateliers, rare auctions, and private client watchmaking commissions.',
    image: '/web/watches/preview.webp',
    imageAlt: 'Monarch Timepieces tourbillon horology web portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Monarch Timepieces Web Kit', price: '490', category: 'Luxury Web Kit' },
  },

  // High Jewelry / Diamond Kits (5)
  {
    path: '/verdant-orangerie-jewels',
    title: 'Verdant Orangerie High Jewelry Web Kit | Luxury Portal',
    description:
      'Verdant Orangerie turnkey React fine-jewelry portal featuring emerald and diamond macro cinematography, atelier provenance stories, and private salon booking.',
    image: '/web/jewelry/preview.webp',
    imageAlt: 'Verdant Orangerie high jewelry web showcase',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Verdant Orangerie Jewels Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/solenne-high-jewelry',
    title: 'Solenne High Jewelry Web Kit | Parisian Maison Portal',
    description:
      'Solenne High Jewelry editorial React web platform designed for Place Vendome-grade diamond houses with carat specifications and bespoke commission concierge.',
    image: '/web/jewelry/preview.webp',
    imageAlt: 'Solenne High Jewelry Parisian maison portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Solenne High Jewelry Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/celeste-orbital-vault',
    title: 'Celeste Orbital Diamond Vault Web Kit | Fine Jewelry',
    description:
      'Celeste Orbital Vault architectural diamond React showcase built for contemporary haute joaillerie collections, gemstone provenance, and VIP client previews.',
    image: '/web/jewelry/preview.webp',
    imageAlt: 'Celeste Orbital Diamond Vault fine jewelry portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Celeste Orbital Vault Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/aurelia-lumina-maison',
    title: 'Aurelia Lumina Maison Web Kit | Luxury Fine Jewelry',
    description:
      'Aurelia Lumina Maison sunlit gold-and-diamond React portal crafted for bridal couture and heirloom jewelry boutiques seeking rapid white-label launch.',
    image: '/web/jewelry/preview.webp',
    imageAlt: 'Aurelia Lumina Maison luxury jewelry web portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Aurelia Lumina Maison Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/obsidian-crown-sovereign',
    title: 'Obsidian Crown Sovereign Jewelry Web Kit | VIP Portal',
    description:
      'Obsidian Crown Sovereign ultra-luxury gemstone React web kit engineered for rare colored diamonds, sovereign private vaults, and invitation-only viewings.',
    image: '/web/jewelry/preview.webp',
    imageAlt: 'Obsidian Crown Sovereign luxury gemstone web portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Obsidian Crown Sovereign Web Kit', price: '490', category: 'Luxury Web Kit' },
  },

  // Fine Dining / Restaurant Kits (5)
  {
    path: '/ignis-gold-restaurant',
    title: 'Ignis Gold Fine-Dining Web Kit | Luxury Restaurant UX',
    description:
      'Ignis Gold open-fire Michelin-caliber React restaurant portal with tasting menu chapters, sommelier wine pairings, private dining rooms, and booking UX.',
    image: '/web/restaurants/preview.webp',
    imageAlt: 'Ignis Gold fine-dining restaurant luxury web portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Ignis Gold Restaurant Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/villa-solis',
    title: 'Villa Solis Amalfi Restaurant Web Kit | Coastal Dining',
    description:
      'Villa Solis Amalfi sunlit Mediterranean hospitality React portal crafted for coastal fine-dining venues, cliffside terraces, and seasonal degustation menus.',
    image: '/web/restaurants/preview.webp',
    imageAlt: 'Villa Solis Amalfi Mediterranean restaurant portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Villa Solis Amalfi Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/kurokawa-kaiseki',
    title: 'Kurokawa Kaiseki Omakase Web Kit | Japanese Dining UX',
    description:
      'Kurokawa Kaiseki minimalist Japanese omakase React website featuring serene typographic rhythm, chef counter reservations, and seasonal course storytelling.',
    image: '/web/restaurants/preview.webp',
    imageAlt: 'Kurokawa Kaiseki Japanese fine-dining web portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Kurokawa Kaiseki Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/maison-lumiere',
    title: 'Maison Lumiere Paris Restaurant Web Kit | Haute Cuisine',
    description:
      'Maison Lumiere Paris grand gastronomy React portal designed for Michelin-starred French dining rooms, champagne cellars, and concierge table reservations.',
    image: '/web/restaurants/preview.webp',
    imageAlt: 'Maison Lumiere Paris haute cuisine restaurant portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Maison Lumiere Paris Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/sol-y-obsidiana',
    title: 'Sol y Obsidiana Nikkei Restaurant Web Kit | Hospitality',
    description:
      'Sol y Obsidiana contemporary Nikkei fine-dining React portal uniting bold architectural aesthetics, tasting course showcases, and executive table booking.',
    image: '/web/restaurants/preview.webp',
    imageAlt: 'Sol y Obsidiana Nikkei luxury restaurant portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Sol y Obsidiana Restaurant Web Kit', price: '490', category: 'Luxury Web Kit' },
  },

  // Architectural Real Estate / Villas & Penthouses Kits (5)
  {
    path: '/solis-sky-penthouses',
    title: 'Solis Sky Penthouses Real Estate Web Kit | Luxury UX',
    description:
      'Solis Sky Penthouses trophy real estate React portal built for ultra-prime skyline residences, architectural floorplans, and private broker walkthroughs.',
    image: '/web/villas/preview.webp',
    imageAlt: 'Solis Sky Penthouses luxury real estate web portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Solis Sky Penthouses Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/coastal-cliff-estates',
    title: 'Coastal Cliff Estates Villa Web Kit | Luxury Property',
    description:
      'Coastal Cliff Estates architectural villa React portal engineered for oceanfront developments, infinity-pool estates, and international private client desks.',
    image: '/web/villas/preview.webp',
    imageAlt: 'Coastal Cliff Estates oceanfront architectural villa portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Coastal Cliff Estates Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/monolith-desert-villas',
    title: 'Monolith Desert Villas Architecture Web Kit | Estate',
    description:
      'Monolith Desert Villas brutalist-luxury real estate React showcase highlighting sculpted stone residences, desert twilight light, and off-market dossiers.',
    image: '/web/villas/preview.webp',
    imageAlt: 'Monolith Desert Villas architectural real estate portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Monolith Desert Villas Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/nordic-alpine-sanctuaries',
    title: 'Nordic Alpine Sanctuaries Chalet Web Kit | Real Estate',
    description:
      'Nordic Alpine Sanctuaries turnkey React portal tailored for timber-and-glass mountain chalets, ski-in estates, and private European property brokerages.',
    image: '/web/villas/preview.webp',
    imageAlt: 'Nordic Alpine Sanctuaries luxury mountain chalet portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Nordic Alpine Sanctuaries Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
  {
    path: '/sovereign-island-mandates',
    title: 'Sovereign Island Mandates Real Estate Web Kit | Private',
    description:
      'Sovereign Island Mandates turnkey React web platform for private island acquisitions, resort estates, and confidential UHNW real estate advisory firms.',
    image: '/web/villas/preview.webp',
    imageAlt: 'Sovereign Island Mandates private island real estate portal',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'Sovereign Island Mandates Web Kit', price: '490', category: 'Luxury Web Kit' },
  },
];

const COMMERCIAL_ENGINES_SEO_ENTRIES = [
  {
    path: '/v8-standard-16mp',
    title: '16MP Standard Commercial Visual Workspace | V10 Suite',
    description:
      'Access the V10 16MP commercial visual workspace for rapid campaign prototyping, clean sRGB layout testing, and agency-ready digital asset evaluation.',
    image: '/og/og-stock-vault-1.jpg',
    imageAlt: 'V10 16MP Standard Commercial Visual Workspace',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'V10 16MP Commercial Workspace', price: '149', category: 'Visual Production Engine' },
  },
  {
    path: '/master-33mp',
    title: '33MP Master Print Visual Engine | Commercial Editorial',
    description:
      'Produce 33MP commercial print photography architectures engineered for luxury lookbooks, full-page magazine spreads, and high-conversion product catalogs.',
    image: '/og/og-stock-vault-1.jpg',
    imageAlt: 'V10 33MP Master Print Commercial Visual Engine',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'V10 33MP Master Engine License', price: '299', category: 'Visual Production Engine' },
  },
  {
    path: '/master-45mp',
    title: '45MP Master Campaign Visual Engine | Ultra-Detail Print',
    description:
      'Deploy 45MP ultra-detail commercial visual workflows built for architectural billboards, cosmetics macro photography, and multinational retail displays.',
    image: '/og/og-stock-vault-2.jpg',
    imageAlt: 'V10 45MP Master Campaign Visual Engine',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'V10 45MP Master Engine License', price: '490', category: 'Visual Production Engine' },
  },
  {
    path: '/master-60mp',
    title: '60MP Signature Flagship Visual Engine | OOH & Gallery',
    description:
      'Unlock 60MP flagship commercial photography protocols engineered for monumental out-of-home billboards, fine-jewelry macro plates, and museum-grade prints.',
    image: '/og/og-stock-vault-2.jpg',
    imageAlt: 'V10 60MP Signature Flagship Visual Engine',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'V10 60MP Signature Engine License', price: '790', category: 'Visual Production Engine' },
  },
  {
    path: '/extractor',
    title: 'JSON Visual DNA Extractor | Commercial Prompt Engine',
    description:
      'Extract structured optical, lighting, and material JSON DNA from campaign references to standardize commercial art direction across agency creative teams.',
    image: '/og/og-brand-book-engine.jpg',
    imageAlt: 'V10 JSON Visual DNA Extractor studio interface',
    schemaType: 'SoftwareApplication',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'V10 JSON DNA Extractor License', price: '299', applicationCategory: 'DesignApplication' },
  },
  {
    path: '/v8-debranding-extractor',
    title: 'IP-Safe Debranding JSON Extractor | Cleanroom Engine',
    description:
      'Convert visual direction references into 100% unbranded, trademark-clean JSON specifications for legally compliant commercial agency and enterprise production.',
    image: '/og/og-ip-clearance-dossier.jpg',
    imageAlt: 'V10 IP-Safe Debranding JSON Extractor',
    schemaType: 'SoftwareApplication',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'V10 IP-Safe Debranding Extractor License', price: '349', applicationCategory: 'DesignApplication' },
  },
  {
    path: '/grid-system',
    title: 'V10 Multi-Ratio Contact Sheet & Grid System | B2B Ops',
    description:
      'Construct structured 2x2, 2x3, 2x4, and 2x6 commercial storyboards and optical contact sheets across 1:1, 16:9, 21:9, and 9:16 campaign aspect ratios.',
    image: '/og/og-ad-campaign-engine.jpg',
    imageAlt: 'V10 Multi-Ratio Contact Sheet and Grid System',
    schemaType: 'SoftwareApplication',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'V10 Multi-Ratio Grid System License', price: '249', applicationCategory: 'DesignApplication' },
  },
  {
    path: '/prompt-factory',
    title: 'V10 Neural Forge & Commercial Prompt Architecture Hub',
    description:
      'Engineer deterministic, IP-safe commercial photography and cinema prompt blueprints calibrated for luxury agency campaigns, product launches, and OOH print.',
    image: '/og/og-brand-book-engine.jpg',
    imageAlt: 'V10 Neural Forge commercial prompt architecture hub',
    schemaType: 'SoftwareApplication',
    priority: '0.75',
    changefreq: 'weekly',
    offer: { name: 'V10 Neural Forge Commercial License', price: '399', applicationCategory: 'DesignApplication' },
  },
  {
    path: '/raw-reality',
    title: 'Raw Reality Optical Photography Engine | Unretouched',
    description:
      'Direct authentic editorial photography with calibrated optical lens physics, natural skin micro-texture, and unpolished documentary lighting for B2B brands.',
    image: '/og/og-stock-vault-2.jpg',
    imageAlt: 'V10 Raw Reality optical photography engine',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'V10 Raw Reality Engine License', price: '299', category: 'Visual Production Engine' },
  },
  {
    path: '/saas-protocol',
    title: 'B2B SaaS Launch & Visual Production Protocol | V10',
    description:
      'Implement the Visionary Factory V10 enterprise SaaS visual production protocol combining 150MP UI mockups, 4K launch motion, and white-label AI workflows.',
    image: '/og/og-apps-suite.jpg',
    imageAlt: 'V10 B2B SaaS Launch and Visual Production Protocol',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'V10 SaaS Visual Production Protocol', price: '490', category: 'B2B Production Blueprint' },
  },
  {
    path: '/seedance',
    title: 'Seedance 2.5 Luxury Cinema Motion Prompt Engine | V10',
    description:
      'Choreograph smooth camera arcs, macro product reveals, and luxury lighting transitions calibrated specifically for Seedance 2.5 4K commercial ad production.',
    image: '/og/og-storyboard-animatic-studio.jpg',
    imageAlt: 'V10 Seedance 2.5 Luxury Cinema Motion Prompt Engine',
    schemaType: 'SoftwareApplication',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'V10 Seedance Motion Engine License', price: '299', applicationCategory: 'MultimediaApplication' },
  },
  {
    path: '/kling',
    title: 'Kling 4.0 Commercial Physics Motion Prompt Engine | V10',
    description:
      'Author hyper-realistic fluid dynamics, precision camera tracking, and physical material motion blueprints engineered for Kling 4.0 commercial video campaigns.',
    image: '/og/og-storyboard-animatic-studio.jpg',
    imageAlt: 'V10 Kling 4.0 Commercial Physics Motion Prompt Engine',
    schemaType: 'SoftwareApplication',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'V10 Kling Motion Engine License', price: '299', applicationCategory: 'MultimediaApplication' },
  },
  {
    path: '/enxance',
    title: 'V10 10x Optical Master Upscale & Enhancement Protocol',
    description:
      'Transform agency campaign drafts into crisp 150MP print-ready commercial masters with micro-texture preservation, optical fidelity, and clean sRGB export.',
    image: '/og/og-prepress-preflight.jpg',
    imageAlt: 'V10 10x Optical Master Upscale and Enhancement Protocol',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'V10 10x Optical Enhancement Protocol', price: '299', category: 'Visual Enhancement System' },
  },
  {
    path: '/showroom',
    title: 'V10 Executive Commercial Showroom | 150MP Masterworks',
    description:
      'Inspect curated 150MP commercial visual masterworks, luxury product photography plates, and enterprise art-direction benchmarks from Visionary Factory V10.',
    image: '/og/og-portfolio.jpg',
    imageAlt: 'Visionary Factory V10 Executive Commercial Showroom',
    schemaType: 'CollectionPage',
    priority: '0.7',
    changefreq: 'weekly',
  },
  {
    path: '/premium-menu',
    title: 'Luxury Hospitality QR & Interactive Menu System | V10',
    description:
      'Preview turnkey luxury hospitality QR tasting menus engineered for fine-dining restaurants, five-star hotels, and private superyacht culinary programs.',
    image: '/og/og-culinary-studio.jpg',
    imageAlt: 'V10 Luxury Hospitality QR and Interactive Menu System',
    schemaType: 'Product',
    priority: '0.7',
    changefreq: 'weekly',
    offer: { name: 'V10 Luxury QR Menu System', price: '349', category: 'Hospitality Web System' },
  },
];

const LEGAL_PUBLIC_SEO_ENTRIES = [
  {
    path: '/terms',
    title: 'Commercial License & Terms of Service | AI Tools Pro',
    description:
      'Review Visionary Factory V10 commercial licensing rights, white-label agency usage terms, enterprise buyout clauses, and B2B intellectual property guidelines.',
    image: '/og-cover-v10.jpg',
    imageWidth: 1200,
    imageHeight: 630,
    imageAlt: 'Visionary Factory V10 Commercial License and Terms of Service',
    schemaType: 'WebPage',
    priority: '0.3',
    changefreq: 'monthly',
  },
  {
    path: '/privacy',
    title: 'Privacy Policy & Zero-Server Data Governance | V10',
    description:
      'Learn how AI Tools Pro Smart and Visionary Factory V10 protect B2B client confidentiality, browser-local asset processing, and encrypted transaction records.',
    image: '/og-cover-v10.jpg',
    imageWidth: 1200,
    imageHeight: 630,
    imageAlt: 'Visionary Factory V10 Privacy Policy and Data Governance',
    schemaType: 'WebPage',
    priority: '0.3',
    changefreq: 'monthly',
  },
  {
    path: '/refund',
    title: 'Digital Asset Delivery & Refund Policy | AI Tools Pro',
    description:
      'Read our transparent B2B digital asset licensing, instant source-code delivery verification, and enterprise support resolution policy for all V10 products.',
    image: '/og-cover-v10.jpg',
    imageWidth: 1200,
    imageHeight: 630,
    imageAlt: 'Visionary Factory V10 Digital Delivery and Refund Policy',
    schemaType: 'WebPage',
    priority: '0.3',
    changefreq: 'monthly',
  },
];

/**
 * All 9 standalone static HTML portals served under public/web/**
 * Included in public/sitemap.xml with trailing-slash canonical URLs matching vercel.json 308 redirects.
 */
export const V10_STANDALONE_WEB_PORTALS = [
  {
    path: '/web/watches/',
    title: 'Atelier Geneve | 60FPS Scroll-Exploded Watch Portal',
    description:
      'Interactive 60FPS scroll-exploded Swiss haute horlogerie web portal crafted by Visionary Factory V10 with precision caliber transitions and luxury editorial UX.',
    image: '/web/watches/preview.webp',
    imageAlt: 'Atelier Geneve 60FPS scroll-exploded haute horlogerie portal',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/web/villas/',
    title: 'Sovereign Architectural Villas | 60FPS Luxury Portal',
    description:
      'Interactive 60FPS luxury architectural villas showcase engineered by Visionary Factory V10 for ultra-prime real estate developers and private estate brokerages.',
    image: '/web/villas/preview.webp',
    imageAlt: 'Sovereign Architectural Villas 60FPS luxury real estate portal',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/web/jewelry/',
    title: 'Maison Lumiere | 60FPS Haute Joaillerie Web Portal',
    description:
      'Interactive 60FPS high jewelry web portal crafted by Visionary Factory V10 for Geneva and Paris diamond maisons with sunlit macro gem transitions and salon UX.',
    image: '/web/jewelry/preview.webp',
    imageAlt: 'Maison Lumiere 60FPS Haute Joaillerie luxury web portal',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/web/superyachts/',
    title: 'Maison Maritime | 60FPS Bespoke Superyacht Fleet Hub',
    description:
      'Interactive 60FPS scroll-exploded superyacht fleet web portal showcasing five flagship vessels across twilight, coastal, and champagne sovereign collections.',
    image: '/web/superyachts/preview.webp',
    imageAlt: 'Maison Maritime 60FPS bespoke superyacht fleet portal',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/web/restaurants/',
    title: 'Grand Collection | 10 Sunlit 60FPS Restaurant Portals',
    description:
      'Explore 10 sunlit 60FPS luxury restaurant web portals crafted by Visionary Factory V10 for Michelin fine dining, hotel groups, and hospitality agencies.',
    image: '/web/restaurants/preview.webp',
    imageAlt: 'Grand Collection 10 sunlit luxury 60FPS restaurant portals',
    priority: '0.85',
    changefreq: 'weekly',
  },
  {
    path: '/web/aviation/',
    title: 'Aero Atelier | 60FPS Private Aviation Fleet Web Hub',
    description:
      'Master 60FPS sunlit Private Aviation Fleet hub showcasing Azure Sapphire, Atelier Emerald, and Aurum Horizon interactive aircraft portals for charter desks.',
    image: '/web/aviation/preview.webp',
    imageAlt: 'Aero Atelier 60FPS Private Aviation Fleet master web hub',
    priority: '0.85',
    changefreq: 'weekly',
  },
  {
    path: '/web/aviation/atelier/',
    title: 'Atelier Emerald | 60FPS Transatlantic Jet Web Portal',
    description:
      'Interactive 201-frame 60FPS sunlit private aviation portal for Atelier Emerald with British Racing Emerald livery, walnut-brass cabins, and flight telemetry.',
    image: '/web/aviation/preview.webp',
    imageAlt: 'Atelier Emerald 60FPS transatlantic flagship jet portal',
    priority: '0.75',
    changefreq: 'weekly',
  },
  {
    path: '/web/aviation/aurum/',
    title: 'Aurum Horizon | 60FPS Sovereign VVIP Jet Web Portal',
    description:
      'Interactive 201-frame 60FPS Pearl-White and Cashmere Sand VVIP aircraft web portal engineered by Visionary Factory V10 for sovereign ultra-long-range charters.',
    image: '/web/aviation/preview.webp',
    imageAlt: 'Aurum Horizon 60FPS pearl-white sovereign VVIP jet portal',
    priority: '0.75',
    changefreq: 'weekly',
  },
  {
    path: '/web/aviation/sapphire/',
    title: 'Azure Sapphire | 60FPS Ultra-Long-Range Jet Portal',
    description:
      'Interactive 201-frame 60FPS Sky White and Royal Sapphire ultra-long-range jet portal with stratospheric telemetry, range specs, and charter reservation UX.',
    image: '/web/aviation/preview.webp',
    imageAlt: 'Azure Sapphire 60FPS ultra-long-range private jet portal',
    priority: '0.75',
    changefreq: 'weekly',
  },
];

export const V10_PUBLIC_SEO_ROUTES = [
  ...CORE_PUBLIC_SEO_ENTRIES,
  ...STANDALONE_TOOL_SEO_ENTRIES,
  ...STUDIO_SEO_ENTRIES,
  ...TURNKEY_KITS_SEO_ENTRIES,
  ...COMMERCIAL_ENGINES_SEO_ENTRIES,
  ...LEGAL_PUBLIC_SEO_ENTRIES,
];

export const V10_PUBLIC_SEO_BY_PATH = Object.fromEntries(
  V10_PUBLIC_SEO_ROUTES.map((entry) => [entry.path, entry])
);

/**
 * Public alias paths that render an existing public page component.
 * They resolve to their canonical public entry so Google consolidates link equity
 * to the exact canonical URL without duplicate-content dilution.
 */
export const V10_ALIAS_TO_CANONICAL = {
  '/motion-ads': '/video-ads',
  '/neural-forge': '/prompt-factory',
  '/client-vault': '/apps/client-vault',
  '/product-3d-studio': '/apps/product-3d-studio',
  '/mockup-composer': '/apps/mockup-composer',
  '/scroll-engine-studio': '/apps/scroll-engine-studio',
  '/asset-cleanroom': '/apps/asset-cleanroom',
  '/apps/cleanroom-batch': '/apps/asset-cleanroom',
  '/cleanroom-batch': '/apps/asset-cleanroom',
  '/culinary-studio': '/apps/culinary-studio',
  '/agency-pitch-deck': '/apps/agency-pitch-deck',
  '/apps/b2b-proposal-studio': '/apps/agency-pitch-deck',
  '/b2b-proposal-studio': '/apps/agency-pitch-deck',
  '/ad-campaign-engine': '/apps/ad-campaign-engine',
  '/brand-book-studio': '/apps/brand-book-studio',
  '/before-after-studio': '/apps/before-after-studio',
  '/prepress-preflight': '/apps/prepress-preflight',
  '/ux-audit-studio': '/apps/ux-audit-studio',
  '/scope-gatekeeper': '/apps/scope-gatekeeper',
  '/onboarding-validator': '/apps/onboarding-validator',
  '/retainer-roi-studio': '/apps/retainer-roi-studio',
  '/ip-clearance-dossier': '/apps/ip-clearance-dossier',
  '/campaign-localizer': '/apps/campaign-localizer',
  '/sow-profit-architect': '/apps/sow-profit-architect',
  '/apps/profit-architect': '/apps/sow-profit-architect',
  '/profit-architect': '/apps/sow-profit-architect',
  '/ad-preflight-lab': '/apps/ad-preflight-lab',
  '/brand-book-engine': '/apps/brand-book-engine',
  '/apps/brand-prompt-architect': '/apps/brand-book-engine',
  '/brand-prompt-architect': '/apps/brand-book-engine',
  '/packaging-dieline-studio': '/apps/packaging-dieline-studio',
  '/storyboard-animatic-studio': '/apps/storyboard-animatic-studio',
  '/client-proofing-room': '/apps/client-proofing-room',
  '/ip-provenance-vault': '/apps/ip-provenance-vault',
  '/apps/provenance-vault': '/apps/ip-provenance-vault',
  '/provenance-vault': '/apps/ip-provenance-vault',
  '/aviation-starter-kit': '/aviation-charter-kit',
  '/aviation-skyglass-aviation': '/aviation-skyglass-kit',
  '/aviation-page-5': '/aviation-skyglass-kit',
  '/yacht-charter-kit': '/superyacht-charter-kit',
  '/yacht-page-1': '/superyacht-charter-kit',
  '/yacht-page-2': '/aegean-yacht-kit',
  '/yacht-page-3': '/nautilus-yacht-kit',
  '/yacht-page-4': '/sapphire-yacht-kit',
  '/yacht-page-5': '/tideglass-yacht-kit',
  '/watch-kit': '/abyss-chronograph',
  '/watch-page-1': '/abyss-chronograph',
  '/watch-page-2': '/atelier-horology',
  '/watch-page-3': '/meridian-watch-house',
  '/watch-page-4': '/lumen-watch-collective',
  '/watch-page-5': '/monarch-timepieces',
  '/ignis-gold': '/ignis-gold-restaurant',
  '/diamonds-kit': '/verdant-orangerie-jewels',
  '/diamond-page-1': '/verdant-orangerie-jewels',
  '/diamond-page-2': '/solenne-high-jewelry',
  '/diamond-page-3': '/celeste-orbital-vault',
  '/diamond-page-4': '/aurelia-lumina-maison',
  '/diamond-page-5': '/obsidian-crown-sovereign',
  '/real-estate-kit': '/solis-sky-penthouses',
  '/villa-page-2': '/coastal-cliff-estates',
  '/villa-page-3': '/monolith-desert-villas',
  '/villa-page-4': '/nordic-alpine-sanctuaries',
  '/villa-page-5': '/sovereign-island-mandates',
};

export function normalizeSeoPath(rawPath) {
  if (!rawPath || typeof rawPath !== 'string') return '/';
  let clean = rawPath.split('#')[0].split('?')[0].trim();
  if (!clean.startsWith('/')) clean = `/${clean}`;
  if (clean.length > 1) clean = clean.replace(/\/+$/, '');
  return clean;
}

export function getAbsoluteUrl(pathOrUrl) {
  if (!pathOrUrl) return `${SITE_ORIGIN}/`;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const clean = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_ORIGIN}${clean}`;
}

export function getImageMimeType(imgPath) {
  if (/\.webp(?:\?|$)/i.test(imgPath || '')) return 'image/webp';
  if (/\.png(?:\?|$)/i.test(imgPath || '')) return 'image/png';
  return 'image/jpeg';
}

/**
 * Resolves full SEO metadata for any React Router pathname.
 * Strict Allowlist: any route not in V10_PUBLIC_SEO_BY_PATH (or its public aliases)
 * is treated as private / utility and locked with `noindex, nofollow, noarchive`.
 */
export function resolveSeoForPath(pathname) {
  const normalized = normalizeSeoPath(pathname);
  const direct = V10_PUBLIC_SEO_BY_PATH[normalized];
  const canonicalPath = direct ? direct.path : V10_ALIAS_TO_CANONICAL[normalized];
  const entry = canonicalPath ? V10_PUBLIC_SEO_BY_PATH[canonicalPath] : null;

  if (!entry) {
    return {
      isPublic: false,
      noIndex: true,
      path: normalized,
      canonicalUrl: null,
      title: `Private Workspace | ${SITE_NAME}`,
      description: 'Authorized private workspace for Visionary Factory V10.',
      robots: ROBOTS_NOINDEX,
      googlebot: ROBOTS_NOINDEX,
    };
  }

  const canonicalUrl =
    entry.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${entry.path}`;
  const imagePath = entry.image || DEFAULT_OG_IMAGE;
  const imageUrl = getAbsoluteUrl(imagePath);

  return {
    isPublic: true,
    noIndex: false,
    path: entry.path,
    canonicalUrl,
    title: entry.title,
    description: entry.description,
    robots: ROBOTS_INDEX,
    googlebot: ROBOTS_GOOGLEBOT,
    ogType: entry.ogType || 'website',
    imagePath,
    imageUrl,
    imageType: getImageMimeType(imagePath),
    imageWidth: String(entry.imageWidth || 1200),
    imageHeight: String(entry.imageHeight || 675),
    imageAlt: entry.imageAlt || entry.title,
    schemaType: entry.schemaType || 'WebPage',
    offer: entry.offer || null,
    jsonLd: buildJsonLdGraph(entry, canonicalUrl, imageUrl),
  };
}

function buildOfferNode(offer, canonicalUrl) {
  if (!offer) return null;
  if (offer.lowPrice && offer.highPrice) {
    return {
      '@type': 'AggregateOffer',
      priceCurrency: 'USD',
      lowPrice: String(offer.lowPrice),
      highPrice: String(offer.highPrice),
      availability: 'https://schema.org/InStock',
      url: canonicalUrl,
    };
  }
  if (offer.price) {
    return {
      '@type': 'Offer',
      priceCurrency: 'USD',
      price: String(offer.price),
      availability: 'https://schema.org/InStock',
      url: canonicalUrl,
    };
  }
  return null;
}

function buildBreadcrumbs(entry, canonicalUrl) {
  const items = [
    {
      '@type': 'ListItem',
      position: 1,
      name: SITE_NAME,
      item: `${SITE_ORIGIN}/`,
    },
  ];
  if (entry.path.startsWith('/apps/')) {
    items.push({
      '@type': 'ListItem',
      position: 2,
      name: 'V10 Browser Studios',
      item: `${SITE_ORIGIN}/apps`,
    });
    items.push({
      '@type': 'ListItem',
      position: 3,
      name: entry.title,
      item: canonicalUrl,
    });
  } else if (entry.path.startsWith('/ui-ux/')) {
    items.push({
      '@type': 'ListItem',
      position: 2,
      name: 'UI/UX Design Systems',
      item: `${SITE_ORIGIN}/ui-ux`,
    });
    items.push({
      '@type': 'ListItem',
      position: 3,
      name: entry.title,
      item: canonicalUrl,
    });
  } else if (entry.path !== '/') {
    items.push({
      '@type': 'ListItem',
      position: 2,
      name: entry.title,
      item: canonicalUrl,
    });
  }
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items,
  };
}

export function buildJsonLdGraph(entry, canonicalUrl, imageUrl) {
  const orgNode = {
    '@type': 'Organization',
    '@id': `${SITE_ORIGIN}/#organization`,
    name: BRAND_ORG_NAME,
    url: SITE_ORIGIN,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_ORIGIN}${BRAND_LOGO}`,
    },
    image: `${SITE_ORIGIN}${DEFAULT_OG_IMAGE}`,
    email: BRAND_EMAIL,
    founder: {
      '@type': 'Person',
      name: 'Goran Damnjanović',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'B2B enterprise sales',
      email: BRAND_EMAIL,
      availableLanguage: ['English'],
    },
  };

  if (entry.schemaType === 'Home' || entry.path === '/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        orgNode,
        {
          '@type': 'WebSite',
          '@id': `${SITE_ORIGIN}/#website`,
          url: `${SITE_ORIGIN}/`,
          name: BRAND_ORG_NAME,
          description: entry.description,
          publisher: { '@id': `${SITE_ORIGIN}/#organization` },
          inLanguage: 'en-US',
        },
        {
          '@type': 'WebPage',
          '@id': `${SITE_ORIGIN}/#webpage`,
          url: `${SITE_ORIGIN}/`,
          name: entry.title,
          description: entry.description,
          isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
          about: { '@id': `${SITE_ORIGIN}/#organization` },
          primaryImageOfPage: {
            '@type': 'ImageObject',
            url: imageUrl,
            width: Number(entry.imageWidth || 1200),
            height: Number(entry.imageHeight || 630),
          },
        },
      ],
    };
  }

  const offerNode = buildOfferNode(entry.offer, canonicalUrl);
  const breadcrumbs = buildBreadcrumbs(entry, canonicalUrl);

  if (entry.schemaType === 'SoftwareApplication') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'SoftwareApplication',
          '@id': `${canonicalUrl}#software`,
          name: entry.offer?.name || entry.title,
          description: entry.description,
          url: canonicalUrl,
          image: imageUrl,
          operatingSystem: 'Web Browser',
          applicationCategory: entry.offer?.applicationCategory || 'BusinessApplication',
          publisher: {
            '@type': 'Organization',
            '@id': `${SITE_ORIGIN}/#organization`,
            name: BRAND_ORG_NAME,
            url: SITE_ORIGIN,
          },
          ...(offerNode ? { offers: offerNode } : {}),
        },
        breadcrumbs,
      ],
    };
  }

  if (entry.schemaType === 'Product') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          '@id': `${canonicalUrl}#product`,
          name: entry.offer?.name || entry.title,
          description: entry.description,
          url: canonicalUrl,
          image: imageUrl,
          category: entry.offer?.category || 'B2B Digital Asset',
          brand: {
            '@type': 'Brand',
            name: SITE_NAME,
          },
          ...(offerNode ? { offers: offerNode } : {}),
        },
        breadcrumbs,
      ],
    };
  }

  if (entry.schemaType === 'CollectionPage') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${canonicalUrl}#collection`,
          url: canonicalUrl,
          name: entry.title,
          description: entry.description,
          inLanguage: 'en-US',
          isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
          primaryImageOfPage: {
            '@type': 'ImageObject',
            url: imageUrl,
            width: Number(entry.imageWidth || 1200),
            height: Number(entry.imageHeight || 675),
          },
          ...(offerNode
            ? {
                mainEntity: {
                  '@type': 'Product',
                  name: entry.offer?.name || entry.title,
                  description: entry.description,
                  image: imageUrl,
                  category: entry.offer?.category || 'B2B Creative Assets',
                  brand: { '@type': 'Brand', name: SITE_NAME },
                  offers: offerNode,
                },
              }
            : {}),
        },
        breadcrumbs,
      ],
    };
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: entry.title,
        description: entry.description,
        inLanguage: 'en-US',
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: imageUrl,
          width: Number(entry.imageWidth || 1200),
          height: Number(entry.imageHeight || 675),
        },
      },
      breadcrumbs,
    ],
  };
}
