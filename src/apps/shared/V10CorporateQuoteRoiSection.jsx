import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Building2, Calculator, Check, CheckCircle2, CreditCard, Crown,
  Download, FileText, ShieldCheck, Sparkles, TrendingUp, X
} from 'lucide-react';
import { APPS_REGISTRY } from '../appsRegistry';
import { VectorPdfBuilder, triggerDownload } from './vectorPdf';
import { readVipSession } from './V10VipPitchBar';
import { sendV10WhatsappAlert } from './v10WhatsappAlert';

const ANNUAL_AGENCY_SUITE_PRICE = 1490;
const MONTHLY_AGENCY_PASS_PRICE = 199;
const HOURS_SAVED_PER_DELIVERABLE = 3.5;

const ISSUER = {
  brand: 'AI Tools Pro Smart · Visionary Factory V10',
  website: 'https://aitoolsprosmart.com',
  email: 'info@aitoolsprosmart.com',
  division: 'Enterprise Zero-Server B2B Production & Licensing Desk',
};

function parseStudioProPrice(priceStr = '') {
  const match = String(priceStr || '').match(/\$([\d,]+)/);
  if (match) {
    const val = Number(match[1].replace(/,/g, ''));
    if (Number.isFinite(val) && val > 0) return val;
  }
  return 490;
}

function buildQuoteTierOptions() {
  const liveCount = APPS_REGISTRY.length;
  const agencyOptions = [
    {
      id: 'agency-annual',
      group: 'Non-Exclusive White-Label Agency All-Access Suite',
      label: `Non-Exclusive White-Label Agency Annual Suite — $1,490/yr (All ${liveCount} + Future Studios)`,
      shortTitle: 'Non-Exclusive White-Label Agency Annual Suite',
      paketId: 'v10-agency-whitelabel-annual',
      price: ANNUAL_AGENCY_SUITE_PRICE,
      billingLabel: 'Annual License ($1,490 / 12 months · Save $898/yr)',
      cadence: 'Annual',
      isSuite: true,
      studio: null,
    },
    {
      id: 'agency-monthly',
      group: 'Non-Exclusive White-Label Agency All-Access Suite',
      label: `Non-Exclusive White-Label Agency Monthly Retainer — $199/mo (All ${liveCount} + Future Studios)`,
      shortTitle: 'Non-Exclusive White-Label Agency Monthly Retainer',
      paketId: 'v10-agency-retainer-monthly',
      price: MONTHLY_AGENCY_PASS_PRICE,
      billingLabel: 'Monthly Retainer ($199 / month · Cancel anytime)',
      cadence: 'Monthly',
      isSuite: true,
      studio: null,
    },
  ];

  const singleStudioOptions = APPS_REGISTRY.map((app) => {
    const price = parseStudioProPrice(app.price);
    return {
      id: `studio-${app.id}`,
      group: 'Single Studio Lifetime License ($199–$790)',
      label: `${app.shortTitle || app.title.replace(/^V10 · /, '')} — $${price} Lifetime License`,
      shortTitle: `${app.shortTitle || app.title} (Lifetime License)`,
      paketId: `v10-${app.id}-pro`,
      price,
      billingLabel: `One-Time Non-Exclusive Perpetual Commercial License ($${price} USD)`,
      cadence: 'One-Time Lifetime',
      isSuite: false,
      studio: app,
    };
  });

  return [...agencyOptions, ...singleStudioOptions];
}

function generateQuoteReference() {
  const randomDigits = String(Math.floor(1000 + Math.random() * 9000));
  return `V10-Q-2026-${randomDigits}`;
}

function formatDateIso(dateObj) {
  return dateObj.toISOString().slice(0, 10);
}

function formatUsd(amount) {
  return `$${Math.round(Number(amount) || 0).toLocaleString('en-US')}`;
}

/**
 * Generates an executive 2-page A4 Official Corporate Proforma Quote & Scope Summary PDF
 * using VectorPdfBuilder (100% client-side, $0 server cost).
 */
function buildCorporateProformaQuotePdf({
  quoteRef,
  companyName,
  billingAddress,
  vatId,
  buyerName,
  buyerEmail,
  selectedTier,
  roiMetrics,
}) {
  const issueDate = new Date();
  const validUntil = new Date(issueDate.getTime() + 30 * 24 * 60 * 60 * 1000);
  const issueStr = formatDateIso(issueDate);
  const validStr = formatDateIso(validUntil);
  const liveCount = APPS_REGISTRY.length;

  const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#ffffff' });
  const W = pdf.width;
  const M = 40;

  // ══════════════════════════════════════════════════════════════════════════
  // PAGE 1 — OFFICIAL CORPORATE PROFORMA QUOTE & FINANCIAL SUMMARY
  // ══════════════════════════════════════════════════════════════════════════
  // Top Obsidian & 18K Gold Executive Header
  pdf.rect(0, 0, W, 104, { fill: '#090B10' });
  pdf.rect(0, 101.5, W, 2.5, { fill: '#D4AF37' });

  pdf.text('AI TOOLS PRO SMART  |  VISIONARY FACTORY V10', M, 30, {
    size: 10.5,
    font: 'F2',
    color: '#D4AF37',
  });
  pdf.text('OFFICIAL CORPORATE PROFORMA QUOTE & SCOPE SUMMARY', M, 54, {
    size: 14.5,
    font: 'F2',
    color: '#FFFFFF',
  });
  pdf.text(`${ISSUER.website}   |   ${ISSUER.email}`, M, 74, {
    size: 8.5,
    font: 'F1',
    color: '#CBD5E1',
  });
  pdf.text(`100% Client-Side Zero-Server Architecture · ${liveCount} Live B2B Studios`, M, 88, {
    size: 8,
    font: 'F1',
    color: '#94A3B8',
  });

  // Right Quote Metadata Badge
  pdf.rect(W - 196, 18, 156, 68, { fill: '#121622', stroke: '#D4AF37', lineWidth: 0.9 });
  pdf.text('QUOTE REFERENCE', W - 186, 33, { size: 7.5, font: 'F2', color: '#D4AF37' });
  pdf.text(quoteRef, W - 186, 48, { size: 11.5, font: 'F2', color: '#FFFFFF' });
  pdf.text(`Issued: ${issueStr}`, W - 186, 63, { size: 8, font: 'F1', color: '#CBD5E1' });
  pdf.text(`Valid Until: ${validStr} (30 Days)`, W - 186, 76, { size: 8, font: 'F2', color: '#F3E5AB' });

  // Two-column Issuer vs Prepared For boxes
  let y = 122;
  const colW = (W - M * 2 - 14) / 2;

  pdf.rect(M, y, colW, 98, { fill: '#F8FAFC', stroke: '#CBD5E1', lineWidth: 0.75 });
  pdf.text('ISSUED BY (VENDOR / LICENSOR)', M + 12, y + 18, { size: 8, font: 'F2', color: '#9A7611' });
  pdf.text('AI Tools Pro Smart · Visionary Factory V10', M + 12, y + 34, { size: 10, font: 'F2', color: '#0F172A' });
  pdf.text(ISSUER.division, M + 12, y + 48, { size: 8.5, font: 'F1', color: '#334155' });
  pdf.text(`Web: ${ISSUER.website}`, M + 12, y + 63, { size: 8.5, font: 'F1', color: '#334155' });
  pdf.text(`B2B Desk: ${ISSUER.email}`, M + 12, y + 77, { size: 8.5, font: 'F2', color: '#0F172A' });
  pdf.text('Instant Settlement: Card / PayPal / Payoneer / Wire', M + 12, y + 90, { size: 7.8, font: 'F1', color: '#64748B' });

  const rightX = M + colW + 14;
  pdf.rect(rightX, y, colW, 98, { fill: '#F8FAFC', stroke: '#CBD5E1', lineWidth: 0.75 });
  pdf.text('PREPARED FOR (CLIENT / AGENCY)', rightX + 12, y + 18, { size: 8, font: 'F2', color: '#9A7611' });
  pdf.text(companyName || 'Corporate Client / Creative Agency', rightX + 12, y + 34, { size: 10, font: 'F2', color: '#0F172A' });
  pdf.paragraph(billingAddress || 'Billing address provided upon invoice settlement', rightX + 12, y + 48, {
    size: 8.2,
    leading: 11,
    maxChars: 42,
    font: 'F1',
    color: '#334155',
  });
  pdf.text(`VAT / Tax ID: ${vatId ? vatId : 'N/A (Optional)'}`, rightX + 12, y + 74, {
    size: 8,
    font: 'F1',
    color: '#475569',
  });
  pdf.text(
    `Attn: ${buyerName || 'Procurement Team'}${buyerEmail ? ` (${buyerEmail})` : ''}`,
    rightX + 12,
    y + 88,
    { size: 8, font: 'F2', color: '#0F172A' }
  );

  // Itemized Proforma Pricing Table
  y = 238;
  pdf.text('1. ITEMIZED COMMERCIAL LICENSE & PROFORMA PRICING', M, y, { size: 10, font: 'F2', color: '#0F172A' });
  y += 10;

  // Table header
  pdf.rect(M, y, W - M * 2, 24, { fill: '#0F172A' });
  pdf.text('ITEM / LICENSE DESCRIPTION', M + 10, y + 15.5, { size: 8, font: 'F2', color: '#F3E5AB' });
  pdf.text('CADENCE', M + 312, y + 15.5, { size: 8, font: 'F2', color: '#F3E5AB' });
  pdf.text('QTY', M + 398, y + 15.5, { size: 8, font: 'F2', color: '#F3E5AB' });
  pdf.text('AMOUNT (USD)', W - M - 10, y + 15.5, { size: 8, font: 'F2', color: '#F3E5AB', align: 'right' });
  y += 24;

  // Line Item 1 — Primary Selected Tier
  pdf.rect(M, y, W - M * 2, 54, { fill: '#FFFFFF', stroke: '#CBD5E1', lineWidth: 0.75 });
  pdf.text(selectedTier.shortTitle, M + 10, y + 17, { size: 9.8, font: 'F2', color: '#0F172A' });
  const scopeDesc = selectedTier.isSuite
    ? `Non-Exclusive Agency White-Label & commercial access across ALL ${liveCount} current + future V10 Browser Studios, custom agency branding on PDFs/ZIPs, unlimited client projects, and priority B2B support.`
    : `${selectedTier.studio?.title || selectedTier.shortTitle}: ${selectedTier.studio?.problemSolved || 'Non-exclusive perpetual single-studio commercial license with unlimited unwatermarked exports.'}`;
  pdf.paragraph(scopeDesc, M + 10, y + 30, { size: 7.8, leading: 10.5, maxChars: 66, font: 'F1', color: '#475569' });
  pdf.text(selectedTier.cadence, M + 312, y + 24, { size: 8.5, font: 'F1', color: '#334155' });
  pdf.text('1', M + 402, y + 24, { size: 8.5, font: 'F1', color: '#334155' });
  pdf.text(`${formatUsd(selectedTier.price)}.00`, W - M - 10, y + 24, {
    size: 10,
    font: 'F2',
    color: '#0F172A',
    align: 'right',
  });
  y += 54;

  // Line Item 2 — Zero Cloud API / Server Cost Benefit
  pdf.rect(M, y, W - M * 2, 26, { fill: '#F8FAFC', stroke: '#CBD5E1', lineWidth: 0.75 });
  pdf.text('Zero-Server Client-Side Runtime & Unlimited Local Exports (No Per-Seat API Metering)', M + 10, y + 16, {
    size: 8.3,
    font: 'F1',
    color: '#334155',
  });
  pdf.text('Included', M + 312, y + 16, { size: 8.3, font: 'F1', color: '#059669' });
  pdf.text('Unlimited', M + 392, y + 16, { size: 8.3, font: 'F1', color: '#059669' });
  pdf.text('$0.00', W - M - 10, y + 16, { size: 8.8, font: 'F2', color: '#059669', align: 'right' });
  y += 26;

  // Totals bar
  pdf.rect(M, y, W - M * 2, 34, { fill: '#090B10' });
  pdf.text(`TOTAL PROFORMA QUOTE DUE (${selectedTier.cadence.toUpperCase()})`, M + 12, y + 21, {
    size: 9.5,
    font: 'F2',
    color: '#F3E5AB',
  });
  pdf.text(`${formatUsd(selectedTier.price)}.00 USD`, W - M - 12, y + 22, {
    size: 13.5,
    font: 'F2',
    color: '#FFFFFF',
    align: 'right',
  });
  y += 48;

  // 2. Estimated Agency ROI Summary
  pdf.text('2. MODELED AGENCY PRODUCTION ROI SUMMARY', M, y, { size: 10, font: 'F2', color: '#0F172A' });
  y += 10;
  pdf.rect(M, y, W - M * 2, 62, { fill: '#FFFBEB', stroke: '#D4AF37', lineWidth: 0.9 });
  const kpiW = (W - M * 2) / 3;
  pdf.text('EST. MONTHLY HOURS SAVED', M + 12, y + 18, { size: 7.5, font: 'F2', color: '#92400E' });
  pdf.text(`${roiMetrics.monthlyHoursSaved} hrs / mo`, M + 12, y + 36, { size: 14, font: 'F2', color: '#0F172A' });
  pdf.text(`Based on ${roiMetrics.deliverablesPerMonth} deliverables/mo`, M + 12, y + 51, { size: 7.5, font: 'F1', color: '#64748B' });

  pdf.line(M + kpiW, y + 10, M + kpiW, y + 52, { stroke: '#E5C76B', lineWidth: 0.7 });
  pdf.text('MONTHLY PRODUCTION SAVED', M + kpiW + 12, y + 18, { size: 7.5, font: 'F2', color: '#92400E' });
  pdf.text(`${formatUsd(roiMetrics.monthlyCostSaved)} / mo`, M + kpiW + 12, y + 36, { size: 14, font: 'F2', color: '#0F172A' });
  pdf.text(`At $${roiMetrics.hourlyCost}/hr internal agency rate`, M + kpiW + 12, y + 51, { size: 7.5, font: 'F1', color: '#64748B' });

  pdf.line(M + kpiW * 2, y + 10, M + kpiW * 2, y + 52, { stroke: '#E5C76B', lineWidth: 0.7 });
  pdf.text('NET ANNUAL SAVINGS (VS $1,490/YR)', M + kpiW * 2 + 12, y + 18, { size: 7.5, font: 'F2', color: '#065F46' });
  pdf.text(`${formatUsd(roiMetrics.netAnnualSavings)} / yr`, M + kpiW * 2 + 12, y + 36, { size: 14, font: 'F2', color: '#047857' });
  pdf.text(`Est. payback in ${roiMetrics.paybackDays} days (${roiMetrics.roiMultiple}x ROI)`, M + kpiW * 2 + 12, y + 51, { size: 7.5, font: 'F1', color: '#065F46' });
  y += 78;

  // 3. Zero-Server Client-Side Data Privacy & Security Attestation
  pdf.text('3. ZERO-SERVER CLIENT-SIDE DATA PRIVACY & SECURITY ATTESTATION', M, y, {
    size: 10,
    font: 'F2',
    color: '#0F172A',
  });
  y += 10;
  pdf.rect(M, y, W - M * 2, 86, { fill: '#ECFDF5', stroke: '#10B981', lineWidth: 0.85 });
  pdf.paragraph(
    'AI Tools Pro Smart · Visionary Factory V10 hereby attests that all browser-native production studios execute 100% locally inside the licensed user browser memory (HTML5 Canvas, WebGL/Three.js, Web Crypto SHA-256, and client-side Vector PDF 1.4 synthesis).',
    M + 12,
    y + 18,
    { size: 8.4, leading: 12, maxChars: 92, font: 'F1', color: '#064E3B' }
  );
  pdf.paragraph(
    'Zero client artwork, CSV financial reports, unreleased product photos, SOW contracts, or confidential brand assets are transmitted to external processing servers or third-party AI training endpoints. Designed for strict enterprise NDA, GDPR, and agency brand-safety procurement compliance.',
    M + 12,
    y + 48,
    { size: 8.4, leading: 12, maxChars: 92, font: 'F1', color: '#064E3B' }
  );
  y += 102;

  // 4. Commercial Licensing & Settlement Terms
  pdf.text('4. COMMERCIAL LICENSING & PROCUREMENT SETTLEMENT TERMS', M, y, {
    size: 10,
    font: 'F2',
    color: '#0F172A',
  });
  y += 14;
  const terms = [
    `1. Validity: This proforma quote (${quoteRef}) is valid for 30 calendar days through ${validStr}.`,
    '2. Commercial Rights: Grants worldwide commercial production & client delivery rights for all exported 4K PNG/WebP, Batch ZIP, HTML, and Vector PDF deliverables.',
    selectedTier.isSuite
      ? '3. Non-Exclusive Agency White-Label & Source Terms: Licensed agency may rebrand and use for agency/client campaigns. Creator retains full IP ownership and continues selling on aitoolsprosmart.com; raw source code resale or marketplace redistribution is prohibited.'
      : '3. Non-Exclusive Perpetual Studio License: One-time lifetime commercial license for the selected studio with zero recurring monthly fees. Creator retains full IP ownership and continues selling on aitoolsprosmart.com.',
    `4. Activation & Invoicing: Instant online activation via Card, PayPal, Payoneer, or Crypto at ${ISSUER.website}/apps — or email ${ISSUER.email} quoting ${quoteRef} for formal wire/PO settlement.`,
  ];
  for (const t of terms) {
    y = pdf.paragraph(t, M, y, { size: 8.2, leading: 11.5, maxChars: 98, font: 'F1', color: '#334155' }) + 3;
  }

  // Page 1 Footer
  pdf.line(M, 804, W - M, 804, { stroke: '#CBD5E1', lineWidth: 0.75 });
  pdf.text(`${quoteRef}  |  ${ISSUER.brand}  |  ${ISSUER.website}  |  ${ISSUER.email}`, M, 818, {
    size: 7.5,
    font: 'F1',
    color: '#64748B',
  });
  pdf.text('Page 1 of 2', W - M, 818, { size: 7.5, font: 'F2', color: '#0F172A', align: 'right' });

  // ══════════════════════════════════════════════════════════════════════════
  // PAGE 2 — SCHEDULE A: DYNAMIC APPS_REGISTRY STUDIO & WHITE-LABEL ENTITLEMENTS
  // ══════════════════════════════════════════════════════════════════════════
  pdf.addPage('#ffffff');
  pdf.rect(0, 0, W, 70, { fill: '#090B10' });
  pdf.rect(0, 68, W, 2, { fill: '#D4AF37' });
  pdf.text('SCHEDULE A · INCLUDED STUDIO ARCHITECTURE & WHITE-LABEL ENTITLEMENTS', M, 30, {
    size: 11,
    font: 'F2',
    color: '#FFFFFF',
  });
  pdf.text(
    selectedTier.isSuite
      ? `Complete ${liveCount}-Studio Zero-Server Suite Inventory (Dynamically Synced from V10 Registry)`
      : `Selected Studio Scope + Full ${liveCount}-Studio V10 Ecosystem Reference`,
    M,
    48,
    { size: 8.5, font: 'F1', color: '#D4AF37' }
  );
  pdf.text(`Ref: ${quoteRef}`, W - M, 30, { size: 8.5, font: 'F2', color: '#F3E5AB', align: 'right' });

  let y2 = 88;

  // White-Label Entitlements Summary Strip
  pdf.rect(M, y2, W - M * 2, 48, { fill: '#F8FAFC', stroke: '#CBD5E1', lineWidth: 0.75 });
  pdf.text(
    selectedTier.isSuite
      ? `NON-EXCLUSIVE WHITE-LABEL AGENCY ENTITLEMENTS (${selectedTier.shortTitle.toUpperCase()})`
      : `SINGLE STUDIO NON-EXCLUSIVE LIFETIME ENTITLEMENT (${selectedTier.shortTitle.toUpperCase()})`,
    M + 10,
    y2 + 15,
    { size: 8, font: 'F2', color: '#9A7611' }
  );
  const entText = selectedTier.isSuite
    ? `Includes ALL ${liveCount} live browser studios below + every future V10 Studio shipped during the active term, custom Agency Name/Logo/Accent injection on Vector PDFs, unlimited client deliverables, and priority B2B support via ${ISSUER.email}.`
    : `Unlocks perpetual unwatermarked commercial production for ${selectedTier.studio?.title || selectedTier.shortTitle}. Full ${liveCount}-studio V10 directory is listed below for agency upgrade reference ($1,490/yr unlocks all ${liveCount} studios).`;
  pdf.paragraph(entText, M + 10, y2 + 28, { size: 7.8, leading: 10.5, maxChars: 96, font: 'F1', color: '#334155' });
  y2 += 60;

  // Table header for all APPS_REGISTRY studios
  pdf.rect(M, y2, W - M * 2, 20, { fill: '#0F172A' });
  pdf.text('#', M + 8, y2 + 13, { size: 7.5, font: 'F2', color: '#F3E5AB' });
  pdf.text('V10 STUDIO APPLICATION', M + 26, y2 + 13, { size: 7.5, font: 'F2', color: '#F3E5AB' });
  pdf.text('CATEGORY', M + 232, y2 + 13, { size: 7.5, font: 'F2', color: '#F3E5AB' });
  pdf.text('KEY DELIVERABLES', M + 368, y2 + 13, { size: 7.5, font: 'F2', color: '#F3E5AB' });
  y2 += 20;

  APPS_REGISTRY.forEach((app, idx) => {
    const isHighlighted = !selectedTier.isSuite && selectedTier.studio?.id === app.id;
    const rowH = 26;
    const fillHex = isHighlighted ? '#FEF3C7' : idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
    pdf.rect(M, y2, W - M * 2, rowH, { fill: fillHex, stroke: '#E2E8F0', lineWidth: 0.5 });

    const numLabel = String(idx + 1).padStart(2, '0');
    const cleanName = (app.shortTitle || app.title.replace(/^V10 · /, '')).slice(0, 34);
    const shortCat = app.category.length > 24 ? `${app.category.slice(0, 23)}..` : app.category;
    const deliv = (app.deliverables || []).slice(0, 2).join(' · ').slice(0, 30);

    pdf.text(numLabel, M + 8, y2 + 16, { size: 7.5, font: 'F2', color: isHighlighted ? '#92400E' : '#64748B' });
    pdf.text(isHighlighted ? `* ${cleanName}` : cleanName, M + 26, y2 + 16, {
      size: 8,
      font: 'F2',
      color: '#0F172A',
    });
    pdf.text(shortCat, M + 232, y2 + 16, { size: 7.3, font: 'F1', color: '#475569' });
    pdf.text(deliv, M + 368, y2 + 16, { size: 7.3, font: 'F1', color: '#334155' });
    y2 += rowH;
  });

  // Executive Authorization / Sign-Off Strip
  y2 += 14;
  if (y2 < 730) {
    pdf.rect(M, y2, W - M * 2, 54, { fill: '#090B10' });
    pdf.text('READY FOR IMMEDIATE PROCUREMENT OR DIRECT CARD ACTIVATION', M + 12, y2 + 19, {
      size: 8.5,
      font: 'F2',
      color: '#D4AF37',
    });
    pdf.text(
      `Activate online instantly at ${ISSUER.website}/apps or forward this PDF to AP / Finance with Quote Ref ${quoteRef}.`,
      M + 12,
      y2 + 34,
      { size: 8, font: 'F1', color: '#E2E8F0' }
    );
    pdf.text(`Direct B2B Licensing & Wire Settlement Desk: ${ISSUER.email}`, M + 12, y2 + 46, {
      size: 8,
      font: 'F2',
      color: '#FFFFFF',
    });
  }

  // Page 2 Footer
  pdf.line(M, 804, W - M, 804, { stroke: '#CBD5E1', lineWidth: 0.75 });
  pdf.text(`${quoteRef}  |  ${ISSUER.brand}  |  ${ISSUER.website}  |  ${ISSUER.email}`, M, 818, {
    size: 7.5,
    font: 'F1',
    color: '#64748B',
  });
  pdf.text('Page 2 of 2', W - M, 818, { size: 7.5, font: 'F2', color: '#0F172A', align: 'right' });

  const blob = pdf.buildBlob();
  const safeSlug = String(companyName || 'Corporate')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32) || 'Corporate';
  const filename = `${quoteRef}-${safeSlug}-Proforma-Quote.pdf`;

  return {
    blob,
    filename,
    quoteRef,
    sizeBytes: blob.size,
  };
}

export function V10CorporateQuoteRoiSection({ openCheckoutForTier, openCheckoutForProduct }) {
  const tierOptions = useMemo(() => buildQuoteTierOptions(), []);
  const liveCount = APPS_REGISTRY.length;

  // Interactive Agency ROI & Savings Calculator state
  const [deliverablesPerMonth, setDeliverablesPerMonth] = useState(12);
  const [hourlyCost, setHourlyCost] = useState(95);

  // Corporate Quote Modal state
  const [quoteModalOpen, setQuoteModalOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search || '').get('openQuote') === '1';
  });
  const [quoteRef, setQuoteRef] = useState(() => generateQuoteReference());
  const [companyName, setCompanyName] = useState(() => readVipSession()?.clientName || '');
  const [billingAddress, setBillingAddress] = useState('');
  const [vatId, setVatId] = useState('');
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [selectedTierId, setSelectedTierId] = useState('agency-annual');
  const [lastPdfMeta, setLastPdfMeta] = useState(null);

  useEffect(() => {
    if (!quoteModalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setQuoteModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quoteModalOpen]);

  const roiMetrics = useMemo(() => {
    const monthlyHoursSaved = Math.round(deliverablesPerMonth * HOURS_SAVED_PER_DELIVERABLE);
    const monthlyCostSaved = Math.round(monthlyHoursSaved * hourlyCost);
    const annualGrossSavings = monthlyCostSaved * 12;
    const netAnnualSavings = annualGrossSavings - ANNUAL_AGENCY_SUITE_PRICE;
    const paybackDays = Math.max(
      1,
      Math.round((ANNUAL_AGENCY_SUITE_PRICE / Math.max(1, annualGrossSavings)) * 365)
    );
    const roiMultiple = (annualGrossSavings / ANNUAL_AGENCY_SUITE_PRICE).toFixed(1);
    return {
      deliverablesPerMonth,
      hourlyCost,
      monthlyHoursSaved,
      monthlyCostSaved,
      annualGrossSavings,
      netAnnualSavings,
      paybackDays,
      roiMultiple,
    };
  }, [deliverablesPerMonth, hourlyCost]);

  const selectedTier = useMemo(
    () => tierOptions.find((t) => t.id === selectedTierId) || tierOptions[0],
    [tierOptions, selectedTierId]
  );

  const handleOpenQuoteModal = () => {
    const vip = readVipSession();
    if (vip?.clientName && !companyName) {
      setCompanyName(vip.clientName);
    }
    setQuoteRef(generateQuoteReference());
    setLastPdfMeta(null);
    setQuoteModalOpen(true);
  };

  const handleGeneratePdf = (e) => {
    if (e) e.preventDefault();
    const vip = readVipSession();
    const resolvedCompany = companyName.trim() || vip?.clientName || 'Executive Agency Partner';
    const res = buildCorporateProformaQuotePdf({
      quoteRef,
      companyName: resolvedCompany,
      billingAddress: billingAddress.trim() || 'International Commercial Billing',
      vatId: vatId.trim(),
      buyerName: buyerName.trim() || 'Procurement Lead',
      buyerEmail: buyerEmail.trim(),
      selectedTier,
      roiMetrics,
    });
    triggerDownload(res.blob, res.filename);
    setLastPdfMeta({
      quoteRef: res.quoteRef,
      filename: res.filename,
      sizeKb: (res.sizeBytes / 1024).toFixed(1),
    });
    void sendV10WhatsappAlert({
      event: 'quote_pdf',
      vipCompany: resolvedCompany,
      industry: vip?.industry || 'agency',
      page: typeof window !== 'undefined' ? `${window.location.pathname}${window.location.search || ''}` : '/apps',
      userMessage: `Corporate Proforma Quote PDF downloaded (${res.quoteRef}) for ${selectedTier.shortTitle} ($${selectedTier.price}). Buyer: ${buyerName.trim() || 'Procurement Lead'}${vatId.trim() ? ` | VAT: ${vatId.trim()}` : ''}`,
      hermesReply: `Generated 2-page Vector PDF (${res.filename})`,
      tier: `${selectedTier.shortTitle} ($${selectedTier.price})`,
      email: buyerEmail.trim(),
    });
  };

  const handleProceedToCheckout = () => {
    setQuoteModalOpen(false);
    if (selectedTier.id === 'agency-annual' && openCheckoutForTier) {
      openCheckoutForTier('retainerAnnual');
      return;
    }
    if (selectedTier.id === 'agency-monthly' && openCheckoutForTier) {
      openCheckoutForTier('retainerMonthly');
      return;
    }
    if (openCheckoutForProduct) {
      openCheckoutForProduct({
        paketId: selectedTier.paketId,
        productName: `V10 · ${selectedTier.shortTitle}`,
        shortTitle: selectedTier.shortTitle,
        price: selectedTier.price,
        licenseTier: 'enterprise',
        disableExclusiveBuyout: true,
        productCategory: 'software_studio',
        zipLink: '',
      });
    } else if (openCheckoutForTier) {
      openCheckoutForTier('pro');
    }
  };

  const agencyGroup = tierOptions.filter((t) => t.isSuite);
  const studioGroup = tierOptions.filter((t) => !t.isSuite);

  const modalNode = quoteModalOpen ? (
    <div
      className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
      onClick={() => setQuoteModalOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Official Corporate Proforma Quote Generator"
        data-testid="v10-corporate-quote-modal"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl border border-[#D4AF37]/50 bg-[#0b0e16] text-white shadow-[0_30px_100px_rgba(0,0,0,0.92)] overflow-hidden flex flex-col max-h-[92vh]"
      >
        <div className="h-1 w-full bg-gradient-to-r from-[#8C6A1F] via-[#F3E5AB] to-[#D4AF37]" />

        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/45 text-[#F3E5AB] text-[10px] font-black uppercase tracking-[0.16em]">
              <FileText className="w-3 h-3 text-[#D4AF37]" />
              <span>Ref: {quoteRef} · Valid 30 Days · 100% Client-Side PDF</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-white mt-2">
              Official Corporate Proforma Quote (Vector PDF)
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Generate an instant 2-page procurement-ready Proforma Quote &amp; Scope Summary PDF for Finance/AP approval — or proceed straight to instant card activation.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setQuoteModalOpen(false)}
            aria-label="Close corporate quote modal"
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-zinc-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleGeneratePdf} className="p-6 space-y-3.5 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block sm:col-span-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#F3E5AB]">
                Selected License Tier
              </span>
              <select
                value={selectedTierId}
                data-testid="v10-quote-tier-select"
                onChange={(e) => setSelectedTierId(e.target.value)}
                className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-[#07090f] border border-[#D4AF37]/45 focus:border-[#D4AF37] text-xs font-bold text-white outline-none"
              >
                <optgroup label="Non-Exclusive White-Label Agency All-Access Suite">
                  {agencyGroup.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label={`Single Studio Lifetime License (${studioGroup.length} Studios)`}>
                  {studioGroup.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>

            <label className="block sm:col-span-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-300">
                Company / Agency Legal Name
              </span>
              <input
                type="text"
                value={companyName}
                data-testid="v10-quote-company-input"
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Atelier Geneva Holdings SA"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 focus:border-emerald-400 text-xs font-semibold text-white outline-none"
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-300">
                Country / Billing Address
              </span>
              <input
                type="text"
                value={billingAddress}
                data-testid="v10-quote-address-input"
                onChange={(e) => setBillingAddress(e.target.value)}
                placeholder="e.g. Rue du Rhone 42, Geneva, Switzerland"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 focus:border-emerald-400 text-xs text-white outline-none"
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-300">
                VAT / Tax ID (Optional)
              </span>
              <input
                type="text"
                value={vatId}
                data-testid="v10-quote-vat-input"
                onChange={(e) => setVatId(e.target.value)}
                placeholder="e.g. CHE-114.829.301 VAT / EU VAT"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 focus:border-emerald-400 text-xs text-white outline-none"
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-300">
                Attention / Buyer Name
              </span>
              <input
                type="text"
                value={buyerName}
                data-testid="v10-quote-buyer-name-input"
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="e.g. Marc Laurent, Creative Director"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 focus:border-emerald-400 text-xs text-white outline-none"
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-300">
                Buyer Corporate Email
              </span>
              <input
                type="email"
                value={buyerEmail}
                data-testid="v10-quote-buyer-email-input"
                onChange={(e) => setBuyerEmail(e.target.value)}
                placeholder="e.g. procurement@ateliergeneva.ch"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 focus:border-emerald-400 text-xs text-white outline-none"
              />
            </label>
          </div>

          {/* Live Summary Strip */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[10px] font-black uppercase tracking-widest text-emerald-300 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>2-Page Vector PDF Includes Full {liveCount}-Studio Entitlement Schedule &amp; Zero-Server Privacy Attestation</span>
              </div>
              <div className="text-xs text-zinc-300 mt-1">
                {selectedTier.shortTitle} · <strong className="text-white">{selectedTier.billingLabel}</strong>
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[9.5px] font-bold uppercase tracking-widest text-zinc-400">Quote Total</div>
              <div className="text-xl font-black text-[#F3E5AB]">{formatUsd(selectedTier.price)}</div>
            </div>
          </div>

          {lastPdfMeta && (
            <div
              data-testid="v10-quote-pdf-success"
              className="rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-emerald-200"
            >
              <span className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Downloaded <strong className="text-white">{lastPdfMeta.filename}</strong> ({lastPdfMeta.sizeKb} KB Vector PDF)
                </span>
              </span>
              <span className="text-[10px] font-mono text-emerald-300 shrink-0">{lastPdfMeta.quoteRef}</span>
            </div>
          )}

          {/* Footer Action Buttons */}
          <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <button
              type="submit"
              data-testid="v10-download-quote-pdf-btn"
              className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#D4AF37] hover:brightness-110 text-[#080A0F] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Official Corporate Quote (PDF)</span>
            </button>

            <button
              type="button"
              data-testid="v10-quote-checkout-btn"
              onClick={handleProceedToCheckout}
              className="flex-1 py-3 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer"
            >
              <CreditCard className="w-4 h-4" />
              <span>Proceed to Instant Card Checkout</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  ) : null;

  return (
    <>
      {/* Interactive Agency ROI & Savings Calculator + Corporate Quote Trigger */}
      <section
        id="corporate-quote"
        aria-label="Agency ROI Calculator and Corporate Proforma Quote"
        data-testid="v10-roi-calculator-section"
        className="mt-6 rounded-3xl border border-[#D4AF37]/35 bg-gradient-to-br from-[#0e121d] via-[#0b0f18] to-[#13110c] p-5 sm:p-6 shadow-[0_20px_60px_rgba(0,0,0,0.45)] scroll-mt-24"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#F3E5AB] text-[10px] font-black uppercase tracking-[0.18em]">
              <Calculator className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>B2B Agency ROI Calculator &amp; Procurement Desk</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-2">
              Calculate Your Agency Savings vs. the{' '}
              <span className="text-[#F3E5AB]">$1,490/yr White-Label Suite</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              Model billable production hours recovered across all {liveCount} zero-server studios — then export an official 2-page Corporate Proforma Quote Vector PDF in 1 click for Finance or client procurement.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              data-testid="v10-open-quote-modal-btn"
              onClick={handleOpenQuoteModal}
              className="px-4 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#D4AF37] hover:brightness-110 text-[#080A0F] font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>Download Official Corporate Quote (PDF)</span>
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Left: Interactive Sliders */}
          <div className="lg:col-span-5 space-y-4 rounded-2xl bg-black/45 border border-white/10 p-4">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label
                  htmlFor="v10-roi-deliverables"
                  className="font-bold text-zinc-200"
                >
                  Campaigns &amp; Client Deliverables / Month
                </label>
                <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-black font-mono text-xs">
                  {deliverablesPerMonth} / mo
                </span>
              </div>
              <input
                id="v10-roi-deliverables"
                data-testid="v10-roi-deliverables-slider"
                type="range"
                min={2}
                max={40}
                step={1}
                value={deliverablesPerMonth}
                onChange={(e) => setDeliverablesPerMonth(Number(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-zinc-500 font-mono mt-0.5">
                <span>2 / mo</span>
                <span>Avg 3.5 hrs saved each</span>
                <span>40 / mo</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label
                  htmlFor="v10-roi-hourly"
                  className="font-bold text-zinc-200"
                >
                  Designer / Agency Hourly Cost
                </label>
                <span className="px-2.5 py-0.5 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/45 text-[#F3E5AB] font-black font-mono text-xs">
                  ${hourlyCost} / hr
                </span>
              </div>
              <input
                id="v10-roi-hourly"
                data-testid="v10-roi-hourly-slider"
                type="range"
                min={40}
                max={160}
                step={5}
                value={hourlyCost}
                onChange={(e) => setHourlyCost(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-zinc-500 font-mono mt-0.5">
                <span>$40/hr</span>
                <span>Blended studio cost</span>
                <span>$160/hr</span>
              </div>
            </div>
          </div>

          {/* Right: 3 Live ROI Output KPI Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-[#0b101b] border border-white/10 p-4 flex flex-col justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                Monthly Hours Saved
              </span>
              <div
                data-testid="v10-roi-hours"
                className="text-2xl sm:text-3xl font-black text-white mt-2 font-mono"
              >
                {roiMetrics.monthlyHoursSaved}h
              </div>
              <span className="text-[10.5px] text-zinc-400 mt-1">
                {roiMetrics.monthlyHoursSaved * 12} billable hrs/yr reclaimed
              </span>
            </div>

            <div className="rounded-2xl bg-[#0b101b] border border-white/10 p-4 flex flex-col justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                Monthly Cost Saved
              </span>
              <div
                data-testid="v10-roi-monthly-saved"
                className="text-2xl sm:text-3xl font-black text-[#F3E5AB] mt-2 font-mono"
              >
                {formatUsd(roiMetrics.monthlyCostSaved)}
              </div>
              <span className="text-[10.5px] text-zinc-400 mt-1">
                Payback in ~{roiMetrics.paybackDays} days
              </span>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-emerald-950/60 via-[#0d171c] to-[#12100a] border border-emerald-400/45 p-4 flex flex-col justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-300 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Net Annual Savings</span>
              </span>
              <div
                data-testid="v10-roi-net-annual"
                className="text-2xl sm:text-3xl font-black text-emerald-300 mt-2 font-mono"
              >
                {formatUsd(roiMetrics.netAnnualSavings)}
              </div>
              <span className="text-[10.5px] text-emerald-200/80 mt-1">
                After $1,490/yr suite ({roiMetrics.roiMultiple}× ROI)
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-[11px] text-zinc-400">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1 text-zinc-300">
              <Check className="w-3.5 h-3.5 text-emerald-400" /> Zero cloud API bills
            </span>
            <span className="inline-flex items-center gap-1 text-zinc-300">
              <Check className="w-3.5 h-3.5 text-emerald-400" /> 100% browser-side NDA privacy
            </span>
            <span className="inline-flex items-center gap-1 text-zinc-300">
              <Check className="w-3.5 h-3.5 text-emerald-400" /> Instant Vector PDF Quote for AP/Finance
            </span>
          </div>
          <button
            type="button"
            onClick={() => openCheckoutForTier?.('retainerAnnual')}
            className="text-emerald-300 hover:text-emerald-200 font-black uppercase tracking-wider text-[10.5px] inline-flex items-center gap-1 cursor-pointer"
          >
            <Crown className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Activate $1,490/yr White-Label Pass Now →</span>
          </button>
        </div>
      </section>

      {modalNode && typeof document !== 'undefined' ? createPortal(modalNode, document.body) : null}
    </>
  );
}

export default V10CorporateQuoteRoiSection;
