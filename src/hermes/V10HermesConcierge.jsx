// ============================================================================
// FAJL: src/hermes/V10HermesConcierge.jsx
// PUTANJA U APP.JSX: import V10HermesConcierge from "./hermes/V10HermesConcierge";
// DIZAJN: 2026 Ultra-Modern Obsidian Glassmorphism + Framer Motion + Bento Cards
// SADRŽI: Live AI Chat (server.js) + 42+ Site Directory + Self-Selling White-Label Tab
// ============================================================================
import React, { useState, useRef, useEffect } from 'react';
import { useInRouterContext, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, X, Send, ArrowUpRight, FileText,
  MessageSquare, Compass, MessageCircle, ExternalLink, RotateCcw,
  Maximize2, Minimize2, Search, ShieldCheck, ChevronRight, CheckCircle2, Bot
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

// Unikatni vizuelni prikazi po kategoriji da svaka preporučena kartica izgleda vrhunski
const VISUAL_THUMBS = {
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

// ============================================================================
// KOMPLETAN IMENIK SVIH 42+ LINKOVA NA TVOM SAJTU
// ============================================================================
export const V10_COMPLETE_SITE_DIRECTORY = [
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
    groupTitle: 'UI/UX Design Hub & Vault',
    links: [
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
    id: 'lp_aviation_kits',
    categoryGroup: 'landing',
    type: 'AVIATION KITS (6x REACT)',
    title: 'Private Aviation & Jet Charter Landing Page Kits',
    price: '349.00 / $1490 Buyout',
    route: '/aviation-charter-kit',
    image: VISUAL_THUMBS.aviation,
    keywords: 'landing page aviation private jet charter avion mlaznjak skyglass cloudline runway midnight aero'
  },
  {
    id: 'lp_superyacht_kits',
    categoryGroup: 'landing',
    type: 'SUPERYACHT KITS (5x REACT)',
    title: 'Superyacht Charter React Kits (Aqua, Sapphire, Aegean)',
    price: '349.00 / $1490 Buyout',
    route: '/superyacht-charter-kit',
    image: VISUAL_THUMBS.yachts,
    keywords: 'landing page superyacht yacht jahta jahte charter marine aqua aegean nautilus sapphire tideglass'
  },
  {
    id: 'lp_watches_kits',
    categoryGroup: 'landing',
    type: 'HOROLOGY KITS (5x REACT)',
    title: 'Luxury Watch Landing Kits (Abyss, Meridian, Lumen)',
    price: '349.00 / $1490 Buyout',
    route: '/watch-page-1',
    image: VISUAL_THUMBS.watches,
    keywords: 'landing page watch watches sat satovi horology chronograph meridian lumen monarch abyss atelier'
  },
  {
    id: 'lp_diamonds_kits',
    categoryGroup: 'landing',
    type: 'HIGH JEWELRY KITS (5x)',
    title: 'Diamonds & High Jewelry React Landing Page Kits',
    price: '349.00 / $1490 Buyout',
    route: '/diamonds-kit',
    image: VISUAL_THUMBS.diamonds,
    keywords: 'landing page diamond diamonds jewelry nakit dijamanti prsten solenne verdant celeste aurelia'
  },
  {
    id: 'lp_restaurants_kits',
    categoryGroup: 'landing',
    type: 'FINE DINING KITS (5x)',
    title: 'Michelin & Fine Dining Restaurant React Kits',
    price: '349.00 / $1490 Buyout',
    route: '/ignis-gold-restaurant',
    image: VISUAL_THUMBS.dining,
    keywords: 'landing page restaurant restoran hrana dining gastro ignis kurokawa kaiseki nikkei solis lumiere'
  },
  {
    id: 'lp_realestate_kits',
    categoryGroup: 'landing',
    type: 'REAL ESTATE KITS (5x)',
    title: 'Luxury Villas & Sky Penthouses React Landing Kits',
    price: '349.00 / $1490 Buyout',
    route: '/real-estate-kit',
    image: VISUAL_THUMBS.villas,
    keywords: 'landing page real estate villa penthouse kuca vile nekretnine coastal monolith nordic sovereign'
  },
  {
    id: 'lp_uiux_vault',
    categoryGroup: 'landing',
    type: 'UI/UX VAULT (.PSD + CODE)',
    title: 'V10 Enterprise UI/UX Design Hub & Master Vault',
    price: '299.00 – 1490.00',
    route: '/ui-ux/vault',
    image: VISUAL_THUMBS.uiux,
    keywords: 'ui ux vault web design psd figma template sajtovi landing pages hub'
  },
  {
    id: 'ai_aurelia_leadhunter',
    categoryGroup: 'agents',
    type: 'AI & 15 HERMES AGENTS',
    title: '29+ Turnkey AI Systems & 15 White-Label Hermes Agents',
    price: '199.00 – 9500.00',
    route: '/ai-agents',
    image: VISUAL_THUMBS.agents,
    keywords: 'ai agents hermes agenti white label buyout aurelia booking lead hunter scraper chatbot whatsapp scoper seo'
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
  { label: '⌚ Watch Campaign', prompt: 'Assemble a Luxury Watch campaign under $1,000 (Landing Kit + 150MP Stock + Glass Plaque + 4K Video)' },
  { label: '🛥️ Yacht Charter Stack', prompt: 'Recommend a Superyacht Charter Landing Kit, 150MP Stock & custom $1,490 4K Video Ad' },
  { label: '🏙️ Wall • Billboard • Glass', prompt: 'Show me 150MP Wall, Billboard & 3D Glass Plaque Mockups on /standard-mockup' },
  { label: '🤖 White-Label Hermes AI', prompt: 'Tell me about the 15 White-Label Hermes AI Agents ($1,650–$3,200) on /ai-agents' }
];

// Pametno dodeljivanje unikatne slike karticama koje stignu sa servera (da ne ponavlja og-cover-v10.jpg)
function enrichCardThumbnail(asset) {
  if (asset.image && !asset.image.includes('og-cover-v10.jpg')) return asset.image;
  const hay = `${asset.title || ''} ${asset.type || ''} ${asset.route || ''}`.toLowerCase();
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
  if (hay.includes('ui-ux') || hay.includes('vault')) return VISUAL_THUMBS.uiux;
  return VISUAL_THUMBS.stock1;
}

function renderInteractiveMessageText(text, onNavigateAndClose) {
  if (!text) return null;
  const routeRegex = /(https?:\/\/aitoolsprosmart\.com\/[a-zA-Z0-9/_-]+|\/(?:stock-2|stock|standard-mockup|video-ads|motion-ads|ai-agents|pdf-translator|ui-ux\/vault|ui-ux\/commercial|ui-ux|premium-menu|showroom|portfolio|enxance|neural-forge|raw-reality|master-60mp|seedance|kling|aviation-charter-kit|aviation-atelier-kit|aviation-cloudline-kit|aviation-midnight-kit|aviation-runway-kit|aviation-skyglass-kit|superyacht-charter-kit|aegean-yacht-kit|nautilus-yacht-kit|sapphire-yacht-kit|tideglass-yacht-kit|watch-page-1|abyss-chronograph|atelier-horology|meridian-watch-house|lumen-watch-collective|monarch-timepieces|diamonds-kit|verdant-orangerie-jewels|solenne-high-jewelry|celeste-orbital-vault|aurelia-lumina-maison|obsidian-crown-sovereign|ignis-gold-restaurant|villa-solis|kurokawa-kaiseki|maison-lumiere|sol-y-obsidiana|real-estate-kit|solis-sky-penthouses|coastal-cliff-estates|monolith-desert-villas|nordic-alpine-sanctuaries|sovereign-island-mandates)\b)/gi;

  const parts = String(text).split(routeRegex);

  return parts.map((part, i) => {
    if (!part) return null;
    const isFullUrl = /^https?:\/\/aitoolsprosmart\.com\//i.test(part);
    const isInternalRoute = part.startsWith('/') && part.length > 1;

    if (isFullUrl || isInternalRoute) {
      const cleanRoute = isFullUrl
        ? part.replace(/^https?:\/\/aitoolsprosmart\.com/i, '') || '/'
        : part;
      return (
        <button
          key={i}
          type="button"
          onClick={() => onNavigateAndClose(cleanRoute)}
          className="inline-flex items-center gap-1 mx-0.5 my-0.5 px-2 py-0.5 rounded-md bg-amber-400/15 hover:bg-amber-300 text-amber-200 hover:text-slate-950 border border-amber-300/35 font-mono text-[11px] font-bold transition-all cursor-pointer align-baseline shadow-sm"
        >
          <span>{cleanRoute}</span>
          <ArrowUpRight size={10} />
        </button>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function buildSmartConversationalResponse(userText) {
  const q = String(userText || '').trim();
  const lower = q.toLowerCase();
  const isSr = /\b(zdravo|ćao|cao|pozdrav|dobar dan|treba|zanima|koliko|cena|cene|košta|kosta|sajt|slik|mokap|reklam|jahte|satov|vile|restoran|dijamant|avion|prevod|agent|linkov|sve|sta imate|šta imate|kako|budzet|budžet)\b/i.test(lower);

  if (/mockup|mokap|wall|zid|billboard|bilbord|bilbo|glass|plaque|plague|plaket|stakl/i.test(lower)) {
    return {
      reply: isSr
        ? `Na /standard-mockup te čekaju tri ultra-oštre 150MP Mockup kolekcije:\n• Executive Wall & Signage Mockups\n• Urban & Highway Billboard Mockups\n• 3D Bevelled Glass Plaque & Obsidian Mockups\n\nCene kreću od $49.99 do $399 za velike agencijske pakete. Želiš li da ih uparimo sa 150MP slikama sa /stock ili gotovim sajtom iz /ui-ux/vault?`
        : `On /standard-mockup you get instant access to all three 150MP Mockup collections:\n• Executive Wall & Architectural Signage\n• Urban & Highway OOH Billboards\n• 3D Bevelled Glass Plaque & Obsidian Displays\n\nPackages start at $49.99 up to $399 for Master Bundles. Want me to pair these with 150MP visuals on /stock?`,
      assets: [FULL_V10_ECOSYSTEM_INDEX[2], FULL_V10_ECOSYSTEM_INDEX[3], FULL_V10_ECOSYSTEM_INDEX[4], FULL_V10_ECOSYSTEM_INDEX[0]]
    };
  }

  if (/video|motion|reklam|reel|tiktok|spot|shark|ajkul|whale|kit\b/i.test(lower) && !/landing/i.test(lower)) {
    return {
      reply: isSr
        ? `U našem 4K Video studiju na /video-ads imaš dve opcije:\n• Gotovi 4K paketi bez logotipa: 1 Video ($79), Duo ($139), Trio ($189) i Motion Vaults ($199–$249).\n• Custom reklama po narudžbini ($1,490): pošalješ referentnu sliku svog proizvoda i kratak opis na /video-ads i dobijaš ekskluzivan 4K spot za 48–72h.`
        : `Inside our 4K Motion Studio at /video-ads you have two turnkey options:\n• Ready 4K Packs: Single ($79), Duo ($139), Trio ($189) & Motion Vaults ($199–$249).\n• Bespoke 15s Product Spot ($1,490): attach a reference photo + short brief on /video-ads for 48–72h delivery.`,
      assets: [FULL_V10_ECOSYSTEM_INDEX[5], FULL_V10_ECOSYSTEM_INDEX[6], FULL_V10_ECOSYSTEM_INDEX[0]]
    };
  }

  if (/watch|sat|satov|horolog/i.test(lower)) {
    return {
      reply: isSr
        ? `Evo idealne kampanje za luksuzne satove:\n1. Gotov React sajt: /watch-page-1 ili /meridian-watch-house ($349)\n2. 150MP makro fotografije satova bez brenda: /stock ($149)\n3. 3D Glass Plaque Mockup za prezentaciju: /standard-mockup ($49.99)\n4. 4K Trio Video paket za Reels/Web: /video-ads ($189)\n\nUkupno: ~$737 (ispod $1,000 budžeta!). Klikni na PDF dugme ispod za predračun.`
        : `Here is your high-converting Horology launch stack:\n1. Turnkey Watch React Kit: /watch-page-1 ($349)\n2. 150MP Unbranded Horology Stock: /stock ($149)\n3. 3D Glass Plaque Mockups: /standard-mockup ($49.99)\n4. 4K Trio Video Pack: /video-ads ($189)\n\nTotal investment: ~$737. Click any card below to preview live!`,
      assets: [FULL_V10_ECOSYSTEM_INDEX[9], FULL_V10_ECOSYSTEM_INDEX[0], FULL_V10_ECOSYSTEM_INDEX[4], FULL_V10_ECOSYSTEM_INDEX[5]]
    };
  }

  if (/agent|hermes|white.?label|aurelia|lead|pdf/i.test(lower)) {
    return {
      reply: isSr
        ? `Na /ai-agents nudimo 29+ Turnkey AI sistema (Aurelia Booking Bar $199, Lead Hunter $5,500+) i 15 ekskluzivnih White-Label Hermes B2B agenata ($1,650 – $3,200) brendiranih na tvoje ime i domen, dok je 1.000-strani PDF prevodilac na /pdf-translator ($399).`
        : `On /ai-agents we offer 29+ Turnkey AI Buyouts plus 15 White-Label Nous Hermes B2B Agents ($1,650 – $3,200) custom-branded for your domain, alongside our 1,000-page layout-intact PDF Translator at /pdf-translator ($399).`,
      assets: [FULL_V10_ECOSYSTEM_INDEX[14], FULL_V10_ECOSYSTEM_INDEX[15], FULL_V10_ECOSYSTEM_INDEX[13]]
    };
  }

  return {
    reply: isSr
      ? `Evo najtraženijih paketa iz našeg V10 ekosistema: 150MP vizuali na /stock i /stock-2, Wall/Billboard/Glass mockupi na /standard-mockup, 4K video paketi na /video-ads, 31 Landing Kit u /ui-ux/vault i AI sistemi na /ai-agents. Napiši mi za koju nišu radiš projekat da ti sastavim tačnu ponudu!`
      : `Here is a curated selection across /stock, /stock-2, /standard-mockup, /video-ads, /ui-ux/vault, and /ai-agents. Share your brand niche or target budget, and I will tailor an exact campaign bundle for you!`,
    assets: [FULL_V10_ECOSYSTEM_INDEX[0], FULL_V10_ECOSYSTEM_INDEX[4], FULL_V10_ECOSYSTEM_INDEX[5], FULL_V10_ECOSYSTEM_INDEX[14]]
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
    text: 'Welcome to Visionary Factory V10. Tell me your industry, campaign goal, or budget in any language — I will instantly assemble matching 150MP Stock (/stock & /stock-2), Mockups (/standard-mockup), 4K Video Ads (/video-ads), Landing Kits, and White-Label AI (/ai-agents).',
    assets: []
  };
  const [messages, setMessages] = useState([initialGreeting]);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current && activeTab === 'chat') {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen, activeTab]);

  const handleNavigateAndClose = (route) => {
    onNavigate(route || '/');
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
      const rawAssets =
        Array.isArray(data?.recommendedAssets) && data.recommendedAssets.length > 0
          ? data.recommendedAssets
          : smartLocal.assets;

      const polishedAssets = rawAssets.map((a) => ({
        ...a,
        image: enrichCardThumbnail(a)
      }));

      setLastAssets(polishedAssets);
      setMessages((prev) => [...prev, { role: 'assistant', text: replyText, assets: polishedAssets }]);
    } catch (_) {
      const smartLocal = buildSmartConversationalResponse(text);
      setLastAssets(smartLocal.assets);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: smartLocal.reply, assets: smartLocal.assets }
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
    const quoteNo = `V10-HERMES-${Date.now().toString().slice(-6)}`;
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
          <title>V10 Campaign Stack Quote ${quoteNo}</title>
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
            <p><strong>HERMES CAMPAIGN ARCHITECT QUOTE:</strong> ${quoteNo} &nbsp;|&nbsp; <strong>Date:</strong> ${today}</p>
            <table>
              <thead><tr><th>Recommended Deliverable</th><th>Direct Page URL</th><th>Commercial Pricing</th></tr></thead>
              <tbody>${rowsHtml}</tbody>
            </table>
            <p style="margin-top:24px;font-size:12px;color:#475569;">VIP B2B Desk: info@aitoolsprosmart.com | WhatsApp: +381 64 820 1496</p>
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
        @keyframes hermesBorderGlow {
          0%, 100% { opacity: 0.65; }
          50% { opacity: 1; }
        }
        .hermes-aura { animation: hermesBorderGlow 3.2s ease-in-out infinite; }
      `}</style>

      {/* ================================================================== */}
      {/* ULTRA-MODERN FLOATING LAUNCHER CAPSULE (BOTTOM-RIGHT)              */}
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
            className="fixed bottom-5 right-5 z-[9995] group flex items-center gap-3 pl-2.5 pr-4 py-2 rounded-2xl bg-[#070B14]/90 backdrop-blur-2xl border border-white/[0.14] hover:border-amber-300/50 shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_30px_rgba(212,175,55,0.18)] cursor-pointer text-left"
          >
            {/* Glowing 3D AI Core Orb */}
            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-amber-300 via-[#D4AF37] to-amber-600 p-[1px] shadow-[0_0_22px_rgba(245,158,11,0.45)]">
              <div className="w-full h-full rounded-[11px] bg-[#080C16] flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/25 via-transparent to-cyan-400/25 hermes-aura" />
                <Sparkles size={18} className="text-amber-300 relative z-10 group-hover:rotate-12 transition-transform" />
              </div>
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#070B14]" />
            </div>

            <div className="flex flex-col pr-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[12px] font-extrabold tracking-wide text-white">
                  Hermes AI
                </span>
                <span className="px-1.5 py-0.5 rounded-md bg-amber-400/15 border border-amber-300/30 text-[9px] font-black uppercase tracking-wider text-amber-300">
                  Concierge
                </span>
              </div>
              <span className="text-[10px] font-medium text-slate-400 group-hover:text-slate-200 transition-colors">
                Ask AI or browse 42+ pages →
              </span>
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* ================================================================== */}
      {/* ULTRA-MODERN GLASSMORPHIC COMMAND WINDOW                           */}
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
            {/* Ambient Top Spotlight */}
            <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-44 bg-gradient-to-r from-amber-500/20 via-cyan-500/15 to-fuchsia-500/15 blur-3xl" />

            {/* HEADER */}
            <div className="relative z-10 px-4 pt-4 pb-3 border-b border-white/[0.08] space-y-3 bg-gradient-to-b from-white/[0.03] to-transparent">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-300 via-amber-500 to-orange-600 p-[1px] shadow-[0_0_25px_rgba(245,158,11,0.3)]">
                    <div className="w-full h-full rounded-[15px] bg-[#0B101D] flex items-center justify-center">
                      <Bot size={19} className="text-amber-300" />
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#070A12]" />
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[13px] font-extrabold tracking-tight text-white">
                        Hermes Campaign Architect
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                        Live AI
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Visionary Factory V10 • Multilingual B2B Desk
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
                    title="New conversation"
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

              {/* MODERN SEGMENTED TABS */}
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/50 border border-white/[0.07]">
                {[
                  { id: 'chat', label: 'AI Concierge', icon: MessageCircle },
                  { id: 'links', label: 'All Links (42+)', icon: Compass },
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
            {/* TAB 1: MODERN CONVERSATIONAL AI STREAM                       */}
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
                        <div className="w-6 h-6 rounded-lg bg-amber-400/15 border border-amber-300/30 flex items-center justify-center shrink-0 mt-0.5">
                          <Sparkles size={12} className="text-amber-300" />
                        </div>
                      )}
                      <div
                        className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed whitespace-pre-line ${
                          m.role === 'user'
                            ? 'bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 text-slate-950 font-semibold rounded-br-sm shadow-md'
                            : 'bg-white/[0.04] border border-white/[0.08] text-slate-200 rounded-tl-sm'
                        }`}
                      >
                        {m.role === 'assistant'
                          ? renderInteractiveMessageText(m.text, handleNavigateAndClose)
                          : m.text}
                      </div>
                    </div>

                    {/* RICH BENTO PRODUCT CARDS */}
                    {m.assets && m.assets.length > 0 && (
                      <div className="pl-8 space-y-2">
                        <div className={`grid ${isExpanded ? 'grid-cols-2' : 'grid-cols-1'} gap-2`}>
                          {m.assets.map((asset) => {
                            const thumb = enrichCardThumbnail(asset);
                            return (
                              <div
                                key={asset.id}
                                onClick={() => handleNavigateAndClose(asset.route || '/stock')}
                                className="flex items-center gap-3 p-2 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] hover:border-amber-300/45 transition-all cursor-pointer group"
                              >
                                <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-white/10 bg-black">
                                  <img
                                    src={thumb}
                                    onError={(e) => {
                                      if (e.currentTarget.src !== DEFAULT_THUMB) e.currentTarget.src = DEFAULT_THUMB;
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
                                  <span className="text-[11px] font-bold text-emerald-400">
                                    ${String(asset.price).replace(/^\$/, '')}
                                  </span>
                                </div>
                                <div className="w-7 h-7 rounded-lg bg-white/[0.05] group-hover:bg-amber-300 text-slate-300 group-hover:text-slate-950 flex items-center justify-center transition-colors shrink-0">
                                  <ArrowUpRight size={14} />
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => handlePrintCampaignQuote(m.assets)}
                            className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-[10px] font-bold text-slate-200 flex items-center gap-1.5 transition cursor-pointer"
                          >
                            <FileText size={11} className="text-cyan-300" />
                            <span>Export PDF Quote</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab('whitelabel')}
                            className="px-3 py-1.5 rounded-xl bg-amber-400/10 hover:bg-amber-400/20 border border-amber-300/30 text-[10px] font-bold text-amber-200 flex items-center gap-1.5 transition cursor-pointer"
                          >
                            <Sparkles size={11} />
                            <span>License This AI ($1,900)</span>
                          </button>
                          <a
                            href="https://wa.me/381648201496"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-[10px] font-bold text-emerald-300 flex items-center gap-1.5 transition ml-auto"
                          >
                            <MessageSquare size={11} />
                            <span>VIP WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}

                {isLoading && (
                  <div className="flex items-center gap-2.5 pl-8">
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
            {/* TAB 2: CLEAN SEARCHABLE DIRECTORY OF ALL 42+ SITE PAGES      */}
            {/* ============================================================ */}
            {activeTab === 'links' && (
              <div className="hermes-scroll flex-1 p-4 overflow-y-auto space-y-3 text-left">
                <div className="relative">
                  <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={linkFilter}
                    onChange={(e) => setLinkFilter(e.target.value)}
                    placeholder="Filter 42+ pages (watch, yacht, stock, mockup, pdf...)"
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
            {/* TAB 3: SELF-SELLING WHITE-LABEL PITCH ($1,900 DEPLOYMENT)    */}
            {/* ============================================================ */}
            {activeTab === 'whitelabel' && (
              <div className="hermes-scroll flex-1 p-5 overflow-y-auto space-y-4 text-left">
                <div className="rounded-2xl bg-gradient-to-br from-amber-500/15 via-white/[0.03] to-cyan-500/10 border border-amber-300/35 p-4 space-y-2.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-200 text-[10px] font-extrabold uppercase tracking-wider">
                    <ShieldCheck size={12} /> White-Label B2B Deployment
                  </span>
                  <h4 className="text-base font-black text-white leading-snug">
                    Deploy This Exact Hermes AI Concierge On Your Own Website
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Turn passive visitors into qualified B2B buyers 24/7. We custom-brand this glassmorphic Hermes Architect with your logo, colors, live product database, and automated PDF Pro-Forma quoting.
                  </p>
                </div>

                <div className="space-y-2">
                  {[
                    'Custom-styled to your brand identity & corporate domain',
                    'Connected to your live Firebase, Shopify, SQL, or CRM catalog',
                    'Replies fluently in 30+ languages with clickable product cards',
                    'Generates instant branded PDF quotes & routes VIPs to WhatsApp',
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
                    <span>Explore All 15 Hermes White-Label Agents</span>
                    <ArrowUpRight size={15} />
                  </button>
                  <a
                    href={`https://wa.me/381648201496?text=${encodeURIComponent('Hi Goran, I tested the live Hermes AI Concierge on your site and want to order a custom White-Label version ($1,900) for our company.')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition"
                  >
                    <MessageSquare size={14} />
                    <span>Order Custom White-Label on WhatsApp ($1,900)</span>
                  </a>
                </div>
              </div>
            )}

            {/* MODERN FLOATING COMPOSER BAR */}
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
                  placeholder="Ask Hermes anything in any language..."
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