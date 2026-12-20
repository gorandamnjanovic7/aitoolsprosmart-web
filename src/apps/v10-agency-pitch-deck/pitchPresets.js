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

// 6 Curated 1-Click Clean Luxury Moodboard Packs (100% pure photography — zero blank billboards, walls, plaques, or device frames)
export const MOODBOARD_PACKS = [
  {
    id: 'villas',
    name: 'Architectural Villas',
    items: [
      { label: 'Architectural Villa Flagship I', url: '/vile/1.webp' },
      { label: 'Mediterranean Cliff Estate II', url: '/vile/2.webp' },
      { label: 'Sunlit Infinity Terrace III', url: '/vile/3.webp' },
      { label: 'Minimalist Concrete Pavilion IV', url: '/vile/4.webp' },
      { label: 'Twilight Courtyard Residence V', url: '/vile/5.webp' },
      { label: 'Neoclassical Colonnade Study VI', url: '/Sunlit%20Colonnade%20and%20Stone%20Statues%20Above%20a%20Rainwashed%20Plaza_webp.webp' },
    ],
  },
  {
    id: 'horology',
    name: 'Haute Horlogerie',
    items: [
      { label: 'Haute Horlogerie Macro I', url: '/web/watches/gallery/1.webp' },
      { label: 'Tourbillon Movement II', url: '/web/watches/gallery/2.webp' },
      { label: 'Titanium Casework Study III', url: '/web/watches/gallery/13.webp' },
      { label: 'Sapphire Bezel Detail IV', url: '/web/watches/gallery/14.webp' },
      { label: 'Collector Vault Edition V', url: '/web/watches/gallery/23.webp' },
      { label: 'Swiss Calibre Close-Up VI', url: '/vertikal_1.webp' },
    ],
  },
  {
    id: 'supercars',
    name: 'Supercar Studio',
    items: [
      { label: 'Matte-Carbon Hypercar Hero I', url: '/6.webp' },
      { label: 'Studio Tail-Light Optical Macro II', url: '/7.webp' },
      { label: 'Exotic Coupe Silhouette III', url: '/v8_LL/ll_1.webp' },
      { label: 'Atelier Showroom Lighting IV', url: '/v8_LL/ll_2.webp' },
      { label: 'Aero Carbon Detail V', url: '/v8_LL/ll_3.webp' },
      { label: 'Grand Tourer Twilight VI', url: '/v8_LL/ll_4.webp' },
    ],
  },
  {
    id: 'superyachts',
    name: 'Superyachts',
    items: [
      { label: 'Monaco Charter Deck I', url: '/yachts/1.webp' },
      { label: 'Mediterranean Bow II', url: '/yachts/2.webp' },
      { label: 'Sunset Flybridge III', url: '/yachts/3.webp' },
      { label: 'Owner’s Lounge IV', url: '/yachts/4.webp' },
      { label: 'Twilight Marina V', url: '/yachts/5.webp' },
      { label: '5-Yacht Fleet Overview VI', url: '/web/superyachts/preview.webp' },
    ],
  },
  {
    id: 'aviation',
    name: 'Private Aviation',
    items: [
      { label: 'Transcontinental Hangar I', url: '/jets/1.webp' },
      { label: 'Executive Cabin Suite II', url: '/jets/2.webp' },
      { label: 'Tarmac Departure III', url: '/jets/3.webp' },
      { label: 'Private Salon Interior IV', url: '/jets/4.webp' },
      { label: 'Golden Hour Wing V', url: '/jets/5.webp' },
      { label: 'Sunlit Jet Fleet Hero VI', url: '/web/aviation/preview.webp' },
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
      '6 master 150MP sRGB campaign & digital hero visuals (metadata-stripped)',
      'Executive brand moodboard & 2 structured revision rounds',
      'Clean static production handoff with zero recurring hosting overhead',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    badge: 'Recommended',
    subtitle: 'Full 60FPS flagship portal, 150MP campaign suite & 3D configurator',
    basePrice: 11150,
    timelineDays: 17,
    timelineLabel: '17 Business Days',
    recommended: true,
    deliverables: [
      '60FPS Scroll-Exploded Flagship Web Portal (Sunlit / Obsidian themes)',
      '12 master 150MP editorial campaign & hero visual masters',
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
      'Complete 20-format paid-media & DOOH campaign asset suite',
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
    title: '4K Motion & Broadcast Campaign Pack',
    description: '60FPS animated campaign loops & vertical Reels/LinkedIn executive trailers.',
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
    title: 'Staging Approval & Visual Proofs',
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

export const MILESTONE_SPLIT_PRESETS = [
  {
    id: '50-30-20',
    label: '50 / 30 / 20',
    milestones: [
      { id: 'm-1', title: 'Kickoff Initiation Deposit', trigger: 'Due upon contract execution to lock sprint dates', pct: 50 },
      { id: 'm-2', title: 'Staging & Creative Sign-Off', trigger: 'Due upon staging review & visual approval', pct: 30 },
      { id: 'm-3', title: 'Final Master & IP Handoff', trigger: 'Due upon final production deployment & handoff', pct: 20 },
    ],
  },
  {
    id: '30-40-30',
    label: '30 / 40 / 30',
    milestones: [
      { id: 'm-1', title: 'Discovery & Architecture Deposit', trigger: 'Due upon agreement execution to begin sprint', pct: 30 },
      { id: 'm-2', title: 'Core Build & Review Milestone', trigger: 'Due upon functional prototype & visual delivery', pct: 40 },
      { id: 'm-3', title: 'Launch & Final Settlement', trigger: 'Due upon go-live and full source/IP release', pct: 30 },
    ],
  },
  {
    id: '50-50',
    label: '50 / 50',
    milestones: [
      { id: 'm-1', title: 'Project Initiation Deposit', trigger: 'Due upon signing to schedule dedicated team', pct: 50 },
      { id: 'm-2', title: 'Final Delivery & License Release', trigger: 'Due upon final sign-off and asset delivery', pct: 50 },
    ],
  },
];

export const DEFAULT_CLEAN_MOODBOARD = [
  { id: 'mb-1', url: '/vile/1.webp', caption: 'Architectural Villa Flagship' },
  { id: 'mb-2', url: '/web/watches/gallery/1.webp', caption: 'Haute Horlogerie Macro' },
  { id: 'mb-3', url: '/6.webp', caption: 'Supercar Studio Keylight' },
  { id: 'mb-4', url: '/yachts/1.webp', caption: 'Superyacht & Hospitality Direction' },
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
  projectTitle: 'Q4 Flagship 60FPS Digital Portal & 150MP Brand Launch Suite',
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
  licenseTitle: LICENSE_SCHEDULES.whitelabel.title,
  licenseClauses: [...LICENSE_SCHEDULES.whitelabel.clauses],
  showMoodboard: true,
  attachedPdf: null,
  executiveSummary:
    'This executive proposal outlines a turnkey high-conversion digital flagship and commercial visual production suite engineered for rapid market launch, zero recurring SaaS overhead, and full worldwide commercial IP protection.',
  deliverables: [
    {
      id: 'd-1',
      enabled: true,
      title: '60FPS Scroll-Exploded Flagship Web Portal',
      scope: 'Custom Sunlit/Obsidian 60FPS Lerp Canvas site, responsive UI, source code & static production dist/.',
      qty: 1,
      unitPrice: 4900,
      days: 7,
    },
    {
      id: 'd-2',
      enabled: true,
      title: '150MP Commercial Editorial Visual Suite',
      scope: '12 master sRGB metadata-stripped hero visuals & key art deliverables for web, print, and social.',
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
  moodboard: DEFAULT_CLEAN_MOODBOARD,
};

// 4 Ready-Made B2B Proposal Presets by Industry
export const B2B_PROPOSAL_PRESETS = [
  {
    id: 'flagship-web-brand',
    shortLabel: '1. Flagship Web & Brand',
    name: 'Flagship Web & Brand Launch',
    badge: 'Web & Brand',
    patch: {
      clientCompany: 'Aurelia Global Holdings SA',
      clientContact: 'Alexander Vance, VP Brand Strategy',
      clientEmail: 'a.vance@aurelia-global.ch',
      projectTitle: 'Q4 Flagship 60FPS Digital Portal & 150MP Brand Launch Suite',
      executiveSummary:
        'A turnkey luxury digital flagship and commercial visual identity rollout engineered to elevate brand authority, accelerate enterprise conversion, and ship with clean commercial IP protection.',
      selectedTierId: 'pro',
      packages: DEFAULT_PACKAGES,
      addons: DEFAULT_ADDONS,
      milestones: DEFAULT_MILESTONES,
      licenseTier: 'whitelabel',
      licenseTitle: LICENSE_SCHEDULES.whitelabel.title,
      licenseClauses: [...LICENSE_SCHEDULES.whitelabel.clauses],
      showMoodboard: true,
      moodboard: DEFAULT_CLEAN_MOODBOARD,
      roi: {
        monthlyVisitors: 18000,
        currentConvPct: 1.4,
        projectedLiftPct: 38,
        avgDealValue: 1450,
        traditionalCost: 34000,
        traditionalWeeks: 14,
      },
    },
  },
  {
    id: 'arch-3d-viz',
    shortLabel: '2. Arch & 3D Viz',
    name: 'Architectural & 3D Visualization',
    badge: 'Architecture & CGI',
    patch: {
      clientCompany: 'Helvetia Sovereign Developments AG',
      clientContact: 'Elena Lindqvist, Managing Partner',
      clientEmail: 'e.lindqvist@helvetia-dev.ch',
      projectTitle: 'Mediterranean Cliff Villas — Photorealistic CGI, Twilight Renders & Sales Portal',
      executiveSummary:
        'Ultra-high-resolution architectural visualization, twilight exterior hero renders, interior materiality studies, and an interactive investor presentation portal designed to accelerate off-plan villa reservations.',
      selectedTierId: 'pro',
      packages: [
        {
          id: 'essential',
          name: 'Essential',
          badge: 'Exterior Pack',
          subtitle: '6 photorealistic exterior & dusk architectural hero renders',
          basePrice: 5400,
          timelineDays: 8,
          timelineLabel: '8 Business Days',
          recommended: false,
          deliverables: [
            '6 master 8K exterior daylight & golden-hour architectural renders',
            'Landscaping, horizon reflection & Mediterranean sky calibration',
            '2 structured art-direction revision passes',
            'Print-ready 300 DPI CMYK + sRGB web master deliverables',
          ],
        },
        {
          id: 'pro',
          name: 'Pro',
          badge: 'Recommended',
          subtitle: 'Full exterior + interior CGI suite & interactive investor web showcase',
          basePrice: 12800,
          timelineDays: 15,
          timelineLabel: '15 Business Days',
          recommended: true,
          deliverables: [
            '14 master 8K exterior, twilight & interior penthouse CGI visuals',
            'Interactive 3D architectural model & sunlight study web viewer',
            'Executive PDF investor brochure layout & visual floorplan staging',
            '3 structured revision cycles with senior CGI lighting supervisor',
            'Worldwide commercial real-estate marketing & print license',
          ],
        },
        {
          id: 'enterprise',
          name: 'Enterprise',
          badge: 'Master Development',
          subtitle: 'Multi-residence masterplan CGI, 4K drone flythrough & multilingual portal',
          basePrice: 24500,
          timelineDays: 25,
          timelineLabel: '25 Business Days',
          recommended: false,
          deliverables: [
            '28 master 8K CGI stills across exteriors, spa, interiors & aerial masterplan',
            '60-second 4K 60FPS cinematic architectural flythrough film',
            'Multilingual private buyer reservation portal (EN / DE / FR / AR)',
            'Full CAD/3D scene archive handoff & exclusive global IP buyout',
          ],
        },
      ],
      addons: [
        {
          id: 'addon-twilight',
          title: 'Twilight & Night Illumination Variant Pack (6 Views)',
          description: 'Blue-hour architectural lighting renders for luxury broker brochures.',
          price: 2100,
          daysDelta: 3,
          enabled: false,
        },
        {
          id: 'addon-aerial',
          title: 'Aerial Drone Photomontage & Masterplan Integration',
          description: 'Verified coastal topography composite with true sun-path shadows.',
          price: 2600,
          daysDelta: 4,
          enabled: false,
        },
        {
          id: 'addon-vr',
          title: '360° Interactive Penthouse Virtual Tour (6 Nodes)',
          description: 'Browser-native 8K panoramic walkthrough for international private buyers.',
          price: 3200,
          daysDelta: 4,
          enabled: false,
        },
        {
          id: 'addon-rush-arch',
          title: 'Priority Exhibition Sprint (7-Day Delivery)',
          description: 'Dedicated render-farm allocation for upcoming MIPIM / broker launch.',
          price: 2900,
          daysDelta: -5,
          enabled: false,
        },
      ],
      milestones: [
        { id: 'm-1', title: '3D Modeling & Clay-Render Kickoff', trigger: 'Due upon contract execution & CAD receipt', pct: 40 },
        { id: 'm-2', title: 'Lighting & Material Proof Sign-Off', trigger: 'Due upon low-res proof approval', pct: 35 },
        { id: 'm-3', title: 'Final 8K Masters & Portal Delivery', trigger: 'Due upon final high-res file & license release', pct: 25 },
      ],
      licenseTier: 'standard',
      licenseTitle: LICENSE_SCHEDULES.standard.title,
      licenseClauses: [...LICENSE_SCHEDULES.standard.clauses],
      showMoodboard: true,
      moodboard: [
        { id: 'mb-arch-1', url: '/vile/1.webp', caption: 'Coastal Villa Hero Elevation' },
        { id: 'mb-arch-2', url: '/vile/2.webp', caption: 'Cliffside Glass Architecture' },
        { id: 'mb-arch-3', url: '/vile/3.webp', caption: 'Infinity Terrace Materiality' },
        { id: 'mb-arch-4', url: '/vile/4.webp', caption: 'Sunlit Courtyard Pavilion' },
      ],
      roi: {
        monthlyVisitors: 9500,
        currentConvPct: 1.8,
        projectedLiftPct: 45,
        avgDealValue: 4800,
        traditionalCost: 42000,
        traditionalWeeks: 12,
      },
    },
  },
  {
    id: 'retainer-marketing-ads',
    shortLabel: '3. Retainer & Ad Campaign',
    name: 'Retainer Marketing & Ad Campaign',
    badge: 'Growth Retainer',
    patch: {
      clientCompany: 'Maison Valmont Horology Group',
      clientContact: 'Claire Beaumont, Chief Marketing Officer',
      clientEmail: 'c.beaumont@valmont-horology.com',
      projectTitle: 'Q4 Omnichannel Paid Acquisition, Creative Sprint & CRO Retainer',
      executiveSummary:
        'A high-velocity creative production and paid-media growth retainer combining editorial campaign art direction, 20-format omnichannel ad suites, and weekly landing-page conversion optimization.',
      selectedTierId: 'pro',
      packages: [
        {
          id: 'essential',
          name: 'Essential',
          badge: 'Growth Core',
          subtitle: 'Monthly creative sprint across Meta, Instagram & LinkedIn',
          basePrice: 4800,
          timelineDays: 7,
          timelineLabel: '7 Business Days / Sprint',
          recommended: false,
          deliverables: [
            '12 fresh high-converting static & carousel ad creatives per month',
            'Meta & LinkedIn campaign architecture + audience segmentation',
            'Bi-weekly executive ROAS & CPA performance reporting',
            'Ad pre-flight eye-tracking saliency check on every hero creative',
          ],
        },
        {
          id: 'pro',
          name: 'Pro',
          badge: 'Recommended',
          subtitle: 'Full omnichannel creative engine, 4K motion ads & CRO testing',
          basePrice: 8900,
          timelineDays: 10,
          timelineLabel: '10 Business Days / Launch',
          recommended: true,
          deliverables: [
            '24 omnichannel campaign assets across Meta, Google, LinkedIn & CTV 4K',
            '4 short-form 4K vertical & widescreen motion video ads per month',
            'Dedicated high-converting campaign landing page + A/B CRO testing',
            'Weekly partner war-room sync & real-time attribution dashboard',
            'Full commercial paid-media usage rights across all territories',
          ],
        },
        {
          id: 'enterprise',
          name: 'Enterprise',
          badge: 'Global Scale',
          subtitle: 'Multi-market localization, DOOH billboards & dedicated growth pod',
          basePrice: 15500,
          timelineDays: 14,
          timelineLabel: '14 Business Days / Rollout',
          recommended: false,
          deliverables: [
            '48 localized campaign assets across up to 6 regional markets & languages',
            '21:9 & 16:16 DOOH billboard masters + broadcast-ready 4K commercials',
            'Full-funnel CRM email/SMS lifecycle automation & VIP lead scoring',
            'Dedicated Creative Director, Performance Strategist & Senior Designer',
          ],
        },
      ],
      addons: [
        {
          id: 'addon-ugc-motion',
          title: 'Executive 4K Motion & Reels Hook Pack (6 Variations)',
          description: 'Thumb-stopping 3-second visual hooks engineered for paid social scale.',
          price: 1850,
          daysDelta: 2,
          enabled: false,
        },
        {
          id: 'addon-localization',
          title: 'Multi-Market Localization Pack (DE / FR / ES / IT)',
          description: 'Native cultural copy adaptation and localized typography across all formats.',
          price: 2200,
          daysDelta: 3,
          enabled: false,
        },
        {
          id: 'addon-cro-audit',
          title: 'Deep Checkout & Funnel CRO Teardown',
          description: 'Heatmap audit, friction-pin diagnostics & prioritized revenue roadmap.',
          price: 1500,
          daysDelta: 0,
          enabled: false,
        },
        {
          id: 'addon-ooh-print',
          title: '300 DPI Print & Magazine Spread Adaptation',
          description: 'CMYK pre-press verified masters for luxury print & airport lounges.',
          price: 1350,
          daysDelta: 2,
          enabled: false,
        },
      ],
      milestones: [
        { id: 'm-1', title: 'Month 1 Strategy & Creative Sprint', trigger: 'Due upon kickoff to launch first creative batch', pct: 50 },
        { id: 'm-2', title: 'Campaign Live & Optimization Milestone', trigger: 'Due upon full ad-set launch & initial KPI review', pct: 50 },
      ],
      licenseTier: 'standard',
      licenseTitle: LICENSE_SCHEDULES.standard.title,
      licenseClauses: [...LICENSE_SCHEDULES.standard.clauses],
      showMoodboard: true,
      moodboard: [
        { id: 'mb-mkt-1', url: '/web/watches/gallery/1.webp', caption: 'Hero Macro Product Campaign' },
        { id: 'mb-mkt-2', url: '/6.webp', caption: 'High-Contrast Automotive Keylight' },
        { id: 'mb-mkt-3', url: '/jets/1.webp', caption: 'Private Aviation Editorial' },
        { id: 'mb-mkt-4', url: '/v8_hrana/h_1.webp', caption: 'Luxury Hospitality Storytelling' },
      ],
      roi: {
        monthlyVisitors: 45000,
        currentConvPct: 1.9,
        projectedLiftPct: 42,
        avgDealValue: 680,
        traditionalCost: 26000,
        traditionalWeeks: 10,
      },
    },
  },
  {
    id: 'custom-software-ai',
    shortLabel: '4. Software & AI Auto',
    name: 'Custom Software & AI Automation',
    badge: 'SaaS & AI',
    patch: {
      clientCompany: 'Nordic Capital Logistics GmbH',
      clientContact: 'Henrik Lindholm, Chief Technology Officer',
      clientEmail: 'h.lindholm@nordic-logistics.eu',
      projectTitle: 'Enterprise AI Workflow Platform, Client Portal & Automated Reporting Engine',
      executiveSummary:
        'Design, architecture, and production deployment of a custom web application and AI workflow automation layer that eliminates manual operations bottlenecks while delivering full IP ownership and predictable cloud economics.',
      selectedTierId: 'pro',
      packages: [
        {
          id: 'essential',
          name: 'Essential',
          badge: 'MVP Sprint',
          subtitle: 'Core AI workflow automation & executive operational dashboard',
          basePrice: 8500,
          timelineDays: 12,
          timelineLabel: '12 Business Days',
          recommended: false,
          deliverables: [
            'Technical architecture blueprint & interactive UI/UX prototype',
            'Core AI document/lead automation pipeline with CRM webhook sync',
            'Role-based executive web dashboard & exportable PDF/CSV reports',
            'Automated QA suite & clean Git repository deployment',
          ],
        },
        {
          id: 'pro',
          name: 'Pro',
          badge: 'Recommended',
          subtitle: 'Full-stack custom client portal, multi-agent AI & billing integration',
          basePrice: 16500,
          timelineDays: 20,
          timelineLabel: '20 Business Days',
          recommended: true,
          deliverables: [
            'Custom React/TypeScript web platform with SSO & RBAC permissions',
            'Multi-step AI agent orchestration with audit logs & human-in-the-loop',
            'Bi-directional ERP / HubSpot / Stripe / Slack API integrations',
            'Automated CI/CD pipeline, observability telemetry & security hardening',
            'Complete source code transfer & engineering handover documentation',
          ],
        },
        {
          id: 'enterprise',
          name: 'Enterprise',
          badge: 'Mission-Critical',
          subtitle: 'Multi-tenant SaaS architecture, SOC2-ready security & dedicated SLA',
          basePrice: 29500,
          timelineDays: 30,
          timelineLabel: '30 Business Days',
          recommended: false,
          deliverables: [
            'Multi-tenant enterprise architecture with custom white-label workspaces',
            'Private VPC / zero-data-retention AI model gateway & compliance logs',
            'Load-tested API layer, real-time WebSockets & automated failover',
            'Dedicated senior engineering pod + 6-month priority SLA warranty',
          ],
        },
      ],
      addons: [
        {
          id: 'addon-ai-eval',
          title: 'AI Guardrails, Evals & Hallucination Test Harness',
          description: 'Automated benchmark suite validating 99%+ structured extraction accuracy.',
          price: 2800,
          daysDelta: 3,
          enabled: false,
        },
        {
          id: 'addon-mobile-pwa',
          title: 'Executive Mobile PWA & Offline Field Sync',
          description: 'Installable iOS/Android web app with instant push alerts & offline cache.',
          price: 3400,
          daysDelta: 5,
          enabled: false,
        },
        {
          id: 'addon-data-migration',
          title: 'Legacy Database Migration & Cleansing Pipeline',
          description: 'Zero-downtime ETL migration from spreadsheets or legacy SQL databases.',
          price: 2200,
          daysDelta: 3,
          enabled: false,
        },
        {
          id: 'addon-sla',
          title: 'Priority DevOps & 24/7 Incident SLA (Quarter)',
          description: 'Guaranteed 2-hour response time, dependency patching & uptime monitoring.',
          price: 2500,
          daysDelta: 0,
          enabled: false,
        },
      ],
      milestones: [
        { id: 'm-1', title: 'Architecture & Sprint Kickoff', trigger: 'Due upon contract execution & spec sign-off', pct: 30 },
        { id: 'm-2', title: 'Staging Release & UAT Verification', trigger: 'Due upon staging deployment & integration tests', pct: 40 },
        { id: 'm-3', title: 'Production Launch & Source Handover', trigger: 'Due upon production go-live & Git IP transfer', pct: 30 },
      ],
      licenseTier: 'exclusive',
      licenseTitle: LICENSE_SCHEDULES.exclusive.title,
      licenseClauses: [...LICENSE_SCHEDULES.exclusive.clauses],
      showMoodboard: true,
      moodboard: [
        { id: 'mb-sw-1', url: '/vile/2.webp', caption: 'Minimalist Spatial Interface Tone' },
        { id: 'mb-sw-2', url: '/7.webp', caption: 'Precision Engineering Optics' },
        { id: 'mb-sw-3', url: '/jets/2.webp', caption: 'Executive Mobility Environment' },
        { id: 'mb-sw-4', url: '/web/watches/gallery/13.webp', caption: 'Swiss Precision Craftsmanship' },
      ],
      roi: {
        monthlyVisitors: 12000,
        currentConvPct: 2.2,
        projectedLiftPct: 35,
        avgDealValue: 2200,
        traditionalCost: 58000,
        traditionalWeeks: 18,
      },
    },
  },
];

export function createCustomBlankProposal(currentBrief = {}) {
  return normalizePitchBrief({
    agencyName: currentBrief.agencyName ?? '',
    agencyTagline: currentBrief.agencyTagline ?? '',
    agencyEmail: currentBrief.agencyEmail ?? '',
    agencyWebsite: currentBrief.agencyWebsite ?? '',
    agencyLogo: currentBrief.agencyLogo ?? '',
    accentColor: currentBrief.accentColor || '#d9a441',
    currency: normalizeCurrencyCode(currentBrief.currency || 'USD'),
    clientCompany: 'Client Company Name',
    clientContact: 'Executive Contact, Title',
    clientEmail: 'client@company.com',
    projectTitle: 'Custom B2B Project Proposal & Commercial Scope',
    proposalRef: `V10-PROP-${new Date().getFullYear()}`,
    validUntil: currentBrief.validUntil || '2026-12-31',
    pricingMode: 'tiers',
    selectedTierId: 'pro',
    executiveSummary:
      'Summarize the client objective, strategic approach, measurable business outcomes, and delivery schedule for this custom engagement.',
    packages: [
      {
        id: 'essential',
        name: 'Essential',
        badge: 'Starter',
        subtitle: 'Core scope & essential project deliverables',
        basePrice: 3500,
        timelineDays: 7,
        timelineLabel: '7 Business Days',
        recommended: false,
        deliverables: [
          'Core deliverable item #1',
          'Core deliverable item #2',
          '2 structured revision rounds & final handoff',
        ],
      },
      {
        id: 'pro',
        name: 'Pro',
        badge: 'Recommended',
        subtitle: 'Complete turnkey execution & priority deliverables',
        basePrice: 7500,
        timelineDays: 14,
        timelineLabel: '14 Business Days',
        recommended: true,
        deliverables: [
          'Everything in Essential plus extended production scope',
          'Primary flagship deliverable & strategy workshop',
          'Commercial license & full master file transfer',
        ],
      },
      {
        id: 'enterprise',
        name: 'Enterprise',
        badge: 'Full Scale',
        subtitle: 'Multi-phase rollout, dedicated team & ongoing SLA',
        basePrice: 14500,
        timelineDays: 21,
        timelineLabel: '21 Business Days',
        recommended: false,
        deliverables: [
          'Everything in Pro plus multi-market / multi-team rollout',
          'Dedicated senior advisor & priority support channel',
          'Exclusive commercial IP buyout & source archive',
        ],
      },
    ],
    addons: [
      {
        id: 'addon-custom-1',
        title: 'Priority Rush Delivery Sprint',
        description: 'Accelerated production timeline with dedicated senior capacity.',
        price: 1500,
        daysDelta: -4,
        enabled: false,
      },
      {
        id: 'addon-custom-2',
        title: 'Additional Deliverable Pack',
        description: 'Extended campaign assets, variants, or technical modules.',
        price: 1200,
        daysDelta: 2,
        enabled: false,
      },
      {
        id: 'addon-custom-3',
        title: 'Source Files & Internal Team Handover',
        description: 'Complete editable source repository and 60-minute onboarding call.',
        price: 1400,
        daysDelta: 0,
        enabled: false,
      },
      {
        id: 'addon-custom-4',
        title: '90-Day Ongoing Advisory & Support',
        description: 'Quarterly updates, optimization reviews & priority email/Slack SLA.',
        price: 1800,
        daysDelta: 0,
        enabled: false,
      },
    ],
    milestones: [
      { id: 'm-1', title: 'Kickoff Deposit', trigger: 'Due upon contract signing', pct: 50 },
      { id: 'm-2', title: 'Final Delivery & Sign-Off', trigger: 'Due upon completion & master handoff', pct: 50 },
    ],
    discountPct: 0,
    taxPct: 0,
    licenseTier: 'standard',
    licenseTitle: LICENSE_SCHEDULES.standard.title,
    licenseClauses: [...LICENSE_SCHEDULES.standard.clauses],
    showMoodboard: true,
    moodboard: [],
    roi: {
      monthlyVisitors: 10000,
      currentConvPct: 1.5,
      projectedLiftPct: 30,
      avgDealValue: 1000,
      traditionalCost: 22000,
      traditionalWeeks: 10,
    },
  });
}

/**
 * Hydrates any saved legacy or v2 proposal brief cleanly with 100% backwards compatibility.
 */
export function normalizePitchBrief(raw = {}) {
  const base = structuredClone(DEFAULT_PITCH_BRIEF);
  const tierKey = raw?.licenseTier && LICENSE_SCHEDULES[raw.licenseTier] ? raw.licenseTier : base.licenseTier;
  const fallbackLicense = LICENSE_SCHEDULES[tierKey] || LICENSE_SCHEDULES.whitelabel;

  const merged = {
    ...base,
    ...(raw || {}),
    currency: normalizeCurrencyCode(raw?.currency || base.currency),
    pricingMode: raw?.pricingMode === 'itemized' ? 'itemized' : 'tiers',
    selectedTierId: raw?.selectedTierId || 'pro',
    licenseTier: tierKey,
    licenseTitle:
      typeof raw?.licenseTitle === 'string' && raw.licenseTitle.trim().length > 0
        ? raw.licenseTitle
        : fallbackLicense.title,
    licenseClauses:
      Array.isArray(raw?.licenseClauses) && raw.licenseClauses.length > 0
        ? raw.licenseClauses.map((c) => String(c))
        : [...fallbackLicense.clauses],
    showMoodboard: raw?.showMoodboard !== false,
    attachedPdf: raw?.attachedPdf && raw.attachedPdf.name ? raw.attachedPdf : null,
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
