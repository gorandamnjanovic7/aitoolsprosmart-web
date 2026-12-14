// ============================================================================
// FAJL: src/hermes/V10HermesConcierge.jsx
// PUTANJA U APP.JSX: import V10HermesConcierge from "./hermes/V10HermesConcierge";
// DIZAJN: Cartoon Female Concierge (Aria • Hermes AI) + Human Dialogue + 60fps Showcases
// ============================================================================
import React, { useState, useRef, useEffect } from 'react';
import { useInRouterContext, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, X, Send, ArrowUpRight, FileText,
  MessageSquare, Compass, MessageCircle, ExternalLink, RotateCcw,
  Maximize2, Minimize2, Search, ShieldCheck, ChevronRight, CheckCircle2
} from 'lucide-react';

const resolveBackendBaseUrl = () => {
  const envUrl =
    import.meta.env.VITE_BACKEND_URL ||
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_SERVER_URL ||
    import.meta.env.VITE_PDF_API_URL ||
    '';
  if (envUrl) return envUrl.replace(/\/+$/, '');
  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ) {
    return 'http://localhost:8000';
  }
  return '';
};

const DEFAULT_THUMB = 'https://aitoolsprosmart.com/og-cover-v10.jpg';

const VISUAL_THUMBS = {
  showcases: '/web/watches/preview.webp',
  stock1: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80',
  stock2: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80',
  wall: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=400&q=80',
  billboard: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=400&q=80',
  plaque: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=400&q=80',
  video: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=400&q=80',
  aviation: 'https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=400&q=80',
  yachts: 'https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=400&q=80',
  watches: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=400&q=80',
  diamonds: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=400&q=80',
  dining: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=400&q=80',
  villas: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=400&q=80',
  uiux: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=400&q=80',
  agents: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=400&q=80',
  pdf: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=400&q=80'
};

// Ugrađen HD ženski cartoon portret (zumiran na lice, 0 eksternih poziva, nema 404 grešaka)
const EMBEDDED_ARIA_AVATAR_DATA_URI = 'data:image/webp;base64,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';

function CartoonFemaleAvatar({ className = 'w-16 h-16' }) {
  return (
    <div className={`relative overflow-hidden select-none bg-[#131B2E] ${className}`}>
      <img
        src={EMBEDDED_ARIA_AVATAR_DATA_URI}
        alt="Aria AI Concierge"
        className="w-full h-full object-cover object-center scale-[1.03]"
      />
    </div>
  );
}

// ============================================================================
// KOMPLETAN IMENIK SVIH 46+ LINKOVA NA SAJTU (UKLJUČUJUĆI 60FPS SHOWCASES)
// ============================================================================
export const V10_COMPLETE_SITE_DIRECTORY = [
  {
    groupTitle: 'NEW • 60fps Scroll-Exploded Luxury Web Portals',
    links: [
      { label: 'All 60fps Luxury Portals, Specs & Pricing ($490 / $990 / $1,990)', route: '/ui-ux/showcases', price: '$490 – $1,990' },
      { label: 'LIVE DEMO: Private Aviation 60FPS Fleet (4 Portals)', route: '/web/aviation/index.html', price: 'LIVE • 60FPS' },
      { label: 'LIVE DEMO: Superyachts 60FPS Fleet (5 Portals)', route: '/web/superyachts/index.html', price: 'LIVE • 60FPS' },
      { label: 'LIVE DEMO: Swiss Chronograph 60fps Watch Portal', route: '/web/watches/index.html', price: '60fps Live' },
      { label: 'LIVE DEMO: Signature Architectural Villas Portal', route: '/web/villas/index.html', price: '60fps Live' },
      { label: 'LIVE DEMO: Maison Lumière Levitating High Jewelry', route: '/web/jewelry/index.html', price: '60fps Live' }
    ]
  },
  {
    groupTitle: 'Commercial 150MP & 4K Stock Exchanges',
    links: [
      { label: 'Stock Berza 1 — 150MP Master & $399 Bundles', route: '/stock', price: '$149 – $399' },
      { label: 'Stock Berza 2 — Extended Curated Collections', route: '/stock-2', price: '$149 – $399' },
      { label: 'V8 Visual Showroom Gallery', route: '/showroom', price: 'Live Gallery' }
    ]
  },
  {
    groupTitle: '150MP Physical Mockups (Wall, Billboard & Glass)',
    links: [
      { label: 'Executive Wall, Billboard & 3D Glass Plaque Mockups', route: '/standard-mockup', price: '$49.99 – $399' }
    ]
  },
  {
    groupTitle: '4K Video Ads & Bespoke Motion Studio',
    links: [
      { label: '4K Video Packs ($79 / $139 / $189) & Custom $1,490 Ads', route: '/video-ads', price: '$79 – $1,490' }
    ]
  },
  {
    groupTitle: 'AI Agents, Hermes White-Label & Neural PDF',
    links: [
      { label: '29+ Turnkey AI Buyouts & 15 Hermes White-Label Agents', route: '/ai-agents', price: '$199 – $9,500' },
      { label: 'V10 Neural PDF Translator (1,000 Pages • Intact Layout)', route: '/pdf-translator', price: '$399 (5p Free)' },
      { label: 'Hospitality QR Menu Builder', route: '/premium-menu', price: '$199 – $490' }
    ]
  },
  {
    groupTitle: 'UI/UX Design Hub, Showcases & Vault',
    links: [
      { label: '60fps Scroll-Exploded Luxury Web Portals Hub', route: '/ui-ux/showcases', price: '$490 – $1,990' },
      { label: 'UI/UX Engineering Hub', route: '/ui-ux', price: 'Enterprise' },
      { label: 'UI/UX Design Vault (.PSD + React)', route: '/ui-ux/vault', price: '$299 – $1,490' },
      { label: 'Commercial Licensing Ops', route: '/ui-ux/commercial', price: 'B2B Licensing' }
    ]
  },
  {
    groupTitle: 'Private Aviation Landing Page Kits (6 Kits)',
    links: [
      { label: 'Private Aviation Charter Kit', route: '/aviation-charter-kit', price: '$349 / $1,490' },
      { label: 'Aero Privé Atelier Kit', route: '/aviation-atelier-kit', price: '$349 / $1,490' },
      { label: 'Cloudline Prestige Kit', route: '/aviation-cloudline-kit', price: '$349 / $1,490' },
      { label: 'Midnight Altitude Kit', route: '/aviation-midnight-kit', price: '$349 / $1,490' },
      { label: 'Runway Reserve Kit', route: '/aviation-runway-kit', price: '$349 / $1,490' },
      { label: 'Skyglass Aviation Kit', route: '/aviation-skyglass-kit', price: '$349 / $1,490' }
    ]
  },
  {
    groupTitle: 'Superyacht Charter Landing Page Kits (5 Kits)',
    links: [
      { label: 'Aqua Yacht Charter Kit', route: '/superyacht-charter-kit', price: '$349 / $1,490' },
      { label: 'Aegean Yacht Escape Kit', route: '/aegean-yacht-kit', price: '$349 / $1,490' },
      { label: 'Nautilus Night Charter Kit', route: '/nautilus-yacht-kit', price: '$349 / $1,490' },
      { label: 'Sapphire Voyage Yachts Kit', route: '/sapphire-yacht-kit', price: '$349 / $1,490' },
      { label: 'Tideglass Yacht Society Kit', route: '/tideglass-yacht-kit', price: '$349 / $1,490' }
    ]
  },
  {
    groupTitle: 'Luxury Watches Landing Page Kits (5 Kits)',
    links: [
      { label: 'Abyss Chronograph Kit', route: '/abyss-chronograph', price: '$349 / $1,490' },
      { label: 'Atelier Horology Kit', route: '/atelier-horology', price: '$349 / $1,490' },
      { label: 'Meridian Watch House Kit', route: '/meridian-watch-house', price: '$349 / $1,490' },
      { label: 'Lumen Watch Collective Kit', route: '/lumen-watch-collective', price: '$349 / $1,490' },
      { label: 'Monarch Timepieces Kit', route: '/monarch-timepieces', price: '$349 / $1,490' }
    ]
  },
  {
    groupTitle: 'Diamonds & High Jewelry Landing Kits (5 Kits)',
    links: [
      { label: 'Verdant Orangerie Jewels Kit', route: '/verdant-orangerie-jewels', price: '$349 / $1,490' },
      { label: 'Solenne High Jewelry Kit', route: '/solenne-high-jewelry', price: '$349 / $1,490' },
      { label: 'Celeste Orbital Vault Kit', route: '/celeste-orbital-vault', price: '$349 / $1,490' },
      { label: 'Aurelia Lumina Maison Kit', route: '/aurelia-lumina-maison', price: '$349 / $1,490' },
      { label: 'Obsidian Crown Sovereign Kit', route: '/obsidian-crown-sovereign', price: '$349 / $1,490' }
    ]
  },
  {
    groupTitle: 'Fine Dining Restaurant Landing Kits (5 Kits)',
    links: [
      { label: 'Ignis Gold Restaurant Kit', route: '/ignis-gold-restaurant', price: '$349 / $1,490' },
      { label: 'Villa Solis Amalfi Kit', route: '/villa-solis', price: '$349 / $1,490' },
      { label: 'Kurokawa Kaiseki Kit', route: '/kurokawa-kaiseki', price: '$349 / $1,490' },
      { label: 'Maison Lumière Paris Kit', route: '/maison-lumiere', price: '$349 / $1,490' },
      { label: 'Sol Y Obsidiana Nikkei Kit', route: '/sol-y-obsidiana', price: '$349 / $1,490' }
    ]
  },
  {
    groupTitle: 'Real Estate, Villas & Penthouses Kits (5 Kits)',
    links: [
      { label: 'Solis Sky Penthouses Kit', route: '/solis-sky-penthouses', price: '$349 / $1,490' },
      { label: 'Coastal Cliff Estates Kit', route: '/coastal-cliff-estates', price: '$349 / $1,490' },
      { label: 'Monolith Desert Villas Kit', route: '/monolith-desert-villas', price: '$349 / $1,490' },
      { label: 'Nordic Alpine Sanctuaries Kit', route: '/nordic-alpine-sanctuaries', price: '$349 / $1,490' },
      { label: 'Sovereign Island Mandates Kit', route: '/sovereign-island-mandates', price: '$349 / $1,490' }
    ]
  },
  {
    groupTitle: 'V8 Master AI Engines & Upscalers',
    links: [
      { label: '10X Vizion Enhancer', route: '/enxance', price: 'AI Engine' },
      { label: 'Neural Forge Synthesizer', route: '/neural-forge', price: 'Visual Synth' },
      { label: 'Raw Reality Engine', route: '/raw-reality', price: 'Realism' },
      { label: '60MP MAX Upscaler', route: '/master-60mp', price: '60MP Print' },
      { label: 'Seedance 2.0 Motion Engine', route: '/seedance', price: 'Video AI' },
      { label: 'Kling 3.0 Motion Engine', route: '/kling', price: 'Motion AI' }
    ]
  }
];

export const FULL_V10_ECOSYSTEM_INDEX = [
  {
    id: 'showcases_60fps_hub',
    categoryGroup: 'showcases',
    type: '60FPS LUXURY PORTALS',
    title: '60fps Scroll-Exploded Luxury Websites ($490 Source / $990 Turnkey)',
    price: '490.00 – 1990.00',
    route: '/ui-ux/showcases',
    image: VISUAL_THUMBS.watches,
    keywords: 'showcases 60fps scroll exploded luxury portals websites antigravity 490 990 1990'
  },
  {
    id: 'showcase_60fps_watches',
    categoryGroup: 'showcases',
    type: '60FPS LIVE • HOROLOGY',
    title: 'Swiss Chronograph 60fps Exploded Watch Website (603 Frames)',
    price: '490.00 / $990 Turnkey',
    route: '/ui-ux/showcases',
    demoUrl: '/web/watches/index.html',
    image: '/web/watches/preview.webp',
    keywords: '60fps watch watches sat satovi swiss chronograph exploded portal'
  },
  {
    id: 'showcase_60fps_villas',
    categoryGroup: 'showcases',
    type: '60FPS LIVE • REAL ESTATE',
    title: 'Signature Estates & Architectural Villa Sanctuaries Portal',
    price: '490.00 / $990 Turnkey',
    route: '/ui-ux/showcases',
    demoUrl: '/web/villas/index.html',
    image: '/web/villas/preview.webp',
    keywords: '60fps villa villas vile nekretnine real estate architectural portal'
  },
  {
    id: 'showcase_60fps_jewelry',
    categoryGroup: 'showcases',
    type: '60FPS LIVE • HIGH JEWELRY',
    title: 'Maison Lumière — Levitating High Jewelry 60fps Portal',
    price: '490.00 / $990 Turnkey',
    route: '/ui-ux/showcases',
    demoUrl: '/web/jewelry/index.html',
    image: '/web/jewelry/preview.webp',
    keywords: '60fps jewelry nakit dijamanti diamond levitating maison lumiere'
  },
  {
    id: 'showcase_60fps_superyachts',
    categoryGroup: 'showcases',
    type: '60FPS LIVE • 5-YACHT FLEET',
    title: 'Superyachts 60FPS Fleet (5 Portals) — 1,205 WebP Frames',
    price: '490.00 / $990 Turnkey',
    route: '/ui-ux/showcases',
    demoUrl: '/web/superyachts/index.html',
    image: '/web/superyachts/preview.webp',
    keywords: '60fps superyacht superyachts yacht yachts jahte fleet portals aura twilight nocturne royale solaris horizon azurea coast champagne sovereign'
  },
  {
    id: 'showcase_60fps_aviation',
    categoryGroup: 'showcases',
    type: '60FPS LIVE • 4-PORTAL FLEET',
    title: 'Private Aviation 60FPS Fleet (4 Portals) — 603 WebP Frames',
    price: '490.00 / $990 Turnkey',
    route: '/ui-ux/showcases',
    demoUrl: '/web/aviation/index.html',
    image: '/web/aviation/preview.webp',
    keywords: '60fps aviation avioni private jet jets charter aero atelier azure sapphire atelier emerald aurum horizon fleet portals'
  },
  {
    id: 'stock_berza_1',
    categoryGroup: 'stock',
    type: 'STOCK VAULT I • 150MP',
    title: 'Commercial Stock Vault I — 150MP Master & $399 Bundles',
    price: '149.00 – 399.00',
    route: '/stock',
    image: VISUAL_THUMBS.stock1,
    keywords: 'stock berza 1 slike fotografije 150mp 4k ultra print bundle paketi komercijalne'
  },
  {
    id: 'stock_berza_2',
    categoryGroup: 'stock',
    type: 'STOCK VAULT II • CURATED',
    title: 'Commercial Stock Vault II — Cinema, Macro & Relics',
    price: '149.00 – 399.00',
    route: '/stock-2',
    image: VISUAL_THUMBS.stock2,
    keywords: 'stock 2 stock-2 berza 2 druga berza kolekcije slike 150mp luxury visuals'
  },
  {
    id: 'mockup_wall',
    categoryGroup: 'mockups',
    type: '150MP WALL MOCKUPS',
    title: 'Executive Wall & Architectural Signage Mockups',
    price: '49.99 – 399.00',
    route: '/standard-mockup',
    image: VISUAL_THUMBS.wall,
    keywords: 'wall mockup zid zidni mockupi enterijer mermer fasada signage lobby office wall'
  },
  {
    id: 'mockup_billboard',
    categoryGroup: 'mockups',
    type: '150MP BILLBOARD MOCKUPS',
    title: 'Urban & Highway OOH Billboard Mockups Bundle',
    price: '49.99 – 399.00',
    route: '/standard-mockup',
    image: VISUAL_THUMBS.billboard,
    keywords: 'billboard bilbord bilbordi ooh outdoor city night highway reklama pano mockup'
  },
  {
    id: 'mockup_glass_plaque',
    categoryGroup: 'mockups',
    type: '3D GLASS PLAQUE MOCKUPS',
    title: 'Executive 3D Glass Plaque & Obsidian Mockups',
    price: '49.99 – 399.00',
    route: '/standard-mockup',
    image: VISUAL_THUMBS.plaque,
    keywords: 'glass plaque plague staklo staklena plaketa kristalna plaketa logo 3d glass obsidian mockup'
  },
  {
    id: 'video_packs_trio_duo',
    categoryGroup: 'video',
    type: '4K MOTION PACKS',
    title: 'Single ($79), Duo ($139), Trio ($189) & 4K Motion Vaults',
    price: '79.00 – 399.00',
    route: '/video-ads',
    image: VISUAL_THUMBS.video,
    keywords: 'video ads reklame motion reels tiktok 4k mp4 trio duo pack shark whale runway'
  },
  {
    id: 'video_bespoke_custom',
    categoryGroup: 'video',
    type: 'BESPOKE 4K COMMERCIAL',
    title: 'Custom 15s Brand Commercial From Your Photo (48–72h)',
    price: '490.00 – 1490.00',
    route: '/video-ads',
    image: VISUAL_THUMBS.video,
    keywords: 'custom video ad commercial spot reklama po narudzbini slika proizvod 1490 bespoke'
  },
  {
    id: 'lp_uiux_vault',
    categoryGroup: 'landing',
    type: '31 B2B LANDING KITS',
    title: 'V10 UI/UX Design Vault (Aviation, Yachts, Watches, Villas, Dining)',
    price: '349.00 – 1490.00',
    route: '/ui-ux/vault',
    image: VISUAL_THUMBS.uiux,
    keywords: 'ui ux vault web design psd figma template sajtovi landing pages hub'
  },
  {
    id: 'ai_aurelia_leadhunter',
    categoryGroup: 'agents',
    type: 'AI & WHITE-LABEL AGENTS',
    title: '29+ Turnkey AI Systems & Custom White-Label Concierge',
    price: '199.00 – 9500.00',
    route: '/ai-agents',
    image: VISUAL_THUMBS.agents,
    keywords: 'ai agents hermes agenti white label buyout aurelia booking lead hunter scraper chatbot whatsapp'
  },
  {
    id: 'ai_pdf_translator',
    categoryGroup: 'agents',
    type: 'NEURAL DTP PDF ENGINE',
    title: 'V10 Enterprise PDF Translator (1,000 Pages • Intact Layout)',
    price: '399.00',
    route: '/pdf-translator',
    image: VISUAL_THUMBS.pdf,
    keywords: 'pdf translator prevodilac prevod dokument katalog layout ocr'
  }
];

const QUICK_STARTER_CHIPS = [
  { label: '✨ 60fps Luxury Websites', prompt: 'Can you walk me through the new 60fps scroll-exploded luxury websites on /ui-ux/showcases?' },
  { label: '⚓ Live 60fps Yacht & Watch Demos', prompt: 'Show me the live 60fps demos for Superyachts 60FPS Fleet (5 Portals), Watches, Villas, and High Jewelry.' },
  { label: '🏙️ 150MP Mockups & Stock', prompt: 'I need ultra-sharp visuals and mockups for a brand campaign — what would you suggest?' },
  { label: '🤖 Custom AI Concierge', prompt: 'How does getting a custom AI assistant or automation agent on /ai-agents work?' }
];

function enrichCardThumbnail(asset) {
  if (asset.image && !asset.image.includes('og-cover-v10.jpg')) return asset.image;
  const hay = `${asset.title || ''} ${asset.type || ''} ${asset.route || ''} ${asset.demoUrl || ''}`.toLowerCase();
  if (hay.includes('watch') || hay.includes('horolog')) return VISUAL_THUMBS.watches;
  if (hay.includes('yacht') || hay.includes('marine')) return VISUAL_THUMBS.yachts;
  if (hay.includes('aviat') || hay.includes('jet') || hay.includes('skyglass')) return VISUAL_THUMBS.aviation;
  if (hay.includes('diamond') || hay.includes('jewel')) return VISUAL_THUMBS.diamonds;
  if (hay.includes('restaur') || hay.includes('dining') || hay.includes('michelin') || hay.includes('food')) return VISUAL_THUMBS.dining;
  if (hay.includes('villa') || hay.includes('penthouse') || hay.includes('estate')) return VISUAL_THUMBS.villas;
  if (hay.includes('billboard')) return VISUAL_THUMBS.billboard;
  if (hay.includes('plaque') || hay.includes('glass')) return VISUAL_THUMBS.plaque;
  if (hay.includes('wall') || hay.includes('mockup')) return VISUAL_THUMBS.wall;
  if (hay.includes('video') || hay.includes('motion')) return VISUAL_THUMBS.video;
  if (hay.includes('pdf')) return VISUAL_THUMBS.pdf;
  if (hay.includes('agent') || hay.includes('hermes')) return VISUAL_THUMBS.agents;
  if (hay.includes('stock-2') || hay.includes('berza 2')) return VISUAL_THUMBS.stock2;
  if (hay.includes('showcases')) return VISUAL_THUMBS.watches;
  if (hay.includes('ui-ux') || hay.includes('vault')) return VISUAL_THUMBS.uiux;
  return VISUAL_THUMBS.stock1;
}

function fallbackUnsplashForBrokenLocalWebp(asset) {
  const hay = `${asset.title || ''} ${asset.type || ''} ${asset.demoUrl || ''}`.toLowerCase();
  if (hay.includes('yacht') || hay.includes('fleet')) return VISUAL_THUMBS.yachts;
  if (hay.includes('villa') || hay.includes('estate')) return VISUAL_THUMBS.villas;
  if (hay.includes('jewel') || hay.includes('diamond')) return VISUAL_THUMBS.diamonds;
  if (hay.includes('watch') || hay.includes('chronograph')) return VISUAL_THUMBS.watches;
  return DEFAULT_THUMB;
}

function renderInteractiveMessageText(text, onNavigateAndClose) {
  if (!text) return null;
  const routeRegex = /(https?:\/\/aitoolsprosmart\.com\/[a-zA-Z0-9/_.-]+|\/(?:web\/(?:watches|villas|jewelry|superyachts)\/index\.html|ui-ux\/showcases|ui-ux\/vault|ui-ux\/commercial|ui-ux|stock-2|stock|standard-mockup|video-ads|motion-ads|ai-agents|pdf-translator|premium-menu|showroom|portfolio|enxance|neural-forge|raw-reality|master-60mp|seedance|kling|aviation-charter-kit|aviation-atelier-kit|aviation-cloudline-kit|aviation-midnight-kit|aviation-runway-kit|aviation-skyglass-kit|superyacht-charter-kit|aegean-yacht-kit|nautilus-yacht-kit|sapphire-yacht-kit|tideglass-yacht-kit|watch-page-1|abyss-chronograph|atelier-horology|meridian-watch-house|lumen-watch-collective|monarch-timepieces|diamonds-kit|verdant-orangerie-jewels|solenne-high-jewelry|celeste-orbital-vault|aurelia-lumina-maison|obsidian-crown-sovereign|ignis-gold-restaurant|villa-solis|kurokawa-kaiseki|maison-lumiere|sol-y-obsidiana|real-estate-kit|solis-sky-penthouses|coastal-cliff-estates|monolith-desert-villas|nordic-alpine-sanctuaries|sovereign-island-mandates)\b)/gi;

  const parts = String(text).split(routeRegex);

  return parts.map((part, i) => {
    if (!part) return null;
    const isFullUrl = /^https?:\/\/aitoolsprosmart\.com\//i.test(part);
    const isInternalRoute = part.startsWith('/') && part.length > 1;

    if (isFullUrl || isInternalRoute) {
      const cleanRoute = isFullUrl
        ? part.replace(/^https?:\/\/aitoolsprosmart\.com/i, '') || '/'
        : part;
      const isLiveDemoHtml = cleanRoute.endsWith('.html') || cleanRoute.startsWith('/web/');
      return (
        <button
          key={i}
          type="button"
          onClick={() => onNavigateAndClose(cleanRoute)}
          className="inline-flex items-center gap-1 mx-0.5 my-0.5 px-2 py-0.5 rounded-md bg-amber-400/15 hover:bg-amber-300 text-amber-200 hover:text-slate-950 border border-amber-300/35 font-mono text-[11px] font-bold transition-all cursor-pointer align-baseline shadow-sm"
        >
          <span>{isLiveDemoHtml ? `Live Demo: ${cleanRoute.split('/')[2] || cleanRoute}` : cleanRoute}</span>
          <ArrowUpRight size={10} />
        </button>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

// ============================================================================
// PRIRODAN, LJUDSKI LOKALNI ODGOVOR (BEZ AUTOMATSKIH FAKTURA I ROBOTA)
// ============================================================================
function buildSmartConversationalResponse(userText) {
  const q = String(userText || '').trim();
  const lower = q.toLowerCase();
  const isSr = /\b(zdravo|ćao|cao|pozdrav|hej|dobar dan|kako si|ko si|treba|zanima|koliko|cena|cene|cijena|cijene|košta|kosta|sajt|slik|mokap|reklam|jahte|satov|vile|restoran|dijamant|nakit|avion|prevod|agent|linkov|sve|sta imate|šta imate|kako|budzet|budžet|radite)\b/i.test(lower);
  const wantsQuote = /quote|invoice|pro-?forma|predračun|predracun|faktur|pdf\s*ponud/i.test(lower);

  const hasProductKeywords = /stock|berza|mockup|mokap|wall|zid|billboard|bilbord|glass|plaque|plaket|video|motion|reel|reklam|spot|showcase|60fps|portal|sajt|website|web|landing|ui-ux|vault|watch|sat|satov|horolog|villa|vile|penthouse|estate|nekretnin|jewel|diamond|nakit|dijamant|yacht|jaht|aviat|jet|avion|restoran|dining|agent|hermes|aurelia|pdf|prevod|translat|cena|cene|cijena|price|pricing|koliko|paket/i.test(lower);

  // 1. Pozdrav ili običan ljudski razgovor -> 0 kartica, topao dijalog!
  if (!hasProductKeywords && q.split(/\s+/).length <= 12) {
    return {
      reply: isSr
        ? `Ćao! Drago mi je da si tu — ja sam Aria, tvoja kreativna savjetnica na Visionary Factory V10. Na kakvom brendu ili projektu trenutno radiš? Slobodno mi napiši šta planiraš svojim riječima, pa ćemo zajedno naći najbolje rješenje.`
        : `Hi there! Great to have you here — I'm Aria, your Creative Concierge at Visionary Factory V10. Tell me a bit about the project or brand you're working on, and we'll figure out the best creative direction together.`,
      assets: [],
      showQuoteButton: false
    };
  }

  const byId = (id) => FULL_V10_ECOSYSTEM_INDEX.find((item) => item.id === id);

  // 2. Nova stranica /ui-ux/showcases i 60fps Scroll-Exploded luksuzni portali
  if (/showcase|60fps|exploded|boomerang|portal|antigravity|sajt|website|watch|sat|satov|villa|vile|nekretnin|jewel|nakit|dijamant|diamond|superyacht|yacht|jaht|fleet|aura twilight|nocturne royale|solaris horizon|azurea coast|champagne sovereign/i.test(lower)) {
    return {
      reply: isSr
        ? `Za to će ti se posebno svidjeti naši novi 60fps Scroll-Exploded luksuzni sajtovi na /ui-ux/showcases! Umjesto klasične statične stranice, dok posjetilac skroluje pokreće se glatka 3D animacija od 600–1,205+ WebP frejmova (bez ikakvog mjesečnog troška za server).\n\nMožeš odmah uživo isprobati sva četiri portala: Superyachts 60FPS Fleet (5 Portals) na /web/superyachts/index.html, satove na /web/watches/index.html, luksuzne vile na /web/villas/index.html i visoki nakit na /web/jewelry/index.html. Ako imaš svog programera, kompletan izvorni kod je $490, a ako želiš da naš tim sve brendira i postavi na tvoj domen po sistemu „ključ u ruke“, to je $990. Koja od ovih niša ti je najbliža?`
        : `You should definitely check out our 60fps Scroll-Exploded Luxury Portals on /ui-ux/showcases! Instead of a flat template, scrolling smoothly drives a 600–1,205+ WebP frame interactive 3D showcase with $0/month static hosting.\n\nYou can launch all four live right now: Superyachts 60FPS Fleet (5 Portals) at /web/superyachts/index.html, Swiss Watches at /web/watches/index.html, Architectural Villas at /web/villas/index.html, and High Jewelry at /web/jewelry/index.html. Full React/Vite source + static build starts at $490, or we can completely rebrand and deploy it turnkey on your domain for $990. Which portal fits your brand best?`,
      assets: [
        byId('showcase_60fps_superyachts'),
        byId('showcase_60fps_watches'),
        byId('showcase_60fps_villas'),
        byId('showcase_60fps_jewelry')
      ].filter(Boolean),
      showQuoteButton: wantsQuote
    };
  }

  // 3. Mockupi i 150MP Stock
  if (/mockup|mokap|wall|zid|billboard|bilbord|glass|plaque|plaket|stakl|stock|berza|slik/i.test(lower)) {
    return {
      reply: isSr
        ? `Ako želiš da vizuali izgledaju zaista skupo i čisto (bez tuđih vodenih žigova), na /standard-mockup imamo tri 150MP linije koje klijenti najviše vole — Wall & Signage mockupe za enterijere, ulične Billboarde i 3D Glass Plaque staklene plakete, dok su na /stock i /stock-2 kompletne 150MP kolekcije fotografija. Za kakvu kampanju ili prezentaciju ih spremaš?`
        : `If you want ultra-clean, high-impact visuals with zero watermarks, take a look at /standard-mockup for our 150MP Executive Wall, Urban Billboard, and 3D Glass Plaque mockups, paired with our 150MP photography vaults on /stock and /stock-2. What kind of brand or campaign are you styling?`,
      assets: [byId('mockup_wall'), byId('mockup_glass_plaque'), byId('stock_berza_1')].filter(Boolean),
      showQuoteButton: wantsQuote
    };
  }

  // 4. Video reklame
  if (/video|motion|reklam|reel|tiktok|spot/i.test(lower)) {
    return {
      reply: isSr
        ? `Za video kampanje na /video-ads možeš ići na dvije varijante: ako ti treba nešto odmah danas, imamo gotove 4K pakete bez logotipa (od $79 za jedan video do $189 za Trio paket). A ako imaš konkretan svoj proizvod, samo nam pošalješ jednu sliku i kratak opis i režiramo custom 4K reklamu za 48–72h. Da li ti treba brzi sadržaj za društvene mreže ili spot baš za tvoj proizvod?`
        : `For motion campaigns on /video-ads, you have two easy paths: grab ready-to-use 4K unbranded packs right away ($79 single up to $189 Trio), or send us a photo of your actual product and we'll direct a bespoke 4K commercial in 48–72h. Are you planning social reels or a hero product launch?`,
      assets: [byId('video_packs_trio_duo'), byId('video_bespoke_custom')].filter(Boolean),
      showQuoteButton: wantsQuote
    };
  }

  // 5. AI Agenti i PDF Prevodilac
  if (/agent|hermes|white.?label|aurelia|lead|pdf|prevod/i.test(lower)) {
    return {
      reply: isSr
        ? `Na /ai-agents radimo kompletne White-Label AI sisteme sa izvornim kodom (uključujući i ovakvog AI savjetnika brendiranog za tvoj sajt, kao i autonomne B2B Lead Hunter agente), a na /pdf-translator možeš prevesti PDF kataloge i ugovore do 1.000 strana uz potpuno očuvan dizajn (prvih 5 strana možeš testirati besplatno). Šta bi ti najviše uštedjelo vrijeme u poslu?`
        : `Over on /ai-agents we build full source-code White-Label AI systems (including a custom-branded AI concierge just like me for your own domain, plus autonomous B2B lead hunters), while /pdf-translator translates up to 1,000-page PDFs keeping 100% of the original layout intact. Which side of automation are you exploring?`,
      assets: [byId('ai_aurelia_leadhunter'), byId('ai_pdf_translator')].filter(Boolean),
      showQuoteButton: wantsQuote
    };
  }

  return {
    reply: isSr
      ? `Tu sam da ti olakšam izbor — bilo da gledaš nove 60fps luksuzne sajtove na /ui-ux/showcases, 150MP fotografije i mockupe (/stock i /standard-mockup), 4K video spotove (/video-ads) ili AI agente (/ai-agents). Napiši mi u kojoj si industriji i šta ti je trenutno prioritet, pa ti odmah dajem konkretan savjet.`
      : `I'd love to help narrow things down for you — whether you're exploring our new 60fps scroll-exploded websites on /ui-ux/showcases, 150MP visuals & mockups (/stock, /standard-mockup), 4K motion ads (/video-ads), or custom AI systems (/ai-agents). What industry is your project in?`,
    assets: [byId('showcases_60fps_hub'), byId('showcase_60fps_superyachts')].filter(Boolean),
    showQuoteButton: wantsQuote
  };
}

function HermesConciergeCore({ currentPath, onNavigate }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'links' | 'whitelabel'
  const [linkFilter, setLinkFilter] = useState('');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastAssets, setLastAssets] = useState([]);

  const initialGreeting = {
    role: 'assistant',
    text: "Hi! I'm Aria, your V10 Creative Concierge. Whether you want to explore our new 60fps scroll-exploded websites on /ui-ux/showcases, 150MP visuals, or custom AI tools — tell me a bit about what you're building (in any language) and let's find the best fit together.",
    assets: [],
    showQuoteButton: false
  };
  const [messages, setMessages] = useState([initialGreeting]);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current && activeTab === 'chat') {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen, activeTab]);

  // Pametna navigacija: statične 60fps portale (/web/.../index.html) otvara u novom tabu, a SPA rute unutar sajta
  const handleNavigateAndClose = (route) => {
    const target = route || '/';
    if (
      /^https?:\/\//i.test(target) ||
      target.startsWith('/web/') ||
      target.endsWith('.html')
    ) {
      if (typeof window !== 'undefined') {
        window.open(target, '_blank', 'noopener,noreferrer');
      }
      return;
    }
    onNavigate(target);
    setIsOpen(false);
  };

  const sendMessageToHermes = async (customText) => {
    const text = (customText !== undefined ? customText : input).trim();
    if (!text || isLoading) return;

    setActiveTab('chat');
    const nextHistory = [...messages, { role: 'user', text }];
    setMessages(nextHistory);
    if (customText === undefined) setInput('');
    setIsLoading(true);

    try {
      const base = resolveBackendBaseUrl();
      const res = await fetch(`${base}/api/hermes-concierge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          activePath: currentPath,
          history: nextHistory.slice(-8).map((m) => ({ role: m.role, text: m.text }))
        })
      });

      if (!res.ok) throw new Error('Offline');
      const data = await res.json();

      const useRichLocalBrain =
        data?.engine === 'V10-Full-Ecosystem-Direct' ||
        data?.engine === 'V10-Firebase-Direct' ||
        !data?.reply;

      const smartLocal = buildSmartConversationalResponse(text);
      const replyText = useRichLocalBrain ? smartLocal.reply : data.reply;
      const rawAssets = Array.isArray(data?.recommendedAssets)
        ? data.recommendedAssets
        : smartLocal.assets;

      const polishedAssets = rawAssets.map((a) => ({
        ...a,
        image: enrichCardThumbnail(a)
      }));

      if (polishedAssets.length > 0) setLastAssets(polishedAssets);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: replyText,
          assets: polishedAssets,
          showQuoteButton: Boolean(data?.showQuoteButton || smartLocal.showQuoteButton)
        }
      ]);
    } catch (_) {
      const smartLocal = buildSmartConversationalResponse(text);
      if (smartLocal.assets.length > 0) setLastAssets(smartLocal.assets);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: smartLocal.reply,
          assets: smartLocal.assets,
          showQuoteButton: smartLocal.showQuoteButton
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrintCampaignQuote = (assetsToQuote) => {
    const items = assetsToQuote && assetsToQuote.length > 0 ? assetsToQuote : lastAssets;
    if (!items || items.length === 0) return;

    const win = window.open('', '_blank', 'width=900,height=850');
    if (!win) return;
    const quoteNo = `V10-ARIA-${Date.now().toString().slice(-6)}`;
    const today = new Date().toISOString().slice(0, 10);

    const rowsHtml = items
      .map(
        (it) => `
        <tr>
          <td><strong>${it.title}</strong><br/><span style="font-size:11px;color:#64748b;">${it.type}</span></td>
          <td>https://aitoolsprosmart.com${it.route}</td>
          <td><strong>$${String(it.price).replace(/^\$/, '')}</strong></td>
        </tr>`
      )
      .join('');

    win.document.write(`
      <html>
        <head>
          <title>V10 Summary ${quoteNo}</title>
          <style>
            body { font-family: Inter, Arial, sans-serif; padding: 40px; color: #0f172a; }
            .box { border: 2px solid #0f172a; padding: 32px; border-radius: 16px; }
            h1 { margin: 0 0 6px 0; font-size: 21px; text-transform: uppercase; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border-bottom: 1px solid #cbd5e1; padding: 12px 8px; text-align: left; font-size: 13px; }
          </style>
        </head>
        <body>
          <div class="box">
            <h1>AI TOOLS PRO SMART — Visionary Factory V10</h1>
            <p><strong>PROJECT SELECTION SUMMARY:</strong> ${quoteNo} &nbsp;|&nbsp; <strong>Date:</strong> ${today}</p>
            <table>
              <thead><tr><th>Selected Package / Portal</th><th>Direct Page URL</th><th>Pricing</th></tr></thead>
              <tbody>${rowsHtml}</tbody>
            </table>
            <p style="margin-top:24px;font-size:12px;color:#475569;">Direct Creative Desk: info@aitoolsprosmart.com | WhatsApp: +381 64 820 1496</p>
          </div>
          <script>window.onload = () => window.print();</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  const filteredDirectory = V10_COMPLETE_SITE_DIRECTORY.map((grp) => ({
    ...grp,
    links: grp.links.filter((lnk) =>
      `${grp.groupTitle} ${lnk.label} ${lnk.route}`.toLowerCase().includes(linkFilter.trim().toLowerCase())
    )
  })).filter((grp) => grp.links.length > 0);

  return (
    <>
      <style>{`
        .hermes-scroll::-webkit-scrollbar { width: 5px; height: 5px; }
        .hermes-scroll::-webkit-scrollbar-track { background: transparent; }
        .hermes-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 999px; }
        .hermes-scroll::-webkit-scrollbar-thumb:hover { background: rgba(243,229,171,0.4); }
      `}</style>

      {/* ================================================================== */}
      {/* FLOATING LAUNCHER SA ŽENSKIM CARTOON LIKOM (DONJI DESNI UGAO)      */}
      {/* ================================================================== */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.92 }}
            whileHover={{ y: -3, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-5 right-5 z-[9995] group flex items-center gap-3.5 pl-2.5 pr-5 py-2.5 rounded-full bg-[#070B14]/95 backdrop-blur-2xl border border-amber-300/35 hover:border-amber-300/80 shadow-[0_22px_55px_rgba(0,0,0,0.9),0_0_36px_rgba(212,175,55,0.28)] cursor-pointer text-left"
          >
            <div className="relative w-[68px] h-[68px] sm:w-[78px] sm:h-[78px] rounded-full bg-gradient-to-br from-amber-300 via-[#F59E0B] to-cyan-400 p-[2.5px] shadow-[0_0_28px_rgba(245,158,11,0.5)] shrink-0">
              <CartoonFemaleAvatar className="w-full h-full rounded-full group-hover:scale-105 transition-transform duration-300" />
              <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 ring-2 ring-[#070B14]" />
            </div>

            <div className="flex flex-col pr-1">
              <div className="flex items-center gap-2">
                <span className="text-[14px] sm:text-[15px] font-extrabold tracking-wide text-white">
                  Aria • Concierge
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-400/15 border border-emerald-300/35 text-[9.5px] font-black uppercase tracking-wider text-emerald-300">
                  Online
                </span>
              </div>
              <span className="text-[11.5px] font-medium text-slate-300 group-hover:text-amber-200 transition-colors mt-0.5">
                Chat with me or explore 60fps sites →
              </span>
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* ================================================================== */}
      {/* GLASSMORPHIC CHAT WINDOW                                           */}
      {/* ================================================================== */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className={`fixed bottom-4 right-4 sm:right-6 z-[9999] ${
              isExpanded
                ? 'w-[96vw] max-w-[720px] h-[82vh] max-h-[760px]'
                : 'w-[94vw] max-w-[440px] h-[640px] max-h-[86vh]'
            } rounded-[26px] bg-[#070A12]/95 backdrop-blur-3xl border border-white/[0.12] shadow-[0_32px_110px_rgba(0,0,0,0.95),inset_0_1px_0_0_rgba(255,255,255,0.12)] flex flex-col overflow-hidden font-sans text-white transition-[max-width,height] duration-300`}
          >
            <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-44 bg-gradient-to-r from-amber-500/20 via-cyan-500/15 to-fuchsia-500/15 blur-3xl" />

            {/* HEADER */}
            <div className="relative z-10 px-4 pt-4 pb-3 border-b border-white/[0.08] space-y-3 bg-gradient-to-b from-white/[0.03] to-transparent">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-amber-300 via-amber-500 to-cyan-400 p-[2px] shadow-[0_0_28px_rgba(245,158,11,0.4)] shrink-0">
                    <CartoonFemaleAvatar className="w-full h-full rounded-full" />
                    <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 ring-2 ring-[#070A12]" />
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[13.5px] font-extrabold tracking-tight text-white">
                        Aria • Creative Concierge
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                        Hermes AI
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Friendly Brand &amp; Web Advisor • Any Language
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMessages([initialGreeting]);
                      setActiveTab('chat');
                    }}
                    title="Start fresh chat"
                    className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.07] transition cursor-pointer"
                  >
                    <RotateCcw size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsExpanded((v) => !v)}
                    title={isExpanded ? 'Compact view' : 'Expand window'}
                    className="hidden sm:flex p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.07] transition cursor-pointer"
                  >
                    {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    title="Close"
                    className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.09] transition cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* SEGMENTED TABS */}
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/50 border border-white/[0.07]">
                {[
                  { id: 'chat', label: 'Chat with Aria', icon: MessageCircle },
                  { id: 'links', label: 'All Pages (46+)', icon: Compass },
                  { id: 'whitelabel', label: 'Get White-Label', icon: Sparkles }
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        active ? 'text-slate-950' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="hermesActiveSegment"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 shadow-sm"
                        />
                      )}
                      <Icon size={12} className="relative z-10 shrink-0" />
                      <span className="relative z-10 truncate">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ============================================================ */}
            {/* TAB 1: CONVERSATIONAL STREAM                                 */}
            {/* ============================================================ */}
            {activeTab === 'chat' && (
              <div ref={scrollRef} className="hermes-scroll flex-1 px-4 py-4 overflow-y-auto space-y-4 text-left">
                {messages.length === 1 && (
                  <div className="grid grid-cols-2 gap-2 pb-1">
                    {QUICK_STARTER_CHIPS.map((chip) => (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => sendMessageToHermes(chip.prompt)}
                        className="p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] hover:border-amber-300/40 text-left transition-all cursor-pointer group"
                      >
                        <div className="text-[11px] font-bold text-slate-200 group-hover:text-amber-200 flex items-center justify-between">
                          <span className="truncate">{chip.label}</span>
                          <ChevronRight size={12} className="text-slate-500 group-hover:text-amber-300 shrink-0" />
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {messages.map((m, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    <div className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      {m.role === 'assistant' && (
                        <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-amber-300/50 shrink-0 mt-0.5 shadow-md">
                          <CartoonFemaleAvatar className="w-full h-full" />
                        </div>
                      )}
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed whitespace-pre-line ${
                          m.role === 'user'
                            ? 'bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 text-slate-950 font-semibold rounded-br-sm shadow-md'
                            : 'bg-white/[0.045] border border-white/[0.08] text-slate-200 rounded-tl-sm'
                        }`}
                      >
                        {m.role === 'assistant'
                          ? renderInteractiveMessageText(m.text, handleNavigateAndClose)
                          : m.text}
                      </div>
                    </div>

                    {/* RELEVANT VISUAL CARDS (PRIKAZUJU SE SAMO KADA IMA SMISLA, BEZ NAMETANJA FAKTURA) */}
                    {m.assets && m.assets.length > 0 && (
                      <div className="pl-12 space-y-2">
                        <div className={`grid ${isExpanded ? 'grid-cols-2' : 'grid-cols-1'} gap-2`}>
                          {m.assets.map((asset) => {
                            const thumb = enrichCardThumbnail(asset);
                            return (
                              <div
                                key={asset.id}
                                onClick={() => handleNavigateAndClose(asset.route || '/ui-ux/showcases')}
                                className="flex items-center gap-3 p-2 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] hover:border-amber-300/45 transition-all cursor-pointer group"
                              >
                                <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-white/10 bg-black">
                                  <img
                                    src={thumb}
                                    onError={(e) => {
                                      const backup = fallbackUnsplashForBrokenLocalWebp(asset);
                                      if (e.currentTarget.src !== backup) e.currentTarget.src = backup;
                                    }}
                                    alt={asset.title}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-amber-300/90 truncate">
                                      {asset.type}
                                    </span>
                                    <span className="text-[9px] font-mono text-slate-400 group-hover:text-cyan-300 shrink-0">
                                      {asset.route}
                                    </span>
                                  </div>
                                  <h4 className="text-[12px] font-bold text-white truncate mt-0.5">
                                    {asset.title}
                                  </h4>
                                  <div className="flex items-center gap-2 mt-0.5">
                                    <span className="text-[11px] font-bold text-emerald-400">
                                      ${String(asset.price).replace(/^\$/, '')}
                                    </span>
                                    {asset.demoUrl && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleNavigateAndClose(asset.demoUrl);
                                        }}
                                        className="px-1.5 py-0.5 rounded bg-amber-400/20 hover:bg-amber-300 text-amber-200 hover:text-slate-950 text-[9px] font-extrabold uppercase tracking-wider transition"
                                      >
                                        Live 60fps Demo ↗
                                      </button>
                                    )}
                                  </div>
                                </div>
                                <div className="w-7 h-7 rounded-lg bg-white/[0.05] group-hover:bg-amber-300 text-slate-300 group-hover:text-slate-950 flex items-center justify-center transition-colors shrink-0">
                                  <ArrowUpRight size={14} />
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Diskretne akcije — PDF dugme se pojavljuje SAMO ako je klijent tražio ponudu/predračun */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          {m.showQuoteButton && (
                            <button
                              type="button"
                              onClick={() => handlePrintCampaignQuote(m.assets)}
                              className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-[10px] font-bold text-slate-200 flex items-center gap-1.5 transition cursor-pointer"
                            >
                              <FileText size={11} className="text-cyan-300" />
                              <span>Save Summary PDF</span>
                            </button>
                          )}
                          <a
                            href="https://wa.me/381648201496"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-xl bg-emerald-500/12 hover:bg-emerald-500/25 border border-emerald-400/25 text-[10px] font-bold text-emerald-300 flex items-center gap-1.5 transition"
                          >
                            <MessageSquare size={11} />
                            <span>Direct WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}

                {isLoading && (
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-amber-300/50 shrink-0 shadow-md">
                      <CartoonFemaleAvatar className="w-full h-full" />
                    </div>
                    <div className="px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-bounce" />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB 2: ALL 46+ PAGES DIRECTORY (WITH /ui-ux/showcases)       */}
            {/* ============================================================ */}
            {activeTab === 'links' && (
              <div className="hermes-scroll flex-1 p-4 overflow-y-auto space-y-3 text-left">
                <div className="relative">
                  <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={linkFilter}
                    onChange={(e) => setLinkFilter(e.target.value)}
                    placeholder="Search 47+ pages (60fps, superyachts, showcases, watch, villa, stock...)"
                    className="w-full bg-white/[0.04] border border-white/[0.1] focus:border-amber-300/60 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none"
                  />
                </div>

                {filteredDirectory.map((section) => (
                  <div
                    key={section.groupTitle}
                    className="rounded-2xl bg-white/[0.025] border border-white/[0.07] p-3 space-y-1.5"
                  >
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300/90 px-1 pb-1">
                      {section.groupTitle}
                    </div>
                    <div className={`grid ${isExpanded ? 'grid-cols-2' : 'grid-cols-1'} gap-1.5`}>
                      {section.links.map((lnk) => {
                        const isCurrent = currentPath === lnk.route;
                        return (
                          <button
                            key={lnk.route + lnk.label}
                            type="button"
                            onClick={() => handleNavigateAndClose(lnk.route)}
                            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left transition cursor-pointer group ${
                              isCurrent
                                ? 'bg-amber-400/15 border-amber-300/50 text-white'
                                : 'bg-black/30 hover:bg-white/[0.06] border-white/[0.06] hover:border-white/20 text-slate-200'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="text-[11.5px] font-semibold text-white truncate group-hover:text-amber-200">
                                {lnk.label}
                              </div>
                              <div className="text-[10px] font-mono text-slate-400 truncate">
                                {lnk.route}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="text-[10px] font-bold text-emerald-400">
                                {lnk.price}
                              </span>
                              <ExternalLink size={11} className="text-slate-500 group-hover:text-amber-300" />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB 3: WHITE-LABEL AI CONCIERGE DEPLOYMENT                   */}
            {/* ============================================================ */}
            {activeTab === 'whitelabel' && (
              <div className="hermes-scroll flex-1 p-5 overflow-y-auto space-y-4 text-left">
                <div className="rounded-2xl bg-gradient-to-br from-amber-500/15 via-white/[0.03] to-cyan-500/10 border border-amber-300/35 p-4 space-y-2.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-200 text-[10px] font-extrabold uppercase tracking-wider">
                    <ShieldCheck size={12} /> Custom White-Label AI Concierge
                  </span>
                  <h4 className="text-base font-black text-white leading-snug">
                    Want Aria Custom-Trained &amp; Branded For Your Website?
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Give your visitors a warm, knowledgeable 24/7 advisor that knows every product, service, and live demo on your site — styled with your avatar, colors, and live database.
                  </p>
                </div>

                <div className="space-y-2">
                  {[
                    'Custom cartoon or brand avatar, colors & domain integration',
                    'Connected to your live Firebase, Shopify, SQL, or custom catalog',
                    'Natural, human-sounding dialogue in 30+ languages',
                    'Direct routing to your booking pages, demos, or WhatsApp desk',
                    'One-time White-Label license ($1,900) — zero monthly SaaS fees'
                  ].map((feat) => (
                    <div
                      key={feat}
                      className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs text-slate-200"
                    >
                      <CheckCircle2 size={15} className="text-emerald-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 space-y-2">
                  <button
                    type="button"
                    onClick={() => handleNavigateAndClose('/ai-agents')}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 hover:brightness-105 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                  >
                    <span>Explore All White-Label AI Systems</span>
                    <ArrowUpRight size={15} />
                  </button>
                  <a
                    href={`https://wa.me/381648201496?text=${encodeURIComponent('Hi Goran, I chatted with Aria on your site and would love to get a custom White-Label AI Concierge ($1,900) for our website.')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition"
                  >
                    <MessageSquare size={14} />
                    <span>Ask About White-Label Setup on WhatsApp</span>
                  </a>
                </div>
              </div>
            )}

            {/* COMPOSER BAR */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessageToHermes();
              }}
              className="p-3 bg-black/50 border-t border-white/[0.08]"
            >
              <div className="flex items-center gap-2 bg-white/[0.05] focus-within:bg-white/[0.08] border border-white/[0.1] focus-within:border-amber-300/60 rounded-2xl pl-3.5 pr-1.5 py-1.5 transition-all">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Write to Aria in any language..."
                  className="flex-1 bg-transparent text-[12.5px] text-white placeholder-slate-500 outline-none"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-200 via-amber-300 to-amber-500 text-slate-950 flex items-center justify-center shadow-md hover:brightness-110 transition cursor-pointer disabled:opacity-35"
                >
                  <Send size={14} />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function HermesRouterBridge() {
  const navigate = useNavigate();
  const location = useLocation();
  return (
    <HermesConciergeCore
      currentPath={location.pathname || '/'}
      onNavigate={(route) => navigate(route)}
    />
  );
}

export default function V10HermesConcierge() {
  const inRouter = useInRouterContext();
  if (inRouter) {
    return <HermesRouterBridge />;
  }
  return (
    <HermesConciergeCore
      currentPath={typeof window !== 'undefined' ? window.location.pathname : '/'}
      onNavigate={(route) => {
        if (typeof window !== 'undefined') window.location.assign(route);
      }}
    />
  );
}
