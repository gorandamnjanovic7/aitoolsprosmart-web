// ============================================================================
// FILE: src/data/v10AgencyCloud5in1Catalog.js
// PURPOSE: Production storefront catalog for the V10 5-in-1 Agency Cloud OS Suite
//          Imported from MASTER_STOREFRONT_CATALOG_5IN1.json (v1.1.0)
//          STRICT ZERO LOCAL OS PATHS — 100% Web-Ready B2B Commercial Data
// ============================================================================

export const V10_AGENCY_CLOUD_5IN1_CATALOG = {
  catalog_version: '1.1.0',
  generated_at: '2027-01-01T21:45:00Z',
  storefront: {
    brand_name: 'AI Tools Pro Smart',
    url: 'https://aitoolsprosmart.com',
    support_email: 'info@aitoolsprosmart.com',
    currency: 'USD',
    supported_app_currencies: ['USD', 'EUR', 'GBP', 'CHF', 'CAD', 'AUD'],
    billing_model: 'one_time_perpetual_self_hosted',
    zero_recurring_vendor_fees: true,
  },
  master_bundle: {
    id: 'v10-agency-cloud-5in1-bundle',
    sku: 'V10-CLOUD-OS-5IN1-MASTER',
    slug: 'v10-agency-cloud-5in1-bundle',
    title: 'V10 Agency Cloud OS — 5-in-1 White-Label & Enterprise Reseller Master Suite',
    short_description:
      'All 5 production-hardened, white-label Agency Cloud OS platforms in one perpetual commercial suite — Client Portal, DealDesk CPQ & e-Sign, ConciergeBot AI RAG & Booking, AuditMagnet SEO/AI Scanner, and ScopeGuard Helpdesk & Change-Order Billing.',
    long_description:
      'Own your entire agency software stack with zero monthly SaaS subscriptions. The V10 Agency Cloud OS 5-in-1 Master Suite delivers complete React 19 + Vite + Supabase source code, a unified collision-free Supabase SQL schema (deployable on a single shared Supabase project or 5 isolated projects), 100% white-label branding strip via Enterprise Master Key, custom domain support, BYOK AI connectors, self-hosted n8n webhook automation, offline-first IndexedDB storage, Web Crypto SHA-256 sign-off seals, pure-JS ISO/IEC 18004 vector QR badges, A4 Print-to-PDF studios, and standalone offline HTML client exports — plus full agency reseller rights.',
    pricing: {
      price_usd: 549,
      billing: 'one_time',
      individual_enterprise_total_usd: 1245,
      individual_enterprise_breakdown: '5 x $249',
      savings_usd: 696,
      savings_percent: 56,
    },
    license: {
      type: 'Commercial B2B White-Label & Agency Reseller License',
      file: 'LICENSE_COMMERCIAL_WHITELABEL_5IN1.txt',
      unlimited_client_usage: true,
      client_white_label_resale_allowed: true,
      raw_source_marketplace_resale_prohibited: true,
      master_whitelabel_keys: {
        universal_suite_key_all_5_apps: 'V10-MASTER-WHITELABEL',
        dealdesk_legacy_key: 'DD10-ENT-MASTER-2027',
        client_portal_legacy_codes: ['V10-SUMO-T2', 'V10-SUMO-T3'],
      },
    },
    included_product_ids: [
      'v10-client-portal-cloud',
      'v10-dealdesk-cloud',
      'v10-conciergebot-cloud',
      'v10-auditmagnet-cloud',
      'v10-scopeguard-cloud',
    ],
    included_root_documents: [
      '00_UNIFIED_5IN1_SUPABASE_SCHEMA.sql',
      'MASTER_BUYER_DEPLOYMENT_GUIDE.md',
      'LICENSE_COMMERCIAL_WHITELABEL_5IN1.txt',
    ],
    archive: {
      code: '00',
      filename: '00_MASTER_BUNDLE_5in1_Agency_Cloud_OS_WhiteLabel.zip',
      size_bytes: 487926,
      file_count: 163,
      sha256: '1316546fd2bb1d4c1049f690004387df78255fb1d6bbd1df0de33a851d83309d',
      posix_paths_verified: true,
      nested_archives_count: 0,
      secret_leak_count: 0,
    },
    highlights: [
      'Complete React 19 + Vite + Supabase source code for all 5 SaaS platforms',
      'Unified 00_UNIFIED_5IN1_SUPABASE_SCHEMA.sql with zero naming collisions across v10_*, dd_*, cb_*, am_*, sg_*',
      '100% White-Label branding strip + Reseller Sub-License Key Generator & Verifier',
      'Hardened Supabase RLS, column-level secret revokes, rate-limited SECURITY DEFINER RPCs, and CSP/HSTS headers',
      'Offline-first IndexedDB vault, RFC-4180 CSV/JSON round-trip portability, 6-currency engine, and Dark/Light themes',
      'Web Crypto SHA-256 Sign-Off Seals, pure-JS ISO/IEC 18004 Vector QR SVGs, A4 PDF Print Studio, and Standalone Offline HTML exports',
      'BYOK AI provider support (OpenAI, Anthropic, Gemini, OpenRouter) + self-hosted n8n webhook automation',
    ],
  },
  products: [
    {
      position: 1,
      code: '01',
      id: 'v10-client-portal-cloud',
      sku: 'V10-CLOUD-OS-01-CLIENTPORTAL',
      slug: 'v10-client-portal-cloud',
      shortName: 'Client Portal',
      accent: 'emerald',
      consoleLabel: 'Agency Dashboard (/dashboard)',
      clientDemoLabel: 'Client Magic-Link Portal',
      title: 'V10 Client Portal Cloud OS',
      subtitle:
        'White-Label Agency Client Portal, X/Y Spatial Pin Approvals, Guided Onboarding & Executive ROI Proof',
      vertical: 'Agency Client Portals, Retainer Delivery & Creative Proofing',
      replaces: ['SPP.co', 'Copilot.com', 'Bonsai Client Portal', 'Frame.io Review'],
      short_description:
        'Zero-password magic-link client portals with X/Y spatial pin approvals, guided onboarding checklists, executive ROI proof, SHA-256 sign-off seals, and 100% white-label branding.',
      long_description:
        'Replace fragmented Google Drive folders and recurring portal subscriptions with a self-hosted, agency-branded Client Portal Cloud OS. Deliver creative assets with interactive X/Y spatial pin approvals and video timestamp comments, track client onboarding progress, present live executive ROI snapshots with Web Crypto SHA-256 tamper-evident seals and vector QR verification, and automate approvals through BYOK AI and self-hosted n8n webhooks.',
      capability_pills: [
        'Own-Document Importer',
        'Supabase RLS + RPC Hardened',
        'SHA-256 Seal',
        '100% White-Label Source Code ZIP',
      ],
      features: [
        'Own-Document Client Brief, Asset Checklist & Visual Proof Importer (.PDF, .DOCX/.TXT, .MD, .CSV, .JSON, .PNG/.JPG) with 2 Free Live Trials and IndexedDB persistence',
        'Zero-password Client Magic-Link Portals (/portal/:token) backed by SECURITY DEFINER Postgres RPCs',
        'Interactive X/Y Spatial Pin Review Canvas for visual deliverable feedback and timestamped approvals',
        'Guided Client Onboarding Checklists with real-time completion tracking',
        'Executive ROI Analytics Panel with Web Crypto SHA-256 Sign-Off Seal & Tamper Check',
        'Pure-JS ISO/IEC 18004 Vector QR SVG, A4 Print-to-PDF Studio, and Standalone Offline .HTML Export',
        'Agency Dashboard with Full Workspace CRUD, IndexedDB deliverable storage, and RFC-4180 CSV/JSON import/export',
        '100% White-Label branding strip via Universal Master Key (V10-MASTER-WHITELABEL), custom logo, accent palette, custom domain, and 6-currency engine',
        'Atomic license redemption RPC + offline Reseller Sub-License Generator & Verifier',
        'Hardened CSP/HSTS/no-referrer/X-Robots-Tag security headers, robots.txt, DemoProtectionShield, BYOK AI settings, and self-hosted n8n webhooks',
      ],
      demo_urls: {
        landing: 'https://v10-client-portal-cloud.vercel.app',
        operator_console: 'https://v10-client-portal-cloud.vercel.app/dashboard',
        client_demo: 'https://v10-client-portal-cloud.vercel.app/portal/demo-lumina-skincare-2027',
      },
      pricing_usd: {
        free_trial: 0,
        pro_whitelabel: 149,
        enterprise_reseller: 249,
      },
      supabase: {
        prefix: 'v10_',
        tables: [
          'agencies',
          'license_keys',
          'client_workspaces',
          'assets',
          'pin_comments',
          'onboarding_items',
          'roi_snapshots',
        ],
        migrations: [
          'supabase/migrations/20270101_init_v10_client_portal.sql',
          'supabase/migrations/20270102_harden_v10_security_and_demo_sandbox.sql',
        ],
      },
      bundle_folder: '01_V10_Client_Portal_Cloud_OS',
      archive: {
        code: '01',
        filename: '01_V10_Client_Portal_Cloud_OS_WhiteLabel.zip',
        size_bytes: 124463,
        file_count: 48,
        sha256: 'a5cc55c54df515b80445aa08074493bd2aab1aadea8e81b60c2f0514eee590e0',
      },
    },
    {
      position: 2,
      code: '02',
      id: 'v10-dealdesk-cloud',
      sku: 'V10-CLOUD-OS-02-DEALDESK',
      slug: 'v10-dealdesk-cloud',
      shortName: 'DealDesk',
      accent: 'amber',
      consoleLabel: 'Command Center (/dashboard)',
      clientDemoLabel: 'PIN-Locked Client Deal Room',
      title: 'V10 DealDesk CPQ & e-Sign Cloud OS',
      subtitle:
        'Interactive CPQ Proposals, PIN-Locked Magic-Link Deal Rooms & Immutable SHA-256 e-Signatures',
      vertical: 'B2B Revenue Operations, Agency Sales & Enterprise CPQ',
      replaces: ['PandaDoc', 'Proposify', 'Qwilr', 'DocuSign'],
      short_description:
        'Interactive CPQ proposals and PIN-protected client Deal Rooms with live tier/add-on pricing, 12-month ROI projections, immutable Postgres contract locks, and SHA-256 e-Signatures.',
      long_description:
        'Close high-ticket retainers faster with interactive, self-hosted CPQ proposals that let buyers compare pricing tiers, toggle optional add-ons, review legal clauses, and sign directly inside a branded Deal Room. Protected by bcrypt 4-6 digit Access PIN locks with 8-attempt Postgres rate limiting, database-level immutability triggers once signed, Web Crypto SHA-256 Sign-Off Seals, inline ISO/IEC 18004 Vector QR badges, and single-file offline HTML contract archives.',
      capability_pills: [
        'Own-Document Importer',
        'Supabase RLS + RPC Hardened',
        'SHA-256 Seal',
        '100% White-Label Source Code ZIP',
      ],
      features: [
        'Own-Document Pricing / Proposal / SOW Importer (.PDF, .DOCX/.TXT, .MD, .CSV, .JSON) generating live CPQ line items, discount/tax calculation & A4 legal clauses with 2 Free Live Trials',
        'Interactive Client Deal Rooms (/deal/:proposalToken) with live Tier switching and Add-on toggles',
        'Optional Bcrypt 4-6 Digit Access PIN Lock with Postgres brute-force rate limiting (8-attempt lockout)',
        'Draw (mouse/touch vector SVG) or Type cryptographic e-Signature with Web Crypto SHA-256 Sign-Off Seal',
        'Postgres Immutability Triggers preventing any modification to signed proposals, items, clauses, or signatures',
        'Live 12-month ROI & Payback Calculator plus reusable Legal Clause Library',
        'Agency Command Center (/dashboard) with Full CRUD, Ctrl+K Command Palette, and IndexedDB logo/attachment vault',
        '100% White-Label Universal Master Key (V10-MASTER-WHITELABEL & DD10-ENT-MASTER-2027) branding strip, 6-currency FX engine, and Reseller Sub-Key Generator/Verifier',
        'Standalone Offline .HTML signed contract exporter, A4 Print-to-PDF studio, and RFC-4180 CSV/JSON portability',
        'Hardened CSP, HSTS, no-referrer, robots.txt, DemoProtectionShield, and X-Robots-Tag noindex headers on /deal/* routes',
      ],
      demo_urls: {
        landing: 'https://v10-dealdesk-cloud.vercel.app',
        operator_console: 'https://v10-dealdesk-cloud.vercel.app/dashboard',
        client_demo: 'https://v10-dealdesk-cloud.vercel.app/deal/demo-meridian-enterprise-2027',
      },
      pricing_usd: {
        free_trial: 0,
        pro_whitelabel: 149,
        enterprise_reseller: 249,
      },
      supabase: {
        prefix: 'dd_',
        tables: [
          'dd_agencies',
          'dd_license_keys',
          'dd_rate_limits',
          'dd_proposals',
          'dd_proposal_items',
          'dd_legal_clauses',
          'dd_signatures',
        ],
        migrations: [
          'supabase/migrations/01_dd_schema_rls_indexes.sql',
          'supabase/migrations/02_dd_rpcs_and_triggers.sql',
          'supabase/migrations/03_dd_demo_sandbox_seed.sql',
        ],
      },
      bundle_folder: '02_V10_DealDesk_CPQ_eSign_Cloud_OS',
      archive: {
        code: '02',
        filename: '02_V10_DealDesk_Cloud_OS_WhiteLabel.zip',
        size_bytes: 92015,
        file_count: 32,
        sha256: '6697ac27a6f17e7652ff9bbd038a406272c87f12d0c382964c1ab314548b41a0',
      },
    },
    {
      position: 3,
      code: '03',
      id: 'v10-conciergebot-cloud',
      sku: 'V10-CLOUD-OS-03-CONCIERGEBOT',
      slug: 'v10-conciergebot-cloud',
      shortName: 'ConciergeBot',
      accent: 'cyan',
      consoleLabel: 'Bot Studio (/studio)',
      clientDemoLabel: 'Live Embeddable Widget',
      title: 'V10 ConciergeBot AI Sales Chat, RAG & Booking Cloud OS',
      subtitle:
        'White-Label Document-Trained AI Sales Concierge, Live Lead Scoring, Human Takeover & Call Booking Widget',
      vertical: 'Conversational AI Sales, Document RAG & Appointment Booking',
      replaces: ['Intercom Fin', 'Voiceflow', 'Chatbase', 'Drift'],
      short_description:
        'White-label AI sales chat and booking widgets trained directly on client documents (.PDF, .TXT, .MD, .CSV, .JSON) with live lead scoring, 1-click Human Takeover, and self-hosted n8n routing.',
      long_description:
        'Launch branded AI sales concierges for your agency and every client website without per-seat or per-resolution SaaS markups. Upload pricing sheets, service playbooks, or FAQs for instant browser and Supabase RAG grounding, qualify visitors with real-time intent scoring, take over hot conversations in 1 click, book SHA-256 verified strategy calls directly in chat, and route leads to Slack or your CRM via the included self-hosted n8n workflow blueprint.',
      capability_pills: [
        'Own-Document Importer',
        'Supabase RLS + RPC Hardened',
        'SHA-256 Seal',
        '100% White-Label Source Code ZIP',
      ],
      features: [
        'Own-Document Drag-and-Drop RAG Trainer supporting .PDF, .TXT, .MD, .CSV, and .JSON knowledge files',
        'Embeddable White-Label Client Widget (/widget/:botToken) deployable via single <script> or <iframe> snippet',
        'Real-Time Lead Intent Scoring, Live Inbox, and 1-Click Human Takeover in Bot Studio (/studio)',
        'Built-in Appointment & Strategy Call Scheduler with SHA-256 verified booking confirmation seals',
        'Included Self-Hosted n8n Lead & Booking Router JSON blueprint (zero hardcoded keys)',
        'Rate-limited SECURITY DEFINER Supabase RPCs (cb_*) with column-level secret revocation',
        '100% White-Label Master Key (V10-MASTER-WHITELABEL) branding strip + Reseller Sub-License Console',
        'IndexedDB offline persistence, RFC-4180 CSV/JSON export, 6-currency engine, ISO/IEC 18004 QR SVG, A4 PDF, and Standalone HTML export',
      ],
      demo_urls: {
        landing: 'https://v10-conciergebot-cloud.vercel.app',
        operator_console: 'https://v10-conciergebot-cloud.vercel.app/studio',
        client_demo: 'https://v10-conciergebot-cloud.vercel.app/widget/demo-concierge-widget-2027',
      },
      pricing_usd: {
        free_trial: 0,
        pro_whitelabel: 149,
        enterprise_reseller: 249,
      },
      supabase: {
        prefix: 'cb_',
        tables: [
          'cb_agencies',
          'cb_license_keys',
          'cb_rate_limits',
          'cb_bots',
          'cb_knowledge_docs',
          'cb_conversations',
          'cb_messages',
          'cb_bookings',
        ],
        migrations: ['supabase/schema_conciergebot_v10.sql'],
      },
      bundle_folder: '03_V10_ConciergeBot_AI_RAG_Cloud_OS',
      archive: {
        code: '03',
        filename: '03_V10_ConciergeBot_Cloud_OS_WhiteLabel.zip',
        size_bytes: 71658,
        file_count: 26,
        sha256: '3ed282da19c587f3b5e173f97bef7fc958f706a8534e6cc0e66326c9fc60e1dd',
      },
    },
    {
      position: 4,
      code: '04',
      id: 'v10-auditmagnet-cloud',
      sku: 'V10-CLOUD-OS-04-AUDITMAGNET',
      slug: 'v10-auditmagnet-cloud',
      shortName: 'AuditMagnet',
      accent: 'violet',
      consoleLabel: 'Command Cockpit (/command)',
      clientDemoLabel: 'Gated Executive Scorecard',
      title: 'V10 AuditMagnet SEO, Speed, Security & AI Scanner Cloud OS',
      subtitle:
        'White-Label SEO, Core Web Vitals, Security Headers & AI-Search GEO Lead-Gen Audit Scanner',
      vertical: 'SEO, Core Web Vitals, Web Security & AI-Search GEO Agency Lead Generation',
      replaces: ['SEOptimer', 'My Web Audit', 'AgencyAnalytics Audits', 'Semrush Site Audit Lead Gen'],
      short_description:
        'Lead-generating white-label website diagnostic scanner scoring Technical SEO, Core Web Vitals, Security Headers, and AI-Search GEO readiness with revenue-leak waterfalls and gated executive scorecards.',
      long_description:
        'Turn cold website visitors into qualified agency pipeline with instant 4-pillar diagnostic audits covering Technical SEO, Core Web Vitals (LCP, CLS, INP), Security Headers (CSP, HSTS, X-Frame-Options), and AI/LLM Search GEO Readiness (llms.txt, JSON-LD entities, citation signals). Scan domains or drop Lighthouse JSON, HTML, PDF, or sitemap files to generate executive scorecards with radial gauges, 6-axis radar benchmarks, monthly revenue-leak calculators, automatic A_HOT/B_WARM/C_NURTURE lead grading, and SHA-256 sealed PDF/HTML deliverables.',
      capability_pills: [
        'Own-Document Importer',
        'Supabase RLS + RPC Hardened',
        'SHA-256 Seal',
        '100% White-Label Source Code ZIP',
      ],
      features: [
        '4-Pillar Deep Telemetry Diagnostics: Technical SEO, Core Web Vitals, HTTP Security Headers, and AI-Search GEO Readiness',
        'Domain URL Scanner + Drag-and-Drop Document Analyzer (.HTML, .PDF, .TXT, .MD, .CSV, .JSON / Lighthouse exports)',
        'Custom Vector Telemetry Visuals: 4 Radial Gauges, 6-Axis Spider/Radar Polygon, and Revenue Leak Waterfall Chart',
        'Lead-Gated White-Label Executive Scorecards (/report/:reportToken) with automatic A_HOT / B_WARM / C_NURTURE grading',
        'Command Cockpit (/command) with horizontal telemetry lead pipeline, embeddable audit bars, and 6-currency leak modeling',
        'Web Crypto SHA-256 Sign-Off Seal & Tamper Check + pure-JS ISO/IEC 18004 Vector QR SVG',
        '1-Click A4 Print-to-PDF Studio and Standalone Offline .HTML executive report exporter',
        '100% White-Label Master Key (V10-MASTER-WHITELABEL), Reseller Sub-Key Console, BYOK AI, and n8n webhook alerts',
      ],
      demo_urls: {
        landing: 'https://v10-auditmagnet-cloud.vercel.app',
        operator_console: 'https://v10-auditmagnet-cloud.vercel.app/command',
        client_demo: 'https://v10-auditmagnet-cloud.vercel.app/report/demo-velluto-luxury-audit-2027',
      },
      pricing_usd: {
        free_trial: 0,
        pro_whitelabel: 149,
        enterprise_reseller: 249,
      },
      supabase: {
        prefix: 'am_',
        tables: [
          'am_agencies',
          'am_license_keys',
          'am_rate_limits',
          'am_scanners',
          'am_audits',
          'am_captured_leads',
        ],
        migrations: ['supabase/schema.sql'],
      },
      bundle_folder: '04_V10_AuditMagnet_SEO_AI_Scanner_Cloud_OS',
      archive: {
        code: '04',
        filename: '04_V10_AuditMagnet_Cloud_OS_WhiteLabel.zip',
        size_bytes: 70112,
        file_count: 27,
        sha256: 'f3d73bac5a258d382f082d1f91853d5395447c3dd932d719cec0b3c7606f5acb',
      },
    },
    {
      position: 5,
      code: '05',
      id: 'v10-scopeguard-cloud',
      sku: 'V10-CLOUD-OS-05-SCOPEGUARD',
      slug: 'v10-scopeguard-cloud',
      shortName: 'ScopeGuard',
      accent: 'orange',
      consoleLabel: 'Kanban Ops Board (/ops)',
      clientDemoLabel: 'Client Approval Desk',
      title: 'V10 ScopeGuard Agency Helpdesk, SLA & Change-Order Cloud OS',
      subtitle:
        'White-Label Retainer Helpdesk, Live SLA Chronometers, Scope-Creep Detector & Paid Change-Order Approvals',
      vertical: 'Agency Retainer Operations, Helpdesk SLA & Change-Order Billing',
      replaces: ['Zendesk', 'Freshdesk', 'Linear + Harvest', 'Accelo Retainers'],
      short_description:
        'Swiss-industrial agency helpdesk and retainer operations OS with live SLA countdowns, document scope-creep detection, PIN-protected client approval desks, and SHA-256 sealed Change-Orders.',
      long_description:
        'Stop bleeding agency margin to unbilled scope creep. ScopeGuard combines a 4-column Kanban SLA Dispatch Board, live retainer hours burn-down fuel gauges, and a drag-and-drop SOW Document Importer that automatically flags IN_SCOPE vs. OUT_OF_SCOPE_BILLABLE client requests and prices overages in 6 currencies. Clients track active SLA chronometers and approve paid Change-Orders in 1 click inside a branded Magic-Link Desk (/desk/:portalToken), generating cryptographically sealed SHA-256 receipts, vector QR badges, A4 PDFs, and n8n billing triggers.',
      capability_pills: [
        'Own-Document Importer',
        'Supabase RLS + RPC Hardened',
        'SHA-256 Seal',
        '100% White-Label Source Code ZIP',
      ],
      features: [
        '4-Column Kanban SLA Dispatch Board (/ops): Triage & Scope Check -> Active SLA -> Awaiting Paid Approval -> Resolved',
        'Document Scope-Creep Importer supporting .PDF, .DOCX, .TXT, .MD, .CSV, and .JSON SOWs and request lists',
        'Client Magic-Link Retainer & Approval Desk (/desk/:portalToken) with optional server-verified SHA-256 PIN lock',
        'Live Ticking SLA Countdown Chronometers and Monthly Retainer Burn-Down Fuel Bars',
        '1-Click Out-of-Scope Paid Change-Order Approval with Web Crypto SHA-256 Sign-Off Seal & Tamper Verifier',
        'Pure-JS ISO/IEC 18004 Vector QR SVG, A4 Print-to-PDF Studio, and Standalone Offline .HTML Change-Order Receipts',
        '100% White-Label Master Key (V10-MASTER-WHITELABEL), Custom Logo, Accent Palette, 6-Currency Engine, and Reseller Sub-Key Generator',
        'Offline-first IndexedDB storage, RFC-4180 CSV/JSON backup/restore, 1-click Sample/Blank reset, and n8n Billing Webhooks',
      ],
      demo_urls: {
        landing: 'https://v10-scopeguard-cloud.vercel.app',
        operator_console: 'https://v10-scopeguard-cloud.vercel.app/ops',
        client_demo: 'https://v10-scopeguard-cloud.vercel.app/desk/demo-krono-retainer-2027',
      },
      pricing_usd: {
        free_trial: 0,
        pro_whitelabel: 149,
        enterprise_reseller: 249,
      },
      supabase: {
        prefix: 'sg_',
        tables: [
          'sg_agencies',
          'sg_license_keys',
          'sg_rate_limits',
          'sg_retainers',
          'sg_tickets',
          'sg_ticket_events',
        ],
        migrations: ['supabase/scopeguard_schema.sql'],
      },
      bundle_folder: '05_V10_ScopeGuard_SLA_ChangeOrder_Cloud_OS',
      archive: {
        code: '05',
        filename: '05_V10_ScopeGuard_Cloud_OS_WhiteLabel.zip',
        size_bytes: 81161,
        file_count: 27,
        sha256: '958da9b915d91c67720a91171bd3bbb56b3953ace8836a067ee3e09f43407c3',
      },
    },
  ],
};

// ============================================================================
// PRODUCT ID -> ARCHIVE ZIP MAPPING (ALL 6 PACKAGES: 00 TO 05 + TIER VARIANTS)
// Used by V8SecureCheckout, V10MyVault, and v10DeliveryResolver.js
// ============================================================================
export const CLOUD_SAAS_5IN1_ARCHIVE_MAP = (() => {
  const map = {};
  const bundle = V10_AGENCY_CLOUD_5IN1_CATALOG.master_bundle;
  const bundleEntry = {
    code: '00',
    productId: bundle.id,
    sku: bundle.sku,
    title: bundle.title,
    tier: 'enterprise_reseller_bundle',
    priceUsd: bundle.pricing.price_usd,
    filename: bundle.archive.filename,
    sizeBytes: bundle.archive.size_bytes,
    fileCount: bundle.archive.file_count,
    sha256: bundle.archive.sha256,
    masterKey: bundle.license.master_whitelabel_keys.universal_suite_key_all_5_apps,
    vaultDocId: bundle.id,
  };
  map[bundle.id] = bundleEntry;
  map[`${bundle.id}-master`] = bundleEntry;
  map[bundle.sku.toLowerCase()] = bundleEntry;

  for (const product of V10_AGENCY_CLOUD_5IN1_CATALOG.products) {
    const baseEntry = {
      code: product.code,
      productId: product.id,
      sku: product.sku,
      title: product.title,
      shortName: product.shortName,
      filename: product.archive.filename,
      sizeBytes: product.archive.size_bytes,
      fileCount: product.archive.file_count,
      sha256: product.archive.sha256,
      masterKey: bundle.license.master_whitelabel_keys.universal_suite_key_all_5_apps,
      vaultDocId: product.id,
      demoUrl: product.demo_urls.landing,
    };
    map[product.id] = { ...baseEntry, tier: 'enterprise_reseller', priceUsd: product.pricing_usd.enterprise_reseller };
    map[`${product.id}-pro`] = { ...baseEntry, tier: 'pro_whitelabel', priceUsd: product.pricing_usd.pro_whitelabel };
    map[`${product.id}-enterprise`] = {
      ...baseEntry,
      tier: 'enterprise_reseller',
      priceUsd: product.pricing_usd.enterprise_reseller,
    };
    map[product.sku.toLowerCase()] = { ...baseEntry, tier: 'enterprise_reseller', priceUsd: product.pricing_usd.enterprise_reseller };
  }
  return map;
})();

export function formatArchiveSizeKb(sizeBytes) {
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) return '0 KB';
  return `${(sizeBytes / 1024).toFixed(1)} KB`;
}
