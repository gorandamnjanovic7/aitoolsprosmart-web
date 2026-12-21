// ============================================================================
// FILE: src/HomeAIAgentsSpotlight.jsx
// PURPOSE: Dedicated "V10 White-Label AI Agents & Hermes Multi-Agent Systems"
//          3-tier showcase directly on HomePage.jsx.
// ============================================================================
import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Bot,
  Calculator,
  Check,
  Cpu,
  Crosshair,
  FileText,
  Headphones,
  MessageSquare,
  Play,
  ShieldCheck,
  Sparkles,
  Zap
} from 'lucide-react';
import autoCatalogManifest from './data/v10AutoCatalogManifest.json';
import { trackQuickLaunchClick } from './utils/v10Analytics';
import { AURELIA_PULSE_KIT_ZIP_PATH } from './utils/v10DeliveryResolver';

const AI_AGENTS_HEADLINE = autoCatalogManifest?.collections?.aiAgents?.displayHeadlineCount || '29+';
const AI_HERMES_WL_COUNT = autoCatalogManifest?.collections?.aiAgents?.hermesWhiteLabelAgents || 15;
const AI_ENTERPRISE_MULTI_COUNT =
  autoCatalogManifest?.collections?.aiAgents?.enterpriseMultiAgentSystems || 5;

const FLAGSHIP_HERMES_HIGHLIGHTS = [
  {
    name: 'Hermes Autonomous B2B Client Hunter',
    tag: '86 NA + EU Hubs · Strict JSON Triage',
    price: '$2,900 / $5,900',
    icon: Crosshair
  },
  {
    name: '170-City Lead Hunter & 20:00h Closer',
    tag: '5-Engine Scraper · 55 Emails/Day + CRM',
    price: '$5,500 – $9,500',
    icon: Zap
  },
  {
    name: 'Project Scoper & Quote Calculator',
    tag: 'Live Groq AI · Closes $5k–$25k Deals',
    price: '$4,500 – $8,500',
    icon: Calculator
  },
  {
    name: 'VIP Charter & Real Estate Brokers',
    tag: 'Superyachts, Private Jets & Estates 24/7',
    price: '$2,200 – $2,900',
    icon: Sparkles
  }
];

const ENTERPRISE_OS_LIST = [
  { name: '01. Hermes Autonomous Deal Desk & Contract OS', price: '$5,900' },
  { name: '02. Hermes RAG Corporate Vault (1,000+ Pages)', price: '$6,900' },
  { name: '03. VIP Charter & Real Estate Quoting Engine', price: '$8,500' },
  { name: '04. Multi-Agent Outbound & n8n Closer', price: '$9,900' },
  { name: '05. Omnichannel Command Center + Telegram /handoff', price: '$12,900–$14,500' }
];

export default function HomeAIAgentsSpotlight({ openCheckout }) {
  const handleAureliaCheckout = () => {
    trackQuickLaunchClick({
      source: 'home_ai_agents_spotlight',
      label: 'Buy Aurelia Pulse Kit ($199)',
      destination: 'checkout:aurelia_199',
      category: 'ai_agents_checkout'
    });
    if (typeof openCheckout === 'function') {
      openCheckout({
        paketId: 'aurelia-pulse-booking-bar_kit_199',
        name: 'Aurelia Pulse 24/7 AI Concierge & WhatsApp Lead Bar Kit (100% Source Code)',
        price: '199.00',
        zipLink: AURELIA_PULSE_KIT_ZIP_PATH,
        licenseTier: 'standard',
        projectImage: '/videos/v10-ai-agents-poster.webp'
      });
    }
  };

  return (
    <section
      id="v10-ai-agents-spotlight"
      className="scroll-mt-24 w-full max-w-7xl 2xl:max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-4 relative z-20"
    >
      <div className="relative rounded-3xl sm:rounded-[2.5rem] bg-gradient-to-b from-[#0b1628] via-[#0c1322] to-[#080d17] border-2 border-cyan-400/45 shadow-[0_28px_90px_rgba(0,0,0,0.88)] p-4 sm:p-8 lg:p-10 overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-amber-300" />
        <div className="pointer-events-none absolute -top-24 -right-24 w-[460px] h-[460px] bg-cyan-500/12 rounded-full blur-[130px]" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-[420px] h-[420px] bg-amber-500/10 rounded-full blur-[130px]" />

        {/* Header with Visual Banner Card */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pb-8 border-b border-white/10 text-left">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/45 text-cyan-200 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.2em]">
              <Bot className="w-3.5 h-3.5 text-cyan-300" />
              <span>{AI_AGENTS_HEADLINE} TURNKEY AI SYSTEMS · 100% WHITE-LABEL SOURCE CODE · $0/MO SAAS</span>
            </div>

            <h2 className="max-[768px]:text-[clamp(1.6rem,5.8vw,2.4rem)] max-[768px]:leading-[1.15] sm:text-4xl lg:text-[44px] font-black uppercase tracking-tight text-white sm:leading-[1.06]">
              V10 White-Label{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-amber-300 to-emerald-300">
                AI Agents &amp; Hermes OS
              </span>
            </h2>

            <p className="text-[14px] sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
              Own and resell production React + n8n + Nous Hermes multi-agent systems under your agency brand — from a <strong className="text-emerald-300">$199 24/7 WhatsApp Lead Bar</strong> to <strong className="text-amber-300">{AI_HERMES_WL_COUNT} White-Label Hermes Pro Agents</strong> and <strong className="text-cyan-300">{AI_ENTERPRISE_MULTI_COUNT} Enterprise 3-Agent Operating Systems</strong>.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="relative rounded-2xl overflow-hidden border border-cyan-400/40 bg-[#050912] aspect-video shadow-2xl group">
              <img
                src="/videos/v10-ai-agents-poster.webp"
                alt="V10 White-Label AI Agents & Hermes Multi-Agent Console"
                loading="lazy"
                onError={(e) => {
                  if (e.currentTarget.getAttribute('data-fb') !== '1') {
                    e.currentTarget.setAttribute('data-fb', '1');
                    e.currentTarget.src = '/og/og-ad-preflight-lab.webp';
                  }
                }}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060a14] via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-black/80 border border-cyan-400/40 text-[9.5px] font-black uppercase tracking-wider text-cyan-200">
                  React + Railway n8n + WhatsApp / Telegram
                </span>
                <Link
                  to="/ai-agents"
                  className="px-3 py-1.5 rounded-lg bg-cyan-400 hover:bg-amber-300 text-slate-950 font-black text-[10px] uppercase tracking-wider inline-flex items-center gap-1 transition-colors"
                >
                  <Play className="w-3 h-3 fill-current" /> Live Hub
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Clear B2B Pricing & Architecture Levels */}
        <div className="relative z-10 mt-7 grid grid-cols-1 lg:grid-cols-3 gap-5 text-left">
          {/* LEVEL 1: ENTRY & MID-TICKET */}
          <div className="rounded-3xl bg-[#090f1d]/95 border border-emerald-400/45 p-6 flex flex-col justify-between gap-5 shadow-xl">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-emerald-300 text-[9.5px] font-black uppercase tracking-wider">
                  TIER 1 · ENTRY &amp; MID-TICKET
                </span>
                <span className="text-xs font-black text-amber-300">$199 – $1,990</span>
              </div>

              <h3 className="text-xl font-black uppercase text-white leading-tight">
                White-Label VIP AI Sales Concierge &amp; 24/7 WhatsApp Lead Engine
              </h3>

              <p className="text-xs text-slate-300 leading-relaxed">
                100% Source Code ownership with $0/mo SaaS lock-in. Deploy our live AI Concierge, personalized <code className="text-amber-300">?vip=</code> bar, and real-time WhatsApp lead routing on your domain or resell to unlimited clients.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-2 pt-1">
                {[
                  { label: 'Aurelia Kit', price: '$199', note: 'Drop-In Bar + n8n' },
                  { label: 'Single Brand', price: '$490', note: '1 Domain · 0 Marks' },
                  { label: 'Turnkey Pro', price: '$990', note: 'Done-For-You Launch' },
                  { label: 'Agency Reseller', price: '$1,990', note: 'Unlimited Clients' }
                ].map((tier) => (
                  <div key={tier.label} className="rounded-xl bg-black/45 border border-white/10 p-3 sm:p-2.5 flex sm:block items-center justify-between gap-2">
                    <div>
                      <div className="text-[12.5px] sm:text-[9.5px] font-black uppercase text-slate-300 sm:text-slate-400">{tier.label}</div>
                      <div className="text-[12.5px] sm:text-[9.5px] text-slate-400">{tier.note}</div>
                    </div>
                    <div className="text-lg sm:text-base font-black text-emerald-300 shrink-0">{tier.price}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 sm:space-y-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={handleAureliaCheckout}
                className="w-full min-h-[48px] sm:min-h-0 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 hover:brightness-110 text-slate-950 font-black text-[14px] sm:text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
              >
                <Zap className="w-4 h-4 shrink-0" />
                <span>Start With Aurelia Kit ($199)</span>
              </button>
              <Link
                to="/ai-agents#white-label-concierge"
                className="w-full min-h-[48px] sm:min-h-0 py-2.5 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] border border-white/15 text-slate-200 hover:text-white font-black text-[13.5px] sm:text-[10.5px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
              >
                <MessageSquare className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-emerald-300 shrink-0" />
                <span>Compare $490 / $990 / $1,990 Tiers →</span>
              </Link>
            </div>
          </div>

          {/* LEVEL 2: 15 WHITE-LABEL HERMES PRO AGENTS & FLAGSHIP HUNTERS */}
          <div className="rounded-3xl bg-[#090f1d]/95 border border-amber-400/50 p-6 flex flex-col justify-between gap-5 shadow-xl">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/45 text-amber-300 text-[9.5px] font-black uppercase tracking-wider">
                  TIER 2 · {AI_HERMES_WL_COUNT} HERMES PRO AGENTS
                </span>
                <span className="text-xs font-black text-amber-300">$1,650 – $5,900</span>
              </div>

              <h3 className="text-xl font-black uppercase text-white leading-tight">
                {AI_HERMES_WL_COUNT} White-Label Hermes Pro Agents &amp; Flagship Hunters
              </h3>

              <p className="text-xs text-slate-300 leading-relaxed">
                Autonomous Nous Hermes 3 function-calling agents built for real revenue generation, CRM triage, instant pro-forma quoting, and outbound B2B client acquisition.
              </p>

              <div className="space-y-2 pt-1">
                {FLAGSHIP_HERMES_HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.name}
                      className="rounded-xl bg-black/45 border border-white/10 p-2.5 flex items-center justify-between gap-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="p-1.5 rounded-lg bg-amber-500/15 border border-amber-400/35 text-amber-300 shrink-0">
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[11px] font-black text-white leading-tight">{item.name}</div>
                          <div className="text-[9.5px] text-slate-400 leading-tight mt-0.5">{item.tag}</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-black text-amber-300 shrink-0">{item.price}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-white/10">
              <Link
                to="/ai-agents"
                onClick={() =>
                  trackQuickLaunchClick({
                    source: 'home_ai_agents_spotlight',
                    label: 'Launch Live Demo - 15 Hermes Agents',
                    destination: '/ai-agents',
                    category: 'ai_agents_demo'
                  })
                }
                className="w-full min-h-[48px] sm:min-h-0 py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-300 via-orange-400 to-amber-500 hover:brightness-110 text-slate-950 font-black text-[14px] sm:text-[11px] uppercase tracking-wider sm:tracking-widest flex items-center justify-center gap-2 shadow-lg"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Launch Live Demo ({AI_HERMES_WL_COUNT} Agents)</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" />
              </Link>
            </div>
          </div>

          {/* LEVEL 3: 5 ENTERPRISE 3-AGENT HERMES OPERATING SYSTEMS */}
          <div className="rounded-3xl bg-gradient-to-b from-[#111930] to-[#090e1b] border-2 border-cyan-400/60 p-6 flex flex-col justify-between gap-5 shadow-[0_18px_50px_rgba(34,211,238,0.16)]">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 text-[9.5px] font-black uppercase tracking-wider inline-flex items-center gap-1">
                  <Cpu className="w-3 h-3" /> TIER 3 · {AI_ENTERPRISE_MULTI_COUNT} ENTERPRISE OS
                </span>
                <span className="text-xs font-black text-cyan-300">$5,900 – $14,500</span>
              </div>

              <h3 className="text-xl font-black uppercase text-white leading-tight">
                {AI_ENTERPRISE_MULTI_COUNT} Enterprise 3-Agent Hermes Operating Systems
              </h3>

              <p className="text-xs text-slate-300 leading-relaxed">
                Dedicated 3-agent orchestration chains with <strong className="text-white">5–10 Business Days SLA</strong> and <strong className="text-emerald-300">50/50 Milestone Settlement</strong> — including Deal Desk, Private RAG Vault, and Bidirectional Telegram <code className="text-cyan-300">/handoff</code>.
              </p>

              <ul className="space-y-1.5 pt-1">
                {ENTERPRISE_OS_LIST.map((os) => (
                  <li
                    key={os.name}
                    className="rounded-xl bg-black/45 border border-white/10 px-3 py-2 flex items-center justify-between gap-2 text-[10.5px]"
                  >
                    <span className="text-slate-100 font-bold flex items-center gap-1.5 min-w-0">
                      <Check className="w-3 h-3 text-cyan-400 shrink-0" strokeWidth={3} />
                      <span className="leading-snug">{os.name}</span>
                    </span>
                    <span className="text-cyan-300 font-black shrink-0">{os.price}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <Link
                to="/ai-agents#v10-enterprise-multi-agent-tier"
                onClick={() =>
                  trackQuickLaunchClick({
                    source: 'home_ai_agents_spotlight',
                    label: 'Test Live 3-Agent Chain Simulator',
                    destination: '/ai-agents#v10-enterprise-multi-agent-tier',
                    category: 'ai_agents_enterprise_sim'
                  })
                }
                className="w-full min-h-[48px] sm:min-h-0 py-3.5 px-4 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-300 to-amber-300 hover:brightness-110 text-slate-950 font-black text-[14px] sm:text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg"
              >
                <Headphones className="w-4 h-4 shrink-0" />
                <span>Test Live 3-Agent Chain Simulator →</span>
              </Link>
              <Link
                to="/ai-agents#v10-enterprise-multi-agent-tier"
                className="w-full min-h-[48px] sm:min-h-0 py-2.5 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] border border-cyan-400/40 text-cyan-200 hover:text-white font-black text-[13.5px] sm:text-[10.5px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>50/50 Milestone Quote PDF</span>
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
