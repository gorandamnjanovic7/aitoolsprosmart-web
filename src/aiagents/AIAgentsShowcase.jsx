// ============================================================================
// FILE: src/aiagents/AIAgentsShowcase.jsx (DEO 1 OD 7)
// ROUTE: /ai-agents
// ============================================================================
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { V10SeoHelmet } from '../seo/V10SeoHelmet';
import {
  Bot, Briefcase, Cpu, Zap, Sparkles, Award,
  Terminal, Clapperboard, Code, ShieldCheck,
  Image as ImageIcon, X, Megaphone, Users,
  Mail, Search, Globe, LineChart, MessageCircle, Phone, FileText, CheckCircle,
  ShoppingCart, RefreshCw, MessageSquare, Instagram, Receipt, PenTool,
  Database, PhoneCall, Headphones, Building, Lock, KeyRound, Copy, Download,
  Flame, Rocket, Calculator, Crosshair, Calendar, BookOpen, Languages, HelpCircle,
  BellRing, Send, Smartphone, Wrench, Sliders, Clock, Anchor, ArrowRight, Layers, Crown
} from 'lucide-react';

import { auth, db } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, where, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import {
  isV10AdminUser,
  useV10AntiTheftShield,
  V10AdminDownloadBtn
} from '../dodatno/V10AdminMediaGuard';
import V10HermesHunterModal from '../dodatno/V10HermesHunterModal';
import V10WhiteLabelConciergeShowcase from './V10WhiteLabelConciergeShowcase';
import V10AgentSetupGuideModal from './V10AgentSetupGuideModal';
import LoginRequiredModal from '../LoginRequiredModal';
import V8SecureCheckout from '../V8SecureCheckout';
import { PENDING_CHECKOUT_REDIRECT_KEY } from '../utils/v10Auth';
import { lookupProtectedVaultUrl } from '../utils/v10DeliveryResolver';

const priorityFlagshipSystems = [
  {
    id: 'priority-hermes-hunter',
    badge: '⚡ NEW NOUS HERMES 3 CLIENT HUNTER',
    roiTag: '86 NA + EU Hubs • Zero Junk Domains',
    name: 'Hermes Autonomous B2B Client Hunter (NA + Tier-1 EU)',
    shortDesc: 'Railway n8n + Jina Deep Reader + Nous Hermes 3 Strict JSON Triage',
    longDesc: 'Replaces dumb email scrapers with autonomous Nous Hermes 3 function-calling triage across North America (USA + Canada), Germany, UK, Switzerland, Netherlands, and Denmark. Auto-blocks directories, portals, and bad TLDs while pushing 32-column timezone-scheduled rows straight to Google Sheets.',
    deliverables: 'V10HermesHunterModal.jsx + Railway n8n Workflow (.JSON) + 32-Column Master CRM Schema',
    whiteLabelPrice: '$2,900 / $5,900 Buyout',
    icon: Crosshair,
    colorTheme: 'amber',
    hasHermesHunterStudio: true
  },
  {
    id: 'priority-aurelia-pulse',
    badge: '✨ NEW LIVE N8N + GROQ BOOKING BAR',
    roiTag: '$199 B2B Kit • Works on Any Website',
    name: 'Aurelia Pulse - 24/7 AI Concierge & Booking Bar',
    shortDesc: 'Standalone Drop-In Booking Bar + Multilingual AI Desk + Instant Mobile Alarm',
    longDesc: 'Universal standalone floating booking bar and live AI concierge widget that plugs into any existing HTML, WordPress, Webflow, or React website in 60 seconds. Visitors pick a service, date, and CET time slot, chat in their native language (Serbian, English, German, French, etc.), and trigger an instant push alarm straight to the owner\'s phone via n8n.',
    deliverables: 'Standalone index.html Widget + 6-Node Railway n8n Workflow (/webhook/aurelia-pulse .JSON) + Mobile Push Alert Setup',
    whiteLabelPrice: '$199 Kit / $2,900 Buyout',
    icon: Sparkles,
    colorTheme: 'amber',
    hasAureliaPulseStudio: true
  },
  {
    id: 'priority-project-scoper',
    badge: '🔥 TOP AGENCY CLOSER (LIVE GROQ ENGINE)',
    roiTag: 'Closes $5k-$25k Deals 24/7',
    name: 'B2B Project Scoper & AI Quote Calculator',
    shortDesc: 'Autonomous Proposal, B2B Webhook & WhatsApp Escalation',
    longDesc: 'Eliminates hours of manual proposal writing. Prospective clients input their project requirements, timeline, and budget on your site in any language, and the V10 Groq AI Engine instantly calculates an itemized quote, technical specs, and direct WhatsApp VIP routing.',
    deliverables: 'Interactive B2B Lead & Quote UI (React/HTML) + V10 B2B Webhook - NEW (Groq) (.JSON)',
    whiteLabelPrice: '$4,500 - $8,500',
    icon: Calculator,
    colorTheme: 'amber',
    hasB2BWebhookStudio: true
  },
  {
    id: 'priority-lead-harvester',
    badge: '🎯 170-CITY SCRAPER + 20:00 CET CLOSER',
    roiTag: '55 Personalized B2B Emails/Day',
    name: 'V10 Autonomous B2B Lead Hunter & 20:00h Closer',
    shortDesc: '5-Engine Python Scraper + Google Sheets CRM + n8n EN/DE Outreach',
    longDesc: 'Complete autonomous B2B acquisition machine. Scrapes verified corporate emails across 170 affluent cities (USA, Germany, Netherlands, Denmark, UK, Switzerland & UAE) and 14 high-ticket niches via a 5-engine anti-block pipeline, syncs leads to Google Sheets, sends 55 localized EN/DE partnership & B2B offers daily (every 12 mins), and delivers an executive 24h performance report every evening at 20:00 CET.',
    deliverables: 'V10_LEAD_HUNTER-v5.py (Tkinter GUI) + Google Sheets Cloud Schema + n8n 20:00h Autonomous Engine (.JSON)',
    whiteLabelPrice: '$5,500 - $9,500',
    icon: Crosshair,
    colorTheme: 'cyan',
    hasLeadHunterStudio: true
  },
  {
    id: 'priority-saas-launch-kit',
    badge: '💎 EXECUTIVE VISUAL + AI SUITE',
    roiTag: 'Instant $10M Enterprise Positioning',
    name: 'Executive SaaS Launch & 150MP Rebranding Kit',
    shortDesc: 'UI/UX Vault + 150MP Mockup Engine + AI Sales Concierge',
    longDesc: 'The ultimate turnkey package for SaaS founders and software studios. Combines ultra-high-resolution 150MP dark-obsidian device mockups, commercial UI/UX presentation templates, and our pre-trained Visual Concierge Floating Chat Widget ready to convert enterprise buyers.',
    deliverables: '150MP Visual Asset Pack + UI/UX Templates + Visual Concierge Floating Chat Widget (.JSON)',
    whiteLabelPrice: '$3,500 - $6,500',
    icon: Sparkles,
    colorTheme: 'emerald',
    hasLiveStudio: true,
    hasB2BWebhookStudio: true
  },
  {
    id: 'priority-micro-saas-box',
    badge: '🚀 TURNKEY BUSINESS IN A BOX',
    roiTag: 'Ready for $99-$299/mo Subscriptions',
    name: 'Micro-SaaS in a Box - Turnkey AI Business',
    shortDesc: 'Complete Multi-Studio AI Platform Ready to Launch',
    longDesc: 'Designed for entrepreneurs and investors who want to launch their own profitable AI software company without writing code. Includes the complete multi-tool Studio Portal (Mockup Engine + SEO Auditor + Campaign Synthesizer + B2B Webhook), sales landing page, and full commercial resale rights.',
    deliverables: 'Full Multi-Studio Web Platform + Production n8n Engines (.JSON) + Launch Guide',
    whiteLabelPrice: '$6,000 - $10,000',
    icon: Rocket,
    colorTheme: 'indigo',
    hasSeoStudio: true
  }
];

const aiAgentsList = [
  {
    id: 'aurelia-pulse-booking-bar',
    name: 'Aurelia Pulse - 24/7 AI Concierge & Booking Bar',
    shortDesc: 'Standalone Universal Booking Bar + Groq AI + Instant Phone Alarm',
    longDesc: 'Drop-in floating booking bar and 24/7 multilingual AI concierge desk connected directly to a 6-node Railway n8n workflow (`/webhook/aurelia-pulse`). Clients choose a service, date, and time slot on any website, ask questions in their native language, and trigger an instant mobile push alert to your phone.',
    deliverables: 'Standalone index.html Bar & Chat Widget + Aurelia Pulse 6-Node n8n Workflow (.JSON) + ntfy Mobile Push Guide',
    whiteLabelPrice: '$199 Kit / $2,900 Buyout',
    icon: Sparkles,
    colorTheme: 'amber',
    hasAureliaPulseStudio: true
  },
  {
    id: 'v10-autonomous-b2b-lead-hunter-20h',
    name: 'V10 Autonomous B2B Lead Hunter & 20:00h Partnership Closer',
    shortDesc: '170-City 5-Engine Scraper + Cloud CRM + 20:00 CET Daily Report',
    longDesc: 'Extracts verified decision-maker emails across 170 global business hubs and 14 luxury/B2B industries without GUI freezing, pushes leads directly via Webhook into Google Sheets (`READY_FOR_AGENT`), dispatches 55 hyper-personalized English/German B2B & White-Label partnership emails per day at safe 12-minute intervals, and emails you a complete 24-hour executive breakdown at 20:00 CET.',
    deliverables: 'V10_LEAD_HUNTER-v5.py (Multi-City GUI + TXT/CSV) + Google Sheets CRM Template + V10_N8N_AUTONOMOUS_B2B_ENGINE_20H.json',
    whiteLabelPrice: '$5,500 - $9,500',
    icon: Crosshair,
    colorTheme: 'cyan',
    hasLeadHunterStudio: true
  },
  {
    id: 'viber-sales-alert-agent',
    name: 'Instant Sale & Lead Alert Agent (Viber / Telegram / WhatsApp)',
    shortDesc: 'Real-Time Mobile Checkout & Lead Notifier',
    longDesc: 'Hooks directly into your website checkout (Stripe, PayPal, Payoneer, Crypto, Firebase) and enquiry forms. The moment a client buys a package or submits a high-ticket lead, the AI enriches their company profile and dispatches an instant push alert to your Viber, Telegram, or WhatsApp with one-tap reply actions.',
    deliverables: 'React/Firebase Webhook Listener + n8n Viber/Telegram/WhatsApp Dispatch Engine (.JSON)',
    whiteLabelPrice: '$2,500 - $4,500',
    icon: BellRing,
    colorTheme: 'amber',
    hasAlertStudio: true
  },
  {
    id: 'appointment-booking-agent',
    name: 'Autonomous Calendar & Appointment Setter',
    shortDesc: 'Live Availability & Booking Engine',
    longDesc: 'Checks real-time calendar availability, schedules discovery calls or consultations, sends automated email/WhatsApp confirmations, and eliminates booking friction for high-ticket B2B agencies.',
    deliverables: 'Interactive Booking Calendar UI (React/HTML) + n8n Appointment & WhatsApp Dispatch Engine (.JSON)',
    whiteLabelPrice: '$3,000 - $5,000',
    icon: Calendar,
    colorTheme: 'cyan',
    hasBookingStudio: true
  },
  { id: 'campaign-agent', name: 'Omnichannel Campaign & Content Agent', shortDesc: 'Turnkey Marketing Synthesizer', longDesc: 'Automatically generates synchronized B2B LinkedIn posts, cold outreach emails, Meta/Google ad copy, and short-form video scripts from a single brief.', whiteLabelPrice: '$3,000 - $5,000', icon: Megaphone, colorTheme: 'cyan', hasCampaignStudio: true },
  { id: 'b2b-lead-agent', name: 'Smart B2B Lead Generator & Chatbot', shortDesc: 'Lead Qualification & Booking', longDesc: 'Conducts deep contextual conversations on your site, qualifies leads, scores buyer intent, and routes high-value prospects to your sales team 24/7 via our V10 B2B Webhook & Floating Chat Widget.', deliverables: 'index.html + Visual Concierge Floating Chat Widget (.JSON) + V10 B2B Webhook (.JSON) + README.md', whiteLabelPrice: '$4,000 - $7,000', icon: Users, colorTheme: 'emerald', hasB2BWebhookStudio: true },
  { id: 'mockup-agent', name: 'AI Mockup & Visual Asset Generator', shortDesc: 'Turnkey White-Label Studio', longDesc: 'Transforms raw concepts, logos, and product descriptions into photorealistic 8K commercial mockups across 16:9, 9:16, and 21:9 aspect ratios without Photoshop.', whiteLabelPrice: '$5,500 - $8,500', icon: ImageIcon, colorTheme: 'cyan', hasLiveStudio: true },
  { id: 'seo-auditor-agent', name: 'SEO & CRO Website Auditor', shortDesc: 'Live Technical & Conversion Scanner', longDesc: 'Scans live client URLs for technical SEO bottlenecks, meta structure, and conversion barriers, generating an executive B2B report with 0-100 scores and PDF export.', whiteLabelPrice: '$3,500 - $5,000', icon: Search, colorTheme: 'emerald', hasSeoStudio: true },
  { id: 'website-support-agent', name: 'AI Website Knowledge & Support Concierge', shortDesc: '24/7 Site Support & Escalation', longDesc: 'Trained directly on your website content and product catalog to resolve visitor inquiries instantaneously in any language while escalating VIP requests to WhatsApp (+381648201496).', deliverables: 'Visual Concierge - Floating Chat Widget (.JSON) + index.html + README.md', whiteLabelPrice: '$2,500 - $4,500', icon: HelpCircle, colorTheme: 'indigo', hasB2BWebhookStudio: true },
  { id: 'pdf-translator-agent', name: 'Enterprise PDF & Document Translator', shortDesc: 'Multi-Language OCR & Layout Preservation', longDesc: 'Translates complex PDFs, contracts, and scanned documents into 30+ languages via OCR and LLM processing while preserving executive formatting and terminology.', whiteLabelPrice: '$3,500 - $6,000', icon: Languages, colorTheme: 'emerald' },
  { id: 'rag-doc-assistant', name: 'RAG Document Q&A & Knowledge Base Agent', shortDesc: 'Instant Answers From PDFs & Manuals', longDesc: 'Allows users or internal teams to upload PDFs, SOPs, and technical guides and ask complex questions with instant, citation-backed answers extracted from your files.', whiteLabelPrice: '$4,500 - $7,500', icon: BookOpen, colorTheme: 'indigo' },
  { id: 'email-triage-agent', name: 'AI Email & CRM Triage Agent', shortDesc: 'Inbox Management', longDesc: 'Integrates into your inbox, filters spam, prioritizes urgent inquiries, and automatically drafts professional client replies.', whiteLabelPrice: '$3,000 - $5,000', icon: Mail, colorTheme: 'cyan' },
  { id: 'video-script-agent', name: 'AI Video & Film Script Agent', shortDesc: 'Content Creation', longDesc: 'Generates complete scripts, shot descriptions, voiceover copy, and video creation prompts for TikTok and Reels.', whiteLabelPrice: '$4,000 - $6,500', icon: Clapperboard, colorTheme: 'indigo' },
  { id: 'localization-agent', name: 'Multilingual Localization AI Agent', shortDesc: 'Global Reach', longDesc: 'Translates websites and marketing materials into over 30 languages with full cultural context and local slang adaptation.', whiteLabelPrice: '$3,500 - $6,000', icon: Globe, colorTheme: 'cyan' },
  { id: 'market-analysis-agent', name: 'AI Competitor & Market Analysis Agent', shortDesc: 'Strategic Intelligence', longDesc: 'Continuously monitors competitor pricing, ad campaigns, and website updates, delivering structured strategic reports.', whiteLabelPrice: '$5,000 - $8,500', icon: LineChart, colorTheme: 'emerald' },
  { id: 'social-manager-agent', name: 'AI Social Media & Community Manager', shortDesc: 'Brand Reputation', longDesc: 'Monitors comments and direct messages, responds in brand tone, and routes sensitive interactions to the human team.', whiteLabelPrice: '$3,000 - $5,000', icon: MessageCircle, colorTheme: 'indigo' },
  { id: 'voice-assistant-agent', name: 'AI Voice & Call Assistant', shortDesc: 'Voice Automation', longDesc: 'Handles outbound booking confirmations and incoming customer support calls using natural human voice synthesis.', whiteLabelPrice: '$7,000 - $10,000+', icon: Phone, colorTheme: 'cyan' },
  { id: 'legal-contract-agent', name: 'AI Legal Contract Generator', shortDesc: 'Legal Operations', longDesc: 'Instantly drafts precise NDA agreements, commercial invoices, and service contracts based on client parameters.', whiteLabelPrice: '$4,000 - $7,000', icon: FileText, colorTheme: 'emerald' },
  { id: 'brand-inspector-agent', name: 'AI Multimodal Brand Inspector', shortDesc: 'Quality Assurance', longDesc: 'Scans design materials and checks compliance with the brand book (colors, typography, logo) prior to final delivery.', whiteLabelPrice: '$3,500 - $6,500', icon: CheckCircle, colorTheme: 'indigo' },
  { id: 'ecommerce-advisor', name: 'E-commerce Sales Advisor', shortDesc: 'Sales & Recommendations', longDesc: 'Suggests products based on customer needs and increases sales via text and online store integration.', whiteLabelPrice: '$3,500 - $6,000', icon: ShoppingCart, colorTheme: 'cyan' },
  { id: 'order-tracking', name: 'Order & Return Tracking Agent', shortDesc: 'Order Management', longDesc: 'Checks order statuses and guides customers through returns or exchanges with full system integration.', whiteLabelPrice: '$4,000 - $6,500', icon: RefreshCw, colorTheme: 'emerald' },
  { id: 'whatsapp-agent', name: 'WhatsApp AI Agent', shortDesc: 'WhatsApp Automation', longDesc: 'Responds to customers, collects inquiries, and routes them to the right person directly on WhatsApp.', deliverables: 'V10 B2B Webhook - NEW (Groq).json + index.html + README.md', whiteLabelPrice: '$3,000 - $5,000', icon: MessageSquare, colorTheme: 'indigo', hasB2BWebhookStudio: true },
  { id: 'social-dm-agent', name: 'Social Media DM Agent', shortDesc: 'Social DM Automation', longDesc: 'Replies to messages, captures leads, and forwards requests to the team via social media platforms.', whiteLabelPrice: '$3,000 - $5,000', icon: Instagram, colorTheme: 'cyan' },
  { id: 'invoice-agent', name: 'Invoice & Billing Agent', shortDesc: 'Invoice Data Extraction', longDesc: 'Extracts dates, amounts, vendors, and other data from documents using OCR and secure integrations.', whiteLabelPrice: '$4,500 - $7,000', icon: Receipt, colorTheme: 'emerald' },
  { id: 'product-desc-agent', name: 'Product Content Generator', shortDesc: 'Content Creation', longDesc: 'Creates titles, descriptions, features, and SEO copy for catalogs via CSV or store integration.', whiteLabelPrice: '$2,500 - $4,500', icon: PenTool, colorTheme: 'indigo' },
  { id: 'b2b-crm-assistant', name: 'B2B CRM Sales Assistant', shortDesc: 'CRM Automation', longDesc: 'Updates the CRM, sets reminders, and suggests the next step for leads via CRM/email integration.', whiteLabelPrice: '$5,000 - $8,000', icon: Database, colorTheme: 'cyan' },
  { id: 'phone-receptionist', name: 'AI Voice Receptionist', shortDesc: 'Voice Receptionist', longDesc: 'Takes calls, answers FAQs, and routes or schedules appointments using a white-label voice platform.', whiteLabelPrice: '$6,000 - $9,000', icon: PhoneCall, colorTheme: 'emerald' },
  { id: 'lead-followup-voice', name: 'Voice Lead Follow-up Agent', shortDesc: 'Voice Lead Follow-up', longDesc: 'Calls leads who submitted inquiries and attempts to schedule conversations via automated voice platform.', whiteLabelPrice: '$7,000 - $10,000', icon: Headphones, colorTheme: 'indigo' },
  { id: 'real-estate-hospitality', name: 'Real Estate & Hospitality Agent', shortDesc: 'Booking & Availability', longDesc: 'Answers questions about listings, availability, and bookings via text chat or voice channels.', whiteLabelPrice: '$6,500 - $9,500', icon: Building, colorTheme: 'cyan' }
];
// === KRAJ DELA 1 OD 7 — ODMAH ISPOD NALEPI DEO 2 ===
// ============================================================================
// FILE: src/aiagents/AIAgentsShowcase.jsx (DEO 2 OD 7)
// ============================================================================
const hermesWhiteLabelAgentsList = [
  {
    id: 'hermes-01-campaign-visual-concierge',
    hermesCode: 'HERMES #01',
    groupBadge: 'GROUP I • B2B SALES & CONCIERGE',
    name: 'Campaign & Visual Concierge Agent',
    shortDesc: 'Stock, Mockup & Video Studios',
    longDesc: 'Reads your live database catalog (150MP images, mockups, and 4K videos) in real time, asks creative directors for their target niche and budget, automatically assembles a complete visual campaign with licensing tiers, and generates an instant B2B Pro-Forma invoice inside the chat.',
    deliverables: 'Custom-Branded React UI Widget + Node.js/Railway Route + Nous Hermes Function-Calling Engine & JSON Schemas (White-Label for 1 Company Domain)',
    whiteLabelPrice: '$1,900',
    icon: Sparkles,
    colorTheme: 'amber',
    isHermesWhiteLabelOnly: true
  },
  {
    id: 'hermes-02-autonomous-b2b-sdr-outreach',
    hermesCode: 'HERMES #02',
    groupBadge: 'GROUP I • B2B SALES & CONCIERGE',
    name: 'Autonomous B2B SDR & Outreach Agent',
    shortDesc: 'Agencies, SaaS & Wholesale',
    longDesc: 'Scans prospective client websites, detects what they sell and which visual or software assets they are missing, selects the ideal matching offer, writes a hyper-personalized B2B outreach email, and logs the lead status directly into your CRM.',
    deliverables: 'Custom-Branded React Dashboard + Node.js/Railway Route + Nous Hermes Function-Calling Engine & CRM Sync (White-Label for 1 Company Domain)',
    whiteLabelPrice: '$2,400',
    icon: Crosshair,
    colorTheme: 'cyan',
    isHermesWhiteLabelOnly: true
  },
  {
    id: 'hermes-03-instant-b2b-quote-proforma',
    hermesCode: 'HERMES #03',
    groupBadge: 'GROUP I • B2B SALES & CONCIERGE',
    name: 'Instant B2B Quote & Pro-Forma Architect',
    shortDesc: 'Manufacturing, Construction & B2B Services',
    longDesc: 'Collects technical buyer requirements through 3-4 precise qualifying questions, calculates volume discounts, taxes, and delivery timelines directly from your company price list, and issues a branded PDF pro-forma quote ready for payment on the spot.',
    deliverables: 'Custom-Branded React Quote UI + Node.js/Railway PDF Route + Nous Hermes Function-Calling Engine (White-Label for 1 Company Domain)',
    whiteLabelPrice: '$1,800',
    icon: Calculator,
    colorTheme: 'emerald',
    isHermesWhiteLabelOnly: true
  },
  {
    id: 'hermes-04-luxury-real-estate-broker',
    hermesCode: 'HERMES #04',
    groupBadge: 'GROUP I • B2B SALES & CONCIERGE',
    name: 'Luxury Real Estate & Villa Broker Agent',
    shortDesc: 'Real Estate, Penthouses & Resorts',
    longDesc: 'Qualifies property investors 24/7 across multiple languages, filters villas, penthouses, and estates by budget, location, and square footage, displays live property cards, calculates projected rental ROI, and books VIP viewings directly into the broker\'s calendar.',
    deliverables: 'Custom-Branded React Property Concierge + Node.js/Railway Route + Nous Hermes Function-Calling Engine (White-Label for 1 Company Domain)',
    whiteLabelPrice: '$2,200',
    icon: Building,
    colorTheme: 'amber',
    isHermesWhiteLabelOnly: true
  },
  {
    id: 'hermes-05-vip-charter-desk',
    hermesCode: 'HERMES #05',
    groupBadge: 'GROUP I • B2B SALES & CONCIERGE',
    name: 'VIP Charter Desk (Superyachts & Private Jets)',
    shortDesc: 'Charter Agencies & Luxury Tourism',
    longDesc: 'Captures flight or voyage routes, passenger counts, and travel dates, checks live fleet availability, recommends matching superyachts or private jets without operator wait times, and dispatches a locked VIP charter inquiry straight to your sales desk.',
    deliverables: 'Custom-Branded React VIP Charter Desk + Node.js/Railway Route + Nous Hermes Function-Calling Engine (White-Label for 1 Company Domain)',
    whiteLabelPrice: '$2,900',
    icon: Anchor,
    colorTheme: 'cyan',
    isHermesWhiteLabelOnly: true
  },
  {
    id: 'hermes-06-pdf-invoice-erp-extractor',
    hermesCode: 'HERMES #06',
    groupBadge: 'GROUP II • FINANCE, LEGAL & OPS',
    name: 'PDF Invoice & ERP Data Extractor',
    shortDesc: 'Accounting, Logistics & Freight Forwarding',
    longDesc: 'Reads incoming PDF invoices, waybills, and customs declarations, extracts every line item, tax ID, amount, and currency into 100% validated JSON/CSV format, and posts entries automatically into your ERP or accounting software with zero manual data entry.',
    deliverables: 'Custom-Branded React Upload Console + Node.js/Railway OCR Route + Nous Hermes Strict JSON Engine (White-Label for 1 Company Domain)',
    whiteLabelPrice: '$2,500',
    icon: Receipt,
    colorTheme: 'emerald',
    isHermesWhiteLabelOnly: true
  },
  {
    id: 'hermes-07-contract-nda-risk-auditor',
    hermesCode: 'HERMES #07',
    groupBadge: 'GROUP II • FINANCE, LEGAL & OPS',
    name: 'Contract & NDA Risk Auditor Agent',
    shortDesc: 'Law Firms & Corporate Legal Teams',
    longDesc: 'Reviews draft contracts, NDAs, and commercial licensing agreements, flags high-risk clauses, penalty terms, and IP exposure against your company playbook, and proposes ready-to-use legal redline revisions prior to signature.',
    deliverables: 'Custom-Branded React Legal Review UI + Node.js/Railway Route + Nous Hermes Function-Calling Engine (White-Label for 1 Company Domain)',
    whiteLabelPrice: '$2,800',
    icon: ShieldCheck,
    colorTheme: 'indigo',
    isHermesWhiteLabelOnly: true
  },
  {
    id: 'hermes-08-rfp-public-tender-writer',
    hermesCode: 'HERMES #08',
    groupBadge: 'GROUP II • FINANCE, LEGAL & OPS',
    name: 'RFP & Public Tender Response Writer',
    shortDesc: 'IT Firms, Engineering & Consulting',
    longDesc: 'Analyzes complex 50-200 page RFP and public tender documentation, verifies eligibility criteria, matches mandatory requirements with past company references from your internal database, and compiles a complete technical proposal draft.',
    deliverables: 'Custom-Branded React Tender Workspace + Node.js/Railway Route + Nous Hermes RAG & Tool Engine (White-Label for 1 Company Domain)',
    whiteLabelPrice: '$3,200',
    icon: FileText,
    colorTheme: 'amber',
    isHermesWhiteLabelOnly: true
  },
  {
    id: 'hermes-09-tier2-tech-support-resolver',
    hermesCode: 'HERMES #09',
    groupBadge: 'GROUP II • FINANCE, LEGAL & OPS',
    name: 'Tier-2 Technical Support & API Resolver',
    shortDesc: 'SaaS Platforms, Hosting & Fintech',
    longDesc: 'Goes far beyond static help-center links-verifies live user account, order, and payment statuses in your database via secure API function calls, resolves billing claims, dispatches download links, and escalates only complex engineering cases.',
    deliverables: 'Custom-Branded React Support Widget + Node.js/Railway API Resolver + Nous Hermes Tool-Calling Engine (White-Label for 1 Company Domain)',
    whiteLabelPrice: '$1,950',
    icon: Terminal,
    colorTheme: 'cyan',
    isHermesWhiteLabelOnly: true
  },
  {
    id: 'hermes-10-executive-sql-analytics-copilot',
    hermesCode: 'HERMES #10',
    groupBadge: 'GROUP II • FINANCE, LEGAL & OPS',
    name: 'Executive SQL & Analytics Copilot',
    shortDesc: 'Executives, E-Commerce & Investment Funds',
    longDesc: 'Executives ask plain-language questions such as "Which packages generated the highest net profit this month?" and Hermes translates the question into a safe read-only database query, calculates margins, and delivers an exact financial breakdown in seconds.',
    deliverables: 'Custom-Branded React Executive Console + Node.js/Railway Query Guard + Nous Hermes SQL/DB Engine (White-Label for 1 Company Domain)',
    whiteLabelPrice: '$2,600',
    icon: Database,
    colorTheme: 'indigo',
    isHermesWhiteLabelOnly: true
  },
  {
    id: 'hermes-11-ad-creative-video-script-director',
    hermesCode: 'HERMES #11',
    groupBadge: 'GROUP III • MARKETING, HR & SPECIALIZED',
    name: 'Ad Creative & Video Script Director',
    shortDesc: 'Performance & Video Ad Agencies',
    longDesc: 'Analyzes a product photo and target audience to engineer A/B "Scroll-Stopper" hooks for the first 3 seconds, complete 15s/30s scripts for Reels & TikTok, and technical 4K motion prompts for rapid commercial video production.',
    deliverables: 'Custom-Branded React Creative Studio + Node.js/Railway Route + Nous Hermes Function-Calling Engine (White-Label for 1 Company Domain)',
    whiteLabelPrice: '$1,750',
    icon: Clapperboard,
    colorTheme: 'amber',
    isHermesWhiteLabelOnly: true
  },
  {
    id: 'hermes-12-ecommerce-catalog-multilingual-seo',
    hermesCode: 'HERMES #12',
    groupBadge: 'GROUP III • MARKETING, HR & SPECIALIZED',
    name: 'E-Commerce Catalog & Multilingual SEO Engine',
    shortDesc: 'Online Stores, Fashion & Distributors',
    longDesc: 'Transforms raw supplier spreadsheets or product images at scale into persuasive sales descriptions, technical specifications, JSON-LD structured schemas, and SEO meta tags in 10+ languages ready for direct store import.',
    deliverables: 'Custom-Branded React Catalog Bulk UI + Node.js/Railway Route + Nous Hermes Strict JSON/CSV Engine (White-Label for 1 Company Domain)',
    whiteLabelPrice: '$1,650',
    icon: ShoppingCart,
    colorTheme: 'emerald',
    isHermesWhiteLabelOnly: true
  },
  {
    id: 'hermes-13-hr-talent-screener-interviewer',
    hermesCode: 'HERMES #13',
    groupBadge: 'GROUP III • MARKETING, HR & SPECIALIZED',
    name: 'HR Talent Screener & Technical Interviewer',
    shortDesc: 'HR Agencies & Technology Companies',
    longDesc: 'Parses hundreds of CVs, ranks candidates by verified real-world projects and technical skills, conducts an initial structured technical screening interview via chat, and delivers a scored Top-5 candidate shortlist to hiring managers.',
    deliverables: 'Custom-Branded React Interview Portal + Node.js/Railway CV Parser + Nous Hermes Scoring Engine (White-Label for 1 Company Domain)',
    whiteLabelPrice: '$1,900',
    icon: Users,
    colorTheme: 'cyan',
    isHermesWhiteLabelOnly: true
  },
  {
    id: 'hermes-14-private-clinic-aesthetic-concierge',
    hermesCode: 'HERMES #14',
    groupBadge: 'GROUP III • MARKETING, HR & SPECIALIZED',
    name: 'Private Clinic & Aesthetic Concierge Agent',
    shortDesc: 'Aesthetic Clinics, Dentistry & Luxury Spas',
    longDesc: 'Discreetly answers patient inquiries regarding procedures, pricing, and pre-treatment preparation 24/7, collects pre-visit intake questionnaires, and schedules consultations-capturing high-value treatments outside clinic operating hours.',
    deliverables: 'Custom-Branded React Clinic Concierge + Node.js/Railway Booking Route + Nous Hermes Intake Engine (White-Label for 1 Company Domain)',
    whiteLabelPrice: '$2,100',
    icon: Calendar,
    colorTheme: 'emerald',
    isHermesWhiteLabelOnly: true
  },
  {
    id: 'hermes-15-competitor-price-offer-watchdog',
    hermesCode: 'HERMES #15',
    groupBadge: 'GROUP III • MARKETING, HR & SPECIALIZED',
    name: 'Competitor Price & Offer Watchdog Agent',
    shortDesc: 'Retail Chains, SaaS & Consumer Brands',
    longDesc: 'Monitors competitor price lists, new bundle launches, and promotional campaigns daily, detects pricing shifts automatically, and dispatches a structured Monday morning executive briefing with recommended strategic counter-moves.',
    deliverables: 'Custom-Branded React Watchdog Dashboard + Node.js/Railway Cron Monitor + Nous Hermes Analysis Engine (White-Label for 1 Company Domain)',
    whiteLabelPrice: '$2,300',
    icon: LineChart,
    colorTheme: 'indigo',
    isHermesWhiteLabelOnly: true
  }
];

const enterpriseHermesSystemsList = [
  {
    id: 'enterprise-hermes-01-deal-desk',
    hermesCode: 'ENTERPRISE HERMES #01',
    slaBadge: '5-10 BUSINESS DAYS SLA • 50% / 50% MILESTONES',
    targetBuyers: 'Manufacturers, Wholesale Distributors & B2B Agencies',
    name: 'Hermes Autonomous Deal Desk & Contract OS',
    shortDesc: 'Margin-Guardrail Negotiation + Dynamic Pricing + Instant PDF Contract & CRM Sync',
    longDesc: 'Multi-agent B2B negotiation and deal-closing operating system. Enforces your strict profit-margin floors, calculates volume tiered discounts and tax rules in real time, compiles a custom-branded PDF commercial contract + Pro-Forma invoice, and syncs deal stages directly into your CRM or Airtable.',
    architectureChain: 'Agent 1 (Buyer Qualifier) -> Agent 2 (Margin & Discount Calculator) -> Agent 3 (PDF Contract & CRM Dispatcher)',
    deliverables: 'Custom React Deal Desk Portal + Admin Margin Rules Console + Node.js/Railway Multi-Agent Engine + Automated PDF Contract & n8n CRM Sync',
    whiteLabelPrice: '$5,900',
    icon: Calculator,
    colorTheme: 'amber',
    isEnterpriseHermesTier: true
  },
  {
    id: 'enterprise-hermes-02-rag-vault',
    hermesCode: 'ENTERPRISE HERMES #02',
    slaBadge: '5-10 BUSINESS DAYS SLA • 50% / 50% MILESTONES',
    targetBuyers: 'Construction, Law Firms, Industrial Engineering & Private Clinics',
    name: 'Hermes RAG Corporate Vault Intelligence',
    shortDesc: 'Private Vector Brain Over 1,000+ Pages of Catalogs, Specs & Legal Playbooks',
    longDesc: 'Zero-hallucination private enterprise intelligence engine trained exclusively on thousands of pages of your PDF catalogs, technical datasheets, SOPs, and legal contracts. Includes a dedicated Admin Document Upload Console, exact page-level citations, and automated technical proposal assembly.',
    architectureChain: 'Agent 1 (Semantic Vector Retriever) -> Agent 2 (Citation & Compliance Verifier) -> Agent 3 (Technical Proposal Synthesizer)',
    deliverables: 'Private Vector Database + Admin PDF Ingestion Dashboard + React Citation Workspace + Node.js/Railway RAG Pipeline',
    whiteLabelPrice: '$6,900',
    icon: BookOpen,
    colorTheme: 'cyan',
    isEnterpriseHermesTier: true
  },
  {
    id: 'enterprise-hermes-03-vip-charter-quoting',
    hermesCode: 'ENTERPRISE HERMES #03',
    slaBadge: '5-10 BUSINESS DAYS SLA • 50% / 50% MILESTONES',
    targetBuyers: 'Superyacht & Private Jet Charter Brokers, Luxury Real Estate Portfolios',
    name: 'Hermes VIP Charter & Real Estate Quoting Engine',
    shortDesc: 'Dynamic Seasonal Tariffs, Route/APA Taxes & Instant VIP Booking Manifests',
    longDesc: 'Engineered for ultra-high-net-worth aviation, superyacht, and luxury villa brokerages. Dynamically calculates seasonal high/low rates, repositioning fuel/APA allowances, port/airport taxes, and bespoke catering requests, issuing a locked VIP Charter Manifest and routing qualified principals straight to your senior broker.',
    architectureChain: 'Agent 1 (Itinerary & Fleet Matcher) -> Agent 2 (Seasonal Tariff, APA & Tax Engine) -> Agent 3 (VIP Manifest & Broker Escalation)',
    deliverables: 'Luxury Glassmorphic React Charter/Estate Quoter + Fleet/Property Admin Matrix + Node.js Pricing Engine + PDF Manifest Generator',
    whiteLabelPrice: '$8,500',
    icon: Anchor,
    colorTheme: 'emerald',
    isEnterpriseHermesTier: true
  },
  {
    id: 'enterprise-hermes-04-multi-agent-outbound',
    hermesCode: 'ENTERPRISE HERMES #04',
    slaBadge: '5-10 BUSINESS DAYS SLA • 50% / 50% MILESTONES',
    targetBuyers: 'B2B SaaS Companies, High-Ticket Consultancies & Enterprise Sales Teams',
    name: 'Hermes Multi-Agent Outbound & n8n Closer',
    shortDesc: 'Apollo.io + Live Domain Reconnaissance + Hyper-Tailored Offer & Reply Triage',
    longDesc: 'Connects directly to Apollo.io lead pipelines and self-hosted n8n workflows. Autonomously crawls each prospect\'s corporate domain, identifies revenue or visual gaps, engineers a custom B2B pitch with tailored ROI math, and triages incoming prospect replies into booked calendar calls.',
    architectureChain: 'Agent 1 (Live Domain Recon Scanner) -> Agent 2 (Custom ROI Pitch Architect) -> Agent 3 (n8n Drip & Reply Qualification Closer)',
    deliverables: 'React Outbound Command Console + Node.js Domain Recon Microservice + Full n8n Multi-Agent Workflow (.JSON) + Apollo/CRM Sync',
    whiteLabelPrice: '$9,900',
    icon: Crosshair,
    colorTheme: 'indigo',
    isEnterpriseHermesTier: true
  },
  {
    id: 'enterprise-hermes-05-omnichannel-command',
    hermesCode: 'ENTERPRISE HERMES #05',
    slaBadge: '7-10 BUSINESS DAYS SLA • 50% / 50% MILESTONES',
    targetBuyers: '5-Star Hospitality Groups, Luxury Maisons, Agencies & Multi-Market Corporations',
    name: 'Hermes Omnichannel Command Center (Web + Voice + Telegram /handoff + WA)',
    shortDesc: '3 Group Orchestration Modes + /rewind Context Guard + Bidirectional Telegram & WhatsApp Live Takeover',
    longDesc: 'Our flagship enterprise AI infrastructure. Unifies real-time Whisper voice input, neural voice synthesis, and a Multi-Agent Group Gateway with 3 intelligent orchestration modes (Lead-Delegate, Auto-Pick Specialist, and Full-Pod Broadcast) plus /rewind context memory pruning - paired with a live React Executive Dashboard and bidirectional Telegram (/handoff) & WhatsApp mobile takeover so founders can close VIP sessions straight from their phone with zero lost context.',
    architectureChain: 'Agent 1 (Voice/Text & 3-Mode Group Router: Lead / Auto-Pick / Broadcast) -> Agent 2 (Live DB/Catalog Executor + /rewind Context Guard) -> Agent 3 (Executive Dashboard + Live Telegram /handoff & WhatsApp Takeover)',
    deliverables: 'Omnichannel Web + Voice Widget + 3-Mode Multi-Agent Group Gateway (/rewind enabled) + React Executive Dashboard + Bidirectional Telegram (/handoff) & WhatsApp Backend Suite',
    whiteLabelPrice: '$12,900 - $14,500',
    icon: Headphones,
    colorTheme: 'amber',
    isEnterpriseHermesTier: true
  }
];

const ENTERPRISE_CHAIN_SCENARIOS = [
  {
    id: 'deal-desk',
    label: '01. Deal Desk & Contract OS ($5,900)',
    systemPrice: '5900.00',
    defaultPrompt: 'Client requests 180 enterprise units shipped to Munich with Net-15 terms and asks for an 18% volume discount.',
    agent1Title: 'Agent 01 • Intent & Entity Parser',
    agent1Output: 'Extracted Buyer Profile: DACH Enterprise Account (Munich, DE) • Qty: 180 units • Requested Discount: 18% • Terms: Net-15.',
    agent2Title: 'Agent 02 • Margin Guardrail & Pricing Engine',
    agent2Output: 'Checked Company Floor Margin (Min 42%): 18% rejected -> Counter-approved max 12.5% Tier-3 Volume Discount ($47,250 Net + Reverse-Charge EU VAT).',
    agent3Title: 'Agent 03 • Contract PDF & CRM Dispatcher',
    agent3Output: 'Generated Branded Agreement #DD-8042.pdf + Pro-Forma Invoice • Logged Deal in CRM ("Awaiting Signature") & Pinged Sales Director on WhatsApp.'
  },
  {
    id: 'rag-vault',
    label: '02. RAG Corporate Vault ($6,900)',
    systemPrice: '6900.00',
    defaultPrompt: 'Verify fire-resistance rating and load tolerance for Curtain Wall Series CW-900 across German DIN norms and draft technical compliance annex.',
    agent1Title: 'Agent 01 • Vector Vault Retriever',
    agent1Output: 'Scanned 1,420 Engineering PDFs in 0.38s • Matched "CW-900_Structural_Spec_2026.pdf" (Pages 44-47) & "DIN_4102_Cert.pdf" (Clause 8.2).',
    agent2Title: 'Agent 02 • Citation & Zero-Hallucination Guard',
    agent2Output: 'Verified EI-90 Fire Rating (90 mins) & 3.4 kN/m2 wind load tolerance • Cross-checked zero conflicting clauses across 100% cited paragraphs.',
    agent3Title: 'Agent 03 • Technical Proposal Compiler',
    agent3Output: 'Compiled 4-Page Stamped Technical Compliance Annex with exact page citations + Bill of Materials ready for tender submission.'
  },
  {
    id: 'vip-charter',
    label: '03. VIP Charter & Estate Quoter ($8,500)',
    systemPrice: '8500.00',
    defaultPrompt: '7-day superyacht charter from Monaco to Porto Cervo in July for 10 VIP guests + private jet transfer from Geneva.',
    agent1Title: 'Agent 01 • Fleet & Itinerary Matcher',
    agent1Output: 'Matched Available 52m Superyacht "M/Y Sapphire Sovereign" (Monaco Berth) + Gulfstream G600 slot from Geneva (LSGG -> LFMN).',
    agent2Title: 'Agent 02 • High-Season Tariff, APA & Tax Engine',
    agent2Output: 'Calculated July High-Season Charter: EUR 185,000 + 30% APA (EUR 55,500) + French/Italian Waters VAT + EUR 24,800 Private Jet Transfer.',
    agent3Title: 'Agent 03 • VIP Manifest & Senior Broker Desk',
    agent3Output: 'Issued Encrypted VIP Charter Manifest #CH-912 + Wire Hold Instructions • Triggered Priority Mobile Alert to Senior Charter Broker.'
  },
  {
    id: 'outbound-closer',
    label: '04. Multi-Agent Outbound & n8n ($9,900)',
    systemPrice: '9900.00',
    defaultPrompt: 'Scan 50 luxury watch & jewelry brands from Apollo.io export, detect missing 4K video ads/3D web kits, and launch tailored founder outreach.',
    agent1Title: 'Agent 01 • Live Domain Recon Scanner',
    agent1Output: 'Crawled 50 prospect domains • Detected 34 boutiques running static 1080p hero banners with zero 24/7 multilingual concierge.',
    agent2Title: 'Agent 02 • Bespoke ROI Offer Architect',
    agent2Output: 'Crafted 34 unique EN/DE/FR founder briefs pairing Horology React Kits + 150MP Macro Vaults + projected +28% conversion lift.',
    agent3Title: 'Agent 03 • n8n Drip & Reply Closer',
    agent3Output: 'Queued 12-min safe drip in Railway n8n • Auto-triages positive replies directly into Google Meet slots & Google Sheets CRM.'
  },
  {
    id: 'omnichannel-command',
    label: '05. Omnichannel + Telegram /handoff ($12,900+)',
    systemPrice: '12900.00',
    defaultPrompt: 'VIP client speaks in German via mobile voice requesting a Penthouse Suite upgrade, private chauffeur, and live founder confirmation on Telegram.',
    agent1Title: 'Agent 01 • Whisper Voice & 3-Mode Group Router',
    agent1Output: 'Transcribed Live DE Audio in 0.4s • Group Mode [Lead-Delegate / Auto-Pick] woke @VIP-Concierge & @Billing-Agent with /rewind clean context.',
    agent2Title: 'Agent 02 • Live PMS/DB & /rewind State Guard',
    agent2Output: 'Locked Penthouse Suite #801 + Maybach Chauffeur Dispatch • Pruned off-topic context via /rewind & generated Instant Payment Link.',
    agent3Title: 'Agent 03 • Live Telegram /handoff & Exec Bridge',
    agent3Output: 'Triggered /handoff telegram -> Synced full transcript & context straight to Founder Telegram App & WhatsApp for 1-Tap Mobile Takeover.'
  }
];

const STUDIO_ENVIRONMENTS = [
  { label: '💎 3D Glass Plaque', sub: 'Dark obsidian studio', value: '3D bevelled crystal glass plaque on a dark obsidian table' },
  { label: '🏛️ Marble Podium', sub: 'Luxury product stage', value: 'Luxury black marble product podium with dramatic rim lighting and studio shadows' },
  { label: '💻 MacBook Studio', sub: 'Executive SaaS desk', value: 'MacBook Pro 16-inch screen on a minimalist dark carbon executive desk' },
  { label: '🌆 Cyber Billboard', sub: 'Night city reflections', value: 'Urban 4K illuminated digital billboard at night with wet pavement reflections' }
];

const AVAILABLE_TIME_SLOTS = ['10:00 CET', '11:30 CET', '13:00 CET', '15:00 CET', '16:30 CET', '18:00 CET'];

const AURELIA_SERVICES = [
  'Private VIP Consultation',
  'B2B Turnkey Kit Demo ($199)',
  'White-Label Agency Buyout ($2,900)',
  'Enterprise Multi-Agent Architecture ($5,900+)'
];

const LEAD_HUNTER_SAMPLE_CITIES = [
  { label: 'Zurich, Switzerland (DE)', city: 'Zurich', country: 'Switzerland', lang: 'German' },
  { label: 'New York, USA (EN)', city: 'New York', country: 'USA', lang: 'English' },
  { label: 'Munich, Germany (DE)', city: 'Munich', country: 'Germany', lang: 'German' },
  { label: 'Amsterdam, Netherlands (EN)', city: 'Amsterdam', country: 'Netherlands', lang: 'English' },
  { label: 'Copenhagen, Denmark (EN)', city: 'Copenhagen', country: 'Denmark', lang: 'English' },
  { label: 'London, United Kingdom (EN)', city: 'London', country: 'UK', lang: 'English' },
  { label: 'Miami, USA (EN)', city: 'Miami', country: 'USA', lang: 'English' },
  { label: 'Dubai, UAE (EN)', city: 'Dubai', country: 'UAE', lang: 'English' }
];

const LEAD_HUNTER_INDUSTRIES = [
  {
    name: '01. Digital Marketing, Branding, Advertising & SEO Agencies',
    mode: 'AGENCY_PARTNERSHIP',
    offer: 'White-Label AI Agents Resell Partnership + 150MP Billboard/Wall/Glass Plaque Mockups + UI/UX Vault + Neural PDF Translator',
    sampleLeads: [
      { email: 'hello@alpinebrandstudio.example', domain: 'alpinebrandstudio.com', title: 'Alpine Brand & Digital Studio' },
      { email: 'partner@velox-creative.example', domain: 'velox-creative.io', title: 'Velox Creative & Performance Agency' },
      { email: 'info@nordicpulse-media.example', domain: 'nordicpulse-media.com', title: 'NordicPulse B2B Branding Group' }
    ]
  },
  {
    name: '04. Luxury Real Estate, Architecture & Interior Design Studios',
    mode: 'DIRECT_AND_PARTNERSHIP',
    offer: '150MP Wall & Interior Mockups + Real Estate AI Concierge & Voice Agent + Turnkey Real Estate Web Kit + 1000-Page PDF Translator',
    sampleLeads: [
      { email: 'studio@kronos-arch.example', domain: 'kronos-architecture.com', title: 'Kronos Luxury Architecture & Interiors' },
      { email: 'info@aurelia-estates.example', domain: 'aurelia-estates.com', title: 'Aurelia Prime Real Estate Advisory' },
      { email: 'office@atelier-vance.example', domain: 'atelier-vance.design', title: 'Atelier Vance Spatial Design Studio' }
    ]
  },
  {
    name: '05. Fine Jewelry, Diamond Dealers & Luxury Watch Boutiques',
    mode: 'DIRECT_B2B',
    offer: 'Turnkey Luxury Watches & Diamonds Web Kits ($349/$1,490) + 150MP Product Renders & Glass Plaques + 24/7 VIP AI Concierge',
    sampleLeads: [
      { email: 'concierge@meridian-horology.example', domain: 'meridian-horology.com', title: 'Meridian Haute Horlogerie Boutique' },
      { email: 'info@lumina-diamonds.example', domain: 'lumina-diamonds.com', title: 'Lumina Fine Diamonds & Bespoke Joaillerie' },
      { email: 'sales@geneva-timevault.example', domain: 'geneva-timevault.ch', title: 'TimeVault Collector Watch House' }
    ]
  },
  {
    name: '10. Aesthetic Clinics, Cosmetic Dentistry & Longevity Centers',
    mode: 'DIRECT_B2B',
    offer: '24/7 AI Voice Receptionist & Calendar Appointment Setter + Clinical Longevity Web Kit + Medical Tourism Neural PDF Translator',
    sampleLeads: [
      { email: 'info@artis-longevity.example', domain: 'artis-longevity.ch', title: 'Artis Aesthetic Medicine & Longevity Clinic' },
      { email: 'contact@utoquai-med.example', domain: 'utoquai-med.ch', title: 'Utoquai Private Plastic Surgery & Laser' },
      { email: 'reception@pure-dentalstudio.example', domain: 'pure-dentalstudio.com', title: 'Pure Boutique Cosmetic Dentistry' }
    ]
  },
  {
    name: '03. Large-Format Printing, OOH Billboards & Signage Companies',
    mode: 'AGENCY_PARTNERSHIP',
    offer: '150MP Billboard Mockups, Wall Mockups & Executive Glass Plaque Mockups + 150MP Ultra-Print Stock Images + AI Mockup Studio',
    sampleLeads: [
      { email: 'sales@metrobigprint.example', domain: 'metrobigprint.com', title: 'Metro OOH & Large Format Print Hub' },
      { email: 'info@titan-signage.example', domain: 'titan-signage.de', title: 'Titan Architectural Signage & Billboards' },
      { email: 'studio@prism-ooh.example', domain: 'prism-ooh.com', title: 'Prism Urban Display & Ultra-Print Media' }
    ]
  }
];

const b2bCaseStudies = [
  {
    agency: "Apex Digital Group (Austin, TX)",
    system: "SEO & CRO Website Auditor Buyout",
    metric: "+340% Qualified B2B Leads",
    quote: "Instead of spending 8 weeks building an audit tool in-house, we deployed the V10 White-Label Auditor under our agency brand in 20 minutes. It closed 4 enterprise retainers in the first month."
  },
  {
    agency: "Nordic Studio Labs (Stockholm)",
    system: "AI Mockup & Visual Asset Studio",
    metric: "$14,200 Saved in Production",
    quote: "Having full HTML and n8n JSON ownership with zero monthly SaaS fees is a game changer. Our designers generate 8K client presentation mockups in seconds using our own OpenAI API key."
  },
  {
    agency: "ScaleFlow Automation (London)",
    system: "V10 B2B Webhook & Visual Concierge",
    metric: "< 2.1s Multilingual AI Quotes",
    quote: "We connected the V10 B2B Webhook and Floating Chat Widget powered by Groq. It scopes leads in English, German, and French automatically and escalates VIP buyers straight to WhatsApp."
  }
];
// === KRAJ DELA 2 OD 7 — ODMAH ISPOD NALEPI DEO 3 ===
// ============================================================================
// FILE: src/aiagents/AIAgentsShowcase.jsx (DEO 3 OD 7)
// ============================================================================
const normalizeAgentSlug = (agent) =>
  String(agent?.id || agent?.title || agent?.name || 'v10-ai-agent')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const parsePositivePriceNumber = (rawValue, fallback = 1900) => {
  const num = Number(String(rawValue ?? '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(num) && num > 0 ? Math.round(num * 100) / 100 : fallback;
};

const parseAgentCheckoutPricing = (agent) => {
  const slug = normalizeAgentSlug(agent);
  const title = agent?.title || agent?.name || 'V10 AI Agent';
  const raw = String(agent?.whiteLabelPrice || '$1,900');
  const rawMatches = raw.match(/\d[\d,]*(?:\.\d+)?/g) || [];
  const parsedNums = rawMatches
    .map((m) => parsePositivePriceNumber(m, 0))
    .filter((n) => n > 0);
  const firstNum = parsedNums[0] || 1900;
  const secondNum = parsedNums[1] || 0;

  if (slug.includes('aurelia-pulse')) {
    return {
      price: 199,
      availableTiers: [
        {
          id: `${slug}-kit`,
          name: `${title} — Commercial Drop-In Kit (.ZIP + n8n JSON)`,
          desc: 'Standalone Booking Bar + Sanitized 6-Node n8n Workflow',
          price: 199
        },
        {
          id: `${slug}-buyout`,
          name: `${title} — White-Label Agency Buyout (.ZIP + n8n JSON)`,
          desc: 'Unlimited Client Deployments + Full Source Ownership',
          price: 2900
        }
      ]
    };
  }

  if (agent?.isEnterpriseHermesTier) {
    const base = firstNum >= 1000 ? firstNum : 5900;
    const deposit = Math.max(1, Math.round(base / 2));
    return {
      price: deposit,
      availableTiers: [
        {
          id: `${slug}-sla-deposit`,
          name: `${title} — 50% SLA Deposit & Starter Architecture (.ZIP + n8n JSON)`,
          desc: '5-10 Business Days SLA Milestone 1 + Sanitized Architecture',
          price: deposit
        },
        {
          id: `${slug}-enterprise-full`,
          name: `${title} — Full Turnkey Enterprise Buyout (.ZIP + Deployment)`,
          desc: '100% Turnkey Multi-Agent Build + Live Domain Handover',
          price: base
        }
      ]
    };
  }

  if (secondNum > firstNum) {
    return {
      price: firstNum,
      availableTiers: [
        {
          id: `${slug}-standard`,
          name: `${title} — Turnkey White-Label License (.ZIP + n8n JSON)`,
          desc: '1 Company Domain + Sanitized n8n Workflow + HTML/React UI',
          price: firstNum
        },
        {
          id: `${slug}-agency`,
          name: `${title} — Agency White-Label Buyout (.ZIP + Source)`,
          desc: 'Multi-Client Agency White-Label + Deployment Support',
          price: secondNum
        }
      ]
    };
  }

  return {
    price: firstNum,
    availableTiers: [
      {
        id: `${slug}-whitelabel`,
        name: `${title} — Turnkey White-Label AI Agent (.ZIP + n8n JSON)`,
        desc: '100% Sanitized White-Label Package + n8n Workflow JSON',
        price: firstNum
      }
    ]
  };
};

const MASTER_58_AGENTS_CHECKOUT_PAYLOAD = {
  source: 'v10-ai-agents',
  agentId: 'ALL_V10_AGENTS',
  downloadFormat: 'master-json',
  paketId: 'v10-agent-all-58-master-json',
  productName: 'All 58 V10 AI Agents — Complete Master Catalog & n8n Workflows (.JSON)',
  price: 4990,
  availableTiers: [
    {
      id: 'v10-all-58-master-json',
      name: 'All 58 AI Agents — Complete Master Catalog & n8n Workflows (.JSON)',
      desc: 'Single sanitized master JSON containing all 58 agents & n8n workflows',
      price: 4990
    },
    {
      id: 'v10-all-58-master-vault-zip',
      name: 'All 58 AI Agents — Complete Master Turnkey Vault (.ZIP + All JSONs)',
      desc: 'All 58 turnkey .ZIP bundles + 58 individual JSONs + Master JSON',
      price: 9900
    }
  ],
  zipLink: '/downloads/ai-agents/V10_ALL_58_AI_AGENTS_MASTER.json',
  productCategory: 'software_studio',
  disableExclusiveBuyout: true
};

const STANDALONE_PRODUCT_CONFIGS = {
  'ai-workflows': {
    routeKey: '/ai-workflows',
    allowedGroups: ['catalog'],
    bundleUnlockToken: 'BUNDLE_29_WORKFLOWS',
    heroBadge: '29 Autonomous n8n Workflows • Sanitized BYOK Business Vault',
    heroTitle: '29 Autonomous n8n Business Workflows Vault',
    heroSubtitle:
      'Production-ready BYOK n8n business automations engineered for zero hardcoded secrets, one-time commercial ownership, and $0 recurring SaaS fees. Inspect any workflow\'s free Setup Guide before acquiring its turnkey .ZIP archive.',
    bundleAnchorId: 'bundle-29-workflows',
    bundleBadge: '29-WORKFLOW BUNDLE • COMPLETE n8n BUSINESS VAULT',
    bundlePriceTag: '$2,490 Master 29-Workflow JSON · $4,990 Full 29-Workflow .ZIP Vault',
    bundleTitle: '29-Workflow Complete n8n Business Bundle',
    bundleDesc:
      'Acquire all 29 sanitized BYOK n8n business workflows in one package — covering outreach, calendar booking, CRM triage, invoice OCR, voice receptionists, e-commerce, and real-time mobile alerts with 100% source ownership.',
    bundleButtonLabel: '⬇ ACQUIRE ALL 29 WORKFLOWS (.ZIP / JSON)',
    bundleTheme: 'cyan',
    searchPlaceholder: 'Search all 29 n8n business workflows...',
    countUnitLabel: 'Autonomous n8n Business Workflows',
    checkoutPayload: {
      source: 'v10-ai-agents',
      agentId: 'BUNDLE_29_WORKFLOWS',
      downloadFormat: 'master-json',
      paketId: 'v10-agent-bundle-29-workflows',
      productName: '29 Autonomous n8n Business Workflows Vault — Complete Bundle (.ZIP + n8n JSONs)',
      price: 2490,
      availableTiers: [
        {
          id: 'v10-bundle-29-workflows-json',
          name: '29 Autonomous n8n Business Workflows — Master Workflows (.JSON)',
          desc: 'All 29 sanitized BYOK n8n business workflows + master manifest JSON',
          price: 2490
        },
        {
          id: 'v10-bundle-29-workflows-zip',
          name: '29 Autonomous n8n Business Workflows — Full Turnkey Vault (.ZIP + UIs)',
          desc: 'All 29 turnkey .ZIP archives + HTML/React consoles + n8n JSONs',
          price: 4990
        }
      ],
      zipLink: '/downloads/ai-agents/V10_ALL_58_AI_AGENTS_MASTER.json',
      productCategory: 'software_studio',
      disableExclusiveBuyout: true
    }
  },
  'hermes-agents': {
    routeKey: '/hermes-agents',
    allowedGroups: ['hermes'],
    bundleUnlockToken: 'BUNDLE_15_HERMES',
    heroBadge: '15 Hermes White-Label AI Client Agents • Nous Hermes 3 Function-Calling',
    heroTitle: '15 Hermes White-Label AI Client Agents',
    heroSubtitle:
      'Domain-branded Nous Hermes 3 function-calling client agents spanning B2B Sales, Finance, Legal, Marketing, HR, Private Clinics, and Competitive Intelligence. Preview every agent\'s free Setup Guide before downloading its white-label .ZIP package.',
    bundleAnchorId: 'bundle-15-hermes',
    bundleBadge: '15-AGENT HERMES BUNDLE • FULL WHITE-LABEL CLIENT SUITE',
    bundlePriceTag: '$2,990 Master 15-Agent JSON · $5,990 Full 15-Agent White-Label .ZIP Vault',
    bundleTitle: '15-Agent Hermes White-Label Suite Bundle',
    bundleDesc:
      'Acquire all 15 white-label Hermes client agents (Sales Concierge, SDR Outreach, Pro-Forma Quoter, Luxury Real Estate, VIP Charter, ERP Extractor, Legal Auditor, RFP Writer & more) under one white-label commercial license.',
    bundleButtonLabel: '⬇ ACQUIRE ALL 15 HERMES AGENTS (.ZIP / JSON)',
    bundleTheme: 'amber',
    searchPlaceholder: 'Search all 15 Hermes white-label agents...',
    countUnitLabel: 'Hermes White-Label AI Client Agents',
    checkoutPayload: {
      source: 'v10-ai-agents',
      agentId: 'BUNDLE_15_HERMES',
      downloadFormat: 'master-json',
      paketId: 'v10-agent-bundle-15-hermes',
      productName: '15 Hermes White-Label AI Client Agents — Complete Bundle (.ZIP + Node/n8n JSONs)',
      price: 2990,
      availableTiers: [
        {
          id: 'v10-bundle-15-hermes-json',
          name: '15 Hermes White-Label AI Agents — Master Schemas & Workflows (.JSON)',
          desc: 'All 15 sanitized Hermes function-calling engines & JSON schemas',
          price: 2990
        },
        {
          id: 'v10-bundle-15-hermes-zip',
          name: '15 Hermes White-Label AI Agents — Complete Turnkey Vault (.ZIP + React UIs)',
          desc: 'All 15 white-label .ZIP bundles + custom React UIs + Railway routes',
          price: 5990
        }
      ],
      zipLink: '/downloads/ai-agents/V10_ALL_58_AI_AGENTS_MASTER.json',
      productCategory: 'software_studio',
      disableExclusiveBuyout: true
    }
  },
  'enterprise-agents': {
    routeKey: '/enterprise-agents',
    allowedGroups: ['flagship', 'core', 'enterprise'],
    bundleUnlockToken: 'BUNDLE_14_ENTERPRISE',
    heroBadge: '14 Flagship & Multi-Agent Enterprise AI Systems • 3-Agent Architecture',
    heroTitle: '14 Flagship & Multi-Agent Enterprise AI Systems',
    heroSubtitle:
      'Our 9 Flagship & Core commercial engines combined with 5 Enterprise Multi-Agent Hermes Operating Systems — featuring Deal Desk OS, Private RAG Vaults, VIP Charter Quoting, Autonomous Client Hunters, and Omnichannel Command Centers.',
    bundleAnchorId: 'bundle-14-enterprise',
    bundleBadge: '14-SYSTEM ENTERPRISE BUNDLE • FLAGSHIP (9) + MULTI-AGENT OS (5)',
    bundlePriceTag: '$4,490 Master 14-System JSON · $8,900 Full 14-System Enterprise .ZIP Vault',
    bundleTitle: '14-System Enterprise AI Operating Bundle',
    bundleDesc:
      'Acquire all 14 Flagship Core and Multi-Agent Enterprise AI operating systems together — 100% source code ownership, zero recurring SaaS fees, sanitized BYOK deployment, and verified instant download unlock.',
    bundleButtonLabel: '⬇ ACQUIRE ALL 14 ENTERPRISE SYSTEMS (.ZIP / JSON)',
    bundleTheme: 'indigo',
    searchPlaceholder: 'Search all 14 flagship & enterprise AI systems...',
    countUnitLabel: 'Flagship & Multi-Agent Enterprise AI Systems',
    checkoutPayload: {
      source: 'v10-ai-agents',
      agentId: 'BUNDLE_14_ENTERPRISE',
      downloadFormat: 'master-json',
      paketId: 'v10-agent-bundle-14-enterprise',
      productName: '14 Flagship & Multi-Agent Enterprise AI Systems — Complete Bundle (.ZIP + JSONs)',
      price: 4490,
      availableTiers: [
        {
          id: 'v10-bundle-14-enterprise-json',
          name: '14 Flagship & Multi-Agent Enterprise AI Systems — Master Workflows (.JSON)',
          desc: 'All 14 sanitized Flagship Core (9) + Multi-Agent Enterprise (5) workflows',
          price: 4490
        },
        {
          id: 'v10-bundle-14-enterprise-zip',
          name: '14 Flagship & Multi-Agent Enterprise AI Systems — Complete Turnkey Vault (.ZIP)',
          desc: 'All 14 turnkey .ZIP archives + Multi-Agent UIs + Railway/n8n stacks',
          price: 8900
        }
      ],
      zipLink: '/downloads/ai-agents/V10_ALL_58_AI_AGENTS_MASTER.json',
      productCategory: 'software_studio',
      disableExclusiveBuyout: true
    }
  }
};

const isAppSumoBrowserStudiosRecord = (data) => {
  if (!data || typeof data !== 'object') return false;
  const src = String(data.source || '').toLowerCase().trim();
  const plan = String(data.planId || data.plan_id || '').toLowerCase().trim();
  const scope = String(data.entitlementScope || '').toLowerCase().trim();
  return (
    src === 'appsumo' ||
    src.includes('appsumo') ||
    plan.includes('appsumo') ||
    scope === 'browser_studios_only' ||
    Boolean(data.licenseKey && !data.agentId && !data.paketId)
  );
};

export default function AIAgentsShowcase({ mode } = {}) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeModalAgent, setActiveModalAgent] = useState(null);
  const [activeSetupGuideAgent, setActiveSetupGuideAgent] = useState(null);
  const [pendingLoginPayload, setPendingLoginPayload] = useState(null);
  const [activeCheckoutPayload, setActiveCheckoutPayload] = useState(null);
  // Strictly populated from verified Firestore AI Agent purchases for the signed-in user
  // (never from AppSumo Browser Studios license or unverified localStorage flags).
  const [unlockedAgentIds, setUnlockedAgentIds] = useState([]);

  useV10AntiTheftShield(isAdmin);

  const loadUnlockedAgents = useCallback(async (user) => {
    if (!user?.uid || user.isAnonymous) {
      setUnlockedAgentIds([]);
      return [];
    }

    const cloudIds = [];
    const INACTIVE_STATUSES = ['REVOKED', 'DEACTIVATED', 'CANCELED', 'CANCELLED', 'REFUNDED'];
    const PAID_STATUSES = ['PAID', 'COMPLETED', 'ACTIVE', 'PLACENO', 'PLAĆENO'];

    const collectFromAgentPurchaseDoc = (data) => {
      if (!data || typeof data !== 'object') return;
      // AppSumo Browser Studios licenses unlock ONLY the 24 Browser Studios on /apps — NEVER /ai-agents.
      if (isAppSumoBrowserStudiosRecord(data)) return;

      const statusUpper = String(data.status || '').toUpperCase();
      if (INACTIVE_STATUSES.includes(statusUpper)) return;

      const isConfirmed =
        data.approved === true ||
        data.isPaid === true ||
        PAID_STATUSES.includes(statusUpper);
      if (!isConfirmed) return;

      if (data.agentId) {
        const cleanAgentId = String(data.agentId).trim();
        if (cleanAgentId) {
          cloudIds.push(cleanAgentId);
          if (cleanAgentId === 'ALL_V10_AGENTS') {
            cloudIds.push('v10-agent-all-58-master-json');
          }
        }
      }
      if (data.paketId) {
        const cleanPaketId = String(data.paketId).trim();
        if (cleanPaketId.startsWith('v10-agent-')) {
          cloudIds.push(cleanPaketId);
          cloudIds.push(cleanPaketId.replace(/^v10-agent-/, ''));
          if (cleanPaketId === 'v10-agent-all-58-master-json') {
            cloudIds.push('ALL_V10_AGENTS');
          } else if (cleanPaketId === 'v10-agent-bundle-29-workflows') {
            cloudIds.push('BUNDLE_29_WORKFLOWS');
          } else if (cleanPaketId === 'v10-agent-bundle-15-hermes') {
            cloudIds.push('BUNDLE_15_HERMES');
          } else if (cleanPaketId === 'v10-agent-bundle-14-enterprise') {
            cloudIds.push('BUNDLE_14_ENTERPRISE');
          }
        }
      }
      if (Array.isArray(data.agentIds)) {
        data.agentIds.forEach((id) => {
          const clean = String(id || '').trim();
          if (clean) cloudIds.push(clean);
        });
      }
    };

    try {
      // 1. Query v8_kupci by email (strictly explicit AI Agent purchases; AppSumo records excluded)
      if (user.email) {
        try {
          const emailQ = query(
            collection(db, 'v8_kupci'),
            where('email', '==', user.email.toLowerCase())
          );
          const emailSnap = await getDocs(emailQ);
          emailSnap.forEach((docSnap) => {
            collectFromAgentPurchaseDoc(docSnap.data());
          });
        } catch {
          // Ignore email query failure
        }
      }

      // 2. Query v8_kupci by uid (strictly explicit AI Agent purchases; AppSumo records excluded)
      try {
        const uidQ = query(collection(db, 'v8_kupci'), where('uid', '==', user.uid));
        const uidSnap = await getDocs(uidQ);
        uidSnap.forEach((docSnap) => {
          collectFromAgentPurchaseDoc(docSnap.data());
        });
      } catch {
        // Ignore uid query failure
      }

      // 3. Verify paid AI Agent orders in checkout ledger collections (paketId starting with v10-agent-)
      const orderCollections = ['v8_paypal_requests', 'v8_payoneer_requests', 'v8_crypto_requests'];
      await Promise.all(
        orderCollections.map(async (colName) => {
          try {
            const orderQ = query(collection(db, colName), where('uid', '==', user.uid));
            const orderSnap = await getDocs(orderQ);
            orderSnap.forEach((docSnap) => {
              const data = docSnap.data();
              if (!data || isAppSumoBrowserStudiosRecord(data)) return;
              const statusUpper = String(data.status || '').toUpperCase();
              if (INACTIVE_STATUSES.includes(statusUpper)) return;
              const isPaidOrder = data.isPaid === true || PAID_STATUSES.includes(statusUpper);
              if (!isPaidOrder) return;
              const cleanPaketId = String(data.paketId || '').trim();
              if (cleanPaketId.startsWith('v10-agent-')) {
                cloudIds.push(cleanPaketId);
                cloudIds.push(cleanPaketId.replace(/^v10-agent-/, ''));
                if (cleanPaketId === 'v10-agent-all-58-master-json') {
                  cloudIds.push('ALL_V10_AGENTS');
                } else if (cleanPaketId === 'v10-agent-bundle-29-workflows') {
                  cloudIds.push('BUNDLE_29_WORKFLOWS');
                } else if (cleanPaketId === 'v10-agent-bundle-15-hermes') {
                  cloudIds.push('BUNDLE_15_HERMES');
                } else if (cleanPaketId === 'v10-agent-bundle-14-enterprise') {
                  cloudIds.push('BUNDLE_14_ENTERPRISE');
                }
              }
            });
          } catch {
            // Ignore per-collection read failure
          }
        })
      );

      const merged = Array.from(new Set(cloudIds));
      setUnlockedAgentIds(merged);
      return merged;
    } catch {
      setUnlockedAgentIds([]);
      return [];
    }
  }, []);

  const triggerDirectFileDownload = useCallback((url, filename) => {
    if (!url || typeof document === 'undefined') return;
    const isExternal = /^https?:\/\//i.test(url);
    const link = document.createElement('a');
    link.href = url;
    if (isExternal) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    } else if (filename) {
      link.download = filename;
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  const buildAgentCheckoutPayload = useCallback((agent, format = 'zip') => {
    const cleanSlug = normalizeAgentSlug(agent);
    const agentTitle = agent?.title || agent?.name || 'V10 AI Agent';
    const { price, availableTiers } = parseAgentCheckoutPricing(agent);
    const isJson = format === 'json';
    const fallbackZipLink = isJson
      ? `/downloads/ai-agents/json/V10_${cleanSlug}.json`
      : `/downloads/ai-agents/V10_${cleanSlug}.zip`;
    const initialZipLink = isJson
      ? agent?.driveJsonUrl || fallbackZipLink
      : agent?.driveZipUrl || fallbackZipLink;

    return {
      source: 'v10-ai-agents',
      agentId: cleanSlug,
      downloadFormat: format,
      paketId: `v10-agent-${cleanSlug}`,
      productName: isJson
        ? `${agentTitle} — Turnkey White-Label AI Agent (n8n JSON + Manifest)`
        : `${agentTitle} — Turnkey White-Label AI Agent (.ZIP + n8n JSON)`,
      price,
      availableTiers,
      zipLink: initialZipLink,
      productCategory: 'software_studio',
      disableExclusiveBuyout: true
    };
  }, []);

  const isAgentEntitled = useCallback(
    (agentIdOrSlug, bundleUnlockToken = '') => {
      if (!currentUser || currentUser.isAnonymous) return false;
      if (isV10AdminUser(currentUser)) return true;
      const slug = String(agentIdOrSlug || '').trim();
      if (!slug) return false;
      return Boolean(
        unlockedAgentIds.includes('ALL_V10_AGENTS') ||
          (bundleUnlockToken && unlockedAgentIds.includes(bundleUnlockToken)) ||
          unlockedAgentIds.includes(slug) ||
          unlockedAgentIds.includes(`v10-agent-${slug}`)
      );
    },
    [currentUser, unlockedAgentIds]
  );

  const openCheckoutWithResolvedVaultUrl = useCallback(async (payload) => {
    if (!payload) return;
    setActiveCheckoutPayload(payload);
    if (payload.downloadFormat !== 'json') {
      try {
        const resolvedUrl = await lookupProtectedVaultUrl(db, {
          paketId: payload.paketId,
          fallbackZipLink: payload.zipLink
        });
        if (resolvedUrl && resolvedUrl !== payload.zipLink) {
          setActiveCheckoutPayload((prev) =>
            prev && prev.paketId === payload.paketId && prev.downloadFormat === payload.downloadFormat
              ? { ...prev, zipLink: resolvedUrl }
              : prev
          );
        }
      } catch {
        // Keep clean local fallback zipLink
      }
    }
  }, []);

  const handleAgentDownloadClick = useCallback(
    async (agent, format = 'zip') => {
      const payload = buildAgentCheckoutPayload(agent, format);
      const cleanSlug = payload.agentId;
      const liveUser =
        auth.currentUser && !auth.currentUser.isAnonymous
          ? auth.currentUser
          : currentUser && !currentUser.isAnonymous
          ? currentUser
          : null;

      // 1. Only explicit Admin or verified buyer of this AI Agent package -> instant download
      // (AppSumo Browser Studios licenses stay paywalled on /ai-agents)
      const activeBundleToken = STANDALONE_PRODUCT_CONFIGS[mode]?.bundleUnlockToken || '';
      if (liveUser && (isV10AdminUser(liveUser) || isAgentEntitled(cleanSlug, activeBundleToken))) {
        const filename = format === 'json' ? `V10_${cleanSlug}.json` : `V10_${cleanSlug}.zip`;
        let downloadUrl = payload.zipLink;
        if (format === 'zip') {
          try {
            const resolved = await lookupProtectedVaultUrl(db, {
              paketId: payload.paketId,
              fallbackZipLink: payload.zipLink
            });
            if (resolved) downloadUrl = resolved;
          } catch {
            // Fall back to local deliverable
          }
        }
        triggerDirectFileDownload(downloadUrl, filename);
        return;
      }

      // 2. If NOT signed in -> open official LoginRequiredModal
      if (!liveUser) {
        setPendingLoginPayload(payload);
        return;
      }

      // 3. Signed-in non-admin without AI Agent purchase (incl. AppSumo Browser Studios users) -> paywalled checkout
      await openCheckoutWithResolvedVaultUrl(payload);
    },
    [
      buildAgentCheckoutPayload,
      currentUser,
      isAgentEntitled,
      mode,
      openCheckoutWithResolvedVaultUrl,
      triggerDirectFileDownload
    ]
  );

  const handleStandaloneBundleClick = useCallback(
    async (bundlePayload) => {
      if (!bundlePayload) return;
      const payload = { ...bundlePayload };
      const liveUser =
        auth.currentUser && !auth.currentUser.isAnonymous
          ? auth.currentUser
          : currentUser && !currentUser.isAnonymous
          ? currentUser
          : null;

      if (liveUser && (isV10AdminUser(liveUser) || isAgentEntitled(payload.agentId, payload.agentId))) {
        let downloadUrl = payload.zipLink;
        try {
          const resolved = await lookupProtectedVaultUrl(db, {
            paketId: payload.paketId,
            fallbackZipLink: payload.zipLink
          });
          if (resolved) downloadUrl = resolved;
        } catch {
          // Fall back to local master bundle
        }
        triggerDirectFileDownload(downloadUrl, `V10_${payload.agentId}.json`);
        return;
      }

      if (!liveUser) {
        setPendingLoginPayload(payload);
        return;
      }

      await openCheckoutWithResolvedVaultUrl(payload);
    },
    [currentUser, isAgentEntitled, openCheckoutWithResolvedVaultUrl, triggerDirectFileDownload]
  );

  const handleMasterAll58JsonClick = useCallback(async () => {
    const payload = { ...MASTER_58_AGENTS_CHECKOUT_PAYLOAD };
    const liveUser =
      auth.currentUser && !auth.currentUser.isAnonymous
        ? auth.currentUser
        : currentUser && !currentUser.isAnonymous
        ? currentUser
        : null;

    if (liveUser && (isV10AdminUser(liveUser) || isAgentEntitled('ALL_V10_AGENTS'))) {
      let downloadUrl = payload.zipLink;
      try {
        const resolved = await lookupProtectedVaultUrl(db, {
          paketId: payload.paketId,
          fallbackZipLink: payload.zipLink
        });
        if (resolved) downloadUrl = resolved;
      } catch {
        // Fall back to local master JSON
      }
      triggerDirectFileDownload(downloadUrl, 'V10_ALL_58_AI_AGENTS_MASTER.json');
      return;
    }

    if (!liveUser) {
      setPendingLoginPayload(payload);
      return;
    }

    await openCheckoutWithResolvedVaultUrl(payload);
  }, [currentUser, isAgentEntitled, openCheckoutWithResolvedVaultUrl, triggerDirectFileDownload]);

  const handleCheckoutPaymentSuccess = useCallback(
    async ({ orderId } = {}) => {
      const targetPayload = activeCheckoutPayload;
      if (!targetPayload) return;

      const unlockedTokens = [targetPayload.agentId, targetPayload.paketId].filter(Boolean);
      setUnlockedAgentIds((prev) => Array.from(new Set([...prev, ...unlockedTokens])));

      const signedInUser = auth.currentUser && !auth.currentUser.isAnonymous ? auth.currentUser : currentUser;
      if (signedInUser?.email) {
        try {
          await addDoc(collection(db, 'v8_kupci'), {
            uid: signedInUser.uid,
            email: signedInUser.email.toLowerCase(),
            source: 'v10-ai-agents',
            agentId: targetPayload.agentId,
            paketId: targetPayload.paketId,
            productName: targetPayload.productName,
            zipLink: targetPayload.zipLink,
            orderId: orderId || '',
            approved: true,
            isPaid: true,
            status: 'PAID',
            unlockedAt: serverTimestamp()
          });
        } catch {
          // In-memory state + V8SecureCheckout ledger still unlock the user
        }
        void loadUnlockedAgents(signedInUser);
      }
    },
    [activeCheckoutPayload, currentUser, loadUnlockedAgents]
  );

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      const signedIn = user && !user.isAnonymous ? user : null;
      setCurrentUser(signedIn);
      setIsAdmin(isV10AdminUser(signedIn));
      void loadUnlockedAgents(signedIn);

      if (signedIn && typeof window !== 'undefined' && window.sessionStorage) {
        try {
          const rawPending = window.sessionStorage.getItem(PENDING_CHECKOUT_REDIRECT_KEY);
          if (rawPending) {
            const parsed = JSON.parse(rawPending);
            const isAgentCheckout =
              parsed?.source === 'v10-ai-agents' ||
              String(parsed?.paketId || '').startsWith('v10-agent-');
            if (isAgentCheckout) {
              window.sessionStorage.removeItem(PENDING_CHECKOUT_REDIRECT_KEY);
              void openCheckoutWithResolvedVaultUrl(parsed);
            }
          }
        } catch {
          // Ignore malformed sessionStorage entry
        }
      }
    });
    return () => unsubAuth();
  }, [loadUnlockedAgents, openCheckoutWithResolvedVaultUrl]);

  const N8N_AURELIA_PULSE_WEBHOOK = 'https://n8n-production-720dcf20.up.railway.app/webhook/aurelia-pulse';
  const N8N_B2B_CONCIERGE_WEBHOOK = 'https://n8n-production-720dcf20.up.railway.app/webhook/v10-concierge-webhook';
  const N8N_LEAD_HUNTER_INTAKE_WEBHOOK = 'https://n8n-production-720dcf20.up.railway.app/webhook/v10-b2b-intake';
  const N8N_MOCKUP_WEBHOOK = 'https://n8n-production-720dcf20.up.railway.app/webhook/mockup-engine';
  const N8N_SEO_WEBHOOK = 'https://n8n-production-720dcf20.up.railway.app/webhook/seo-auditor';
  const N8N_CAMPAIGN_WEBHOOK = 'https://n8n-production-720dcf20.up.railway.app/webhook/campaign-engine';

  const [selectedChainIdx, setSelectedChainIdx] = useState(0);
  const [chainCustomPrompt, setChainCustomPrompt] = useState(ENTERPRISE_CHAIN_SCENARIOS[0].defaultPrompt);
  const [chainActiveStep, setChainActiveStep] = useState(3);
  const [isChainRunning, setIsChainRunning] = useState(false);
  const [isHermesHunterOpen, setIsHermesHunterOpen] = useState(false);

  const [isMockupStudioOpen, setIsMockupStudioOpen] = useState(false);
  const [mockupSubject, setMockupSubject] = useState('');
  const [mockupEnv, setMockupEnv] = useState(STUDIO_ENVIRONMENTS[0].value);
  const [mockupLighting, setMockupLighting] = useState('Dramatic studio rim lighting, ray-traced reflections');
  const [mockupRatio, setMockupRatio] = useState('16:9');
  const [vipKey, setVipKey] = useState('');
  const [isRendering, setIsRendering] = useState(false);
  const [renderedImageUrl, setRenderedImageUrl] = useState(null);
  const [studioStatus, setStudioStatus] = useState('Viewport Standby');
  const [studioErrorMsg, setStudioErrorMsg] = useState('');
  const [showLockedNotice, setShowLockedNotice] = useState(false);

  const [isSeoStudioOpen, setIsSeoStudioOpen] = useState(false);
  const [auditUrl, setAuditUrl] = useState('https://aitoolsprosmart.com');
  const [auditGoal, setAuditGoal] = useState('B2B Enterprise Lead Generation & High-Ticket Sales');
  const [seoVipKey, setSeoVipKey] = useState('');
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditResult, setAuditResult] = useState(null);
  const [auditStatus, setAuditStatus] = useState('Scanner Standby');
  const [seoErrorMsg, setSeoErrorMsg] = useState('');
  const [showSeoLockedNotice, setShowSeoLockedNotice] = useState(false);

  const [isCampaignStudioOpen, setIsCampaignStudioOpen] = useState(false);
  const [campProduct, setCampProduct] = useState('AI Tools Pro Smart - V10 White-Label AI Systems');
  const [campAudience, setCampAudience] = useState('Digital Marketing Agencies, Web Studios & B2B Consultants');
  const [campOffer, setCampOffer] = useState('Acquire 100% source code ownership of turnkey AI systems (HTML/React Frontend + n8n Backend Workflows) for a one-time buyout ($3,000-$8,500) with zero monthly SaaS fees.');
  const [campTone] = useState('Executive B2B, Authoritative & High-ROI Focused');
  const [campVipKey, setCampVipKey] = useState('');
  const [isSynthesizingCamp, setIsSynthesizingCamp] = useState(false);
  const [campResult, setCampResult] = useState(null);
  const [campStatus, setCampStatus] = useState('Synthesizer Standby');
  const [campErrorMsg, setCampErrorMsg] = useState('');
  const [showCampLockedNotice, setShowCampLockedNotice] = useState(false);

  const [isAlertStudioOpen, setIsAlertStudioOpen] = useState(false);
  const [alertChannel, setAlertChannel] = useState('WhatsApp');
  const [alertBuyerName, setAlertBuyerName] = useState('Marcus Vance (Apex Charter Group)');
  const [alertBuyerEmail, setAlertBuyerEmail] = useState('m.vance@apexcharters-monaco.mc');
  const [alertProduct, setAlertProduct] = useState('Sapphire Voyages Exclusive Yacht Buyout + 150MP Kit');
  const [alertAmount, setAlertAmount] = useState('$1,490.00');
  const [alertPaymentMethod, setAlertPaymentMethod] = useState('Payoneer B2B Wire');
  const [alertWebhookUrl] = useState(N8N_B2B_CONCIERGE_WEBHOOK);
  const [isSendingAlert, setIsSendingAlert] = useState(false);
  const [alertDispatched, setAlertDispatched] = useState(false);
  const [alertAiReply, setAlertAiReply] = useState('');
  const [alertStatus, setAlertStatus] = useState('Listener Armed & Ready');

  const [isBookingStudioOpen, setIsBookingStudioOpen] = useState(false);
  const [bookingClientName, setBookingClientName] = useState('Alexander Lindqvist (Nordic SaaS Ventures)');
  const [bookingClientEmail, setBookingClientEmail] = useState('a.lindqvist@nordicsaas.se');
  const [bookingTopic, setBookingTopic] = useState('Full White-Label AI System Buyout & Custom Deployment');
  const [bookingBudget, setBookingBudget] = useState('$5,000 - $10,000 (Turnkey Enterprise)');
  const [bookingDate, setBookingDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().split('T')[0];
  });
  const [bookingSlot, setBookingSlot] = useState(AVAILABLE_TIME_SLOTS[1]);
  const [bookingPlatform] = useState('Google Meet + WhatsApp Confirmation');
  const [isBookingSubmitting, setIsBookingSubmitting] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [bookingAiReply, setBookingAiReply] = useState('');
  const [bookingStatus, setBookingStatus] = useState('Calendar Synced & Live');

  const [isB2BWebhookStudioOpen, setIsB2BWebhookStudioOpen] = useState(false);
  const [b2bLeadName, setB2bLeadName] = useState('Apex Luxury Aviation Holdings');
  const [b2bLeadEmail, setB2bLeadEmail] = useState('director@apexaviation.aero');
  const [b2bLeadCategory, setB2bLeadCategory] = useState('Turnkey B2B Landing Page Kits (8 Niches)');
  const [b2bLeadItem, setB2bLeadItem] = useState('Private Aviation Kit - Exclusive Buyout ($1,490)');
  const [b2bLeadMessage, setB2bLeadMessage] = useState('We want to acquire the Private Aviation Turnkey Kit with 150MP assets and V10 PDF Translator. Please send exact pricing and links.');
  const [isB2bSubmitting, setIsB2bSubmitting] = useState(false);
  const [b2bAgentReply, setB2bAgentReply] = useState('');
  const [b2bWhatsappLink, setB2bWhatsappLink] = useState('https://wa.me/381648201496');
  const [b2bStatus, setB2bStatus] = useState('Connected to Railway Cloud (Groq openai/gpt-oss-120b)');

  const [isLeadHunterStudioOpen, setIsLeadHunterStudioOpen] = useState(false);
  const [hunterCityIdx, setHunterCityIdx] = useState(0);
  const [hunterIndIdx, setHunterIndIdx] = useState(0);
  const [hunterLangMode, setHunterLangMode] = useState('Auto-Detect (EN / DE)');
  const [hunterTab, setHunterTab] = useState('pipeline');
  const [isHunterRunning, setIsHunterRunning] = useState(false);
  const [hunterSimulated, setHunterSimulated] = useState(true);
  const [hunterStatus, setHunterStatus] = useState('5-Engine Scraper + 20:00 CET Autonomous Closer Ready');

  const [isAureliaStudioOpen, setIsAureliaStudioOpen] = useState(false);
  const [isAureliaBarVisible, setIsAureliaBarVisible] = useState(true);
  const [isAureliaDrawerOpen, setIsAureliaDrawerOpen] = useState(false);
  const [aureliaService, setAureliaService] = useState(AURELIA_SERVICES[0]);
  const [aureliaDate, setAureliaDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().split('T')[0];
  });
  const [aureliaSlot, setAureliaSlot] = useState('13:00 CET');
  const [aureliaName, setAureliaName] = useState('');
  const [aureliaContact, setAureliaContact] = useState('');
  const [aureliaInput, setAureliaInput] = useState('');
  const [isAureliaSending, setIsAureliaSending] = useState(false);
  const [aureliaStatus, setAureliaStatus] = useState('Live Railway Webhook Connected (/webhook/aurelia-pulse)');
  const [aureliaMessages, setAureliaMessages] = useState([
    {
      role: 'assistant',
      text: 'Welcome to Aurelia Pulse VIP Desk. Select your preferred service, date, and CET slot, then ask any question in English, Serbian, German, or any language.'
    }
  ]);

  const location = useLocation();
  const navigate = useNavigate();
  const standaloneProduct = STANDALONE_PRODUCT_CONFIGS[mode] || null;
  const isTurnkeyMode =
    mode === 'turnkey' || (!mode && location.pathname === '/turnkey-kits');
  const [agentFilterGroup, setAgentFilterGroup] = useState('all');
  const [agentSearchQuery, setAgentSearchQuery] = useState('');

  useEffect(() => {
    const hash = location.hash || (typeof window !== 'undefined' ? window.location.hash : '');
    if (!isTurnkeyMode && hash === '#white-label-concierge') {
      navigate('/turnkey-kits#white-label-concierge', { replace: true });
      return undefined;
    }
    if (hash) {
      const targetId = hash.replace(/^#/, '');
      const timer = setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 120);
      return () => clearTimeout(timer);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [isTurnkeyMode, location.hash, location.pathname, navigate]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveModalAgent(null);
        setActiveSetupGuideAgent(null);
        setPendingLoginPayload(null);
        setActiveCheckoutPayload(null);
        setIsHermesHunterOpen(false);
        setIsMockupStudioOpen(false);
        setIsSeoStudioOpen(false);
        setIsCampaignStudioOpen(false);
        setIsAlertStudioOpen(false);
        setIsBookingStudioOpen(false);
        setIsB2BWebhookStudioOpen(false);
        setIsLeadHunterStudioOpen(false);
        setIsAureliaStudioOpen(false);
        setIsAureliaDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSelectChainScenario = (idx) => {
    setSelectedChainIdx(idx);
    setChainCustomPrompt(ENTERPRISE_CHAIN_SCENARIOS[idx].defaultPrompt);
    setChainActiveStep(3);
  };

  const handleRunEnterpriseChainDemo = (e) => {
    if (e) e.preventDefault();
    if (isChainRunning) return;
    setIsChainRunning(true);
    setChainActiveStep(1);
    setTimeout(() => setChainActiveStep(2), 650);
    setTimeout(() => {
      setChainActiveStep(3);
      setIsChainRunning(false);
    }, 1350);
  };

  const handlePrintEnterpriseSlaQuote = (sysItem) => {
    const win = window.open('', '_blank', 'width=900,height=880');
    if (!win) return;
    const quoteNo = `V10-ENT-${Date.now().toString().slice(-6)}`;
    const today = new Date().toISOString().slice(0, 10);
    const rawNumeric = parseFloat(String(sysItem.whiteLabelPrice).replace(/[^0-9.]/g, '')) || 5900;
    const depositHalf = (rawNumeric / 2).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    win.document.write(`
      <html>
        <head>
          <title>Enterprise Multi-Agent Pro-Forma ${quoteNo}</title>
          <style>
            body { font-family: Inter, Arial, sans-serif; padding: 40px; color: #0f172a; }
            .box { border: 2px solid #0f172a; padding: 32px; border-radius: 14px; }
            h1 { margin: 0 0 6px 0; font-size: 21px; text-transform: uppercase; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border-bottom: 1px solid #cbd5e1; padding: 12px 8px; text-align: left; font-size: 13px; }
          </style>
        </head>
        <body>
          <div class="box">
            <h1>AI TOOLS PRO SMART - Visionary Factory V10</h1>
            <p><strong>ENTERPRISE MULTI-AGENT PRO-FORMA &amp; SLA:</strong> ${quoteNo} &nbsp;|&nbsp; <strong>Date:</strong> ${today}</p>
            <table>
              <thead><tr><th>Enterprise Hermes System</th><th>Engineering SLA &amp; Payment Milestones</th><th>Total Fee</th></tr></thead>
              <tbody>
                <tr>
                  <td><strong>${sysItem.name}</strong><br/><span style="font-size:11px;color:#475569;">${sysItem.deliverables}</span></td>
                  <td><strong>5-10 Business Days SLA</strong><br/>• 50% Deposit ($${depositHalf}) to initiate engineering<br/>• 50% Balance ($${depositHalf}) upon deployment &amp; handover</td>
                  <td><strong>${sysItem.whiteLabelPrice}</strong></td>
                </tr>
              </tbody>
            </table>
            <p style="margin-top:24px;font-size:12px;color:#475569;">VIP Enterprise Desk: info@aitoolsprosmart.com | WhatsApp: +381 64 820 1496 | https://aitoolsprosmart.com/ai-agents</p>
          </div>
          <script>window.onload = () => window.print();</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  const handleStudioRender = async (e) => {
    e.preventDefault();
    setShowLockedNotice(false);
    setStudioErrorMsg('');
    if (!isAdmin && vipKey.trim().toUpperCase() !== 'V10VIP') {
      setShowLockedNotice(true);
      setStudioStatus('Public Preview Mode (Locked)');
      return;
    }
    setIsRendering(true);
    setRenderedImageUrl(null);
    setStudioStatus('Synthesizing 3D Scene...');
    try {
      const response = await fetch(N8N_MOCKUP_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: mockupSubject,
          environment: `${mockupEnv}. ${mockupLighting}`,
          aspect_ratio: mockupRatio
        })
      });
      if (!response.ok) throw new Error('Render error');
      const blob = await response.blob();
      setRenderedImageUrl(URL.createObjectURL(blob));
      setStudioStatus('Render Complete');
    } catch {
      setStudioErrorMsg('Preview Mode Notice: The live Railway Cloud Mockup Engine webhook is currently offline or unpublished. Verify the workflow is active in n8n or request a live VIP demo.');
      setStudioStatus('Preview Fallback Active');
    } finally {
      setIsRendering(false);
    }
  };

  const handleSeoAudit = async (e) => {
    e.preventDefault();
    setShowSeoLockedNotice(false);
    setSeoErrorMsg('');
    if (!isAdmin && seoVipKey.trim().toUpperCase() !== 'V10VIP') {
      setShowSeoLockedNotice(true);
      setAuditStatus('Public Preview Mode (Locked)');
      return;
    }
    setIsAuditing(true);
    setAuditResult(null);
    setAuditStatus('Auditing Target URL...');
    try {
      const response = await fetch(N8N_SEO_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: auditUrl.trim(), goal: auditGoal })
      });
      if (!response.ok) throw new Error('Audit request failed');
      const rawText = await response.text();
      const cleanedJson = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
      setAuditResult(JSON.parse(cleanedJson));
      setAuditStatus('Audit Complete');
    } catch {
      setSeoErrorMsg('Preview Mode Notice: The live Railway Cloud SEO & CRO Auditor webhook is currently offline or unpublished. Verify the workflow is active in n8n or request a live VIP audit.');
      setAuditStatus('Preview Fallback Active');
    } finally {
      setIsAuditing(false);
    }
  };

  const handleCampaignSynthesis = async (e) => {
    e.preventDefault();
    setShowCampLockedNotice(false);
    setCampErrorMsg('');
    if (!isAdmin && campVipKey.trim().toUpperCase() !== 'V10VIP') {
      setShowCampLockedNotice(true);
      setCampStatus('Public Preview Mode (Locked)');
      return;
    }
    setIsSynthesizingCamp(true);
    setCampResult(null);
    setCampStatus('Synthesizing 4 Channels...');
    try {
      const response = await fetch(N8N_CAMPAIGN_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product: campProduct.trim(),
          audience: campAudience.trim(),
          offer: campOffer.trim(),
          tone: campTone
        })
      });
      if (!response.ok) throw new Error('Campaign request failed');
      const rawText = await response.text();
      const cleanedJson = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
      setCampResult(JSON.parse(cleanedJson));
      setCampStatus('Campaign Ready');
    } catch {
      setCampErrorMsg('Preview Mode Notice: The live Railway Cloud Omnichannel Campaign webhook is currently offline or unpublished. Verify the workflow is active in n8n or request a live VIP synthesis.');
      setCampStatus('Preview Fallback Active');
    } finally {
      setIsSynthesizingCamp(false);
    }
  };

  const handleSimulateSaleAlert = async (e) => {
    e.preventDefault();
    setIsSendingAlert(true);
    setAlertDispatched(false);
    setAlertAiReply('');
    setAlertStatus(`Dispatching to ${alertChannel} via n8n...`);
    try {
      const targetUrl = alertWebhookUrl.trim() || N8N_B2B_CONCIERGE_WEBHOOK;
      const res = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: alertBuyerName,
          email: alertBuyerEmail,
          category: `Instant ${alertChannel} Sale Alert`,
          item: alertProduct,
          budget: alertAmount,
          message: `New high-ticket order paid via ${alertPaymentMethod} for ${alertProduct} (${alertAmount}). Provide a brief VIP onboarding confirmation.`
        })
      });
      const resData = await res.json();
      if (resData?.agent_reply) setAlertAiReply(resData.agent_reply);
      setAlertDispatched(true);
      setAlertStatus(`Delivered via n8n Groq Engine to ${alertChannel}`);
    } catch {
      setAlertDispatched(true);
      setAlertStatus(`Simulated ${alertChannel} Push Preview`);
    } finally {
      setIsSendingAlert(false);
    }
  };

  const handleConfirmAppointment = async (e) => {
    e.preventDefault();
    setIsBookingSubmitting(true);
    setBookingConfirmed(false);
    setBookingAiReply('');
    setBookingStatus('Locking Calendar Slot & Dispatching via V10 Webhook...');
    try {
      const res = await fetch(N8N_B2B_CONCIERGE_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: bookingClientName,
          email: bookingClientEmail,
          category: 'Executive Consultation Booking',
          item: bookingTopic,
          date: `${bookingDate} at ${bookingSlot}`,
          budget: bookingBudget,
          message: `Please confirm my executive consultation call on ${bookingDate} at ${bookingSlot} via ${bookingPlatform} regarding ${bookingTopic} (Budget: ${bookingBudget}).`
        })
      });
      const resData = await res.json();
      if (resData?.agent_reply) setBookingAiReply(resData.agent_reply);
      setBookingConfirmed(true);
      setBookingStatus(`Slot Confirmed (${bookingDate} @ ${bookingSlot})`);
    } catch {
      setBookingConfirmed(true);
      setBookingStatus(`Slot Confirmed (${bookingDate} @ ${bookingSlot})`);
    } finally {
      setIsBookingSubmitting(false);
    }
  };

  const handleB2BWebhookSubmit = async (e) => {
    e.preventDefault();
    setIsB2bSubmitting(true);
    setB2bAgentReply('');
    setB2bStatus('Querying V10 B2B Webhook (Groq openai/gpt-oss-120b)...');
    const payload = {
      name: b2bLeadName,
      email: b2bLeadEmail,
      category: b2bLeadCategory,
      item: b2bLeadItem,
      message: b2bLeadMessage
    };
    try {
      let resData;
      if (typeof window !== 'undefined' && typeof window.sendV10ConciergeLead === 'function') {
        resData = await window.sendV10ConciergeLead(payload);
      } else {
        const res = await fetch(N8N_B2B_CONCIERGE_WEBHOOK, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        resData = await res.json();
      }
      setB2bAgentReply(resData?.agent_reply || 'Thank you! Your inquiry has been processed by Visionary Factory V10.');
      if (resData?.whatsapp_direct_link) setB2bWhatsappLink(resData.whatsapp_direct_link);
      setB2bStatus('✓ Live Response Received (< 2.1s via Railway Cloud)');
    } catch {
      setB2bAgentReply('Ensure your n8n workflow "V10 B2B Webhook - NEW (Groq)" is Published on Railway Cloud. Direct VIP escalation is available via WhatsApp below.');
      setB2bStatus('Offline Fallback Mode');
    } finally {
      setIsB2bSubmitting(false);
    }
  };

  const handleRunLeadHunterDemo = (e) => {
    e.preventDefault();
    setIsHunterRunning(true);
    const chosenCity = LEAD_HUNTER_SAMPLE_CITIES[hunterCityIdx];
    setHunterStatus(`Scanning ${chosenCity.city} (${chosenCity.country}) across 5 Search Engines...`);
    setTimeout(() => {
      setIsHunterRunning(false);
      setHunterSimulated(true);
      setHunterStatus(`✓ Verified B2B Leads Synced to Google Sheets (${chosenCity.city}) • Queued for 12-Min Drip & 20:00 CET Report`);
    }, 850);
  };

  const handleAureliaSend = async (e, customPrompt) => {
    if (e) e.preventDefault();
    const messageToSend = (customPrompt !== undefined ? customPrompt : aureliaInput).trim();
    if (!messageToSend || isAureliaSending) return;

    const clientName = aureliaName.trim() || 'VIP Visitor';
    const rawContact = aureliaContact.trim();
    const isEmail = rawContact.includes('@');

    setAureliaMessages((prev) => [...prev, { role: 'user', text: messageToSend }]);
    if (customPrompt === undefined) setAureliaInput('');
    setIsAureliaSending(true);
    setAureliaStatus('Dispatching to Railway n8n + Mobile Push Alarm...');

    const payload = {
      brandName: 'Aurelia Pulse VIP Desk',
      name: clientName,
      email: isEmail ? rawContact : 'vip-lead@aitoolsprosmart.com',
      phone: !isEmail && rawContact ? rawContact : '+381648201496',
      category: 'Direct Website Booking',
      item: aureliaService,
      budget: 'VIP Priority',
      date: `${aureliaDate} at ${aureliaSlot}`,
      pageUrl: typeof window !== 'undefined' ? window.location.href : 'https://aitoolsprosmart.com/ai-agents',
      message: messageToSend
    };

    try {
      const res = await fetch(N8N_AURELIA_PULSE_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const resData = await res.json();
      const replyText =
        resData?.reply ||
        resData?.agent_reply ||
        resData?.output ||
        resData?.message ||
        `Thank you, ${clientName}. Your booking inquiry for "${aureliaService}" on ${aureliaDate} at ${aureliaSlot} has been logged and an instant alert has been sent to our manager.`;

      setAureliaMessages((prev) => [...prev, { role: 'assistant', text: replyText }]);
      setAureliaStatus(`✓ Live Reply & Mobile Push Dispatched (${aureliaDate} @ ${aureliaSlot})`);
    } catch {
      setAureliaMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Thank you, ${clientName}. Your slot request for "${aureliaService}" (${aureliaDate} at ${aureliaSlot}) is noted. For immediate VIP priority, connect on WhatsApp (+381648201496).`
        }
      ]);
      setAureliaStatus('Fallback Confirmation Active');
    } finally {
      setIsAureliaSending(false);
    }
  };

  const selectedHunterCity = LEAD_HUNTER_SAMPLE_CITIES[hunterCityIdx] || LEAD_HUNTER_SAMPLE_CITIES[0];
  const selectedHunterInd = LEAD_HUNTER_INDUSTRIES[hunterIndIdx] || LEAD_HUNTER_INDUSTRIES[0];
  const effectiveHunterLang =
    hunterLangMode === 'German (DE)'
      ? 'German'
      : hunterLangMode === 'English (EN)'
      ? 'English'
      : selectedHunterCity.lang;

  const sampleCompanyTitle = selectedHunterInd.sampleLeads[0]?.title || 'Executive Partner Studio';
  const isPartnerPitch = selectedHunterInd.mode.includes('PARTNERSHIP');

  const generatedSampleEmailSubject =
    effectiveHunterLang === 'German'
      ? isPartnerPitch
        ? `B2B & White-Label Partnerschaft für ${sampleCompanyTitle} | AI Agents, 150MP Mockups & Neural PDF`
        : `Maßgeschneiderte AI-Automatisierung & 150MP Visual-Systeme für ${sampleCompanyTitle}`
      : isPartnerPitch
      ? `B2B & White-Label Partnership with ${sampleCompanyTitle} | AI Agents, 150MP Mockups & UI/UX`
      : `24/7 AI Automation & 150MP Visual Infrastructure for ${sampleCompanyTitle}`;

  const generatedSampleEmailBody =
    effectiveHunterLang === 'German'
      ? `Guten Tag liebes Team von ${sampleCompanyTitle},

ich bin auf Ihre Arbeit in ${selectedHunterCity.city} (${selectedHunterCity.country}) aufmerksam geworden und möchte Ihnen eine direkte B2B- & White-Label-Kooperation vorschlagen.

Empfohlener Fokus für Ihr Profil: ${selectedHunterInd.offer}.

Unser gesamtes sofort verfügbares B2B-Ökosystem (100 % IP-Übertragung, keine monatlichen SaaS-Gebühren):
- White-Label AI Agents & Turnkey Luxury Web Kits ($349 / $1,490 Buyout): https://aitoolsprosmart.com/ai-agents
- 150MP Master Mockups (Wall, Billboard & Executive Glass Plaques): https://aitoolsprosmart.com/standard-mockup
- UI/UX Design & V10 Vault (inkl. Master .PSD-Dateien): https://aitoolsprosmart.com/ui-ux/vault
- Massive Neural PDF Translator (bis zu 1.000 Seiten, 100 % identisches Layout): https://aitoolsprosmart.com/pdf-translator
- 150MP Ultra-Print & 4K UHD Commercial Stock (kostenloses Testpaket): https://aitoolsprosmart.com/stock

Hätten Sie diese Woche 10 Minuten Zeit für einen kurzen Austausch zu einer Partnerschaft?

Beste Grüße
Goran Damnjanovic
Founder | AI Tools Pro Smart (Visionary Factory V10)`
      : `Hello ${sampleCompanyTitle} Team,

I recently reviewed your work in ${selectedHunterCity.city} (${selectedHunterCity.country}) and wanted to reach out regarding a direct B2B & White-Label partnership.

Top recommended fit for your operations: ${selectedHunterInd.offer}.

Explore our complete live B2B commercial ecosystem (one-time buyout, zero monthly SaaS fees):
- Custom White-Label AI Agents & Turnkey Luxury Web Kits ($349 / $1,490 Buyout): https://aitoolsprosmart.com/ai-agents
- 150MP Master Mockups (Architectural Wall, Billboard & Glass Plaques): https://aitoolsprosmart.com/standard-mockup
- UI/UX Design & V10 Vault (with open Master .PSD source files): https://aitoolsprosmart.com/ui-ux/vault
- Massive Neural PDF Translator (up to 1,000 pages, 100% intact layout - 5 pages free): https://aitoolsprosmart.com/pdf-translator
- 150MP Ultra-Print & 4K UHD Commercial Stock (free 150MP sample): https://aitoolsprosmart.com/stock

Would you be open to a quick conversation regarding an agency/B2B partnership or testing a complimentary sample?

Best regards,
Goran Damnjanovic
Founder | AI Tools Pro Smart (Visionary Factory V10)`;

  const copyToClipboard = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  const getColorClasses = (theme) => {
    if (theme === 'amber') return { text: 'text-amber-400', bg: 'bg-amber-500/20', border: 'border-amber-500/40', shadow: 'shadow-[0_0_35px_rgba(245,158,11,0.18)]', button: 'bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-black shadow-amber-500/30', modalBg: 'bg-amber-950/40', modalBorder: 'border-amber-400/60', modalHover: 'hover:bg-amber-900/50' };
    if (theme === 'cyan') return { text: 'text-cyan-400', bg: 'bg-cyan-600/20', border: 'border-cyan-500/30', shadow: 'shadow-[0_0_30px_rgba(8,145,178,0.15)]', button: 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-600/30', modalBg: 'bg-cyan-900/50', modalBorder: 'border-cyan-400/60', modalHover: 'hover:bg-cyan-800/60' };
    if (theme === 'emerald') return { text: 'text-emerald-400', bg: 'bg-emerald-600/20', border: 'border-emerald-500/30', shadow: 'shadow-[0_0_30px_rgba(16,185,129,0.15)]', button: 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30', modalBg: 'bg-emerald-900/50', modalBorder: 'border-emerald-400/60', modalHover: 'hover:bg-emerald-800/60' };
    if (theme === 'indigo') return { text: 'text-indigo-400', bg: 'bg-indigo-600/20', border: 'border-indigo-500/30', shadow: 'shadow-[0_0_30px_rgba(79,70,229,0.15)]', button: 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30', modalBg: 'bg-indigo-900/50', modalBorder: 'border-indigo-400/60', modalHover: 'hover:bg-indigo-800/60' };
    return { text: 'text-blue-400', bg: 'bg-blue-600/20', border: 'border-blue-500/30', shadow: 'shadow-[0_0_30px_rgba(37,99,235,0.15)]', button: 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/30', modalBg: 'bg-blue-900/50', modalBorder: 'border-blue-400/60', modalHover: 'hover:bg-blue-800/60' };
  };

  const visualConcierge = {
    id: 'visual-concierge-main',
    name: "Visual Concierge (Floating Chat + Studio)",
    shortDesc: "24/7 Floating Chat Widget & Mockup Routing",
    longDesc: "Includes both the live Visual Concierge Floating Chat Widget (powered by n8n & Groq openai/gpt-oss-120b) trained on the entire V10 ecosystem and the 8K Commercial Mockup Studio.",
    deliverables: "Visual Concierge - Floating Chat Widget.json + index.html + README.md",
    whiteLabelPrice: "$4,000 - $7,000",
    icon: Bot,
    colorTheme: 'blue',
    hasLiveStudio: true,
    hasB2BWebhookStudio: true
  };

  const salesScoper = {
    id: 'b2b-sales-scoper-main',
    name: "B2B Sales Scoper (V10 B2B Webhook)",
    shortDesc: "Automated Multilingual Project Quotes & WhatsApp Routing",
    longDesc: "Powered by our live V10 B2B Webhook - NEW (Groq) workflow. Receives B2B form inquiries, detects any client language automatically, calculates accurate package quotes across all 8 Turnkey Niches and 30+ AI Agents, and returns a structured JSON response with direct WhatsApp VIP escalation.",
    deliverables: "V10 B2B Webhook - NEW (Groq).json + index.html + README.md",
    whiteLabelPrice: "$4,000 - $8,000",
    icon: Briefcase,
    colorTheme: 'emerald',
    hasB2BWebhookStudio: true
  };

  const techEngineer = {
    id: 'tech-24-7-engineer-main',
    name: "Tech 24/7 Engineer",
    shortDesc: "Dev & Infrastructure Support",
    longDesc: "Provides round-the-clock autonomous infrastructure support, resolving technical queries, diagnosing errors, and assisting with React, Vite, and self-hosted n8n deployments seamlessly.",
    deliverables: "Frontend Support Console (React/HTML) + n8n Tech Diagnostic Workflow (.JSON)",
    whiteLabelPrice: "$5,000 - $10,000",
    icon: Cpu,
    colorTheme: 'indigo'
  };

  const activeChainScenario = ENTERPRISE_CHAIN_SCENARIOS[selectedChainIdx] || ENTERPRISE_CHAIN_SCENARIOS[0];

  const all58Agents = useMemo(() => {
    const tagged = [
      ...priorityFlagshipSystems.map((item) => ({
        ...item,
        vaultGroup: 'flagship',
        vaultGroupLabel: 'Flagship Systems'
      })),
      ...[visualConcierge, salesScoper, techEngineer].map((item) => ({
        ...item,
        vaultGroup: 'core',
        vaultGroupLabel: 'Core Sales & Ops'
      })),
      ...aiAgentsList.map((item) => ({
        ...item,
        vaultGroup: 'catalog',
        vaultGroupLabel: 'BYOK n8n Catalog'
      })),
      ...hermesWhiteLabelAgentsList.map((item) => ({
        ...item,
        vaultGroup: 'hermes',
        vaultGroupLabel: 'Hermes White-Label'
      })),
      ...enterpriseHermesSystemsList.map((item) => ({
        ...item,
        vaultGroup: 'enterprise',
        vaultGroupLabel: 'Enterprise Multi-Agent'
      }))
    ];
    return tagged.map((item, idx) => ({ ...item, vaultIndex: idx + 1 }));
    // visualConcierge / salesScoper / techEngineer are static descriptors built above
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const agentFilterTabs = useMemo(
    () => [
      { id: 'all', label: 'All Agents', count: all58Agents.length },
      { id: 'flagship-core', label: 'Flagship & Core', count: priorityFlagshipSystems.length + 3 },
      { id: 'catalog', label: 'n8n Workflow Vault', count: aiAgentsList.length },
      { id: 'hermes', label: 'Hermes White-Label', count: hermesWhiteLabelAgentsList.length },
      { id: 'enterprise', label: 'Enterprise Multi-Agent', count: enterpriseHermesSystemsList.length }
    ],
    [all58Agents.length]
  );

  const scopedProductAgents = useMemo(() => {
    if (!standaloneProduct) return all58Agents;
    return all58Agents
      .filter((agent) => standaloneProduct.allowedGroups.includes(agent.vaultGroup))
      .map((agent, idx) => ({ ...agent, vaultIndex: idx + 1 }));
  }, [all58Agents, standaloneProduct]);

  const filtered58Agents = useMemo(() => {
    const q = agentSearchQuery.trim().toLowerCase();
    const baseList = standaloneProduct ? scopedProductAgents : all58Agents;
    return baseList.filter((agent) => {
      if (!standaloneProduct) {
        if (agentFilterGroup === 'flagship-core') {
          if (agent.vaultGroup !== 'flagship' && agent.vaultGroup !== 'core') return false;
        } else if (agentFilterGroup !== 'all' && agent.vaultGroup !== agentFilterGroup) {
          return false;
        }
      }
      if (!q) return true;
      const hay = `${agent.name || ''} ${agent.shortDesc || ''} ${agent.longDesc || ''} ${agent.deliverables || ''} ${agent.hermesCode || ''} ${agent.vaultGroupLabel || ''} ${agent.id || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [all58Agents, scopedProductAgents, standaloneProduct, agentFilterGroup, agentSearchQuery]);

  const renderAgentDownloadActions = (agent, { closeModalFirst = false } = {}) => {
    const cleanSlug = normalizeAgentSlug(agent);
    const unlocked = isAgentEntitled(cleanSlug, standaloneProduct?.bundleUnlockToken || '');
    return (
      <div className="flex items-stretch gap-2 w-full">
        <button
          type="button"
          onClick={() => {
            if (closeModalFirst) setActiveModalAgent(null);
            void handleAgentDownloadClick(agent, 'zip');
          }}
          title="Complete Turnkey .ZIP Package (includes production n8n .JSON workflow, frontend code & Setup Guide)"
          className={`flex-1 py-3.5 px-4 rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg transition transform hover:brightness-110 cursor-pointer ${
            unlocked
              ? 'bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 text-black shadow-emerald-500/30'
              : 'bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400 text-black shadow-amber-500/25 border border-amber-200/70'
          }`}
        >
          <span>⬇ DOWNLOAD ZIP</span>
          {unlocked && (
            <span className="px-1.5 py-0.5 rounded bg-black/20 text-[9px] font-black">UNLOCKED</span>
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            if (closeModalFirst) setActiveModalAgent(null);
            setActiveSetupGuideAgent(agent);
          }}
          title="Free Pre-Purchase Setup Guide & BYOK Requirements (No Login Required)"
          className="px-3.5 py-3.5 rounded-xl bg-[#091224] hover:bg-[#11203d] border-2 border-[#D4AF37]/70 hover:border-[#F3E5AB] text-[#F3E5AB] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shrink-0 shadow-md transition cursor-pointer"
        >
          <span>📄 SETUP GUIDE</span>
        </button>
      </div>
    );
  };
// === KRAJ DELA 3 OD 7 — ODMAH ISPOD NALEPI DEO 4 ===
// ============================================================================
  // FILE: src/aiagents/AIAgentsShowcase.jsx (DEO 4 OD 7)
  // ============================================================================
  return (
    <div
      className="min-h-screen bg-[#121722] text-white py-24 pb-36 px-4 sm:px-6 font-sans relative z-10"
      data-v10-protected="true"
      onContextMenu={(e) => !isAdmin && e.preventDefault()}
    >
      <V10SeoHelmet
        routeKey={
          standaloneProduct
            ? standaloneProduct.routeKey
            : isTurnkeyMode
            ? '/turnkey-kits'
            : '/ai-agents'
        }
      />

      <V10HermesHunterModal
        isOpen={isHermesHunterOpen}
        onClose={() => setIsHermesHunterOpen(false)}
      />

      <V10AgentSetupGuideModal
        agent={activeSetupGuideAgent}
        isOpen={Boolean(activeSetupGuideAgent)}
        onClose={() => setActiveSetupGuideAgent(null)}
        isZipUnlocked={
          activeSetupGuideAgent
            ? isAgentEntitled(
                normalizeAgentSlug(activeSetupGuideAgent),
                standaloneProduct?.bundleUnlockToken || ''
              )
            : false
        }
        onDownloadZipClick={(targetAgent) => void handleAgentDownloadClick(targetAgent, 'zip')}
      />

      <LoginRequiredModal
        isOpen={Boolean(pendingLoginPayload)}
        onClose={() => setPendingLoginPayload(null)}
        mode="checkout"
        packageName={pendingLoginPayload?.productName || 'V10 AI Agent Package'}
        price={pendingLoginPayload?.price || 0}
        pendingCheckoutPayload={pendingLoginPayload}
        onLoginSuccess={async (loggedInUser) => {
          const nextPayload = pendingLoginPayload;
          setPendingLoginPayload(null);
          let refreshedIds = [];
          if (loggedInUser) {
            setCurrentUser(loggedInUser);
            setIsAdmin(isV10AdminUser(loggedInUser));
            refreshedIds = await loadUnlockedAgents(loggedInUser);
          }
          if (nextPayload) {
            const isNowEntitled =
              isV10AdminUser(loggedInUser) ||
              refreshedIds.includes('ALL_V10_AGENTS') ||
              refreshedIds.includes(nextPayload.agentId) ||
              refreshedIds.includes(nextPayload.paketId);
            if (isNowEntitled) {
              const filename =
                nextPayload.downloadFormat === 'master-json'
                  ? 'V10_ALL_58_AI_AGENTS_MASTER.json'
                  : nextPayload.downloadFormat === 'json'
                  ? `V10_${nextPayload.agentId}.json`
                  : `V10_${nextPayload.agentId}.zip`;
              let downloadUrl = nextPayload.zipLink;
              if (nextPayload.downloadFormat !== 'json') {
                try {
                  const resolved = await lookupProtectedVaultUrl(db, {
                    paketId: nextPayload.paketId,
                    fallbackZipLink: nextPayload.zipLink
                  });
                  if (resolved) downloadUrl = resolved;
                } catch {
                  // Keep local fallback
                }
              }
              triggerDirectFileDownload(downloadUrl, filename);
              return;
            }
            await openCheckoutWithResolvedVaultUrl(nextPayload);
          }
        }}
      />

      <V8SecureCheckout
        isOpen={Boolean(activeCheckoutPayload)}
        onClose={() => setActiveCheckoutPayload(null)}
        paketId={activeCheckoutPayload?.paketId || null}
        productName={activeCheckoutPayload?.productName || ''}
        price={activeCheckoutPayload?.price || 0}
        availableTiers={activeCheckoutPayload?.availableTiers || []}
        zipLink={activeCheckoutPayload?.zipLink || ''}
        productCategory={activeCheckoutPayload?.productCategory || 'software_studio'}
        disableExclusiveBuyout={activeCheckoutPayload?.disableExclusiveBuyout ?? true}
        onPaymentSuccess={handleCheckoutPaymentSuccess}
      />

      {/* ========================================================= */}
      {/* 8. AURELIA PULSE - 24/7 AI CONCIERGE & BOOKING MODAL      */}
      {/* ========================================================= */}
      {isAureliaStudioOpen && (
        <div
          onClick={() => setIsAureliaStudioOpen(false)}
          className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center p-3 sm:p-6 backdrop-blur-xl overflow-y-auto pt-20"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#070a14] border-2 border-[#eab308]/50 rounded-3xl max-w-6xl w-full relative shadow-[0_0_95px_rgba(234,179,8,0.22)] p-5 sm:p-8 my-auto"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#facc15] to-[#ca8a04] flex items-center justify-center font-black text-black shadow-lg shadow-amber-500/25">
                  <Sparkles size={22} />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white">
                      Aurelia Pulse - 24/7 AI Concierge &amp; Booking Bar
                    </h2>
                    <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full">
                      ● LIVE RAILWAY N8N + GROQ
                    </span>
                    <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-400/40 rounded-full">
                      $199 COMMERCIAL KIT / $2,900 BUYOUT
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Active Webhook: <code className="text-amber-300">{N8N_AURELIA_PULSE_WEBHOOK}</code> • Multilingual AI + Instant Phone Push Alarm
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsAureliaStudioOpen(false)}
                className="relative z-50 text-white bg-red-500/20 hover:bg-red-500 border border-red-500/40 p-2.5 rounded-full transition-all cursor-pointer"
              >
                <X size={22} />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form onSubmit={(e) => handleAureliaSend(e)} className="lg:col-span-5 space-y-4 bg-black/60 border border-white/10 rounded-2xl p-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">1. Your Name</label>
                    <input
                      type="text"
                      value={aureliaName}
                      onChange={(e) => setAureliaName(e.target.value)}
                      placeholder="e.g. Goran / Client Name"
                      className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-[#facc15] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">2. Phone / WhatsApp / Email</label>
                    <input
                      type="text"
                      value={aureliaContact}
                      onChange={(e) => setAureliaContact(e.target.value)}
                      placeholder="+38164... or client@company.com"
                      className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-[#facc15] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">3. Service on Booking Bar</label>
                  <select
                    value={aureliaService}
                    onChange={(e) => setAureliaService(e.target.value)}
                    className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-amber-300 font-bold focus:border-[#facc15] focus:outline-none"
                  >
                    {AURELIA_SERVICES.map((srv) => (
                      <option key={srv} value={srv}>{srv}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">4. Preferred Date</label>
                    <input
                      type="date"
                      value={aureliaDate}
                      onChange={(e) => setAureliaDate(e.target.value)}
                      className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-[#facc15] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">5. CET Time Slot</label>
                    <select
                      value={aureliaSlot}
                      onChange={(e) => setAureliaSlot(e.target.value)}
                      className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-emerald-400 font-bold focus:border-[#facc15] focus:outline-none"
                    >
                      {AVAILABLE_TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>{slot}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300">6. Ask AI or Confirm Slot (Any Language)</label>
                    <span className="text-[10px] text-amber-400 font-bold">SR / EN / DE / FR+</span>
                  </div>
                  <textarea
                    rows="3"
                    value={aureliaInput}
                    onChange={(e) => setAureliaInput(e.target.value)}
                    placeholder="Write in any language to book or ask..."
                    className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-[#facc15] focus:outline-none resize-none"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAureliaInput('Dobar dan, želim da potvrdim ovaj termin u 13h i zanima me kako funkcioniše Aurelia Pulse paket za naš sajt?')}
                      className="text-[10px] bg-white/5 hover:bg-white/10 text-slate-300 px-2.5 py-1 rounded border border-white/10 transition cursor-pointer"
                    >
                      🇷🇸 Srpski Test
                    </button>
                    <button
                      type="button"
                      onClick={() => setAureliaInput('Hello, I want to lock in this slot and get the $199 Aurelia Pulse AI Booking Bar installed on our company website.')}
                      className="text-[10px] bg-white/5 hover:bg-white/10 text-slate-300 px-2.5 py-1 rounded border border-white/10 transition cursor-pointer"
                    >
                      🇬🇧 English Test
                    </button>
                    <button
                      type="button"
                      onClick={() => setAureliaInput('Hallo, ist dieser Termin noch frei? Wir möchten die Aurelia Pulse AI-Buchungsleiste für unsere Agentur erwerben.')}
                      className="text-[10px] bg-white/5 hover:bg-white/10 text-slate-300 px-2.5 py-1 rounded border border-white/10 transition cursor-pointer"
                    >
                      🇩🇪 Deutsch Test
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isAureliaSending}
                  className="w-full py-3.5 bg-gradient-to-r from-[#facc15] to-[#eab308] hover:from-amber-300 hover:to-amber-400 text-black font-black uppercase tracking-widest rounded-xl text-xs shadow-lg shadow-amber-500/25 transition-all cursor-pointer"
                >
                  {isAureliaSending ? 'Sending to Aurelia Pulse n8n...' : '✦ Ask AI / Book Slot Now ↗'}
                </button>

                <a
                  href={`https://wa.me/381648201496?text=${encodeURIComponent('Hi Goran, I want to get the Aurelia Pulse - 24/7 AI Concierge & Booking Bar ($199 Commercial Kit / $2,900 White-Label Buyout).')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center py-3 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-black uppercase tracking-wider rounded-xl text-[11px] transition"
                >
                  💬 Get $199 Kit or Agency White-Label on WhatsApp
                </a>
              </form>

              <div className="lg:col-span-7 bg-[#090c15] border border-[#eab308]/30 rounded-2xl p-5 min-h-[490px] flex flex-col justify-between">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${isAureliaSending ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'}`}></span>
                    <span className="text-xs font-black uppercase tracking-wider text-[#facc15]">✦ AURELIA PULSE LIVE DESK</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">{aureliaStatus}</span>
                </div>

                <div className="flex-1 my-4 space-y-3 max-h-[340px] overflow-y-auto pr-2">
                  {aureliaMessages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                          msg.role === 'user'
                            ? 'bg-gradient-to-r from-[#facc15] to-[#eab308] text-black font-bold shadow-md'
                            : 'bg-[#121726] border border-white/10 text-slate-200'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  {isAureliaSending && (
                    <div className="flex justify-start">
                      <div className="bg-[#121726] border border-amber-500/30 text-amber-300 rounded-2xl px-4 py-2.5 text-xs font-semibold animate-pulse">
                        Aurelia Pulse is processing your booking &amp; notifying mobile desk...
                      </div>
                    </div>
                  )}
                </div>

                <div className="border-t border-white/10 pt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span>Selected Bar State: <strong className="text-white">{aureliaService}</strong> • <strong className="text-amber-300">{aureliaDate} @ {aureliaSlot}</strong></span>
                  <span className="text-emerald-400 font-bold">6-Node n8n + Instant Mobile Alert</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 7. V10 AUTONOMOUS B2B LEAD HUNTER & 20:00H STUDIO         */}
      {/* ========================================================= */}
      {isLeadHunterStudioOpen && (
        <div
          onClick={() => setIsLeadHunterStudioOpen(false)}
          className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center p-3 sm:p-6 backdrop-blur-xl overflow-y-auto pt-20"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#060b16] border-2 border-cyan-400/50 rounded-3xl max-w-6xl w-full relative shadow-[0_0_95px_rgba(6,182,212,0.25)] p-5 sm:p-8 my-auto"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-500 flex items-center justify-center font-black text-black shadow-lg shadow-cyan-500/20">
                  <Crosshair size={22} />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white">
                      V10 Autonomous B2B Lead Hunter &amp; 20:00 CET Closer
                    </h2>
                    <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 rounded-full">
                      170 CITIES • 14 B2B NICHES • WHITE-LABEL ($5,500 - $9,500)
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Python V5 5-Engine Scraper + Google Sheets Cloud CRM + Railway n8n 12-Min Drip &amp; Exact 20:00&rarr;20:00 CET Daily Report
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsLeadHunterStudioOpen(false)}
                className="relative z-50 text-white bg-red-500/20 hover:bg-red-500 border border-red-500/40 p-2.5 rounded-full transition-all cursor-pointer"
              >
                <X size={22} />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form onSubmit={handleRunLeadHunterDemo} className="lg:col-span-4 space-y-4 bg-black/60 border border-white/10 rounded-2xl p-5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5">1. Target Global City (170-City Database)</label>
                  <select
                    value={hunterCityIdx}
                    onChange={(e) => setHunterCityIdx(Number(e.target.value))}
                    className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  >
                    {LEAD_HUNTER_SAMPLE_CITIES.map((c, idx) => (
                      <option key={c.label} value={idx}>{c.label}</option>
                    ))}
                  </select>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Includes USA (50), Germany (28), Netherlands (16), Denmark (12) &amp; 64 Global Wealth Hubs.
                  </p>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5">2. Target B2B Industry (14 Verticals)</label>
                  <select
                    value={hunterIndIdx}
                    onChange={(e) => setHunterIndIdx(Number(e.target.value))}
                    className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  >
                    {LEAD_HUNTER_INDUSTRIES.map((ind, idx) => (
                      <option key={ind.name} value={idx}>{ind.name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">3. AI Outreach Language</label>
                    <select
                      value={hunterLangMode}
                      onChange={(e) => setHunterLangMode(e.target.value)}
                      className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-cyan-300 font-bold focus:border-cyan-400 focus:outline-none"
                    >
                      <option value="Auto-Detect (EN / DE)">Auto (EN / DE)</option>
                      <option value="English (EN)">English Only</option>
                      <option value="German (DE)">Deutsch (DACH)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">4. Drip Cadence</label>
                    <div className="w-full bg-[#05070f] border border-emerald-500/30 rounded-xl p-2.5 text-[11px] font-black text-emerald-400 text-center">
                      Every 12m (55/Day)
                    </div>
                  </div>
                </div>

                <div className="bg-cyan-950/20 border border-cyan-500/30 rounded-xl p-3 space-y-1.5 text-[11px] text-slate-300">
                  <div className="font-black uppercase text-cyan-400 tracking-wider text-[10px]">3-Flow Autonomous Architecture:</div>
                  <div>• <strong>Flow 1:</strong> Python V5 &rarr; Webhook (`{N8N_LEAD_HUNTER_INTAKE_WEBHOOK.split('/webhook')[1]}`) &rarr; Google Sheets</div>
                  <div>• <strong>Flow 2:</strong> 09:00-19:48 CET Drip Closer (`READY_FOR_AGENT` &rarr; `SENT`)</div>
                  <div>• <strong>Flow 3:</strong> Exact <strong>20:00 CET</strong> 24h Executive HTML Report</div>
                </div>

                <button
                  type="submit"
                  disabled={isHunterRunning}
                  className="w-full py-3.5 bg-gradient-to-r from-cyan-400 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 text-black font-black uppercase tracking-widest rounded-xl text-xs shadow-lg shadow-cyan-500/25 transition-all cursor-pointer"
                >
                  {isHunterRunning ? 'Scanning 5 Search Engines...' : '🎯 Simulate City Hunt + 20:00h Engine'}
                </button>

                <a
                  href={`https://wa.me/381648201496?text=${encodeURIComponent('Hi Goran, I want to acquire the V10 Autonomous B2B Lead Hunter & 20:00h Closer Turnkey System ($5,500 - $9,500).')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center py-3 bg-white/10 hover:bg-white/20 border border-white/15 text-white font-black uppercase tracking-wider rounded-xl text-[11px] transition"
                >
                  💬 Acquire Full Python + n8n Buyout on WhatsApp
                </a>
              </form>

              <div className="lg:col-span-8 bg-black/60 border border-white/10 rounded-2xl p-5 min-h-[490px] flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${isHunterRunning ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'}`}></span>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-300">{hunterStatus}</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setHunterTab('pipeline')}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition cursor-pointer ${
                          hunterTab === 'pipeline' ? 'bg-cyan-400 text-black' : 'bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        1. Scraper &amp; Sheets CRM
                      </button>
                      <button
                        type="button"
                        onClick={() => setHunterTab('email')}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition cursor-pointer ${
                          hunterTab === 'email' ? 'bg-emerald-400 text-black' : 'bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        2. AI Email ({effectiveHunterLang})
                      </button>
                      <button
                        type="button"
                        onClick={() => setHunterTab('report20h')}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition cursor-pointer ${
                          hunterTab === 'report20h' ? 'bg-amber-400 text-black' : 'bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        3. 20:00 CET Report
                      </button>
                    </div>
                  </div>

                  {isHunterRunning ? (
                    <div className="py-20 text-center">
                      <div className="inline-block w-12 h-12 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mb-4"></div>
                      <h4 className="text-sm font-bold uppercase tracking-widest text-white">Crawling DDGS + Brave + Bing Base64 + DDG + Mojeek...</h4>
                      <p className="text-xs text-slate-400 mt-1">Filtering duplicates, decoding ROT13 emails, and syncing English schema to Google Sheets</p>
                    </div>
                  ) : hunterSimulated && hunterTab === 'pipeline' ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="bg-[#081022] border border-cyan-500/30 rounded-xl p-3 text-center">
                          <div className="text-[10px] uppercase font-bold text-slate-400">Verified Database</div>
                          <div className="text-xl font-black text-cyan-400 mt-0.5">2,321+</div>
                          <div className="text-[10px] text-slate-500">Clean B2B Leads</div>
                        </div>
                        <div className="bg-[#081022] border border-emerald-500/30 rounded-xl p-3 text-center">
                          <div className="text-[10px] uppercase font-bold text-slate-400">Daily Drip Speed</div>
                          <div className="text-xl font-black text-emerald-400 mt-0.5">55 / Day</div>
                          <div className="text-[10px] text-slate-500">09:00-19:48 CET</div>
                        </div>
                        <div className="bg-[#081022] border border-amber-500/30 rounded-xl p-3 text-center">
                          <div className="text-[10px] uppercase font-bold text-slate-400">Partnership Mode</div>
                          <div className="text-xs font-black text-amber-400 mt-2">{selectedHunterInd.mode}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5">Auto-Detected</div>
                        </div>
                        <div className="bg-[#081022] border border-indigo-500/30 rounded-xl p-3 text-center">
                          <div className="text-[10px] uppercase font-bold text-slate-400">Executive Report</div>
                          <div className="text-xl font-black text-indigo-400 mt-0.5">20:00 CET</div>
                          <div className="text-[10px] text-slate-500">24h Window Sync</div>
                        </div>
                      </div>

                      <div className="bg-[#070c18] border border-white/10 rounded-2xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-black uppercase tracking-wider text-cyan-300">
                            Live Google Sheets CRM Queue Preview ({selectedHunterCity.city}, {selectedHunterCity.country})
                          </span>
                          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                            100% English Schema + TXT/CSV Export
                          </span>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse text-xs">
                            <thead>
                              <tr className="border-b border-white/10 text-[10px] uppercase text-slate-400">
                                <th className="py-2 pr-3">Corporate Email</th>
                                <th className="py-2 pr-3">Company &amp; Location</th>
                                <th className="py-2 pr-3">Mode / Lang</th>
                                <th className="py-2">CRM Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 text-slate-200">
                              {selectedHunterInd.sampleLeads.map((ld, idx) => (
                                <tr key={ld.email}>
                                  <td className="py-2.5 pr-3 font-mono text-cyan-300">{ld.email}</td>
                                  <td className="py-2.5 pr-3">
                                    <div className="font-bold text-white">{ld.title}</div>
                                    <div className="text-[10px] text-slate-400">{selectedHunterCity.city}, {selectedHunterCity.country} • {ld.domain}</div>
                                  </td>
                                  <td className="py-2.5 pr-3 text-[11px]">
                                    <span className="text-amber-300 font-semibold">{effectiveHunterLang}</span> • {isPartnerPitch ? 'White-Label' : 'Direct B2B'}
                                  </td>
                                  <td className="py-2.5">
                                    {idx === 0 ? (
                                      <span className="px-2 py-0.5 text-[10px] font-black uppercase rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">SENT ✓</span>
                                    ) : (
                                      <span className="px-2 py-0.5 text-[10px] font-black uppercase rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">READY_FOR_AGENT</span>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  ) : hunterTab === 'email' ? (
                    <div className="bg-[#070c18] border border-emerald-500/30 rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 block">
                            Autonomous B2B &amp; Partnership Email Composer ({effectiveHunterLang})
                          </span>
                          <span className="text-xs font-bold text-white">Subject: {generatedSampleEmailSubject}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(`Subject: ${generatedSampleEmailSubject}\n\n${generatedSampleEmailBody}`)}
                          className="text-[10px] bg-white/10 hover:bg-white/20 px-2.5 py-1.5 rounded-lg text-white font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Copy size={12} /> Copy Email
                        </button>
                      </div>
                      <pre className="text-xs text-slate-200 whitespace-pre-wrap font-sans leading-relaxed max-h-[290px] overflow-y-auto pr-2">
                        {generatedSampleEmailBody}
                      </pre>
                    </div>
                  ) : (
                    <div className="bg-[#091122] border border-amber-500/40 rounded-2xl p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                        <div>
                          <div className="text-xs font-black uppercase tracking-wider text-amber-400">📊 V10 AUTONOMOUS AGENT - DAILY 20:00 CET EXECUTIVE REPORT</div>
                          <div className="text-[11px] text-slate-400">Exact 24h Window: Yesterday 20:00 CET &rarr; Today 20:00 CET • Delivered Automatically to Owner Inbox</div>
                        </div>
                        <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">CRON: 0 20 * * *</span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                        <div className="bg-black/50 border border-white/10 rounded-xl p-2.5">
                          <div className="text-[10px] text-slate-400 uppercase font-bold">Sent (20h-20h)</div>
                          <div className="text-lg font-black text-emerald-400">55 Offers</div>
                        </div>
                        <div className="bg-black/50 border border-white/10 rounded-xl p-2.5">
                          <div className="text-[10px] text-slate-400 uppercase font-bold">Agency Pitches</div>
                          <div className="text-lg font-black text-cyan-400">24 Studios</div>
                        </div>
                        <div className="bg-black/50 border border-white/10 rounded-xl p-2.5">
                          <div className="text-[10px] text-slate-400 uppercase font-bold">New Scraped</div>
                          <div className="text-lg font-black text-amber-400">+180 Leads</div>
                        </div>
                        <div className="bg-black/50 border border-white/10 rounded-xl p-2.5">
                          <div className="text-[10px] text-slate-400 uppercase font-bold">Queue Remaining</div>
                          <div className="text-lg font-black text-white">2,266 Ready</div>
                        </div>
                      </div>

                      <div className="bg-black/50 border border-white/10 rounded-xl p-3 text-[11px] text-slate-300 space-y-1">
                        <div className="font-bold text-white uppercase text-[10px] tracking-wider mb-1">Included Ecosystem Routes Verified in Every Outbound Email:</div>
                        <div>• <code className="text-cyan-300">/standard-mockup</code> (150MP Wall, Billboard &amp; Glass Plaque Mockups)</div>
                        <div>• <code className="text-cyan-300">/ui-ux/vault</code> (Luxury Retail, Culinary UI &amp; Master .PSD Suites)</div>
                        <div>• <code className="text-cyan-300">/pdf-translator</code> (1,000-Page Neural DTP Layout Translator)</div>
                        <div>• <code className="text-cyan-300">/stock</code> &amp; <code className="text-cyan-300">/ai-agents</code> (150MP Stock &amp; White-Label AI Buyouts)</div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="border-t border-white/10 pt-3 mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>Deliverables: <code className="text-slate-300">V10_LEAD_HUNTER-v5.py</code> + <code className="text-slate-300">V10_N8N_AUTONOMOUS_B2B_ENGINE_20H.json</code> + CRM Schema</span>
                  <span className="text-cyan-400 font-bold">100% Turnkey White-Label Ownership ($5,500 - $9,500)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 6. LIVE V10 B2B WEBHOOK & MULTILINGUAL SCOPER MODAL       */}
      {/* ========================================================= */}
      {isB2BWebhookStudioOpen && (
        <div
          onClick={() => setIsB2BWebhookStudioOpen(false)}
          className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center p-3 sm:p-6 backdrop-blur-xl overflow-y-auto pt-20"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#070a12] border-2 border-[#d4af37]/50 rounded-3xl max-w-6xl w-full relative shadow-[0_0_90px_rgba(212,175,55,0.22)] p-5 sm:p-8 my-auto"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#d4af37] to-amber-600 flex items-center justify-center font-black text-black text-sm shadow-lg shadow-amber-500/20">
                  V10
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white">
                      V10 B2B Webhook - NEW (Groq) • Live Enterprise Scoper
                    </h2>
                    <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full">
                      ● LIVE RAILWAY CLOUD + GROQ
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Endpoint: <code className="text-amber-300">{N8N_B2B_CONCIERGE_WEBHOOK}</code> • Replies in Any Language
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsB2BWebhookStudioOpen(false)}
                className="relative z-50 text-white bg-red-500/20 hover:bg-red-500 border border-red-500/40 p-2.5 rounded-full transition-all cursor-pointer"
              >
                <X size={22} />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form onSubmit={handleB2BWebhookSubmit} className="lg:col-span-5 space-y-4 bg-black/60 border border-white/10 rounded-2xl p-5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">1. Name / Company</label>
                  <input
                    type="text"
                    required
                    value={b2bLeadName}
                    onChange={(e) => setB2bLeadName(e.target.value)}
                    className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-[#d4af37] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">2. Corporate Email or WhatsApp Phone</label>
                  <input
                    type="text"
                    required
                    value={b2bLeadEmail}
                    onChange={(e) => setB2bLeadEmail(e.target.value)}
                    className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-[#d4af37] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">3. Ecosystem Category</label>
                    <select
                      value={b2bLeadCategory}
                      onChange={(e) => setB2bLeadCategory(e.target.value)}
                      className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-[#d4af37] focus:outline-none"
                    >
                      <option value="Turnkey B2B Landing Page Kits (8 Niches)">Turnkey B2B Landing Page Kits</option>
                      <option value="150MP Master Mockups & Stock">150MP Master Mockups &amp; Stock</option>
                      <option value="UI/UX Design Vault">UI/UX Design Vault</option>
                      <option value="V10 PDF Translator">V10 PDF Translator</option>
                      <option value="V10 Software Ecosystem & AI Agents">V10 Software Ecosystem &amp; AI Agents</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">4. Selected License / Package</label>
                    <select
                      value={b2bLeadItem}
                      onChange={(e) => setB2bLeadItem(e.target.value)}
                      className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-amber-300 font-bold focus:border-[#d4af37] focus:outline-none"
                    >
                      <option value="Private Aviation Kit - Agency License ($349)">Agency License ($349)</option>
                      <option value="Private Aviation Kit - Exclusive Buyout ($1,490)">Exclusive Buyout ($1,490)</option>
                      <option value="Enterprise Hermes Multi-Agent System ($5,900-$14,500)">Enterprise Hermes System ($5.9k+)</option>
                      <option value="V10 PDF Translator ($399 / 1,000 pages)">PDF Translator ($399/1k pages)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300">5. Client Inquiry (Write in ANY Language)</label>
                    <span className="text-[10px] text-amber-400 font-bold">Auto-Detects Language</span>
                  </div>
                  <textarea
                    rows="3"
                    required
                    value={b2bLeadMessage}
                    onChange={(e) => setB2bLeadMessage(e.target.value)}
                    className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-[#d4af37] focus:outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isB2bSubmitting}
                  className="w-full py-3.5 bg-gradient-to-r from-[#d4af37] to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black font-black uppercase tracking-widest rounded-xl text-xs shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
                >
                  {isB2bSubmitting ? 'Processing via Groq (Railway Cloud)...' : '⚡ Send Live POST to V10 B2B Webhook'}
                </button>
              </form>

              <div className="lg:col-span-7 bg-black/60 border border-white/10 rounded-2xl p-5 min-h-[460px] flex flex-col justify-between">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${isB2bSubmitting ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'}`}></span>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">{b2bStatus}</span>
                  </div>
                  <span className="text-[10px] font-mono uppercase px-2.5 py-1 bg-white/5 text-amber-300 rounded border border-amber-500/20">
                    Groq • openai/gpt-oss-120b
                  </span>
                </div>

                <div className="my-auto py-4">
                  {isB2bSubmitting ? (
                    <div className="py-16 text-center">
                      <div className="inline-block w-12 h-12 border-4 border-[#d4af37] border-t-transparent rounded-full animate-spin mb-4"></div>
                      <h4 className="text-sm font-bold uppercase tracking-widest text-white">Generating Multilingual B2B Quote...</h4>
                      <p className="text-xs text-slate-400 mt-1">Executing V10 AI Concierge Agent with Window Buffer Memory</p>
                    </div>
                  ) : b2bAgentReply ? (
                    <div className="space-y-4">
                      <div className="bg-[#0b0e17] border border-[#d4af37]/40 rounded-2xl p-5 shadow-inner">
                        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-3">
                          <span className="text-xs font-black uppercase tracking-widest text-[#d4af37]">🤖 V10 AI Concierge Live Output:</span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(b2bAgentReply)}
                            className="text-[10px] bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded text-white font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Copy size={11} /> Copy Reply
                          </button>
                        </div>
                        <div className="text-xs sm:text-sm text-slate-200 whitespace-pre-line leading-relaxed max-h-[260px] overflow-y-auto pr-2">
                          {b2bAgentReply}
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-3">
                        <a
                          href={b2bWhatsappLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 text-center bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-wider py-3 rounded-xl text-xs transition shadow-lg"
                        >
                          💬 Escalate Directly to VIP WhatsApp (+381648201496)
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="py-12 text-center max-w-md mx-auto space-y-3">
                      <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-[#d4af37]">
                        <Bot size={28} />
                      </div>
                      <h3 className="text-sm font-black uppercase tracking-wider text-white">Both V10 n8n Workflows Are Published &amp; Ready</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Click <strong>Send Live POST to V10 B2B Webhook</strong> on the left to test real-time B2B quote generation from your n8n instance.
                      </p>
                    </div>
                  )}
                </div>

                <div className="border-t border-white/10 pt-3 mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>Package: <code className="text-slate-300">V10 B2B Webhook - NEW (Groq).json</code> + <code className="text-slate-300">index.html</code></span>
                  <span className="text-[#d4af37] font-bold">100% Turnkey White-Label Ownership</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* === KRAJ DELA 4 OD 7 — ODMAH ISPOD NALEPI DEO 5 === */}
      {/* ===================================================================== */}
      {/* FILE: src/aiagents/AIAgentsShowcase.jsx (DEO 5 OD 7)                  */}
      {/* ===================================================================== */}

      {/* 5. INTERACTIVE AUTONOMOUS CALENDAR & APPOINTMENT STUDIO */}
      {isBookingStudioOpen && (
        <div 
          onClick={() => setIsBookingStudioOpen(false)}
          className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center p-3 sm:p-6 backdrop-blur-xl overflow-y-auto pt-20"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-[#060b14] border border-cyan-500/40 rounded-3xl max-w-6xl w-full relative shadow-[0_0_90px_rgba(6,182,212,0.22)] p-5 sm:p-8 my-auto"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-teal-500 flex items-center justify-center font-black text-black text-sm shadow-lg shadow-cyan-500/20">
                  <Calendar size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white">
                      Autonomous Calendar &amp; Appointment Setter
                    </h2>
                    <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 rounded-full">
                      White-Label Buyout ($3,000 - $5,000)
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    24/7 B2B Discovery Call Scheduler + Lead Qualification + Instant WhatsApp Owner Alert
                  </p>
                </div>
              </div>

              <button 
                type="button"
                onClick={() => setIsBookingStudioOpen(false)}
                className="relative z-50 text-white bg-red-500/20 hover:bg-red-500 border border-red-500/40 p-2.5 rounded-full transition-all cursor-pointer"
              >
                <X size={22} />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form onSubmit={handleConfirmAppointment} className="lg:col-span-5 space-y-4 bg-black/50 border border-white/10 rounded-2xl p-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">1. Executive / Client Name</label>
                    <input type="text" required value={bookingClientName} onChange={(e) => setBookingClientName(e.target.value)} className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">2. Corporate Email</label>
                    <input type="email" required value={bookingClientEmail} onChange={(e) => setBookingClientEmail(e.target.value)} className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">3. Consultation Topic / System of Interest</label>
                  <select value={bookingTopic} onChange={(e) => setBookingTopic(e.target.value)} className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none">
                    <option value="Enterprise Hermes Multi-Agent System ($5,900-$14,500)">Enterprise Hermes Multi-Agent System ($5,900-$14,500)</option>
                    <option value="Full White-Label AI System Buyout & Custom Deployment">Full White-Label AI System Buyout ($3,000-$8,500)</option>
                    <option value="V10 Autonomous B2B Lead Hunter & 20:00h Closer Buyout">V10 Autonomous B2B Lead Hunter &amp; 20:00h Closer ($5,500-$9,500)</option>
                    <option value="Micro-SaaS in a Box - Turnkey AI Business Launch">Micro-SaaS in a Box - Turnkey AI Business ($6,000-$10,000)</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">4. Select Date</label>
                    <input type="date" required value={bookingDate} onChange={(e) => setBookingDate(e.target.value)} className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">5. Allocated Project Budget</label>
                    <select value={bookingBudget} onChange={(e) => setBookingBudget(e.target.value)} className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs font-bold text-emerald-400 focus:border-cyan-400 focus:outline-none">
                      <option value="$3,000 - $5,000 (Single System Buyout)">$3,000 - $5,000</option>
                      <option value="$5,000 - $10,000 (Turnkey Enterprise)">$5,000 - $10,000</option>
                      <option value="$10,000 - $14,500+ (Enterprise Multi-Agent Suite)">$10,000 - $14,500+ VIP Suite</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-2">6. Available Time Slots (Real-Time CET Sync)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {AVAILABLE_TIME_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setBookingSlot(slot)}
                        className={`py-2 px-2 rounded-xl text-[11px] font-black uppercase tracking-wider border transition-all cursor-pointer flex items-center justify-center gap-1 ${
                          bookingSlot === slot ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.25)]' : 'border-white/10 bg-[#05070f] text-slate-400 hover:text-white'
                        }`}
                      >
                        <Clock size={11} />
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <button type="submit" disabled={isBookingSubmitting} className="w-full py-3.5 bg-gradient-to-r from-cyan-400 to-teal-500 hover:from-cyan-300 hover:to-teal-400 text-black font-black uppercase tracking-widest rounded-xl text-xs shadow-lg shadow-cyan-500/20 transition-all cursor-pointer flex items-center justify-center gap-2">
                  <Calendar size={14} />
                  {isBookingSubmitting ? 'Locking Slot & Alerting via n8n...' : '📅 Confirm Executive Call & Push Alert'}
                </button>
              </form>

              <div className="lg:col-span-7 bg-black/60 border border-white/10 rounded-2xl p-5 min-h-[460px] flex flex-col justify-between">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${isBookingSubmitting ? 'bg-cyan-400 animate-ping' : bookingConfirmed ? 'bg-emerald-400' : 'bg-cyan-400'}`}></span>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">{bookingStatus}</span>
                  </div>
                  <span className="text-[10px] font-mono uppercase px-2.5 py-1 bg-white/5 text-cyan-400 rounded border border-cyan-500/20">Zero-Cost n8n + WhatsApp Sync</span>
                </div>

                <div className="my-auto py-6 flex flex-col items-center justify-center">
                  <div className="w-full max-w-lg rounded-3xl border-2 border-cyan-500/30 bg-[#080d1a] p-6 shadow-2xl relative overflow-hidden">
                    <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 font-black">
                          <Calendar size={20} />
                        </div>
                        <div>
                          <div className="text-xs font-black text-white uppercase tracking-wider">V10 Autonomous Appointment Pass</div>
                          <div className="text-[11px] text-emerald-400 font-bold">{bookingConfirmed ? '✓ Dispatched to V10 B2B Webhook (+381648201496)' : 'Live Executive Booking Preview'}</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">{bookingConfirmed ? 'CONFIRMED' : 'READY'}</span>
                    </div>

                    <div className="space-y-3 bg-black/60 border border-white/10 rounded-2xl p-4 text-xs">
                      <div className="flex items-center justify-between text-cyan-300 font-black uppercase tracking-wider border-b border-white/10 pb-2">
                        <span>🗓️ {bookingDate}</span>
                        <span>⏰ {bookingSlot}</span>
                      </div>
                      <div className="space-y-1.5 text-slate-200 pt-1">
                        <div><span className="text-slate-400">👤 Attendee:</span> <strong>{bookingClientName}</strong></div>
                        <div><span className="text-slate-400">📧 Corporate Email:</span> <span className="text-cyan-300">{bookingClientEmail}</span></div>
                        <div><span className="text-slate-400">🎯 Agenda:</span> <strong>{bookingTopic}</strong></div>
                        <div><span className="text-slate-400">💰 Qualified Budget:</span> <strong className="text-emerald-400">{bookingBudget}</strong></div>
                        <div><span className="text-slate-400">📍 Channel:</span> <span>{bookingPlatform}</span></div>
                      </div>
                      {bookingAiReply && (
                        <div className="mt-3 pt-2.5 border-t border-white/10 text-[11px] text-emerald-300 whitespace-pre-line">
                          <strong className="block uppercase text-cyan-400 mb-1">🤖 V10 Concierge Confirmation:</strong>
                          {bookingAiReply}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-3 mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>Deliverables: React Booking UI + n8n Calendar &amp; WhatsApp Engine (.JSON)</span>
                  <span className="text-cyan-400 font-bold">100% Client-Hosted White-Label ($3,000 - $5,000)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. INTERACTIVE VIBER / TELEGRAM / WHATSAPP ALERT STUDIO */}
      {isAlertStudioOpen && (
        <div onClick={() => setIsAlertStudioOpen(false)} className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center p-3 sm:p-6 backdrop-blur-xl overflow-y-auto pt-20">
          <div onClick={(e) => e.stopPropagation()} className="bg-[#090712] border border-amber-500/40 rounded-3xl max-w-6xl w-full relative shadow-[0_0_90px_rgba(245,158,11,0.2)] p-5 sm:p-8 my-auto">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center font-black text-black text-sm shadow-lg shadow-amber-500/20">
                  <BellRing size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white">Instant Sale &amp; Lead Alert Agent (Viber / Telegram / WhatsApp)</h2>
                    <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded-full">White-Label Buyout ($2,500 - $4,500)</span>
                  </div>
                  <p className="text-xs text-slate-400">Real-Time Checkout Listener + AI Buyer Enrichment + Instant Mobile Push Notification</p>
                </div>
              </div>

              <button type="button" onClick={() => setIsAlertStudioOpen(false)} className="relative z-50 text-white bg-red-500/20 hover:bg-red-500 border border-red-500/40 p-2.5 rounded-full transition-all cursor-pointer">
                <X size={22} />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form onSubmit={handleSimulateSaleAlert} className="lg:col-span-5 space-y-4 bg-black/50 border border-white/10 rounded-2xl p-5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-2">1. Select Mobile Notification Channel</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'Viber', color: 'border-purple-500 bg-purple-500/20 text-purple-300' },
                      { id: 'Telegram', color: 'border-cyan-400 bg-cyan-500/20 text-cyan-300' },
                      { id: 'WhatsApp', color: 'border-emerald-400 bg-emerald-500/20 text-emerald-300' }
                    ].map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setAlertChannel(ch.id)}
                        className={`py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider border transition-all cursor-pointer ${
                          alertChannel === ch.id ? ch.color : 'border-white/10 bg-[#05070f] text-slate-400 hover:text-white'
                        }`}
                      >
                        {ch.id}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">2. Simulated Buyer Name</label>
                    <input type="text" required value={alertBuyerName} onChange={(e) => setAlertBuyerName(e.target.value)} className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-amber-400 focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">3. Buyer Corporate Email</label>
                    <input type="email" required value={alertBuyerEmail} onChange={(e) => setAlertBuyerEmail(e.target.value)} className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-amber-400 focus:outline-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">4. Purchased Package / B2B Kit</label>
                  <select value={alertProduct} onChange={(e) => setAlertProduct(e.target.value)} className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-amber-400 focus:outline-none">
                    <option value="Sapphire Voyages Exclusive Yacht Buyout + 150MP Kit">Sapphire Voyages Exclusive Yacht Buyout ($1,490)</option>
                    <option value="Hermes Autonomous Deal Desk & Contract OS (50% Deposit)">Hermes Deal Desk &amp; Contract OS Deposit ($2,950)</option>
                    <option value="V10 Autonomous B2B Lead Hunter & 20:00h Closer Buyout">V10 Autonomous B2B Lead Hunter ($7,500)</option>
                    <option value="Private Aviation Turnkey React Kit + 60 Files">Private Aviation Turnkey Agency License ($349)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">5. Order Value</label>
                    <input type="text" value={alertAmount} onChange={(e) => setAlertAmount(e.target.value)} className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs font-bold text-emerald-400 focus:border-amber-400 focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">6. Payment Gateway</label>
                    <select value={alertPaymentMethod} onChange={(e) => setAlertPaymentMethod(e.target.value)} className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-amber-400 focus:outline-none">
                      <option value="Payoneer B2B Wire">Payoneer B2B</option>
                      <option value="PayPal / Visa Corporate Card">PayPal / Credit Card</option>
                      <option value="USDT / Bitcoin Instant">Crypto (USDT/BTC)</option>
                    </select>
                  </div>
                </div>

                <button type="submit" disabled={isSendingAlert} className="w-full py-3.5 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-black font-black uppercase tracking-widest rounded-xl text-xs shadow-lg shadow-amber-500/20 transition-all cursor-pointer flex items-center justify-center gap-2">
                  <Send size={14} />
                  {isSendingAlert ? `Pushing to ${alertChannel}...` : `🔔 Simulate Instant ${alertChannel} Sale Alert`}
                </button>
              </form>

              <div className="lg:col-span-7 bg-black/60 border border-white/10 rounded-2xl p-5 min-h-[460px] flex flex-col justify-between">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${isSendingAlert ? 'bg-amber-400 animate-ping' : alertDispatched ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">{alertStatus}</span>
                  </div>
                  <span className="text-[10px] font-mono uppercase px-2.5 py-1 bg-white/5 text-amber-400 rounded border border-amber-500/20">Firebase + {alertChannel} REST API</span>
                </div>

                <div className="my-auto py-6 flex flex-col items-center justify-center">
                  <div className="w-full max-w-md rounded-3xl border-2 border-white/15 bg-[#0b0f19] p-5 shadow-2xl relative overflow-hidden">
                    <div className="space-y-2.5 bg-black/60 border border-white/10 rounded-2xl p-4 text-xs">
                      <div className="font-black text-amber-400 uppercase tracking-wider">🚨 NEW HIGH-TICKET ORDER RECEIVED!</div>
                      <div className="space-y-1 text-slate-200 pt-1">
                        <div><span className="text-slate-400">👤 Buyer:</span> <strong>{alertBuyerName}</strong></div>
                        <div><span className="text-slate-400">📧 Email:</span> <span className="text-cyan-300">{alertBuyerEmail}</span></div>
                        <div><span className="text-slate-400">📦 Asset:</span> <strong>{alertProduct}</strong></div>
                        <div><span className="text-slate-400">💰 Paid:</span> <strong className="text-emerald-400 text-sm">{alertAmount}</strong> ({alertPaymentMethod})</div>
                      </div>
                      <div className="mt-3 pt-2.5 border-t border-white/10 text-[11px] text-slate-300">
                        <span className="text-amber-400 font-bold uppercase block mb-0.5">🤖 AI Buyer Intelligence:</span>
                        {alertAiReply || 'Corporate domain verified. High probability of repeat agency licensing. Recommended action: Send VIP onboarding link.'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-3 mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>Hooks into: Firebase (`v8_kupci`, `v8_payoneer_requests`), Stripe &amp; PayPal</span>
                  <span className="text-amber-400 font-bold">100% Client-Hosted White-Label ($2,500 - $4,500)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. INTERACTIVE WHITE-LABEL MOCKUP STUDIO MODAL */}
      {isMockupStudioOpen && (
        <div onClick={() => setIsMockupStudioOpen(false)} className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center p-3 sm:p-6 backdrop-blur-xl overflow-y-auto pt-20">
          <div onClick={(e) => e.stopPropagation()} className="bg-[#070911] border border-cyan-500/30 rounded-3xl max-w-6xl w-full relative shadow-[0_0_90px_rgba(6,182,212,0.18)] p-5 sm:p-8 my-auto">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center font-black text-black text-sm shadow-lg shadow-cyan-500/20">V10</div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white">AI Mockup &amp; Visual Asset Studio</h2>
                    <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-full">White-Label Buyout ($5,500 - $8,500)</span>
                  </div>
                  <p className="text-xs text-slate-400">Turnkey Frontend UI + n8n Automation Engine • 100% Source Code Ownership</p>
                </div>
              </div>
              <button type="button" onClick={() => setIsMockupStudioOpen(false)} className="relative z-50 text-white bg-red-500/20 hover:bg-red-500 border border-red-500/40 p-2.5 rounded-full transition-all cursor-pointer">
                <X size={22} />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form onSubmit={handleStudioRender} className="lg:col-span-5 space-y-5 bg-black/50 border border-white/10 rounded-2xl p-5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5">1. Subject / Product / Brand Description</label>
                  <textarea rows="2" required value={mockupSubject} onChange={(e) => setMockupSubject(e.target.value)} placeholder="e.g. Luxury matte black perfume bottle..." className="w-full bg-[#05070f] border border-white/15 rounded-xl p-3 text-xs sm:text-sm text-white placeholder-slate-600 focus:border-cyan-400 focus:outline-none resize-none" />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-2">2. Commercial Scene Preset</label>
                  <div className="grid grid-cols-2 gap-2">
                    {STUDIO_ENVIRONMENTS.map((env, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setMockupEnv(env.value)}
                        className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                          mockupEnv === env.value ? 'border-cyan-400 bg-cyan-500/15 text-white' : 'border-white/10 bg-[#05070f] text-slate-400 hover:border-white/25'
                        }`}
                      >
                        <div className="text-xs font-bold text-white">{env.label}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{env.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5">3. Lighting Mood</label>
                    <select value={mockupLighting} onChange={(e) => setMockupLighting(e.target.value)} className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none">
                      <option value="Dramatic studio rim lighting, ray-traced reflections">Dramatic Studio Rim</option>
                      <option value="Warm golden hour architectural sunlight and soft shadows">Golden Hour Sunlight</option>
                      <option value="Cyberpunk neon cyan and magenta ambient glow">Neon Cyber Glow</option>
                      <option value="Clean minimalist softbox commercial white lighting">Clean Softbox Studio</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5">4. Aspect Ratio</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {['16:9', '9:16', '21:9'].map((ratio) => (
                        <button
                          key={ratio}
                          type="button"
                          onClick={() => setMockupRatio(ratio)}
                          className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            mockupRatio === ratio ? 'border-cyan-400 bg-cyan-500/15 text-white' : 'border-white/10 bg-[#05070f] text-slate-400 hover:text-white'
                          }`}
                        >
                          {ratio}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1 mb-1">
                    <KeyRound size={12} className="text-cyan-400" /> B2B Live Render Key {isAdmin ? '(Admin Unlocked ✓)' : '(Optional for UI Preview)'}
                  </label>
                  <input type="password" value={vipKey} onChange={(e) => setVipKey(e.target.value)} placeholder="Enter VIP Demo Key for live GPU render..." className="w-full bg-[#05070f] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-cyan-400 focus:outline-none" />
                </div>

                <button type="submit" disabled={isRendering} className="w-full py-3.5 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black font-black uppercase tracking-widest rounded-xl text-xs shadow-lg shadow-cyan-500/20 transition-all cursor-pointer disabled:opacity-50">
                  {isRendering ? 'Synthesizing 8K Mockup...' : '⚡ Render Commercial Mockup'}
                </button>
              </form>

              <div className="lg:col-span-7 bg-black/60 border border-white/10 rounded-2xl p-5 min-h-[460px] flex flex-col justify-between">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">{studioStatus}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono uppercase px-2.5 py-1 bg-white/5 rounded-md text-slate-400">Format: {mockupRatio}</span>
                    {isAdmin && renderedImageUrl && (
                      <V10AdminDownloadBtn isAdmin={isAdmin} url={renderedImageUrl} filename={`V10_Studio_Render_${mockupRatio.replace(':', 'x')}`} />
                    )}
                  </div>
                </div>

                {showLockedNotice && !isRendering && (
                  <div className="my-auto py-10 px-6 text-center max-w-md mx-auto bg-cyan-950/20 border border-cyan-500/30 rounded-2xl">
                    <Lock className="w-10 h-10 text-cyan-400 mx-auto mb-3" />
                    <h4 className="text-sm font-black uppercase tracking-wider text-white">Public GPU Rendering Locked</h4>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">Live cloud GPU rendering requires a <strong>VIP Demo Key</strong> or full <strong>White-Label Buyout ($5,500 - $8,500)</strong>.</p>
                    <div className="mt-5 flex justify-center">
                      <a href="https://wa.me/381648201496" target="_blank" rel="noopener noreferrer" className="px-4 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-black font-black text-xs uppercase tracking-wider rounded-xl transition">
                        Request VIP Key / Buyout on WhatsApp
                      </a>
                    </div>
                  </div>
                )}

                {studioErrorMsg && !isRendering && (
                  <div className="my-auto py-8 px-6 text-center max-w-md mx-auto bg-amber-950/30 border border-amber-400/40 rounded-2xl">
                    <ShieldCheck className="w-9 h-9 text-amber-400 mx-auto mb-2.5" />
                    <h4 className="text-sm font-black uppercase tracking-wider text-amber-300">Railway Webhook Standby</h4>
                    <p className="text-xs text-slate-200 mt-2 leading-relaxed">{studioErrorMsg}</p>
                  </div>
                )}

                {!showLockedNotice && !studioErrorMsg && !isRendering && !renderedImageUrl && (
                  <div className="my-auto py-16 text-center max-w-sm mx-auto">
                    <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-3 text-cyan-400"><ImageIcon size={28} /></div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-white">Ready for Production Render</h3>
                    <p className="text-xs text-slate-500 mt-1">Configure your product prompt and commercial scene on the left.</p>
                  </div>
                )}

                {renderedImageUrl && !isRendering && (
                  <div className="my-auto pt-3">
                    <div className="relative rounded-xl overflow-hidden border border-white/15 bg-black" data-v10-protected="true" onContextMenu={(e) => !isAdmin && e.preventDefault()}>
                      <img src={renderedImageUrl} alt="8K Commercial Mockup" draggable={isAdmin} onContextMenu={(e) => !isAdmin && e.preventDefault()} className="w-full max-h-[360px] object-contain mx-auto select-none" />
                    </div>
                  </div>
                )}

                <div className="border-t border-white/10 pt-3 mt-4 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Deliverables: Frontend UI (HTML/React) + n8n Workflow (.JSON)</span>
                  <span className="text-cyan-400 font-bold">100% Client-Hosted White-Label</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. INTERACTIVE WHITE-LABEL SEO & CRO AUDITOR MODAL */}
      {isSeoStudioOpen && (
        <div onClick={() => setIsSeoStudioOpen(false)} className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center p-3 sm:p-6 backdrop-blur-xl overflow-y-auto pt-20">
          <div onClick={(e) => e.stopPropagation()} className="bg-[#070b10] border border-emerald-500/30 rounded-3xl max-w-6xl w-full relative shadow-[0_0_90px_rgba(16,185,129,0.18)] p-5 sm:p-8 my-auto">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center font-black text-black text-sm">V10</div>
                <div>
                  <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white">SEO &amp; CRO Executive Website Auditor</h2>
                  <p className="text-xs text-slate-400">Live DOM Crawler + Conversion Bottleneck Scanner • White-Label Buyout ($3,500 - $5,000)</p>
                </div>
              </div>
              <button type="button" onClick={() => setIsSeoStudioOpen(false)} className="relative z-50 text-white bg-red-500/20 hover:bg-red-500 border border-red-500/40 p-2.5 rounded-full transition-all cursor-pointer">
                <X size={22} />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form onSubmit={handleSeoAudit} className="lg:col-span-4 space-y-5 bg-black/50 border border-white/10 rounded-2xl p-5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-2">1. Target Website URL</label>
                  <input type="url" required value={auditUrl} onChange={(e) => setAuditUrl(e.target.value)} className="w-full bg-[#05070f] border border-white/15 rounded-xl p-3 text-xs text-white focus:border-emerald-400 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-2">2. Primary Conversion Goal</label>
                  <select value={auditGoal} onChange={(e) => setAuditGoal(e.target.value)} className="w-full bg-[#05070f] border border-white/15 rounded-xl p-3 text-xs text-white focus:border-emerald-400 focus:outline-none">
                    <option value="B2B Enterprise Lead Generation & High-Ticket Sales">B2B Lead Generation &amp; Sales</option>
                    <option value="SaaS Free Trial & Subscription Signups">SaaS Signups &amp; Subscriptions</option>
                    <option value="E-Commerce Product Checkout & Cart Conversion">E-Commerce Checkout &amp; Sales</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1 mb-1">
                    <KeyRound size={12} className="text-emerald-400" /> B2B Live Scanner Key
                  </label>
                  <input type="password" value={seoVipKey} onChange={(e) => setSeoVipKey(e.target.value)} placeholder="Enter VIP Demo Key..." className="w-full bg-[#05070f] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none" />
                </div>
                <button type="submit" disabled={isAuditing} className="w-full py-3.5 bg-gradient-to-r from-emerald-400 to-cyan-500 text-black font-black uppercase tracking-widest rounded-xl text-xs cursor-pointer">
                  {isAuditing ? 'Crawling DOM...' : '🔍 Run Deep SEO & CRO Audit'}
                </button>
              </form>

              <div className="lg:col-span-8 bg-black/60 border border-white/10 rounded-2xl p-5 min-h-[420px] flex flex-col justify-between">
                <div className="border-b border-white/10 pb-3 text-xs font-bold uppercase text-slate-300">{auditStatus}</div>
                {showSeoLockedNotice && !isAuditing && (
                  <div className="my-auto py-10 px-6 text-center max-w-md mx-auto bg-emerald-950/20 border border-emerald-500/30 rounded-2xl">
                    <Lock className="w-10 h-10 text-emerald-400 mx-auto mb-3" />
                    <h4 className="text-sm font-black uppercase text-white">Public Live Crawl Locked</h4>
                    <p className="text-xs text-slate-300 mt-2">Request a VIP Demo Key or acquire full White-Label Buyout ($3,500 - $5,000) via WhatsApp.</p>
                  </div>
                )}
                {seoErrorMsg && !isAuditing && (
                  <div className="my-auto py-8 px-6 text-center max-w-md mx-auto bg-amber-950/30 border border-amber-400/40 rounded-2xl">
                    <ShieldCheck className="w-9 h-9 text-amber-400 mx-auto mb-2.5" />
                    <h4 className="text-sm font-black uppercase tracking-wider text-amber-300">Railway Webhook Standby</h4>
                    <p className="text-xs text-slate-200 mt-2 leading-relaxed">{seoErrorMsg}</p>
                  </div>
                )}
                {!showSeoLockedNotice && !seoErrorMsg && !isAuditing && !auditResult && (
                  <div className="my-auto py-16 text-center max-w-sm mx-auto">
                    <Search className="w-10 h-10 text-emerald-400 mx-auto mb-3" />
                    <h3 className="text-sm font-bold uppercase text-white">Ready for Live URL Inspection</h3>
                  </div>
                )}
                <div className="border-t border-white/10 pt-3 mt-4 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Deliverables: Frontend Auditor UI + n8n Workflow (.JSON)</span>
                  <span className="text-emerald-400 font-bold">100% Client-Hosted White-Label</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. INTERACTIVE OMNICHANNEL CAMPAIGN STUDIO MODAL */}
      {isCampaignStudioOpen && (
        <div onClick={() => setIsCampaignStudioOpen(false)} className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center p-3 sm:p-6 backdrop-blur-xl overflow-y-auto pt-20">
          <div onClick={(e) => e.stopPropagation()} className="bg-[#070912] border border-cyan-500/30 rounded-3xl max-w-6xl w-full relative shadow-[0_0_90px_rgba(6,182,212,0.18)] p-5 sm:p-8 my-auto">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5 mb-6">
              <div>
                <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white">Omnichannel Campaign Synthesizer</h2>
                <p className="text-xs text-slate-400">4-Channel B2B Marketing Engine (LinkedIn, Cold Email, Ads &amp; Video Scripts)</p>
              </div>
              <button type="button" onClick={() => setIsCampaignStudioOpen(false)} className="relative z-50 text-white bg-red-500/20 hover:bg-red-500 border border-red-500/40 p-2.5 rounded-full transition-all cursor-pointer">
                <X size={22} />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form onSubmit={handleCampaignSynthesis} className="lg:col-span-4 space-y-4 bg-black/50 border border-white/10 rounded-2xl p-5">
                <input type="text" required value={campProduct} onChange={(e) => setCampProduct(e.target.value)} className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white" />
                <input type="text" required value={campAudience} onChange={(e) => setCampAudience(e.target.value)} className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white" />
                <textarea rows="3" required value={campOffer} onChange={(e) => setCampOffer(e.target.value)} className="w-full bg-[#05070f] border border-white/15 rounded-xl p-2.5 text-xs text-white resize-none" />
                <input type="password" value={campVipKey} onChange={(e) => setCampVipKey(e.target.value)} placeholder="Enter VIP Demo Key..." className="w-full bg-[#05070f] border border-white/10 rounded-lg px-3 py-2 text-xs text-white" />
                <button type="submit" disabled={isSynthesizingCamp} className="w-full py-3.5 bg-gradient-to-r from-cyan-400 to-indigo-500 text-black font-black uppercase tracking-widest rounded-xl text-xs cursor-pointer">
                  📣 Generate Omnichannel Campaign
                </button>
              </form>

              <div className="lg:col-span-8 bg-black/60 border border-white/10 rounded-2xl p-5 min-h-[380px] flex flex-col justify-between">
                <div className="border-b border-white/10 pb-3 text-xs font-bold uppercase text-slate-300">{campStatus}</div>
                {showCampLockedNotice && !isSynthesizingCamp && (
                  <div className="my-auto py-10 px-6 text-center max-w-md mx-auto bg-cyan-950/20 border border-cyan-500/30 rounded-2xl">
                    <Lock className="w-10 h-10 text-cyan-400 mx-auto mb-3" />
                    <h4 className="text-sm font-black uppercase text-white">Public Campaign Synthesis Locked</h4>
                    <p className="text-xs text-slate-300 mt-2">Acquire full White-Label Buyout ($3,000 - $5,000) via WhatsApp for unlimited usage.</p>
                  </div>
                )}
                {campErrorMsg && !isSynthesizingCamp && (
                  <div className="my-auto py-8 px-6 text-center max-w-md mx-auto bg-amber-950/30 border border-amber-400/40 rounded-2xl">
                    <ShieldCheck className="w-9 h-9 text-amber-400 mx-auto mb-2.5" />
                    <h4 className="text-sm font-black uppercase tracking-wider text-amber-300">Railway Webhook Standby</h4>
                    <p className="text-xs text-slate-200 mt-2 leading-relaxed">{campErrorMsg}</p>
                  </div>
                )}
                {!showCampLockedNotice && !campErrorMsg && !isSynthesizingCamp && !campResult && (
                  <div className="my-auto py-12 text-center max-w-sm mx-auto">
                    <Megaphone className="w-10 h-10 text-cyan-400 mx-auto mb-3" />
                    <h3 className="text-sm font-bold uppercase text-white">Ready for Campaign Brief</h3>
                  </div>
                )}
                <div className="border-t border-white/10 pt-3 mt-4 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Deliverables: Frontend Campaign UI + n8n Workflow (.JSON)</span>
                  <span className="text-cyan-400 font-bold">100% Client-Hosted White-Label</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GLOBAL MODAL FOR ALL AGENTS (INCL. ENTERPRISE SLA 50/50) */}
      {activeModalAgent && (
        <div onClick={() => setActiveModalAgent(null)} className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center p-4 backdrop-blur-md overflow-y-auto pt-20">
          <div onClick={(e) => e.stopPropagation()} className={`bg-[#06142e] border-2 ${getColorClasses(activeModalAgent.colorTheme).border} rounded-3xl max-w-2xl w-full relative shadow-[0_0_80px_rgba(0,0,0,0.5)] p-6 md:p-8 my-auto`}>
            <button type="button" onClick={() => setActiveModalAgent(null)} aria-label="Close Agent Details Modal" className="absolute top-5 right-5 z-50 text-white bg-red-500/20 hover:bg-red-500 border border-red-500/40 p-2.5 rounded-full transition-all cursor-pointer">
              <X size={24} />
            </button>

            <div className={`flex items-center gap-4 mb-6 border-b ${getColorClasses(activeModalAgent.colorTheme).border} pb-4 pr-12`}>
              <div className={`w-14 h-14 rounded-2xl ${getColorClasses(activeModalAgent.colorTheme).bg} flex items-center justify-center ${getColorClasses(activeModalAgent.colorTheme).text} border border-white/10 shadow-inner shrink-0`}>
                <activeModalAgent.icon size={32} />
              </div>
              <div>
                {activeModalAgent.hermesCode && (
                  <span className="inline-block text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40 mb-1">
                    {activeModalAgent.hermesCode} • {activeModalAgent.isEnterpriseHermesTier ? 'ENTERPRISE MULTI-AGENT SLA' : 'WHITE-LABEL LICENSE ONLY'}
                  </span>
                )}
                <h2 className="text-xl md:text-2xl font-black uppercase tracking-wider text-white drop-shadow-md">{activeModalAgent.name}</h2>
                <p className={`${getColorClasses(activeModalAgent.colorTheme).text} text-[10px] md:text-xs font-bold uppercase tracking-widest mt-1`}>{activeModalAgent.shortDesc}</p>
              </div>
            </div>
            
            <div className="space-y-5">
              <div className={`${getColorClasses(activeModalAgent.colorTheme).modalBg} border ${getColorClasses(activeModalAgent.colorTheme).modalBorder} rounded-2xl p-5 md:p-6 ${getColorClasses(activeModalAgent.colorTheme).modalHover} transition-colors`}>
                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                  <h4 className="text-sm md:text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Award className={`w-5 h-5 ${getColorClasses(activeModalAgent.colorTheme).text}`} />
                    {activeModalAgent.isEnterpriseHermesTier ? 'Custom Enterprise Multi-Agent Engineering' : activeModalAgent.isHermesWhiteLabelOnly ? 'White-Label Deployment License (1 Company Domain)' : 'Full Turnkey & White-Label Acquisition'}
                  </h4>
                  <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 bg-white/10 text-white rounded-full">
                    {activeModalAgent.isEnterpriseHermesTier ? '5-10 Business Days SLA' : activeModalAgent.isHermesWhiteLabelOnly ? 'White-Label Only' : 'Zero Monthly Fees'}
                  </span>
                </div>

                <p className="text-slate-200 text-xs md:text-sm font-medium mb-4 leading-relaxed">{activeModalAgent.longDesc}</p>

                {activeModalAgent.architectureChain && (
                  <div className="bg-[#040915] border border-amber-400/40 rounded-xl p-3.5 mb-4 text-xs">
                    <span className="text-[10px] font-black uppercase tracking-widest text-amber-300 block mb-1">3-Agent Orchestration Pipeline:</span>
                    <span className="font-bold text-white">{activeModalAgent.architectureChain}</span>
                  </div>
                )}

                <div className="bg-black/40 border border-white/10 rounded-xl p-4 mb-5 space-y-2 text-xs text-slate-300">
                  <div className="font-bold text-white uppercase tracking-wider text-[11px] mb-1">
                    {activeModalAgent.isEnterpriseHermesTier ? 'Enterprise Engineering & Milestone Terms:' : activeModalAgent.isHermesWhiteLabelOnly ? 'Included in White-Label Deployment:' : 'Included in Turnkey Package (.ZIP):'}
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong>Deliverables:</strong> {activeModalAgent.deliverables || 'Custom-branded HTML/Tailwind/React interface + n8n Workflow (.JSON) + README.md'}</span>
                  </div>

                  {activeModalAgent.isEnterpriseHermesTier ? (
                    <>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <span><strong>5-10 Business Days SLA:</strong> Bespoke architecture engineered around your exact pricing matrices, PDF documentation, CRM schemas, and corporate domain.</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                        <span><strong>50% / 50% Milestone Billing:</strong> 50% initiation deposit upon onboarding brief, 50% final balance upon full testing, domain deployment &amp; source handover.</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>
                          {activeModalAgent.isHermesWhiteLabelOnly ? (
                            <><strong>100% Custom White-Label Branding:</strong> Styled to your brand identity and connected to your live database / CRM for 1 company domain</>
                          ) : (
                            <><strong>Full IP Ownership:</strong> Rebrand, deploy for unlimited clients, or resell as your own SaaS</>
                          )}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span><strong>Expert Installation &amp; Deployment Support:</strong> Complete assistance with setup, API connection, and production launch included</span>
                      </div>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-baseline justify-between gap-2 pt-2 border-t border-white/10">
                  <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">
                    {activeModalAgent.isEnterpriseHermesTier ? 'Enterprise Turnkey Fee (50% / 50%):' : activeModalAgent.isHermesWhiteLabelOnly ? 'White-Label License Price:' : 'One-Time Acquisition Price:'}
                  </span>
                  <p className={`${getColorClasses(activeModalAgent.colorTheme).text} font-black text-2xl md:text-3xl`}>
                    {activeModalAgent.whiteLabelPrice}{' '}
                    <span className="text-slate-400 text-[10px] md:text-xs font-bold uppercase tracking-wider">
                      / {activeModalAgent.isEnterpriseHermesTier ? '50% deposit' : activeModalAgent.isHermesWhiteLabelOnly ? 'white-label' : 'one-time'}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5">
              {renderAgentDownloadActions(activeModalAgent, { closeModalFirst: true })}
            </div>

            <div className="mt-4 flex flex-col sm:flex-row flex-wrap gap-3">
              {activeModalAgent.isEnterpriseHermesTier && (
                <button type="button" onClick={() => handlePrintEnterpriseSlaQuote(activeModalAgent)} className="flex-1 bg-white/10 hover:bg-white/20 border border-amber-400/50 text-amber-300 text-xs font-black uppercase tracking-wider py-3.5 md:py-4 px-4 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer">
                  <FileText size={15} /> Print 50/50 SLA Pro-Forma PDF
                </button>
              )}

              <a 
                href={`https://wa.me/381648201496?text=${encodeURIComponent(
                  activeModalAgent.isEnterpriseHermesTier
                    ? `Hi Goran, we want to initiate the 5-10 Business Days Enterprise SLA (50% Deposit / 50% Delivery) for: ${activeModalAgent.name} (${activeModalAgent.whiteLabelPrice}).`
                    : `Hi Goran, I want to order the White-Label Deployment for: ${activeModalAgent.name} (${activeModalAgent.whiteLabelPrice})`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex-1 text-center ${getColorClasses(activeModalAgent.colorTheme).button} text-xs sm:text-sm font-black uppercase tracking-widest py-3.5 md:py-4 px-5 rounded-xl transition shadow-lg`}
              >
                {activeModalAgent.isEnterpriseHermesTier ? `Initiate 50% SLA (${activeModalAgent.whiteLabelPrice})` : activeModalAgent.isHermesWhiteLabelOnly ? `Order White-Label (${activeModalAgent.whiteLabelPrice})` : 'Acquire via VIP WhatsApp'}
              </a>

              <button type="button" onClick={() => setActiveModalAgent(null)} className="px-5 py-3.5 md:py-4 bg-white/10 hover:bg-white/20 text-white text-xs font-black uppercase tracking-widest rounded-xl transition cursor-pointer">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING AURELIA PULSE 24/7 BOOKING BAR + LIVE CHAT DESK (TURNKEY KITS ROUTE) */}
      {isTurnkeyMode && isAureliaDrawerOpen && (
        <div className="fixed bottom-24 right-4 sm:right-6 z-[9990] w-[92vw] max-w-[390px] bg-[#0b0e17]/95 backdrop-blur-xl border border-[#eab308]/50 rounded-2xl shadow-[0_20px_70px_rgba(0,0,0,0.85)] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-black/60 border-b border-white/10">
            <span className="text-[11px] font-black uppercase tracking-widest text-[#facc15] flex items-center gap-1.5">✦ AURELIA PULSE LIVE DESK</span>
            <button type="button" onClick={() => setIsAureliaDrawerOpen(false)} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition cursor-pointer">
              <X size={16} />
            </button>
          </div>

          <div className="p-3.5 space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <input type="text" value={aureliaName} onChange={(e) => setAureliaName(e.target.value)} placeholder="Your Name" className="bg-[#05070f] border border-white/15 rounded-lg px-2.5 py-2 text-[11px] text-white placeholder-slate-500 focus:border-[#facc15] focus:outline-none" />
              <input type="text" value={aureliaContact} onChange={(e) => setAureliaContact(e.target.value)} placeholder="Phone / WhatsApp / Email" className="bg-[#05070f] border border-white/15 rounded-lg px-2.5 py-2 text-[11px] text-white placeholder-slate-500 focus:border-[#facc15] focus:outline-none" />
            </div>

            <div className="bg-[#060811] border border-white/10 rounded-xl p-3 h-52 overflow-y-auto space-y-2.5">
              {aureliaMessages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-xl px-3 py-2 text-[11px] leading-relaxed ${msg.role === 'user' ? 'bg-[#facc15] text-black font-bold' : 'bg-[#141928] border border-white/10 text-slate-200'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isAureliaSending && <div className="text-[11px] text-amber-300 animate-pulse px-1">Connecting to Aurelia Pulse...</div>}
            </div>

            <form onSubmit={(e) => handleAureliaSend(e)} className="flex items-center gap-2">
              <input type="text" value={aureliaInput} onChange={(e) => setAureliaInput(e.target.value)} placeholder="Write in any language to book or ask..." className="flex-1 bg-[#05070f] border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#facc15] focus:outline-none" />
              <button type="submit" disabled={isAureliaSending} className="px-4 py-2.5 bg-gradient-to-r from-[#facc15] to-[#eab308] hover:from-amber-300 hover:to-amber-400 text-black font-black uppercase tracking-wider rounded-xl text-[11px] transition cursor-pointer shrink-0">
                SEND
              </button>
            </form>
          </div>
        </div>
      )}

      {isTurnkeyMode && isAureliaBarVisible && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[9985] w-[95vw] max-w-4xl bg-[#090d18]/95 backdrop-blur-xl border border-[#eab308]/40 rounded-full px-4 py-2.5 shadow-[0_12px_45px_rgba(0,0,0,0.85)] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 pl-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-white">AURELIA PULSE - 24/7 VIP BOOKING</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 ml-auto">
            <select value={aureliaService} onChange={(e) => setAureliaService(e.target.value)} className="bg-[#111729] border border-white/15 rounded-full px-3 py-1.5 text-[11px] font-semibold text-white focus:border-[#facc15] focus:outline-none">
              {AURELIA_SERVICES.map((srv) => <option key={srv} value={srv}>{srv}</option>)}
            </select>
            <input type="date" value={aureliaDate} onChange={(e) => setAureliaDate(e.target.value)} className="hidden sm:block bg-[#111729] border border-white/15 rounded-full px-3 py-1.5 text-[11px] text-white focus:border-[#facc15] focus:outline-none" />
            <select value={aureliaSlot} onChange={(e) => setAureliaSlot(e.target.value)} className="bg-[#111729] border border-white/15 rounded-full px-3 py-1.5 text-[11px] font-bold text-amber-300 focus:border-[#facc15] focus:outline-none">
              {AVAILABLE_TIME_SLOTS.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
            </select>
            <button type="button" onClick={() => setIsAureliaDrawerOpen((prev) => !prev)} className="px-4 py-1.5 bg-gradient-to-r from-[#facc15] to-[#eab308] hover:from-amber-300 hover:to-amber-400 text-black font-black uppercase tracking-wider rounded-full text-[11px] shadow-md shadow-amber-500/20 transition cursor-pointer">
              ASK AI / BOOK ↗
            </button>
            <button type="button" onClick={() => setIsAureliaBarVisible(false)} title="Minimize Booking Bar" className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-white/10 transition cursor-pointer">
              <X size={14} />
            </button>
          </div>
        </div>
      )}
      {/* === KRAJ DELA 5 OD 7 — ODMAH ISPOD NALEPI DEO 6 === */}
      {/* ===================================================================== */}
      {/* FILE: src/aiagents/AIAgentsShowcase.jsx (DEO 6 OD 7 - ZAVRŠETAK FAJLA) */}
      {/* ===================================================================== */}
      <div className="max-w-[1200px] mx-auto space-y-16">
        {isTurnkeyMode ? (
          <>
        <section>
          <div className="text-center max-w-4xl mx-auto mb-12 relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-amber-500/20 blur-[110px] pointer-events-none z-0"></div>
            <span className="relative z-10 inline-flex items-center gap-2 text-[10px] sm:text-xs font-black uppercase tracking-[0.25em] px-4 py-1.5 bg-amber-500/15 text-amber-300 border border-amber-400/40 rounded-full mb-4">
              <Crown size={14} className="text-amber-400" />
              Enterprise Turnkey SaaS Acquisition • $3,500–$10,000+ • 100% Source Ownership
            </span>
            <h1 className="relative z-10 text-3xl sm:text-5xl font-black uppercase tracking-wider mb-4 drop-shadow-[0_0_20px_rgba(245,158,11,0.45)]">
              V10 Enterprise Turnkey SaaS Kits
            </h1>

            <div className="relative z-10 max-w-2xl mx-auto mb-4 bg-white/5 border border-amber-400/25 rounded-2xl p-4 backdrop-blur-md">
              <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-300 flex items-center justify-center gap-2">
                <Sliders size={16} className="text-amber-400 shrink-0" />
                Complete Multi-Studio, 150MP Rebranding &amp; White-Glove VIP Concierge Systems
              </p>
              <p className="text-[11px] sm:text-xs text-slate-300 mt-1 flex items-center justify-center gap-1.5">
                <Wrench size={14} className="text-emerald-400 shrink-0" />
                Custom brand deployment, live domain launch &amp; full IP handover included
              </p>
            </div>

            <p className="relative z-10 text-slate-300 text-sm sm:text-base font-medium max-w-2xl mx-auto leading-relaxed">
              Acquire flagship B2B Turnkey platforms — Executive SaaS Launch &amp; 150MP Rebranding Kits, Micro-SaaS in a Box, White-Glove VIP AI Concierge &amp; 24/7 WhatsApp Lead Engines, and Enterprise 3-Agent Hermes Operating Systems. One-time buyout, zero monthly SaaS fees.
            </p>

            <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-3">
              <a href="#turnkey-enterprise-systems" className="px-5 py-3.5 bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-widest rounded-xl shadow-[0_0_30px_rgba(245,158,11,0.5)] transition transform hover:scale-105 cursor-pointer">
                🚀 Enterprise Turnkey Kits ($3.5K–$10K)
              </a>
              <a href="#white-label-concierge" className="px-5 py-3.5 bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-emerald-300 hover:brightness-110 text-black font-black text-xs uppercase tracking-widest rounded-xl shadow-[0_0_32px_rgba(212,175,55,0.55)] transition transform hover:scale-105 cursor-pointer">
                ⚡ White-Glove AI Concierge &amp; WhatsApp ($490–$1,990)
              </a>
              <a href="#v10-enterprise-multi-agent-tier" className="px-5 py-3.5 bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-widest rounded-xl shadow-[0_0_28px_rgba(20,184,166,0.45)] transition transform hover:scale-105 cursor-pointer">
                👑 Enterprise 3-Agent OS ($5.9K–$14.5K)
              </a>
              <button type="button" onClick={() => setIsAureliaStudioOpen(true)} className="px-5 py-3.5 bg-white/10 hover:bg-white/20 border border-amber-400/40 text-amber-200 font-black text-xs uppercase tracking-widest rounded-xl transition cursor-pointer">
                ✦ Live VIP Booking Bar Demo
              </button>
              <button type="button" onClick={() => setIsB2BWebhookStudioOpen(true)} className="px-5 py-3.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-black text-xs uppercase tracking-widest rounded-xl transition cursor-pointer">
                🤖 Live B2B Scoper Demo
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-14 relative z-10">
            <div className="bg-[#050914] border border-white/10 rounded-2xl p-4 flex items-center gap-3">
              <ShieldCheck className="w-8 h-8 text-cyan-400 shrink-0" />
              <div>
                <div className="text-xs font-black uppercase text-white">100% IP &amp; Code Transfer</div>
                <div className="text-[11px] text-slate-400">React/Vite + 150MP + n8n</div>
              </div>
            </div>
            <div className="bg-[#050914] border border-white/10 rounded-2xl p-4 flex items-center gap-3">
              <Code className="w-8 h-8 text-emerald-400 shrink-0" />
              <div>
                <div className="text-xs font-black uppercase text-white">White-Glove Deployment</div>
                <div className="text-[11px] text-slate-400">Your Domain, Logo &amp; WhatsApp</div>
              </div>
            </div>
            <div className="bg-[#050914] border border-white/10 rounded-2xl p-4 flex items-center gap-3">
              <Zap className="w-8 h-8 text-amber-400 shrink-0" />
              <div>
                <div className="text-xs font-black uppercase text-white">Zero Monthly SaaS Fees</div>
                <div className="text-[11px] text-slate-400">Self-hosted Railway + n8n</div>
              </div>
            </div>
            <div className="bg-[#050914] border border-white/10 rounded-2xl p-4 flex items-center gap-3">
              <Award className="w-8 h-8 text-indigo-400 shrink-0" />
              <div>
                <div className="text-xs font-black uppercase text-white">Agency Resell &amp; SLA</div>
                <div className="text-[11px] text-slate-400">Turnkey Delivery · 5–10d SLA</div>
              </div>
            </div>
          </div>

          <div className="mb-16">
            <V10WhiteLabelConciergeShowcase />
          </div>

          <div id="turnkey-enterprise-systems" className="mb-16 relative z-10 rounded-3xl p-6 sm:p-10 bg-gradient-to-b from-amber-500/10 via-[#060b18] to-[#040711] border-2 border-amber-500/40 shadow-[0_0_70px_rgba(245,158,11,0.12)] scroll-mt-24">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-8">
              <div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] sm:text-xs font-black uppercase tracking-widest mb-3">
                  <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
                  Enterprise Turnkey Systems • $3,500–$10,000 Flagship Acquisitions
                </div>
                <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
                  Flagship B2B Turnkey &amp; Rebranding Engines
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-3xl">
                  Engineered specifically for digital agencies, SaaS founders, and B2B operators acquiring complete multi-studio platforms: Executive SaaS Launch &amp; 150MP Rebranding Kit, Micro-SaaS in a Box, White-Glove VIP Booking Bars, and Autonomous Lead Closers.
                </p>
              </div>
              <div className="shrink-0">
                <a href="https://wa.me/381648201496" target="_blank" rel="noopener noreferrer" className="inline-block px-5 py-3 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-black font-black text-xs uppercase tracking-widest rounded-xl shadow-lg shadow-amber-500/25 transition">
                  ⚡ Priority VIP WhatsApp
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              {priorityFlagshipSystems.map((item) => {
                const theme = getColorClasses(item.colorTheme);
                const Icon = item.icon;
                return (
                  <div key={item.id} className="flex flex-col gap-3">
                    <div className={`bg-[#040812]/90 border-2 ${theme.border} rounded-3xl p-6 sm:p-7 flex flex-col justify-between h-full ${theme.shadow} hover:scale-[1.01] transition-all relative overflow-hidden`}>
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                          <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${theme.bg} ${theme.text} border ${theme.border}`}>{item.badge}</span>
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 bg-white/5 text-emerald-400 border border-emerald-500/30 rounded-lg">ROI: {item.roiTag}</span>
                        </div>
                        <div className="flex items-start gap-4 mb-4">
                          <div className={`w-14 h-14 rounded-2xl ${theme.bg} border ${theme.border} flex items-center justify-center ${theme.text} shrink-0`}><Icon size={28} /></div>
                          <div>
                            <h3 className="text-lg sm:text-xl font-black uppercase text-white leading-snug">{item.name}</h3>
                            <p className={`text-xs font-bold uppercase tracking-wider ${theme.text} mt-0.5`}>{item.shortDesc}</p>
                          </div>
                        </div>
                        <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-5">{item.longDesc}</p>
                        <div className="bg-black/60 border border-white/10 rounded-xl p-3.5 mb-6 text-xs text-slate-300 flex items-center gap-2.5">
                          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span><strong>Turnkey Package:</strong> {item.deliverables}</span>
                        </div>
                      </div>
                      <div className="border-t border-white/10 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">One-Time Turnkey Pricing</span>
                          <span className={`text-xl sm:text-2xl font-black ${theme.text}`}>{item.whiteLabelPrice}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {item.hasHermesHunterStudio && <button type="button" onClick={() => setIsHermesHunterOpen(true)} className="px-4 py-3 bg-gradient-to-r from-amber-400 via-yellow-300 to-cyan-400 hover:brightness-110 text-black text-xs font-black uppercase tracking-wider rounded-xl transition cursor-pointer">⚡ Live Hermes Hunter</button>}
                          {item.hasAureliaPulseStudio && <button type="button" onClick={() => setIsAureliaStudioOpen(true)} className="px-4 py-3 bg-white/10 hover:bg-white/20 text-amber-300 text-xs font-black uppercase tracking-wider rounded-xl transition cursor-pointer">✦ Live Booking Bar</button>}
                          {item.hasLeadHunterStudio && <button type="button" onClick={() => setIsLeadHunterStudioOpen(true)} className="px-4 py-3 bg-white/10 hover:bg-white/20 text-cyan-300 text-xs font-black uppercase tracking-wider rounded-xl transition cursor-pointer">🎯 Live Hunter</button>}
                          {item.hasB2BWebhookStudio && <button type="button" onClick={() => setIsB2BWebhookStudioOpen(true)} className="px-4 py-3 bg-white/10 hover:bg-white/20 text-amber-300 text-xs font-black uppercase tracking-wider rounded-xl transition cursor-pointer">🤖 Live Webhook</button>}
                          {item.hasLiveStudio && <button type="button" onClick={() => setIsMockupStudioOpen(true)} className="px-4 py-3 bg-white/10 hover:bg-white/20 text-white text-xs font-black uppercase tracking-wider rounded-xl transition cursor-pointer">⚡ Test Studio</button>}
                          {item.hasSeoStudio && <button type="button" onClick={() => setIsSeoStudioOpen(true)} className="px-4 py-3 bg-white/10 hover:bg-white/20 text-white text-xs font-black uppercase tracking-wider rounded-xl transition cursor-pointer">🔍 Test Auditor</button>}
                          <button type="button" onClick={() => setActiveModalAgent(item)} className={`px-5 py-3 ${theme.button} text-xs font-black uppercase tracking-wider rounded-xl transition shadow-lg cursor-pointer`}>Acquire System →</button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-12 bg-gradient-to-r from-cyan-950/30 via-[#050914] to-emerald-950/30 border border-white/10 rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="max-w-2xl">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Verified Agency ROI Benchmark</span>
              <h3 className="text-lg sm:text-xl font-black uppercase text-white mt-1">Why Agencies Buy Turnkey Instead of Building From Scratch</h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                Hiring in-house frontend developers and n8n/Node.js engineers costs <strong>$18,500+ and 8-12 weeks</strong> of R&amp;D per multi-agent architecture. Acquiring a V10 Turnkey or Custom Hermes System cuts deployment down to days with full code ownership and zero SaaS lock-in.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full lg:w-auto">
              <div className="bg-black/60 border border-red-500/20 rounded-2xl p-4 text-center">
                <div className="text-[10px] font-bold uppercase text-slate-400">In-House Build Cost</div>
                <div className="text-xl font-black text-red-400 line-through mt-0.5">$18,500+</div>
                <div className="text-[10px] text-slate-500">8-12 Weeks Dev Time</div>
              </div>
              <div className="bg-black/60 border border-emerald-500/40 rounded-2xl p-4 text-center">
                <div className="text-[10px] font-bold uppercase text-emerald-400">V10 Turnkey &amp; Enterprise</div>
                <div className="text-xl font-black text-white mt-0.5">$199 - $14,500</div>
                <div className="text-[10px] text-emerald-400 font-bold">Instant .ZIP or 5-10d SLA</div>
              </div>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {b2bCaseStudies.map((study, idx) => (
              <div key={idx} className="bg-[#050914] border border-white/10 rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full">{study.metric}</span>
                    <span className="text-amber-400 text-xs font-bold">★★★★★</span>
                  </div>
                  <p className="text-slate-300 text-xs leading-relaxed italic mb-4">&ldquo;{study.quote}&rdquo;</p>
                </div>
                <div className="border-t border-white/10 pt-3">
                  <div className="text-xs font-black uppercase text-white">{study.agency}</div>
                  <div className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">{study.system}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="relative py-2">
          <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-amber-400/70 to-transparent shadow-[0_0_30px_rgba(245,158,11,0.45)]" />
        </div>

        {/* ENTERPRISE MULTI-AGENT HERMES SYSTEMS ($5,900 - $14,500) */}
        <section
          id="v10-enterprise-multi-agent-tier"
          className="rounded-[2.5rem] bg-gradient-to-b from-[#0A1328] via-[#070D1B] to-[#050811] border-2 border-amber-400/60 p-6 sm:p-11 shadow-[0_30px_100px_rgba(0,0,0,0.85)] space-y-12 relative overflow-hidden"
        >
          <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-amber-400 via-cyan-300 to-emerald-400" />

          <div className="text-center max-w-4xl mx-auto space-y-4">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-300/50 text-amber-300 text-[10px] sm:text-xs font-black uppercase tracking-[0.24em]">
              <Layers size={14} /> Flagship Corporate AI Infrastructure • $5,900 - $14,500
            </span>
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white leading-[1.08]">
              Enterprise Multi-Agent <span className="text-amber-300">Hermes Operating Systems</span>
            </h2>
            <p className="text-xs sm:text-base text-slate-300 leading-relaxed max-w-3xl mx-auto">
              Far beyond standalone chatbots: autonomous multi-agent business software featuring 3-mode group orchestration (Lead-Delegate, Auto-Pick &amp; Broadcast), <code className="text-cyan-300">/rewind</code> context memory pruning, private RAG vector vaults, and live <strong className="text-amber-300">Telegram (/handoff) &amp; WhatsApp</strong> founder takeover.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-3 text-left">
              <div className="bg-[#0B152B]/90 border border-amber-400/40 rounded-2xl p-4">
                <div className="text-[10px] font-black uppercase tracking-widest text-amber-300 flex items-center gap-1.5"><Clock size={13} /> 5-10 Business Days SLA</div>
                <p className="text-xs text-slate-200 mt-1 leading-relaxed">Engineered specifically around your pricing sheets, PDF catalogs, margin rules, and corporate domain after onboarding.</p>
              </div>
              <div className="bg-[#0B152B]/90 border border-cyan-400/40 rounded-2xl p-4">
                <div className="text-[10px] font-black uppercase tracking-widest text-cyan-300 flex items-center gap-1.5"><ShieldCheck size={13} /> 50% / 50% Milestone Terms</div>
                <p className="text-xs text-slate-200 mt-1 leading-relaxed"><strong>50% deposit</strong> initiates custom architecture &amp; staging; <strong>50% balance</strong> upon live domain deployment &amp; code handover.</p>
              </div>
              <div className="bg-[#0B152B]/90 border border-emerald-400/40 rounded-2xl p-4">
                <div className="text-[10px] font-black uppercase tracking-widest text-emerald-300 flex items-center gap-1.5"><Smartphone size={13} /> Live Telegram /handoff + Stack</div>
                <p className="text-xs text-slate-200 mt-1 leading-relaxed">Includes React UI + Admin Console + Node.js Multi-Agent Gateway + Bidirectional Telegram/WhatsApp Mobile Takeover.</p>
              </div>
            </div>
          </div>

          {/* INTERACTIVE 3-AGENT ORCHESTRATION LIVE SIMULATOR */}
          <div className="rounded-3xl bg-[#050913] border-2 border-cyan-400/45 p-5 sm:p-8 space-y-6 shadow-[0_0_55px_rgba(6,182,212,0.14)]">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div className="text-left">
                <span className="text-[10px] font-black uppercase tracking-[0.22em] text-cyan-300 block">
                  ⚡ Interactive Multi-Agent Chain Simulator • See Why Enterprise Buyers Invest $5,900-$14,500
                </span>
                <h3 className="text-xl sm:text-2xl font-black uppercase text-white mt-1">
                  Watch 3 Specialized Hermes Agents Execute A Complex B2B Task In Sequence
                </h3>
              </div>
              <button
                type="button"
                onClick={handleRunEnterpriseChainDemo}
                disabled={isChainRunning}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shrink-0 shadow-lg cursor-pointer disabled:opacity-60"
              >
                <Zap size={15} />
                <span>{isChainRunning ? 'Executing 3-Agent Chain...' : '▶ Run 3-Agent Pipeline Live'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {ENTERPRISE_CHAIN_SCENARIOS.map((sc, idx) => {
                const isSelected = selectedChainIdx === idx;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => handleSelectChainScenario(idx)}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      isSelected ? 'bg-gradient-to-br from-amber-500/25 to-cyan-500/20 border-amber-300 text-white shadow-lg' : 'bg-[#091020] border-white/10 hover:border-white/30 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div className="text-[11px] font-black uppercase leading-snug">{sc.label}</div>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleRunEnterpriseChainDemo} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={chainCustomPrompt}
                onChange={(e) => setChainCustomPrompt(e.target.value)}
                className="flex-1 bg-[#091020] border border-white/20 focus:border-cyan-400 rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold text-white outline-none"
                placeholder="Enter any complex B2B buyer request to test the 3-agent handoff..."
              />
              <button type="submit" disabled={isChainRunning} className="px-6 py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black font-black text-xs uppercase tracking-wider shrink-0 cursor-pointer">
                Simulate Request
              </button>
            </form>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch text-left">
              <div className={`rounded-2xl p-5 border-2 transition-all flex flex-col justify-between ${chainActiveStep >= 1 ? 'bg-[#0A162C] border-cyan-400 shadow-[0_0_25px_rgba(34,211,238,0.18)]' : 'bg-[#080D18] border-white/10 opacity-50'}`}>
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-[10px] font-black uppercase tracking-wider">STEP 01 • INTAKE &amp; ROUTER</span>
                    <span className="text-[10px] font-mono text-emerald-400 font-bold">{isChainRunning && chainActiveStep === 1 ? '● PROCESSING...' : '✓ 0.38s'}</span>
                  </div>
                  <h4 className="text-sm font-black uppercase text-white mb-2">{activeChainScenario.agent1Title}</h4>
                  <p className="text-xs text-slate-200 leading-relaxed">{activeChainScenario.agent1Output}</p>
                </div>
                <div className="mt-4 pt-2.5 border-t border-white/10 flex items-center justify-between text-[10px] text-cyan-300 font-bold uppercase">
                  <span>Strict JSON Schema Passed</span>
                  <ArrowRight size={13} />
                </div>
              </div>

              <div className={`rounded-2xl p-5 border-2 transition-all flex flex-col justify-between ${chainActiveStep >= 2 ? 'bg-[#121629] border-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.18)]' : 'bg-[#080D18] border-white/10 opacity-50'}`}>
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] font-black uppercase tracking-wider">STEP 02 • LOGIC &amp; /REWIND GUARD</span>
                    <span className="text-[10px] font-mono text-emerald-400 font-bold">{isChainRunning && chainActiveStep === 2 ? '● CALCULATING...' : chainActiveStep >= 2 ? '✓ 0.52s' : 'STANDBY'}</span>
                  </div>
                  <h4 className="text-sm font-black uppercase text-white mb-2">{activeChainScenario.agent2Title}</h4>
                  <p className="text-xs text-slate-200 leading-relaxed">{activeChainScenario.agent2Output}</p>
                </div>
                <div className="mt-4 pt-2.5 border-t border-white/10 flex items-center justify-between text-[10px] text-amber-300 font-bold uppercase">
                  <span>Zero-Hallucination Verified</span>
                  <ArrowRight size={13} />
                </div>
              </div>

              <div className={`rounded-2xl p-5 border-2 transition-all flex flex-col justify-between ${chainActiveStep >= 3 ? 'bg-[#0A1E1C] border-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.22)]' : 'bg-[#080D18] border-white/10 opacity-50'}`}>
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-black uppercase tracking-wider">STEP 03 • HANDOFF &amp; CLOSE</span>
                    <span className="text-[10px] font-mono text-emerald-400 font-bold">{chainActiveStep >= 3 ? '✓ EXECUTED' : 'STANDBY'}</span>
                  </div>
                  <h4 className="text-sm font-black uppercase text-white mb-2">{activeChainScenario.agent3Title}</h4>
                  <p className="text-xs text-slate-200 leading-relaxed">{activeChainScenario.agent3Output}</p>
                </div>
                <div className="mt-4 pt-2.5 border-t border-white/10 flex items-center justify-between text-[10px] text-emerald-300 font-bold uppercase">
                  <span>PDF + CRM + Telegram /handoff</span>
                  <CheckCircle size={13} />
                </div>
              </div>
            </div>
          </div>

          {/* 5 ENTERPRISE MULTI-AGENT HERMES CARDS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 items-stretch">
            {enterpriseHermesSystemsList.map((sys, idx) => {
              const theme = getColorClasses(sys.colorTheme);
              const Icon = sys.icon;
              const isFlagshipLast = idx === enterpriseHermesSystemsList.length - 1;
              return (
                <div key={sys.id} className={`${isFlagshipLast ? 'lg:col-span-2' : ''} flex flex-col gap-3`}>
                  <div className={`h-full rounded-3xl bg-[#050914] border-2 ${theme.border} p-6 sm:p-8 flex flex-col justify-between gap-6 ${theme.shadow} hover:scale-[1.005] transition-all text-left`}>
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${theme.bg} ${theme.text} border ${theme.border}`}>{sys.hermesCode}</span>
                        <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-white/5 text-emerald-300 border border-emerald-500/35">{sys.slaBadge}</span>
                      </div>
                      <div className="flex items-start gap-4">
                        <div className={`w-14 h-14 rounded-2xl ${theme.bg} border ${theme.border} flex items-center justify-center ${theme.text} shrink-0`}><Icon size={28} /></div>
                        <div>
                          <h3 className="text-xl sm:text-2xl font-black uppercase text-white leading-tight">{sys.name}</h3>
                          <p className={`text-xs font-bold uppercase tracking-wider ${theme.text} mt-1`}>{sys.shortDesc}</p>
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{sys.longDesc}</p>
                      <div className="bg-[#091122] border border-white/10 rounded-2xl p-4 space-y-2 text-xs">
                        <div className="text-[10px] font-black uppercase tracking-widest text-amber-300">3-Agent Execution Architecture:</div>
                        <div className="font-bold text-white">{sys.architectureChain}</div>
                        <div className="text-[11px] text-slate-400 pt-1 border-t border-white/10"><strong className="text-slate-200">Ideal B2B Buyers:</strong> {sys.targetBuyers}</div>
                      </div>
                      <div className="bg-black/50 border border-white/10 rounded-xl p-3.5 text-xs text-slate-300 flex items-start gap-2.5">
                        <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span><strong>Turnkey Enterprise Deliverables:</strong> {sys.deliverables}</span>
                      </div>
                    </div>
                    <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">Custom Enterprise Turnkey Fee (50% / 50% SLA)</span>
                        <span className={`text-2xl sm:text-3xl font-black ${theme.text}`}>{sys.whiteLabelPrice}</span>
                      </div>
                      <div className="flex flex-wrap gap-2.5">
                        {sys.id === 'enterprise-hermes-04-multi-agent-outbound' && (
                          <button
                            type="button"
                            onClick={() => setIsHermesHunterOpen(true)}
                            className="px-4 py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-cyan-400 hover:brightness-110 text-black text-xs font-black uppercase tracking-wider transition shadow-lg cursor-pointer"
                          >
                            ⚡ Live Hermes Hunter
                          </button>
                        )}
                        <button type="button" onClick={() => handlePrintEnterpriseSlaQuote(sys)} className="px-4 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer">
                          <FileText size={14} /> 50/50 Quote PDF
                        </button>
                        <button type="button" onClick={() => setActiveModalAgent(sys)} className={`px-6 py-3.5 rounded-xl ${theme.button} text-xs font-black uppercase tracking-widest shadow-lg transition cursor-pointer`}>
                          Commission System →
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ELEGANT DARK-OBSIDIAN CTA TO 58 AUTONOMOUS AI AGENTS VAULT */}
        <section className="relative z-10">
          <div className="rounded-3xl bg-[#070B14] border-2 border-cyan-400/45 hover:border-cyan-300/80 p-7 sm:p-9 shadow-[0_24px_80px_rgba(0,0,0,0.75)] flex flex-col md:flex-row items-start md:items-center justify-between gap-6 transition-all">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-[10px] font-black uppercase tracking-[0.2em]">
                <Bot size={13} /> BYOK Self-Hosted n8n Vault
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white leading-snug">
                Looking for individual BYOK n8n workflows?
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Browse all 58 sanitized autonomous AI agents individually with free pre-purchase Setup Guides, turnkey .ZIP archives, and the All-58 Master Bundle.
              </p>
            </div>
            <Link
              to="/ai-agents"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="shrink-0 inline-flex items-center gap-2.5 px-6 py-4 rounded-2xl bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-widest shadow-[0_0_30px_rgba(34,211,238,0.35)] transition"
            >
              <span>Explore the 58 Autonomous AI Agents Vault →</span>
            </Link>
          </div>
        </section>
          </>
        ) : (
          <>
        {/* =============================================================== */}
        {/* ROUTE: /ai-agents OR STANDALONE PRODUCT (/ai-workflows, /hermes-agents, /enterprise-agents) */}
        {/* =============================================================== */}
        <section className="space-y-8">
          <div className="text-center max-w-4xl mx-auto relative">
            <div
              className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 blur-[120px] pointer-events-none z-0 ${
                standaloneProduct?.bundleTheme === 'amber'
                  ? 'bg-amber-500/15'
                  : standaloneProduct?.bundleTheme === 'indigo'
                  ? 'bg-indigo-500/20'
                  : 'bg-cyan-500/15'
              }`}
            ></div>
            <span
              className={`relative z-10 inline-flex items-center gap-2 text-[10px] sm:text-xs font-black uppercase tracking-[0.24em] px-4 py-1.5 rounded-full mb-4 border ${
                standaloneProduct?.bundleTheme === 'amber'
                  ? 'bg-amber-500/15 text-amber-300 border-amber-400/40'
                  : standaloneProduct?.bundleTheme === 'indigo'
                  ? 'bg-indigo-500/15 text-indigo-300 border-indigo-400/40'
                  : 'bg-cyan-500/15 text-cyan-300 border-cyan-400/40'
              }`}
            >
              <Bot size={14} />{' '}
              {standaloneProduct
                ? standaloneProduct.heroBadge
                : '58 Autonomous BYOK AI Agents • Sanitized Self-Hosted n8n Vault'}
            </span>
            <h1
              className={`relative z-10 text-3xl sm:text-5xl font-black uppercase tracking-wider mb-4 ${
                standaloneProduct?.bundleTheme === 'amber'
                  ? 'drop-shadow-[0_0_24px_rgba(245,158,11,0.45)]'
                  : standaloneProduct?.bundleTheme === 'indigo'
                  ? 'drop-shadow-[0_0_24px_rgba(99,102,241,0.5)]'
                  : 'drop-shadow-[0_0_24px_rgba(6,182,212,0.45)]'
              }`}
            >
              {standaloneProduct ? standaloneProduct.heroTitle : '58 Autonomous AI Agents Vault'}
            </h1>
            <p className="relative z-10 text-slate-300 text-sm sm:text-base font-medium max-w-3xl mx-auto leading-relaxed">
              {standaloneProduct ? (
                standaloneProduct.heroSubtitle
              ) : (
                <>
                  Sanitized BYOK production n8n workflows and frontend consoles engineered for zero hardcoded secrets, one-time ownership, and $0 recurring SaaS fees. Inspect any agent&apos;s <strong className="text-[#F3E5AB]">free Setup Guide</strong> before acquiring its turnkey <strong className="text-emerald-300">.ZIP</strong> package.
                </>
              )}
            </p>

            {/* Discreet Banner to /turnkey-kits (only on legacy /ai-agents overview) */}
            {!standaloneProduct && (
              <div className="relative z-10 mt-6 inline-flex flex-wrap items-center justify-center gap-3 px-4 py-2.5 rounded-2xl bg-[#090d17]/90 border border-amber-400/35 text-xs text-slate-300 shadow-lg">
                <Crown size={15} className="text-amber-400 shrink-0" />
                <span>
                  Need a complete <strong className="text-amber-200">$3.5K–$10K White-Label SaaS</strong>, 150MP Rebranding Kit, or White-Glove VIP Concierge?
                </span>
                <Link
                  to="/turnkey-kits"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="font-black uppercase tracking-wider text-amber-300 hover:text-amber-200 underline underline-offset-4 transition"
                >
                  View Turnkey SaaS Kits →
                </Link>
              </div>
            )}
          </div>

          {/* DEDICATED BUNDLE BANNER */}
          {standaloneProduct ? (
            <div
              id={standaloneProduct.bundleAnchorId}
              className={`scroll-mt-32 rounded-3xl p-6 sm:p-8 relative overflow-hidden border-2 ${
                standaloneProduct.bundleTheme === 'amber'
                  ? 'bg-gradient-to-r from-[#1a1306] via-[#130f0a] to-[#0b101b] border-amber-400/60 shadow-[0_0_65px_rgba(245,158,11,0.18)]'
                  : standaloneProduct.bundleTheme === 'indigo'
                  ? 'bg-gradient-to-r from-[#0e0c22] via-[#101228] to-[#08131d] border-indigo-400/60 shadow-[0_0_65px_rgba(99,102,241,0.2)]'
                  : 'bg-gradient-to-r from-[#06121b] via-[#091522] to-[#081713] border-cyan-400/55 shadow-[0_0_65px_rgba(6,182,212,0.18)]'
              }`}
            >
              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2.5 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border ${
                        standaloneProduct.bundleTheme === 'amber'
                          ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                          : standaloneProduct.bundleTheme === 'indigo'
                          ? 'bg-indigo-500/20 border-indigo-400/50 text-indigo-300'
                          : 'bg-cyan-500/20 border-cyan-400/50 text-cyan-300'
                      }`}
                    >
                      <Layers size={12} /> {standaloneProduct.bundleBadge}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/15 text-slate-300 text-[10px] font-bold uppercase tracking-wider">
                      {standaloneProduct.bundlePriceTag}
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
                    {standaloneProduct.bundleTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {standaloneProduct.bundleDesc}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col items-stretch gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleStandaloneBundleClick(standaloneProduct.checkoutPayload)}
                    className={`px-6 py-4 text-black font-black text-xs uppercase tracking-widest rounded-2xl border transition transform hover:scale-[1.02] hover:brightness-110 cursor-pointer flex items-center justify-center gap-2 ${
                      standaloneProduct.bundleTheme === 'amber'
                        ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-400 border-amber-200/80 shadow-[0_0_32px_rgba(245,158,11,0.45)]'
                        : standaloneProduct.bundleTheme === 'indigo'
                        ? 'bg-gradient-to-r from-indigo-400 via-cyan-300 to-emerald-400 border-indigo-200/80 shadow-[0_0_32px_rgba(99,102,241,0.45)]'
                        : 'bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 border-cyan-200/80 shadow-[0_0_32px_rgba(34,211,238,0.45)]'
                    }`}
                  >
                    <Download size={16} />
                    <span>{standaloneProduct.bundleButtonLabel}</span>
                  </button>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-center text-emerald-300/90">
                    100% BYOK · Zero Secrets · Verified Delivery
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div
              id="master-all-58-bundle"
              className="scroll-mt-32 rounded-3xl bg-gradient-to-r from-[#06121b] via-[#091522] to-[#081713] border-2 border-emerald-400/55 p-6 sm:p-8 shadow-[0_0_65px_rgba(16,185,129,0.16)] relative overflow-hidden"
            >
              <div className="pointer-events-none absolute -top-20 right-0 w-72 h-72 rounded-full bg-emerald-500/10 blur-[100px]" />
              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2.5 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[10px] font-black uppercase tracking-[0.2em]">
                      <Layers size={12} /> FULL BUNDLE • ALL 58 SANITIZED n8n ENGINES
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/15 text-slate-300 text-[10px] font-bold uppercase tracking-wider">
                      $4,990 Master JSON · $9,900 Full .ZIP Vault
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
                    All-58 Master AI Agents Vault Bundle
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Acquire the entire collection of all 58 sanitized BYOK n8n workflows, master JSON catalog, and turnkey archives in one acquisition — 100% source code ownership, zero hardcoded keys, and instant automated checkout unlock.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col items-stretch gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleMasterAll58JsonClick()}
                    className="px-6 py-4 bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-widest rounded-2xl shadow-[0_0_32px_rgba(16,185,129,0.45)] border border-emerald-200/80 transition transform hover:scale-[1.02] cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Download size={16} />
                    <span>⬇ DOWNLOAD ALL 58 AGENTS (.JSON)</span>
                  </button>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-center text-emerald-300/90">
                    Zero Secrets · Instant Verified Delivery
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* SEARCH BAR (+ LEGACY FILTER TABS ONLY ON /ai-agents; ZERO CROSS-GROUP TABS ON STANDALONE PAGES) */}
          <div className="rounded-2xl bg-[#070b15]/90 border border-white/10 p-4 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            {standaloneProduct ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3.5 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider bg-white/[0.06] border border-white/15 text-white flex items-center gap-2">
                  <span>{standaloneProduct.countUnitLabel}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-400 text-black">
                    {scopedProductAgents.length}
                  </span>
                </span>
                <span className="text-[11px] font-semibold text-slate-400">
                  100% Standalone Product Catalog · Free Setup Guides + Verified .ZIP Vault
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                {agentFilterTabs.map((tab) => {
                  const active = agentFilterGroup === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAgentFilterGroup(tab.id)}
                      className={`px-3.5 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition cursor-pointer flex items-center gap-2 border ${
                        active
                          ? 'bg-cyan-400 text-black border-cyan-200 shadow-[0_0_20px_rgba(34,211,238,0.4)]'
                          : 'bg-white/[0.04] text-slate-300 border-white/10 hover:border-cyan-400/50 hover:text-white'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                          active ? 'bg-black/20 text-black' : 'bg-white/10 text-cyan-300'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="relative w-full lg:w-80 shrink-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={agentSearchQuery}
                onChange={(e) => setAgentSearchQuery(e.target.value)}
                placeholder={
                  standaloneProduct
                    ? standaloneProduct.searchPlaceholder
                    : 'Search all 58 AI agents...'
                }
                aria-label={
                  standaloneProduct
                    ? standaloneProduct.searchPlaceholder
                    : 'Search all 58 AI agents'
                }
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-black/60 border border-white/15 focus:border-cyan-400 text-xs font-semibold text-white placeholder-slate-500 outline-none"
              />
              {agentSearchQuery && (
                <button
                  type="button"
                  onClick={() => setAgentSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 px-1">
            <span>
              Showing <strong className="text-white">{filtered58Agents.length}</strong> of{' '}
              <strong className="text-cyan-300">
                {standaloneProduct ? scopedProductAgents.length : all58Agents.length}
              </strong>{' '}
              {standaloneProduct
                ? standaloneProduct.countUnitLabel
                : 'Autonomous BYOK AI Agents'}
            </span>
            <span className="text-[11px] font-semibold text-slate-400">
              Every card includes a free <strong className="text-[#F3E5AB]">📄 SETUP GUIDE</strong> &amp; verified{' '}
              <strong className="text-amber-300">⬇ DOWNLOAD ZIP</strong> checkout gate
            </span>
          </div>

          {/* CLEAN 3-COLUMN CATALOG */}
          {filtered58Agents.length === 0 ? (
            <div className="rounded-3xl bg-[#060a14] border border-white/10 p-12 text-center space-y-3">
              <Bot className="w-10 h-10 text-cyan-400 mx-auto" />
              <h3 className="text-lg font-black uppercase text-white">No matching AI agents found</h3>
              <p className="text-xs text-slate-400">
                {standaloneProduct
                  ? `Try clearing your search term to view all ${scopedProductAgents.length} items.`
                  : 'Try clearing your search term or switching back to All Agents (58).'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setAgentFilterGroup('all');
                  setAgentSearchQuery('');
                }}
                className="px-5 py-2.5 rounded-xl bg-cyan-400 text-black font-black text-xs uppercase tracking-wider cursor-pointer"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 relative z-10">
              {filtered58Agents.map((agent) => {
                const themeClasses = getColorClasses(agent.colorTheme);
                const Icon = agent.icon;
                const hasLiveInteractiveDemo = Boolean(
                  agent.hasHermesHunterStudio ||
                    agent.hasAureliaPulseStudio ||
                    agent.hasLeadHunterStudio ||
                    agent.hasLiveStudio ||
                    agent.hasSeoStudio ||
                    agent.hasCampaignStudio ||
                    agent.hasAlertStudio ||
                    agent.hasBookingStudio ||
                    agent.hasB2BWebhookStudio ||
                    agent.id === 'hermes-02-autonomous-b2b-sdr-outreach' ||
                    agent.id === 'enterprise-hermes-04-multi-agent-outbound'
                );

                return (
                  <div key={agent.id} className="flex flex-col gap-3">
                    <div className={`bg-[#050914] border ${themeClasses.border} rounded-3xl p-6 flex flex-col justify-between ${themeClasses.shadow} h-full relative`}>
                      <div>
                        <div className="w-full flex items-center justify-between gap-2 mb-4">
                          <span className="text-[9.5px] font-black uppercase tracking-widest px-2.5 py-1 bg-white/5 text-cyan-300 border border-cyan-500/30 rounded-full">
                            #{String(agent.vaultIndex).padStart(2, '0')} · {agent.hermesCode || agent.vaultGroupLabel}
                          </span>
                          {hasLiveInteractiveDemo && (
                            <span className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 rounded-full">
                              ● Live Demo
                            </span>
                          )}
                        </div>

                        <div className="flex flex-col items-center text-center">
                          <div className={`w-14 h-14 rounded-2xl ${themeClasses.bg} border ${themeClasses.border} flex items-center justify-center ${themeClasses.text} mb-4`}>
                            <Icon size={28} />
                          </div>
                          <h3 className="text-white font-black text-base sm:text-lg uppercase leading-snug mb-1">
                            {agent.name}
                          </h3>
                          <p className={`${themeClasses.text} text-[11px] font-bold uppercase tracking-widest mb-3`}>
                            {agent.shortDesc}
                          </p>
                          <p className="text-slate-300 text-xs font-medium leading-relaxed line-clamp-3">
                            {agent.longDesc}
                          </p>
                        </div>
                      </div>

                      <div className="w-full mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-[11px]">
                        <span className="text-slate-400 font-bold uppercase tracking-wider">One-Time License</span>
                        <span className={`font-black text-base ${themeClasses.text}`}>{agent.whiteLabelPrice}</span>
                      </div>
                    </div>

                    <div className="mt-auto flex flex-col gap-2">
                      {(agent.hasHermesHunterStudio ||
                        agent.id === 'hermes-02-autonomous-b2b-sdr-outreach' ||
                        agent.id === 'enterprise-hermes-04-multi-agent-outbound') && (
                        <button
                          type="button"
                          onClick={() => setIsHermesHunterOpen(true)}
                          className="w-full text-center bg-gradient-to-r from-amber-400 via-yellow-300 to-cyan-400 hover:brightness-110 text-black text-xs font-black uppercase tracking-widest py-3 rounded-xl transition shadow-lg cursor-pointer"
                        >
                          ⚡ Launch Live Hermes Hunter
                        </button>
                      )}
                      {agent.hasAureliaPulseStudio && (
                        <button
                          type="button"
                          onClick={() => setIsAureliaStudioOpen(true)}
                          className="w-full text-center bg-gradient-to-r from-[#facc15] to-[#eab308] hover:from-amber-300 hover:to-amber-400 text-black text-xs font-black uppercase tracking-widest py-3 rounded-xl transition shadow-lg shadow-amber-500/20 cursor-pointer"
                        >
                          ✦ Launch Aurelia Pulse Bar
                        </button>
                      )}
                      {agent.hasLeadHunterStudio && (
                        <button
                          type="button"
                          onClick={() => setIsLeadHunterStudioOpen(true)}
                          className="w-full text-center bg-gradient-to-r from-cyan-400 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 text-black text-xs font-black uppercase tracking-widest py-3 rounded-xl transition shadow-lg shadow-cyan-500/20 cursor-pointer"
                        >
                          🎯 Launch Lead Hunter Studio
                        </button>
                      )}
                      {agent.hasB2BWebhookStudio && !agent.hasLiveStudio && (
                        <button
                          type="button"
                          onClick={() => setIsB2BWebhookStudioOpen(true)}
                          className="w-full text-center bg-gradient-to-r from-[#d4af37] to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black text-xs font-black uppercase tracking-widest py-3 rounded-xl transition shadow-lg shadow-amber-500/20 cursor-pointer"
                        >
                          🤖 Launch Live B2B Webhook Studio
                        </button>
                      )}
                      {agent.hasAlertStudio && (
                        <button
                          type="button"
                          onClick={() => setIsAlertStudioOpen(true)}
                          className="w-full text-center bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-black text-xs font-black uppercase tracking-widest py-3 rounded-xl transition shadow-lg shadow-amber-500/20 cursor-pointer"
                        >
                          🔔 Launch Sale Alert Studio
                        </button>
                      )}
                      {agent.hasBookingStudio && (
                        <button
                          type="button"
                          onClick={() => setIsBookingStudioOpen(true)}
                          className="w-full text-center bg-gradient-to-r from-cyan-400 to-teal-500 hover:from-cyan-300 hover:to-teal-400 text-black text-xs font-black uppercase tracking-widest py-3 rounded-xl transition shadow-lg shadow-cyan-500/20 cursor-pointer"
                        >
                          📅 Launch Booking Studio
                        </button>
                      )}
                      {agent.hasLiveStudio && (
                        <button
                          type="button"
                          onClick={() => setIsMockupStudioOpen(true)}
                          className="w-full text-center bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black text-xs font-black uppercase tracking-widest py-3 rounded-xl transition shadow-lg shadow-cyan-500/20 cursor-pointer"
                        >
                          ⚡ Launch Mockup Studio
                        </button>
                      )}
                      {agent.hasSeoStudio && (
                        <button
                          type="button"
                          onClick={() => setIsSeoStudioOpen(true)}
                          className="w-full text-center bg-gradient-to-r from-emerald-400 to-cyan-500 hover:from-emerald-300 hover:to-cyan-400 text-black text-xs font-black uppercase tracking-widest py-3 rounded-xl transition shadow-lg shadow-emerald-500/20 cursor-pointer"
                        >
                          🔍 Launch SEO &amp; CRO Auditor
                        </button>
                      )}
                      {agent.hasCampaignStudio && (
                        <button
                          type="button"
                          onClick={() => setIsCampaignStudioOpen(true)}
                          className="w-full text-center bg-gradient-to-r from-cyan-400 to-indigo-500 hover:from-cyan-300 hover:to-indigo-400 text-black text-xs font-black uppercase tracking-widest py-3 rounded-xl transition shadow-lg shadow-cyan-500/20 cursor-pointer"
                        >
                          📣 Launch Campaign Studio
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setActiveModalAgent(agent)}
                        className={`w-full text-center ${themeClasses.button} text-xs font-black uppercase tracking-widest py-3.5 rounded-xl transition shadow-lg cursor-pointer`}
                      >
                        Specs &amp; License ({agent.whiteLabelPrice})
                      </button>
                      {renderAgentDownloadActions(agent)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* DISCREET BOTTOM CTA TO /turnkey-kits */}
          <div className="pt-4">
            <div className="rounded-3xl bg-[#070B14] border border-amber-400/40 hover:border-amber-300/75 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 transition-all">
              <div className="space-y-1.5 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-amber-300">
                  <Crown size={13} /> Enterprise Turnkey Systems ($3.5K–$10K)
                </span>
                <h3 className="text-lg sm:text-xl font-black text-white">
                  Want a complete done-for-you White-Label SaaS or 150MP Rebranding System?
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Explore our Executive SaaS Launch Kit, Micro-SaaS in a Box, White-Glove VIP AI Concierge, and Enterprise 3-Agent Hermes Operating Systems.
                </p>
              </div>
              <Link
                to="/turnkey-kits"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="shrink-0 inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-widest shadow-lg transition"
              >
                <span>Explore Turnkey SaaS Kits →</span>
              </Link>
            </div>
          </div>
        </section>
          </>
        )}
      </div>
    </div>
  );
}
// === KRAJ FAJLA: src/aiagents/AIAgentsShowcase.jsx ===
