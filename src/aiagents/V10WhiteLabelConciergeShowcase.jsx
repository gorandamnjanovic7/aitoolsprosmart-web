import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  ArrowRight, BellRing, Check, CheckCircle2, Crown, Download, FileText,
  Globe, Layers, Mail, MessageSquare, Palette, Play, ShieldCheck,
  Sparkles, X, Zap
} from 'lucide-react';
import { VectorPdfBuilder, triggerDownload } from '../apps/shared/vectorPdf';
import { readVipSession, saveVipSession } from '../apps/shared/V10VipPitchBar';
import { sendV10WhatsappAlert } from '../apps/shared/v10WhatsappAlert';

const OFFICIAL_WHATSAPP_BASE = 'https://wa.me/381648201496';
const OFFICIAL_EMAIL = 'info@aitoolsprosmart.com';
const OFFICIAL_SITE = 'https://aitoolsprosmart.com';

export const WHITE_LABEL_CORE_DELIVERABLES = [
  {
    id: 'brand-identity',
    icon: Palette,
    title: '100% Custom Brand Identity',
    detail:
      'Your own logo, color palette, typography, and executive tone of voice — zero third-party watermarks or external branding.',
    accent: 'text-[#F3E5AB] border-[#D4AF37]/40 bg-[#D4AF37]/10',
  },
  {
    id: 'vip-recognition',
    icon: Crown,
    title: 'Personalized ?vip= Prospect Bar & Concierge',
    detail:
      'Instant ?vip=ClientName&industry=... recognition banner paired with a tailored AI sales concierge greeting every VIP by company name.',
    accent: 'text-amber-300 border-amber-400/40 bg-amber-500/10',
  },
  {
    id: 'whatsapp-alerts',
    icon: BellRing,
    title: 'Instant 24/7 WhatsApp Lead Alerts',
    detail:
      'Every VIP link open, live concierge conversation, and PDF quote download fires in real time straight to your WhatsApp via n8n.',
    accent: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/10',
  },
  {
    id: 'vector-pdf',
    icon: FileText,
    title: 'Client-Branded Vector PDF Proforma Quotes',
    detail:
      'Zero-server client-side Vector PDF quote generator branded exclusively with your company name, pricing, and settlement terms.',
    accent: 'text-cyan-300 border-cyan-400/40 bg-cyan-500/10',
  },
];

export const WHITE_LABEL_CONCIERGE_TIERS = [
  {
    id: 'single',
    code: 'WL-SINGLE-490',
    badge: '1 COMPANY DOMAIN • ZERO WATERMARKS',
    name: 'White-Label Single Brand',
    price: 490,
    priceLabel: '$490',
    cadence: 'One-Time Commercial License',
    highlight: false,
    accentGradient: 'from-cyan-400 to-sky-400',
    borderClass: 'border-cyan-400/40 hover:border-cyan-300/80',
    summary:
      '100% white-labeled AI Concierge + VIP URL recognition + 24/7 WhatsApp alert workflow for 1 company domain, zero watermarks.',
    deliverables: [
      '100% White-Label AI Sales Concierge widget (your logo, colors, avatar & tone)',
      'Personalized ?vip=ClientName&industry=... recognition bar & session engine',
      'Live Railway / self-hosted n8n 24/7 WhatsApp Lead Alert workflow (.JSON)',
      'Licensed for 1 company domain — zero third-party badges, zero monthly SaaS fees',
      'Clean React/Vite source bundle + deployment walkthrough documentation',
    ],
    pdfScope:
      '100% White-Label VIP AI Sales Concierge, ?vip= Prospect Recognition Bar, and 24/7 n8n WhatsApp Lead Alert workflow licensed for 1 company domain with zero third-party watermarks and zero recurring fees.',
  },
  {
    id: 'turnkey',
    code: 'WL-TURNKEY-990',
    badge: 'MOST POPULAR • DONE-FOR-YOU LAUNCH',
    name: 'White-Label Turnkey Pro',
    price: 990,
    priceLabel: '$990',
    cadence: 'One-Time Turnkey Deployment',
    highlight: true,
    accentGradient: 'from-[#D4AF37] via-[#F3E5AB] to-amber-400',
    borderClass: 'border-[#D4AF37]/75 hover:border-[#F3E5AB]',
    summary:
      'Done-for-you custom brand styling, catalog/service knowledge base training, live domain installation, 24/7 WhatsApp lead routing + branded PDF Proforma Quote module.',
    deliverables: [
      'Everything in Single Brand + full done-for-you custom visual brand styling',
      'Custom AI knowledge base training on your services, pricing & catalog URLs',
      'Live installation on your custom domain + CSP / webhook configuration',
      '24/7 WhatsApp lead routing (VIP opens, live chats, quote downloads & orders)',
      'Client-Branded Vector PDF Proforma Quote Generator module installed live',
    ],
    pdfScope:
      'Complete done-for-you White-Label Turnkey Pro deployment: custom brand styling, service/catalog knowledge base training, live domain installation, 24/7 n8n WhatsApp lead routing, and Client-Branded Vector PDF Proforma Quote module.',
  },
  {
    id: 'agency',
    code: 'WL-AGENCY-1990',
    badge: 'UNLIMITED CLIENTS • FULL RESALE RIGHTS',
    name: 'White-Label Agency Reseller',
    price: 1990,
    priceLabel: '$1,990',
    cadence: 'One-Time Unlimited Commercial Rights',
    highlight: false,
    accentGradient: 'from-emerald-400 via-teal-300 to-cyan-400',
    borderClass: 'border-emerald-400/50 hover:border-emerald-300/85',
    summary:
      'Unlimited multi-client white-label deployments & commercial resale rights for agencies — full VIP Pitch Link system, branded Vector PDF Quote engine, and CRM/Sheets + WhatsApp automation suite.',
    deliverables: [
      'Unlimited multi-client white-label deployments & 100% commercial resale rights',
      'Complete Admin VIP Pitch Link & LinkedIn Outreach DM Builder console',
      'Rebrandable Vector PDF Proforma Quote engine for every agency client',
      'Full CRM / Google Sheets + 24/7 WhatsApp multi-client n8n automation suite',
      'Full source code ownership — resell at $1,500–$5,000+ per client with $0 royalties',
    ],
    pdfScope:
      'Unlimited multi-client White-Label Agency Reseller license with full commercial resale rights: complete VIP Pitch Link & LinkedIn DM engine, branded Vector PDF Proforma Quote module, and CRM/Sheets + 24/7 WhatsApp automation suite.',
  },
];

function generateWlQuoteRef(tierId = 'turnkey') {
  const tag = tierId === 'agency' ? 'AGY' : tierId === 'single' ? 'SGL' : 'PRO';
  const num = String(Math.floor(1000 + Math.random() * 9000));
  return `V10-WL-${tag}-2026-${num}`;
}

export function buildWhiteLabelConciergeQuotePdf({
  tier,
  companyName = '',
  targetDomain = '',
  workEmail = '',
  quoteRef = '',
}) {
  const selected = tier || WHITE_LABEL_CONCIERGE_TIERS[1];
  const ref = quoteRef || generateWlQuoteRef(selected.id);
  const issueDate = new Date();
  const validUntil = new Date(issueDate.getTime() + 30 * 24 * 60 * 60 * 1000);
  const issueStr = issueDate.toISOString().slice(0, 10);
  const validStr = validUntil.toISOString().slice(0, 10);
  const cleanCompany = String(companyName || '').trim() || 'White-Label Commercial Partner';
  const cleanDomain = String(targetDomain || '').trim() || 'Client Custom Domain (100% White-Label)';
  const cleanEmail = String(workEmail || '').trim();

  const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#ffffff' });
  const W = pdf.width;
  const M = 40;

  // Header Banner
  pdf.rect(0, 0, W, 108, { fill: '#090B10' });
  pdf.rect(0, 105.5, W, 2.5, { fill: '#D4AF37' });
  pdf.text('AI TOOLS PRO SMART  |  VISIONARY FACTORY V10', M, 28, {
    size: 10,
    font: 'F2',
    color: '#D4AF37',
  });
  pdf.text('100% WHITE-LABEL COMMERCIAL PROFORMA QUOTE', M, 51, {
    size: 14.5,
    font: 'F2',
    color: '#FFFFFF',
  });
  pdf.text('White-Label VIP AI Sales Concierge & 24/7 WhatsApp Lead Engine', M, 70, {
    size: 9.5,
    font: 'F2',
    color: '#F3E5AB',
  });
  pdf.text(`${OFFICIAL_SITE}/ai-agents#white-label-concierge   |   ${OFFICIAL_EMAIL}`, M, 88, {
    size: 8,
    font: 'F1',
    color: '#CBD5E1',
  });

  // Right Quote Badge
  pdf.rect(W - 196, 18, 156, 70, { fill: '#121622', stroke: '#D4AF37', lineWidth: 0.9 });
  pdf.text('PROFORMA REFERENCE', W - 186, 33, { size: 7.2, font: 'F2', color: '#D4AF37' });
  pdf.text(ref, W - 186, 48, { size: 9.5, font: 'F2', color: '#FFFFFF' });
  pdf.text(`Issued: ${issueStr}`, W - 186, 63, { size: 7.8, font: 'F1', color: '#CBD5E1' });
  pdf.text(`Valid Until: ${validStr}`, W - 186, 77, { size: 7.8, font: 'F2', color: '#F3E5AB' });

  // Issuer / Prepared For Boxes
  let y = 124;
  const colW = (W - M * 2 - 14) / 2;

  pdf.rect(M, y, colW, 92, { fill: '#F8FAFC', stroke: '#CBD5E1', lineWidth: 0.75 });
  pdf.text('ISSUED BY (LICENSOR)', M + 12, y + 17, { size: 7.8, font: 'F2', color: '#9A7611' });
  pdf.text('AI Tools Pro Smart · Visionary Factory V10', M + 12, y + 33, { size: 9.6, font: 'F2', color: '#0F172A' });
  pdf.text('White-Label AI Systems & Commercial Licensing Desk', M + 12, y + 47, { size: 8, font: 'F1', color: '#334155' });
  pdf.text(`Email: ${OFFICIAL_EMAIL}`, M + 12, y + 62, { size: 8.2, font: 'F2', color: '#0F172A' });
  pdf.text('WhatsApp VIP Desk: +381 64 820 1496', M + 12, y + 76, { size: 8, font: 'F1', color: '#059669' });

  const rightX = M + colW + 14;
  pdf.rect(rightX, y, colW, 92, { fill: '#F8FAFC', stroke: '#CBD5E1', lineWidth: 0.75 });
  pdf.text('PREPARED FOR (WHITE-LABEL LICENSEE)', rightX + 12, y + 17, { size: 7.8, font: 'F2', color: '#9A7611' });
  pdf.text(cleanCompany.slice(0, 36), rightX + 12, y + 33, { size: 9.8, font: 'F2', color: '#0F172A' });
  pdf.text(`Target Domain: ${cleanDomain.slice(0, 34)}`, rightX + 12, y + 48, { size: 8, font: 'F1', color: '#334155' });
  pdf.text(`Contact Email: ${cleanEmail || 'Provided on order confirmation'}`, rightX + 12, y + 63, { size: 8, font: 'F1', color: '#334155' });
  pdf.text(`Selected Tier Code: ${selected.code}`, rightX + 12, y + 78, { size: 8, font: 'F2', color: '#0F172A' });

  // Itemized Table
  y = 234;
  pdf.text('1. WHITE-LABEL COMMERCIAL LICENSE & ONE-TIME INVESTMENT', M, y, {
    size: 10,
    font: 'F2',
    color: '#0F172A',
  });
  y += 10;

  pdf.rect(M, y, W - M * 2, 24, { fill: '#0F172A' });
  pdf.text('WHITE-LABEL SYSTEM & LICENSE TIER', M + 10, y + 15.5, { size: 7.8, font: 'F2', color: '#F3E5AB' });
  pdf.text('LICENSE MODEL', M + 310, y + 15.5, { size: 7.8, font: 'F2', color: '#F3E5AB' });
  pdf.text('AMOUNT (USD)', W - M - 10, y + 15.5, { size: 7.8, font: 'F2', color: '#F3E5AB', align: 'right' });
  y += 24;

  pdf.rect(M, y, W - M * 2, 62, { fill: '#FFFFFF', stroke: '#CBD5E1', lineWidth: 0.75 });
  pdf.text(`${selected.name} — VIP AI Sales Concierge & WhatsApp Lead Engine`, M + 10, y + 17, {
    size: 9.2,
    font: 'F2',
    color: '#0F172A',
  });
  pdf.paragraph(selected.pdfScope, M + 10, y + 30, {
    size: 7.8,
    leading: 10.5,
    maxChars: 64,
    font: 'F1',
    color: '#475569',
  });
  pdf.text('One-Time Buyout', M + 310, y + 26, { size: 8.3, font: 'F2', color: '#0F172A' });
  pdf.text('Zero Monthly Fees', M + 310, y + 39, { size: 7.5, font: 'F1', color: '#059669' });
  pdf.text(`$${selected.price.toLocaleString('en-US')}.00`, W - M - 10, y + 30, {
    size: 11,
    font: 'F2',
    color: '#0F172A',
    align: 'right',
  });
  y += 62;

  pdf.rect(M, y, W - M * 2, 26, { fill: '#ECFDF5', stroke: '#10B981', lineWidth: 0.75 });
  pdf.text('100% White-Label Ownership (Zero Watermarks, Zero Third-Party Branding, Zero SaaS Lock-In)', M + 10, y + 16, {
    size: 8,
    font: 'F2',
    color: '#065F46',
  });
  pdf.text('INCLUDED', W - M - 10, y + 16, { size: 8.5, font: 'F2', color: '#059669', align: 'right' });
  y += 26;

  pdf.rect(M, y, W - M * 2, 34, { fill: '#090B10' });
  pdf.text(`TOTAL ONE-TIME WHITE-LABEL FEE (${selected.name.toUpperCase()})`, M + 12, y + 21, {
    size: 9.2,
    font: 'F2',
    color: '#F3E5AB',
  });
  pdf.text(`$${selected.price.toLocaleString('en-US')}.00 USD`, W - M - 12, y + 22, {
    size: 13.5,
    font: 'F2',
    color: '#FFFFFF',
    align: 'right',
  });
  y += 50;

  // Deliverables
  pdf.text('2. INCLUDED 100% WHITE-LABEL DELIVERABLES', M, y, { size: 10, font: 'F2', color: '#0F172A' });
  y += 12;
  pdf.rect(M, y, W - M * 2, 138, { fill: '#F8FAFC', stroke: '#CBD5E1', lineWidth: 0.75 });
  let dy = y + 18;
  selected.deliverables.forEach((item, idx) => {
    dy =
      pdf.paragraph(`${idx + 1}. ${item}`, M + 12, dy, {
        size: 8.3,
        leading: 11.5,
        maxChars: 92,
        font: 'F1',
        color: '#1E293B',
      }) + 4;
  });
  y += 154;

  // Commercial Rights & Settlement Terms
  pdf.text('3. COMMERCIAL OWNERSHIP & FAST DEPLOYMENT TERMS', M, y, {
    size: 10,
    font: 'F2',
    color: '#0F172A',
  });
  y += 14;
  const terms = [
    `1. 100% White-Label Guarantee: Delivered strictly under ${cleanCompany}'s logo, color palette, custom domain, and private WhatsApp number with zero external attribution or watermarks.`,
    '2. Zero Recurring Lock-In: One-time commercial buyout. No per-seat subscriptions, no mandatory monthly SaaS rent, and full ownership of your deployed React/Vite UI & n8n workflow JSON.',
    selected.id === 'agency'
      ? '3. Unlimited Agency Resale Rights: Licensee may deploy, customize, and commercially resell this White-Label VIP AI Concierge & WhatsApp Lead Engine across unlimited client domains with $0 royalties.'
      : '3. Commercial Domain Rights: Grants perpetual commercial operation on your designated company domain with priority setup assistance from our engineering desk.',
    `4. Fast Settlement & Onboarding: Confirm this quote (${ref}) via WhatsApp (+381 64 820 1496) or email ${OFFICIAL_EMAIL} for Card, PayPal, Payoneer, or Bank Wire settlement.`,
  ];
  terms.forEach((t) => {
    y =
      pdf.paragraph(t, M, y, {
        size: 8.1,
        leading: 11.5,
        maxChars: 96,
        font: 'F1',
        color: '#334155',
      }) + 3;
  });

  // Footer
  pdf.line(M, 804, W - M, 804, { stroke: '#CBD5E1', lineWidth: 0.75 });
  pdf.text(`${ref}  |  AI Tools Pro Smart · Visionary Factory V10  |  ${OFFICIAL_EMAIL}`, M, 818, {
    size: 7.5,
    font: 'F1',
    color: '#64748B',
  });
  pdf.text('Page 1 of 1', W - M, 818, { size: 7.5, font: 'F2', color: '#0F172A', align: 'right' });

  const blob = pdf.buildBlob();
  const safeCompany = cleanCompany
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 28) || 'White-Label';
  const filename = `${ref}-${safeCompany}-Quote.pdf`;

  return { blob, filename, quoteRef: ref, sizeBytes: blob.size };
}

export function launchSimulatedVipConciergeDemo(tierName = '') {
  const existing = readVipSession();
  const activeSession =
    existing || saveVipSession('Studio Milano', 'culinary') || { clientName: 'Studio Milano', industry: 'culinary' };

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('v10-open-hermes-demo', {
        detail: {
          vipCompany: activeSession.clientName,
          industry: activeSession.industry,
          sourceTier: tierName,
        },
      })
    );
  }
}

export function V10WhiteLabelOrderModal({ isOpen, onClose, initialTierId = 'turnkey' }) {
  const [selectedTierId, setSelectedTierId] = useState(initialTierId);
  const [companyName, setCompanyName] = useState(() => readVipSession()?.clientName || '');
  const [targetDomain, setTargetDomain] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedMeta, setSubmittedMeta] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedTierId(initialTierId || 'turnkey');
      setSubmittedMeta(null);
      const vip = readVipSession();
      if (vip?.clientName && !companyName) {
        setCompanyName(vip.clientName);
      }
    }
  }, [isOpen, initialTierId]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const selectedTier = useMemo(
    () => WHITE_LABEL_CONCIERGE_TIERS.find((t) => t.id === selectedTierId) || WHITE_LABEL_CONCIERGE_TIERS[1],
    [selectedTierId]
  );

  if (!isOpen) return null;

  const whatsappDirectUrl = `${OFFICIAL_WHATSAPP_BASE}?text=${encodeURIComponent(
    `Hi Goran, I just submitted a 100% White-Label Order for "${selectedTier.name} (${selectedTier.priceLabel})".\nCompany/Agency: ${companyName.trim() || 'N/A'}\nTarget Domain: ${targetDomain.trim() || 'N/A'}\nWork Email: ${workEmail.trim() || 'N/A'}${whatsappNumber.trim() ? `\nWhatsApp: ${whatsappNumber.trim()}` : ''}`
  )}`;

  const mailtoDirectUrl = `mailto:${OFFICIAL_EMAIL}?subject=${encodeURIComponent(
    `100% White-Label Order — ${selectedTier.name} (${selectedTier.priceLabel}) — ${companyName.trim() || 'B2B Partner'}`
  )}&body=${encodeURIComponent(
    `Hi Goran,\n\nWe would like to initiate our 100% White-Label VIP AI Sales Concierge & 24/7 WhatsApp Lead Engine deployment:\n\n- Selected Tier: ${selectedTier.name} (${selectedTier.priceLabel} one-time)\n- Company / Agency: ${companyName.trim() || 'TBD'}\n- Target Domain: ${targetDomain.trim() || 'TBD'}\n- Work Email: ${workEmail.trim() || 'TBD'}\n- Notes: ${notes.trim() || 'None'}\n`
  )}`;

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    const vip = readVipSession();
    const cleanCompany = companyName.trim() || vip?.clientName || 'White-Label Buyer';
    const cleanDomain = targetDomain.trim() || 'TBD';
    const cleanEmail = workEmail.trim();
    const packedMessage = [
      `[WHITE-LABEL ORDER] ${selectedTier.name} (${selectedTier.priceLabel})`,
      `Company/Agency: ${cleanCompany}`,
      `Target Domain: ${cleanDomain}`,
      `Work Email: ${cleanEmail}`,
      whatsappNumber.trim() ? `Client WhatsApp: ${whatsappNumber.trim()}` : null,
      notes.trim() ? `Notes: ${notes.trim()}` : null,
    ]
      .filter(Boolean)
      .join(' | ');

    const res = await sendV10WhatsappAlert({
      event: 'hermes_chat',
      vipCompany: cleanCompany,
      industry: vip?.industry || 'agency',
      page: typeof window !== 'undefined' ? `${window.location.pathname}${window.location.search || ''}` : '/ai-agents',
      userMessage: packedMessage,
      hermesReply: `White-Label Order captured for ${selectedTier.name} (${selectedTier.priceLabel}). Ready for direct WhatsApp / Email onboarding.`,
      tier: `${selectedTier.name} (${selectedTier.priceLabel})`,
      email: cleanEmail,
    });

    setSubmittedMeta({
      company: cleanCompany,
      domain: cleanDomain,
      email: cleanEmail,
      tierLabel: `${selectedTier.name} (${selectedTier.priceLabel})`,
      webhookOk: res.ok,
      timestamp: res.timestamp,
    });
    setIsSubmitting(false);
  };

  const modalNode = (
    <div
      className="fixed inset-0 z-[100050] flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Order 100% White-Label Deployment"
        data-testid="wl-order-modal"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl border border-[#D4AF37]/55 bg-[#090d16] text-white shadow-[0_32px_110px_rgba(0,0,0,0.95)] overflow-hidden flex flex-col max-h-[92vh]"
      >
        <div className="h-1 w-full bg-gradient-to-r from-[#8C6A1F] via-[#F3E5AB] to-[#D4AF37]" />

        <div className="px-6 py-4 border-b border-white/10 flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/45 text-[#F3E5AB] text-[10px] font-black uppercase tracking-[0.18em]">
              <Crown className="w-3 h-3 text-[#D4AF37]" />
              <span>100% White-Label B2B Deployment Order</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-white mt-2">
              Order White-Label VIP AI Concierge &amp; 24/7 WhatsApp Engine
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Zero watermarks, zero third-party branding, zero monthly SaaS fees. Instant dispatch straight to Goran&rsquo;s executive WhatsApp desk.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close White-Label order modal"
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmitOrder} className="p-6 space-y-4 overflow-y-auto">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#F3E5AB] mb-1.5">
              Selected White-Label Licensing Tier
            </label>
            <select
              value={selectedTierId}
              data-testid="wl-order-tier-select"
              onChange={(e) => setSelectedTierId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-[#D4AF37]/45 focus:border-[#F3E5AB] text-xs font-bold text-white outline-none"
            >
              {WHITE_LABEL_CONCIERGE_TIERS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} — {t.priceLabel} ({t.cadence})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">
                Company / Agency Name *
              </span>
              <input
                type="text"
                required
                value={companyName}
                data-testid="wl-order-company-input"
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Atelier Geneva Digital"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 focus:border-[#D4AF37] text-xs font-semibold text-white outline-none"
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">
                Target Custom Domain *
              </span>
              <input
                type="text"
                required
                value={targetDomain}
                data-testid="wl-order-domain-input"
                onChange={(e) => setTargetDomain(e.target.value)}
                placeholder="e.g. https://youragency.com"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 focus:border-[#D4AF37] text-xs font-semibold text-white outline-none"
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">
                Work Email *
              </span>
              <input
                type="email"
                required
                value={workEmail}
                data-testid="wl-order-email-input"
                onChange={(e) => setWorkEmail(e.target.value)}
                placeholder="e.g. founder@youragency.com"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 focus:border-[#D4AF37] text-xs font-semibold text-white outline-none"
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">
                Your WhatsApp Number (Optional)
              </span>
              <input
                type="text"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="e.g. +41 79 123 4567"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 focus:border-[#D4AF37] text-xs text-white outline-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">
              Brand Colors / Industry / Integration Notes (Optional)
            </span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Share target brand palette, catalog URL, or multi-client agency needs..."
              className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 focus:border-[#D4AF37] text-xs text-white outline-none resize-none"
            />
          </label>

          {/* Selected Tier Summary */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-emerald-300 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>100% White-Label Ownership · Zero Third-Party Watermarks</span>
              </div>
              <div className="text-xs text-slate-300 mt-1">
                {selectedTier.name} · <strong className="text-white">{selectedTier.cadence}</strong>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[9.5px] font-bold uppercase tracking-widest text-slate-400">One-Time Fee</div>
              <div className="text-2xl font-black text-[#F3E5AB]">{selectedTier.priceLabel}</div>
            </div>
          </div>

          {submittedMeta && (
            <div
              data-testid="wl-order-success"
              className="rounded-2xl border border-emerald-400/55 bg-emerald-500/15 p-4 space-y-2.5"
            >
              <div className="flex items-start gap-2.5 text-xs text-emerald-100">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white">
                    White-Label Order Dispatched to Executive WhatsApp Desk!
                  </strong>
                  <p className="text-emerald-200/90 mt-0.5">
                    Logged for <strong>{submittedMeta.company}</strong> ({submittedMeta.domain}) —{' '}
                    <strong>{submittedMeta.tierLabel}</strong>. Continue directly below for instant onboarding:
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="wl-order-whatsapp-continue"
                  className="flex-1 min-w-[200px] py-2.5 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 transition"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Continue on WhatsApp (+381 64 820 1496)</span>
                </a>
                <a
                  href={mailtoDirectUrl}
                  data-testid="wl-order-email-continue"
                  className="py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 transition"
                >
                  <Mail className="w-4 h-4 text-cyan-300" />
                  <span>{OFFICIAL_EMAIL}</span>
                </a>
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <button
              type="submit"
              disabled={isSubmitting}
              data-testid="wl-order-submit-btn"
              className="flex-1 py-3 px-5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#D4AF37] hover:brightness-110 text-[#080A0F] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer disabled:opacity-50"
            >
              <Zap className="w-4 h-4" />
              <span>
                {isSubmitting ? 'Dispatching WhatsApp Alert...' : `Submit Order & Alert WhatsApp (${selectedTier.priceLabel})`}
              </span>
            </button>

            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 px-4 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/45 text-emerald-200 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Direct WhatsApp</span>
            </a>
          </div>
        </form>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
}

export function V10WhiteLabelConciergeShowcase() {
  const [orderModalTierId, setOrderModalTierId] = useState(null);
  const [lastQuoteNotice, setLastQuoteNotice] = useState(null);

  const handleDownloadTierPdf = (tier) => {
    const vip = readVipSession();
    const companyName = vip?.clientName || 'White-Label Commercial Partner';
    const quoteRef = generateWlQuoteRef(tier.id);
    const res = buildWhiteLabelConciergeQuotePdf({
      tier,
      companyName,
      targetDomain: 'Client Custom Domain (100% White-Label)',
      workEmail: '',
      quoteRef,
    });
    triggerDownload(res.blob, res.filename);
    setLastQuoteNotice({
      tierId: tier.id,
      tierName: tier.name,
      priceLabel: tier.priceLabel,
      filename: res.filename,
      quoteRef: res.quoteRef,
      sizeKb: (res.sizeBytes / 1024).toFixed(1),
    });

    void sendV10WhatsappAlert({
      event: 'quote_pdf',
      vipCompany: companyName,
      industry: vip?.industry || 'agency',
      page: typeof window !== 'undefined' ? `${window.location.pathname}${window.location.search || ''}` : '/ai-agents',
      userMessage: `White-Label Proforma Quote PDF downloaded (${res.quoteRef}) — ${tier.name} (${tier.priceLabel} one-time).`,
      hermesReply: `Generated White-Label Vector PDF (${res.filename})`,
      tier: `${tier.name} (${tier.priceLabel})`,
      email: '',
    });
  };

  return (
    <section
      id="white-label-concierge"
      data-testid="wl-concierge-showcase"
      aria-label="100% White-Label VIP AI Sales Concierge and 24/7 WhatsApp Lead Engine"
      className="relative z-10 rounded-3xl border-2 border-[#D4AF37]/60 bg-gradient-to-b from-[#13100a] via-[#080c16] to-[#050811] p-6 sm:p-10 shadow-[0_0_85px_rgba(212,175,55,0.16)] scroll-mt-24 overflow-hidden"
    >
      {/* Subtle Ambient Accent Glow */}
      <div className="pointer-events-none absolute -top-28 right-0 w-96 h-96 rounded-full bg-[#D4AF37]/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-28 left-0 w-80 h-80 rounded-full bg-emerald-500/10 blur-[110px]" />

      {/* Flagship Header */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/10 pb-7 mb-8">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/60 text-[#F3E5AB] text-[10px] sm:text-xs font-black uppercase tracking-[0.2em]">
              <Crown className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Flagship 100% White-Label B2B System</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/45 text-emerald-300 text-[10px] font-black uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Zero Watermarks · Zero Monthly SaaS Lock-In</span>
            </span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white leading-[1.1]">
            White-Label VIP AI Sales Concierge &amp;{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F3E5AB] via-[#D4AF37] to-emerald-300">
              24/7 WhatsApp Lead Engine
            </span>
          </h2>

          <p className="text-xs sm:text-sm text-slate-300 mt-3 leading-relaxed max-w-3xl">
            License the exact VIP prospect recognition bar, executive AI sales concierge, Vector PDF proforma quote engine, and real-time n8n WhatsApp alert system powering this site —{' '}
            <strong className="text-white">
              strictly 100% White-Label under your own logo, brand colors, custom domain, and WhatsApp number
            </strong>{' '}
            with full commercial ownership and zero third-party watermarks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            data-testid="wl-hero-launch-demo-btn"
            onClick={() => launchSimulatedVipConciergeDemo('Flagship White-Label Demo')}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#D4AF37] hover:brightness-110 text-[#080A0F] font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_28px_rgba(212,175,55,0.35)] cursor-pointer transition"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Launch Live Interactive Demo</span>
          </button>
          <a
            href={`${OFFICIAL_WHATSAPP_BASE}?text=${encodeURIComponent('Hi Goran, I want to license the 100% White-Label VIP AI Sales Concierge & 24/7 WhatsApp Lead Engine ($490 / $990 / $1,990).')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/45 text-emerald-200 font-black text-xs uppercase tracking-wider flex items-center gap-2 transition"
          >
            <MessageSquare className="w-4 h-4" />
            <span>WhatsApp Desk</span>
          </a>
        </div>
      </div>

      {/* 4 Core White-Label Deliverables */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {WHITE_LABEL_CORE_DELIVERABLES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className="rounded-2xl border border-white/10 bg-black/50 p-4 flex flex-col gap-2.5"
            >
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${item.accent}`}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-xs sm:text-sm font-black uppercase tracking-wide text-white">
                {item.title}
              </h3>
              <p className="text-[11.5px] text-slate-300 leading-relaxed">{item.detail}</p>
            </div>
          );
        })}
      </div>

      {/* Live PDF Download Confirmation Banner */}
      {lastQuoteNotice && (
        <div
          data-testid="wl-pdf-download-notice"
          className="relative z-10 mb-6 rounded-2xl border border-emerald-400/55 bg-emerald-500/15 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-100"
        >
          <div className="flex items-center gap-2.5 font-bold">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Official Vector PDF Quote Downloaded:{' '}
              <strong className="text-white">{lastQuoteNotice.filename}</strong> ({lastQuoteNotice.sizeKb} KB ·{' '}
              {lastQuoteNotice.tierName} {lastQuoteNotice.priceLabel})
            </span>
          </div>
          <span className="font-mono text-[11px] text-emerald-300">{lastQuoteNotice.quoteRef}</span>
        </div>
      )}

      {/* 3 One-Time White-Label Licensing Tiers */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {WHITE_LABEL_CONCIERGE_TIERS.map((tier) => (
          <article
            key={tier.id}
            data-testid={`wl-tier-card-${tier.id}`}
            className={`rounded-3xl border-2 ${tier.borderClass} ${
              tier.highlight
                ? 'bg-gradient-to-b from-[#17130a] via-[#0c101c] to-[#070a13] shadow-[0_22px_65px_rgba(212,175,55,0.2)]'
                : 'bg-[#070b14]/95 shadow-[0_18px_50px_rgba(0,0,0,0.55)]'
            } p-6 flex flex-col justify-between transition-all`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <span
                  className={`px-2.5 py-1 rounded-full text-[9.5px] font-black uppercase tracking-widest ${
                    tier.highlight
                      ? 'bg-[#D4AF37] text-[#080A0F]'
                      : tier.id === 'agency'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                      : 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                  }`}
                >
                  {tier.badge}
                </span>
                <span className="text-[10px] font-mono text-slate-400">{tier.code}</span>
              </div>

              <h3 className="text-xl font-black text-white leading-tight">{tier.name}</h3>
              <div className="mt-2.5 flex items-baseline gap-2">
                <span
                  className={`text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r ${tier.accentGradient}`}
                >
                  {tier.priceLabel}
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  USD · {tier.cadence}
                </span>
              </div>

              <p className="text-xs text-slate-300 mt-3 leading-relaxed">{tier.summary}</p>

              <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
                {tier.deliverables.map((feat) => (
                  <li key={feat} className="flex items-start gap-2 text-xs text-slate-200 leading-snug">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 3 Required CTAs per White-Label Tier Card */}
            <div className="mt-6 pt-5 border-t border-white/10 space-y-2.5">
              <button
                type="button"
                data-testid={`wl-order-btn-${tier.id}`}
                onClick={() => setOrderModalTierId(tier.id)}
                className={`w-full py-3 px-4 rounded-xl bg-gradient-to-r ${tier.accentGradient} hover:brightness-110 text-[#080A0F] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer transition`}
              >
                <Zap className="w-4 h-4" />
                <span>Order White-Label Deployment</span>
              </button>

              <button
                type="button"
                data-testid={`wl-pdf-btn-${tier.id}`}
                onClick={() => handleDownloadTierPdf(tier)}
                className="w-full py-2.5 px-4 rounded-xl bg-white/[0.06] hover:bg-[#D4AF37]/20 border border-[#D4AF37]/40 hover:border-[#F3E5AB] text-[#F3E5AB] font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download White-Label PDF Quote</span>
              </button>

              <button
                type="button"
                data-testid={`wl-demo-btn-${tier.id}`}
                onClick={() => launchSimulatedVipConciergeDemo(tier.name)}
                className="w-full py-2.5 px-4 rounded-xl bg-black/50 hover:bg-white/10 border border-white/15 text-slate-200 hover:text-white font-bold text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition"
              >
                <Play className="w-3.5 h-3.5 text-emerald-400" />
                <span>Launch Live Interactive Demo</span>
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Bottom Ownership Attestation Strip */}
      <div className="relative z-10 mt-7 rounded-2xl bg-black/55 border border-white/10 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-bold text-white">
            <Globe className="w-4 h-4 text-cyan-400" />
            Your Custom Domain
          </span>
          <span className="inline-flex items-center gap-1.5 font-bold text-white">
            <Palette className="w-4 h-4 text-[#D4AF37]" />
            Your Logo &amp; Brand Colors
          </span>
          <span className="inline-flex items-center gap-1.5 font-bold text-white">
            <MessageSquare className="w-4 h-4 text-emerald-400" />
            Your Own 24/7 WhatsApp Alerts
          </span>
        </div>
        <a
          href={`mailto:${OFFICIAL_EMAIL}?subject=${encodeURIComponent('100% White-Label AI Sales Concierge & WhatsApp Lead Engine Inquiry')}`}
          className="text-cyan-300 hover:text-cyan-200 font-mono font-bold inline-flex items-center gap-1.5"
        >
          <Mail className="w-3.5 h-3.5" />
          <span>{OFFICIAL_EMAIL}</span>
        </a>
      </div>

      <V10WhiteLabelOrderModal
        isOpen={Boolean(orderModalTierId)}
        onClose={() => setOrderModalTierId(null)}
        initialTierId={orderModalTierId || 'turnkey'}
      />
    </section>
  );
}

/**
 * Compact Featured Banner for `/apps` routing B2B buyers directly into the
 * 100% White-Label VIP AI Sales Concierge & 24/7 WhatsApp Lead Engine showcase.
 */
export function V10WhiteLabelAppsBanner() {
  return (
    <section
      data-testid="wl-apps-featured-banner"
      aria-label="Featured White-Label AI Sales Concierge & WhatsApp Lead Engine"
      className="mt-6 rounded-3xl border-2 border-[#D4AF37]/50 bg-gradient-to-r from-[#13100a] via-[#0c111e] to-[#081515] p-5 sm:p-6 shadow-[0_18px_55px_rgba(212,175,55,0.14)]"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/55 text-[#F3E5AB] text-[10px] font-black uppercase tracking-[0.18em]">
              <Crown className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>New Flagship 100% White-Label System</span>
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-black uppercase tracking-wider">
              $490 Single · $990 Turnkey · $1,990 Agency Reseller
            </span>
          </div>
          <h2 className="text-lg sm:text-2xl font-black text-white leading-snug">
            White-Label VIP AI Sales Concierge &amp;{' '}
            <span className="text-[#F3E5AB]">24/7 WhatsApp Lead Engine</span>
          </h2>
          <p className="text-xs sm:text-sm text-zinc-300 mt-1.5 leading-relaxed">
            Deploy this exact <code className="text-[#F3E5AB]">?vip=ClientName</code> recognition bar, AI sales concierge, Vector PDF Proforma Quote generator, and live 24/7 WhatsApp lead alerts under your own brand logo, custom domain &amp; WhatsApp number — zero watermarks, zero monthly SaaS fees.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/ai-agents#white-label-concierge"
            data-testid="wl-apps-banner-cta"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#D4AF37] hover:brightness-110 text-[#080A0F] font-black text-xs uppercase tracking-wider inline-flex items-center gap-2 shadow-lg transition"
          >
            <Sparkles className="w-4 h-4" />
            <span>Explore 100% White-Label Tiers</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default V10WhiteLabelConciergeShowcase;
