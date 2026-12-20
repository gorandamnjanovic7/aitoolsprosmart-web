import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, Check, CheckCircle2, ClipboardCopy, FileJson, FilePlus2,
  FileSignature, FileText, FolderOpen, Plus, RotateCcw, Scale, ShieldAlert,
  ShieldCheck, Sparkles, Trash2, TrendingUp, X
} from 'lucide-react';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload, wrapText } from '../shared/vectorPdf';
import {
  DEFAULT_AGENCY_BRAND,
  WhiteLabelAgencyBar,
  drawAgencyPdfHeader,
} from '../shared/WhiteLabelAgencyBar';
import {
  COMMERCIAL_MULTIPLIERS,
  CURRENCIES,
  CURRENCY_LIST,
  DEFAULT_CLAUSES,
  DEFAULT_PRESET,
  LEGAL_CLAUSES,
  SOW_B2B_PRESETS,
  createBlankSowState,
} from './sowPresets';

const STORAGE_KEY = 'v10_sow_profit_architect_state_v2';
const SAFE_MIN_MARGIN_PCT = 45;
const MAX_TARGET_MARGIN_PCT = 95;

function safeNonNeg(val) {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return 0;
  return n;
}

function clamp(val, min, max) {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function fmtMoney(amount, currencyCode = 'USD') {
  const cur = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const raw = Number(amount || 0);
  const safe = Number.isFinite(raw) ? Math.round(raw) : 0;
  const sign = safe < 0 ? '-' : '';
  const abs = Math.abs(safe);
  return `${sign}${cur.symbol}${abs.toLocaleString('en-US')}`;
}

function fmtSignedMoney(amount, currencyCode = 'USD') {
  const raw = Number(amount || 0);
  const safe = Number.isFinite(raw) ? Math.round(raw) : 0;
  if (safe > 0) return `+${fmtMoney(safe, currencyCode)}`;
  return fmtMoney(safe, currencyCode);
}

function getCurrencyUnitSymbol(currencyCode = 'USD') {
  const cur = CURRENCIES[currencyCode] || CURRENCIES.USD;
  return cur.symbol.trim();
}

function sanitizeRoles(rawRoles) {
  if (!Array.isArray(rawRoles)) return [];
  return rawRoles.map((r, idx) => ({
    id: r?.id ? String(r.id) : `r-${idx + 1}`,
    role: String(r?.role ?? ''),
    hours: safeNonNeg(r?.hours),
    internalCost: safeNonNeg(r?.internalCost),
  }));
}

function sanitizeMilestones(rawMilestones) {
  if (!Array.isArray(rawMilestones) || rawMilestones.length === 0) {
    return DEFAULT_PRESET.state.milestones.map((m) => ({ ...m }));
  }
  return rawMilestones.map((m, idx) => ({
    id: m?.id ? String(m.id) : `m-${idx + 1}`,
    label: String(m?.label ?? `Milestone ${idx + 1}`),
    pct: clamp(m?.pct, 0, 100),
    trigger: String(m?.trigger ?? ''),
  }));
}

function sanitizeContract(raw, fallback = DEFAULT_PRESET.state.contract) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const validCurrency = CURRENCIES[src.currency] ? src.currency : fallback.currency || 'USD';
  return {
    sowNumber: String(src.sowNumber ?? fallback.sowNumber ?? 'SOW-2026-001'),
    projectTitle: String(src.projectTitle ?? fallback.projectTitle ?? ''),
    clientCompany: String(src.clientCompany ?? fallback.clientCompany ?? ''),
    clientSignatory: String(src.clientSignatory ?? fallback.clientSignatory ?? ''),
    clientAddress: String(src.clientAddress ?? fallback.clientAddress ?? ''),
    agencySignatory: String(src.agencySignatory ?? fallback.agencySignatory ?? ''),
    jurisdiction: String(src.jurisdiction ?? fallback.jurisdiction ?? ''),
    currency: validCurrency,
    startDate: String(src.startDate ?? fallback.startDate ?? new Date().toISOString().slice(0, 10)),
    deliveryWeeks: Math.round(clamp(src.deliveryWeeks ?? fallback.deliveryWeeks ?? 8, 1, 104)),
    overheadPct: Math.round(clamp(src.overheadPct ?? fallback.overheadPct ?? 22, 0, 100)),
    targetMarginPct: Math.round(clamp(src.targetMarginPct ?? fallback.targetMarginPct ?? 58, 0, MAX_TARGET_MARGIN_PCT)),
    customQuoteOverride: Math.round(safeNonNeg(src.customQuoteOverride ?? fallback.customQuoteOverride ?? 0)),
    deliverablesSummary: String(src.deliverablesSummary ?? fallback.deliverablesSummary ?? ''),
  };
}

function sanitizeMultipliers(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    rush: Boolean(src.rush),
    ipBuyout: Boolean(src.ipBuyout),
    sourceFiles: Boolean(src.sourceFiles),
    exclusivity: Boolean(src.exclusivity),
  };
}

function sanitizeClauses(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const out = {};
  for (const c of LEGAL_CLAUSES) {
    out[c.id] = c.id in src ? Boolean(src[c.id]) : Boolean(DEFAULT_CLAUSES[c.id]);
  }
  return out;
}

function loadPersistedState() {
  const fallback = {
    activePresetId: DEFAULT_PRESET.id,
    brand: { ...DEFAULT_PRESET.state.brand },
    contract: sanitizeContract(DEFAULT_PRESET.state.contract),
    roles: sanitizeRoles(DEFAULT_PRESET.state.roles),
    multipliers: sanitizeMultipliers(DEFAULT_PRESET.state.multipliers),
    milestones: sanitizeMilestones(DEFAULT_PRESET.state.milestones),
    clauses: sanitizeClauses(DEFAULT_PRESET.state.clauses),
  };

  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    return {
      activePresetId: typeof parsed.activePresetId === 'string' ? parsed.activePresetId : DEFAULT_PRESET.id,
      brand: parsed.brand && typeof parsed.brand === 'object'
        ? { ...DEFAULT_AGENCY_BRAND, ...parsed.brand }
        : fallback.brand,
      contract: sanitizeContract(parsed.contract, fallback.contract),
      roles: Array.isArray(parsed.roles) ? sanitizeRoles(parsed.roles) : fallback.roles,
      multipliers: parsed.multipliers ? sanitizeMultipliers(parsed.multipliers) : fallback.multipliers,
      milestones: Array.isArray(parsed.milestones) ? sanitizeMilestones(parsed.milestones) : fallback.milestones,
      clauses: parsed.clauses ? sanitizeClauses(parsed.clauses) : fallback.clauses,
    };
  } catch {
    return fallback;
  }
}

export default function SowProfitArchitectStudio({ isProUnlocked, isAdmin, openLicenseModal }) {
  const initialState = useMemo(() => loadPersistedState(), []);

  const [activePresetId, setActivePresetId] = useState(initialState.activePresetId);
  const [brand, setBrand] = useState(initialState.brand);
  const [contract, setContract] = useState(initialState.contract);
  const [roles, setRoles] = useState(initialState.roles);
  const [multipliers, setMultipliers] = useState(initialState.multipliers);
  const [milestones, setMilestones] = useState(initialState.milestones);
  const [clauses, setClauses] = useState(initialState.clauses);

  const [exporting, setExporting] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [toast, setToast] = useState('');
  const jsonInputRef = useRef(null);

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3800);
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          schema: 'v10-sow-profit-architect-v2',
          activePresetId,
          brand,
          contract,
          roles,
          multipliers,
          milestones,
          clauses,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [activePresetId, brand, contract, roles, multipliers, milestones, clauses]);

  const economics = useMemo(() => {
    const totalHours = roles.reduce((s, r) => s + safeNonNeg(r.hours), 0);
    const directLaborCost = roles.reduce(
      (s, r) => s + safeNonNeg(r.hours) * safeNonNeg(r.internalCost),
      0
    );
    const overheadPct = clamp(contract.overheadPct, 0, 100);
    const overheadCost = directLaborCost * (overheadPct / 100);
    const loadedCost = directLaborCost + overheadCost;
    const loadedCostRounded = Math.round(loadedCost);

    const targetMarginPct = clamp(contract.targetMarginPct, 0, MAX_TARGET_MARGIN_PCT);
    const targetMarginRatio = targetMarginPct / 100;
    const rawBaseFee = loadedCost > 0 ? loadedCost / (1 - targetMarginRatio) : 0;
    const baseFee = Math.round(rawBaseFee);

    const activeMults = COMMERCIAL_MULTIPLIERS.filter((m) => Boolean(multipliers[m.id])).map((m) => ({
      ...m,
      amount: Math.round(baseFee * (m.pct / 100)),
    }));
    const multiplierPctTotal = activeMults.reduce((s, m) => s + m.pct, 0);
    const multiplierValue = activeMults.reduce((s, m) => s + m.amount, 0);
    const recommendedTotal = baseFee + multiplierValue;

    const manualOverride = Math.round(safeNonNeg(contract.customQuoteOverride));
    const isManualOverride = manualOverride > 0;
    const finalPrice = isManualOverride ? manualOverride : recommendedTotal;

    const netProfitExact = finalPrice - loadedCost;
    const netProfit = finalPrice - loadedCostRounded;
    const actualMarginPct =
      finalPrice > 0
        ? (netProfitExact / finalPrice) * 100
        : loadedCost > 0
          ? -100
          : 0;
    const effectiveHourlyRate = totalHours > 0 ? finalPrice / totalHours : 0;

    const safeTargetMarginPct = Math.max(SAFE_MIN_MARGIN_PCT, targetMarginPct);
    const minQuoteForSafeTarget =
      loadedCost > 0 ? Math.ceil(loadedCost / (1 - safeTargetMarginPct / 100)) : 0;
    const marginShortfallPct = Math.max(0, safeTargetMarginPct - actualMarginPct);
    const revenueShortfall = Math.max(0, minQuoteForSafeTarget - finalPrice);

    let guardStatus = 'passed';
    if (loadedCost <= 0 && finalPrice <= 0) {
      guardStatus = 'blank';
    } else if (loadedCost > 0 && finalPrice <= loadedCost) {
      guardStatus = 'loss';
    } else if (loadedCost > 0 && actualMarginPct < safeTargetMarginPct) {
      guardStatus = 'warning';
    }

    return {
      totalHours,
      directLaborCost,
      overheadPct,
      overheadCost,
      loadedCost,
      loadedCostRounded,
      targetMarginPct,
      safeTargetMarginPct,
      baseFee,
      activeMults,
      multiplierPctTotal,
      multiplierValue,
      recommendedTotal,
      manualOverride,
      isManualOverride,
      finalPrice,
      netProfit,
      actualMarginPct,
      effectiveHourlyRate,
      minQuoteForSafeTarget,
      marginShortfallPct,
      revenueShortfall,
      guardStatus,
    };
  }, [roles, contract.overheadPct, contract.targetMarginPct, contract.customQuoteOverride, multipliers]);

  // Exact reconciled milestone calculation: last active milestone (pct > 0) absorbs any rounding delta
  const milestoneData = useMemo(() => {
    const pctSum = Math.round(milestones.reduce((s, m) => s + safeNonNeg(m.pct), 0) * 100) / 100;
    const isValid = milestones.length > 0 && Math.abs(pctSum - 100) < 0.001;

    let lastActiveIdx = -1;
    for (let i = milestones.length - 1; i >= 0; i -= 1) {
      if (safeNonNeg(milestones[i].pct) > 0) {
        lastActiveIdx = i;
        break;
      }
    }

    let runningSum = 0;
    const rows = milestones.map((m, idx) => {
      const pct = safeNonNeg(m.pct);
      let amount = 0;
      if (isValid && lastActiveIdx !== -1) {
        if (idx === lastActiveIdx) {
          amount = Math.max(0, economics.finalPrice - runningSum);
        } else if (pct > 0) {
          amount = Math.round((economics.finalPrice * pct) / 100);
          runningSum += amount;
        }
      } else {
        amount = Math.round((economics.finalPrice * pct) / 100);
      }
      return {
        ...m,
        pct,
        amount,
      };
    });

    const amountSum = rows.reduce((s, r) => s + r.amount, 0);
    return {
      rows,
      pctSum,
      isValid,
      amountSum,
      deltaPct: Math.round((pctSum - 100) * 100) / 100,
    };
  }, [milestones, economics.finalPrice]);

  const handleApplyPreset = (preset) => {
    setActivePresetId(preset.id);
    setBrand((prev) => ({
      ...preset.state.brand,
      // Preserve custom uploaded agency logo/name if user already configured custom brand
      ...(prev?.logoDataUrl ? { logoDataUrl: prev.logoDataUrl } : {}),
    }));
    setContract(sanitizeContract(preset.state.contract));
    setRoles(sanitizeRoles(preset.state.roles));
    setMultipliers(sanitizeMultipliers(preset.state.multipliers));
    setMilestones(sanitizeMilestones(preset.state.milestones));
    setClauses(sanitizeClauses(preset.state.clauses));
    notify(`Loaded Preset: ${preset.shortLabel}`);
  };

  const handleStartBlank = () => {
    const blank = createBlankSowState(brand);
    setActivePresetId('blank');
    setContract(sanitizeContract(blank.contract, blank.contract));
    setRoles(blank.roles);
    setMultipliers(blank.multipliers);
    setMilestones(blank.milestones);
    setClauses(blank.clauses);
    notify('Started Blank SOW — add team roles or set a fixed quote to begin');
  };

  const handleAutoBalanceMilestones = () => {
    setMilestones((prev) => {
      if (!prev.length) {
        return [{ id: `m-${Date.now()}`, label: 'Milestone 1 — Full Project Payment', pct: 100, trigger: 'Upon SOW countersignature' }];
      }
      const total = prev.reduce((s, m) => s + safeNonNeg(m.pct), 0);
      if (total <= 0) {
        const base = Math.floor(100 / prev.length);
        let remainder = 100 - base * prev.length;
        return prev.map((m) => {
          const add = remainder > 0 ? 1 : 0;
          if (remainder > 0) remainder -= 1;
          return { ...m, pct: base + add };
        });
      }

      const activeIndices = prev
        .map((m, idx) => (safeNonNeg(m.pct) > 0 ? idx : -1))
        .filter((idx) => idx !== -1);
      const lastActive = activeIndices[activeIndices.length - 1];

      const scaled = prev.map((m) => {
        const p = safeNonNeg(m.pct);
        return p > 0 ? Math.max(1, Math.round((p / total) * 100)) : 0;
      });

      const currentSum = scaled.reduce((s, v) => s + v, 0);
      const diff = 100 - currentSum;
      if (diff !== 0 && lastActive !== undefined) {
        if (scaled[lastActive] + diff >= 1) {
          scaled[lastActive] += diff;
        } else {
          // Adjust largest milestone if lastActive would drop below 1%
          let largestIdx = activeIndices[0];
          for (const idx of activeIndices) {
            if (scaled[idx] > scaled[largestIdx]) largestIdx = idx;
          }
          scaled[largestIdx] = Math.max(1, scaled[largestIdx] + diff);
        }
      }

      // Final exactness guarantee
      const finalSum = scaled.reduce((s, v) => s + v, 0);
      if (finalSum !== 100 && lastActive !== undefined) {
        scaled[lastActive] = Math.max(0, scaled[lastActive] + (100 - finalSum));
      }

      return prev.map((m, idx) => ({ ...m, pct: scaled[idx] }));
    });
    notify('Milestone payment schedule auto-balanced to exactly 100%');
  };

  const handleSaveJson = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            schema: 'v10-sow-profit-architect-v2',
            activePresetId,
            brand,
            contract,
            roles,
            multipliers,
            milestones,
            clauses,
          },
          null,
          2
        ),
      ],
      { type: 'application/json' }
    );
    triggerDownload(blob, `${contract.sowNumber || 'SOW-Contract'}.v10.json`);
    notify('Saved SOW Profit Architect Project (.JSON)');
  };

  const handleLoadJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (!parsed || typeof parsed !== 'object') {
          notify('Invalid JSON project file');
          return;
        }
        if (parsed.activePresetId) setActivePresetId(String(parsed.activePresetId));
        if (parsed.brand && typeof parsed.brand === 'object') {
          setBrand({ ...DEFAULT_AGENCY_BRAND, ...parsed.brand });
        }
        if (parsed.contract) setContract(sanitizeContract(parsed.contract));
        if (Array.isArray(parsed.roles)) setRoles(sanitizeRoles(parsed.roles));
        if (parsed.multipliers) setMultipliers(sanitizeMultipliers(parsed.multipliers));
        if (Array.isArray(parsed.milestones)) setMilestones(sanitizeMilestones(parsed.milestones));
        if (parsed.clauses) setClauses(sanitizeClauses(parsed.clauses));
        notify('Loaded SOW Contract Project (.JSON)');
      } catch {
        notify('Invalid JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Client-facing Email / Slack Quote Summary — strictly ZERO internal cost/hours/margin leak!
  const handleCopyClientSummary = async () => {
    const agencyName = brand.enabled && brand.agencyName ? brand.agencyName : 'V10 Enterprise Agency';
    const cur = contract.currency;
    const activeClauses = LEGAL_CLAUSES.filter((c) => Boolean(clauses[c.id]));
    const activeMilestones = milestoneData.rows.filter((m) => m.pct > 0);
    const teamRoleNames = roles
      .map((r) => String(r.role || '').trim())
      .filter(Boolean);

    const lines = [
      `${agencyName.toUpperCase()} — EXECUTIVE SOW QUOTE SUMMARY`,
      `SOW Reference: ${contract.sowNumber || 'TBD'} | Currency: ${cur} | Timeline: ${contract.deliveryWeeks} Weeks (Start: ${contract.startDate || 'TBD'})`,
      `Client: ${contract.clientCompany || 'TBD'}${contract.clientSignatory ? ` (${contract.clientSignatory})` : ''}`,
      `Project: ${contract.projectTitle || 'Custom Agency Engagement'}`,
      '',
      'SCOPE & DELIVERABLES:',
      contract.deliverablesSummary || 'Per finalized Statement of Work.',
      ...(teamRoleNames.length ? ['', `ASSIGNED DELIVERY TEAM (${teamRoleNames.length} Specialists): ${teamRoleNames.join(' · ')}`] : []),
      '',
      `COMMERCIAL INVESTMENT (${cur}):`,
    ];

    if (economics.recommendedTotal > 0) {
      lines.push(`• Core Agency Production & Creative Architecture: ${fmtMoney(economics.baseFee, cur)}`);
      economics.activeMults.forEach((m) => {
        lines.push(`• ${m.label} (+${m.pct}%): ${fmtMoney(m.amount, cur)}`);
      });
      if (economics.isManualOverride && economics.finalPrice !== economics.recommendedTotal) {
        lines.push(
          `• Executive Commercial Adjustment: ${fmtSignedMoney(economics.finalPrice - economics.recommendedTotal, cur)}`
        );
      }
    } else {
      lines.push(`• Fixed-Fee Turnkey Engagement: ${fmtMoney(economics.finalPrice, cur)}`);
    }

    lines.push(`TOTAL CONTRACTED INVESTMENT: ${fmtMoney(economics.finalPrice, cur)}`);
    lines.push('');
    lines.push(`MILESTONE PAYMENT SCHEDULE (${milestoneData.pctSum}%):`);
    activeMilestones.forEach((m) => {
      lines.push(`• ${m.label} (${m.pct}%): ${fmtMoney(m.amount, cur)}${m.trigger ? ` — ${m.trigger}` : ''}`);
    });
    if (activeClauses.length) {
      lines.push('');
      lines.push(`INCLUDED CONTRACT PROTECTIONS (${activeClauses.length}):`);
      activeClauses.forEach((c) => {
        lines.push(`• ${c.title}`);
      });
    }
    if (contract.jurisdiction) {
      lines.push('');
      lines.push(`Governing Jurisdiction: ${contract.jurisdiction}`);
    }

    const summaryText = lines.join('\n');
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(summaryText);
      } else {
        const ta = document.createElement('textarea');
        ta.value = summaryText;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedSummary(true);
      notify('Copied Client-Safe Quote Summary (zero internal costs or margins)');
      setTimeout(() => setCopiedSummary(false), 2600);
    } catch {
      notify('Clipboard access unavailable — please allow clipboard permissions');
    }
  };

  // Strictly client-facing SOW & MSA Vector PDF (ZERO internal hours, cost, overhead, margin, or net profit!)
  const handleExportSowPdf = async () => {
    if (!milestoneData.isValid) {
      notify(`Milestone schedule sums to ${milestoneData.pctSum}% — must equal 100% before exporting PDF`);
      return;
    }
    if (economics.finalPrice <= 0) {
      notify('Add team roles or a contract quote amount before exporting SOW PDF');
      return;
    }

    setExporting(true);
    try {
      const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#ffffff' });
      const logoJpeg =
        brand.enabled && brand.logoDataUrl ? await imageUrlToPdfJpeg(brand.logoDataUrl, 160, 160) : null;
      const accent = brand.enabled && brand.accentColor ? brand.accentColor : '#D4AF37';
      const agencyDisplayName =
        brand.enabled && brand.agencyName ? brand.agencyName : 'V10 ENTERPRISE AGENCY SUITE';
      const cur = contract.currency;

      const drawHeader = (title, subtitle) => {
        drawAgencyPdfHeader(pdf, brand, {
          title,
          subtitle,
          docRef: contract.sowNumber || 'SOW-CONTRACT',
          logoJpeg,
          isProUnlocked,
        });
      };

      // PAGE 1: Executive SOW, Scope, Commercial Investment & Milestones
      drawHeader(
        'STATEMENT OF WORK (SOW) & MASTER AGENCY AGREEMENT',
        `CURRENCY: ${cur}  |  DURATION: ${contract.deliveryWeeks} WEEKS  |  START: ${contract.startDate || 'TBD'}`
      );

      let y = 108;
      pdf.rect(40, y, 515, 84, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.7 });
      pdf.text('CONTRACTING PARTIES & ENGAGEMENT OVERVIEW', 52, y + 15, { size: 8.5, font: 'F2', color: '#0f172a' });
      pdf.text(
        `Agency: ${agencyDisplayName}${contract.agencySignatory ? ` (${contract.agencySignatory})` : ''}`,
        52,
        y + 31,
        { size: 8.2, font: 'F1', color: '#1e293b' }
      );
      pdf.text(
        `Client: ${contract.clientCompany || 'TBD'}${contract.clientSignatory ? ` (${contract.clientSignatory})` : ''}`,
        52,
        y + 46,
        { size: 8.2, font: 'F2', color: '#0f172a' }
      );
      pdf.text(`Client Address: ${contract.clientAddress || 'Per Master Service Agreement'}`, 52, y + 61, {
        size: 7.9,
        font: 'F1',
        color: '#475569',
      });
      pdf.text(`Governing Law / Jurisdiction: ${contract.jurisdiction || 'Mutually Agreed Jurisdiction'}`, 52, y + 75, {
        size: 7.8,
        font: 'F1',
        color: '#475569',
      });
      y += 98;

      // 1. Project Scope, Deliverables & Assigned Team Role Names (STRICTLY NO HOURS OR INTERNAL RATES!)
      pdf.text('1. PROJECT SCOPE & CONTRACTED DELIVERABLES', 40, y, { size: 9.5, font: 'F2', color: '#0f172a' });
      y += 11;

      const summaryLines = wrapText(
        contract.deliverablesSummary || 'Deliverables per attached project specification.',
        92
      );
      const roleNames = roles.map((r) => String(r.role || '').trim()).filter(Boolean);
      const teamLineText = roleNames.length
        ? `Assigned Delivery Team (${roleNames.length} Specialists): ${roleNames.join(', ')}`
        : '';
      const teamLines = teamLineText ? wrapText(teamLineText, 96) : [];
      const scopeBoxH = Math.max(66, 28 + summaryLines.length * 11.5 + (teamLines.length ? 8 + teamLines.length * 10.5 : 0) + 10);

      pdf.rect(40, y, 515, scopeBoxH, { fill: '#ffffff', stroke: '#cbd5e1', lineWidth: 0.6 });
      pdf.text(contract.projectTitle || 'Custom Agency Engagement', 52, y + 16, {
        size: 9.3,
        font: 'F2',
        color: '#0f172a',
      });
      let innerY = pdf.paragraph(
        contract.deliverablesSummary || 'Deliverables per attached project specification.',
        52,
        y + 31,
        { size: 8.1, leading: 11.5, maxChars: 92, color: '#334155' }
      );
      if (teamLines.length) {
        pdf.paragraph(teamLineText, 52, innerY + 4, {
          size: 7.5,
          leading: 10.5,
          maxChars: 96,
          font: 'F2',
          color: '#475569',
        });
      }
      y += scopeBoxH + 14;

      // 2. Commercial Investment Breakdown (100% Client-Facing — ZERO internal cost, hours, overhead, or margin!)
      const commercialRows = [];
      if (economics.recommendedTotal > 0) {
        commercialRows.push([
          'Core Agency Production & Creative Architecture',
          roleNames.length
            ? `Dedicated ${roleNames.length}-Specialist Pod - Turnkey Fixed-Fee`
            : 'Turnkey Fixed-Fee Production Scope',
          fmtMoney(economics.baseFee, cur),
        ]);
        economics.activeMults.forEach((m) => {
          commercialRows.push([
            `Commercial Rights: ${m.label} (+${m.pct}%)`,
            m.detail.slice(0, 48),
            fmtMoney(m.amount, cur),
          ]);
        });
        if (economics.isManualOverride && economics.finalPrice !== economics.recommendedTotal) {
          commercialRows.push([
            'Executive Commercial Fee Adjustment',
            'Agreed Fixed-Fee Contract Terms',
            fmtSignedMoney(economics.finalPrice - economics.recommendedTotal, cur),
          ]);
        }
      } else {
        commercialRows.push([
          'Turnkey Agency Engagement',
          'Fixed-Fee Contracted Scope & Delivery',
          fmtMoney(economics.finalPrice, cur),
        ]);
      }

      const sec2NeededH = 12 + 22 + commercialRows.length * 24 + 34 + 14;
      if (y + sec2NeededH > 780) {
        pdf.addPage('#ffffff');
        drawHeader(
          'STATEMENT OF WORK (SOW) — COMMERCIAL INVESTMENT',
          `CURRENCY: ${cur}  |  REF: ${contract.sowNumber || 'SOW'}`
        );
        y = 108;
      }

      pdf.text(`2. COMMERCIAL INVESTMENT & LICENSE TERMS (${cur})`, 40, y, {
        size: 9.5,
        font: 'F2',
        color: '#0f172a',
      });
      y += 11;
      pdf.rect(40, y, 515, 21, { fill: '#0f172a' });
      pdf.text('ENGAGEMENT COMPONENT', 50, y + 13.5, { size: 7.7, font: 'F2', color: '#ffffff' });
      pdf.text('SCOPE / LICENSE TERMS', 298, y + 13.5, { size: 7.7, font: 'F2', color: '#ffffff' });
      pdf.text(`INVESTMENT (${cur})`, 545, y + 13.5, { size: 7.7, font: 'F2', color: accent, align: 'right' });
      y += 21;

      commercialRows.forEach(([label, detail, amt], idx) => {
        const rowH = 24;
        pdf.rect(40, y, 515, rowH, {
          fill: idx % 2 === 0 ? '#ffffff' : '#f8fafc',
          stroke: '#e2e8f0',
          lineWidth: 0.4,
        });
        pdf.text(label, 50, y + 15, { size: 8.1, font: 'F2', color: '#0f172a' });
        pdf.text(detail, 298, y + 15, { size: 7.4, font: 'F1', color: '#475569' });
        pdf.text(amt, 545, y + 15, { size: 8.4, font: 'F2', color: '#0f172a', align: 'right' });
        y += rowH;
      });

      // Grand Total Bar
      pdf.rect(40, y, 515, 32, { fill: '#090b10', stroke: accent, lineWidth: 1 });
      pdf.text(`TOTAL CONTRACTED SOW INVESTMENT (${cur})`, 52, y + 20, {
        size: 9.2,
        font: 'F2',
        color: '#ffffff',
      });
      pdf.text(fmtMoney(economics.finalPrice, cur), 545, y + 21, {
        size: 13,
        font: 'F2',
        color: accent,
        align: 'right',
      });
      y += 46;

      // 3. Milestone Payment Schedule (exact reconciled amounts summing 100% to economics.finalPrice)
      const activeMilestones = milestoneData.rows.filter((m) => m.pct > 0);
      const sec3HeaderH = 12 + 34;
      if (y + sec3HeaderH > 780) {
        pdf.addPage('#ffffff');
        drawHeader(
          'STATEMENT OF WORK (SOW) — PAYMENT SCHEDULE',
          `CURRENCY: ${cur}  |  REF: ${contract.sowNumber || 'SOW'}`
        );
        y = 108;
      }

      pdf.text('3. MILESTONE PAYMENT SCHEDULE (100% RECONCILED)', 40, y, {
        size: 9.5,
        font: 'F2',
        color: '#0f172a',
      });
      y += 11;

      activeMilestones.forEach((m, idx) => {
        if (y + 36 > 780) {
          pdf.addPage('#ffffff');
          drawHeader(
            'STATEMENT OF WORK (SOW) — PAYMENT SCHEDULE (CONT.)',
            `CURRENCY: ${cur}  |  REF: ${contract.sowNumber || 'SOW'}`
          );
          y = 108;
        }
        pdf.rect(40, y, 515, 32, {
          fill: idx % 2 === 0 ? '#f8fafc' : '#ffffff',
          stroke: '#cbd5e1',
          lineWidth: 0.5,
        });
        pdf.text(`${m.label} (${m.pct}%)`, 52, y + 13, { size: 8.3, font: 'F2', color: '#0f172a' });
        pdf.text(`Trigger: ${m.trigger || 'Upon milestone approval'}`, 52, y + 24.5, {
          size: 7.4,
          font: 'F1',
          color: '#475569',
        });
        pdf.text(fmtMoney(m.amount, cur), 545, y + 19, {
          size: 9.8,
          font: 'F2',
          color: '#059669',
          align: 'right',
        });
        y += 35;
      });

      // Reconciled Schedule Total verification line
      if (y + 22 > 785) {
        pdf.addPage('#ffffff');
        drawHeader(
          'STATEMENT OF WORK (SOW) — PAYMENT SCHEDULE',
          `CURRENCY: ${cur}  |  REF: ${contract.sowNumber || 'SOW'}`
        );
        y = 108;
      }
      pdf.rect(40, y, 515, 22, { fill: '#ecfdf5', stroke: '#6ee7b7', lineWidth: 0.6 });
      pdf.text('SCHEDULED MILESTONE TOTAL (100% OF CONTRACTED INVESTMENT)', 52, y + 14, {
        size: 7.8,
        font: 'F2',
        color: '#065f46',
      });
      pdf.text(fmtMoney(milestoneData.amountSum, cur), 545, y + 14.5, {
        size: 9,
        font: 'F2',
        color: '#065f46',
        align: 'right',
      });

      // PAGE 2: Protective Legal Clauses (ONLY active/checked clauses) & Execution Signatures
      pdf.addPage('#ffffff');
      drawHeader(
        'PROTECTIVE LEGAL CLAUSES & BINDING EXECUTION',
        `MASTER AGREEMENT: ${contract.sowNumber || 'SOW'}  |  CURRENCY: ${cur}`
      );

      let y2 = 110;
      const activeClauses = LEGAL_CLAUSES.filter((c) => Boolean(clauses[c.id]));
      pdf.text(`4. MASTER TERMS & PROTECTIVE AGENCY CLAUSES (${activeClauses.length} ACTIVE)`, 40, y2, {
        size: 9.5,
        font: 'F2',
        color: '#0f172a',
      });
      y2 += 14;

      if (activeClauses.length === 0) {
        pdf.rect(40, y2, 515, 42, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.6 });
        pdf.text('No optional protective agency clauses were attached to this Statement of Work.', 52, y2 + 24, {
          size: 8.2,
          font: 'F1',
          color: '#475569',
        });
        y2 += 56;
      } else {
        activeClauses.forEach((clause, idx) => {
          const bodyLines = wrapText(clause.body, 92);
          const boxH = Math.max(62, 28 + bodyLines.length * 11.5 + 10);
          if (y2 + boxH > 780) {
            pdf.addPage('#ffffff');
            drawHeader(
              'PROTECTIVE LEGAL CLAUSES (CONTINUED)',
              `MASTER AGREEMENT: ${contract.sowNumber || 'SOW'}`
            );
            y2 = 110;
          }
          pdf.rect(40, y2, 515, boxH, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.6 });
          pdf.text(`4.${idx + 1}  ${clause.title.toUpperCase()}`, 52, y2 + 16, {
            size: 8.4,
            font: 'F2',
            color: '#0f172a',
          });
          pdf.paragraph(clause.body, 52, y2 + 31, {
            size: 8,
            leading: 11.5,
            maxChars: 92,
            color: '#334155',
          });
          y2 += boxH + 9;
        });
      }

      // Binding Signature Block
      if (y2 + 136 > 785) {
        pdf.addPage('#ffffff');
        drawHeader(
          'FORMAL ACCEPTANCE & AUTHORIZED EXECUTION',
          `MASTER AGREEMENT: ${contract.sowNumber || 'SOW'}`
        );
        y2 = 110;
      }
      const sigY = Math.max(y2 + 12, 608);
      const finalSigY = sigY + 130 > 785 ? y2 + 12 : sigY;

      pdf.rect(40, finalSigY, 515, 130, { fill: '#ffffff', stroke: '#0f172a', lineWidth: 1 });
      pdf.rect(40, finalSigY, 515, 24, { fill: '#090b10' });
      pdf.text('5. FORMAL ACCEPTANCE & AUTHORIZED EXECUTION', 52, finalSigY + 15, {
        size: 8.5,
        font: 'F2',
        color: accent,
      });

      // Agency Sig
      pdf.text('FOR AGENCY:', 54, finalSigY + 42, { size: 7.5, font: 'F2', color: '#64748b' });
      pdf.text(agencyDisplayName, 54, finalSigY + 56, { size: 9, font: 'F2', color: '#0f172a' });
      pdf.text(contract.agencySignatory || 'Authorized Agency Representative', 54, finalSigY + 69, {
        size: 8,
        font: 'F1',
        color: '#475569',
      });
      pdf.line(54, finalSigY + 104, 270, finalSigY + 104, { stroke: '#0f172a', lineWidth: 0.8 });
      pdf.text('Authorized Signature & Date', 54, finalSigY + 118, { size: 7.2, font: 'F1', color: '#64748b' });

      // Client Sig
      pdf.text('FOR CLIENT:', 310, finalSigY + 42, { size: 7.5, font: 'F2', color: '#64748b' });
      pdf.text(contract.clientCompany || 'Client Entity', 310, finalSigY + 56, {
        size: 9,
        font: 'F2',
        color: '#0f172a',
      });
      pdf.text(contract.clientSignatory || 'Authorized Client Representative', 310, finalSigY + 69, {
        size: 8,
        font: 'F1',
        color: '#475569',
      });
      pdf.line(310, finalSigY + 104, 535, finalSigY + 104, { stroke: '#0f172a', lineWidth: 0.8 });
      pdf.text('Authorized Signature & Date', 310, finalSigY + 118, { size: 7.2, font: 'F1', color: '#64748b' });

      const blob = pdf.buildBlob();
      triggerDownload(blob, `${contract.sowNumber || 'SOW'}-Ready-To-Sign-SOW.pdf`);
      notify(`Exported Client-Safe SOW & MSA Vector PDF (${cur} · ${activeClauses.length} Clauses)`);
    } catch (err) {
      console.error(err);
      notify('SOW PDF export failed');
    } finally {
      setExporting(false);
    }
  };

  const currencyUnit = getCurrencyUnitSymbol(contract.currency);
  const canExportPdf = !exporting && milestoneData.isValid && economics.finalPrice > 0;
  const activeClauseCount = LEGAL_CLAUSES.filter((c) => Boolean(clauses[c.id])).length;

  return (
    <div className="flex-1 bg-[radial-gradient(ellipse_at_top,#171a26_0%,#07090e_62%)] min-w-0 overflow-x-hidden">
      <div className="max-w-[1520px] mx-auto px-4 sm:px-6 py-5 space-y-5 min-w-0">
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-emerald-500 text-black font-black text-xs shadow-2xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        <WhiteLabelAgencyBar
          brand={brand}
          onChange={setBrand}
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
        />

        {/* B2B SOW Presets, Auto-Save, JSON & Copy Summary Bar */}
        <div className="rounded-2xl border border-white/10 bg-[#0d1119]/95 p-3 flex flex-wrap items-center justify-between gap-2.5 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2 py-1 text-[10px] font-black uppercase tracking-widest text-amber-400 shrink-0">
              <Sparkles className="w-3.5 h-3.5" />
              <span>B2B SOW Presets</span>
            </span>
            {SOW_B2B_PRESETS.map((preset) => {
              const active = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-colors flex items-center gap-1.5 cursor-pointer ${
                    active
                      ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                      : 'bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-zinc-300'
                  }`}
                >
                  <span>{preset.shortLabel}</span>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-black/40 text-zinc-400">
                    {preset.badge}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleStartBlank}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-colors flex items-center gap-1.5 cursor-pointer ${
                activePresetId === 'blank'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-zinc-300'
              }`}
            >
              <FilePlus2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Start Blank SOW</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <span
              title="All edits auto-save locally in your browser"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-400/30 text-[10px] font-bold text-emerald-300"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Auto-Saved</span>
            </span>
            <button
              type="button"
              onClick={handleCopyClientSummary}
              className="px-2.5 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-400 text-sky-200 hover:text-black border border-sky-400/40 text-[10.5px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copiedSummary ? <Check className="w-3.5 h-3.5" /> : <ClipboardCopy className="w-3.5 h-3.5" />}
              <span>{copiedSummary ? 'Copied Summary' : 'Copy Client Quote Summary'}</span>
            </button>
            <button
              type="button"
              onClick={handleSaveJson}
              className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10.5px] font-bold text-zinc-200 flex items-center gap-1.5 cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5 text-amber-300" />
              <span>Save .JSON</span>
            </button>
            <input ref={jsonInputRef} type="file" accept=".json" onChange={handleLoadJson} className="hidden" />
            <button
              type="button"
              onClick={() => jsonInputRef.current?.click()}
              className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10.5px] font-bold text-zinc-200 flex items-center gap-1.5 cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5 text-emerald-300" />
              <span>Load .JSON</span>
            </button>
          </div>
        </div>

        {/* Profit Guard Alert & Executive Margin Dashboard */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 min-w-0">
          <div className="xl:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3 min-w-0">
            <div className="rounded-2xl border border-amber-400/40 bg-amber-950/20 p-4">
              <div className="flex items-center justify-between gap-1">
                <div className="text-[10px] font-black uppercase tracking-widest text-amber-300">Client Quote Total</div>
                {economics.isManualOverride && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-400 text-black text-[8.5px] font-black uppercase">
                    Override
                  </span>
                )}
              </div>
              <div className="text-2xl sm:text-3xl font-black text-white mt-1 truncate">
                {fmtMoney(economics.finalPrice, contract.currency)}
              </div>
              <div className="text-[10px] text-zinc-400">
                {economics.totalHours > 0
                  ? `${fmtMoney(economics.effectiveHourlyRate, contract.currency)}/hr blended`
                  : 'Fixed-fee contract'}
              </div>
            </div>

            <div
              className={`rounded-2xl border p-4 ${
                economics.guardStatus === 'loss'
                  ? 'border-rose-500/70 bg-rose-950/35'
                  : economics.guardStatus === 'warning'
                    ? 'border-amber-400/65 bg-amber-950/30'
                    : economics.guardStatus === 'blank'
                      ? 'border-white/10 bg-[#0d1119]'
                      : 'border-emerald-500/40 bg-emerald-950/20'
              }`}
            >
              <div className="text-[10px] font-black uppercase tracking-widest text-zinc-300">True Net Margin</div>
              <div
                className={`text-2xl sm:text-3xl font-black mt-1 ${
                  economics.guardStatus === 'loss'
                    ? 'text-rose-400'
                    : economics.guardStatus === 'warning'
                      ? 'text-amber-300'
                      : economics.guardStatus === 'blank'
                        ? 'text-zinc-400'
                        : 'text-emerald-400'
                }`}
              >
                {economics.guardStatus === 'blank' ? '0.0%' : `${economics.actualMarginPct.toFixed(1)}%`}
              </div>
              <div className="text-[10px] text-zinc-400">
                Target: {economics.targetMarginPct}% net {economics.targetMarginPct < SAFE_MIN_MARGIN_PCT ? `(Safe ≥${SAFE_MIN_MARGIN_PCT}%)` : ''}
              </div>
            </div>

            <div
              className={`rounded-2xl border p-4 ${
                economics.guardStatus === 'loss'
                  ? 'border-rose-500/70 bg-rose-950/35'
                  : 'border-white/10 bg-[#0d1119]'
              }`}
            >
              <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Agency Net Profit</div>
              <div
                className={`text-2xl sm:text-3xl font-black mt-1 truncate ${
                  economics.guardStatus === 'loss'
                    ? 'text-rose-400'
                    : economics.guardStatus === 'warning'
                      ? 'text-amber-300'
                      : 'text-emerald-300'
                }`}
              >
                {fmtMoney(economics.netProfit, contract.currency)}
              </div>
              <div className="text-[10px] text-zinc-500">After {economics.overheadPct}% overhead</div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4">
              <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Loaded Internal Cost</div>
              <div className="text-2xl sm:text-3xl font-black text-zinc-200 mt-1 truncate">
                {fmtMoney(economics.loadedCostRounded, contract.currency)}
              </div>
              <div className="text-[10px] text-zinc-500">{economics.totalHours} total team hrs</div>
            </div>
          </div>

          <div className="xl:col-span-4 rounded-2xl border border-white/10 bg-[#0d1119] p-4 flex flex-col justify-between gap-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
                <FileSignature className="w-4 h-4 shrink-0" />
                <span>Ready-to-Sign SOW Generator</span>
              </span>
              <div
                role="group"
                aria-label="Contract Currency Selector"
                className="inline-flex items-center rounded-lg p-0.5 bg-black/60 border border-white/10"
              >
                {CURRENCY_LIST.map((c) => {
                  const active = contract.currency === c.code;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => setContract((prev) => ({ ...prev, currency: c.code }))}
                      className={`px-2 py-1 rounded-md text-[10px] font-black transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-400 text-black shadow'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {c.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <button
                type="button"
                disabled={!canExportPdf}
                onClick={handleExportSowPdf}
                title={
                  !milestoneData.isValid
                    ? `Milestone schedule sum is ${milestoneData.pctSum}% — must equal 100%`
                    : economics.finalPrice <= 0
                      ? 'Add team roles or a contract quote first'
                      : 'Export Client-Safe Ready-to-Sign SOW & MSA PDF'
                }
                className={`w-full py-2.5 px-4 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all ${
                  canExportPdf
                    ? 'bg-gradient-to-r from-amber-300 to-emerald-400 hover:brightness-110 text-black cursor-pointer'
                    : 'bg-zinc-800 border border-rose-500/40 text-zinc-400 cursor-not-allowed opacity-75'
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>
                  {exporting
                    ? 'Building Multi-Page PDF...'
                    : !milestoneData.isValid
                      ? `Fix Milestones (${milestoneData.pctSum}% ≠ 100%)`
                      : `Export SOW & MSA PDF (${contract.currency})`}
                </span>
              </button>
              {!milestoneData.isValid ? (
                <div className="text-[10px] text-rose-300 font-bold flex items-center justify-between gap-2 px-1">
                  <span>Export locked: Milestone sum is {milestoneData.pctSum}% (must equal 100%).</span>
                  <button
                    type="button"
                    onClick={handleAutoBalanceMilestones}
                    className="underline text-amber-300 hover:text-amber-200 cursor-pointer shrink-0"
                  >
                    Auto-Balance
                  </button>
                </div>
              ) : (
                <div className="text-[10px] text-zinc-400 px-1">
                  Client-safe PDF · Zero internal hours, cost, overhead, or margin leak · {activeClauseCount}/5 clauses
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Live 4-State Profit Guard Status Banner */}
        {economics.guardStatus === 'loss' && (
          <div className="rounded-2xl border border-rose-500/75 bg-rose-950/45 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-rose-300">
                  PROFIT GUARD FAILED — OPERATING AT A LOSS ({economics.actualMarginPct.toFixed(1)}% Net Margin)
                </div>
                <p className="text-xs text-rose-100/90 mt-0.5">
                  Client Quote Total (<strong>{fmtMoney(economics.finalPrice, contract.currency)}</strong>) is at or below Loaded Internal Cost (<strong>{fmtMoney(economics.loadedCostRounded, contract.currency)}</strong>), resulting in{' '}
                  <strong className="text-rose-300">{fmtMoney(economics.netProfit, contract.currency)}</strong> net result. Raise quote to at least{' '}
                  <strong>{fmtMoney(economics.minQuoteForSafeTarget, contract.currency)}</strong> ({economics.safeTargetMarginPct}% target) or restore auto-quote{' '}
                  <strong>{fmtMoney(economics.recommendedTotal, contract.currency)}</strong>.
                </p>
              </div>
            </div>
            {economics.isManualOverride && (
              <button
                type="button"
                onClick={() => setContract((c) => ({ ...c, customQuoteOverride: 0 }))}
                className="px-3.5 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore Profitable Quote ({fmtMoney(economics.recommendedTotal, contract.currency)})</span>
              </button>
            )}
          </div>
        )}

        {economics.guardStatus === 'warning' && (
          <div className="rounded-2xl border border-amber-400/65 bg-amber-950/35 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-300 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-amber-300">
                  MARGIN WARNING — {economics.marginShortfallPct.toFixed(1)}% BELOW {economics.safeTargetMarginPct}% SAFE TARGET ({economics.actualMarginPct.toFixed(1)}% ACTUAL)
                </div>
                <p className="text-xs text-amber-100/90 mt-0.5">
                  You are short by <strong>{fmtMoney(economics.revenueShortfall, contract.currency)}</strong> to achieve the{' '}
                  <strong>{economics.safeTargetMarginPct}%</strong> safe agency margin floor (requires at least{' '}
                  <strong>{fmtMoney(economics.minQuoteForSafeTarget, contract.currency)}</strong>
                  {economics.recommendedTotal > economics.minQuoteForSafeTarget
                    ? `, or ${fmtMoney(economics.recommendedTotal, contract.currency)} including active commercial rights multipliers`
                    : ''}
                  ).
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {economics.isManualOverride ? (
                <button
                  type="button"
                  onClick={() => setContract((c) => ({ ...c, customQuoteOverride: 0 }))}
                  className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to Auto ({fmtMoney(economics.recommendedTotal, contract.currency)})</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setContract((c) => ({ ...c, targetMarginPct: SAFE_MIN_MARGIN_PCT }))}
                  className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-wider cursor-pointer"
                >
                  Raise Target Margin to {SAFE_MIN_MARGIN_PCT}%
                </button>
              )}
            </div>
          </div>
        )}

        {economics.guardStatus === 'passed' && (
          <div className="rounded-2xl border border-emerald-500/35 bg-emerald-950/20 px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5 text-xs text-emerald-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                <strong>PROFIT GUARD PASSED:</strong> Agency net margin is{' '}
                <strong className="text-emerald-300">{economics.actualMarginPct.toFixed(1)}%</strong> ({fmtMoney(economics.netProfit, contract.currency)} net profit). Internal cost data is strictly hidden from the exported client SOW PDF.
              </span>
            </div>
          </div>
        )}

        {economics.guardStatus === 'blank' && (
          <div className="rounded-2xl border border-white/15 bg-white/[0.03] px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5 text-xs text-zinc-300">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                <strong>BLANK SOW READY:</strong> Add team roles below (or select a B2B preset above) to compute true loaded costs, agency profit margins, and reconciled milestones.
              </span>
            </div>
          </div>
        )}

        {/* Main 2-Column Architect Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 min-w-0">
          {/* Left 7 Cols: Internal Margin Engine + Commercial Multipliers + Milestones */}
          <div className="xl:col-span-7 space-y-5 min-w-0">
            {/* Team Roles & Margin Sliders */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h1 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-amber-400" />
                    <span>True Agency Margin Calculator (Internal Only)</span>
                  </h1>
                  <p className="text-xs text-zinc-400">
                    Model specialist hours, internal loaded cost ({currencyUnit}/hr), overhead % &amp; target net profit margin (40%–75%, hard cap 95%).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setRoles((prev) => [
                      ...prev,
                      { id: `r-${Date.now()}`, role: 'Senior Specialist Role', hours: 16, internalCost: 90 },
                    ])
                  }
                  className="px-3 py-1.5 rounded-xl bg-amber-400/15 hover:bg-amber-400 text-amber-300 hover:text-black border border-amber-400/40 text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Role</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 rounded-xl bg-black/40 border border-white/10">
                {/* Target Net Margin Slider */}
                <div
                  className={`rounded-xl p-2.5 border transition-colors ${
                    economics.isManualOverride
                      ? 'border-amber-400/45 bg-amber-950/20'
                      : 'border-transparent bg-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-[11px] mb-1">
                    <span className="text-zinc-300 font-bold flex items-center gap-1.5">
                      <span>Target Net Margin</span>
                      {economics.isManualOverride && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-400/20 border border-amber-400/50 text-amber-300 text-[8.5px] font-black uppercase">
                          Override
                        </span>
                      )}
                    </span>
                    <span className="font-mono font-black text-emerald-400">{economics.targetMarginPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={75}
                    value={clamp(economics.targetMarginPct, 40, 75)}
                    onChange={(e) =>
                      setContract((c) => ({
                        ...c,
                        targetMarginPct: clamp(e.target.value, 0, MAX_TARGET_MARGIN_PCT),
                      }))
                    }
                    className={`w-full accent-emerald-400 ${economics.isManualOverride ? 'opacity-55' : ''}`}
                  />
                  <div className="text-[9.5px] text-zinc-400 mt-1 leading-tight">
                    {economics.isManualOverride
                      ? 'Auto-pricing overridden — slider acts as Profit Guard threshold.'
                      : `Auto-calculates profitable base fee (${fmtMoney(economics.baseFee, contract.currency)}).`}
                  </div>
                </div>

                {/* Agency Overhead Slider */}
                <div className="rounded-xl p-2.5">
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-zinc-300 font-bold">Agency Overhead %</span>
                    <span className="font-mono font-black text-amber-300">{economics.overheadPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={45}
                    value={clamp(economics.overheadPct, 5, 45)}
                    onChange={(e) =>
                      setContract((c) => ({ ...c, overheadPct: clamp(e.target.value, 0, 100) }))
                    }
                    className="w-full accent-amber-400"
                  />
                  <div className="text-[9.5px] text-zinc-400 mt-1 leading-tight">
                    Adds {fmtMoney(economics.overheadCost, contract.currency)} ops &amp; tooling burden.
                  </div>
                </div>

                {/* Manual Client Quote Override */}
                <div
                  className={`rounded-xl p-2.5 border transition-colors ${
                    economics.isManualOverride
                      ? 'border-amber-400/60 bg-amber-950/25'
                      : 'border-white/5 bg-white/[0.02]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-[11px] mb-1">
                    <span className="text-zinc-300 font-bold">Manual Price Override</span>
                    {economics.isManualOverride ? (
                      <button
                        type="button"
                        onClick={() => setContract((c) => ({ ...c, customQuoteOverride: 0 }))}
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-400 hover:bg-amber-300 text-black text-[9px] font-black uppercase cursor-pointer"
                      >
                        <X className="w-2.5 h-2.5" />
                        <span>Reset to Auto</span>
                      </button>
                    ) : (
                      <span className="font-mono text-[9.5px] text-zinc-400">0 = Auto</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/60 border border-white/15 focus-within:border-amber-400">
                    <span className="text-[11px] font-mono font-black text-amber-300 shrink-0">
                      {currencyUnit}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={contract.customQuoteOverride}
                      onChange={(e) =>
                        setContract((c) => ({
                          ...c,
                          customQuoteOverride: Math.round(safeNonNeg(e.target.value)),
                        }))
                      }
                      className="w-full bg-transparent text-xs font-mono font-black text-white outline-none"
                    />
                  </div>
                  <div className="text-[9.5px] text-zinc-400 mt-1 leading-tight">
                    Sets final <strong>Client Quote Total</strong> directly (overrides auto formula).
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {roles.length === 0 ? (
                  <div className="p-6 rounded-xl border border-dashed border-white/15 bg-white/[0.02] text-center space-y-2">
                    <div className="text-xs font-bold text-zinc-300">No specialist roles added yet</div>
                    <p className="text-[11px] text-zinc-500">
                      Click <strong>Add Role</strong> to model internal hours and loaded cost, or enter a Manual Price Override above.
                    </p>
                  </div>
                ) : (
                  roles.map((r) => (
                    <div
                      key={r.id}
                      className="grid grid-cols-12 gap-2 items-center p-2.5 rounded-xl bg-white/[0.02] border border-white/10"
                    >
                      <input
                        type="text"
                        value={r.role}
                        placeholder="Specialist Role Name"
                        onChange={(e) =>
                          setRoles((prev) => prev.map((x) => (x.id === r.id ? { ...x, role: e.target.value } : x)))
                        }
                        className="col-span-12 sm:col-span-5 px-2 py-1 rounded bg-black/40 border border-white/10 text-xs font-bold text-white outline-none"
                      />
                      <div className="col-span-4 sm:col-span-2 flex items-center gap-1 bg-black/40 border border-white/10 rounded px-2 py-1">
                        <span className="text-[9px] text-zinc-400 shrink-0">Hrs</span>
                        <input
                          type="number"
                          min={0}
                          value={r.hours}
                          onChange={(e) =>
                            setRoles((prev) =>
                              prev.map((x) => (x.id === r.id ? { ...x, hours: safeNonNeg(e.target.value) } : x))
                            )
                          }
                          className="w-full bg-transparent text-xs font-mono text-white text-right outline-none"
                        />
                      </div>
                      <div className="col-span-4 sm:col-span-2 flex items-center gap-1 bg-black/40 border border-white/10 rounded px-2 py-1">
                        <span className="text-[9px] text-zinc-400 shrink-0">{currencyUnit}/h</span>
                        <input
                          type="number"
                          min={0}
                          value={r.internalCost}
                          onChange={(e) =>
                            setRoles((prev) =>
                              prev.map((x) => (x.id === r.id ? { ...x, internalCost: safeNonNeg(e.target.value) } : x))
                            )
                          }
                          className="w-full bg-transparent text-xs font-mono text-zinc-200 text-right outline-none"
                        />
                      </div>
                      <div className="col-span-3 sm:col-span-2 text-right font-mono text-xs font-bold text-zinc-300 truncate">
                        {fmtMoney(safeNonNeg(r.hours) * safeNonNeg(r.internalCost), contract.currency)}
                      </div>
                      <div className="col-span-1 text-right">
                        <button
                          type="button"
                          onClick={() => setRoles((prev) => prev.filter((x) => x.id !== r.id))}
                          title="Remove role"
                          className="p-1 rounded bg-white/5 hover:bg-red-500/20 text-zinc-400 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Commercial Multipliers */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-black uppercase tracking-widest text-amber-400">
                  Commercial Rights &amp; Delivery Multipliers (+{economics.multiplierPctTotal}% Active)
                </h2>
                <span className="text-xs font-mono font-black text-emerald-400">
                  +{fmtMoney(economics.multiplierValue, contract.currency)}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {COMMERCIAL_MULTIPLIERS.map((m) => {
                  const on = Boolean(multipliers[m.id]);
                  const previewAmt = Math.round(economics.baseFee * (m.pct / 100));
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMultipliers((prev) => ({ ...prev, [m.id]: !prev[m.id] }))}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        on
                          ? 'bg-amber-400/15 border-amber-400 text-white'
                          : 'bg-white/[0.02] border-white/10 text-zinc-400 hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black">{m.label}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-black shrink-0 ${
                            on ? 'bg-amber-400 text-black' : 'bg-white/10 text-zinc-300'
                          }`}
                        >
                          +{m.pct}% · {fmtMoney(previewAmt, contract.currency)}
                        </span>
                      </div>
                      <div className="text-[10px] text-zinc-400 mt-1">{m.detail}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Milestone Payment Schedule (100% Reconciled + Live Validation) */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xs font-black uppercase tracking-widest text-emerald-400">
                    Milestone Payment Schedule
                  </h2>
                  <p className="text-[10.5px] text-zinc-400">
                    Last active milestone absorbs rounding so schedule always matches Client Quote Total exactly.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-lg border text-xs font-mono font-black ${
                      milestoneData.isValid
                        ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-300'
                        : 'bg-rose-500/20 border-rose-400/60 text-rose-300'
                    }`}
                  >
                    Total: {milestoneData.pctSum}% {milestoneData.isValid ? '✓' : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setMilestones((prev) => [
                        ...prev,
                        {
                          id: `m-${Date.now()}`,
                          label: `Milestone ${prev.length + 1} — Deliverable Approval`,
                          pct: 0,
                          trigger: 'Upon milestone sign-off',
                        },
                      ])
                    }
                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10.5px] font-bold text-zinc-200 flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {!milestoneData.isValid && (
                <div className="rounded-xl border border-rose-500/60 bg-rose-950/35 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-rose-200">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>
                      <strong>Schedule sum is {milestoneData.pctSum}% — must equal 100%</strong>{' '}
                      ({milestoneData.deltaPct > 0 ? `+${milestoneData.deltaPct}% over` : `${milestoneData.deltaPct}% short`}). SOW PDF export is blocked until balanced.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAutoBalanceMilestones}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-black font-black text-[11px] uppercase tracking-wider cursor-pointer shrink-0"
                  >
                    Auto-Balance to 100%
                  </button>
                </div>
              )}

              <div className="space-y-2.5">
                {milestoneData.rows.map((m) => (
                  <div
                    key={m.id}
                    className="p-3 rounded-xl bg-white/[0.02] border border-white/10 space-y-2"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={m.label}
                        onChange={(e) =>
                          setMilestones((prev) =>
                            prev.map((x) => (x.id === m.id ? { ...x, label: e.target.value } : x))
                          )
                        }
                        className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-white outline-none"
                      />
                      <div className="flex items-center gap-1 bg-black/50 border border-white/10 rounded-lg px-2 py-1.5">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={m.pct}
                          onChange={(e) =>
                            setMilestones((prev) =>
                              prev.map((x) =>
                                x.id === m.id ? { ...x, pct: clamp(e.target.value, 0, 100) } : x
                              )
                            )
                          }
                          className="w-12 bg-transparent text-xs font-mono font-black text-amber-300 text-right outline-none"
                        />
                        <span className="text-[10px] text-zinc-400">%</span>
                      </div>
                      <span className="font-mono text-sm font-black text-emerald-400 min-w-[96px] text-right">
                        {fmtMoney(m.amount, contract.currency)}
                      </span>
                      {milestones.length > 1 && (
                        <button
                          type="button"
                          title="Remove milestone"
                          onClick={() => setMilestones((prev) => prev.filter((x) => x.id !== m.id))}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-zinc-400 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={m.trigger}
                      placeholder="Payment trigger condition (e.g. Upon SOW countersignature)"
                      onChange={(e) =>
                        setMilestones((prev) =>
                          prev.map((x) => (x.id === m.id ? { ...x, trigger: e.target.value } : x))
                        )
                      }
                      className="w-full px-2.5 py-1 rounded-lg bg-black/35 border border-white/5 text-[11px] text-zinc-400 focus:text-zinc-200 outline-none"
                    />
                  </div>
                ))}
              </div>

              {/* Exact Schedule Reconciliation Footer */}
              <div
                className={`rounded-xl px-3.5 py-2 border flex flex-wrap items-center justify-between gap-2 text-xs ${
                  milestoneData.isValid
                    ? 'bg-emerald-950/20 border-emerald-500/35 text-emerald-200'
                    : 'bg-rose-950/20 border-rose-500/35 text-rose-200'
                }`}
              >
                <span className="font-bold">
                  {milestoneData.isValid
                    ? 'Reconciled Schedule Total (100% Match with Client Quote)'
                    : `Unbalanced Schedule Total (${milestoneData.pctSum}%)`}
                </span>
                <span className="font-mono font-black">
                  {fmtMoney(milestoneData.amountSum, contract.currency)} / {fmtMoney(economics.finalPrice, contract.currency)}
                </span>
              </div>
            </div>
          </div>

          {/* Right 5 Cols: SOW Parties & Deliverables + Protective Legal Clauses */}
          <div className="xl:col-span-5 space-y-5 min-w-0">
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3 min-w-0">
              <h2 className="text-xs font-black uppercase tracking-widest text-amber-400">
                Statement of Work Parties &amp; Scope
              </h2>
              <div className="grid grid-cols-3 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">SOW Number</span>
                  <input
                    type="text"
                    value={contract.sowNumber}
                    onChange={(e) => setContract((c) => ({ ...c, sowNumber: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-mono text-white outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Start Date</span>
                  <input
                    type="date"
                    value={contract.startDate}
                    onChange={(e) => setContract((c) => ({ ...c, startDate: e.target.value }))}
                    className="mt-1 w-full px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-mono text-white outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Weeks</span>
                  <input
                    type="number"
                    min={1}
                    max={104}
                    value={contract.deliveryWeeks}
                    onChange={(e) =>
                      setContract((c) => ({ ...c, deliveryWeeks: Math.round(clamp(e.target.value, 1, 104)) }))
                    }
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-mono text-white outline-none"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Project Title</span>
                <input
                  type="text"
                  value={contract.projectTitle}
                  placeholder="e.g. Global Flagship Rebrand & 60FPS Web Portal"
                  onChange={(e) => setContract((c) => ({ ...c, projectTitle: e.target.value }))}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                />
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Client Entity</span>
                  <input
                    type="text"
                    value={contract.clientCompany}
                    placeholder="Client Legal Company Name"
                    onChange={(e) => setContract((c) => ({ ...c, clientCompany: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Client Signatory</span>
                  <input
                    type="text"
                    value={contract.clientSignatory}
                    placeholder="Name, Title"
                    onChange={(e) => setContract((c) => ({ ...c, clientSignatory: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Client Address</span>
                  <input
                    type="text"
                    value={contract.clientAddress}
                    placeholder="Street, City, Country"
                    onChange={(e) => setContract((c) => ({ ...c, clientAddress: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-200 outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Agency Signatory</span>
                  <input
                    type="text"
                    value={contract.agencySignatory}
                    placeholder="Managing Partner / Director"
                    onChange={(e) => setContract((c) => ({ ...c, agencySignatory: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-200 outline-none"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Governing Jurisdiction</span>
                <input
                  type="text"
                  value={contract.jurisdiction}
                  placeholder="e.g. Canton of Zürich, Switzerland"
                  onChange={(e) => setContract((c) => ({ ...c, jurisdiction: e.target.value }))}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-200 outline-none"
                />
              </label>
              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Contracted Deliverables Summary</span>
                <textarea
                  rows={3}
                  value={contract.deliverablesSummary}
                  placeholder="List contracted milestones and client-facing deliverables..."
                  onChange={(e) => setContract((c) => ({ ...c, deliverablesSummary: e.target.value }))}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-200 outline-none resize-none"
                />
              </label>
            </div>

            {/* Protective Legal Clauses */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                  <Scale className="w-4 h-4" />
                  <span>Protective Agency Legal Clauses</span>
                </h2>
                <span className="text-[10px] font-mono font-bold text-zinc-300">
                  {activeClauseCount}/{LEGAL_CLAUSES.length} Active
                </span>
              </div>

              <div className="space-y-2.5">
                {LEGAL_CLAUSES.map((clause) => {
                  const checked = Boolean(clauses[clause.id]);
                  return (
                    <label
                      key={clause.id}
                      className={`block p-3 rounded-xl border cursor-pointer transition-all ${
                        checked
                          ? 'border-emerald-400/40 bg-emerald-950/15'
                          : 'border-white/10 bg-white/[0.02] opacity-65'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => setClauses((prev) => ({ ...prev, [clause.id]: e.target.checked }))}
                          className="mt-0.5 accent-emerald-400 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-black text-white">{clause.title}</div>
                          <p className="text-[10.5px] text-zinc-400 mt-1 leading-relaxed">{clause.body}</p>
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
