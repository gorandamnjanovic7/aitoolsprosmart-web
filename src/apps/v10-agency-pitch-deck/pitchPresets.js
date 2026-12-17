export const LICENSE_SCHEDULES = {
  standard: {
    id: 'standard',
    title: 'Standard Commercial License (Single-Client Worldwide)',
    clauses: [
      'Perpetual, worldwide, royalty-free commercial license granted to Client upon final settlement.',
      'Covers web, digital campaigns, OOH print, social advertising, and executive presentations.',
      'All delivered visual, motion, and web assets are 100% IP-safe and metadata-stripped (clean sRGB).',
      'Resale or sub-licensing of raw source files to unrelated third parties is excluded.',
    ],
  },
  whitelabel: {
    id: 'whitelabel',
    title: 'Agency Multi-Client White-Label & Source License',
    clauses: [
      'Full unencumbered white-label rights to rebrand, deploy, and invoice under Agency identity.',
      'Includes complete React/Vite source code, static zero-fee dist/ build, and unlimited seat access.',
      'Zero recurring royalties, zero mandatory attribution, and unlimited client deployments.',
      'All visual & interactive deliverables certified IP-clean for commercial enterprise handoff.',
    ],
  },
  exclusive: {
    id: 'exclusive',
    title: 'Global Enterprise Exclusive Buyout & Full IP Transfer',
    clauses: [
      'Complete exclusive IP assignment and archival withdrawal of custom deliverables from catalog.',
      'Unrestricted global broadcast, DOOH billboard, retail flagship, and multi-market commercial rights.',
      'Includes dedicated onboarding, technical transfer warranty, and executive source-code escrow.',
      'Governing terms countersigned by authorized representatives of Agency and Client below.',
    ],
  },
};

// 6 Curated 1-Click Visual Moodboard Packs (36 verified V10 visuals from public/)
export const MOODBOARD_PACKS = [
  {
    id: 'billboards',
    name: 'Architectural Billboards',
    items: [
      { label: 'Urban Highway Billboard', url: '/bilboard.webp' },
      { label: 'Metropolitan OOH Flagship', url: '/bilbord_1.webp' },
      { label: 'Boulevard Skyline Board', url: '/bil_1.webp' },
      { label: 'Expressway Panoramic Board', url: '/bil_2.webp' },
      { label: 'Night District Illuminated', url: '/bil_3.webp' },
      { label: 'Plaza Monolith Billboard', url: '/mocup_1_bilbord.webp' },
    ],
  },
  {
    id: 'glass-plaques',
    name: 'Executive Glass Plaques',
    items: [
      { label: '3D Glass Executive Plaque', url: '/glass_1.webp' },
      { label: 'Smoked Crystal Slab', url: '/glass_2.png' },
      { label: 'Beveled Obsidian Glass', url: '/glass_3.webp' },
      { label: 'Architectural Lobby Plaque', url: '/pague.webp' },
      { label: 'Marble Executive Wall', url: '/wall_1.webp' },
      { label: 'Flagship Boutique Wall', url: '/wall_3.webp' },
    ],
  },
  {
    id: 'horology',
    name: 'Haute Horlogerie',
    items: [
      { label: 'Swiss Chronograph Hero', url: '/web/watches/preview.webp' },
      { label: 'Calibre Macro Study I', url: '/web/watches/gallery/1.webp' },
      { label: 'Tourbillon Detail II', url: '/web/watches/gallery/2.webp' },
      { label: 'Titanium Casework III', url: '/web/watches/gallery/13.webp' },
      { label: 'Sapphire Bezel IV', url: '/web/watches/gallery/14.webp' },
      { label: 'Collector Box Study V', url: '/web/watches/gallery/23.webp' },
    ],
  },
  {
    id: 'superyachts',
    name: 'Superyachts',
    items: [
      { label: '5-Yacht Fleet Overview', url: '/web/superyachts/preview.webp' },
      { label: 'Monaco Charter Deck I', url: '/yachts/1.webp' },
      { label: 'Mediterranean Bow II', url: '/yachts/2.webp' },
      { label: 'Sunset Flybridge III', url: '/yachts/3.webp' },
      { label: 'Owner’s Lounge IV', url: '/yachts/4.webp' },
      { label: 'Twilight Marina V', url: '/yachts/5.webp' },
    ],
  },
  {
    id: 'aviation',
    name: 'Private Aviation',
    items: [
      { label: 'Sunlit Jet Fleet Hero', url: '/web/aviation/preview.webp' },
      { label: 'Transcontinental Hangar I', url: '/jets/1.webp' },
      { label: 'Executive Cabin Suite II', url: '/jets/2.webp' },
      { label: 'Tarmac Departure III', url: '/jets/3.webp' },
      { label: 'Private Salon Interior IV', url: '/jets/4.webp' },
      { label: 'Golden Hour Wing V', url: '/jets/5.webp' },
    ],
  },
  {
    id: 'hospitality',
    name: 'Michelin Hospitality',
    items: [
      { label: 'Michelin Tasting Course I', url: '/v8_hrana/h_1.webp' },
      { label: 'Brittany Lobster II', url: '/v8_hrana/h_2.webp' },
      { label: 'Wagyu & Black Truffle III', url: '/v8_hrana/h_3.webp' },
      { label: '24K Gold Soufflé IV', url: '/v8_hrana/h_4.webp' },
      { label: 'Mediterranean Crudo V', url: '/v8_hrana/h_5.webp' },
      { label: 'Sommelier Pairing Study VI', url: '/v8_hrana/h_6.webp' },
    ],
  },
];

export const MOODBOARD_VAULT_PRESETS = MOODBOARD_PACKS.flatMap((p) => p.items);

export const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', label: 'USD ($)', prefix: '$', suffix: '' },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR (€)', prefix: '€', suffix: '' },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP (£)', prefix: '£', suffix: '' },
  CHF: { code: 'CHF', symbol: 'CHF ', label: 'CHF', prefix: 'CHF ', suffix: '' },
};

export const CURRENCY_LIST = Object.values(CURRENCIES);

export function normalizeCurrencyCode(raw = 'USD') {
  const s = String(raw || 'USD').trim().toUpperCase();
  if (s === '$' || s === 'USD') return 'USD';
  if (s === '€' || s === 'EUR') return 'EUR';
  if (s === '£' || s === 'GBP') return 'GBP';
  if (s.startsWith('CHF')) return 'CHF';
  return 'USD';
}

export function getCurrencyConfig(raw = 'USD') {
  return CURRENCIES[normalizeCurrencyCode(raw)] || CURRENCIES.USD;
}

export function formatCurrencyAmount(amount, rawCurrency = 'USD', { pdfSafe = false } = {}) {
  const num = Number(amount) || 0;
  const cfg = getCurrencyConfig(rawCurrency);
  const formatted = num.toLocaleString('en-US', { maximumFractionDigits: 0 });
  if (pdfSafe) {
    const pdfPrefix = cfg.code === 'USD' ? '$' : `${cfg.code} `;
    return `${pdfPrefix}${formatted}`;
  }
  return `${cfg.prefix}${formatted}${cfg.suffix}`;
}

export const DEFAULT_PACKAGES = [
  {
    id: 'essential',
    name: 'Essential',
    badge: 'Core Launch',
    subtitle: 'Focused executive landing portal & flagship visual suite',
    basePrice: 6900,
    timelineDays: 10,
    timelineLabel: '10 Business Days',
    recommended: false,
    deliverables: [
      'Flagship responsive landing architecture & conversion copy system',
      '6 master 150MP sRGB OOH & digital hero visuals (metadata-stripped)',
      'Executive brand moodboard & 2 structured revision rounds',
      'Clean static production handoff ($0/mo recurring hosting)',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    badge: 'Recommended',
    subtitle: 'Full 60FPS flagship portal, 150MP OOH suite & 3D configurator',
    basePrice: 11150,
    timelineDays: 17,
    timelineLabel: '17 Business Days',
    recommended: true,
    deliverables: [
      '60FPS Scroll-Exploded Flagship Web Portal (Sunlit / Obsidian themes)',
      '12 master 150MP OOH billboard, marble wall & glass plaque visual masters',
      'Interactive Three.js 3D Product Studio configurator & 4K cutouts',
      'Executive White-Label AI Concierge integration with direct lead capture',
      'Agency Multi-Client White-Label & clean sRGB commercial license',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    badge: 'Global Buyout',
    subtitle: 'Multi-market flagship rollout, exclusive IP buyout & dedicated SLA',
    basePrice: 18900,
    timelineDays: 24,
    timelineLabel: '24 Business Days',
    recommended: false,
    deliverables: [
      'Everything in Pro plus multi-region localization (up to 6 languages)',
      'Complete 18-format paid-media & DOOH billboard campaign asset suite',
      'Full exclusive IP assignment & archival catalog withdrawal certificate',
      'Complete React/Vite source-code escrow + 1-on-1 engineering onboarding',
      'Dedicated Slack/WhatsApp partner channel & priority 90-day warranty',
    ],
  },
];

export const DEFAULT_ADDONS = [
  {
    id: 'addon-rush',
    title: 'Rush Delivery Acceleration (Priority Sprint)',
    description: 'Dedicated senior sprint team compressing delivery timeline by 35%.',
    price: 2400,
    daysDelta: -5,
    enabled: false,
  },
  {
    id: 'addon-whitelabel',
    title: 'White-Label Source Code & Clean Repo Handoff',
    description: 'Unbranded React/Vite repository, design tokens & zero-lock-in deployment guide.',
    price: 1950,
    daysDelta: 0,
    enabled: false,
  },
  {
    id: 'addon-motion',
    title: '4K Motion & DOOH Broadcast Pack',
    description: '60FPS animated billboard loops & vertical Reels/LinkedIn executive trailers.',
    price: 1600,
    daysDelta: 3,
    enabled: false,
  },
  {
    id: 'addon-retainer',
    title: '90-Day Priority Support & CRO Retainer',
    description: 'Quarterly visual refreshes, conversion optimization & same-day engineering SLA.',
    price: 1450,
    daysDelta: 0,
    enabled: false,
  },
];

export const DEFAULT_MILESTONES = [
  {
    id: 'm-1',
    title: 'Kickoff Initiation Deposit',
    trigger: 'Due upon contract execution to lock production sprint dates',
    pct: 50,
  },
  {
    id: 'm-2',
    title: 'Staging Approval & OOH Proofs',
    trigger: 'Due upon interactive staging review & visual direction sign-off',
    pct: 30,
  },
  {
    id: 'm-3',
    title: 'Final Master & IP Handoff',
    trigger: 'Due upon final production deployment & clean sRGB/source delivery',
    pct: 20,
  },
];

export const DEFAULT_PITCH_BRIEF = {
  agencyName: 'VISIONARY FACTORY V10',
  agencyTagline: 'Flagship Luxury Digital Architecture & Commercial Visual Studio',
  agencyEmail: 'info@aitoolsprosmart.com',
  agencyWebsite: 'aitoolsprosmart.com',
  agencyLogo: '',
  accentColor: '#d9a441',
  clientCompany: 'Aurelia Global Holdings SA',
  clientContact: 'Alexander Vance, VP Brand Strategy',
  clientEmail: 'a.vance@aurelia-global.ch',
  projectTitle: 'Q4 Flagship 60FPS Digital Portal & 150MP OOH Launch Suite',
  proposalRef: 'V10-PROP-2026',
  validUntil: '2026-12-31',
  currency: 'USD',
  pricingMode: 'tiers', // 'tiers' | 'itemized'
  selectedTierId: 'pro',
  packages: DEFAULT_PACKAGES,
  addons: DEFAULT_ADDONS,
  milestones: DEFAULT_MILESTONES,
  depositPct: 50,
  paymentTerms: '50% Kickoff Deposit · 30% Staging Approval · 20% Final Master Handoff',
  discountPct: 0,
  taxPct: 0,
  licenseTier: 'whitelabel',
  executiveSummary:
    'This executive proposal outlines a turnkey high-conversion digital flagship and commercial visual production suite engineered for rapid market launch, zero recurring SaaS overhead, and full worldwide commercial IP protection.',
  deliverables: [
    {
      id: 'd-1',
      enabled: true,
      title: '60FPS Scroll-Exploded Flagship Web Portal',
      scope: 'Custom Sunlit/Obsidian 60FPS Lerp Canvas site, responsive UI, source code & static dist/ ($0/mo hosting).',
      qty: 1,
      unitPrice: 4900,
      days: 7,
    },
    {
      id: 'd-2',
      enabled: true,
      title: '150MP Commercial OOH & Billboard Visual Suite',
      scope: '12 master sRGB metadata-stripped hero visuals + curved billboard, architectural wall & glass plaque mockups.',
      qty: 1,
      unitPrice: 2400,
      days: 4,
    },
    {
      id: 'd-3',
      enabled: true,
      title: 'Interactive 3D Product Studio Configurator Embed',
      scope: 'Browser-native PBR 3D turntable, 4K transparent cutouts, binary .GLB export & storefront embed.',
      qty: 1,
      unitPrice: 1950,
      days: 3,
    },
    {
      id: 'd-4',
      enabled: true,
      title: 'Executive White-Label AI Concierge Integration',
      scope: 'Multilingual B2B sales concierge trained on client inventory with direct lead capture & instant booking.',
      qty: 1,
      unitPrice: 1900,
      days: 3,
    },
  ],
  roi: {
    monthlyVisitors: 18000,
    currentConvPct: 1.4,
    projectedLiftPct: 38,
    avgDealValue: 1450,
    traditionalCost: 34000,
    traditionalWeeks: 14,
  },
  moodboard: [
    { id: 'mb-1', url: '/bilboard.webp', caption: 'OOH Flagship Billboard Hero' },
    { id: 'mb-2', url: '/jets/1.webp', caption: 'Sunlit Daylight Luxury Direction' },
    { id: 'mb-3', url: '/glass_1.webp', caption: 'Architectural Glass Materiality' },
    { id: 'mb-4', url: '/yachts/1.webp', caption: 'Editorial Flagship Atmosphere' },
  ],
};

/**
 * Hydrates any saved legacy or v2 proposal brief cleanly with 100% backwards compatibility.
 */
export function normalizePitchBrief(raw = {}) {
  const base = structuredClone(DEFAULT_PITCH_BRIEF);
  const merged = {
    ...base,
    ...(raw || {}),
    currency: normalizeCurrencyCode(raw?.currency || base.currency),
    pricingMode: raw?.pricingMode === 'itemized' ? 'itemized' : 'tiers',
    selectedTierId: raw?.selectedTierId || 'pro',
    packages:
      Array.isArray(raw?.packages) && raw.packages.length === 3
        ? raw.packages.map((pkg, idx) => ({
            ...DEFAULT_PACKAGES[idx],
            ...pkg,
            deliverables: Array.isArray(pkg?.deliverables)
              ? pkg.deliverables
              : DEFAULT_PACKAGES[idx].deliverables,
          }))
        : structuredClone(DEFAULT_PACKAGES),
    addons:
      Array.isArray(raw?.addons) && raw.addons.length > 0
        ? raw.addons.map((a, idx) => ({
            id: a.id || `addon-${idx + 1}`,
            title: a.title || 'Optional Add-On',
            description: a.description || '',
            price: Number(a.price) || 0,
            daysDelta: Number(a.daysDelta) || 0,
            enabled: Boolean(a.enabled),
          }))
        : structuredClone(DEFAULT_ADDONS),
    milestones:
      Array.isArray(raw?.milestones) && raw.milestones.length > 0
        ? raw.milestones.map((m, idx) => ({
            id: m.id || `m-${idx + 1}`,
            title: m.title || `Milestone ${idx + 1}`,
            trigger: m.trigger || '',
            pct: Math.max(0, Math.min(100, Number(m.pct) || 0)),
          }))
        : structuredClone(DEFAULT_MILESTONES),
    deliverables:
      Array.isArray(raw?.deliverables) && raw.deliverables.length > 0
        ? raw.deliverables
        : base.deliverables,
    roi: {
      ...base.roi,
      ...(raw?.roi || {}),
    },
    moodboard: Array.isArray(raw?.moodboard) ? raw.moodboard : base.moodboard,
  };
  return merged;
}
