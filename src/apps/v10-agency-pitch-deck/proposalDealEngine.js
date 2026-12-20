import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../../firebase';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import { DEFAULT_AGENCY_BRAND, drawAgencyPdfHeader } from '../shared/WhiteLabelAgencyBar';
import {
  LICENSE_SCHEDULES,
  formatCurrencyAmount,
  normalizeCurrencyCode,
  normalizePitchBrief,
} from './pitchPresets';

export const PROPOSALS_COLLECTION = 'v10_agency_proposals';
const LOCAL_STORAGE_PREFIX = 'v10_agency_proposal_v2_';

function randomAlnum(len = 4) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  const buf = new Uint8Array(len);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(buf);
    for (let i = 0; i < len; i++) out += chars[buf[i] % chars.length];
  } else {
    for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function mintProposalSerialId() {
  return `V10-PROP-${randomAlnum(4)}`;
}

export function mintContractSerialId() {
  return `V10-CNTR-${randomAlnum(4)}`;
}

export function isProposalSerialId(id) {
  return /^V10-PROP-[A-Z0-9]{4,8}$/i.test(String(id || '').trim());
}

/**
 * Deterministic financial, timeline, ROI & milestone engine shared across Builder,
 * Live Client Deal Room, Firestore Contract Lock, and Vector PDF generators.
 */
export function computeProposalFinancials(brief, { forceTiers = false } = {}) {
  const safe = normalizePitchBrief(brief);
  const currency = normalizeCurrencyCode(safe.currency);
  const useTiers = forceTiers || safe.pricingMode !== 'itemized';

  const activeTier =
    safe.packages.find((p) => p.id === safe.selectedTierId) ||
    safe.packages.find((p) => p.recommended) ||
    safe.packages[1] ||
    safe.packages[0];

  const activeDeliverables = safe.deliverables.filter((d) => d.enabled);
  const activeAddons = safe.addons.filter((a) => a.enabled);

  const baseSubtotal = useTiers
    ? Number(activeTier?.basePrice) || 0
    : activeDeliverables.reduce(
        (sum, d) => sum + (Number(d.qty) || 0) * (Number(d.unitPrice) || 0),
        0
      );

  const addonsSubtotal = activeAddons.reduce((sum, a) => sum + (Number(a.price) || 0), 0);
  const subtotal = baseSubtotal + addonsSubtotal;

  const discountPct = Math.min(50, Math.max(0, Number(safe.discountPct) || 0));
  const taxPct = Math.min(35, Math.max(0, Number(safe.taxPct) || 0));
  const discount = subtotal * (discountPct / 100);
  const taxedBase = Math.max(0, subtotal - discount);
  const tax = taxedBase * (taxPct / 100);
  const grandTotal = taxedBase + tax;

  const baseDays = useTiers
    ? Number(activeTier?.timelineDays) || 14
    : activeDeliverables.reduce((sum, d) => sum + (Number(d.days) || 0), 0);
  const addonDaysDelta = activeAddons.reduce((sum, a) => sum + (Number(a.daysDelta) || 0), 0);
  const totalDays = Math.max(3, baseDays + addonDaysDelta);

  const rawMilestones = safe.milestones || [];
  const totalMilestonePct = rawMilestones.reduce((s, m) => s + (Number(m.pct) || 0), 0);
  const milestones = rawMilestones.map((m) => {
    const pct = Math.max(0, Math.min(100, Number(m.pct) || 0));
    return {
      ...m,
      pct,
      amount: grandTotal * (pct / 100),
    };
  });

  const depPct = milestones[0]?.pct ?? Math.min(100, Math.max(0, Number(safe.depositPct ?? 50)));
  const depositAmount = grandTotal * (depPct / 100);
  const balanceAmount = Math.max(0, grandTotal - depositAmount);

  const {
    monthlyVisitors = 18000,
    currentConvPct = 1.4,
    projectedLiftPct = 38,
    avgDealValue = 1450,
    traditionalCost = 34000,
    traditionalWeeks = 14,
  } = safe.roi || {};

  const baseMonthlyLeads = (monthlyVisitors * currentConvPct) / 100;
  const extraMonthlyLeads = baseMonthlyLeads * (projectedLiftPct / 100);
  const annualIncrementalRev = extraMonthlyLeads * avgDealValue * 12;
  const investment = Math.max(1, grandTotal);
  const firstYearRoiPct = Math.round(((annualIncrementalRev - investment) / investment) * 100);
  const paybackDays =
    annualIncrementalRev > 0 ? Math.max(1, Math.round((investment / annualIncrementalRev) * 365)) : 0;
  const costSavings = Math.max(0, traditionalCost - investment);
  const traditionalDays = Math.max(7, traditionalWeeks * 7);
  const speedMultiplier = (traditionalDays / Math.max(1, totalDays)).toFixed(1);

  return {
    currency,
    useTiers,
    activeTier,
    activeDeliverables,
    activeAddons,
    baseSubtotal,
    addonsSubtotal,
    subtotal,
    discountPct,
    discount,
    taxPct,
    tax,
    grandTotal,
    depPct,
    depositAmount,
    balanceAmount,
    totalDays,
    milestones,
    totalMilestonePct,
    count: useTiers
      ? (activeTier?.deliverables?.length || 0) + activeAddons.length
      : activeDeliverables.length + activeAddons.length,
    roiMetrics: {
      extraMonthlyLeads: Math.round(extraMonthlyLeads),
      annualIncrementalRev,
      firstYearRoiPct,
      paybackDays,
      costSavings,
      speedMultiplier,
    },
  };
}

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64url) {
  const pad = b64url.length % 4 === 0 ? '' : '='.repeat(4 - (b64url.length % 4));
  const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/') + pad;
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function stripHeavyBinaryForStorage(brief, agencyBrand, { forUrl = false, forFirestore = false } = {}) {
  const cleanBrief = normalizePitchBrief(brief);
  const maxUrlDataLen = forUrl ? 0 : 140000;

  const cleanLogo =
    cleanBrief.agencyLogo && cleanBrief.agencyLogo.length <= maxUrlDataLen
      ? cleanBrief.agencyLogo
      : '';

  const cleanMoodboard = (cleanBrief.moodboard || [])
    .slice(0, forUrl ? 4 : 8)
    .filter((m) => m?.url && (!forUrl || !String(m.url).startsWith('data:')))
    .map((m) => ({
      id: m.id,
      url: String(m.url).length <= 220000 ? m.url : '',
      caption: m.caption || '',
    }))
    .filter((m) => m.url);

  let cleanAttachedPdf = null;
  if (cleanBrief.attachedPdf && cleanBrief.attachedPdf.name) {
    const rawPdf = cleanBrief.attachedPdf;
    const maxPdfDataLen = forUrl ? 0 : forFirestore ? 620000 : 4500000;
    cleanAttachedPdf = {
      id: rawPdf.id || 'pdf-attached',
      name: rawPdf.name,
      title: rawPdf.title || 'Official Client Spec / Contract Annex',
      sizeBytes: Number(rawPdf.sizeBytes) || 0,
      pageCount: Number(rawPdf.pageCount) || 1,
      sha256Short: rawPdf.sha256Short || '',
      uploadedAtIso: rawPdf.uploadedAtIso || '',
      showOnProposal: rawPdf.showOnProposal !== false,
      extractedText: String(rawPdf.extractedText || '').slice(0, forUrl ? 400 : 4000),
      dataUrl:
        rawPdf.dataUrl && String(rawPdf.dataUrl).length <= maxPdfDataLen
          ? rawPdf.dataUrl
          : '',
    };
  }

  const cleanBrand = {
    ...DEFAULT_AGENCY_BRAND,
    ...(agencyBrand || {}),
    logoDataUrl:
      agencyBrand?.logoDataUrl && agencyBrand.logoDataUrl.length <= maxUrlDataLen
        ? agencyBrand.logoDataUrl
        : '',
  };

  return {
    brief: {
      ...cleanBrief,
      agencyLogo: cleanLogo,
      moodboard: cleanMoodboard,
      attachedPdf: cleanAttachedPdf,
    },
    agencyBrand: cleanBrand,
  };
}

export function encodeProposalSnapshot({ proposalId, brief, agencyBrand, isProUnlocked }) {
  try {
    const cleaned = stripHeavyBinaryForStorage(brief, agencyBrand, { forUrl: true });
    const compact = {
      v: 2,
      id: proposalId,
      pro: Boolean(isProUnlocked),
      b: cleaned.brief,
      a: cleaned.agencyBrand,
    };
    return toBase64Url(JSON.stringify(compact));
  } catch {
    return '';
  }
}

export function decodeProposalSnapshot(encoded) {
  if (!encoded) return null;
  try {
    const parsed = JSON.parse(fromBase64Url(encoded));
    if (!parsed || !parsed.b) return null;
    return {
      proposalId: parsed.id || '',
      pro: Boolean(parsed.pro),
      brief: normalizePitchBrief(parsed.b),
      agencyBrand: { ...DEFAULT_AGENCY_BRAND, ...(parsed.a || {}) },
      executedContract: parsed.c || null,
    };
  } catch {
    return null;
  }
}

function writeLocalProposalCache(proposalId, record) {
  try {
    window.localStorage.setItem(`${LOCAL_STORAGE_PREFIX}${proposalId}`, JSON.stringify(record));
  } catch {
    // Ignore storage quota errors
  }
}

function readLocalProposalCache(proposalId) {
  try {
    const raw = window.localStorage.getItem(`${LOCAL_STORAGE_PREFIX}${proposalId}`);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Publishes or updates a live shareable B2B Client Proposal under a clean V10-PROP-XXXX ID.
 * Persists to Firestore (`v10_agency_proposals`) with a compact URL hash snapshot fallback
 * so live client links work reliably even if Firestore rules block anonymous writes.
 */
export async function publishProposalLive({
  existingProposalId,
  brief,
  agencyBrand,
  executedContract = null,
  isProUnlocked = false,
}) {
  const proposalId = isProposalSerialId(existingProposalId)
    ? existingProposalId.toUpperCase()
    : isProposalSerialId(brief?.proposalRef)
      ? brief.proposalRef.toUpperCase()
      : mintProposalSerialId();

  const updatedBrief = normalizePitchBrief({ ...brief, proposalRef: proposalId });
  const cleanedLocal = stripHeavyBinaryForStorage(updatedBrief, agencyBrand, { forUrl: false, forFirestore: false });
  const cleanedFirestore = stripHeavyBinaryForStorage(updatedBrief, agencyBrand, { forUrl: false, forFirestore: true });

  const localRecord = {
    proposalId,
    status: executedContract ? 'SIGNED' : 'LIVE',
    pro: Boolean(isProUnlocked),
    brief: cleanedLocal.brief,
    agencyBrand: cleanedLocal.agencyBrand,
    executedContract: executedContract || null,
    updatedAtIso: new Date().toISOString(),
  };
  writeLocalProposalCache(proposalId, localRecord);

  let firestoreSynced = false;
  try {
    const ref = doc(db, PROPOSALS_COLLECTION, proposalId);
    await setDoc(
      ref,
      {
        proposalId,
        status: executedContract ? 'SIGNED' : 'LIVE',
        pro: Boolean(isProUnlocked),
        ownerUid: auth?.currentUser?.uid || null,
        brief: cleanedFirestore.brief,
        agencyBrand: cleanedFirestore.agencyBrand,
        executedContract: executedContract || null,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    firestoreSynced = true;
  } catch {
    firestoreSynced = false;
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://aitoolsprosmart.com';
  const activePath =
    typeof window !== 'undefined' &&
    (window.location.pathname === '/apps/b2b-proposal-studio' ||
      window.location.pathname === '/apps/agency-pitch-deck')
      ? window.location.pathname
      : '/apps/b2b-proposal-studio';
  const baseUrl = `${origin}${activePath}?proposal=${encodeURIComponent(proposalId)}`;
  const snap = encodeProposalSnapshot({
    proposalId,
    brief: updatedBrief,
    agencyBrand,
    isProUnlocked,
  });

  // Attach compact URL hash fallback so the link opens cleanly even if Firestore read is unavailable
  const liveUrl = snap && snap.length <= 6000 ? `${baseUrl}#d=${snap}` : baseUrl;

  return {
    proposalId,
    liveUrl,
    firestoreSynced,
  };
}

/**
 * Loads a live client proposal from Firestore first, then merges local cache or URL #d= snapshot fallback.
 */
export async function loadProposalLive(proposalId, hashStr = '') {
  const cleanId = String(proposalId || '').trim();
  if (!cleanId) return null;

  let remoteData = null;
  try {
    const snap = await getDoc(doc(db, PROPOSALS_COLLECTION, cleanId));
    if (snap.exists()) {
      const d = snap.data();
      remoteData = {
        proposalId: d.proposalId || cleanId,
        pro: Boolean(d.pro),
        brief: normalizePitchBrief(d.brief),
        agencyBrand: { ...DEFAULT_AGENCY_BRAND, ...(d.agencyBrand || {}) },
        executedContract: d.executedContract || null,
        source: 'firestore',
      };
    }
  } catch {
    remoteData = null;
  }

  const localData = readLocalProposalCache(cleanId);

  let hashSnap = null;
  const hashClean = String(hashStr || '').replace(/^#/, '');
  const match = hashClean.match(/(?:^|&)d=([A-Za-z0-9_-]+)/);
  if (match?.[1]) {
    hashSnap = decodeProposalSnapshot(match[1]);
  }

  if (remoteData) {
    // Prefer authoritative Firestore doc; merge local PDF binary if remote stripped a >620KB PDF, and honor newer local contract
    const mergedBrief = { ...remoteData.brief };
    if (
      mergedBrief.attachedPdf &&
      !mergedBrief.attachedPdf.dataUrl &&
      localData?.brief?.attachedPdf?.dataUrl
    ) {
      mergedBrief.attachedPdf = {
        ...mergedBrief.attachedPdf,
        dataUrl: localData.brief.attachedPdf.dataUrl,
      };
    }
    if (!remoteData.executedContract && localData?.executedContract) {
      return { ...remoteData, brief: mergedBrief, executedContract: localData.executedContract };
    }
    return { ...remoteData, brief: mergedBrief };
  }

  if (localData?.brief) {
    return {
      proposalId: cleanId,
      pro: Boolean(localData.pro),
      brief: normalizePitchBrief(localData.brief),
      agencyBrand: { ...DEFAULT_AGENCY_BRAND, ...(localData.agencyBrand || {}) },
      executedContract: localData.executedContract || null,
      source: 'local',
    };
  }

  if (hashSnap) {
    return {
      ...hashSnap,
      proposalId: cleanId,
      source: 'snapshot',
    };
  }

  return null;
}

/**
 * Mints a Contract Serial ID (V10-CNTR-XXXX), freezes proposal selections,
 * persists the executed contract + signature data URL to Firestore (with local fallback),
 * and returns the immutable executed contract record.
 */
export async function executeAndLockProposalContract({
  proposalId,
  brief,
  agencyBrand,
  signer,
  signatureDataUrl,
  isProUnlocked = false,
}) {
  const safeProposalId = isProposalSerialId(proposalId)
    ? proposalId.toUpperCase()
    : isProposalSerialId(brief?.proposalRef)
      ? brief.proposalRef.toUpperCase()
      : mintProposalSerialId();

  const contractId = mintContractSerialId();
  const executedAtUtc = new Date().toISOString();
  const fin = computeProposalFinancials(brief, { forceTiers: true });

  const executedContract = {
    status: 'SIGNED & EXECUTED',
    contractId,
    proposalId: safeProposalId,
    executedAtUtc,
    signerName: String(signer?.name || '').trim(),
    signerTitle: String(signer?.title || '').trim(),
    signerEmail: String(signer?.email || '').trim(),
    signatureDataUrl,
    selectedTierId: fin.activeTier?.id || 'pro',
    selectedTierName: fin.activeTier?.name || 'Pro',
    selectedTierBasePrice: fin.baseSubtotal,
    selectedTierTimeline: fin.activeTier?.timelineLabel || `${fin.totalDays} Business Days`,
    selectedAddons: fin.activeAddons.map((a) => ({
      id: a.id,
      title: a.title,
      price: Number(a.price) || 0,
    })),
    currency: fin.currency,
    subtotal: fin.subtotal,
    discountPct: fin.discountPct,
    discount: fin.discount,
    taxPct: fin.taxPct,
    tax: fin.tax,
    grandTotal: fin.grandTotal,
    totalDays: fin.totalDays,
    milestones: fin.milestones.map((m) => ({
      id: m.id,
      title: m.title,
      trigger: m.trigger,
      pct: m.pct,
      amount: m.amount,
    })),
  };

  const lockedBrief = normalizePitchBrief({ ...brief, proposalRef: safeProposalId });
  const cleanedLocal = stripHeavyBinaryForStorage(lockedBrief, agencyBrand, { forUrl: false, forFirestore: false });
  const cleanedFirestore = stripHeavyBinaryForStorage(lockedBrief, agencyBrand, { forUrl: false, forFirestore: true });

  writeLocalProposalCache(safeProposalId, {
    proposalId: safeProposalId,
    status: 'SIGNED',
    pro: Boolean(isProUnlocked),
    brief: cleanedLocal.brief,
    agencyBrand: cleanedLocal.agencyBrand,
    executedContract,
    updatedAtIso: executedAtUtc,
  });

  let firestoreSynced = false;
  try {
    const ref = doc(db, PROPOSALS_COLLECTION, safeProposalId);
    await setDoc(
      ref,
      {
        proposalId: safeProposalId,
        status: 'SIGNED',
        pro: Boolean(isProUnlocked),
        brief: cleanedFirestore.brief,
        agencyBrand: cleanedFirestore.agencyBrand,
        executedContract,
        executedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    firestoreSynced = true;
  } catch {
    firestoreSynced = false;
  }

  return { executedContract, firestoreSynced };
}

/**
 * Generates an official multi-page Executed B2B Commercial Contract & Pro-Forma Invoice PDF
 * with White-Label Agency header, Contract Serial ID, UTC timestamp, chosen tier, add-ons,
 * itemized multi-currency invoice math, milestone schedule, IP clauses, and the actual
 * drawn handwritten client signature embedded directly in the execution block.
 */
export async function exportExecutedContractPdf({
  brief,
  agencyBrand,
  executedContract,
  isProUnlocked = false,
}) {
  const safeBrief = normalizePitchBrief(brief);
  const fin = computeProposalFinancials(safeBrief, { forceTiers: true });
  const cur = executedContract?.currency || fin.currency;
  const fmt = (n) => formatCurrencyAmount(n, cur, { pdfSafe: true });

  const effectiveBrand = {
    ...DEFAULT_AGENCY_BRAND,
    ...(agencyBrand || {}),
    enabled: agencyBrand?.enabled !== false,
    agencyName: agencyBrand?.agencyName || safeBrief.agencyName || DEFAULT_AGENCY_BRAND.agencyName,
    tagline: agencyBrand?.tagline || safeBrief.agencyTagline || DEFAULT_AGENCY_BRAND.tagline,
    email: agencyBrand?.email || safeBrief.agencyEmail || DEFAULT_AGENCY_BRAND.email,
    website: agencyBrand?.website || safeBrief.agencyWebsite || DEFAULT_AGENCY_BRAND.website,
    accentColor: agencyBrand?.accentColor || safeBrief.accentColor || '#D4AF37',
    logoDataUrl: agencyBrand?.logoDataUrl || safeBrief.agencyLogo || '',
  };

  const accent = effectiveBrand.accentColor || '#D4AF37';
  const contractId = executedContract?.contractId || mintContractSerialId();
  const proposalId = executedContract?.proposalId || safeBrief.proposalRef || 'V10-PROP-2026';
  const executedAtUtc = executedContract?.executedAtUtc || new Date().toISOString();
  const licenseFallback = LICENSE_SCHEDULES[safeBrief.licenseTier] || LICENSE_SCHEDULES.whitelabel;
  const licenseObj = {
    title: safeBrief.licenseTitle || licenseFallback.title,
    clauses:
      Array.isArray(safeBrief.licenseClauses) && safeBrief.licenseClauses.length > 0
        ? safeBrief.licenseClauses
        : licenseFallback.clauses,
  };

  const logoJpeg = effectiveBrand.logoDataUrl
    ? await imageUrlToPdfJpeg(effectiveBrand.logoDataUrl, 240, 240, 0.9)
    : null;
  const sigJpeg = executedContract?.signatureDataUrl
    ? await imageUrlToPdfJpeg(executedContract.signatureDataUrl, 520, 190, 0.92)
    : null;

  const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#FFFFFF' });

  // ── PAGE 1: EXECUTED CONTRACT HEADER + PRO-FORMA INVOICE + MILESTONES ─────
  drawAgencyPdfHeader(pdf, effectiveBrand, {
    title: 'EXECUTED B2B CONTRACT & PRO-FORMA INVOICE',
    subtitle: `PROPOSAL: ${proposalId}  |  CURRENCY: ${cur}`,
    docRef: `CONTRACT: ${contractId}`,
    logoJpeg,
    isProUnlocked,
  });

  // Executed Verification Banner
  pdf.rect(40, 108, 515, 40, { fill: '#ECFDF5', stroke: '#10B981', lineWidth: 1.0 });
  pdf.rect(40, 108, 6, 40, { fill: '#059669' });
  pdf.text('STATUS: SIGNED & EXECUTED (BINDING COMMERCIAL AGREEMENT)', 56, 124, {
    size: 9,
    font: 'F2',
    color: '#065F46',
  });
  pdf.text(
    `CONTRACT SERIAL: ${contractId}   |   PROPOSAL: ${proposalId}   |   UTC EXECUTED: ${executedAtUtc}`,
    56,
    139,
    { size: 7.5, font: 'F1', color: '#047857' }
  );

  // Parties Cards (Agency vs Client)
  pdf.rect(40, 160, 250, 74, { fill: '#F8FAFC', stroke: '#CBD5E1', lineWidth: 0.7 });
  pdf.text('ISSUING AGENCY / PROVIDER', 50, 176, { size: 7.5, font: 'F2', color: accent });
  pdf.text(effectiveBrand.agencyName.toUpperCase(), 50, 192, { size: 10, font: 'F2', color: '#0F172A' });
  pdf.text(effectiveBrand.tagline, 50, 206, { size: 7.8, font: 'F1', color: '#475569' });
  pdf.text(`${effectiveBrand.email}  |  ${effectiveBrand.website || ''}`, 50, 220, {
    size: 7.5,
    font: 'F1',
    color: '#64748B',
  });

  pdf.rect(305, 160, 250, 74, { fill: '#F8FAFC', stroke: '#CBD5E1', lineWidth: 0.7 });
  pdf.text('CLIENT ORGANIZATION / SIGNATORY', 315, 176, { size: 7.5, font: 'F2', color: accent });
  pdf.text(safeBrief.clientCompany || 'Client Organization', 315, 192, {
    size: 10,
    font: 'F2',
    color: '#0F172A',
  });
  pdf.text(
    `${executedContract?.signerName || safeBrief.clientContact}${executedContract?.signerTitle ? ` — ${executedContract.signerTitle}` : ''}`,
    315,
    206,
    { size: 8, font: 'F1', color: '#334155' }
  );
  pdf.text(executedContract?.signerEmail || safeBrief.clientEmail || 'Authorized Signatory', 315, 220, {
    size: 7.5,
    font: 'F1',
    color: '#64748B',
  });

  // Engagement Title
  pdf.text('ENGAGEMENT & COMMERCIAL SCHEDULE', 40, 254, { size: 8, font: 'F2', color: '#64748B' });
  pdf.text(safeBrief.projectTitle || 'Executive B2B Engagement', 40, 270, {
    size: 12.5,
    font: 'F4',
    color: '#0F172A',
  });

  // Pro-Forma Invoice Table
  let ty = 286;
  pdf.rect(40, ty, 515, 24, { fill: '#0D1119' });
  pdf.text('PACKAGE TIER / SELECTED ADD-ON', 50, ty + 15, { size: 8.2, font: 'F2', color: '#FFFFFF' });
  pdf.text('CATEGORY', 360, ty + 15, { size: 8.2, font: 'F2', color: '#FFFFFF' });
  pdf.text('AMOUNT', 544, ty + 15, { size: 8.2, font: 'F2', color: '#FFFFFF', align: 'right' });
  ty += 24;

  // Chosen Tier Row
  const tierName = executedContract?.selectedTierName || fin.activeTier?.name || 'Pro';
  const tierPrice = executedContract?.selectedTierBasePrice ?? fin.baseSubtotal;
  const tierTimeline = executedContract?.selectedTierTimeline || `${fin.totalDays} Business Days`;
  pdf.rect(40, ty, 515, 42, { fill: '#FFFBEB', stroke: accent, lineWidth: 0.8 });
  pdf.text(`${tierName.toUpperCase()} PACKAGE TIER`, 50, ty + 16, { size: 10, font: 'F2', color: '#0F172A' });
  pdf.text(
    `Selected Executive Package  |  Estimated Delivery: ${tierTimeline}`,
    50,
    ty + 31,
    { size: 8, font: 'F1', color: '#475569' }
  );
  pdf.text('BASE TIER', 360, ty + 23, { size: 8, font: 'F2', color: '#92400E' });
  pdf.text(fmt(tierPrice), 544, ty + 24, { size: 10.5, font: 'F2', color: '#0F172A', align: 'right' });
  ty += 46;

  // Selected Add-Ons Rows
  const chosenAddons = executedContract?.selectedAddons || fin.activeAddons;
  if (chosenAddons.length > 0) {
    for (const addon of chosenAddons) {
      pdf.rect(40, ty, 515, 28, { fill: '#F8FAFC', stroke: '#E2E8F0', lineWidth: 0.6 });
      pdf.text(`+ ${addon.title}`, 50, ty + 17, { size: 8.8, font: 'F2', color: '#1E293B' });
      pdf.text('ADD-ON', 360, ty + 17, { size: 7.8, font: 'F1', color: '#64748B' });
      pdf.text(fmt(addon.price), 544, ty + 17, { size: 9.2, font: 'F2', color: '#0F172A', align: 'right' });
      ty += 30;
    }
  } else {
    pdf.rect(40, ty, 515, 24, { fill: '#F8FAFC', stroke: '#E2E8F0', lineWidth: 0.5 });
    pdf.text('No optional add-ons selected — Core Package Scope only.', 50, ty + 15, {
      size: 8,
      font: 'F1',
      color: '#64748B',
    });
    ty += 28;
  }

  // Financial Summary Box (Right) + Invoice Payment Info (Left)
  ty += 10;
  const subVal = executedContract?.subtotal ?? fin.subtotal;
  const discPct = executedContract?.discountPct ?? fin.discountPct;
  const discVal = executedContract?.discount ?? fin.discount;
  const taxPct = executedContract?.taxPct ?? fin.taxPct;
  const taxVal = executedContract?.tax ?? fin.tax;
  const grandVal = executedContract?.grandTotal ?? fin.grandTotal;

  pdf.rect(40, ty, 248, 96, { fill: '#F8FAFC', stroke: '#CBD5E1', lineWidth: 0.6 });
  pdf.text('PRO-FORMA INVOICE DETAILS', 50, ty + 18, { size: 8, font: 'F2', color: '#0F172A' });
  pdf.text(`Invoice Ref: INV-${contractId.replace(/^V10-CNTR-/, '')}`, 50, ty + 35, {
    size: 8.2,
    font: 'F1',
    color: '#334155',
  });
  pdf.text(`Settlement Currency: ${cur}`, 50, ty + 50, { size: 8.2, font: 'F1', color: '#334155' });
  pdf.text(`Delivery Timeline: ${executedContract?.totalDays || fin.totalDays} Business Days`, 50, ty + 65, {
    size: 8.2,
    font: 'F1',
    color: '#334155',
  });
  pdf.text(`Remittance Contact: ${effectiveBrand.email}`, 50, ty + 80, {
    size: 7.8,
    font: 'F1',
    color: '#475569',
  });

  pdf.rect(305, ty, 250, 96, { fill: '#0D1119' });
  pdf.rect(305, ty, 250, 3, { fill: accent });
  pdf.text('SUBTOTAL', 318, ty + 22, { size: 8, font: 'F1', color: '#94A3B8' });
  pdf.text(fmt(subVal), 542, ty + 22, { size: 9, font: 'F2', color: '#FFFFFF', align: 'right' });

  pdf.text(`DISCOUNT (${discPct}%)`, 318, ty + 38, { size: 8, font: 'F1', color: '#94A3B8' });
  pdf.text(discVal > 0 ? `-${fmt(discVal)}` : fmt(0), 542, ty + 38, {
    size: 9,
    font: 'F2',
    color: discVal > 0 ? '#34D399' : '#CBD5E1',
    align: 'right',
  });

  pdf.text(`TAX / VAT (${taxPct}%)`, 318, ty + 54, { size: 8, font: 'F1', color: '#94A3B8' });
  pdf.text(taxVal > 0 ? `+${fmt(taxVal)}` : fmt(0), 542, ty + 54, {
    size: 9,
    font: 'F2',
    color: '#FFFFFF',
    align: 'right',
  });

  pdf.line(318, ty + 64, 542, ty + 64, { stroke: '#334155', lineWidth: 0.7 });
  pdf.text('GRAND TOTAL', 318, ty + 84, { size: 9.5, font: 'F2', color: accent });
  pdf.text(fmt(grandVal), 542, ty + 84, { size: 13.5, font: 'F2', color: accent, align: 'right' });

  // Milestone Payment Schedule Table
  ty += 116;
  pdf.text('DELIVERY MILESTONES & PAYMENT SCHEDULE', 40, ty, { size: 8.5, font: 'F2', color: '#0F172A' });
  ty += 10;
  pdf.rect(40, ty, 515, 22, { fill: '#1E293B' });
  pdf.text('MILESTONE & PAYMENT TRIGGER', 50, ty + 14, { size: 7.8, font: 'F2', color: '#FFFFFF' });
  pdf.text('SPLIT', 432, ty + 14, { size: 7.8, font: 'F2', color: '#FFFFFF', align: 'right' });
  pdf.text('DUE AMOUNT', 544, ty + 14, { size: 7.8, font: 'F2', color: '#FFFFFF', align: 'right' });
  ty += 22;

  const msList = executedContract?.milestones || fin.milestones;
  msList.forEach((m, idx) => {
    pdf.rect(40, ty, 515, 34, { fill: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC', stroke: '#E2E8F0', lineWidth: 0.5 });
    pdf.text(`${idx + 1}. ${m.title}`, 50, ty + 13, { size: 8.8, font: 'F2', color: '#0F172A' });
    pdf.text(m.trigger || '', 50, ty + 25, { size: 7.5, font: 'F1', color: '#64748B' });
    pdf.text(`${m.pct}%`, 432, ty + 20, { size: 8.8, font: 'F2', color: '#334155', align: 'right' });
    pdf.text(fmt(m.amount), 544, ty + 20, { size: 9.2, font: 'F2', color: '#0F172A', align: 'right' });
    ty += 34;
  });

  if (!isProUnlocked) {
    pdf.rect(40, 760, 515, 24, { fill: '#FEF3C7', stroke: '#F59E0B', lineWidth: 0.8 });
    pdf.text(
      'SPECIMEN DEMO WATERMARK — UNLOCK PRO / WHITE-LABEL PASS FOR UNWATERMARKED EXECUTED CONTRACTS',
      297.6,
      775,
      { size: 7.5, font: 'F2', color: '#92400E', align: 'center' }
    );
  }

  // ── PAGE 2: DELIVERABLES SCOPE, IP CLAUSES & EMBEDDED E-SIGNATURE BLOCK ───
  pdf.addPage('#FFFFFF');
  drawAgencyPdfHeader(pdf, effectiveBrand, {
    title: 'SCOPE OF DELIVERABLES, IP LICENSE & ELECTRONIC EXECUTION',
    subtitle: `CONTRACT SERIAL: ${contractId}`,
    docRef: `PROPOSAL: ${proposalId}`,
    logoJpeg,
    isProUnlocked,
  });

  // Included Deliverables Scope
  let y2 = 114;
  pdf.text(`INCLUDED DELIVERABLES — ${tierName.toUpperCase()} PACKAGE`, 40, y2, {
    size: 9,
    font: 'F2',
    color: '#0F172A',
  });
  y2 += 12;

  const tierDeliverables = fin.activeTier?.deliverables || [];
  pdf.rect(40, y2, 515, Math.max(82, tierDeliverables.length * 19 + 22), {
    fill: '#F8FAFC',
    stroke: '#CBD5E1',
    lineWidth: 0.7,
  });
  let dy = y2 + 18;
  tierDeliverables.forEach((line, idx) => {
    dy = pdf.paragraph(`${idx + 1}. ${line}`, 52, dy, {
      size: 8.6,
      leading: 12.5,
      maxChars: 88,
      font: 'F1',
      color: '#1E293B',
    }) + 5;
  });

  // Commercial License & Legal Clauses
  y2 = Math.max(y2 + tierDeliverables.length * 19 + 38, dy + 16);
  pdf.rect(40, y2, 515, 24, { fill: '#0D1119' });
  pdf.text(`COMMERCIAL LICENSE & IP TERMS — ${licenseObj.title.toUpperCase()}`, 50, y2 + 15, {
    size: 8.2,
    font: 'F2',
    color: accent,
  });
  const clausesBoxY = y2 + 24;
  const clausesBoxH = Math.max(150, licenseObj.clauses.length * 26 + 56);
  pdf.rect(40, clausesBoxY, 515, clausesBoxH, { fill: '#FFFFFF', stroke: accent, lineWidth: 0.9 });
  let cy = clausesBoxY + 18;
  licenseObj.clauses.forEach((clause, idx) => {
    cy = pdf.paragraph(`${idx + 1}. ${clause}`, 52, cy, {
      size: 8.5,
      leading: 12.5,
      maxChars: 88,
      font: 'F1',
      color: '#1F2937',
    }) + 5;
  });
  pdf.paragraph(
    `${licenseObj.clauses.length + 1}. Electronic Signature Binding Clause: By affixing the handwritten electronic signature below, Client authorizes immediate production initiation under the chosen package tier, add-ons, and milestone schedule above.`,
    52,
    cy + 2,
    { size: 8.2, leading: 11.5, maxChars: 88, font: 'F2', color: '#0F172A' }
  );

  // Electronic Execution & Embedded Handwritten Signature Block
  const sigBlockY = Math.max(clausesBoxY + clausesBoxH + 22, 470);
  pdf.rect(40, sigBlockY, 515, 24, { fill: '#064E3B' });
  pdf.text('BINDING ELECTRONIC SIGNATURE & EXECUTION RECORD', 50, sigBlockY + 15, {
    size: 8.5,
    font: 'F2',
    color: '#A7F3D0',
  });

  // Left: Agency Counter-Authorization
  const boxY = sigBlockY + 24;
  const boxH = 216;
  pdf.rect(40, boxY, 248, boxH, { fill: '#F8FAFC', stroke: '#CBD5E1', lineWidth: 0.7 });
  pdf.text('AUTHORIZED BY ISSUING AGENCY', 52, boxY + 20, { size: 8, font: 'F2', color: '#475569' });
  pdf.text(effectiveBrand.agencyName.toUpperCase(), 52, boxY + 42, { size: 10.5, font: 'F2', color: '#0F172A' });
  pdf.text(effectiveBrand.tagline, 52, boxY + 58, { size: 8, font: 'F1', color: '#475569' });
  pdf.text(`Contact: ${effectiveBrand.email}`, 52, boxY + 74, { size: 8, font: 'F1', color: '#334155' });
  pdf.rect(52, boxY + 104, 224, 52, { fill: '#ECFDF5', stroke: '#10B981', lineWidth: 0.7 });
  pdf.text('COUNTER-ISSUED & VERIFIED', 64, boxY + 124, { size: 8.5, font: 'F2', color: '#065F46' });
  pdf.text(`Proposal Ref: ${proposalId}`, 64, boxY + 140, { size: 7.8, font: 'F1', color: '#047857' });
  pdf.text(`Valid Until: ${safeBrief.validUntil}`, 52, boxY + 178, { size: 7.8, font: 'F1', color: '#64748B' });
  pdf.text(`Agreement Total: ${fmt(grandVal)}`, 52, boxY + 194, { size: 8.5, font: 'F2', color: '#0F172A' });

  // Right: Client Drawn Handwritten Signature + Metadata
  pdf.rect(300, boxY, 255, boxH, { fill: '#FFFFFF', stroke: '#059669', lineWidth: 1.1 });
  pdf.text('EXECUTED BY CLIENT SIGNATORY', 312, boxY + 20, { size: 8, font: 'F2', color: '#065F46' });

  // Drawn signature frame
  pdf.rect(312, boxY + 30, 231, 86, { fill: '#FFFFFF', stroke: '#CBD5E1', lineWidth: 0.7 });
  if (sigJpeg) {
    const pad = 6;
    const maxW = 231 - pad * 2;
    const maxH = 86 - pad * 2;
    const scale = Math.min(maxW / sigJpeg.width, maxH / sigJpeg.height);
    const dw = sigJpeg.width * scale;
    const dh = sigJpeg.height * scale;
    pdf.addJpegImage(
      sigJpeg,
      312 + (231 - dw) / 2,
      boxY + 30 + (86 - dh) / 2,
      dw,
      dh
    );
  } else {
    pdf.text('ELECTRONICALLY SIGNED', 427, boxY + 76, {
      size: 10,
      font: 'F4',
      color: '#0F172A',
      align: 'center',
    });
  }

  pdf.line(312, boxY + 122, 543, boxY + 122, { stroke: '#94A3B8', lineWidth: 0.7 });
  pdf.text(`Signer: ${executedContract?.signerName || safeBrief.clientContact}`, 312, boxY + 138, {
    size: 8.8,
    font: 'F2',
    color: '#0F172A',
  });
  pdf.text(
    `Title: ${executedContract?.signerTitle || 'Authorized Representative'}  (${safeBrief.clientCompany})`,
    312,
    boxY + 154,
    { size: 7.8, font: 'F1', color: '#334155' }
  );
  pdf.text(`Email: ${executedContract?.signerEmail || safeBrief.clientEmail || 'N/A'}`, 312, boxY + 169, {
    size: 7.8,
    font: 'F1',
    color: '#334155',
  });
  pdf.text(`Contract Serial: ${contractId}`, 312, boxY + 185, {
    size: 7.8,
    font: 'F2',
    color: '#065F46',
  });
  pdf.text(`UTC Executed: ${executedAtUtc}`, 312, boxY + 200, {
    size: 7.4,
    font: 'F1',
    color: '#475569',
  });

  if (!isProUnlocked) {
    pdf.rect(40, 760, 515, 24, { fill: '#FEF3C7', stroke: '#F59E0B', lineWidth: 0.8 });
    pdf.text(
      'SPECIMEN DEMO WATERMARK — UNLOCK PRO / WHITE-LABEL PASS FOR UNWATERMARKED EXECUTED CONTRACTS',
      297.6,
      775,
      { size: 7.5, font: 'F2', color: '#92400E', align: 'center' }
    );
  }

  const blob = pdf.buildBlob();
  triggerDownload(blob, `${contractId}-${proposalId}-Executed-Contract-Invoice.pdf`);
  return { contractId, proposalId, sizeKb: Math.round(blob.size / 1024) };
}
