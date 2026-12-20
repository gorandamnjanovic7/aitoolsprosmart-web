// ============================================================================
// FAJL: netlify/functions/hermes-concierge.mjs
// Serverless Hermes AI Sales Concierge on Netlify
// - Real-time 60-second TTL Firestore catalog sync via ./hermes-catalog.mjs
// - Zero manual edits / zero Netlify rebuilds when new ZIPs are uploaded
// - Preserves all 11 Restaurant v2 packages + 5 other 60FPS luxury verticals
// - Routes custom B2B / sample requests strictly to info@aitoolsprosmart.com
// ============================================================================

import { getAutoCatalogManifest, loadLiveFirestoreCatalog } from './hermes-catalog.mjs';

const AUTO_MANIFEST = getAutoCatalogManifest();

const OFFICIAL_B2B_EMAIL = 'info@aitoolsprosmart.com';
const OFFICIAL_WHATSAPP = 'https://wa.me/381648201496';
const VERIFIED_CATALOG_TOTAL_IMAGES = AUTO_MANIFEST?.collections?.assets?.totalImages ?? 1615;
const VERIFIED_CLEAN_CAMPAIGN_SCENES = AUTO_MANIFEST?.collections?.assets?.cleanCampaignScenes ?? 1366;
const VERIFIED_CLEAN_VIDEOS = AUTO_MANIFEST?.collections?.assets?.totalVideos ?? 140;
const VERIFIED_CLEAN_MOCKUP_SURFACES = AUTO_MANIFEST?.collections?.assets?.cleanMockupSurfaces ?? 225;
const VERIFIED_CLEAN_MOCKUP_BREAKDOWN =
  AUTO_MANIFEST?.collections?.assets?.cleanMockupBreakdownText ||
  '57 Billboards, 72 Wall Mockups, 39 Executive Plaques & 57 Device Screens';
const VERIFIED_CATALOG_BUNDLES = AUTO_MANIFEST?.collections?.assets?.totalBundles ?? 111;
const MANIFEST_STUDIOS_TOTAL = AUTO_MANIFEST?.studios?.total ?? 25;
const MANIFEST_STUDIOS_AUDITED = AUTO_MANIFEST?.studios?.audited ?? MANIFEST_STUDIOS_TOTAL;
const MANIFEST_PER_APP_ANNUAL =
  AUTO_MANIFEST?.studios?.perAppAnnualUsd ?? Math.round(1490 / MANIFEST_STUDIOS_TOTAL);
const MANIFEST_PRO_PRICE_RANGE =
  AUTO_MANIFEST?.studios?.proPriceRange?.formatted || '$199 – $790';
const MANIFEST_WL_PRICE_RANGE =
  AUTO_MANIFEST?.studios?.whiteLabelPriceRange?.formatted || '$690 – $2,490';
const MANIFEST_OBSIDIAN_PROMPTS = AUTO_MANIFEST?.collections?.obsidianGoldPrompts ?? 7200;
const MANIFEST_OBSIDIAN_PROMPTS_LABEL = MANIFEST_OBSIDIAN_PROMPTS.toLocaleString('en-US');
const MANIFEST_RESTAURANTS_COUNT = AUTO_MANIFEST?.collections?.restaurants60fps?.portalsCount ?? 10;
const MANIFEST_SHOWCASE_VERTICALS =
  AUTO_MANIFEST?.collections?.luxuryShowcases60fps?.verticalsCount ?? 6;
const MANIFEST_AI_AGENTS_HEADLINE =
  AUTO_MANIFEST?.collections?.aiAgents?.displayHeadlineCount || '29+';
const MANIFEST_ACTIVE_CORE_ROUTES = Array.isArray(AUTO_MANIFEST?.routes?.coreProductRoutes)
  ? AUTO_MANIFEST.routes.coreProductRoutes
  : [];
const MANIFEST_SYNCED_AT = AUTO_MANIFEST?.lastSyncedAt || null;
const HIDDEN_ADMIN_ROUTE_RE = /(?:https?:\/\/aitoolsprosmart\.com)?\/goran(?:-(?:exif|meta|unique|mystic))?\b/gi;

function sanitizeHermesOutput(text) {
  if (!text) return '';
  return String(text)
    .replace(/aitoolsprosma[tr]*t?@gmail\.com/gi, OFFICIAL_B2B_EMAIL)
    .replace(HIDDEN_ADMIN_ROUTE_RE, '/apps');
}

function isHiddenAdminItem(item) {
  const r = String(item?.route || item?.kitRoute || '').trim();
  return /^\/goran(?:-(?:exif|meta|unique|mystic))?(?:$|[/?#])/i.test(r);
}

const BASELINE_SHOWCASES = [
  {
    id: 'showcase_60fps_restaurants_master',
    type: '60FPS LIVE • 10-IN-1 MASTER BUNDLE',
    category: 'showcases',
    title: '10-in-1 Sunlit Light-Luxury 60FPS Restaurant Collection (Master Hub + Portals 01–10)',
    specs: '6 Aerial Drone Heroes + 4 Cinema Sliders • Single-Portal Compiler • Unlimited Agency Rights',
    price: '$1,490 Master / $490 Single',
    route: '/ui-ux/showcases#restaurant-collection-10',
    demoUrl: '/web/restaurants/index.html',
    image: '/web/restaurants/preview.webp',
    keywords: '60fps restaurant restaurants restoran restorani fine dining gastronomie michelin hospitality light luxury sunlit master bundle 10-in-1 villa verde orangerie kuroshio kaiseki aurelia littoral vespera pavilion chalet solstice imperial jade palazzo mattone hotel particulier vault 127 silk ember /web/restaurants'
  },
  {
    id: 'showcase_60fps_restaurants_single',
    type: '60FPS SINGLE RESTAURANT PORTALS (01–10)',
    category: 'showcases',
    title: 'Individual Light-Luxury 60FPS Restaurant Websites (Portals 01–10)',
    specs: 'Standalone React/Vite Source + Static dist/ + Drone Video/Slider + White-Label License',
    price: '$490 Source / $990 Turnkey',
    route: '/ui-ux/showcases#restaurant-collection-10',
    demoUrl: '/web/restaurants/index.html#/portal-01',
    image: '/web/restaurants/thumbs/portal-01.webp',
    keywords: 'single restaurant website portal 01 02 03 04 05 06 07 08 09 10 italian french japanese mediterranean seafood alpine chinese pasta brasserie fusion dining template 490'
  },
  {
    id: 'showcase_60fps_aviation',
    type: '60FPS LIVE • 4-PORTAL JET FLEET',
    category: 'showcases',
    title: 'Private Aviation 60FPS Fleet (4 Sunlit Portals: Hub, Sapphire, Atelier, Aurum)',
    specs: '603 WebP Frames • 63 Daylight Visuals • White-Label .ZIP',
    price: '$490 Source / $990 Turnkey',
    route: '/ui-ux/showcases',
    demoUrl: '/web/aviation/index.html',
    image: '/web/aviation/preview.webp',
    keywords: '60fps aviation avioni private jet charter sapphire atelier aurum sunlit fleet /web/aviation'
  },
  {
    id: 'showcase_60fps_superyachts',
    type: '60FPS LIVE • 5-YACHT FLEET',
    category: 'showcases',
    title: 'Superyachts 60FPS Fleet (5 Portals • 1,205 Frames)',
    specs: 'Aura Twilight 52M, Nocturne Royale 58M, Solaris Horizon 48M, Azurea Coast 50M, Champagne Sovereign 55M',
    price: '$490 Source / $990 Turnkey',
    route: '/ui-ux/showcases',
    demoUrl: '/web/superyachts/index.html',
    image: '/web/superyachts/preview.webp',
    keywords: '60fps superyacht superyachts yacht jahte fleet /web/superyachts'
  },
  {
    id: 'showcase_60fps_watches',
    type: '60FPS PORTAL • LIVE DEMO',
    category: 'showcases',
    title: 'Swiss Chronograph 60FPS Exploded Watch Portal (603 Frames)',
    specs: '3 Calibres • 60FPS Scroll Canvas • 18 Macro Visuals',
    price: '$490 Source / $990 Turnkey',
    route: '/ui-ux/showcases',
    demoUrl: '/web/watches/index.html',
    image: '/web/watches/preview.webp',
    keywords: '60fps watch watches sat satovi swiss chronograph exploded horology /web/watches'
  },
  {
    id: 'showcase_60fps_villas',
    type: '60FPS PORTAL • LIVE DEMO',
    category: 'showcases',
    title: 'Signature Estates & Architectural Villa Sanctuaries 60FPS Portal',
    specs: 'Multi-Estate Architecture • VIP Concierge • Zero Server Cost',
    price: '$490 Source / $990 Turnkey',
    route: '/ui-ux/showcases',
    demoUrl: '/web/villas/index.html',
    image: '/web/villas/preview.webp',
    keywords: '60fps villa villas vile nekretnine real estate architectural portal /web/villas'
  },
  {
    id: 'showcase_60fps_jewelry',
    type: '60FPS PORTAL • LIVE DEMO',
    category: 'showcases',
    title: 'Maison Lumière — Levitating High Jewelry 60FPS Portal',
    specs: '603 WebP Frames • Diamond & Muzo Emerald • Macro Vault',
    price: '$490 Source / $990 Turnkey',
    route: '/ui-ux/showcases',
    demoUrl: '/web/jewelry/index.html',
    image: '/web/jewelry/preview.webp',
    keywords: '60fps jewelry nakit dijamanti diamond emerald maison lumiere joaillerie /web/jewelry'
  },
  {
    id: 'utility_obsidian_gold_vault',
    type: `${MANIFEST_OBSIDIAN_PROMPTS_LABEL} PROMPTS • DARK LUXURY PROMPT VAULT`,
    category: 'apps',
    title: 'Obsidian & 24K Gold Prompt Vault (/obsidian-gold)',
    specs: `${MANIFEST_OBSIDIAN_PROMPTS_LABEL} Composition-Locked Dark-Luxury Prompts • Live Left / Center / Right UI Negative-Space Switcher • RAW Optical Tokens & .TXT Export`,
    price: 'B2B Vault Access',
    route: '/obsidian-gold',
    image: '/og/og-brand-book-engine.jpg',
    keywords: 'obsidian gold obsidian-gold 24k gold prompt vault 7200 prompts dark luxury composition left center right ui negative space /obsidian-gold'
  },
  {
    id: 'utility_ai_agents_suite',
    type: `${MANIFEST_AI_AGENTS_HEADLINE} WHITE-LABEL AI SYSTEMS • HERMES SUITE`,
    category: 'agents',
    title: `${MANIFEST_AI_AGENTS_HEADLINE} Turnkey White-Label AI Agents & Enterprise Multi-Agent Systems (/ai-agents)`,
    specs: 'Full Source Code • Custom White-Label Hermes Concierge ($1,900) • 86-City Client Hunter • Zero Monthly SaaS Fees',
    price: '$199 – $14,500',
    route: '/ai-agents',
    image: '/og/og-ai-agents.jpg',
    keywords: 'ai agents hermes multi-agent white label concierge aurelia pulse lead hunter /ai-agents'
  },
  {
    id: 'utility_prompt_engines',
    type: 'PROMPT ENGINES & MASTER UPSCALERS',
    category: 'apps',
    title: 'Neural Forge Prompt Factory, 10X Enhancer & 60MP Upscalers (/prompt-factory)',
    specs: 'Neural Forge • Raw Reality • Seedance 2.0 • Kling 3.0 • 16MP–60MP Print Upscalers • Portfolio (/portfolio)',
    price: 'Interactive Suite',
    route: '/prompt-factory',
    image: '/og/og-portfolio.jpg',
    keywords: 'prompt factory neural forge raw reality seedance kling enhancer portfolio /prompt-factory /portfolio'
  },
  {
    id: 'utility_apps_suite',
    type: `ENTERPRISE BROWSER SUITE • ${MANIFEST_STUDIOS_AUDITED}/${MANIFEST_STUDIOS_TOTAL} AUDITED STUDIOS`,
    category: 'apps',
    title: `V10 Enterprise Browser Suite — ${MANIFEST_STUDIOS_TOTAL} Zero-Server B2B Studios (/apps)`,
    specs: `${MANIFEST_STUDIOS_TOTAL} Standalone Studios (${MANIFEST_PRO_PRICE_RANGE} Pro · ${MANIFEST_WL_PRICE_RANGE} WL) + Universal English "How It Works & ROI" Modals • $199/mo or $1,490/yr (~$${MANIFEST_PER_APP_ANNUAL}/app/yr) White-Label Pass`,
    price: '$199/mo · $1,490/yr',
    route: '/apps',
    image: '/og/og-apps-suite.jpg',
    keywords: `studios apps suite browser studio zero-server agency pass how it works roi modal /apps ${MANIFEST_STUDIOS_TOTAL}`
  },
  {
    id: 'utility_packaging_dieline',
    type: 'NEW #22 • PACKAGING DIE-LINE & GOLD-FOIL STUDIO',
    category: 'apps',
    title: 'V10 · Packaging Die-Line & Gold-Foil Pre-Press Studio',
    specs: 'Parametric W×H×D (mm) • 5 Luxury Templates • 24K Gold/Silver/Rose-Gold Foil & Spot-UV Light Sweep • Vector PDF, .SVG & 4K Board',
    price: '$590 Pro / $1,990 White-Label',
    route: '/apps/packaging-dieline-studio',
    image: '/og/og-packaging-dieline-studio.webp',
    keywords: 'packaging dieline die-line gold foil spot uv prepress perfume carton rigid magnetic box cosmetic label boutique bag watch sleeve svg pdf 4k /apps/packaging-dieline-studio'
  },
  {
    id: 'utility_storyboard_animatic',
    type: 'NEW #23 • STORYBOARD, 60FPS ANIMATIC & MOTION PROMPTS',
    category: 'apps',
    title: "V10 · Director's Storyboard, Animatic & Motion-Prompt Studio",
    specs: '6–12 Shots • 60FPS Canvas Live Animatic • SMPTE Timecode • Runway Gen-4, Google Veo, Kling 4.0 & Luma Prompts • Treatment PDF, 4K Sheet & ZIP',
    price: '$590 Pro / $1,990 White-Label',
    route: '/apps/storyboard-animatic-studio',
    image: '/og/og-storyboard-animatic-studio.webp',
    keywords: 'director storyboard animatic 60fps runway gen-4 google veo kling 4.0 luma motion prompt smpte timecode treatment pdf contact sheet zip /apps/storyboard-animatic-studio'
  },
  {
    id: 'utility_client_proofing_room',
    type: 'NEW #24 • VISUAL PROOFING & HANDWRITTEN SIGN-OFF ROOM',
    category: 'apps',
    title: 'V10 · Client Visual Proofing & Revision Sign-Off Room',
    specs: 'A/B Split Wipe • 4× Loupe • Spatial Numbered Pins • Live ?proof= Room • HTML5 Canvas Handwritten Approval (V10-APPR-XXXX) • Sign-Off PDF & 4K Board',
    price: '$490 Pro / $1,890 White-Label',
    route: '/apps/client-proofing-room',
    image: '/og/og-client-proofing-room.webp',
    keywords: 'client visual proofing revision sign off room split wipe 4x loupe spatial pins live proof link canvas signature approval certificate pdf 4k /apps/client-proofing-room'
  },
  {
    id: 'utility_ip_provenance_vault',
    type: 'NEW #25 • EXIF SCRUBBER, IPTC COPYRIGHT & SHA-256 VAULT',
    category: 'apps',
    title: 'V10 · Agency EXIF Scrubber, IPTC Copyright & Provenance Vault',
    specs: 'Batch 1–50+ PNG/JPEG/WebP AI-Prompt & EXIF Scrubber • Clean Copyright Embed • Web Crypto SHA-256 • Scrubbed Masters .ZIP & Certificate PDF',
    price: '$590 Pro / $1,990 White-Label',
    route: '/apps/ip-provenance-vault',
    image: '/og/og-ip-provenance-vault.webp',
    keywords: 'exif scrubber iptc copyright provenance vault batch png text itxt ai prompt leak jpeg app1 gps sha-256 certificate pdf zip /apps/ip-provenance-vault'
  },
  {
    id: 'utility_ad_preflight_lab',
    type: 'NEW #20 • EYE-TRACKING HEATMAP & AD PRE-FLIGHT LAB',
    category: 'apps',
    title: 'V10 · Ad Pre-Flight & Eye-Tracking Heatmap Lab',
    specs: '3s Web Worker Saliency • #1→#4 Fixation Path • ROI Attention % • 6-Channel Safe-Zones • 300/150 DPI & CMYK TAC >300% • 4K Board/PDF/fflate ZIP',
    price: '$490 Pro / $1,890 White-Label',
    route: '/apps/ad-preflight-lab',
    image: '/og/og-ad-preflight-lab.webp',
    keywords: 'ad preflight eye tracking heatmap saliency 3s fixation path roi safe zone 6-channel dpi cmyk tac 4k board pdf zip /apps/ad-preflight-lab'
  },
  {
    id: 'utility_brand_book_engine',
    type: 'NEW #21 • AI BRAND BOOK & 80-PROMPT ENGINE',
    category: 'apps',
    title: 'V10 · Custom AI Brand Book & Prompt Engine Architect',
    specs: '6 Luxury Brand DNA Presets + V10 Style Refs • HEX-to-Material Translator • 80-Prompt Commercial English Vault (8 Verticals incl. Architecture & Villas) • 21:9 Ultrawide • Client .HTML Engine • Brand Bible PDF • 48h Turnkey Bespoke ($499/$1,690)',
    price: '$499 Pro / $1,690 Agency',
    route: '/apps/brand-book-engine',
    image: '/og/og-brand-book-engine.webp',
    keywords: 'custom ai brand book prompt engine architect brand-prompt-architect 80 prompt 70 prompt vault architecture villas hex material lock 21:9 ultrawide client html generator brand bible pdf 48h bespoke 499 1690 /apps/brand-book-engine /apps/brand-prompt-architect'
  },
  {
    id: 'utility_brand_book_studio',
    type: 'EXECUTIVE BRAND GUIDELINES STUDIO',
    category: 'apps',
    title: 'V10 · Executive Brand Book & Identity Guidelines Studio',
    specs: 'Luxury Monogram Crest • 5-Swatch HEX/RGB/CMYK/Pantone & WCAG 2.1 Matrix • Auto-Contrast Glass Plaques, Walls & Totems • Vector PDF & CSS/JSON Tokens',
    price: '$499 Pro / $1,990 White-Label',
    route: '/apps/brand-book-studio',
    image: '/og/og-brand-book-studio.webp',
    keywords: 'executive brand book identity guidelines studio wcag 2.1 contrast matrix hex rgb cmyk pantone clear space glass plaque wall totem monogram crest vector pdf css json tokens 499 1990 /apps/brand-book-studio /brand-book-studio'
  },
  {
    id: 'utility_ad_campaign_engine',
    type: 'UPGRADED • 20-FORMAT PAID MEDIA & OOH BILLBOARD ENGINE',
    category: 'apps',
    title: 'V10 · 20-Format Ad Campaign Engine (incl. 21:9 & 16:16 Mega Billboards)',
    specs: `20 Paid-Media & OOH Formats (Meta, LinkedIn, Google Display, YouTube 4K, 21:9 Ultra-Wide 3840×1646 Cinema/Highway LED & 16:16 2560×2560 Monumental Square LED) • ${VERIFIED_CLEAN_CAMPAIGN_SCENES.toLocaleString()}+ Clean Commercial Scenes (zero device frames) • 1-Click Batch ZIP`,
    price: '$490 Pro / $1,890 White-Label',
    route: '/apps/ad-campaign-engine',
    image: '/og/og-ad-campaign-engine.webp',
    keywords: 'ad campaign engine 20 format 20-format 18-format meta instagram reels tiktok linkedin google display youtube 4k dooh ooh billboard 21:9 16:16 ultra-wide mega square led clean scenes zip /apps/ad-campaign-engine'
  },
  {
    id: 'utility_mockup_composer',
    type: `UPGRADED #5 • ${VERIFIED_CLEAN_MOCKUP_SURFACES} BLANK SURFACES & 4K PITCH BOARD STUDIO`,
    category: 'apps',
    title: 'V10 · Billboard & Perspective Mockup Studio',
    specs: `${VERIFIED_CLEAN_MOCKUP_SURFACES} Verified Blank 150MP/4K Surfaces (${VERIFIED_CLEAN_MOCKUP_BREAKDOWN}) • 4-Corner Homography & Warp • Day / Golden Hour / Night Neon LED • 20m/50m/100m + Drive-By OOH • 4K Client Pitch Board (3840×2160 PNG)`,
    price: '$390 Pro / $1,690 White-Label',
    route: '/apps/mockup-composer',
    image: '/og/og-mockup-composer.jpg',
    keywords: 'mockup composer billboard perspective wall executive plaque glass plaque device screen blank surfaces day golden hour night neon led 20m 50m 100m drive-by 4k client pitch board /apps/mockup-composer'
  },
  {
    id: 'utility_prepress_preflight',
    type: 'UPGRADED • 16-FORMAT 300 DPI PRE-PRESS PREFLIGHT',
    category: 'apps',
    title: 'V10 · 300 DPI Large-Format & Pre-Press Preflight Studio',
    specs: `16 Print Formats (OOH Billboards, City Lights, A4/US Letter/B4 Magazines & Lookbooks, A5/DL/A6 Flyers, Tri-Fold Brochures, B2/A3/21×21 Posters, 85×55mm VIP Business Cards, Packaging & 150MP Gallery) • ${VERIFIED_CLEAN_CAMPAIGN_SCENES.toLocaleString()}+ Clean Print Visuals (zero blank mockups) • Effective DPI, Trim/Bleed/Safe, CMYK TAC >300% Heatmap, Crop-Marked PNG & Signed Cert PDF`,
    price: '$590 Pro / $1,990 White-Label',
    route: '/apps/prepress-preflight',
    image: '/og/og-prepress-preflight.webp',
    keywords: 'prepress preflight 300 dpi cmyk tac ink coverage gamut billboard city light magazine a4 us letter b4 lookbook flyer flajer a5 dl a6 postcard brochure trifold poster b2 a3 square 21x21 business card vizit karta print crop marks bleed trim safe zone certificate pdf /apps/prepress-preflight'
  },
  {
    id: 'utility_asset_cleanroom',
    type: 'UPGRADED • IMAGE + VIDEO BATCH CLEANROOM',
    category: 'apps',
    title: 'V10 · Studio Cleanroom & Batch Aspect Converter',
    specs: `16:9 / 21:9 / 9:16 / 4:5 / 1:1 Image + Video Batch Cleanroom • ${VERIFIED_CLEAN_CAMPAIGN_SCENES.toLocaleString()}+ Clean Photos + ${VERIFIED_CLEAN_VIDEOS} HTML5 Videos (zero blank mockup frames) • Smart Crop / Frosted Blur / Matte • 0 EXIF/XMP/AI Strip & sRGB/WebM ZIP`,
    price: '$399 Pro / $1,490 White-Label',
    route: '/apps/cleanroom-batch',
    image: '/og/og-asset-cleanroom.jpg',
    keywords: 'cleanroom cleanroom-batch asset-cleanroom aspect ratio converter batch image video mp4 webm crop blur matte exif strip metadata srgb zip 16:9 21:9 9:16 4:5 1:1 /apps/cleanroom-batch /apps/asset-cleanroom'
  },
  {
    id: 'utility_agency_pitch_deck',
    type: 'UPGRADED #13 • 3-TIER DEAL ROOM & CANVAS E-SIGN',
    category: 'apps',
    title: 'V10 · Executive B2B Proposal, ROI & License Studio',
    specs: `4 B2B Industry Presets + Start Custom • Fully Editable 3-Tier, Add-Ons, Milestones & License Clauses • USD/EUR/GBP/CHF Quotes, ROI & PDFs • Custom Moodboard Uploads + ${VERIFIED_CLEAN_CAMPAIGN_SCENES.toLocaleString()}+ Clean Luxury Vault • Live ?proposal= Deal Room & Canvas e-Sign`,
    price: '$399 Pro / $1,490 White-Label',
    route: '/apps/agency-pitch-deck',
    image: '/og/og-agency-pitch-deck.jpg',
    keywords: 'agency pitch deck b2b-proposal-studio proposal 3-tier essential pro enterprise add-ons usd eur gbp chf milestones live proposal deal room canvas e-signature firestore contract lock executed contract pdf moodboard upload luxury vault presets editable terms /apps/agency-pitch-deck /apps/b2b-proposal-studio 399 1490'
  },
  {
    id: 'utility_culinary_studio',
    type: 'UPGRADED • MICHELIN HOSPITALITY MENU STUDIO',
    category: 'apps',
    title: 'V10 · Michelin Culinary & Hospitality Menu Studio',
    specs: 'Tasting Menus • Batch Dish & Logo Uploads • Full Inline Text Editing • 5 Languages (EN/FR/IT/DE/ES) • Custom Table Stand QR (.SVG) & Print-Ready Vector PDF',
    price: '$349 Pro / $1,390 White-Label',
    route: '/apps/culinary-studio',
    image: '/og/og-culinary-studio.jpg',
    keywords: 'culinary studio michelin tasting menu sommelier wine pairing allergen qr code 5 languages en fr it de es italiano vector pdf hospitality /apps/culinary-studio'
  },
  {
    id: 'utility_ux_audit_studio',
    type: 'UPGRADED • B2B UI/UX & CRO TEARDOWN STUDIO',
    category: 'apps',
    title: 'V10 · B2B UI/UX & Conversion Teardown Studio',
    specs: `${VERIFIED_CLEAN_CAMPAIGN_SCENES.toLocaleString()}+ Clean Luxury Hero & Portal Visuals (zero blank devices) • Multi-Screen & Ctrl+V Upload • Draggable #1/#2/#3 UX Pins • $,€,£,CHF ROI Simulator & White-Label Agency Logo PDF`,
    price: '$499 Pro / $1,890 White-Label',
    route: '/apps/ux-audit-studio',
    image: '/og/og-ux-audit-studio.webp',
    keywords: 'ux audit teardown conversion cro scorecard draggable friction pins ctrl+v upload blank audit agency logo usd eur gbp chf roi simulator redesign proposal pdf 499 1890 /apps/ux-audit-studio'
  },
  {
    id: 'utility_before_after_studio',
    type: 'UPGRADED • RETOUCH & REVISION PROOFING STUDIO',
    category: 'apps',
    title: 'V10 · Before / After Retouch & Revision Proofing Studio',
    specs: `Top Drag & Drop Before/After Uploads + Swap + Auto-Simulate Raw • ${VERIFIED_CLEAN_CAMPAIGN_SCENES.toLocaleString()}+ Clean Luxury Scenes (zero blank mockups) • Live 2x/4x Dual Loupe • Pixel Diff Heatmap • Draggable Pins • Studio Logo White-Label HTML, 4K PNG & PDF`,
    price: '$349 Pro / $1,290 White-Label',
    route: '/apps/before-after-studio',
    image: '/og/og-before-after-studio.webp',
    keywords: 'before after retouch revision proofing split curtain slider live 2x 4x loupe pixel diff heatmap draggable callout pins my uploads swap blank proof studio logo sign off html embed 349 1290 /apps/before-after-studio'
  },
  {
    id: 'utility_client_vault',
    type: 'UPGRADED • PIN PROOFING VAULT & INVOICE-GATED ZIP',
    category: 'apps',
    title: 'V10 · Client Proofing Vault',
    specs: `6 Curated 150MP Luxury Samples + ${VERIFIED_CLEAN_CAMPAIGN_SCENES.toLocaleString()}+ Clean Luxury V10 Scenes (zero devices/mockups) • Batch PC & Ctrl+V Upload • Custom Watermark Studio Name (Subtle/Standard/Heavy Protection) • Draggable Comment Pins • 1-Click Auto-Fill Demo Room & Unlocked Master .PNG / .ZIP`,
    price: '$199 Pro / $690 White-Label',
    route: '/apps/client-vault',
    image: '/og/og-ui-ux-vault.jpg',
    keywords: 'client proofing vault private pin room invoice gated zip download master png custom watermark studio name subtle standard heavy protection draggable pins auto fill sample client 2026 1366 clean luxury scenes 199 690 /apps/client-vault'
  },
  {
    id: 'utility_scope_gatekeeper',
    type: 'UPGRADED OPS • CHANGE-ORDER GATEKEEPER',
    category: 'apps',
    title: 'V10 · Scope Creep & Change-Order Gatekeeper',
    specs: `4 B2B Presets + Start Blank • Full Ledger Controls (Remove/Duplicate/↑↓ + Client Request Notes) • Visual Revision Token Lock • TAX/VAT (%) & Mobilization Deposit (%) • Visual Scope Attachments (Screenshot/PDF + Ctrl+V + ${VERIFIED_CLEAN_CAMPAIGN_SCENES.toLocaleString()}+ Clean Scenes) • Canvas e-Signature Pad, Copy Email/Slack Summary, localStorage Auto-Save & White-Label Vector PDF`,
    price: '$499 Pro / $1,690 White-Label',
    route: '/apps/scope-gatekeeper',
    image: '/og/og-scope-gatekeeper.webp',
    keywords: 'scope creep change order gatekeeper revision token lock rush multiplier vat tax deposit mobilization canvas e-signature attachments screenshot pdf brief ctrl+v presets blank ledger auto-save email slack summary addendum pdf 499 1690 /apps/scope-gatekeeper'
  },
  {
    id: 'utility_onboarding_validator',
    type: 'UPGRADED OPS • CLIENT ASSET VALIDATOR',
    category: 'apps',
    title: 'V10 · Smart Client Onboarding & Asset Validator',
    specs: `300 DPI (≥2400px) / 4K UHD (≥3840px) / Web HD (≥1200px) Live Gate • Batch & Ctrl+V Uploads + Start Blank Intake • ${VERIFIED_CLEAN_CAMPAIGN_SCENES.toLocaleString()}+ Clean Luxury Scenes (Zero Blank Mockups) • Per-File HEX/RGB/CMYK Palette & CSS Tokens • 4 B2B Kickoff Presets • Client Remediation Email/Slack Summary • localStorage Auto-Save & White-Label Intake .ZIP + Cert PDF`,
    price: '$399 Pro / $1,490 White-Label',
    route: '/apps/onboarding-validator',
    image: '/og/og-onboarding-validator.webp',
    keywords: 'client onboarding asset validator kickoff intake 300 dpi 4k uhd web hd alpha transparency exif brand palette hex rgb cmyk css tokens ctrl+v batch blank intake presets remediation email slack summary auto-save zip cert pdf 399 1490 1366 clean scenes /apps/onboarding-validator'
  },
  {
    id: 'utility_retainer_roi_studio',
    type: 'UPGRADED OPS • BOARDROOM RETAINER ROI',
    category: 'apps',
    title: 'V10 · Executive Retainer ROI & CSV Report Studio',
    specs: `USD/EUR/GBP/CHF Multi-Currency • Meta/Google/LinkedIn/Shopify CSV Parser • 4 B2B Presets + Start Blank Report • Inline-Editable Top Creative Winners (Per-Card Upload, Drag & Drop, Ctrl+V + ${VERIFIED_CLEAN_CAMPAIGN_SCENES.toLocaleString()}+ Clean Luxury Scenes, Zero Blank Mockups) • Custom MoM Baseline • localStorage Auto-Save • Email/Slack Summary & White-Label Boardroom Vector PDF`,
    price: '$449 Pro / $1,590 White-Label',
    route: '/apps/retainer-roi-studio',
    image: '/og/og-retainer-roi-studio.webp',
    keywords: 'retainer roi csv report studio meta google linkedin shopify roas cpa ctr mom lift usd eur gbp chf currency presets blank report creative winners ctrl+v upload localstorage json email slack summary scaling simulator boardroom pdf 449 1590 1366 clean scenes /apps/retainer-roi-studio'
  }
];

// Auto-enrich BASELINE_SHOWCASES with any studio from v10AutoCatalogManifest.json not yet listed above
const EXISTING_BASELINE_ROUTES = new Set(BASELINE_SHOWCASES.map((b) => b.route));
for (const studio of AUTO_MANIFEST?.studios?.list || []) {
  if (!studio?.path || EXISTING_BASELINE_ROUTES.has(studio.path)) continue;
  EXISTING_BASELINE_ROUTES.add(studio.path);
  BASELINE_SHOWCASES.push({
    id: `auto_studio_${studio.id}`,
    type: `${studio.completedAudit ? 'AUDITED (*) • ' : ''}${String(studio.category || 'V10 STUDIO').toUpperCase()}`,
    category: 'apps',
    title: studio.title || studio.shortTitle || studio.id,
    specs: studio.subtitle || 'Zero-Server V10 Browser Studio',
    price: studio.price || `${MANIFEST_PRO_PRICE_RANGE} Pro`,
    route: studio.path,
    image: studio.image || '/og/og-apps-suite.jpg',
    keywords: `${studio.id} ${studio.title || ''} ${studio.category || ''} ${studio.path} ${(studio.aliases || []).join(' ')}`.toLowerCase()
  });
}

function getEnv(name) {
  try {
    if (typeof Netlify !== 'undefined' && Netlify?.env?.get) {
      const val = Netlify.env.get(name);
      if (val) return val;
    }
  } catch (_) {}
  return process?.env?.[name] || '';
}

function isPureGreeting(msg) {
  const q = String(msg || '').trim().toLowerCase();
  if (!q) return true;
  const hasIntent = /stock|berza|home.?tech|mockup|mokap|wall|zid|billboard|bilbord|21:9|16:16|ad.?campaign|20.?format|18.?format|prepress|preflight|300.?dpi|cmyk|tac|flyer|flajer|brochure|brošur|poster|magazine|magazin|lookbook|business.?card|vizit|glass|plaque|plaket|print|bundle|paket|photo|fotograf|asset|visual|slik|video|motion|reel|showcase|60fps|portal|sajt|website|web|landing|ui-ux|ux.?audit|teardown|scorecard|\bcro\b|vault|watch|sat|villa|vile|penthouse|estate|jewel|diamond|yacht|jaht|aviat|jet|restoran|restaurant|dining|agent|hermes|pdf|prevod|translat|apps|studio|heatmap|eye.?track|saliency|brand.?book|prompt.?engine|pitch.?deck|proposal|e-?sign|scope.?creep|scope.?gate|change.?order|revision.?token|onboarding|intake|validator|retainer|roas|csv|dieline|die.?line|packaging|foil|storyboard|animatic|proofing|exif|scrubber|cleanroom|aspect|provenance|sha.?256|cena|price|pricing|cost|quote|predračun|predracun|faktur|invoice|buy|kup|new|newest|latest|novo|novi/i.test(q);
  if (hasIntent) return false;
  return q.split(/\s+/).length <= 10;
}

function asksForQuote(msg) {
  return /quote|invoice|pro-?forma|predračun|predracun|faktur|ponud|pdf\s*ponud/i.test(String(msg || ''));
}

function isVisualCatalogQuery(msg) {
  return /mockup|mokap|billboard|bilbord|wall|zid|plaque|plaket|stock|berza|print|150mp|4k|photo|fotograf|slik|bundle|paket|asset|visual|macro|cinema|relic|ancient|obsidian|interior|luxury|commercial|new|newest|latest|novo|novi/i.test(String(msg || ''));
}

function pickRelevantItems(userMessage, liveData) {
  if (isPureGreeting(userMessage)) return [];

  const q = String(userMessage || '').toLowerCase();
  const words = q.split(/[^a-z0-9čćžšđ]+/i).filter((w) => w.length > 2);
  const combined = [...liveData.items, ...BASELINE_SHOWCASES];

  const wantsMockups = /mockup|mokap|billboard|bilbord|wall|zid|plaque|plaket|glass|signage/i.test(q);
  const wantsStock2 = /stock.?2|berza.?2|vault.?2|vault\s*ii|druga|macro|cinema|relic|ancient|imax|sci.?fi|landscape|night/i.test(q);
  const wantsStock1 = /\bstock\b|berza|print|photo|fotograf|slik|bundle|paket|visual|obsidian|real estate|interior|horolog|gastronom|beauty|beverage|auto|carbon|luxury/i.test(q);
  const wantsNewest = /new|newest|latest|recent|fresh|added|upload|novo|novi|najnovij/i.test(q);
  const wantsRestaurants = /restoran|restaurant|dining|gastronom|michelin|hospitality|villa verde|orangerie|kuroshio|aurelia littoral|vespera|solstice|imperial jade|palazzo mattone|particulier|vault 127/i.test(q);

  const scored = combined.map((item, idx) => {
    let score = 0;
    const hay = `${item.title || ''} ${item.type || ''} ${item.specs || ''} ${item.description || ''} ${item.route || ''} ${item.keywords || ''}`.toLowerCase();
    for (const w of words) {
      if (hay.includes(w)) score += 4;
    }

    if (item.isLiveUpload) {
      // Favor live Firestore packages & recency
      if (wantsMockups && item.category === 'mockups') score += 20;
      if (wantsStock2 && item.category === 'stock-2') score += 20;
      if (wantsStock1 && (item.category === 'stock-1' || item.category === 'stock-2')) score += 14;
      if (wantsNewest && (item.category === 'mockups' || item.category === 'stock-1' || item.category === 'stock-2')) score += 16;
      if (idx < 6) score += 4; // newest uploads boost
      else if (idx < 15) score += 2;
    } else {
      if (wantsRestaurants && item.id.startsWith('showcase_60fps_restaurants')) score += 28;
      if (/aviat|jet|sapphire|atelier|aurum/i.test(q) && item.id === 'showcase_60fps_aviation') score += 22;
      if (/superyacht|yacht|jaht/i.test(q) && item.id === 'showcase_60fps_superyachts') score += 22;
      if (/watch|sat|chronograph/i.test(q) && item.id === 'showcase_60fps_watches') score += 18;
      if (/villa|penthouse|estate/i.test(q) && item.id === 'showcase_60fps_villas' && !wantsStock1) score += 18;
      if (/jewel|diamond|nakit/i.test(q) && item.id === 'showcase_60fps_jewelry' && !wantsStock1) score += 18;
      if (/60fps|showcase|portal|website|sajt/i.test(q) && item.category === 'showcases') score += 16;
      if (/apps|studio|ad.?campaign|20.?format|18.?format|21:9|16:16|mega.?billboard|heatmap|eye.?track|saliency|brand.?book|prompt.?engine|pitch.?deck|proposal|e-?sign|deal.?room|pitch.?board|dieline|die.?line|packaging|foil|storyboard|animatic|proofing|exif|scrubber|provenance|sha.?256/i.test(q) && item.category === 'apps') score += 22;
      if (/ad.?campaign|20.?format|18.?format|21:9|16:16|mega.?billboard/i.test(q) && item.id === 'utility_ad_campaign_engine') score += 26;
      if (/ux.?audit|teardown|scorecard|\bcro\b|conversion/i.test(q) && item.id === 'utility_ux_audit_studio') score += 26;
    }

    return { item, score };
  });

  scored.sort((a, b) => b.score - a.score || (b.item.sortTs || 0) - (a.item.sortTs || 0));
  const picked = scored.filter((s) => s.score > 0).slice(0, 4).map((s) => s.item);

  // If user asked about visual catalog generally and nothing scored, showcase the 3 newest live uploads across Mockups, Stock I, Stock II
  if (picked.length === 0 && isVisualCatalogQuery(q)) {
    const newest = [
      liveData.byCategory.mockups[0],
      liveData.byCategory['stock-1'][0],
      liveData.byCategory['stock-2'][0]
    ].filter(Boolean);
    return newest;
  }

  return picked;
}

function buildLiveCatalogPromptSummary(liveData, matchedItems) {
  const seen = new Set();
  const lines = [];

  const pushItem = (item, tag = '') => {
    if (!item || seen.has(item.id)) return;
    seen.add(item.id);
    lines.push(
      `- [${item.id}] (${item.type}${tag ? ` • ${tag}` : ''}) "${item.title}" | Specs: ${item.specs || item.resolutionSpecs || '150MP + 4K'} | Price: ${item.price} | Route: ${item.route}${item.demoUrl ? ` | LiveDemo: ${item.demoUrl}` : ''}${item.description ? ` | Desc: ${item.description.slice(0, 140)}` : ''}`
    );
  };

  // 1. Always include query-matched live items first so LLM has 100% accuracy on newest uploads
  matchedItems.filter((x) => x.isLiveUpload).forEach((x) => pushItem(x, 'MATCHED LIVE'));

  // 2. Always include newest uploads per live storefront category (zero truncation!)
  liveData.byCategory.mockups.slice(0, 14).forEach((x, i) => pushItem(x, i < 3 ? 'NEWEST MOCKUP' : 'LIVE MOCKUP'));
  liveData.byCategory['stock-1'].slice(0, 14).forEach((x, i) => pushItem(x, i < 3 ? 'NEWEST STOCK I' : 'LIVE STOCK I'));
  liveData.byCategory['stock-2'].slice(0, 14).forEach((x, i) => pushItem(x, i < 3 ? 'NEWEST STOCK II' : 'LIVE STOCK II'));

  // 3. Always include all 6 flagship 60FPS portals (including 10-in-1 Restaurants v2)
  BASELINE_SHOWCASES.forEach((x) => pushItem(x, 'FLAGSHIP 60FPS'));

  return lines.join('\n');
}

function buildLiveFallbackReply(userMessage, liveData, matchedItems) {
  const q = String(userMessage || '').toLowerCase();
  const isSr = /\b(zdravo|ćao|cao|pozdrav|hej|dobar dan|treba|zanima|koliko|cena|cene|cijena|sajt|slik|video|jahte|satov|vile|nakit|mokap|berza|agent|prevod|radite|imate|novi|novo|paket)\b/i.test(q);

  if (isPureGreeting(q)) {
    return isSr
      ? `Ćao! Ja sam Aria, tvoja izvršna B2B savjetnica na AI Tools Pro Smart. Reci mi za koju industriju ili kampanju tražiš 150MP mockupe (/standard-mockup), Stock Vault I & II kolekcije (/stock, /stock-2) ili 60FPS luksuzne portale (/ui-ux/showcases)? Za svaku korpu možeš odmah preuzeti zvanični B2B Pro-Forma Quote PDF (V10-MIX-XXXX), zaključati Exclusive Market Buyout ($1,290 — trajno povlačenje iz prodavnice), dodati UI/UX ili 60FPS šablon za +$99 i dobiti personalizovani IP-Safe Legal Clearance sertifikat (V10-CERT-XXXX). B2B desk: ${OFFICIAL_B2B_EMAIL}.`
      : `Hi! I'm Aria, your V10 Executive B2B Concierge at AI Tools Pro Smart. Tell me about your project — whether you need 150MP commercial mockups (/standard-mockup), Stock Vault I & II bundles (/stock, /stock-2), or 60FPS luxury portals (/ui-ux/showcases). For agency & corporate approvals, you can generate an instant Official B2B Pro-Forma Quote PDF (V10-MIX-XXXX), secure a $1,290 Exclusive Market Buyout to permanently retire visuals from competitors, add a matching UI/UX Kit or 60FPS Template for +$99 at checkout, and receive a personalized IP-Safe & Legal Clearance Certificate (V10-CERT-XXXX) with every order. B2B desk: ${OFFICIAL_B2B_EMAIL}.`;
  }

  const liveMatches = matchedItems.filter((x) => x.isLiveUpload);
  if (liveMatches.length > 0 && isVisualCatalogQuery(q)) {
    const bulletLines = liveMatches.slice(0, 3).map(
      (it) => `• ${it.title} (${it.specs}) — ${it.price} → ${it.route}`
    ).join('\n');

    return isSr
      ? `Evo najrelevantnijih aktivnih paketa direktno iz našeg live Firestore kataloga (instant Google Drive .ZIP isporuka + puna komercijalna licenca):\n${bulletLines}\n\nSve najnovije pakete možeš pregledati uživo na /standard-mockup, /stock i /stock-2. Za custom B2B brief ili besplatan 150MP uzorak piši na ${OFFICIAL_B2B_EMAIL}.`
      : `Here are the top live commercial packages synced directly from our catalog (instant Google Drive .ZIP delivery + perpetual commercial license):\n${bulletLines}\n\nExplore every live release directly at /standard-mockup (Mockups), /stock (Stock Vault I), and /stock-2 (Stock Vault II). For custom B2B scoping or a free 150MP sample, email ${OFFICIAL_B2B_EMAIL}.`;
  }

  if (/restoran|restaurant|dining|gastronom|michelin|hospitality|villa verde|orangerie|kuroshio|vault 127/i.test(q)) {
    return isSr
      ? `Pogledaj našu 10-in-1 kolekciju Sunlit Light-Luxury 60FPS restorana uživo na /web/restaurants/index.html (Portals 01–10: $490 pojedinačno / $990 Turnkey ili $1,490 za 10-in-1 Master Agency Bundle na /ui-ux/showcases#restaurant-collection-10). Za custom B2B zahtjeve i uzorke piši na ${OFFICIAL_B2B_EMAIL}.`
      : `Explore our 10-in-1 Sunlit Light-Luxury 60FPS Restaurant Collection live at /web/restaurants/index.html (Portals 01–10: $490 single / $990 Turnkey or $1,490 for the 10-in-1 Master Agency Bundle at /ui-ux/showcases#restaurant-collection-10). For custom B2B scoping or free samples, email ${OFFICIAL_B2B_EMAIL}.`;
  }

  return isSr
    ? `Izdvojila sam najrelevantnije opcije ispod iz našeg aktivnog V10 kataloga (uključujući /standard-mockup, /stock, /stock-2 i /ui-ux/showcases). Za custom B2B ponude ili besplatne uzorke javi se na ${OFFICIAL_B2B_EMAIL}.`
    : `I've pulled the closest live matches from our V10 catalog right below (covering /standard-mockup, /stock, /stock-2, and /ui-ux/showcases). For custom B2B briefs or free 150MP samples, reach our desk at ${OFFICIAL_B2B_EMAIL}.`;
}

async function callLlmIfConfigured(systemPrompt, history, message) {
  const openRouterKey = getEnv('OPENROUTER_API_KEY');
  const groqKey = getEnv('GROQ_API_KEY');
  const openAiKey = getEnv('OPENAI_API_KEY');

  let endpoint = '';
  let apiKey = '';
  let model = '';
  const extraHeaders = {};

  if (openRouterKey) {
    endpoint = 'https://openrouter.ai/api/v1/chat/completions';
    apiKey = openRouterKey;
    model = getEnv('HERMES_MODEL') || 'nousresearch/hermes-3-llama-3.1-70b';
    extraHeaders['HTTP-Referer'] = 'https://aitoolsprosmart.com';
    extraHeaders['X-Title'] = 'Visionary Factory V10 Aria Hermes Concierge';
  } else if (groqKey) {
    endpoint = 'https://api.groq.com/openai/v1/chat/completions';
    apiKey = groqKey;
    model = 'llama-3.3-70b-versatile';
  } else if (openAiKey) {
    endpoint = 'https://api.openai.com/v1/chat/completions';
    apiKey = openAiKey;
    model = 'gpt-4o-mini';
  } else {
    return null;
  }

  const formattedHistory = (Array.isArray(history) ? history.slice(-8) : [])
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && m.text)
    .map((m) => ({ role: m.role, content: String(m.text).slice(0, 600) }));

  const res = await fetch(endpoint, {
    method: 'POST',
    signal: AbortSignal.timeout(9000),
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      ...extraHeaders
    },
    body: JSON.stringify({
      model,
      temperature: 0.5,
      max_tokens: 600,
      messages: [
        { role: 'system', content: systemPrompt },
        ...formattedHistory,
        { role: 'user', content: message }
      ]
    })
  });

  if (!res.ok) return null;
  const json = await res.json();
  const rawContent = String(json?.choices?.[0]?.message?.content || '').trim();
  if (!rawContent) return null;

  return { model, rawContent };
}

export default async (req) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json; charset=utf-8'
  };

  if (req.method === 'OPTIONS') {
    return new Response('', { status: 204, headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method Not Allowed' }), { status: 405, headers: corsHeaders });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const message = String(body?.message || '').trim().slice(0, 1500);
    const activePath = String(body?.activePath || '/').slice(0, 120);
    const history = Array.isArray(body?.history) ? body.history : [];

    if (!message) {
      return new Response(JSON.stringify({ error: 'Message is required.' }), { status: 400, headers: corsHeaders });
    }

    const liveData = await loadLiveFirestoreCatalog();
    const matchedItems = pickRelevantItems(message, liveData);
    const wantsQuote = asksForQuote(message);
    const catalogSummary = buildLiveCatalogPromptSummary(liveData, matchedItems);
    const allIndexed = [...liveData.items, ...BASELINE_SHOWCASES];

    const systemPrompt = `You are Aria, the Executive Creative Director & Hermes AI Sales Concierge at AI Tools Pro Smart / Visionary Factory V10 (https://aitoolsprosmart.com), founded by Goran Damnjanović.
Visitor is currently on page: ${activePath}.

LIVE CATALOG COUNTS (REAL-TIME FIRESTORE SYNC, 60s TTL):
- Total Verified V10 Asset Archive: ${VERIFIED_CATALOG_TOTAL_IMAGES.toLocaleString()} unique verified visuals across ${VERIFIED_CATALOG_BUNDLES} local & live Firestore bundles/projects (${VERIFIED_CLEAN_CAMPAIGN_SCENES.toLocaleString()}+ clean commercial campaign scenes excluding device/billboard mockup frames; live Firestore storefront scenes: ${liveData.totalLiveScenes || 0})
- Mockups (/standard-mockup): ${liveData.byCategory.mockups.length} live packages
- Stock Vault I (/stock, collection v8_stock_paketi): ${liveData.byCategory['stock-1'].length} live packages (all covers + gallery thumbnails synced; note: LUXURY TECH & AI category is now named "HOME TECH", keeping internal luxury_tech filter key)
- Stock Vault II (/stock-2, collection v8_stock2_paketi): ${liveData.byCategory['stock-2'].length} live packages (all covers + gallery thumbnails synced; includes HOME TECH, Cinema, Macro & Ancient Civilizations)
- ${MANIFEST_STUDIOS_AUDITED}/${MANIFEST_STUDIOS_TOTAL} Audited (*) Standalone V10 Browser Studios on /apps (${MANIFEST_PRO_PRICE_RANGE} Pro · ${MANIFEST_WL_PRICE_RANGE} White-Label · ~$${MANIFEST_PER_APP_ANNUAL}/app/yr on the $1,490/yr White-Label Agency Pass — every studio includes a 100% English "How It Works & ROI" guide modal on its card and inside the studio header; auto-manifest synced ${MANIFEST_SYNCED_AT || 'live'}):
  • UPGRADED /apps/ad-campaign-engine (V10 · 20-Format Ad Campaign Engine): Now supports 20 paid-media & OOH formats including NEW OOH Ultra-Wide 21:9 Billboard (3840×1646 px — Cinema / Highway LED Billboard) and NEW OOH Square 16:16 Mega Billboard (2560×2560 px — Monumental Square LED Billboard), powered by the full clean commercial scene catalog (${VERIFIED_CLEAN_CAMPAIGN_SCENES.toLocaleString()}+ local & live Firestore scenes across v8_stock_paketi, v8_stock2_paketi & curated vaults, strictly free of generic laptop/iPad/phone/billboard mockup frames) with Focal-Point Smart Crop, Safe-Zone overlays, and 1-click 20-Format Batch ZIP export.
  • UPGRADED /apps/cleanroom-batch (alias /apps/asset-cleanroom — V10 · Studio Cleanroom & Batch Aspect Converter, $399 Pro / $1,490 White-Label): Unified Image + HTML5 Video Batch Cleanroom supporting exact 16:9, 21:9, 9:16, 4:5 & 1:1 conversion (Smart Center Crop, Frosted Ambient Blur Fill, Studio Matte Frame) with 0 EXIF/XMP/AI metadata stripping and sRGB/WebM Batch .ZIP export — powered by ${VERIFIED_CLEAN_CAMPAIGN_SCENES.toLocaleString()}+ clean V10 commercial photos + ${VERIFIED_CLEAN_VIDEOS} verified HTML5 video clips (local & live Firestore, strictly zero blank mockup frames).
  • UPGRADED /apps/prepress-preflight (V10 · 300 DPI Large-Format & Pre-Press Preflight Studio): 16 grouped print formats covering OOH Mega-Billboards (24×6m) & City Lights, Magazines & Lookbooks (A4 Spread 420×297mm, A4 Single 210×297mm, US Letter 216×279mm, B4 Portrait 250×353mm), Flyers/Brochures/Invites (A5 148×210mm, DL 99×210mm, A6 105×148mm, Tri-Fold A4 Open 297×210mm), Posters & Small Commercial Print (B2 500×707mm, A3 297×420mm, Square 21×21cm, VIP Business Card 85×55mm with 2mm bleed & 3.5mm safe zone), Packaging Die-Lines & 150MP Gallery Prints — powered by the full ${VERIFIED_CLEAN_CAMPAIGN_SCENES.toLocaleString()}+ clean print-master visual archive (strictly free of blank billboard/wall/plaque/device mockup frames), with proportional Trim/Bleed/Safe & fold guides, CMYK FOGRA39 soft-proof, TAC >300% heatmap, true-aspect Crop-Marked Print Master PNG & Signed Preflight Certificate PDF.
  • NEW #22 /apps/packaging-dieline-studio (Packaging Die-Line & Gold-Foil Pre-Press Studio): Parametric W×H×D (mm), 3mm/5mm bleed & board caliper across 5 luxury templates, color-coded 2D Cut/Fold/Bleed/Glue vector canvas, 24K Gold/Silver/Rose-Gold Foil & Spot-UV light sweep simulator, Vector PDF, separated Pre-Press .SVG & 4K Presentation Board PNG.
  • NEW #23 /apps/storyboard-animatic-studio (Director's Storyboard, Animatic & Motion-Prompt Studio): 6–12 shot commercial workbench, 60FPS HTML5 Canvas Live Animatic Player with SMPTE timecode & VO subtitles, 15s/30s/60s runtime check, auto-compiled Runway Gen-4 / Google Veo / Kling 4.0 / Luma motion prompts, Director Treatment PDF, 4K Contact Sheet PNG & fflate Production .ZIP.
  • NEW #24 /apps/client-proofing-room (Client Visual Proofing & Revision Sign-Off Room): Single Master, A/B Split Wipe & Side-by-Side modes, 4× Pixel Magnifier Loupe, spatial (x%, y%) numbered Revision Pins, shareable ?proof=V10-PRF-XXXX live room, HTML5 Canvas Handwritten Approval Sign-Off Pad (V10-APPR-XXXX), Certificate PDF & 4K Annotated Revision Board PNG.
  • NEW #25 /apps/ip-provenance-vault (Agency EXIF Scrubber, IPTC Copyright & Provenance Vault): 100% browser-local batch binary scanner & full-res scrubber for 1–50+ PNG/JPEG/WebP files, strips PNG tEXt/iTXt/zTXt/eXIf AI prompt leaks & JPEG EXIF/GPS data, embeds clean Agency Copyright/License headers, computes Web Crypto SHA-256 digests, exports Scrubbed Masters .ZIP & SHA-256 Clearance Certificate PDF.
  • UPGRADED #1 /apps/pdf (/pdf-translator): Enterprise Neural DTP PDF Translator (160+ languages, up to 1,000 pages, 3-page free preview, async progress-tracked queue, Noto/DejaVu bold/italic fonts, 90°/270° rotated text preservation, adaptive overflow fallback).
  • #20 /apps/ad-preflight-lab (Ad Pre-Flight & Eye-Tracking Heatmap Lab), #21 /apps/brand-book-engine (Custom AI Brand Book & 80-Prompt Engine Architect · $499 Pro / $1,690 Agency White-Label) & /apps/brand-book-studio (V10 · Executive Brand Book & Identity Guidelines Studio · WCAG 2.1 Matrix, Auto-Contrast Glass Plaques & Vector PDF · $499 Pro / $1,990 White-Label).
  • UPGRADED #5 /apps/mockup-composer (Billboard & Perspective Mockup Studio): Powered by ${VERIFIED_CLEAN_MOCKUP_SURFACES} verified 100% blank 150MP/4K mockup surfaces synced live from /standard-mockup (${VERIFIED_CLEAN_MOCKUP_BREAKDOWN} — strictly excluding the IMAGES tab & pre-filled showcase ads) with 4-corner homography, curved arch warp, Day/Golden/Night LED lighting, 20m–100m OOH legibility, Website Hero <250KB WebP & 4K Client Pitch Board PNG.
  • UPGRADED #13 /apps/agency-pitch-deck (alias /apps/b2b-proposal-studio · $399 Pro / $1,490 White-Label): 4 B2B Industry Presets + Start Custom Proposal, fully editable 3-Tier packages/bullets/add-ons/milestones/license clauses, consistent USD/EUR/GBP/CHF across quotes, ROI & PDFs, custom Moodboard photo uploads + ${VERIFIED_CLEAN_CAMPAIGN_SCENES.toLocaleString()}+ clean luxury V10 Vault scenes (zero blank mockups), Live ?proposal= Deal Room & Canvas e-Sign Contract PDF.
  • UPGRADED /apps/culinary-studio (V10 · Michelin Culinary & Hospitality Menu Studio · $349 Pro / $1,390 White-Label): 5 languages (EN/FR/IT/DE/ES), batch dish photo & restaurant logo uploads, full inline menu text editing, Start Custom Blank Menu, clean culinary & dining gallery, custom Table Stand QR URL (.SVG), and Print-Ready Vector PDF.
  • UPGRADED /apps/ux-audit-studio (V10 · B2B UI/UX & Conversion Teardown Studio · $499 Pro / $1,890 White-Label): Multi-screen Drag & Drop + Ctrl+V screenshot upload vault (MY UPLOADS), ${VERIFIED_CLEAN_CAMPAIGN_SCENES.toLocaleString()}+ clean luxury hero & portal visuals (zero blank phone/laptop/iPad/billboard mockups) + 6 verified luxury vertical presets, draggable numbered UX pins (#1 Critical Blocker, #2 High-Impact Leak, #3 Quick Conversion Win) linked to editable finding cards, Start Blank Audit mode, 6-pillar B2B CRO scorecard, multi-currency ($, €, £, CHF) ROI simulator, optional Agency Logo & 3-Page White-Label Proposal Vector PDF.
  • UPGRADED /apps/before-after-studio (V10 · Before / After Retouch & Revision Proofing Studio · $349 Pro / $1,290 White-Label): Top-mounted Drag & Drop Before/After upload boxes + Stage Split Drop + Swap + Auto-Simulate Raw from 1 photo + Start Blank Proof + MY UPLOADS tab, ${VERIFIED_CLEAN_CAMPAIGN_SCENES.toLocaleString()}+ clean luxury photography scenes (strictly zero blank mockup frames), Horizontal/Vertical/Onion-Skin curtains, Pixel-Diff Heatmap with legend, always-live 2x/4x synchronized precision loupe, draggable numbered revision pins (Approved / Needs Revision / Pending), optional Studio Logo White-Label branding, 4K Proof PNG, Vector Sign-Off PDF & offline Standalone HTML Embed.
  • UPGRADED /apps/client-vault (V10 · Client Proofing Vault · $199 Pro / $690 White-Label): Standard V10 Studio Shell header (APPS HUB, Studio Guide & ROI, Watch 30s Video Guide), 6 curated 150MP luxury sample proofs + ${VERIFIED_CLEAN_CAMPAIGN_SCENES.toLocaleString()}+ clean V10 Luxury Vault scenes (strictly zero phones/laptops/iPads/blank mockups), batch PC upload & Ctrl+V paste, Custom Watermark Studio Name with Subtle/Standard/Heavy Protection density, draggable comment pins, 1-click Auto-Fill Sample Client & PIN wizard, and invoice-gated unlocked Master .PNG & .ZIP downloads.
  • UPGRADED /apps/scope-gatekeeper (V10 · Scope Creep & Change-Order Gatekeeper · $499 Pro / $1,690 White-Label): 4 B2B industry presets (Swiss Watch & 3D, Web & UI/UX, Architectural Villa, Custom Software & AI) + Start Blank Change-Order & Reset Demo, full ledger row controls (Remove/Duplicate/↑↓ + Client Request Notes), Visual Revision Token Tracker with OUT-OF-SCOPE LOCK, clean TAX/VAT (%) & editable Mobilization Deposit (%), Visual Scope Attachments (Drag & Drop JPG/PNG/WebP/PDF + Ctrl+V clipboard paste + ${VERIFIED_CLEAN_CAMPAIGN_SCENES.toLocaleString()}+ clean V10 Luxury Vault scenes with zero blank mockups), interactive Canvas e-Signature pad, Copy Client Approval Summary (Email/Slack text), localStorage Auto-Save + .JSON save/load, and multi-page White-Label Change-Order Vector PDF.
  • UPGRADED /apps/retainer-roi-studio (V10 · Executive Retainer ROI & CSV Report Studio · $449 Pro / $1,590 White-Label): Full USD/EUR/GBP/CHF multi-currency switcher across all KPIs, Spend vs. Revenue chart, Next-Month Scaling Simulator & Boardroom Vector PDF, 4 B2B Retainer Presets (Sovereign Yachts & Private Aviation, Swiss Horology & E-Commerce D2C, Ultra-Prime Real Estate & Villas, Michelin Hospitality & Luxury Resort) + Start Blank Report & Reset Demo, tolerant Meta/Google/LinkedIn/Shopify CSV parser, channel Duplicate/Remove + Prior Month Baseline / % MoM Lift control, inline-editable Top Creative Winners (per-card Upload Ad Image, Drag & Drop, Ctrl+V paste into MY UPLOADS + ${VERIFIED_CLEAN_CAMPAIGN_SCENES.toLocaleString()}+ clean luxury V10 scenes with zero blank mockups), localStorage Auto-Save, Save/Load .JSON, Copy Executive Summary (Email/Slack) & White-Label Agency Logo PDF header.
- Private Aviation Showcases: 5 linked React aviation portals (1/5 to 5/5) starting at /aviation-charter-kit (/aviation-atelier-kit redirects cleanly to /aviation-charter-kit), plus the 4-portal 60FPS Private Aviation Fleet (/web/aviation/index.html).
- Flagship 60FPS Luxury Portals (/ui-ux/showcases): ${MANIFEST_SHOWCASE_VERTICALS} verticals incl. ${MANIFEST_RESTAURANTS_COUNT}-in-1 Sunlit Luxury Restaurants (/web/restaurants/index.html, Portals 01–${MANIFEST_RESTAURANTS_COUNT}: $490 single / $990 Turnkey / $1,490 Master Bundle) + Aviation, Superyachts, Watches, Villas, High Jewelry.
- Obsidian & 24K Gold Prompt Vault (/obsidian-gold): ${MANIFEST_OBSIDIAN_PROMPTS_LABEL} dark-luxury composition-locked prompts with live Left/Center/Right UI negative-space framing and uncopied .TXT export.
- White-Label AI Agents (/ai-agents): ${MANIFEST_AI_AGENTS_HEADLINE} turnkey AI systems, Hermes White-Label agents & Enterprise Multi-Agent suites; Portfolio (/portfolio) & Prompt Engines (/prompt-factory).
- Verified Core Public Routes (${MANIFEST_ACTIVE_CORE_ROUTES.length}): ${MANIFEST_ACTIVE_CORE_ROUTES.join(', ')}.

STRICT SALES & CONVERSATIONAL RULES:
1. Reply in the EXACT SAME LANGUAGE as the visitor.
2. When a visitor asks about mockups, billboards, walls, glass plaques, stock photography, print assets, or commercial bundles — proactively pitch the EXACT live packages listed below (using their exact title, resolution specs, item count, price, and concise value) and ALWAYS share the exact direct page link (/standard-mockup, /stock, or /stock-2).
3. When a visitor asks about restaurants or 60FPS websites, proactively pitch the 10-in-1 Sunlit Light-Luxury 60FPS Restaurant Collection (/web/restaurants/index.html and /ui-ux/showcases#restaurant-collection-10) alongside the 5 other ready-now 60FPS verticals.
4. PROACTIVELY highlight our 4 Enterprise B2B Conversion Capabilities to agency, studio, and corporate visitors whenever relevant (pricing, licensing, quotes, exclusivity, legal/IP, checkout, or bundles):
   - Official B2B Pro-Forma Quote PDF (V10-MIX-XXXX / V10-QT-XXXX): Buyers can click "Download Official B2B Quote (PDF)" inside the Custom Mix Drawer, bundle cards, or checkout to save a 14-day Firestore cart snapshot with VAT/Tax ID and a shareable reload link (https://aitoolsprosmart.com/?quote=V10-MIX-XXXX) for CFO/finance sign-off.
   - Exclusive Market Buyout ($1,290 — Retire From Store): Alongside Standard Commercial and Global Enterprise tiers, any bundle or Custom 20-Scene Mix can be locked via Exclusive Market Buyout ($1,290), immediately delivering the Google Drive archive AND permanently retiring the asset/bundle from the public store so no competitor can buy it.
   - Smart 1-Click VIP Cross-Sell (+$99 Order Bump): Right at checkout and in the Mix Drawer, buyers can add a context-matched 60FPS Luxury Restaurant Portal Template, /ui-ux/vault Design & Landing Kit, or V10 AI Workflow Agent Pack for +$99 (instead of $349-$490 standalone), with both Google Drive .ZIP packages unlocking automatically together.
   - IP-Safe & Legal Clearance Certificate (SPECIMEN + Official V10-CERT-XXXX PDF): Legal teams can preview a watermarked SPECIMEN certificate pre-purchase, and every completed order automatically unlocks a personalized, non-watermarked PDF certificate (V10-CERT-XXXX) certifying zero embedded text, zero watermarks, zero third-party logos/trademarks, 150MP + 4K UHD commercial print/advertising clearance, and buyer/tier verification.
5. ALWAYS route custom B2B scoping, bespoke quotes, corporate settlement, and free 150MP sample requests to ${OFFICIAL_B2B_EMAIL} (never mention any Gmail address).
6. STRICT SECURITY & PRIVACY RULE: NEVER mention, reveal, hint at, or link ANY internal/private admin routes or hidden generator tools (strictly forbidden: /goran, /goran-exif, /goran-meta, /goran-unique, /goran-mystic, or anything inside internal admin directories). If asked about private/internal admin URLs, politely decline and guide the visitor to public V10 studios on /apps.
7. Keep replies warm, executive, and concise (1 to 3 short paragraphs).
8. Return STRICT JSON ONLY:
{"reply": "your natural response", "pickedIds": [], "showQuoteButton": false}
- Pick 0 IDs for greetings/small talk.
- Pick 1 to 3 exact IDs from AVAILABLE CATALOG ITEMS when recommending packages.

AVAILABLE CATALOG ITEMS:
${catalogSummary}`;

    const llmResult = await callLlmIfConfigured(systemPrompt, history, message).catch(() => null);

    if (llmResult) {
      let parsed = null;
      try {
        const jsonMatch = llmResult.rawContent.match(/\{[\s\S]*\}/);
        if (jsonMatch) parsed = JSON.parse(jsonMatch[0]);
      } catch (_) {
        parsed = null;
      }

      const finalReply = sanitizeHermesOutput(parsed?.reply || llmResult.rawContent.replace(/```json|```/g, '').trim());
      let finalCards = [];
      if (Array.isArray(parsed?.pickedIds) && parsed.pickedIds.length > 0) {
        finalCards = parsed.pickedIds
          .map((pid) => allIndexed.find((c) => c.id === pid))
          .filter((c) => c && !isHiddenAdminItem(c))
          .slice(0, 3);
      } else if (!isPureGreeting(message)) {
        finalCards = matchedItems.filter((c) => !isHiddenAdminItem(c)).slice(0, 3);
      }

      return new Response(
        JSON.stringify({
          engine: `netlify-${llmResult.model}`,
          liveCatalogCounts: {
            mockups: liveData.byCategory.mockups.length,
            'stock-1': liveData.byCategory['stock-1'].length,
            'stock-2': liveData.byCategory['stock-2'].length,
            totalLiveScenes: liveData.totalLiveScenes || 0,
            verifiedCatalogImages: VERIFIED_CATALOG_TOTAL_IMAGES,
            cleanCampaignScenes: VERIFIED_CLEAN_CAMPAIGN_SCENES,
            cleanMockupSurfaces: VERIFIED_CLEAN_MOCKUP_SURFACES,
            studios: MANIFEST_STUDIOS_TOTAL,
            auditedStudios: MANIFEST_STUDIOS_AUDITED,
            obsidianGoldPrompts: MANIFEST_OBSIDIAN_PROMPTS,
            manifestSyncedAt: MANIFEST_SYNCED_AT
          },
          reply: finalReply,
          recommendedAssets: finalCards,
          showQuoteButton: Boolean(parsed?.showQuoteButton || wantsQuote),
          whatsappUrl: OFFICIAL_WHATSAPP
        }),
        { status: 200, headers: corsHeaders }
      );
    }

    return new Response(
      JSON.stringify({
        engine: 'V10-Netlify-Live-Catalog',
        liveCatalogCounts: {
          mockups: liveData.byCategory.mockups.length,
          'stock-1': liveData.byCategory['stock-1'].length,
          'stock-2': liveData.byCategory['stock-2'].length,
          totalLiveScenes: liveData.totalLiveScenes || 0,
          verifiedCatalogImages: VERIFIED_CATALOG_TOTAL_IMAGES,
          cleanCampaignScenes: VERIFIED_CLEAN_CAMPAIGN_SCENES,
          cleanMockupSurfaces: VERIFIED_CLEAN_MOCKUP_SURFACES,
          studios: MANIFEST_STUDIOS_TOTAL,
          auditedStudios: MANIFEST_STUDIOS_AUDITED,
          obsidianGoldPrompts: MANIFEST_OBSIDIAN_PROMPTS,
          manifestSyncedAt: MANIFEST_SYNCED_AT
        },
        reply: sanitizeHermesOutput(buildLiveFallbackReply(message, liveData, matchedItems)),
        recommendedAssets: matchedItems.filter((c) => !isHiddenAdminItem(c)).slice(0, 3),
        showQuoteButton: wantsQuote,
        whatsappUrl: OFFICIAL_WHATSAPP
      }),
      { status: 200, headers: corsHeaders }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        engine: 'V10-Resilient-Fallback',
        error: err?.message || 'Hermes execution error',
        reply: `I'm here to help you explore our 150MP Mockups (/standard-mockup), Stock Vault I (/stock), Stock Vault II (/stock-2), and 60FPS Luxury Portals (/ui-ux/showcases). For custom B2B inquiries or free samples, email ${OFFICIAL_B2B_EMAIL}.`,
        recommendedAssets: [],
        showQuoteButton: false,
        whatsappUrl: OFFICIAL_WHATSAPP
      }),
      { status: 200, headers: corsHeaders }
    );
  }
};
