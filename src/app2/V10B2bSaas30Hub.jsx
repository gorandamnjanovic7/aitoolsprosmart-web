// POČETAK FAJLA: src/V10B2bSaas30Hub.jsx
import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search, ShieldCheck, Sparkles, ArrowUpRight, ArrowLeft, FileText, Mail,
  Plus, Trash2, Upload, Lock, Unlock, Award, X, Check, HelpCircle
} from 'lucide-react';

const OFFICIAL_EMAIL = 'info@aitoolsprosmart.com';
const OFFICIAL_WHATSAPP = 'https://wa.me/381648201496';
const DEFAULT_THUMB = '/og/og-apps-suite.jpg';

const CURRENCIES = {
  USD: { symbol: '$', rate: 1, label: 'USD ($)' },
  EUR: { symbol: '€', rate: 0.92, label: 'EUR (€)' },
  GBP: { symbol: '£', rate: 0.79, label: 'GBP (£)' },
  CHF: { symbol: 'CHF ', rate: 0.88, label: 'CHF' },
  AED: { symbol: 'AED ', rate: 3.67, label: 'AED' },
  RSD: { symbol: 'RSD ', rate: 108.5, label: 'RSD' }
};

const CATEGORIES = [
  { id: 'all', label: 'ALL STUDIOS' },
  { id: 'agency_ops', label: 'AGENCY & CLIENT OPS' },
  { id: 'sales_legal_fin', label: 'SALES, LEGAL & FINANCE' },
  { id: 'web_cro_brand', label: 'WEB, CRO & BRANDING' },
  { id: 'hospitality_clinic', label: 'HOSPITALITY, CLINIC & BOOKING' },
  { id: 'fleet_logistics', label: 'FLEET, LOGISTICS & ENTERPRISE' }
];

const QUICK_PROBLEM_CHIPS = [
  { label: 'BUILD SITEMAPS & WIREFRAMES (#30)', query: 'sitemap' },
  { label: 'CLICKABLE PRODUCT TOURS (#29)', query: 'product tour' },
  { label: 'WHITE-LABEL BRAND BOOKS (#28)', query: 'brand guidelines' },
  { label: 'CLIENT ROI & RETAINER DECKS (#27)', query: 'retainer roi' },
  { label: 'VISUAL PIN FEEDBACK (#26)', query: 'pin markup' },
  { label: 'LEGAL SOW & CONTRACTS (#10)', query: 'legal contract' },
  { label: 'SEO & WEBSITE AUDITS (#18)', query: 'website audit' }
];

// ============================================================================
// KOMPLETAN KATALOG SVIH 30 WHITE-LABEL B2B SAAS APLIKACIJA IZ K:\v10APPS_2
// ============================================================================
export const V10_B2B_30_APPS = [
  {
    num: '01',
    id: '01_compliance_security_auditor',
    sku: 'V10-APP01-COMPLIANCE-WL',
    category: 'fleet_logistics',
    categoryLabel: 'COMPLIANCE & CYBER AUDIT',
    badge: 'SOC2 / ISO / GDPR',
    title: 'V10 · Compliance & Security Auditor OS',
    proPrice: 159,
    wlPrice: 279,
    zipName: '01_V10_Compliance_Security_Auditor_OS_Commercial.zip',
    masterPrefix: 'COMP01-WL-MASTER-2026',
    image: '/og/og-ip-clearance-dossier.webp',
    pitch: 'Turns 40-hour spreadsheets into client-ready SOC2, ISO 27001, and GDPR gap audits with risk scoring and signed remediation roadmaps.',
    inputStep: 'Import client security controls, CSV checklists, or policy evidence.',
    engineStep: 'Weighted risk matrix, gap remediation estimator & 6-currency audit fee engine.',
    exportStep: 'SHA-256 signed Compliance Certificate PDF & standalone offline .HTML portal.',
    tags: ['Risk Gap Matrix + Remediation Cost', 'SHA-256 Audit Seal'],
    audience: 'vCISOs · MSPs · Compliance Consultants · IT Agencies',
    defaultItems: [
      { id: 1, name: 'ISO 27001 & Access Control Gap Audit', qty: 18, rate: 165, cost: 45 },
      { id: 2, name: 'GDPR Data-Flow & Vendor DPA Verification', qty: 12, rate: 150, cost: 40 },
      { id: 3, name: 'Executive Remediation Roadmap & Sign-Off', qty: 10, rate: 180, cost: 50 }
    ]
  },
  {
    num: '02',
    id: '02_quote_configurator_os',
    sku: 'V10-APP02-QUOTECONFIG-WL',
    category: 'sales_legal_fin',
    categoryLabel: 'SALES & DEAL CLOSING',
    badge: 'CPQ ENGINE',
    title: 'V10 · Interactive Quote & CPQ Configurator OS',
    proPrice: 149,
    wlPrice: 259,
    zipName: '02_V10_Quote_Configurator_OS_Commercial.zip',
    masterPrefix: 'QUOTE02-WL-MASTER-2026',
    image: '/og/og-agency-pitch-deck.jpg',
    pitch: 'Eliminates slow back-and-forth pricing emails with live tiered B2B package builders, optional add-ons, margin guards, and instant e-sign quotes.',
    inputStep: 'Add service tiers, add-ons, tax/VAT rules, and client logo via + Insert Client Data.',
    engineStep: 'Live 6-currency CPQ pricing, discount guardrails & net agency margin calculator.',
    exportStep: 'Interactive .HTML client quote link, RFC-4180 CSV & signed Pro-Forma PDF.',
    tags: ['3-Tier + Add-On Configurator', '6-Currency Pro-Forma PDF'],
    audience: 'B2B Sales Teams · Digital Agencies · Custom Software Studios',
    defaultItems: [
      { id: 1, name: 'Core Platform Architecture & Setup', qty: 24, rate: 145, cost: 42 },
      { id: 2, name: 'Custom CRM & Billing Webhook Sync', qty: 14, rate: 155, cost: 45 },
      { id: 3, name: 'Priority SLA & Team Onboarding Pack', qty: 8, rate: 135, cost: 35 }
    ]
  },
  {
    num: '03',
    id: '03_ai_concierge_factory',
    sku: 'V10-APP03-AICONCIERGE-WL',
    category: 'web_cro_brand',
    categoryLabel: 'AI & LEAD AUTOMATION',
    badge: 'AI AGENT STUDIO',
    title: 'V10 · AI Concierge & Lead Qualification Factory OS',
    proPrice: 169,
    wlPrice: 289,
    zipName: '03_V10_AI_Concierge_Factory_OS_Commercial.zip',
    masterPrefix: 'AICON03-WL-MASTER-2026',
    image: '/videos/v10-ai-agents-poster.webp',
    pitch: 'Packages custom B2B AI sales concierges, system prompts, RAG FAQ bases, token ROI projections, and embeddable chat widgets for agency resale.',
    inputStep: 'Upload client FAQ knowledge base, brand tone rules, and lead routing links.',
    engineStep: 'Prompt guardrail builder, 24/7 support cost-savings simulator & widget styler.',
    exportStep: 'Zero-dependency embeddable HTML/JS concierge snippet & signed handoff dossier.',
    tags: ['Embeddable AI Widget Exporter', 'Token & Support Savings ROI'],
    audience: 'AI Automation Agencies · n8n Builders · Growth Consultants',
    defaultItems: [
      { id: 1, name: 'Custom RAG Knowledge Base & Guardrails', qty: 16, rate: 170, cost: 45 },
      { id: 2, name: '24/7 Lead Qualifier & WhatsApp Escalation', qty: 12, rate: 160, cost: 40 },
      { id: 3, name: 'White-Label Web Widget Deployment', qty: 8, rate: 150, cost: 38 }
    ]
  },
  {
    num: '04',
    id: '04_luxury_dealroom_os',
    sku: 'V10-APP04-DEALROOM-WL',
    category: 'sales_legal_fin',
    categoryLabel: 'SALES & DEAL CLOSING',
    badge: 'HIGH-TICKET CLOSER',
    title: 'V10 · Luxury B2B Deal Room & Proposal Closing OS',
    proPrice: 159,
    wlPrice: 269,
    zipName: '04_V10_Luxury_Dealroom_OS_Commercial.zip',
    masterPrefix: 'DEAL04-WL-MASTER-2026',
    image: '/og/og-luxury-showcases.jpg',
    pitch: 'Replaces static PDFs with a private executive deal room combining visual moodboards, milestone schedules, ROI proof, and dual-party e-signatures.',
    inputStep: 'Enter executive stakeholder brief, visual deliverables, and milestone splits.',
    engineStep: '50/30/20 payment schedule calculator, scope lock & live stakeholder sign-off.',
    exportStep: 'Standalone single-file .HTML Deal Room + SHA-256 Executed Proposal PDF.',
    tags: ['Single-File .HTML Deal Room', 'Dual Canvas e-Sign + SHA-256'],
    audience: 'Luxury Creative Studios · Boutique Consultancies · High-Ticket Closers',
    defaultItems: [
      { id: 1, name: 'Executive Brand & Digital Flagship Direction', qty: 30, rate: 185, cost: 52 },
      { id: 2, name: 'Interactive 60FPS Product Showcase Build', qty: 26, rate: 175, cost: 48 },
      { id: 3, name: 'Global Commercial IP Transfer & Launch', qty: 10, rate: 195, cost: 40 }
    ]
  },
  {
    num: '05',
    id: '05_agency_client_portal_os',
    sku: 'V10-APP05-CLIENTPORTAL-WL',
    category: 'agency_ops',
    categoryLabel: 'AGENCY & CLIENT OPS',
    badge: 'CLIENT HUB',
    title: 'V10 · Agency Client Portal & Deliverable Vault OS',
    proPrice: 149,
    wlPrice: 259,
    zipName: '05_V10_Agency_Client_Portal_OS_Commercial.zip',
    masterPrefix: 'PORTAL05-WL-MASTER-2026',
    image: '/v8-secure-blue.webp',
    pitch: 'Centralizes client milestones, invoice-gated file releases, approval requests, and status updates without paying per-seat SaaS portal fees.',
    inputStep: 'Upload client milestones, deliverable links, and billing status via Intake Modal.',
    engineStep: 'Milestone completion tracker, invoice-gate status & change-request ledger.',
    exportStep: 'Branded offline .HTML Client Handoff Portal + signed Delivery Certificate PDF.',
    tags: ['Zero Per-Seat Portal Fees', 'Signed Deliverable Handover'],
    audience: 'Design Agencies · Web Dev Shops · Fractional Teams',
    defaultItems: [
      { id: 1, name: 'Phase 1 Discovery & Architecture Pack', qty: 14, rate: 140, cost: 38 },
      { id: 2, name: 'Phase 2 Core Production Deliverables', qty: 28, rate: 150, cost: 44 },
      { id: 3, name: 'Phase 3 Final Master Source Handover', qty: 10, rate: 150, cost: 40 }
    ]
  },
  {
    num: '06',
    id: '06_roi_calculator_factory',
    sku: 'V10-APP06-ROIFACTORY-WL',
    category: 'sales_legal_fin',
    categoryLabel: 'SALES & DEAL CLOSING',
    badge: 'LEAD MAGNET BUILDER',
    title: 'V10 · B2B ROI & Value-Selling Calculator Factory OS',
    proPrice: 149,
    wlPrice: 259,
    zipName: '06_V10_ROI_Calculator_Factory_OS_Commercial.zip',
    masterPrefix: 'ROIFAC06-WL-MASTER-2026',
    image: '/og/og-retainer-roi-studio.webp',
    pitch: 'Builds custom interactive ROI and payback-period calculators that prove your service pays for itself in weeks and export branded CFO business cases.',
    inputStep: 'Define prospect baseline costs, conversion lift %, and service investment.',
    engineStep: '12-month payback curve, net ROI multiple & 6-currency sensitivity simulator.',
    exportStep: 'Embeddable HTML/JS lead-gen calculator + CFO Business Case A4 PDF.',
    tags: ['Embeddable Lead-Gen Widget', '12-Month Payback SVG Chart'],
    audience: 'B2B SaaS Founders · Performance Agencies · Sales Engineers',
    defaultItems: [
      { id: 1, name: 'Custom Value-Selling ROI Model & Formulae', qty: 12, rate: 155, cost: 40 },
      { id: 2, name: 'Interactive Landing-Page Widget Embed', qty: 14, rate: 150, cost: 42 },
      { id: 3, name: 'Automated CFO Business-Case PDF Template', qty: 8, rate: 145, cost: 36 }
    ]
  },
  {
    num: '07',
    id: '07_mcp_api_command_center',
    sku: 'V10-APP07-MCPAPI-WL',
    category: 'fleet_logistics',
    categoryLabel: 'DEV & AI INFRASTRUCTURE',
    badge: 'MCP & WEBHOOKS',
    title: 'V10 · MCP, Webhook & API Command Center OS',
    proPrice: 169,
    wlPrice: 289,
    zipName: '07_V10_MCP_API_Command_Center_OS_Commercial.zip',
    masterPrefix: 'MCPAPI07-WL-MASTER-2026',
    image: '/og/og-apps-suite.jpg',
    pitch: 'Documents, tests, prices, and hands over custom Model Context Protocol (MCP) servers, n8n webhook pipelines, and REST API architectures to enterprise clients.',
    inputStep: 'Import JSON endpoint schemas, auth headers, SLA tiers, and latency benchmarks.',
    engineStep: 'Payload schema validator, throughput cost estimator & SLA uptime calculator.',
    exportStep: 'Standalone interactive .HTML API/MCP Developer Portal + signed SLA Handoff PDF.',
    tags: ['MCP & Webhook Schema Inspector', 'Offline .HTML Developer Docs'],
    audience: 'AI Engineers · Automation Architects · DevOps Consultancies',
    defaultItems: [
      { id: 1, name: 'Custom MCP Tool Server & JSON Schema Spec', qty: 22, rate: 175, cost: 50 },
      { id: 2, name: 'Authenticated Webhook & Retry Queue Setup', qty: 16, rate: 165, cost: 46 },
      { id: 3, name: 'Enterprise SLA & Security Handover Dossier', qty: 8, rate: 160, cost: 42 }
    ]
  },
  {
    num: '08',
    id: '08_rfp_tender_procurement_os',
    sku: 'V10-APP08-RFPTENDER-WL',
    category: 'sales_legal_fin',
    categoryLabel: 'PROCUREMENT & BIDS',
    badge: 'TENDER SCORING',
    title: 'V10 · RFP, Tender & Vendor Procurement Scoring OS',
    proPrice: 159,
    wlPrice: 279,
    zipName: '08_V10_RFP_Tender_Procurement_OS_Commercial.zip',
    masterPrefix: 'RFP08-WL-MASTER-2026',
    image: '/og/og-sow-profit-architect.webp',
    pitch: 'Standardizes enterprise RFP responses, weighted vendor comparisons, bid compliance matrices, and procurement committee sign-offs.',
    inputStep: 'Upload RFP requirements CSV, vendor bids, and weighted scoring criteria.',
    engineStep: 'Side-by-side weighted vendor scorecard, TCO comparison & margin check.',
    exportStep: 'SHA-256 Committee Award Decision PDF + standalone .HTML Bid Dossier.',
    tags: ['Weighted Vendor Matrix', 'Audit-Ready Award Certificate'],
    audience: 'Procurement Teams · GovTech Bidders · Enterprise Consultancies',
    defaultItems: [
      { id: 1, name: 'Technical RFP Requirement & Compliance Matrix', qty: 20, rate: 160, cost: 45 },
      { id: 2, name: '3-Year TCO & Vendor Risk Evaluation', qty: 14, rate: 165, cost: 46 },
      { id: 3, name: 'Executive Bid Submission & Seal Package', qty: 10, rate: 155, cost: 40 }
    ]
  },
  {
    num: '09',
    id: '09_private_charter_fleet_os',
    sku: 'V10-APP09-CHARTER-WL',
    category: 'fleet_logistics',
    categoryLabel: 'AVIATION & YACHT CHARTER',
    badge: 'LUXURY FLEET OPS',
    title: 'V10 · Private Charter, Jet & Yacht Dispatch Quote OS',
    proPrice: 169,
    wlPrice: 289,
    zipName: '09_V10_Private_Charter_Fleet_OS_Commercial.zip',
    masterPrefix: 'CHART09-WL-MASTER-2026',
    image: '/web/aviation/preview.webp',
    pitch: 'Generates rapid VIP jet and yacht charter manifests, flight/fuel surcharge breakdowns, catering add-ons, and signed passenger charter agreements.',
    inputStep: 'Enter route legs, vessel/aircraft hourly rate, fuel/landing fees & VIP add-ons.',
    engineStep: '6-currency block-hour charter calculator, APA/tax split & crew manifest.',
    exportStep: 'Luxury .HTML VIP Flight/Charter Brief + signed Charter Authorization PDF.',
    tags: ['Multi-Leg Block-Hour Engine', 'VIP .HTML Manifest & e-Sign'],
    audience: 'Private Jet Brokers · Yacht Charter Desks · Concierge Agencies',
    defaultItems: [
      { id: 1, name: 'Heavy Jet / Charter Block Hours (Roundtrip)', qty: 6, rate: 4800, cost: 3600 },
      { id: 2, name: 'VIP FBO Handling, Landing & Crew Overnight', qty: 1, rate: 2400, cost: 1600 },
      { id: 3, name: 'Bespoke Cabin Catering & Ground Chauffeur', qty: 1, rate: 1450, cost: 850 }
    ]
  },
  {
    num: '10',
    id: '10_legal_contract_studio_os',
    sku: 'V10-APP10-LEGALCONTRACT-WL',
    category: 'sales_legal_fin',
    categoryLabel: 'LEGAL & SOW PROTECTION',
    badge: 'MSA / SOW / NDA',
    title: 'V10 · Legal SOW, MSA & Redline Contract Studio OS',
    proPrice: 159,
    wlPrice: 269,
    zipName: '10_V10_Legal_Contract_Studio_OS_Commercial.zip',
    masterPrefix: 'LEGAL10-WL-MASTER-2026',
    image: '/og/og-sow-profit-architect.webp',
    pitch: 'Protects agency margins with toggleable IP-upon-full-payment, kill-fee, late-fee, and revision-cap clauses plus cryptographic dual e-signatures.',
    inputStep: 'Select contract template (MSA, SOW, NDA, White-Label Reseller) & party details.',
    engineStep: 'Protective clause builder, milestone payment linker & redline diff tracker.',
    exportStep: 'Web Crypto SHA-256 Sealed Contract PDF + offline .HTML Execution Record.',
    tags: ['Protective Agency Clause Library', 'Dual Canvas e-Sign + SHA-256'],
    audience: 'Agencies · Freelance Studios · Legal Ops · B2B Consultants',
    defaultItems: [
      { id: 1, name: 'Master Services Agreement & SOW Architecture', qty: 16, rate: 175, cost: 45 },
      { id: 2, name: 'IP Transfer Upon 100% Payment & Kill-Fee Guard', qty: 10, rate: 165, cost: 40 },
      { id: 3, name: 'Milestone Billing & Change-Order Addendum', qty: 8, rate: 155, cost: 38 }
    ]
  },
  {
    num: '11',
    id: '11_cfo_cashflow_finboard_os',
    sku: 'V10-APP11-CFOCASHFLOW-WL',
    category: 'sales_legal_fin',
    categoryLabel: 'CFO & AGENCY FINANCE',
    badge: '13-WEEK RUNWAY',
    title: 'V10 · CFO Cashflow, Runway & FinBoard Studio OS',
    proPrice: 159,
    wlPrice: 279,
    zipName: '11_V10_CFO_Cashflow_Finboard_OS_Commercial.zip',
    masterPrefix: 'CFO11-WL-MASTER-2026',
    image: '/og/og-retainer-roi-studio.webp',
    pitch: 'Models 13-week cash runway, retainer vs. payroll burn, tax reserves, and best/worst-case hiring scenarios in 6 currencies with board-ready SVG charts.',
    inputStep: 'Import bank/CSV ledgers, recurring retainers, payroll & fixed opex.',
    engineStep: '13-week runway simulator, EBITDA margin guard & tax-reserve allocator.',
    exportStep: 'Boardroom CFO Financial Pack PDF + standalone .HTML Investor Snapshot.',
    tags: ['13-Week Runway Simulator', '6-Currency P&L + SVG Charts'],
    audience: 'Fractional CFOs · Agency Founders · SaaS Operators',
    defaultItems: [
      { id: 1, name: 'Monthly Retainer & Recurring Revenue Pool', qty: 8, rate: 3200, cost: 1150 },
      { id: 2, name: 'One-Time Implementation & Setup Projects', qty: 3, rate: 4500, cost: 1600 },
      { id: 3, name: 'White-Label Software & Asset Licensing', qty: 10, rate: 490, cost: 60 }
    ]
  },
  {
    num: '12',
    id: '12_field_service_dispatch_os',
    sku: 'V10-APP12-FIELDDISPATCH-WL',
    category: 'fleet_logistics',
    categoryLabel: 'FIELD OPS & DISPATCH',
    badge: 'WORK-ORDER SIGN-OFF',
    title: 'V10 · Field Service, Crew Dispatch & Work-Order OS',
    proPrice: 149,
    wlPrice: 259,
    zipName: '12_V10_Field_Service_Dispatch_OS_Commercial.zip',
    masterPrefix: 'FIELD12-WL-MASTER-2026',
    image: '/og/og-onboarding-validator.webp',
    pitch: 'Manages on-site technician work orders, parts/labor pricing, before/after photo proof, and on-glass customer completion signatures offline.',
    inputStep: 'Enter job site address, assigned technician, parts used, and site photos.',
    engineStep: 'Parts + labor + emergency callout fee calculator with SLA timer.',
    exportStep: 'Signed Work-Order Completion PDF + QR verification & CSV dispatch log.',
    tags: ['Parts + Labor + Photo Proof', 'On-Site Customer e-Signature'],
    audience: 'HVAC / Electrical / Solar · AV Installers · Property Maintenance',
    defaultItems: [
      { id: 1, name: 'On-Site Diagnostic & Lead Technician Labor', qty: 8, rate: 125, cost: 42 },
      { id: 2, name: 'Replacement Hardware & Certified Components', qty: 4, rate: 280, cost: 155 },
      { id: 3, name: 'Preventive Calibration & Safety Sign-Off', qty: 3, rate: 135, cost: 40 }
    ]
  },
  {
    num: '13',
    id: '13_dental_aesthetic_clinic_os',
    sku: 'V10-APP13-CLINICPLAN-WL',
    category: 'hospitality_clinic',
    categoryLabel: 'DENTAL & MEDSPA CLINICS',
    badge: 'TREATMENT ACCEPTANCE',
    title: 'V10 · Dental, MedSpa & Aesthetic Treatment Plan OS',
    proPrice: 159,
    wlPrice: 269,
    zipName: '13_V10_Dental_Aesthetic_Clinic_OS_Commercial.zip',
    masterPrefix: 'CLINIC13-WL-MASTER-2026',
    image: '/og/og-before-after-studio.webp',
    pitch: 'Boosts high-ticket dental and aesthetic case acceptance with visual multi-visit treatment plans, installment options, and informed consent sign-off.',
    inputStep: 'Add patient case title, phased procedures, package discounts & clinical photos.',
    engineStep: 'Phased visit estimator, 3/6/12-month payment plan math & chair-time margin.',
    exportStep: 'Patient-Friendly .HTML Treatment Proposal + Signed Consent & Cost PDF.',
    tags: ['Phased Visit & Installment Math', 'Signed Patient Consent PDF'],
    audience: 'Dental Clinics · Aesthetic MedSpas · Dermatology & Plastic Surgery',
    defaultItems: [
      { id: 1, name: 'Phase 1 Digital Smile / Aesthetic Diagnostic', qty: 1, rate: 450, cost: 110 },
      { id: 2, name: 'Phase 2 Core Aesthetic Restoration Package', qty: 4, rate: 890, cost: 260 },
      { id: 3, name: 'Phase 3 Post-Care & Maintenance Protocol', qty: 2, rate: 320, cost: 85 }
    ]
  },
  {
    num: '14',
    id: '14_freight_customs_logistics_os',
    sku: 'V10-APP14-FREIGHTCUSTOMS-WL',
    category: 'fleet_logistics',
    categoryLabel: 'FREIGHT & SUPPLY CHAIN',
    badge: 'LANDED COST & HS',
    title: 'V10 · Freight, Landed-Cost & Customs Logistics OS',
    proPrice: 159,
    wlPrice: 279,
    zipName: '14_V10_Freight_Customs_Logistics_OS_Commercial.zip',
    masterPrefix: 'FREIGHT14-WL-MASTER-2026',
    image: '/og/og-campaign-localizer.webp',
    pitch: 'Calculates true CIF/DDP landed unit costs across sea/air/road freight, HS customs duties, insurance, VAT, and generates commercial packing manifests.',
    inputStep: 'Import SKU dimensions/weights, Incoterms (FOB/CIF/DDP), duty % & freight quotes.',
    engineStep: 'CBM/volumetric weight engine, customs duty + VAT allocator & SKU margin guard.',
    exportStep: 'Commercial Invoice & Packing List PDF + SHA-256 Customs Dossier .HTML.',
    tags: ['FOB/CIF/DDP Landed-Cost Math', 'Commercial Invoice & Packing PDF'],
    audience: 'Freight Forwarders · Importers · E-Commerce Supply Chain Teams',
    defaultItems: [
      { id: 1, name: '40ft HC Container Ocean/Rail Freight Leg', qty: 1, rate: 3850, cost: 3100 },
      { id: 2, name: 'Customs Brokerage, HS Duty & Port Handling', qty: 1, rate: 1420, cost: 980 },
      { id: 3, name: 'Last-Mile Bonded Warehouse & Pallet Delivery', qty: 6, rate: 210, cost: 135 }
    ]
  },
  {
    num: '15',
    id: '15_talent_ats_payroll_os',
    sku: 'V10-APP15-TALENTATS-WL',
    category: 'agency_ops',
    categoryLabel: 'HR, ATS & CONTRACTORS',
    badge: 'RECRUITING & PAY',
    title: 'V10 · Talent ATS, Contractor Onboarding & Payroll OS',
    proPrice: 149,
    wlPrice: 259,
    zipName: '15_V10_Talent_ATS_Payroll_OS_Commercial.zip',
    masterPrefix: 'TALENT15-WL-MASTER-2026',
    image: '/og/og-onboarding-validator.webp',
    pitch: 'Streamlines candidate scorecards, placement fee quotes, global contractor payout batches in 6 currencies, and signed contractor offer letters.',
    inputStep: 'Import candidate pipeline CSV, role scorecards, contractor rates & placement %.',
    engineStep: 'Recruiter placement fee & multi-currency contractor payout batch calculator.',
    exportStep: 'Signed Offer / Contractor Agreement PDF + .HTML Candidate Shortlist Deck.',
    tags: ['Client Candidate Shortlist .HTML', '6-Currency Payout & Offer PDF'],
    audience: 'Recruiting Agencies · Staff Augmentation · Remote B2B Teams',
    defaultItems: [
      { id: 1, name: 'Senior Full-Stack Engineer Placement (20% Fee)', qty: 1, rate: 14000, cost: 3200 },
      { id: 2, name: 'Product Designer Monthly Retainer Allocation', qty: 160, rate: 65, cost: 42 },
      { id: 3, name: 'QA Automation Contractor Sprint Allocation', qty: 80, rate: 55, cost: 34 }
    ]
  },
  {
    num: '16',
    id: '16_franchise_sop_audit_os',
    sku: 'V10-APP16-FRANCHISESOP-WL',
    category: 'agency_ops',
    categoryLabel: 'MULTI-LOCATION & QA',
    badge: 'SOP & STORE AUDIT',
    title: 'V10 · Franchise SOP, QA Checklist & Store Audit OS',
    proPrice: 149,
    wlPrice: 259,
    zipName: '16_V10_Franchise_SOP_Audit_OS_Commercial.zip',
    masterPrefix: 'FRAN16-WL-MASTER-2026',
    image: '/og/og-prepress-preflight.webp',
    pitch: 'Audits multi-location retail, hospitality, and franchise branches with weighted QA checklists, photo evidence, corrective deadlines, and manager sign-off.',
    inputStep: 'Load branch SOP checklist, inspection scores, and non-compliance photos.',
    engineStep: 'Branch compliance % ranking, royalty/penalty math & corrective action tracker.',
    exportStep: 'Signed Store Inspection Report PDF + standalone .HTML Franchise Playbook.',
    tags: ['Multi-Branch QA Scorecard', 'Corrective Action + Manager Sign-Off'],
    audience: 'Franchise Operators · Retail Chains · Hospitality Operations',
    defaultItems: [
      { id: 1, name: 'Flagship Location Quarterly SOP & Hygiene Audit', qty: 4, rate: 490, cost: 140 },
      { id: 2, name: 'Staff Onboarding & Brand Standards Playbook', qty: 1, rate: 1250, cost: 320 },
      { id: 3, name: 'Corrective Re-Inspection & Compliance Seal', qty: 2, rate: 350, cost: 95 }
    ]
  },
  {
    num: '17',
    id: '17_expo_event_architect_os',
    sku: 'V10-APP17-EXPOEVENT-WL',
    category: 'hospitality_clinic',
    categoryLabel: 'EVENTS & SPONSORSHIPS',
    badge: 'SPONSOR & BOOTH ROI',
    title: 'V10 · Expo Booth, Sponsor Tiers & Event Budget OS',
    proPrice: 149,
    wlPrice: 259,
    zipName: '17_V10_Expo_Event_Architect_OS_Commercial.zip',
    masterPrefix: 'EXPO17-WL-MASTER-2026',
    image: '/og/og-ad-campaign-engine.webp',
    pitch: 'Structures conference budgets, Platinum/Gold/Silver sponsorship prospectuses, AV/production vendor costs, and signed sponsor insertion orders.',
    inputStep: 'Enter event capacity, sponsor tier inventory, AV/venue costs & lead goals.',
    engineStep: 'Break-even ticket/sponsor simulator, net event P&L & sponsor CPL estimator.',
    exportStep: 'Interactive .HTML Sponsor Prospectus + SHA-256 Signed Sponsor Order PDF.',
    tags: ['Sponsor Tier Prospectus .HTML', 'Event P&L + Signed Insertion PDF'],
    audience: 'Event Agencies · Conference Organizers · Trade-Show Exhibitors',
    defaultItems: [
      { id: 1, name: 'Title / Platinum Keynote Sponsorship Package', qty: 2, rate: 12500, cost: 2800 },
      { id: 2, name: 'Gold Exhibition Booth & VIP Lounge Package', qty: 5, rate: 5500, cost: 1200 },
      { id: 3, name: 'Custom Stage AV, LED Wall & Aftermovie Pack', qty: 1, rate: 6800, cost: 3900 }
    ]
  },
  {
    num: '18',
    id: '18_website_audit_seo_report_os',
    sku: 'V10-APP18-SEOAUDIT-WL',
    category: 'web_cro_brand',
    categoryLabel: 'SEO & WEB LEAD-GEN',
    badge: 'AGENCY FOOT-IN-DOOR',
    title: 'V10 · Website Audit & SEO Lead-Gen Report OS',
    proPrice: 149,
    wlPrice: 259,
    zipName: '18_V10_Website_Audit_SEO_LeadGen_Report_OS_Commercial.zip',
    masterPrefix: 'SEOAUD18-WL-MASTER-2026',
    image: '/og/og-ux-audit-studio.webp',
    pitch: 'Closes web redesign and SEO retainers by turning technical, Core Web Vitals, on-page SEO, and CRO leaks into an executive revenue-recovery proposal.',
    inputStep: 'Enter prospect URL, audit findings, annotated screenshots & traffic metrics.',
    engineStep: '0-100 health scorecard, lost-pipeline revenue calculator & fix-sprint quote.',
    exportStep: 'Branded .HTML Interactive Audit Report + Signed SEO/Redesign Proposal PDF.',
    tags: ['0-100 SEO/CRO Health Scorecard', 'Lost-Revenue -> Retainer Pitch'],
    audience: 'SEO Agencies · Web Design Studios · CRO Consultants',
    defaultItems: [
      { id: 1, name: 'Technical SEO, Core Web Vitals & Schema Sprint', qty: 18, rate: 135, cost: 38 },
      { id: 2, name: 'High-Intent Landing Page & CRO Overhaul', qty: 22, rate: 145, cost: 42 },
      { id: 3, name: 'Authority Content & Internal Linking Architecture', qty: 14, rate: 125, cost: 35 }
    ]
  },
  {
    num: '19',
    id: '19_social_media_calendar_approval_os',
    sku: 'V10-APP19-SOCIALCAL-WL',
    category: 'agency_ops',
    categoryLabel: 'CONTENT & APPROVAL OPS',
    badge: 'CLIENT SIGN-OFF',
    title: 'V10 · Social Media Calendar & Client Approval OS',
    proPrice: 149,
    wlPrice: 259,
    zipName: '19_V10_Social_Media_Calendar_Client_Approval_OS_Commercial.zip',
    masterPrefix: 'SOCIAL19-WL-MASTER-2026',
    image: '/og/og-ad-preflight-lab.webp',
    pitch: 'Replaces messy spreadsheets and WhatsApp threads with visual multi-channel post previews (IG, LinkedIn, TikTok, X), batch CSV import, and 1-click client sign-off.',
    inputStep: 'Upload post visuals, captions, hooks, hashtags, or bulk CSV content calendar.',
    engineStep: 'Channel feed previewer, approval status filter (Draft/Changes/Approved) & retainer tracker.',
    exportStep: 'Single-file .HTML Client Approval Calendar + SHA-256 Monthly Sign-Off PDF.',
    tags: ['Multi-Channel Visual Post Previews', '1-Click Client Batch Sign-Off'],
    audience: 'Social Media Agencies · Content Studios · Personal Brand Managers',
    defaultItems: [
      { id: 1, name: '20x Monthly Multi-Channel Visual Posts & Hooks', qty: 20, rate: 95, cost: 28 },
      { id: 2, name: '8x Short-Form Reels / TikTok Script & Edit Pack', qty: 8, rate: 165, cost: 52 },
      { id: 3, name: 'Executive LinkedIn Thought-Leadership Ghostwriting', qty: 12, rate: 120, cost: 35 }
    ]
  },
  {
    num: '20',
    id: '20_hotel_resort_revenue_os',
    sku: 'V10-APP20-HOTELREV-WL',
    category: 'hospitality_clinic',
    categoryLabel: 'HOSPITALITY & VILLAS',
    badge: 'ADR & REVPAR ENGINE',
    title: 'V10 · Hotel, Villa & Resort Revenue Yield OS',
    proPrice: 159,
    wlPrice: 279,
    zipName: '20_V10_Hotel_Resort_Revenue_OS_Commercial.zip',
    masterPrefix: 'HOTEL20-WL-MASTER-2026',
    image: '/web/villas/preview.webp',
    pitch: 'Optimizes boutique hotel and luxury villa seasonal pricing, ADR, RevPAR, direct-booking vs. OTA commission savings, and group buyout contracts.',
    inputStep: 'Enter room/villa inventory, seasonal occupancy %, ADR & OTA commission rates.',
    engineStep: 'RevPAR yield matrix, OTA fee recapture simulator & VIP group package builder.',
    exportStep: 'Signed Group/Retreat Buyout Contract PDF + .HTML Owner Yield Report.',
    tags: ['ADR / RevPAR + OTA Savings Math', 'Group Buyout Contract PDF'],
    audience: 'Boutique Hotels · Luxury Villa Managers · Hospitality Consultants',
    defaultItems: [
      { id: 1, name: 'Peak-Season Executive Suite / Villa Buyout Nights', qty: 14, rate: 1250, cost: 380 },
      { id: 2, name: 'Private Chef, Wellness & Airport Transfer Add-On', qty: 1, rate: 4200, cost: 1850 },
      { id: 3, name: 'Direct-Booking Engine & Yield Optimization Setup', qty: 1, rate: 2400, cost: 650 }
    ]
  },
  {
    num: '21',
    id: '21_client_onboarding_content_snare_os',
    sku: 'V10-APP21-ONBOARDSNARE-WL',
    category: 'agency_ops',
    categoryLabel: 'AGENCY & CLIENT OPS',
    badge: 'CONTENT SNARE ALT',
    title: 'V10 · Client Onboarding & Content Snare Intake OS',
    proPrice: 149,
    wlPrice: 259,
    zipName: '21_V10_Client_Onboarding_Content_Snare_OS_Commercial.zip',
    masterPrefix: 'SNARE21-WL-MASTER-2026',
    image: '/og/og-onboarding-validator.webp',
    pitch: 'Stops web and marketing projects stalling for weeks waiting on client logos, copy, DNS credentials, and brand assets with structured kickoff checklists.',
    inputStep: 'Choose niche intake template (Web Build, Ads, SEO, Branding) & client details.',
    engineStep: 'Asset completeness progress bar, resolution/copy validator & reminder prefill.',
    exportStep: 'Standalone .HTML Interactive Client Intake Form + Signed Kickoff Freeze PDF.',
    tags: ['Replaces ContentSnare Monthly Fees', 'Kickoff Asset Freeze + SHA-256'],
    audience: 'Web Agencies · Marketing Teams · Implementation Specialists',
    defaultItems: [
      { id: 1, name: 'Structured Brand, Copy & Asset Intake Portal', qty: 8, rate: 130, cost: 32 },
      { id: 2, name: 'Technical DNS, Analytics & Pixel Verification', qty: 6, rate: 145, cost: 40 },
      { id: 3, name: 'Kickoff Scope & Timeline Freeze Workshop', qty: 6, rate: 160, cost: 45 }
    ]
  },
  {
    num: '22',
    id: '22_fleet_telematics_os',
    sku: 'V10-APP22-FLEETOPS-WL',
    category: 'fleet_logistics',
    categoryLabel: 'FLEET & TRANSPORT OPS',
    badge: 'TCO & FUEL GUARD',
    title: 'V10 · Commercial Fleet, Fuel & Maintenance Cost OS',
    proPrice: 149,
    wlPrice: 259,
    zipName: '22_V10_Fleet_Telematics_OS_Commercial.zip',
    masterPrefix: 'FLEET22-WL-MASTER-2026',
    image: '/jets/1.webp',
    pitch: 'Tracks commercial vehicle TCO, cost-per-kilometer, preventive service schedules, fuel efficiency anomalies, and signed vehicle handover inspections.',
    inputStep: 'Import vehicle roster CSV, odometer logs, fuel spend & maintenance schedules.',
    engineStep: 'Cost-per-km benchmark, service due alerts & route profitability calculator.',
    exportStep: 'Signed Vehicle Inspection & Handover PDF + .HTML Fleet CFO Dashboard.',
    tags: ['Cost-Per-KM & Service Alerts', 'Signed Driver Handover PDF'],
    audience: 'Transport Companies · Delivery Fleets · Car Rental & Limo Operators',
    defaultItems: [
      { id: 1, name: 'Executive / Commercial Fleet Monthly Route Allocation', qty: 12, rate: 1450, cost: 820 },
      { id: 2, name: 'Preventive Maintenance & Tire/Brake Compliance', qty: 12, rate: 240, cost: 145 },
      { id: 3, name: 'Telematics Fuel-Leak Audit & Driver Scorecard', qty: 1, rate: 1600, cost: 420 }
    ]
  },
  {
    num: '23',
    id: '23_restaurant_qr_menu_pos_os',
    sku: 'V10-APP23-RESTAURANTQR-WL',
    category: 'hospitality_clinic',
    categoryLabel: 'RESTAURANTS & FINE DINING',
    badge: 'QR MENU + FOOD COST',
    title: 'V10 · Restaurant Table, Recipe Margin & QR Menu POS OS',
    proPrice: 149,
    wlPrice: 259,
    zipName: '23_V10_Restaurant_QR_Menu_POS_OS_Commercial.zip',
    masterPrefix: 'RESTO23-WL-MASTER-2026',
    image: '/web/restaurants/preview.webp',
    pitch: 'Combines a recipe food-cost % margin guard, allergen-tagged digital QR menu exporter, and private event / catering banquet quote generator.',
    inputStep: 'Add dishes, ingredient costs, prices, allergen icons & restaurant branding.',
    engineStep: 'Food-cost % target guard (22-30%), menu engineering matrix & vector QR generator.',
    exportStep: 'Zero-server Mobile .HTML QR Menu + Print Menu & Catering Quote PDF.',
    tags: ['Vector QR + Offline Mobile Menu', 'Recipe Food-Cost % Profit Guard'],
    audience: 'Restaurants · Hospitality Groups · Catering & Menu Agencies',
    defaultItems: [
      { id: 1, name: 'Multi-Language Digital QR Menu & Vector Print Pack', qty: 1, rate: 1290, cost: 280 },
      { id: 2, name: 'Full Kitchen Recipe Food-Cost & Margin Audit', qty: 1, rate: 950, cost: 240 },
      { id: 3, name: 'VIP Private Dining & Banquet Quote Configurator', qty: 1, rate: 790, cost: 190 }
    ]
  },
  {
    num: '24',
    id: '24_salon_barber_spa_booking_os',
    sku: 'V10-APP24-SALONSPA-WL',
    category: 'hospitality_clinic',
    categoryLabel: 'SALON, BARBER & SPA',
    badge: 'CHAIR YIELD & PACKAGES',
    title: 'V10 · Salon, Barber & Luxury Spa Chair-Yield Booking OS',
    proPrice: 149,
    wlPrice: 259,
    zipName: '24_V10_Salon_Barber_Spa_Booking_OS_Commercial.zip',
    masterPrefix: 'SALON24-WL-MASTER-2026',
    image: '/QRMenuPromo.webp',
    pitch: 'Maximizes salon and luxury spa revenue per chair-hour, stylist commission splits, VIP membership bundles, and zero-commission WhatsApp/web booking menus.',
    inputStep: 'Enter service menu, durations, stylist commission % & membership tiers.',
    engineStep: 'Chair-hour yield calculator, staff payout split & no-show deposit estimator.',
    exportStep: 'Standalone .HTML Client Service & Booking Menu + Staff Commission PDF.',
    tags: ['Zero-Commission Booking Menu .HTML', 'Chair-Hour Yield & Staff Split'],
    audience: 'Luxury Salons · Barbershops · Day Spas · Local Marketing Agencies',
    defaultItems: [
      { id: 1, name: 'Signature Spa / Bridal VIP Package Menu Setup', qty: 1, rate: 1100, cost: 250 },
      { id: 2, name: 'Direct Web/WhatsApp Booking Menu (0% Marketplace Fee)', qty: 1, rate: 890, cost: 190 },
      { id: 3, name: 'Stylist Commission & Chair-Utilization Model', qty: 1, rate: 650, cost: 150 }
    ]
  },
  {
    num: '25',
    id: '25_testimonial_social_proof_widget_os',
    sku: 'V10-APP25-SOCIALPROOF-WL',
    category: 'web_cro_brand',
    categoryLabel: 'CRO & SOCIAL PROOF',
    badge: 'SENJA / TRUSTPILOT ALT',
    title: 'V10 · Video/Text Testimonial & Social Proof Widget OS',
    proPrice: 149,
    wlPrice: 259,
    zipName: '25_V10_Testimonial_Social_Proof_Widget_OS_Commercial.zip',
    masterPrefix: 'PROOF25-WL-MASTER-2026',
    image: '/og/og-agency-pitch-deck.jpg',
    pitch: 'Replaces $49-$99/mo social-proof tools by curating verified client reviews, star ratings, case metrics, and exporting 1-click Wall-of-Love HTML/JS embeds.',
    inputStep: 'Import reviews via CSV/JSON or + Insert Client Data (avatars, stars, metrics).',
    engineStep: 'Wall-of-Love grid, floating toast badge & JSON-LD AggregateRating builder.',
    exportStep: 'Zero-dependency HTML/CSS/JS Embed Widget + Signed Case-Release Consent PDF.',
    tags: ['1-Click Wall-of-Love JS Embed', 'JSON-LD Star Schema + Release PDF'],
    audience: 'CRO Agencies · SaaS Founders · Course Creators · Service Businesses',
    defaultItems: [
      { id: 1, name: 'Wall-of-Love & Floating Social Proof Embed Setup', qty: 8, rate: 135, cost: 32 },
      { id: 2, name: 'Verified B2B Case-Metric & Star Schema Pack', qty: 6, rate: 140, cost: 36 },
      { id: 3, name: 'Client Testimonial Release & Licensing Sign-Off', qty: 4, rate: 125, cost: 28 }
    ]
  },
  {
    num: '26',
    id: '26_visual_design_feedback_pin_markup_os',
    sku: 'V10-APP26-PINMARKUP-WL',
    category: 'agency_ops',
    categoryLabel: 'DESIGN PROOFING & QA',
    badge: 'MARKUP.IO / PASTEL ALT',
    title: 'V10 · Visual Design Feedback & Spatial Pin Markup OS',
    proPrice: 149,
    wlPrice: 259,
    zipName: '26_V10_Visual_Design_Feedback_Pin_Markup_OS_Commercial.zip',
    masterPrefix: 'PIN26-WL-MASTER-2026',
    image: '/og/og-client-proofing-room.webp',
    pitch: 'Ends vague revision emails by letting agencies place numbered x%/y% spatial pins directly on UI designs, ads, and mockups with signed revision freeze.',
    inputStep: 'Drag-and-drop UI screens, mockups, or ad creatives into the canvas.',
    engineStep: 'Precision x%/y% pin callouts, priority status (Open/Resolved) & revision-cap guard.',
    exportStep: 'Interactive Offline .HTML Pin-Review Room + SHA-256 Revision Sign-Off PDF.',
    tags: ['Numbered x%/y% Spatial Pins', 'Revision-Cap Overage Guard'],
    audience: 'UI/UX Designers · Creative Directors · Web & Branding Studios',
    defaultItems: [
      { id: 1, name: 'UI/UX Visual Proofing & Pin-Markup Round 1-2', qty: 14, rate: 145, cost: 40 },
      { id: 2, name: 'Responsive Desktop/Mobile Design QA Pass', qty: 10, rate: 140, cost: 38 },
      { id: 3, name: 'Final Design Freeze & Master Handoff Sign-Off', qty: 6, rate: 155, cost: 42 }
    ]
  },
  {
    num: '27',
    id: '27_executive_client_reporting_retainer_roi_os',
    sku: 'V10-APP27-CLIENTREPORT-WL',
    category: 'agency_ops',
    categoryLabel: 'AGENCY & CLIENT OPS',
    badge: 'AGENCYANALYTICS ALT',
    title: 'V10 · Executive Client Reporting & Retainer ROI Studio OS',
    proPrice: 159,
    wlPrice: 269,
    zipName: '27_V10_Executive_Client_Reporting_Retainer_ROI_OS_Commercial.zip',
    masterPrefix: 'REPORT27-WL-MASTER-2026',
    image: '/og/og-retainer-roi-studio.webp',
    pitch: 'Defends monthly agency retainers by transforming Google, Meta, SEO, and CRM CSV metrics into an executive ROI deck proving net revenue lift.',
    inputStep: 'Click + Insert Client Data / Upload to import Meta/Google/CRM CSVs & retainer fee.',
    engineStep: 'ROAS, CPA, pipeline ROI multiple & retainer-renewal upsell calculator in 6 currencies.',
    exportStep: 'Standalone Offline .HTML Executive Report Deck + SHA-256 Signed A4 PDF.',
    tags: ['Replaces $150-$400/mo Report SaaS', '6-Currency ROAS + Renewal Sign-Off'],
    audience: 'Performance Marketing Agencies · SEO Retainer Teams · Account Directors',
    defaultItems: [
      { id: 1, name: 'Monthly Paid Media & Attribution Executive Deck', qty: 12, rate: 160, cost: 44 },
      { id: 2, name: 'Cross-Channel Pipeline & ROAS Lift Audit', qty: 10, rate: 165, cost: 45 },
      { id: 3, name: 'Quarterly Retainer Expansion & Budget Plan', qty: 8, rate: 175, cost: 48 }
    ]
  },
  {
    num: '28',
    id: '28_brand_guidelines_media_kit_handover_os',
    sku: 'V10-APP28-BRANDBOOK-WL',
    category: 'web_cro_brand',
    categoryLabel: 'BRANDING & DESIGN TOKENS',
    badge: 'FRONTIFY / ZEROHEIGHT ALT',
    title: 'V10 · Brand Guidelines, Media Kit & Asset Handover Studio OS',
    proPrice: 149,
    wlPrice: 259,
    zipName: '28_V10_Brand_Guidelines_Media_Kit_OS_Commercial.zip',
    masterPrefix: 'BRANDBOOK28-WL-MASTER-2026',
    image: '/og/og-brand-book-studio.webp',
    pitch: 'Packages a $3,000+ interactive Brand Bible with logo clear-space vaults, HEX/RGB/CMYK & WCAG 2.1 contrast matrices, and 1-click CSS/Tailwind tokens.',
    inputStep: 'Upload SVG/PNG logos, brand swatches, typography scale & Do/Don’t rules.',
    engineStep: 'Live HEX/RGB/HSL/CMYK converter, WCAG AA/AAA contrast matrix & IP buyout math.',
    exportStep: ':root CSS, tailwind.config.js, W3C Tokens JSON, .HTML Brand Portal & A4 PDF.',
    tags: ['WCAG 2.1 Matrix + CSS/Tailwind Tokens', 'Standalone .HTML Brand Bible'],
    audience: 'Branding Agencies · Identity Designers · Design-System Teams',
    defaultItems: [
      { id: 1, name: 'Primary/Monochrome Logo Vault & Clear-Space Rules', qty: 16, rate: 155, cost: 42 },
      { id: 2, name: 'WCAG 2.1 Color Matrix & Typography Token System', qty: 14, rate: 150, cost: 40 },
      { id: 3, name: 'Interactive .HTML Brand Portal & IP Transfer Seal', qty: 8, rate: 165, cost: 44 }
    ]
  },
  {
    num: '29',
    id: '29_interactive_product_tour_demo_builder_os',
    sku: 'V10-APP29-PRODUCTTOUR-WL',
    category: 'web_cro_brand',
    categoryLabel: 'SAAS & CRO DEMOS',
    badge: 'SUPADEMO / ARCADE ALT',
    title: 'V10 · Interactive Product Tour & Clickable Demo Builder OS',
    proPrice: 149,
    wlPrice: 259,
    zipName: '29_V10_Interactive_Product_Tour_Demo_OS_Commercial.zip',
    masterPrefix: 'TOUR29-WL-MASTER-2026',
    image: '/og/og-scroll-engine-studio.jpg',
    pitch: 'Uploads product or website screens, places pulsing x%/y% hotspot beacons with step-by-step tooltips, and exports 1-click clickable demo embeds.',
    inputStep: 'Upload product screenshots, step headlines, tooltip copy & conversion CTA URL.',
    engineStep: 'Visual x%/y% hotspot editor, spotlight dim, 60FPS guided player & funnel lift ROI.',
    exportStep: 'Zero-dependency HTML/CSS/JS Embed Snippet, offline .HTML Player & Storyboard PDF.',
    tags: ['Pulsing x%/y% Hotspot Player', '1-Click Webflow/Framer/WP Embed'],
    audience: 'SaaS Founders · Product Marketers · Web/CRO Agencies',
    defaultItems: [
      { id: 1, name: '10-Step Interactive Guided Product Tour Build', qty: 12, rate: 150, cost: 40 },
      { id: 2, name: 'Benefit-Driven Hotspot Copy & Spotlight Styling', qty: 8, rate: 145, cost: 38 },
      { id: 3, name: 'Landing-Page Embed & Trade-Show Offline .HTML', qty: 6, rate: 155, cost: 40 }
    ]
  },
  {
    num: '30',
    id: '30_visual_sitemap_wireframe_blueprint_os',
    sku: 'V10-APP30-SITEMAPWIRE-WL',
    category: 'web_cro_brand',
    categoryLabel: 'WEB ARCHITECTURE & UX',
    badge: 'RELUME / OCTOPUS ALT',
    title: 'V10 · Visual Sitemap, Wireframe & Landing Page Blueprint OS',
    proPrice: 149,
    wlPrice: 259,
    zipName: '30_V10_Visual_Sitemap_Wireframe_Blueprint_OS_Commercial.zip',
    masterPrefix: 'SITEMAP30-WL-MASTER-2026',
    image: '/og/og-ux-audit-studio.webp',
    pitch: 'Architects visual SVG website trees, stacks high-converting wireframe blocks, calculates 6-currency build quotes, and exports production HTML/Tailwind + sitemap.xml.',
    inputStep: 'Add client domain, parent/child pages, SEO meta tags & conversion wireframe blocks.',
    engineStep: '60FPS SVG sitemap tree, Desktop/Mobile wireframe preview & page-effort quote engine.',
    exportStep: 'Semantic HTML5/CSS, Tailwind JSX Skeleton, valid sitemap.xml, .HTML & Scope-Freeze PDF.',
    tags: ['HTML5 + Tailwind + sitemap.xml Export', 'SHA-256 Website Scope Freeze'],
    audience: 'Web Design Agencies · UI/UX Architects · Full-Stack Freelancers',
    defaultItems: [
      { id: 1, name: 'Visual Sitemap Architecture & SEO URL Hierarchy', qty: 10, rate: 145, cost: 38 },
      { id: 2, name: 'Conversion Wireframe Stack (Core & Funnel Pages)', qty: 18, rate: 155, cost: 42 },
      { id: 3, name: 'Semantic HTML/Tailwind Starter & Scope-Freeze Sign-Off', qty: 10, rate: 160, cost: 44 }
    ]
  }
];

// POČETAK FUNKCIJE: computeSha256Hex
async function computeSha256Hex(payloadText) {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const data = new TextEncoder().encode(payloadText);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 0x811c9dc5;
  for (let i = 0; i < payloadText.length; i += 1) {
    h ^= payloadText.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (`00000000${(h >>> 0).toString(16)}`).slice(-8).repeat(8);
}
// KRAJ FUNKCIJE: computeSha256Hex

// POČETAK FUNKCIJE: formatMoney
function formatMoney(usdAmount, currencyCode = 'USD') {
  const cfg = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const converted = Math.round(Number(usdAmount || 0) * cfg.rate);
  return `${cfg.symbol}${converted.toLocaleString('en-US')}`;
}
// KRAJ FUNKCIJE: formatMoney

// POČETAK KOMPONENTE: V10B2bSaas30Hub
export default function V10B2bSaas30Hub() {
  const [appsCatalog, setAppsCatalog] = useState(V10_B2B_30_APPS);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currency, setCurrency] = useState('USD');

  // Agency ROI Calculator [Main Hub]
  const [deliverablesPerMonth, setDeliverablesPerMonth] = useState(12);
  const [hourlyRateUsd, setHourlyRateUsd] = useState(95);

  // Modals & Active Live Studio Workspace
  const [activeStudioApp, setActiveStudioApp] = useState(null);
  const [guideModalApp, setGuideModalApp] = useState(null);
  const [licenseModalApp, setLicenseModalApp] = useState(null);
  const [intakeModalOpen, setIntakeModalOpen] = useState(false);

  // Live Studio Workspace State
  const [clientName, setClientName] = useState('Helvetia Sovereign Holdings AG');
  const [clientDomain, setClientDomain] = useState('helvetia-sovereign.ch');
  const [agencyName, setAgencyName] = useState('Visionary Factory V10');
  const [whiteLabelKey, setWhiteLabelKey] = useState('');
  const [whiteLabelActive, setWhiteLabelActive] = useState(false);
  const [rushMultiplier, setRushMultiplier] = useState(false);
  const [ipBuyoutMultiplier, setIpBuyoutMultiplier] = useState(false);
  const [lineItems, setLineItems] = useState([]);
  const [sealHash, setSealHash] = useState('');
  const [sealTimestamp, setSealTimestamp] = useState('');
  const [copiedNotice, setCopiedNotice] = useState('');

  // Intake Form Fields
  const [intakeClientInput, setIntakeClientInput] = useState('');
  const [intakeDomainInput, setIntakeDomainInput] = useState('');
  const [intakeItemName, setIntakeItemName] = useState('');
  const [intakeItemQty, setIntakeItemQty] = useState(10);
  const [intakeItemRate, setIntakeItemRate] = useState(150);

  // Signature Canvas Ref
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const [hasSignature, setHasSignature] = useState(false);
  const gridRef = useRef(null);

  // Optional sync with public/storefront_catalog_manifest.json if dropped into public/
  useEffect(() => {
    let active = true;
    fetch('/storefront_catalog_manifest.json', { cache: 'no-store' })
      .then((r) => {
        const ct = r.headers.get('content-type') || '';
        if (!r.ok || !ct.includes('application/json')) return null;
        return r.json();
      })
      .then((manifest) => {
        if (!active || !manifest) return;
        const list = Array.isArray(manifest)
          ? manifest
          : Array.isArray(manifest.apps)
            ? manifest.apps
            : [];
        if (list.length === 0) return;
        setAppsCatalog((prev) =>
          prev.map((baseApp) => {
            const found = list.find(
              (m) =>
                String(m?.sku || '').toUpperCase() === baseApp.sku ||
                String(m?.title || '').startsWith(`${baseApp.num}.`) ||
                String(m?.title || '').startsWith(`${Number(baseApp.num)}.`)
            );
            if (!found) return baseApp;
            return {
              ...baseApp,
              proPrice: Number(found.pro_price_usd || found.proPrice || baseApp.proPrice),
              wlPrice: Number(found.enterprise_price_usd || found.wlPrice || baseApp.wlPrice),
              zipName: found.zip_filename || baseApp.zipName
            };
          })
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Filtered 30 Apps
  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return appsCatalog.filter((app) => {
      const catOk = selectedCategory === 'all' || app.category === selectedCategory;
      if (!catOk) return false;
      if (!q) return true;
      const hay = `${app.num} ${app.title} ${app.categoryLabel} ${app.badge} ${app.pitch} ${app.inputStep} ${app.engineStep} ${app.exportStep} ${app.audience} ${app.tags.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [appsCatalog, selectedCategory, searchQuery]);

  // Hub ROI Math
  const monthlyHoursSaved = Math.round(deliverablesPerMonth * 4.5);
  const monthlyCostSavedUsd = monthlyHoursSaved * hourlyRateUsd;
  const netAnnualSavingsUsd = Math.max(0, monthlyCostSavedUsd * 12 - 1490);

  // Live Studio Calculations
  const studioTotals = useMemo(() => {
    const baseClient = lineItems.reduce((s, it) => s + Number(it.qty || 0) * Number(it.rate || 0), 0);
    const baseCost = lineItems.reduce((s, it) => s + Number(it.qty || 0) * Number(it.cost || 0), 0);
    const mult = 1 + (rushMultiplier ? 0.25 : 0) + (ipBuyoutMultiplier ? 0.2 : 0);
    const clientQuote = Math.round(baseClient * mult);
    const internalCost = Math.round(baseCost);
    const netProfit = Math.max(0, clientQuote - internalCost);
    const marginPct = clientQuote > 0 ? ((netProfit / clientQuote) * 100).toFixed(1) : '0.0';
    return { clientQuote, internalCost, netProfit, marginPct };
  }, [lineItems, rushMultiplier, ipBuyoutMultiplier]);

  // POČETAK FUNKCIJE: launchInteractiveStudio
  const launchInteractiveStudio = (app) => {
    setActiveStudioApp(app);
    setLineItems(app.defaultItems.map((it) => ({ ...it })));
    setRushMultiplier(false);
    setIpBuyoutMultiplier(false);
    setSealHash('');
    setSealTimestamp('');
    setHasSignature(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  // KRAJ FUNKCIJE: launchInteractiveStudio

  const getCanvasCoords = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height
    };
  };

  const startDraw = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { x, y } = getCanvasCoords(e);
    isDrawingRef.current = true;
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    setHasSignature(true);
  };

  const moveDraw = (e) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { x, y } = getCanvasCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endDraw = () => {
    isDrawingRef.current = false;
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasSignature(false);
    setSealHash('');
    setSealTimestamp('');
  };

  // POČETAK FUNKCIJE: handleSignAndSeal
  const handleSignAndSeal = async () => {
    if (!activeStudioApp) return;
    const nowIso = new Date().toISOString();
    const payload = JSON.stringify({
      sku: activeStudioApp.sku,
      clientName,
      clientDomain,
      agencyName: whiteLabelActive ? agencyName : `${agencyName} • V10`,
      currency,
      totals: studioTotals,
      items: lineItems,
      signedAt: nowIso
    });
    const digest = await computeSha256Hex(payload);
    setSealHash(digest);
    setSealTimestamp(nowIso);
  };
  // KRAJ FUNKCIJE: handleSignAndSeal

  // POČETAK FUNKCIJE: handleActivateMasterKey
  const handleActivateMasterKey = () => {
    if (!activeStudioApp) return;
    const demoKey = `${activeStudioApp.masterPrefix}-PROX`;
    const entered = whiteLabelKey.trim() || demoKey;
    setWhiteLabelKey(entered);
    setWhiteLabelActive(true);
    if (agencyName === 'Visionary Factory V10') {
      setAgencyName('Apex Sovereign Digital Agency');
    }
  };
  // KRAJ FUNKCIJE: handleActivateMasterKey

  // POČETAK FUNKCIJE: handleIntakeSubmit
  const handleIntakeSubmit = (e) => {
    e.preventDefault();
    if (intakeClientInput.trim()) setClientName(intakeClientInput.trim());
    if (intakeDomainInput.trim()) setClientDomain(intakeDomainInput.trim());
    if (intakeItemName.trim()) {
      setLineItems((prev) => [
        ...prev,
        {
          id: Date.now(),
          name: intakeItemName.trim(),
          qty: Math.max(1, Number(intakeItemQty) || 1),
          rate: Math.max(1, Number(intakeItemRate) || 100),
          cost: Math.round(Math.max(1, Number(intakeItemRate) || 100) * 0.3)
        }
      ]);
    }
    setIntakeItemName('');
    setSealHash('');
    setIntakeModalOpen(false);
  };
  // KRAJ FUNKCIJE: handleIntakeSubmit

  // POČETAK FUNKCIJE: handleCsvImport
  const handleCsvImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const rows = text.split(/\r?\n/).map((r) => r.trim()).filter(Boolean);
      const parsed = [];
      for (let i = 0; i < rows.length; i += 1) {
        if (i === 0 && /name|deliverable|item/i.test(rows[i])) continue;
        const cols = rows[i].split(',').map((c) => c.replace(/^"|"$/g, '').trim());
        if (cols[0]) {
          parsed.push({
            id: Date.now() + i,
            name: cols[0],
            qty: Number(cols[1]) || 8,
            rate: Number(cols[2]) || 145,
            cost: Number(cols[3]) || 42
          });
        }
      }
      if (parsed.length > 0) {
        setLineItems(parsed);
        setSealHash('');
        setIntakeModalOpen(false);
      }
    };
    reader.readAsText(file);
  };
  // KRAJ FUNKCIJE: handleCsvImport

  // POČETAK FUNKCIJE: handleDownloadStandaloneHtml
  const handleDownloadStandaloneHtml = () => {
    if (!activeStudioApp) return;
    const brandHeader = whiteLabelActive ? agencyName : `${agencyName} — Visionary Factory V10`;
    const cleanTitle = whiteLabelActive
      ? activeStudioApp.title.replace(/^V10\s*·\s*/i, '')
      : activeStudioApp.title;
    const rowsHtml = lineItems
      .map(
        (it) =>
          `<tr><td>${it.name}</td><td>${it.qty}</td><td>${formatMoney(it.rate, currency)}</td><td style="text-align:right;font-weight:700;">${formatMoney(it.qty * it.rate, currency)}</td></tr>`
      )
      .join('');

    const htmlDoc = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${cleanTitle} — ${clientName}</title>
<style>
  body { font-family: Inter, -apple-system, sans-serif; background: #070b14; color: #f8fafc; padding: 40px 20px; margin: 0; }
  .wrap { max-width: 880px; margin: 0 auto; background: #0f172a; border: 1px solid rgba(52,211,153,0.35); border-radius: 20px; padding: 36px; }
  .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 20px; gap: 16px; flex-wrap: wrap; }
  .pill { display: inline-block; background: rgba(16,185,129,0.18); color: #6ee7b7; padding: 4px 12px; border-radius: 999px; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; }
  h1 { margin: 10px 0 4px; font-size: 24px; }
  table { width: 100%; border-collapse: collapse; margin-top: 24px; }
  th { text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #94a3b8; border-bottom: 1px solid rgba(255,255,255,0.12); padding: 10px 8px; }
  td { padding: 13px 8px; border-bottom: 1px solid rgba(255,255,255,0.07); font-size: 14px; }
  .total { font-size: 22px; font-weight: 900; color: #34d399; text-align: right; margin-top: 22px; }
  .seal { margin-top: 24px; padding: 14px; border-radius: 12px; background: rgba(16,185,129,0.08); border: 1px solid rgba(16,185,129,0.3); font-family: monospace; font-size: 12px; word-break: break-all; }
</style>
</head>
<body>
  <div class="wrap">
    <div class="top">
      <div>
        <span class="pill">${brandHeader}</span>
        <h1>${cleanTitle}</h1>
        <div style="color:#94a3b8;font-size:13px;">Prepared for: <strong>${clientName}</strong> (${clientDomain})</div>
      </div>
      <div style="text-align:right;font-size:13px;color:#cbd5e1;">
        <div><strong>Date:</strong> ${new Date().toISOString().slice(0, 10)}</div>
        <div><strong>Currency:</strong> ${currency}</div>
      </div>
    </div>
    <table>
      <thead><tr><th>Deliverable / Scope Module</th><th>Qty / Hrs</th><th>Unit Rate</th><th style="text-align:right;">Line Total</th></tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    <div class="total">Approved Project Total: ${formatMoney(studioTotals.clientQuote, currency)}</div>
    <div class="seal">
      <strong>SHA-256 Integrity Seal:</strong> ${sealHash || 'PENDING-CLIENT-SIGNATURE'}<br/>
      <strong>Timestamp:</strong> ${sealTimestamp || new Date().toISOString()}
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeStudioApp.num}_${clientName.replace(/[^a-z0-9]+/gi, '_')}_Portal.html`;
    a.click();
    URL.revokeObjectURL(url);
  };
  // KRAJ FUNKCIJE: handleDownloadStandaloneHtml

  // POČETAK FUNKCIJE: handlePrintCorporateQuotePdf
  const handlePrintCorporateQuotePdf = (targetTitle, usdPrice, licenseLabel) => {
    const quoteNo = `V10-B2B30-${Date.now().toString().slice(-6)}`;
    const today = new Date().toISOString().slice(0, 10);
    const win = window.open('', '_blank', 'width=920,height=860');
    if (!win) return;
    win.document.write(`
      <html>
        <head>
          <title>Official Pro-Forma Quote ${quoteNo}</title>
          <style>
            body { font-family: Inter, Arial, sans-serif; padding: 40px; color: #0f172a; background: #f8fafc; }
            .box { background: #fff; border: 2px solid #0f172a; border-radius: 16px; padding: 36px; max-width: 780px; margin: 0 auto; }
            .badge { display: inline-block; background: #d1fae5; color: #065f46; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 999px; text-transform: uppercase; }
            table { width: 100%; border-collapse: collapse; margin-top: 24px; }
            th { background: #0f172a; color: #fff; padding: 11px 12px; text-align: left; font-size: 11px; text-transform: uppercase; }
            td { padding: 14px 12px; border-bottom: 1px solid #e2e8f0; font-size: 13.5px; }
          </style>
        </head>
        <body>
          <div class="box">
            <span class="badge">100% White-Label Commercial .ZIP Delivery</span>
            <h1 style="margin:10px 0 4px;font-size:22px;">VISIONARY FACTORY V10 — AI TOOLS PRO SMART</h1>
            <div style="font-size:12px;color:#475569;">https://aitoolsprosmart.com | ${OFFICIAL_EMAIL} | Quote #${quoteNo} | Date: ${today}</div>
            <table>
              <thead><tr><th>Commercial Software Package</th><th>License Tier</th><th style="text-align:right;">One-Time Total</th></tr></thead>
              <tbody>
                <tr>
                  <td><strong>${targetTitle}</strong><br/><span style="font-size:12px;color:#475569;">Includes React + Vite Source, Production dist/, + Insert Client Data Intake, 6-Currency Engine, SHA-256 Sign-Off & Standalone .HTML Export</span></td>
                  <td><strong>${licenseLabel}</strong></td>
                  <td style="text-align:right;font-weight:800;font-size:16px;">${formatMoney(usdPrice, currency)}</td>
                </tr>
              </tbody>
            </table>
            <p style="margin-top:24px;font-size:12.5px;color:#334155;line-height:1.6;">
              <strong>Instant Fulfillment:</strong> Reply to <strong>${OFFICIAL_EMAIL}</strong> or message Executive WhatsApp (<strong>+381 64 820 1496</strong>) with Quote <strong>#${quoteNo}</strong> to receive your verified commercial <code>.ZIP</code> archive and Master White-Label Key.
            </p>
          </div>
          <script>window.onload = () => window.print();</script>
        </body>
      </html>
    `);
    win.document.close();
  };
  // KRAJ FUNKCIJE: handlePrintCorporateQuotePdf

  // POČETAK FUNKCIJE: renderModals
  function renderModals() {
    return (
      <>
        {/* MODAL 1: HOW IT WORKS & ROI */}
        {guideModalApp && (
          <div
            onClick={() => setGuideModalApp(null)}
            className="fixed inset-0 z-[10060] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-3xl bg-[#0a0f1c] border border-white/15 p-6 sm:p-7 space-y-5 shadow-2xl text-left"
            >
              <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                    STUDIO #{guideModalApp.num} • {guideModalApp.sku}
                  </span>
                  <h3 className="text-xl font-black text-white mt-2">{guideModalApp.title}</h3>
                  <p className="text-xs text-zinc-400 mt-1">{guideModalApp.pitch}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setGuideModalApp(null)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl bg-black/50 border border-white/10 p-3.5">
                  <div className="text-[10px] font-black uppercase text-amber-300">1. INPUT</div>
                  <p className="text-xs text-zinc-300 mt-1 leading-relaxed">{guideModalApp.inputStep}</p>
                </div>
                <div className="rounded-2xl bg-black/50 border border-white/10 p-3.5">
                  <div className="text-[10px] font-black uppercase text-cyan-300">2. ENGINE</div>
                  <p className="text-xs text-zinc-300 mt-1 leading-relaxed">{guideModalApp.engineStep}</p>
                </div>
                <div className="rounded-2xl bg-black/50 border border-white/10 p-3.5">
                  <div className="text-[10px] font-black uppercase text-emerald-300">3. EXPORT</div>
                  <p className="text-xs text-zinc-300 mt-1 leading-relaxed">{guideModalApp.exportStep}</p>
                </div>
              </div>

              <div className="rounded-2xl bg-emerald-950/30 border border-emerald-400/30 p-4 space-y-2 text-xs">
                <div className="font-black uppercase tracking-wider text-emerald-300">
                  Verified Commercial .ZIP Deliverable ({guideModalApp.zipName})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-zinc-200">
                  <div>✓ React + Vite Source + Compiled <code>dist/</code></div>
                  <div>✓ Top-Bar <code>+ Insert Client Data / Upload</code></div>
                  <div>✓ Master Key (<code>{guideModalApp.masterPrefix}-XXXX</code>)</div>
                  <div>✓ Reseller Sub-License Key Generator</div>
                  <div>✓ 6 Currencies (USD, EUR, GBP, CHF, AED, RSD)</div>
                  <div>✓ Web Crypto SHA-256 Sign-Off + Offline .HTML</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = guideModalApp;
                    setGuideModalApp(null);
                    launchInteractiveStudio(target);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-black uppercase text-white cursor-pointer"
                >
                  Launch Interactive Preview
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = guideModalApp;
                    setGuideModalApp(null);
                    setLicenseModalApp(target);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 text-black font-black text-xs uppercase tracking-wider cursor-pointer"
                >
                  Unlock Pro ({formatMoney(guideModalApp.proPrice, currency)}) / White-Label ({formatMoney(guideModalApp.wlPrice, currency)})
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL 2: 2-COLUMN COMMERCIAL LICENSING & WHITE-LABEL */}
        {licenseModalApp && (
          <div
            onClick={() => setLicenseModalApp(null)}
            className="fixed inset-0 z-[10070] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl rounded-3xl bg-[#090d16] border border-white/15 p-6 sm:p-8 space-y-6 shadow-[0_30px_90px_rgba(0,0,0,0.95)] text-left my-auto"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[10px] font-black uppercase tracking-widest">
                    <Lock className="w-3 h-3" /> COMMERCIAL LICENSING &amp; WHITE-LABEL (.ZIP)
                  </span>
                  <h3 className="text-2xl font-black text-white mt-2">{licenseModalApp.title}</h3>
                  <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                    100% client-side, zero-server production engine. One-time commercial software license with zero recurring SaaS fees.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLicenseModalApp(null)}
                  className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-zinc-300 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* LEFT TIER: STUDIO PRO LICENSE */}
                <div className="rounded-2xl bg-[#0f1523] border border-white/15 p-5 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="text-[10px] font-black uppercase tracking-widest text-amber-300">
                      SINGLE STUDIO LICENSE
                    </div>
                    <h4 className="text-lg font-black text-white">Studio Pro License (.ZIP)</h4>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-black text-white">
                        {formatMoney(licenseModalApp.proPrice, currency)}
                      </span>
                      <span className="text-xs text-zinc-400">one-time</span>
                    </div>
                    <ul className="space-y-2 text-xs text-zinc-300 pt-2">
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                        <span>Full production <code>dist/</code> + React/Vite project archive (<code>{licenseModalApp.zipName}</code>)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                        <span><code>+ Insert Client Data / Upload</code> modal, 6-currency engine &amp; RFC-4180 CSV/JSON codec</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                        <span>Web Crypto SHA-256 sign-off, vector QR &amp; 3 A4 Print PDF templates</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                        <span>Unlimited internal agency &amp; client project exports</span>
                      </li>
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handlePrintCorporateQuotePdf(
                        licenseModalApp.title,
                        licenseModalApp.proPrice,
                        'Single Studio Pro License (.ZIP)'
                      )
                    }
                    className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-wider cursor-pointer transition shadow-lg"
                  >
                    ACQUIRE PRO LICENSE — {formatMoney(licenseModalApp.proPrice, currency)}
                  </button>
                </div>

                {/* RIGHT TIER: AGENCY WHITE-LABEL + SOURCE */}
                <div className="rounded-2xl bg-gradient-to-b from-emerald-950/50 to-[#0d1522] border-2 border-emerald-400/70 p-5 flex flex-col justify-between space-y-5 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                  <div className="space-y-3">
                    <div className="text-[10px] font-black uppercase tracking-widest text-emerald-300">
                      FULL AGENCY WHITE-LABEL + RESELLER SUB-LICENSES
                    </div>
                    <h4 className="text-lg font-black text-white">Agency White-Label + Source</h4>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-black text-white">
                        {formatMoney(licenseModalApp.wlPrice, currency)}
                      </span>
                      <span className="text-xs text-emerald-200/80">one-time</span>
                    </div>
                    <ul className="space-y-2 text-xs text-zinc-200 pt-2">
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>Master Key (<code>{licenseModalApp.masterPrefix}-XXXX</code>) stripping 100% of V10 branding from UI, <code>.HTML</code> &amp; PDFs</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>Built-in Deterministic Sub-License Generator to issue keys to your own B2B clients</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>Deploy on your own custom domain (Netlify / Vercel / Cloudflare) with your logo &amp; colors</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>BYOK AI Advisor (Gemini / OpenAI / Groq + deterministic offline fallback)</span>
                      </li>
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handlePrintCorporateQuotePdf(
                        licenseModalApp.title,
                        licenseModalApp.wlPrice,
                        'Enterprise Agency White-Label + Source (.ZIP)'
                      )
                    }
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider cursor-pointer transition shadow-lg"
                  >
                    ACQUIRE WHITE-LABEL — {formatMoney(licenseModalApp.wlPrice, currency)}
                  </button>
                </div>
              </div>

              {/* ALL-30 VAULT UPSELL + DIRECT B2B DESK */}
              <div className="rounded-2xl bg-white/[0.04] border border-amber-400/35 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-black uppercase text-amber-300">
                    Want All 30 White-Label B2B SaaS Studios (.ZIP Master Vault)?
                  </div>
                  <div className="text-xs text-zinc-300 mt-0.5">
                    Unlock all 30 commercial archives (~{formatMoney(49, currency)}/app) with Master White-Label Keys for {formatMoney(1490, currency)} one-time.
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handlePrintCorporateQuotePdf(
                        'All-30 V10 White-Label B2B SaaS Agency Vault (Apps #01–#30 .ZIP)',
                        1490,
                        'Master Agency White-Label Vault (All 30 Apps)'
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400 text-amber-200 hover:text-black border border-amber-400/50 text-xs font-black uppercase transition cursor-pointer"
                  >
                    All-30 Vault ({formatMoney(1490, currency)})
                  </button>
                  <a
                    href={`${OFFICIAL_WHATSAPP}?text=${encodeURIComponent(`Hi Goran, I want to acquire ${licenseModalApp.title} (${licenseModalApp.sku}) commercial .ZIP license.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-400 text-emerald-200 hover:text-black border border-emerald-400/50 text-xs font-black uppercase transition"
                  >
                    WhatsApp Desk
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }
  // KRAJ FUNKCIJE: renderModals

  // ==========================================================================
  // VIEW A: INTERACTIVE LIVE STUDIO WORKSPACE (WHEN USER CLICKS LAUNCH STUDIO)
  // ==========================================================================
  if (activeStudioApp) {
    const displayBrand = whiteLabelActive ? agencyName : 'V10 ENTERPRISE STUDIO';
    const displayTitle = whiteLabelActive
      ? activeStudioApp.title.replace(/^V10\s*·\s*/i, '')
      : activeStudioApp.title;

    return (
      <div className="min-h-screen bg-[#05080f] text-white pt-36 lg:pt-40 pb-24 px-3 sm:px-6">
        {/* STUDIO STICKY SUB-HEADER */}
        <div className="max-w-[1460px] mx-auto mb-5 rounded-2xl bg-[#0a0f1c]/95 border border-emerald-500/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-[0_14px_40px_rgba(0,0,0,0.65)]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setActiveStudioApp(null)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] border border-white/15 text-xs font-black uppercase tracking-wider text-white transition cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4 text-emerald-400" />
              <span>30 APPS HUB</span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                  #{activeStudioApp.num} • {displayBrand}
                </span>
                <span className="text-[10px] font-mono text-zinc-400 hidden sm:inline">
                  {activeStudioApp.zipName}
                </span>
              </div>
              <h1 className="text-sm sm:text-base font-black tracking-wide text-white truncate mt-0.5">
                {displayTitle}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIntakeClientInput(clientName);
                setIntakeDomainInput(clientDomain);
                setIntakeModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(251,191,36,0.4)] transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>+ Insert Client Data / Upload</span>
            </button>

            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              aria-label="Select Currency"
              className="px-3 py-2 rounded-xl bg-[#101729] border border-white/15 text-xs font-black text-emerald-300 outline-none cursor-pointer"
            >
              {Object.keys(CURRENCIES).map((code) => (
                <option key={code} value={code}>
                  {CURRENCIES[code].label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setGuideModalApp(activeStudioApp)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-bold text-zinc-200 transition cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-300" />
              <span>HOW IT WORKS &amp; ROI</span>
            </button>

            <button
              type="button"
              onClick={() => setLicenseModalApp(activeStudioApp)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider shadow-[0_0_24px_rgba(16,185,129,0.5)] transition cursor-pointer"
            >
              <Unlock className="w-3.5 h-3.5" />
              <span>UNLOCK PRO / WHITE-LABEL</span>
            </button>
          </div>
        </div>

        <div className="max-w-[1460px] mx-auto space-y-5">
          {/* 3-STEP WORKFLOW STRIP */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-left">
            {[
              { step: 'Step 1 · Client Intake', desc: activeStudioApp.inputStep },
              { step: 'Step 2 · 6-Currency & Margin Engine', desc: activeStudioApp.engineStep },
              { step: 'Step 3 · SHA-256 Seal & Offline Export', desc: activeStudioApp.exportStep }
            ].map((st, idx) => (
              <div
                key={st.step}
                className="rounded-2xl bg-[#0b111e] border border-white/10 p-3.5 flex items-start gap-3"
              >
                <span className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-black text-xs flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <div>
                  <div className="text-xs font-black uppercase tracking-wider text-white">{st.step}</div>
                  <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">{st.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* WHITE-LABEL AGENCY TEST BAR + BLANK / RESTORE CONTROLS */}
          <div className="rounded-2xl bg-[#0b101d] border border-amber-400/30 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[11px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                <span>White-Label Master Key Preview:</span>
              </span>
              <input
                type="text"
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                placeholder="Your Agency Name"
                className="px-3 py-1.5 rounded-xl bg-black/60 border border-white/15 text-xs font-bold text-white outline-none focus:border-amber-400"
              />
              <input
                type="text"
                value={whiteLabelKey}
                onChange={(e) => setWhiteLabelKey(e.target.value)}
                placeholder={`${activeStudioApp.masterPrefix}-XXXX`}
                className="px-3 py-1.5 rounded-xl bg-black/60 border border-white/15 text-xs font-mono text-emerald-300 outline-none focus:border-emerald-400 w-56"
              />
              <button
                type="button"
                onClick={handleActivateMasterKey}
                className="px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400 text-amber-200 hover:text-black border border-amber-400/50 text-[11px] font-black uppercase tracking-wider transition cursor-pointer"
              >
                {whiteLabelActive ? '✓ 100% V10 Stripped' : 'Test 100% White-Label'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setLineItems([]);
                  setClientName('New Client Workspace');
                  setClientDomain('client-domain.com');
                  setSealHash('');
                }}
                className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-red-500/20 border border-white/10 hover:border-red-400/40 text-[11px] font-bold text-zinc-300 hover:text-red-200 transition cursor-pointer"
              >
                Clear Demo / Start Blank
              </button>
              <button
                type="button"
                onClick={() => {
                  setLineItems(activeStudioApp.defaultItems.map((it) => ({ ...it })));
                  setClientName('Helvetia Sovereign Holdings AG');
                  setClientDomain('helvetia-sovereign.ch');
                  setSealHash('');
                }}
                className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-emerald-500/20 border border-white/10 text-[11px] font-bold text-emerald-300 transition cursor-pointer"
              >
                Restore Sample Data
              </button>
            </div>
          </div>

          {/* 4 LIVE KPI CARDS + DIRECT EXPORTERS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 text-left">
            <div className="rounded-2xl bg-[#0b111e] border border-white/10 p-4">
              <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                CLIENT QUOTE TOTAL
              </div>
              <div className="text-2xl sm:text-3xl font-black text-white mt-1">
                {formatMoney(studioTotals.clientQuote, currency)}
              </div>
              <div className="text-[11px] text-zinc-400 mt-1">6-Currency Live Conversion</div>
            </div>

            <div className="rounded-2xl bg-[#0b111e] border border-emerald-500/30 p-4">
              <div className="text-[10px] font-black uppercase tracking-widest text-emerald-300">
                TRUE NET MARGIN
              </div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-400 mt-1">
                {studioTotals.marginPct}%
              </div>
              <div className="text-[11px] text-emerald-300/80 mt-1">Protected Agency Profit Guard</div>
            </div>

            <div className="rounded-2xl bg-[#0b111e] border border-white/10 p-4">
              <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                AGENCY NET PROFIT
              </div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-300 mt-1">
                {formatMoney(studioTotals.netProfit, currency)}
              </div>
              <div className="text-[11px] text-zinc-400 mt-1">After Internal Delivery Cost</div>
            </div>

            <div className="rounded-2xl bg-[#0b111e] border border-white/10 p-4">
              <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                INTERNAL DELIVERY COST
              </div>
              <div className="text-2xl sm:text-3xl font-black text-zinc-200 mt-1">
                {formatMoney(studioTotals.internalCost, currency)}
              </div>
              <div className="text-[11px] text-zinc-500 mt-1">Hidden From Client Export</div>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-amber-500/15 via-[#0e1526] to-emerald-500/15 border border-amber-400/40 p-4 flex flex-col justify-between gap-2">
              <button
                type="button"
                onClick={handleDownloadStandaloneHtml}
                className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-300 to-amber-400 hover:brightness-110 text-black font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Export Offline .HTML</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  handlePrintCorporateQuotePdf(
                    `${displayTitle} — ${clientName}`,
                    studioTotals.clientQuote,
                    'Client Deliverable Scope & Sign-Off'
                  )
                }
                className="w-full py-2 px-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Export A4 PDF Dossier</span>
              </button>
            </div>
          </div>

          {/* 2-COLUMN WORKSPACE: LEFT DELIVERABLE MATRIX | RIGHT DOSSIER & SHA-256 CANVAS E-SIGN */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-left">
            <div className="lg:col-span-7 rounded-2xl bg-[#0a0f1c] border border-white/10 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <h2 className="text-sm font-black uppercase tracking-wider text-white">
                    Interactive Scope, Deliverables &amp; Margin Matrix
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Edit quantities, billable rates, or internal team costs — internal costs stay hidden on client exports.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setLineItems((prev) => [
                      ...prev,
                      { id: Date.now(), name: 'Custom Client Deliverable Module', qty: 8, rate: 150, cost: 42 }
                    ])
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-400 text-emerald-300 hover:text-black border border-emerald-400/40 text-xs font-black uppercase cursor-pointer transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Row</span>
                </button>
              </div>

              {lineItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 p-8 text-center space-y-2">
                  <p className="text-sm font-bold text-zinc-300">Blank Workspace Active</p>
                  <p className="text-xs text-zinc-400">
                    Click &ldquo;+ Insert Client Data / Upload&rdquo; in the top bar or &ldquo;Add Row&rdquo; to enter your own client project.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {lineItems.map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-12 gap-2 items-center rounded-xl bg-black/45 border border-white/10 p-2.5"
                    >
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) =>
                          setLineItems((prev) =>
                            prev.map((x) => (x.id === item.id ? { ...x, name: e.target.value } : x))
                          )
                        }
                        className="col-span-12 sm:col-span-5 bg-white/[0.04] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white outline-none focus:border-emerald-400"
                      />
                      <div className="col-span-4 sm:col-span-2">
                        <label className="text-[9px] uppercase text-zinc-500 block">Qty/Hrs</label>
                        <input
                          type="number"
                          min="1"
                          value={item.qty}
                          onChange={(e) =>
                            setLineItems((prev) =>
                              prev.map((x) => (x.id === item.id ? { ...x, qty: Number(e.target.value) } : x))
                            )
                          }
                          className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-2 py-1 text-xs font-mono text-white outline-none"
                        />
                      </div>
                      <div className="col-span-4 sm:col-span-2">
                        <label className="text-[9px] uppercase text-zinc-500 block">Rate ($)</label>
                        <input
                          type="number"
                          min="1"
                          value={item.rate}
                          onChange={(e) =>
                            setLineItems((prev) =>
                              prev.map((x) => (x.id === item.id ? { ...x, rate: Number(e.target.value) } : x))
                            )
                          }
                          className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-2 py-1 text-xs font-mono text-emerald-300 outline-none"
                        />
                      </div>
                      <div className="col-span-3 sm:col-span-2 text-right">
                        <label className="text-[9px] uppercase text-zinc-500 block">Total</label>
                        <span className="text-xs font-black text-white">
                          {formatMoney(item.qty * item.rate, currency)}
                        </span>
                      </div>
                      <div className="col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setLineItems((prev) => prev.filter((x) => x.id !== item.id))}
                          aria-label="Remove row"
                          className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRushMultiplier((v) => !v)}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    rushMultiplier
                      ? 'bg-amber-400/15 border-amber-400 text-white'
                      : 'bg-black/40 border-white/10 text-zinc-300 hover:border-white/25'
                  }`}
                >
                  <div className="text-xs font-black uppercase flex items-center justify-between">
                    <span>Rush Priority Delivery (+25%)</span>
                    <span className="text-amber-300">{rushMultiplier ? 'ACTIVE' : 'OFF'}</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-1">
                    48–72h accelerated sprint &amp; weekend deployment allocation.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setIpBuyoutMultiplier((v) => !v)}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    ipBuyoutMultiplier
                      ? 'bg-emerald-500/15 border-emerald-400 text-white'
                      : 'bg-black/40 border-white/10 text-zinc-300 hover:border-white/25'
                  }`}
                >
                  <div className="text-xs font-black uppercase flex items-center justify-between">
                    <span>Full Source &amp; IP Buyout (+20%)</span>
                    <span className="text-emerald-300">{ipBuyoutMultiplier ? 'ACTIVE' : 'OFF'}</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Editable master files &amp; perpetual worldwide commercial rights.
                  </p>
                </button>
              </div>

              <div className="rounded-xl bg-black/45 border border-white/10 p-3.5 space-y-2">
                <div className="text-[10px] font-black uppercase tracking-widest text-emerald-300">
                  50 / 30 / 20 Milestone Payment Schedule
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/10">
                    <div className="text-zinc-400 text-[10px]">50% Kickoff Deposit</div>
                    <div className="font-black text-white mt-0.5">
                      {formatMoney(studioTotals.clientQuote * 0.5, currency)}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/10">
                    <div className="text-zinc-400 text-[10px]">30% Staging Approval</div>
                    <div className="font-black text-white mt-0.5">
                      {formatMoney(studioTotals.clientQuote * 0.3, currency)}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/10">
                    <div className="text-zinc-400 text-[10px]">20% Final Handover</div>
                    <div className="font-black text-white mt-0.5">
                      {formatMoney(studioTotals.clientQuote * 0.2, currency)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-[#0a0f1c] border border-white/10 p-5 space-y-4">
              <div className="border-b border-white/10 pb-3">
                <h2 className="text-sm font-black uppercase tracking-wider text-white">
                  Client Sign-Off &amp; Web Crypto SHA-256 Seal
                </h2>
                <p className="text-xs text-zinc-400">
                  Included in every commercial .ZIP package — locks scope before production starts.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400">
                    Client Entity
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs font-bold text-white outline-none focus:border-emerald-400"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400">
                    Target Domain / Ref
                  </label>
                  <input
                    type="text"
                    value={clientDomain}
                    onChange={(e) => setClientDomain(e.target.value)}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs font-mono text-zinc-200 outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                    Draw Handwritten Approval Signature
                  </span>
                  <button
                    type="button"
                    onClick={clearSignature}
                    className="text-[10px] font-bold text-zinc-400 hover:text-white cursor-pointer"
                  >
                    Clear Pad
                  </button>
                </div>
                <canvas
                  ref={canvasRef}
                  width={460}
                  height={130}
                  onMouseDown={startDraw}
                  onMouseMove={moveDraw}
                  onMouseUp={endDraw}
                  onMouseLeave={endDraw}
                  onTouchStart={startDraw}
                  onTouchMove={moveDraw}
                  onTouchEnd={endDraw}
                  className="w-full h-32 rounded-xl bg-[#050811] border-2 border-dashed border-emerald-500/40 cursor-crosshair touch-none"
                />
              </div>

              <button
                type="button"
                onClick={handleSignAndSeal}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(16,185,129,0.4)] cursor-pointer transition"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {hasSignature ? 'Sign & Generate SHA-256 Cryptographic Seal' : 'Generate SHA-256 Scope Seal'}
                </span>
              </button>

              {sealHash && (
                <div className="rounded-xl bg-emerald-950/40 border border-emerald-400/50 p-3.5 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-black uppercase text-emerald-300">
                    <span>✓ SHA-256 INTEGRITY SEAL VERIFIED</span>
                    <span>{sealTimestamp.slice(0, 19)}Z</span>
                  </div>
                  <div className="font-mono text-[11px] text-emerald-100 break-all">{sealHash}</div>
                </div>
              )}

              <div className="rounded-xl bg-gradient-to-br from-amber-500/15 via-black/60 to-emerald-500/15 border border-amber-400/40 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                    Own This Complete Standalone .ZIP App
                  </span>
                  <span className="text-xs font-black text-emerald-300">
                    {formatMoney(activeStudioApp.proPrice, currency)} Pro / {formatMoney(activeStudioApp.wlPrice, currency)} WL
                  </span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Includes full React + Vite source, compiled <code>dist/</code>, ESLint 0-warning build, Master White-Label Key &amp; Reseller Sub-License Generator.
                </p>
                <button
                  type="button"
                  onClick={() => setLicenseModalApp(activeStudioApp)}
                  className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-wider cursor-pointer transition"
                >
                  Acquire Commercial .ZIP License →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* INTAKE MODAL */}
        {intakeModalOpen && (
          <div className="fixed inset-0 z-[10050] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="w-full max-w-lg rounded-2xl bg-[#0b101d] border border-amber-400/50 p-6 space-y-4 shadow-2xl text-left">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-base font-black uppercase tracking-wider text-amber-300">
                  + Insert Client Data / Bulk CSV Upload
                </h3>
                <button
                  type="button"
                  onClick={() => setIntakeModalOpen(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleIntakeSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-black uppercase text-zinc-400">Client Name</label>
                    <input
                      type="text"
                      value={intakeClientInput}
                      onChange={(e) => setIntakeClientInput(e.target.value)}
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-zinc-400">Client Domain</label>
                    <input
                      type="text"
                      value={intakeDomainInput}
                      onChange={(e) => setIntakeDomainInput(e.target.value)}
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-12 gap-2">
                  <div className="col-span-6">
                    <label className="text-[10px] font-black uppercase text-zinc-400">New Deliverable / Item</label>
                    <input
                      type="text"
                      value={intakeItemName}
                      onChange={(e) => setIntakeItemName(e.target.value)}
                      placeholder="e.g., Custom Webflow / API Sprint"
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white outline-none"
                    />
                  </div>
                  <div className="col-span-3">
                    <label className="text-[10px] font-black uppercase text-zinc-400">Qty / Hrs</label>
                    <input
                      type="number"
                      value={intakeItemQty}
                      onChange={(e) => setIntakeItemQty(e.target.value)}
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white outline-none"
                    />
                  </div>
                  <div className="col-span-3">
                    <label className="text-[10px] font-black uppercase text-zinc-400">Rate ($)</label>
                    <input
                      type="number"
                      value={intakeItemRate}
                      onChange={(e) => setIntakeItemRate(e.target.value)}
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white outline-none"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-dashed border-emerald-400/40 bg-emerald-950/20 p-3.5 text-center">
                  <label className="text-xs font-bold text-emerald-300 cursor-pointer block">
                    <Upload className="w-4 h-4 inline mr-1.5" />
                    <span>Or Upload RFC-4180 CSV Schedule (Name, Qty, Rate, Cost)</span>
                    <input type="file" accept=".csv" onChange={handleCsvImport} className="hidden" />
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIntakeModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold text-zinc-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase cursor-pointer"
                  >
                    Apply to Workspace
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {renderModals()}
      </div>
    );
  }

  // ==========================================================================
  // VIEW B: MAIN 30-APP STOREFRONT HUB
  // ==========================================================================
  return (
    <div className="min-h-screen bg-[#05080f] text-white pt-36 lg:pt-40 pb-24 px-3 sm:px-6">
      <div className="max-w-[1440px] mx-auto space-y-8">
        {/* TOP SUB-BAR */}
        <div className="rounded-2xl bg-[#090e1a]/90 border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] font-black uppercase tracking-widest text-zinc-200">
              V10 WHITE-LABEL B2B SAAS FACTORY • 30 ZERO-SERVER COMMERCIAL .ZIP APPLICATIONS
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              aria-label="Currency selector"
              className="px-3 py-1.5 rounded-xl bg-black/70 border border-white/15 text-xs font-black text-emerald-300 outline-none cursor-pointer"
            >
              {Object.keys(CURRENCIES).map((c) => (
                <option key={c} value={c}>
                  {CURRENCIES[c].label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() =>
                handlePrintCorporateQuotePdf(
                  'All-30 V10 White-Label B2B SaaS Agency Vault (Apps #01–#30 .ZIP)',
                  1490,
                  'Master Agency White-Label Vault'
                )
              }
              className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_20px_rgba(16,185,129,0.45)]"
            >
              UNLOCK ALL-30 VAULT
            </button>
          </div>
        </div>

        {/* HERO HEADER */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-3xl text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-950/70 border border-emerald-400/50 text-emerald-300 text-[10.5px] font-black uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              <span>30 ZERO-SERVER B2B PRODUCTION &amp; AGENCY OPS SAAS PACKAGES (.ZIP)</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.08] text-white">
              Zero-Install B2B White-Label{' '}
              <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300 bg-clip-text text-transparent">
                SaaS App Store
              </span>
            </h1>
            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
              Test any of our <strong>30 commercial White-Label B2B SaaS applications</strong> right in your browser with pre-loaded demo data, <code>+ Insert Client Data / Upload</code> intake, 6-currency financial logic, Web Crypto SHA-256 sign-off, standalone offline <code>.HTML</code> exports, and zero monthly cloud API cost.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() =>
                handlePrintCorporateQuotePdf(
                  'All-30 V10 White-Label B2B SaaS Agency Vault (Apps #01–#30 .ZIP)',
                  1490,
                  'All-30 White-Label Agency Vault'
                )
              }
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider shadow-[0_0_25px_rgba(245,158,11,0.45)] cursor-pointer"
            >
              ALL-30 SUITE PASS — {formatMoney(1490, currency)}
            </button>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(OFFICIAL_EMAIL);
                setCopiedNotice('Copied!');
                setTimeout(() => setCopiedNotice(''), 2000);
              }}
              className="px-4 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-mono font-bold text-zinc-200 flex items-center gap-2 cursor-pointer"
            >
              <Mail className="w-4 h-4 text-cyan-300" />
              <span>{copiedNotice || OFFICIAL_EMAIL}</span>
            </button>
          </div>
        </div>

        {/* 3 OPTION CARDS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-left">
          <div className="rounded-2xl bg-[#0a0f1c] border border-emerald-500/35 p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                OPTION A • TRY FREE NOW
              </span>
              <h3 className="text-lg font-black text-white">Free Instant Live Test</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Open any of the 30 studios with pre-loaded B2B demo data, test <code>+ Insert Client Data / Upload</code>, switch across 6 currencies, and verify SHA-256 &amp; offline <code>.HTML</code> exports before spending a dollar.
              </p>
            </div>
            <button
              type="button"
              onClick={() => gridRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="w-full py-2.5 rounded-xl bg-white/[0.07] hover:bg-emerald-500/20 border border-emerald-400/40 text-xs font-black uppercase tracking-wider text-emerald-200 transition cursor-pointer"
            >
              TEST ANY OF 30 STUDIOS FREE →
            </button>
          </div>

          <div className="rounded-2xl bg-[#0a0f1c] border border-amber-400/40 p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-300">
                  OPTION B • SINGLE STUDIO .ZIP
                </span>
                <span className="text-[10px] font-black px-2 py-0.5 rounded bg-amber-400/15 text-amber-300">
                  {formatMoney(149, currency)} – {formatMoney(289, currency)}
                </span>
              </div>
              <h3 className="text-lg font-black text-white">Single Studio Commercial .ZIP</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Buy just one B2B SaaS OS with perpetual commercial rights: Studio Pro (<code>{formatMoney(149, currency)}–{formatMoney(169, currency)}</code>) or Full Agency White-Label + React/Vite Source + Sub-License Generator (<code>{formatMoney(259, currency)}–{formatMoney(289, currency)}</code>).
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => gridRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="py-2.5 rounded-xl bg-amber-400/20 hover:bg-amber-400 text-amber-200 hover:text-black border border-amber-400/50 text-[11px] font-black uppercase transition cursor-pointer"
              >
                PICK A STUDIO
              </button>
              <button
                type="button"
                onClick={() => {
                  window.dispatchEvent(
                    new CustomEvent('v10-open-hermes-calculator', {
                      detail: { serviceId: 'b2b_saas_30_suite' }
                    })
                  );
                }}
                className="py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-[11px] font-black uppercase text-white transition cursor-pointer"
              >
                QUOTE &amp; INVOICE
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-emerald-950/60 via-[#0b1320] to-amber-950/40 border-2 border-emerald-400/70 p-5 flex flex-col justify-between space-y-4 shadow-[0_0_32px_rgba(16,185,129,0.2)]">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-300">
                  OPTION C • BEST FOR AGENCIES
                </span>
                <span className="text-[10px] font-black px-2 py-0.5 rounded bg-emerald-400 text-black">
                  ~{formatMoney(49, currency)} / APP
                </span>
              </div>
              <h3 className="text-lg font-black text-white">All-30 White-Label Agency Vault</h3>
              <p className="text-xs text-zinc-200 leading-relaxed">
                Unlock all 30 standalone commercial <code>.ZIP</code> applications, Master Keys stripping 100% of V10 branding, and unlimited client deployments under your own agency domain &amp; logo.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  handlePrintCorporateQuotePdf(
                    'All-30 V10 White-Label Agency Monthly Pass',
                    199,
                    'Monthly All-Access Agency Pass'
                  )
                }
                className="py-2.5 rounded-xl bg-black/50 hover:bg-white/10 border border-white/20 text-[11px] font-black uppercase text-white transition cursor-pointer"
              >
                {formatMoney(199, currency)}/MO PASS
              </button>
              <button
                type="button"
                onClick={() =>
                  handlePrintCorporateQuotePdf(
                    'All-30 V10 White-Label B2B SaaS Master Vault (One-Time Buyout)',
                    1490,
                    'All-30 Commercial .ZIP Master Vault'
                  )
                }
                className="py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 hover:brightness-110 text-black text-[11px] font-black uppercase transition cursor-pointer shadow"
              >
                {formatMoney(1490, currency)} VAULT
              </button>
            </div>
          </div>
        </div>

        {/* B2B AGENCY ROI CALCULATOR & PROCUREMENT QUOTE */}
        <div className="rounded-3xl bg-gradient-to-r from-[#11131c] via-[#0b111d] to-[#0c1618] border border-amber-400/40 p-6 space-y-5 text-left shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-300">
                B2B AGENCY ROI CALCULATOR &amp; PROCUREMENT QUOTE
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                Calculate Your Agency Savings vs. {formatMoney(1490, currency)} All-30 White-Label Vault
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Model monthly billable hours recovered &amp; third-party SaaS subscriptions replaced across all 30 zero-server studios.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                handlePrintCorporateQuotePdf(
                  `All-30 V10 White-Label B2B SaaS Vault (Est. Annual Agency Savings: ${formatMoney(netAnnualSavingsUsd, currency)})`,
                  1490,
                  'Corporate Procurement Pro-Forma Quote'
                )
              }
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-300 to-amber-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow"
            >
              <FileText className="w-4 h-4" />
              <span>DOWNLOAD OFFICIAL CORPORATE QUOTE (PDF)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-zinc-300">Client Projects &amp; Deliverables / Month</span>
                  <span className="font-mono text-amber-300">{deliverablesPerMonth} / mo</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="50"
                  value={deliverablesPerMonth}
                  onChange={(e) => setDeliverablesPerMonth(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-zinc-300">Agency Billable Hourly Rate</span>
                  <span className="font-mono text-emerald-300">{formatMoney(hourlyRateUsd, currency)} / hr</span>
                </div>
                <input
                  type="range"
                  min="35"
                  max="250"
                  step="5"
                  value={hourlyRateUsd}
                  onChange={(e) => setHourlyRateUsd(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl bg-black/50 border border-white/10 p-4">
                <div className="text-[10px] font-black uppercase text-zinc-400">MONTHLY HOURS SAVED</div>
                <div className="text-2xl font-black text-white mt-1">{monthlyHoursSaved}h</div>
                <div className="text-[11px] text-zinc-500 mt-0.5">Automated Scope, QA &amp; Decks</div>
              </div>
              <div className="rounded-2xl bg-black/50 border border-white/10 p-4">
                <div className="text-[10px] font-black uppercase text-zinc-400">MONTHLY COST SAVED</div>
                <div className="text-2xl font-black text-emerald-300 mt-1">
                  {formatMoney(monthlyCostSavedUsd, currency)}
                </div>
                <div className="text-[11px] text-zinc-500 mt-0.5">Billable Capacity Recovered</div>
              </div>
              <div className="rounded-2xl bg-emerald-950/40 border border-emerald-400/50 p-4">
                <div className="text-[10px] font-black uppercase text-emerald-300">NET ANNUAL SAVINGS</div>
                <div className="text-2xl font-black text-emerald-400 mt-1">
                  {formatMoney(netAnnualSavingsUsd, currency)}
                </div>
                <div className="text-[11px] text-emerald-200/80 mt-0.5">After One-Time Vault Buyout</div>
              </div>
            </div>
          </div>
        </div>

        {/* SEARCH BAR + QUICK PROBLEM CHIPS + CATEGORY TABS */}
        <div ref={gridRef} className="space-y-3.5 pt-2">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-2xl bg-[#0a0f1c] border border-white/15 px-4 py-3">
            <div className="flex items-center gap-2.5 flex-1">
              <Search className="w-4 h-4 text-zinc-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder='Quick Problem-Finder: search all 30 B2B SaaS apps (e.g. "sitemap", "product tour", "brand", "ROI", "SEO", "contract", "clinic", "QR")...'
                className="w-full bg-transparent text-xs sm:text-sm text-white placeholder-zinc-500 outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs text-zinc-400 hover:text-white cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="text-xs font-bold text-zinc-400 shrink-0">
              Showing <span className="text-emerald-400 font-black">{filteredApps.length}</span> of 30 Studios • 100% White-Label .ZIP
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mr-1">
              SOLVE A BOTTLENECK:
            </span>
            {QUICK_PROBLEM_CHIPS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery(chip.query);
                }}
                className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-400/50 text-[10.5px] font-black uppercase tracking-wider text-zinc-300 hover:text-emerald-200 transition cursor-pointer"
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {CATEGORIES.map((cat) => {
              const count =
                cat.id === 'all'
                  ? appsCatalog.length
                  : appsCatalog.filter((a) => a.category === cat.id).length;
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-full border text-[11px] font-black uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 ${
                    active
                      ? 'bg-emerald-400 border-emerald-200 text-black shadow-[0_0_20px_rgba(16,185,129,0.5)]'
                      : 'bg-[#0b101d] border-white/15 text-zinc-300 hover:border-emerald-400/50 hover:text-white'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[9.5px] ${
                      active ? 'bg-black text-emerald-300' : 'bg-white/10 text-zinc-300'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-COLUMN GRID OF ALL 30 WHITE-LABEL B2B SAAS CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 text-left">
          {filteredApps.map((app) => (
            <div
              key={app.id}
              id={`app-${app.num}`}
              className="group rounded-3xl bg-[#0a0f1c] border border-white/[0.1] hover:border-emerald-400/60 overflow-hidden flex flex-col justify-between shadow-[0_18px_50px_rgba(0,0,0,0.65)] hover:shadow-[0_20px_60px_rgba(16,185,129,0.18)] transition-all duration-300"
            >
              <div>
                <div
                  onClick={() => launchInteractiveStudio(app)}
                  className="relative h-48 w-full overflow-hidden bg-[#060912] cursor-pointer"
                >
                  <img
                    src={app.image}
                    alt={app.title}
                    loading="lazy"
                    onError={(e) => {
                      if (e.currentTarget.getAttribute('data-fb') !== '1') {
                        e.currentTarget.setAttribute('data-fb', '1');
                        e.currentTarget.src = DEFAULT_THUMB;
                      }
                    }}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 opacity-85 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f1c] via-[#0a0f1c]/35 to-black/30" />

                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md border border-white/15 text-[9.5px] font-black uppercase tracking-wider text-zinc-200 truncate">
                      {app.categoryLabel}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-400 text-black text-[9.5px] font-black uppercase tracking-wider shrink-0 shadow">
                      #{app.num} • {app.badge}
                    </span>
                  </div>

                  <div className="absolute bottom-3 right-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLicenseModalApp(app);
                      }}
                      className="px-3 py-1 rounded-full bg-black/85 hover:bg-amber-400 text-amber-300 hover:text-black border border-amber-400/50 text-[10.5px] font-black tracking-wide transition cursor-pointer shadow-md"
                    >
                      {formatMoney(app.proPrice, currency)} Pro / {formatMoney(app.wlPrice, currency)} White-Label
                    </button>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  <div>
                    <h3 className="text-base sm:text-[17px] font-black text-white leading-snug group-hover:text-emerald-300 transition-colors">
                      * {app.title}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed line-clamp-3">
                      {app.pitch}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-2xl bg-black/45 border border-white/[0.07] p-2.5">
                    <div className="space-y-1">
                      <div className="text-[9px] font-black uppercase tracking-wider text-amber-300">
                        1. INPUT
                      </div>
                      <p className="text-[10px] text-zinc-400 leading-snug line-clamp-3">
                        {app.inputStep}
                      </p>
                    </div>
                    <div className="space-y-1 border-x border-white/[0.07] px-2">
                      <div className="text-[9px] font-black uppercase tracking-wider text-cyan-300">
                        2. ENGINE
                      </div>
                      <p className="text-[10px] text-zinc-400 leading-snug line-clamp-3">
                        {app.engineStep}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <div className="text-[9px] font-black uppercase tracking-wider text-emerald-300">
                        3. EXPORT
                      </div>
                      <p className="text-[10px] text-zinc-400 leading-snug line-clamp-3">
                        {app.exportStep}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      {app.tags.map((tg) => (
                        <span
                          key={tg}
                          className="px-2.5 py-0.5 rounded-md bg-white/[0.04] border border-white/10 text-[10px] font-bold text-zinc-300"
                        >
                          {tg}
                        </span>
                      ))}
                      <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-400/30 text-[10px] font-bold text-emerald-300">
                        + Insert Client Data
                      </span>
                    </div>
                    <div className="text-[10.5px] text-zinc-500 truncate">
                      <strong className="text-zinc-400">FOR:</strong> {app.audience}
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5 pt-1 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setGuideModalApp(app)}
                  className="py-2.5 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/15 text-[11px] font-black uppercase tracking-wider text-zinc-200 transition cursor-pointer"
                >
                  HOW IT WORKS &amp; ROI
                </button>
                <button
                  type="button"
                  onClick={() => launchInteractiveStudio(app)}
                  className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 hover:brightness-110 text-black text-[11px] font-black uppercase tracking-wider shadow-[0_0_20px_rgba(16,185,129,0.35)] transition cursor-pointer flex items-center justify-center gap-1"
                >
                  <span>LAUNCH LIVE STUDIO</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {renderModals()}
    </div>
  );
}
// KRAJ KOMPONENTE: V10B2bSaas30Hub
// KRAJ FAJLA: src/V10B2bSaas30Hub.jsx
