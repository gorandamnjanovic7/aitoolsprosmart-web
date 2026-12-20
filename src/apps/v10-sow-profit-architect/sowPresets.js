import { DEFAULT_AGENCY_BRAND } from '../shared/WhiteLabelAgencyBar';

export const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', shortLabel: 'USD $', label: 'USD ($)' },
  EUR: { code: 'EUR', symbol: '€', shortLabel: 'EUR €', label: 'EUR (€)' },
  CHF: { code: 'CHF', symbol: 'CHF ', shortLabel: 'CHF', label: 'CHF (Fr.)' },
  GBP: { code: 'GBP', symbol: '£', shortLabel: 'GBP £', label: 'GBP (£)' },
};

export const CURRENCY_LIST = Object.values(CURRENCIES);

export const COMMERCIAL_MULTIPLIERS = [
  {
    id: 'rush',
    label: 'Rush Delivery Acceleration',
    pct: 35,
    detail: 'Priority 10-day sprint allocation & weekend coverage',
  },
  {
    id: 'ipBuyout',
    label: 'Full Worldwide IP Buyout',
    pct: 40,
    detail: 'Perpetual exclusive assignment of all final master works',
  },
  {
    id: 'sourceFiles',
    label: 'Editable Native Source Files',
    pct: 25,
    detail: 'Layered Figma, PSD, 3D GLB, and React/Vite source delivery',
  },
  {
    id: 'exclusivity',
    label: '12-Month Category Exclusivity',
    pct: 30,
    detail: 'Agency non-compete within client luxury vertical for 12 months',
  },
];

export const LEGAL_CLAUSES = [
  {
    id: 'killFee',
    title: 'Kill-Fee Cancellation Protection',
    body: 'If Client terminates this Statement of Work for convenience prior to completion, Client shall pay all accrued hours plus a 35% Kill-Fee calculated on the remaining unbilled contract value to compensate Agency for reserved team capacity.',
  },
  {
    id: 'revisionCap',
    title: 'Strict Revision Cap Clause (2 Rounds)',
    body: 'Contracted fees strictly include up to two (2) consolidated rounds of client revisions per milestone. Any additional rounds, creative direction pivots, or unscheduled deliverables require a formally countersigned Change Order Addendum before execution.',
  },
  {
    id: 'ipUponPayment',
    title: 'IP Transfer Strictly Upon 100% Final Payment',
    body: 'All intellectual property rights, master files, and commercial usage licenses remain the sole and exclusive property of Agency until 100% of contracted fees and approved change orders have cleared in full.',
  },
  {
    id: 'latePause',
    title: 'Late-Payment Work Pause & Finance Charge',
    body: 'Invoices are payable Net-15 upon milestone issuance. Accounts overdue by more than seven (7) calendar days trigger an automatic production & asset-delivery pause plus a 1.5% monthly finance charge without penalizing Agency delivery SLAs.',
  },
  {
    id: 'cleanWarranty',
    title: 'Third-Party & Clean Asset Metadata Warranty',
    body: 'Agency warrants that all final commercial deliverables are produced with cleared commercial rights, verified sRGB IEC61966-2.1 color geometry, and zero residual EXIF or generative AI workflow metadata.',
  },
];

export const DEFAULT_CLAUSES = {
  killFee: true,
  revisionCap: true,
  ipUponPayment: true,
  latePause: true,
  cleanWarranty: true,
};

export const SOW_B2B_PRESETS = [
  {
    id: 'webgl-flagship',
    shortLabel: '1. Luxury 60FPS WebGL Flagship Portal',
    badge: 'USD · 8 Wks',
    state: {
      brand: { ...DEFAULT_AGENCY_BRAND },
      contract: {
        sowNumber: 'SOW-2026-Q4-019',
        projectTitle: 'Global Flagship Rebrand, 60FPS Web Portal & 20-Format Launch System',
        clientCompany: 'Helvetia Sovereign Yachts AG',
        clientSignatory: 'Marcus Lindholm, Chief Executive Officer',
        clientAddress: 'Bahnhofstrasse 42, 8001 Zürich, Switzerland',
        agencySignatory: 'Elena Vance, Managing Partner',
        jurisdiction: 'Canton of Zürich, Switzerland',
        currency: 'USD',
        startDate: '2026-10-20',
        deliveryWeeks: 8,
        overheadPct: 22,
        targetMarginPct: 58,
        customQuoteOverride: 0,
        deliverablesSummary:
          '1) Executive Brand Identity Book & WCAG 2.1 System; 2) Interactive 60FPS Scroll Flagship Web Portal + 3D Product Configurator; 3) 20-Format Global Paid Media Launch Pack localized across 16 markets; 4) Cryptographically cleared IP Dossier & Clean sRGB Masters.',
      },
      roles: [
        { id: 'r-1', role: 'Executive Creative Director', hours: 22, internalCost: 115 },
        { id: 'r-2', role: 'Principal Brand & UI/UX Architect', hours: 48, internalCost: 92 },
        { id: 'r-3', role: 'Senior 3D WebGL & Motion Engineer', hours: 44, internalCost: 98 },
        { id: 'r-4', role: 'Paid Media & Conversion Strategist', hours: 20, internalCost: 85 },
        { id: 'r-5', role: 'Executive Account Producer & QA', hours: 18, internalCost: 70 },
      ],
      multipliers: {
        rush: false,
        ipBuyout: true,
        sourceFiles: true,
        exclusivity: false,
      },
      milestones: [
        { id: 'm-1', label: 'Milestone 1 — Mobilization & Discovery Deposit', pct: 50, trigger: 'Upon SOW countersignature (prior to kickoff)' },
        { id: 'm-2', label: 'Milestone 2 — Creative & Interactive Architecture Sign-Off', pct: 30, trigger: 'Upon Week 4 staging & prototype approval' },
        { id: 'm-3', label: 'Milestone 3 — Final Master Production & IP Transfer', pct: 20, trigger: 'Prior to final unwatermarked master & IP release' },
      ],
      clauses: { ...DEFAULT_CLAUSES },
    },
  },
  {
    id: 'cgi-horology',
    shortLabel: '2. 3D Product CGI & Horology Launch',
    badge: 'CHF · 6 Wks',
    state: {
      brand: { ...DEFAULT_AGENCY_BRAND },
      contract: {
        sowNumber: 'SOW-2026-GVA-042',
        projectTitle: 'Tourbillon Calibre 09 — 3D PBR Product CGI, 360° Turntables & Boutique OOH Pack',
        clientCompany: 'Maison Valmont Horlogerie Genève SA',
        clientSignatory: 'Claire de Montfort, VP Global Brand & Digital',
        clientAddress: 'Rue du Rhône 65, 1204 Genève, Switzerland',
        agencySignatory: 'Elena Vance, Managing Partner',
        jurisdiction: 'Canton of Geneva, Switzerland',
        currency: 'CHF',
        startDate: '2026-11-02',
        deliveryWeeks: 6,
        overheadPct: 24,
        targetMarginPct: 62,
        customQuoteOverride: 0,
        deliverablesSummary:
          '1) Photorealistic PBR 3D Tourbillon Master Models (.GLB + 4K Transparent Cutouts); 2) Four 60FPS 360° Horology Turntable Films for Geneva & Dubai Boutiques; 3) 300 DPI CMYK Print & Highway OOH Billboard Pack; 4) SHA-256 Cleared Provenance & Zero-EXIF Delivery Vault.',
      },
      roles: [
        { id: 'rh-1', role: 'Luxury Creative & Art Director', hours: 18, internalCost: 130 },
        { id: 'rh-2', role: 'Lead 3D CGI & Lighting Look-Dev Artist', hours: 56, internalCost: 105 },
        { id: 'rh-3', role: 'Print Pre-Press & Color Retoucher', hours: 24, internalCost: 88 },
        { id: 'rh-4', role: 'Boutique Launch Producer & QA', hours: 14, internalCost: 78 },
      ],
      multipliers: {
        rush: true,
        ipBuyout: true,
        sourceFiles: false,
        exclusivity: false,
      },
      milestones: [
        { id: 'mh-1', label: 'Milestone 1 — CAD Intake & Look-Dev Deposit', pct: 40, trigger: 'Upon SOW execution and CAD/reference handover' },
        { id: 'mh-2', label: 'Milestone 2 — 4K Lighting & Turntable Master Approval', pct: 40, trigger: 'Upon Week 4 client proofing sign-off' },
        { id: 'mh-3', label: 'Milestone 3 — Final Press, Digital & IP Release', pct: 20, trigger: 'Prior to unwatermarked master vault & IP transfer' },
      ],
      clauses: { ...DEFAULT_CLAUSES },
    },
  },
  {
    id: 'enterprise-ai-saas',
    shortLabel: '3. Enterprise AI & SaaS Sprint',
    badge: 'EUR · 10 Wks',
    state: {
      brand: { ...DEFAULT_AGENCY_BRAND },
      contract: {
        sowNumber: 'SOW-2026-EU-108',
        projectTitle: 'Enterprise AI Copilot UX Architecture, Design System & Investor Launch Suite',
        clientCompany: 'Nordic FinTech Cloud GmbH',
        clientSignatory: 'Henrik Lindqvist, Chief Product Officer',
        clientAddress: 'Maximilianstraße 35, 80539 Munich, Germany',
        agencySignatory: 'Elena Vance, Managing Partner',
        jurisdiction: 'Munich, Federal Republic of Germany',
        currency: 'EUR',
        startDate: '2026-11-10',
        deliveryWeeks: 10,
        overheadPct: 20,
        targetMarginPct: 55,
        customQuoteOverride: 0,
        deliverablesSummary:
          '1) Full SaaS UX Teardown & Conversion Architecture; 2) Tokenized Figma + React Component Design System (WCAG 2.1 AA/AAA); 3) Interactive Product Launch Portal & LinkedIn ABM Ad System; 4) Editable Native Source Repository & Team Handoff.',
      },
      roles: [
        { id: 'rs-1', role: 'Principal Product & UX Strategist', hours: 36, internalCost: 110 },
        { id: 'rs-2', role: 'Senior Design Systems Architect', hours: 52, internalCost: 96 },
        { id: 'rs-3', role: 'Staff Frontend React / UI Engineer', hours: 60, internalCost: 104 },
        { id: 'rs-4', role: 'Technical Delivery Manager', hours: 20, internalCost: 76 },
      ],
      multipliers: {
        rush: false,
        ipBuyout: false,
        sourceFiles: true,
        exclusivity: false,
      },
      milestones: [
        { id: 'ms-1', label: 'Milestone 1 — Architecture & Sprint Kickoff', pct: 50, trigger: 'Upon SOW signature (prior to sprint allocation)' },
        { id: 'ms-2', label: 'Milestone 2 — Design System & Staging Delivery', pct: 25, trigger: 'Upon Week 5 design system & staging review' },
        { id: 'ms-3', label: 'Milestone 3 — Production Source & Documentation Handoff', pct: 25, trigger: 'Upon Week 10 final QA acceptance & repository transfer' },
      ],
      clauses: { ...DEFAULT_CLAUSES },
    },
  },
];

export const DEFAULT_PRESET = SOW_B2B_PRESETS[0];

export function createBlankSowState(existingBrand = DEFAULT_AGENCY_BRAND) {
  const today = new Date().toISOString().slice(0, 10);
  return {
    brand: { ...DEFAULT_AGENCY_BRAND, ...existingBrand },
    contract: {
      sowNumber: `SOW-${today.slice(0, 4)}-001`,
      projectTitle: '',
      clientCompany: '',
      clientSignatory: '',
      clientAddress: '',
      agencySignatory: '',
      jurisdiction: '',
      currency: 'USD',
      startDate: today,
      deliveryWeeks: 4,
      overheadPct: 20,
      targetMarginPct: 55,
      customQuoteOverride: 0,
      deliverablesSummary: '',
    },
    roles: [],
    multipliers: {
      rush: false,
      ipBuyout: false,
      sourceFiles: false,
      exclusivity: false,
    },
    milestones: [
      { id: 'm-blank-1', label: 'Milestone 1 — Project Kickoff Deposit', pct: 50, trigger: 'Upon SOW countersignature' },
      { id: 'm-blank-2', label: 'Milestone 2 — Staging & Review Sign-Off', pct: 30, trigger: 'Upon client review approval' },
      { id: 'm-blank-3', label: 'Milestone 3 — Final Delivery & IP Release', pct: 20, trigger: 'Prior to final master delivery' },
    ],
    clauses: { ...DEFAULT_CLAUSES },
  };
}
