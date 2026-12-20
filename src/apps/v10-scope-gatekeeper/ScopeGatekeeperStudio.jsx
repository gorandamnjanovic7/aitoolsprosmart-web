import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, ArrowDown, ArrowUp, Check, CheckCircle2, ClipboardCopy, Clock,
  Coins, Copy, Download, Eraser, FileJson, FilePlus2, FileText, FolderOpen,
  Image as ImageIcon, Lock, Paperclip, PenTool, Plus, RotateCcw, ShieldAlert,
  ShieldCheck, Sparkles, Trash2, Unlock, Upload, X
} from 'lucide-react';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import {
  DEFAULT_AGENCY_BRAND,
  WhiteLabelAgencyBar,
  drawAgencyPdfHeader,
} from '../shared/WhiteLabelAgencyBar';
import {
  V10AssetPicker,
  V10_CLEAN_CAMPAIGN_COUNT,
  buildV10ImageFallbackCandidates,
  canonicalV10AssetKey,
  isAdCampaignCleanScene,
} from '../shared/V10AssetLibrary';
import {
  buildPdfMoodboardVisualCards,
  formatFileSize,
  processUploadedPdfFile,
} from '../v10-agency-pitch-deck/pdfAttachmentEngine';
import {
  CURRENCIES,
  DEFAULT_PRESET,
  RUSH_TIERS,
  SCOPE_B2B_PRESETS,
  createBlankChangeOrderState,
} from './scopePresets';

const STORAGE_KEY = 'v10_scope_gatekeeper_state_v2';
const MAX_ATTACHMENTS = 12;

function roundCents(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function safeNonNeg(val) {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return 0;
  return n;
}

function safeRoundInt(val, max = 30) {
  const n = Math.floor(Number(val));
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(max, n);
}

function parseRoundNumber(roundRef, fallback = 1) {
  if (typeof roundRef === 'number' && Number.isFinite(roundRef) && roundRef >= 1) {
    return Math.min(30, Math.floor(roundRef));
  }
  const match = String(roundRef || '').match(/\d+/);
  if (match) {
    const n = parseInt(match[0], 10);
    if (Number.isFinite(n) && n >= 1) return Math.min(30, n);
  }
  return Math.max(1, Math.min(30, Math.floor(Number(fallback) || 1)));
}

function getItemRoundNumber(item) {
  return parseRoundNumber(item?.roundNumber ?? item?.roundRef, 1);
}

function formatRoundRef(roundNumber, includedRounds) {
  const r = parseRoundNumber(roundNumber, 1);
  const cap = safeRoundInt(includedRounds, 20);
  return r > cap ? `Round ${r} (Over Cap)` : `Round ${r}`;
}

function getItemLineAmount(item) {
  if (!item) return 0;
  return item.billingType === 'flat'
    ? roundCents(safeNonNeg(item.flatFee))
    : roundCents(safeNonNeg(item.hours) * safeNonNeg(item.rate));
}

function fmtMoney(amount, currencyCode) {
  const cur = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const num = roundCents(amount);
  return `${cur.symbol}${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function fmtZero(currencyCode) {
  const cur = CURRENCIES[currencyCode] || CURRENCIES.USD;
  return `${cur.symbol}0`;
}

function formatUtcTimestamp(date = new Date()) {
  const iso = date.toISOString();
  return `${iso.slice(0, 10)} ${iso.slice(11, 19)} UTC`;
}

function normalizeHexAccent(hex, fallback = '#D4AF37') {
  const s = String(hex || '').trim();
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s) ? s : fallback;
}

async function computeArrayBufferSha256(arrayBuffer) {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle && arrayBuffer) {
      const digest = await crypto.subtle.digest('SHA-256', arrayBuffer);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback below if subtle crypto is unavailable
  }
  return '';
}

function normalizeFileNameKey(name) {
  return String(name || '').trim().toLowerCase();
}

function findDuplicateAttachment(list, { sourceSrc = '', url = '', fileName = '', fileSize = 0, sha256 = '' }) {
  const targetSourceKey = sourceSrc && !sourceSrc.startsWith('data:') ? canonicalV10AssetKey(sourceSrc) : '';
  const targetUrlKey = url && !url.startsWith('data:') ? canonicalV10AssetKey(url) : '';
  const targetDataUrl = url && url.startsWith('data:') ? url : '';
  const targetHash = String(sha256 || '').trim().toLowerCase();
  const targetNameKey = normalizeFileNameKey(fileName);
  const targetSize = Number(fileSize) || 0;

  for (const att of list || []) {
    if (!att) continue;
    if (targetSourceKey || targetUrlKey) {
      const attSourceKey =
        att.sourceSrc && !String(att.sourceSrc).startsWith('data:') ? canonicalV10AssetKey(att.sourceSrc) : '';
      const attUrlKey = att.url && !String(att.url).startsWith('data:') ? canonicalV10AssetKey(att.url) : '';
      if (
        (targetSourceKey && (attSourceKey === targetSourceKey || attUrlKey === targetSourceKey)) ||
        (targetUrlKey && (attSourceKey === targetUrlKey || attUrlKey === targetUrlKey))
      ) {
        return att;
      }
    }
    if (targetHash) {
      const attHash = String(att.sha256 || '').trim().toLowerCase();
      const attFileHash = String(att.fileSha256 || '').trim().toLowerCase();
      if ((attHash && attHash === targetHash) || (attFileHash && attFileHash === targetHash)) {
        return att;
      }
    }
    if (targetNameKey && targetSize > 0) {
      if (normalizeFileNameKey(att.fileName) === targetNameKey && Number(att.fileSize || 0) === targetSize) {
        return att;
      }
    }
    if (targetDataUrl && att.url === targetDataUrl) {
      return att;
    }
  }
  return null;
}

function normalizeLoadedItem(it, idx, includedRounds) {
  const roundNumber = getItemRoundNumber(it);
  return {
    id: it?.id || `cr-restored-${idx}`,
    title: String(it?.title ?? ''),
    category: String(it?.category ?? ''),
    scope: it?.scope === 'in-scope' ? 'in-scope' : 'out-of-scope',
    billingType: it?.billingType === 'flat' ? 'flat' : 'hourly',
    hours: safeNonNeg(it?.hours),
    rate: safeNonNeg(it?.rate),
    flatFee: safeNonNeg(it?.flatFee),
    roundNumber,
    roundRef: formatRoundRef(roundNumber, includedRounds),
    requestNote: String(it?.requestNote ?? ''),
  };
}

function deduplicateAttachmentsList(rawList) {
  const out = [];
  for (const att of Array.isArray(rawList) ? rawList : []) {
    if (!att || !att.url) continue;
    if (
      findDuplicateAttachment(out, {
        sourceSrc: att.sourceSrc || '',
        url: att.url,
        fileName: att.fileName || '',
        fileSize: att.fileSize || 0,
        sha256: att.sha256 || '',
      })
    ) {
      continue;
    }
    out.push(att);
    if (out.length >= MAX_ATTACHMENTS) break;
  }
  return out;
}

function ExhibitPreviewImg({ att }) {
  const candidates = useMemo(
    () => buildV10ImageFallbackCandidates({ src: att?.url || '', thumb: att?.sourceSrc || att?.url || '' }),
    [att?.url, att?.sourceSrc]
  );
  const [idx, setIdx] = useState(0);
  const currentSrc = candidates[idx] || att?.url || '';

  return (
    <img
      src={currentSrc}
      alt={att?.caption || 'Visual scope proof'}
      crossOrigin={/^https?:\/\//i.test(currentSrc) ? 'anonymous' : undefined}
      onError={() => {
        setIdx((prev) => (prev + 1 < candidates.length ? prev + 1 : prev));
      }}
      className="w-full h-full object-cover"
    />
  );
}

function normalizeTaxRate(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(100, n);
}

function normalizeDepositPct(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(100, n);
}

function loadPersistedState() {
  const defaultIncluded = safeRoundInt(DEFAULT_PRESET.state.project.includedRounds, 20);
  const fallback = {
    activePresetId: DEFAULT_PRESET.id,
    brand: { ...DEFAULT_PRESET.state.brand },
    project: { ...DEFAULT_PRESET.state.project },
    items: DEFAULT_PRESET.state.items.map((it, idx) => normalizeLoadedItem(it, idx, defaultIncluded)),
    attachments: [],
    approval: { ...DEFAULT_PRESET.state.approval },
  };

  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    const restoredProject =
      parsed.project && typeof parsed.project === 'object'
        ? {
            ...fallback.project,
            ...parsed.project,
            currency: CURRENCIES[parsed.project.currency] ? parsed.project.currency : fallback.project.currency,
            includedRounds: safeRoundInt(parsed.project.includedRounds ?? fallback.project.includedRounds, 20),
            usedRounds: safeRoundInt(parsed.project.usedRounds ?? fallback.project.usedRounds, 30),
            extraRoundFee: safeNonNeg(parsed.project.extraRoundFee ?? fallback.project.extraRoundFee),
            taxRate: normalizeTaxRate(parsed.project.taxRate ?? fallback.project.taxRate),
            depositPct: normalizeDepositPct(parsed.project.depositPct ?? 50),
          }
        : fallback.project;
    return {
      activePresetId: typeof parsed.activePresetId === 'string' ? parsed.activePresetId : DEFAULT_PRESET.id,
      brand:
        parsed.brand && typeof parsed.brand === 'object'
          ? {
              ...DEFAULT_AGENCY_BRAND,
              ...parsed.brand,
              accentColor: normalizeHexAccent(parsed.brand.accentColor, DEFAULT_AGENCY_BRAND.accentColor),
            }
          : fallback.brand,
      project: restoredProject,
      items: Array.isArray(parsed.items)
        ? parsed.items.map((it, idx) => normalizeLoadedItem(it, idx, restoredProject.includedRounds))
        : fallback.items,
      attachments: deduplicateAttachmentsList(parsed.attachments),
      approval:
        parsed.approval && typeof parsed.approval === 'object'
          ? { ...fallback.approval, ...parsed.approval }
          : fallback.approval,
    };
  } catch {
    return fallback;
  }
}

async function compressImageFileToDataUrl(file, maxDim = 1280, quality = 0.84) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file'));
    reader.onload = () => {
      const src = String(reader.result || '');
      const img = new Image();
      img.onerror = () => resolve(src);
      img.onload = () => {
        try {
          const natW = img.naturalWidth || img.width || maxDim;
          const natH = img.naturalHeight || img.height || maxDim;
          const scale = Math.min(maxDim / natW, maxDim / natH, 1);
          const w = Math.max(16, Math.round(natW * scale));
          const h = Math.max(16, Math.round(natH * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch {
          resolve(src);
        }
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Compact retina DPR-scaled Canvas e-Signature Pad embedded directly inside
 * the Client Digital Approval Block.
 */
function CompactSignaturePad({ value = '', onChange }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef(null);
  const hasStrokeRef = useRef(Boolean(value));

  const paintBase = useCallback((preserveDataUrl = '') => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(240, Math.round(rect.width || 360));
    const cssH = Math.max(108, Math.round(rect.height || 116));
    const dpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));

    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cssW, cssH);

    // Subtle baseline guide
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(16, cssH - 22);
    ctx.lineTo(cssW - 16, cssH - 22);
    ctx.stroke();
    ctx.setLineDash([]);

    if (preserveDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, cssW, cssH);
      };
      img.src = preserveDataUrl;
    }
  }, []);

  useEffect(() => {
    hasStrokeRef.current = Boolean(value);
    paintBase(value);
  }, [value, paintBase]);

  const getPoint = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic events
    }
    const pt = getPoint(e);
    drawingRef.current = true;
    lastPointRef.current = pt;
    hasStrokeRef.current = true;

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 1.3, 0, Math.PI * 2);
    ctx.fill();
  };

  const handlePointerMove = (e) => {
    if (!drawingRef.current) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pt = getPoint(e);
    const prev = lastPointRef.current || pt;
    const midX = (prev.x + pt.x) / 2;
    const midY = (prev.y + pt.y) / 2;

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();

    lastPointRef.current = pt;
  };

  const finishStroke = (e) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPointRef.current = null;
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      if (e?.pointerId != null) canvas.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (hasStrokeRef.current) {
      onChange?.(canvas.toDataURL('image/png'));
    }
  };

  const handleClear = () => {
    hasStrokeRef.current = false;
    paintBase('');
    onChange?.('');
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
          <PenTool className="w-3 h-3" />
          <span>Optional Canvas e-Signature</span>
        </span>
        <button
          type="button"
          onClick={handleClear}
          className="px-2 py-0.5 rounded-md bg-white/5 hover:bg-white/15 border border-white/10 text-[10px] font-bold text-zinc-300 hover:text-white flex items-center gap-1 cursor-pointer"
        >
          <Eraser className="w-3 h-3 text-amber-400" />
          <span>Clear Signature</span>
        </button>
      </div>
      <div className="relative rounded-xl overflow-hidden border border-emerald-400/35 bg-white shadow-inner">
        <canvas
          ref={canvasRef}
          data-testid="v10-scope-signature-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          onPointerLeave={finishStroke}
          className="w-full h-28 block touch-none select-none cursor-crosshair"
        />
        {!value && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Sign here with mouse or touch
            </span>
          </div>
        )}
        <span className="pointer-events-none absolute bottom-1.5 left-3 text-[9px] font-mono text-slate-400">
          × Authorized Signatory
        </span>
      </div>
    </div>
  );
}

export default function ScopeGatekeeperStudio({ isProUnlocked, isAdmin, openLicenseModal }) {
  const initial = useMemo(() => loadPersistedState(), []);

  const [activePresetId, setActivePresetId] = useState(initial.activePresetId);
  const [brand, setBrand] = useState(initial.brand);
  const [project, setProject] = useState(initial.project);
  const [items, setItems] = useState(initial.items);
  const [attachments, setAttachments] = useState(initial.attachments);
  const [approval, setApproval] = useState(initial.approval);

  const [showVaultPicker, setShowVaultPicker] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [exportingMode, setExportingMode] = useState('');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [confirmClearAttachments, setConfirmClearAttachments] = useState(false);
  const [highlightedAttachmentId, setHighlightedAttachmentId] = useState('');
  const [saveBadge, setSaveBadge] = useState('Auto-Saved');
  const [toast, setToast] = useState('');

  const jsonInputRef = useRef(null);
  const attachmentInputRef = useRef(null);
  const attachmentsRef = useRef(attachments);
  const highlightTimerRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    attachmentsRef.current = attachments;
    if (attachments.length === 0) setConfirmClearAttachments(false);
  }, [attachments]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const notify = useCallback((msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3600);
  }, []);

  const highlightAttachment = useCallback((id) => {
    if (!id) return;
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    setHighlightedAttachmentId(id);
    highlightTimerRef.current = setTimeout(() => setHighlightedAttachmentId(''), 2200);
  }, []);

  const exporting = Boolean(exportingMode);
  const activeAccent = useMemo(
    () => (brand.enabled ? normalizeHexAccent(brand.accentColor, '#D4AF37') : '#D4AF37'),
    [brand.enabled, brand.accentColor]
  );
  const activeAgencyName = useMemo(
    () => (brand.enabled && brand.agencyName?.trim() ? brand.agencyName.trim() : 'Your Agency'),
    [brand.enabled, brand.agencyName]
  );
  const safeIncludedRounds = safeRoundInt(project.includedRounds, 20);
  const safeUsedRounds = safeRoundInt(project.usedRounds, 30);

  // Auto-save studio state to localStorage so F5 Refresh never loses user work
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const normalizedItems = items.map((it) => {
      const roundNumber = getItemRoundNumber(it);
      return {
        ...it,
        roundNumber,
        roundRef: formatRoundRef(roundNumber, safeIncludedRounds),
      };
    });
    const payload = {
      schema: 'v10-scope-gatekeeper-v2',
      savedAt: new Date().toISOString(),
      activePresetId,
      brand,
      project,
      items: normalizedItems,
      attachments,
      approval,
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setSaveBadge('Auto-Saved');
    } catch {
      // Fallback if large base64 attachments exceed browser 5MB quota
      try {
        const leanAttachments = attachments.filter((a) => !String(a.url || '').startsWith('data:'));
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ ...payload, attachments: leanAttachments })
        );
        setSaveBadge('Saved (Use .JSON for large uploads)');
      } catch {
        setSaveBadge('Use Save .JSON');
      }
    }
  }, [activePresetId, brand, project, items, attachments, approval, safeIncludedRounds]);

  const rushTier = useMemo(
    () => RUSH_TIERS.find((t) => t.id === project.rushTierId) || RUSH_TIERS[0],
    [project.rushTierId]
  );

  const overageRounds = Math.max(0, safeUsedRounds - safeIncludedRounds);
  const isOutOfScopeLocked = overageRounds > 0;
  const safeTaxRate = normalizeTaxRate(project.taxRate);
  const safeDepositPct = normalizeDepositPct(project.depositPct ?? 50);

  const hasCanvasSignature = Boolean(approval.signatureDataUrl && String(approval.signatureDataUrl).trim());
  const isAuthorized = Boolean(approval.authorized);
  const isSignedWithInk = isAuthorized && hasCanvasSignature;

  const addedAttachmentSrcs = useMemo(() => {
    const srcs = [];
    for (const att of attachments) {
      if (att?.sourceSrc && !String(att.sourceSrc).startsWith('data:')) srcs.push(att.sourceSrc);
      if (att?.url && !String(att.url).startsWith('data:')) srcs.push(att.url);
    }
    return srcs;
  }, [attachments]);

  const financials = useMemo(() => {
    let inScopeValue = 0;
    let outOfScopeBase = 0;
    let outOfScopeHours = 0;

    items.forEach((item) => {
      const lineBase = getItemLineAmount(item);
      if (item.scope === 'in-scope') {
        inScopeValue = roundCents(inScopeValue + lineBase);
      } else {
        outOfScopeBase = roundCents(outOfScopeBase + lineBase);
        if (item.billingType === 'hourly') {
          outOfScopeHours = roundCents(outOfScopeHours + safeNonNeg(item.hours));
        }
      }
    });

    const roundOverageFee = roundCents(overageRounds * safeNonNeg(project.extraRoundFee));
    const billablePreRush = roundCents(outOfScopeBase + roundOverageFee);
    const rushSurcharge = roundCents(billablePreRush * (rushTier.multiplier - 1));
    const subtotal = roundCents(billablePreRush + rushSurcharge);
    const taxAmount = roundCents(subtotal * (safeTaxRate / 100));
    const grandTotal = roundCents(subtotal + taxAmount);
    const depositDue = roundCents(grandTotal * (safeDepositPct / 100));
    const balanceDue = roundCents(grandTotal - depositDue);

    return {
      inScopeValue,
      outOfScopeBase,
      outOfScopeHours,
      roundOverageFee,
      billablePreRush,
      rushSurcharge,
      subtotal,
      taxAmount,
      grandTotal,
      depositDue,
      balanceDue,
    };
  }, [items, overageRounds, project.extraRoundFee, safeTaxRate, safeDepositPct, rushTier.multiplier]);

  const updateProject = (patch) => setProject((p) => ({ ...p, ...patch }));
  const updateApproval = (patch) => setApproval((a) => ({ ...a, ...patch }));

  const applyPreset = (preset) => {
    const presetIncluded = safeRoundInt(preset.state.project.includedRounds, 20);
    setActivePresetId(preset.id);
    setProject({ ...preset.state.project });
    setItems(preset.state.items.map((it, idx) => normalizeLoadedItem(it, idx, presetIncluded)));
    setAttachments([]);
    setConfirmClearAttachments(false);
    setApproval({
      ...preset.state.approval,
      signedAt: new Date().toISOString().slice(0, 10),
      signedTimestamp: preset.state.approval.authorized ? formatUtcTimestamp() : '',
    });
    notify(`Loaded preset: ${preset.shortLabel}`);
  };

  const handleStartBlank = () => {
    const blank = createBlankChangeOrderState(brand, project.currency);
    setActivePresetId('blank');
    setProject(blank.project);
    setItems(blank.items);
    setAttachments([]);
    setConfirmClearAttachments(false);
    setApproval(blank.approval);
    notify('Started Blank Change-Order — sample ledger cleared');
  };

  const handleResetDemo = () => {
    const defaultIncluded = safeRoundInt(DEFAULT_PRESET.state.project.includedRounds, 20);
    setActivePresetId(DEFAULT_PRESET.id);
    setBrand({ ...DEFAULT_PRESET.state.brand });
    setProject({ ...DEFAULT_PRESET.state.project });
    setItems(DEFAULT_PRESET.state.items.map((it, idx) => normalizeLoadedItem(it, idx, defaultIncluded)));
    setAttachments([]);
    setConfirmClearAttachments(false);
    setApproval({
      ...DEFAULT_PRESET.state.approval,
      signedAt: new Date().toISOString().slice(0, 10),
      signedTimestamp: DEFAULT_PRESET.state.approval.authorized ? formatUtcTimestamp() : '',
    });
    notify('Restored Swiss Watch & 3D Campaign demo');
  };

  const addItem = (scope = 'out-of-scope') => {
    const id = `cr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const todayStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const defaultRound =
      scope === 'out-of-scope'
        ? Math.max(1, safeUsedRounds || safeIncludedRounds + 1)
        : Math.max(1, Math.min(safeUsedRounds || 1, Math.max(1, safeIncludedRounds)));
    setItems((prev) => [
      ...prev,
      {
        id,
        title: scope === 'out-of-scope' ? 'New Unscoped Deliverable / Executive Revision' : 'In-Scope Adjustment',
        category: scope === 'out-of-scope' ? 'Scope Expansion' : 'Included QA',
        scope,
        billingType: 'hourly',
        hours: 4,
        rate: 225,
        flatFee: 900,
        roundNumber: defaultRound,
        roundRef: formatRoundRef(defaultRound, safeIncludedRounds),
        requestNote: `Requested via Email/Slack · ${todayStr}`,
      },
    ]);
  };

  const updateItem = (id, patch) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== id) return it;
        const next = { ...it, ...patch };
        if ('roundNumber' in patch || 'roundRef' in patch) {
          const roundNumber = parseRoundNumber(
            'roundNumber' in patch ? patch.roundNumber : patch.roundRef,
            getItemRoundNumber(it)
          );
          next.roundNumber = roundNumber;
          next.roundRef = formatRoundRef(roundNumber, safeIncludedRounds);
        }
        return next;
      })
    );
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
    notify('Removed line item from ledger');
  };

  const duplicateItem = (id) => {
    setItems((prev) => {
      const idx = prev.findIndex((it) => it.id === id);
      if (idx === -1) return prev;
      const src = prev[idx];
      const roundNumber = getItemRoundNumber(src);
      const copy = {
        ...src,
        id: `cr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: `${src.title} (Copy)`,
        roundNumber,
        roundRef: formatRoundRef(roundNumber, safeIncludedRounds),
      };
      const next = [...prev];
      next.splice(idx + 1, 0, copy);
      return next;
    });
    notify('Duplicated line item');
  };

  const moveItem = (index, direction) => {
    setItems((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  // Visual Scope Attachments: Upload Images (JPG/PNG/WebP), PDF Briefs, Ctrl+V Paste, & Clean V10 Luxury Vault
  const ingestFiles = useCallback(
    async (fileList, sourceLabel = 'Uploaded Screenshot') => {
      const files = Array.from(fileList || []);
      if (!files.length) return;
      const added = [];
      let skippedDuplicates = 0;
      let skippedLimit = 0;
      let firstDupId = '';
      const dateTag = new Date().toISOString().slice(0, 10);
      const currentList = attachmentsRef.current || [];

      for (const file of files) {
        if (currentList.length + added.length >= MAX_ATTACHMENTS) {
          skippedLimit += 1;
          continue;
        }

        const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
        const isImage = file.type.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(file.name || '');
        if (!isPdf && !isImage) continue;

        let fileSha256 = '';
        try {
          const buf = await file.arrayBuffer();
          fileSha256 = await computeArrayBufferSha256(buf);
        } catch {
          fileSha256 = '';
        }

        const preDup = findDuplicateAttachment([...currentList, ...added], {
          fileName: sourceLabel === 'Clipboard Paste' ? '' : file.name || '',
          fileSize: sourceLabel === 'Clipboard Paste' ? 0 : file.size || 0,
          sha256: fileSha256,
        });
        if (preDup) {
          skippedDuplicates += 1;
          if (!firstDupId) firstDupId = preDup.id;
          continue;
        }

        if (isPdf) {
          try {
            const parsedPdf = await processUploadedPdfFile(file);
            if (parsedPdf) {
              const pdfSha = parsedPdf.sha256 || fileSha256;
              const pdfDup = findDuplicateAttachment([...currentList, ...added], {
                fileName: file.name || '',
                fileSize: parsedPdf.sizeBytes || file.size || 0,
                sha256: pdfSha,
              });
              if (pdfDup) {
                skippedDuplicates += 1;
                if (!firstDupId) firstDupId = pdfDup.id;
                continue;
              }
              const cards = buildPdfMoodboardVisualCards(parsedPdf, activeAccent);
              cards.slice(0, 2).forEach((card, idx) => {
                if (currentList.length + added.length >= MAX_ATTACHMENTS) {
                  skippedLimit += 1;
                  return;
                }
                added.push({
                  id: `att-pdf-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
                  url: card.url,
                  caption: `${file.name} — ${parsedPdf.pageCount}p Brief (Plate ${idx + 1})`,
                  sourceType: 'pdf',
                  sourceBadge: `PDF Brief · ${formatFileSize(parsedPdf.sizeBytes)}`,
                  meta: `SHA-256: ${parsedPdf.sha256Short || (pdfSha ? pdfSha.slice(0, 12) : 'verified')}`,
                  fileName: file.name || '',
                  fileSize: parsedPdf.sizeBytes || file.size || 0,
                  sha256: pdfSha ? `${pdfSha}#p${idx + 1}` : '',
                  fileSha256: pdfSha || '',
                  addedAt: dateTag,
                });
              });
            }
          } catch {
            notify(`Could not parse PDF: ${file.name}`);
          }
        } else if (isImage) {
          try {
            const dataUrl = await compressImageFileToDataUrl(file);
            const postDup = findDuplicateAttachment([...currentList, ...added], {
              url: dataUrl,
              fileName: sourceLabel === 'Clipboard Paste' ? '' : file.name || '',
              fileSize: sourceLabel === 'Clipboard Paste' ? 0 : file.size || 0,
              sha256: fileSha256,
            });
            if (postDup) {
              skippedDuplicates += 1;
              if (!firstDupId) firstDupId = postDup.id;
              continue;
            }
            const cleanName = (file.name || 'Client-Request-Screenshot').replace(/\.[^.]+$/, '');
            const shaShort = fileSha256 ? ` · SHA ${fileSha256.slice(0, 8)}` : '';
            added.push({
              id: `att-img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              url: dataUrl,
              caption:
                sourceLabel === 'Clipboard Paste'
                  ? `Client Request Screenshot (${dateTag})`
                  : cleanName,
              sourceType: sourceLabel === 'Clipboard Paste' ? 'paste' : 'upload',
              sourceBadge: sourceLabel,
              meta: `${file.size ? formatFileSize(file.size) : 'Image Proof'}${shaShort}`,
              fileName: sourceLabel === 'Clipboard Paste' ? '' : file.name || '',
              fileSize: file.size || 0,
              sha256: fileSha256,
              fileSha256,
              addedAt: dateTag,
            });
          } catch {
            notify(`Could not read image: ${file.name || 'clipboard'}`);
          }
        }
      }

      if (added.length > 0) {
        setAttachments((prev) => deduplicateAttachmentsList([...prev, ...added]));
        const dupNote =
          skippedDuplicates > 0
            ? ` · ${skippedDuplicates} duplicate${skippedDuplicates > 1 ? 's' : ''} skipped`
            : '';
        const limitNote = skippedLimit > 0 ? ` · max ${MAX_ATTACHMENTS} reached` : '';
        notify(
          sourceLabel === 'Clipboard Paste'
            ? `Pasted ${added.length} screenshot proof from clipboard${dupNote}${limitNote}`
            : `Added ${added.length} visual scope attachment${added.length > 1 ? 's' : ''}${dupNote}${limitNote}`
        );
      } else if (skippedDuplicates > 0) {
        highlightAttachment(firstDupId);
        notify(
          skippedDuplicates === 1
            ? 'Already attached — duplicate file skipped'
            : `Skipped ${skippedDuplicates} duplicate files already attached`
        );
      } else if (skippedLimit > 0) {
        notify(`Maximum ${MAX_ATTACHMENTS} visual scope attachments reached — remove one first`);
      }
    },
    [activeAccent, notify, highlightAttachment]
  );

  // Global Ctrl+V clipboard image paste listener
  useEffect(() => {
    const onPaste = (e) => {
      const clipItems = Array.from(e.clipboardData?.items || []);
      const imgFiles = clipItems
        .filter((it) => it.kind === 'file' && it.type.startsWith('image/'))
        .map((it) => it.getAsFile())
        .filter(Boolean);
      if (imgFiles.length > 0) {
        e.preventDefault();
        ingestFiles(imgFiles, 'Clipboard Paste');
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [ingestFiles]);

  const handleSelectVaultAttachment = (asset) => {
    if (!asset?.src) return;
    const resolvedUrl = asset.resolvedSrc || asset.src;
    const existing = findDuplicateAttachment(attachmentsRef.current, {
      sourceSrc: asset.src,
      url: resolvedUrl,
    });
    if (existing) {
      highlightAttachment(existing.id);
      notify(`Already attached: ${asset.label || 'V10 Scene'} — duplicate skipped`);
      return;
    }
    if ((attachmentsRef.current || []).length >= MAX_ATTACHMENTS) {
      notify(`Maximum ${MAX_ATTACHMENTS} visual scope attachments reached — remove one first`);
      return;
    }
    setAttachments((prev) =>
      deduplicateAttachmentsList([
        ...prev,
        {
          id: `att-vault-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sourceSrc: asset.src,
          url: resolvedUrl,
          caption: asset.label || asset.bundle || 'V10 Luxury Reference Scene',
          sourceType: 'vault',
          sourceBadge: 'V10 Luxury Vault',
          meta: asset.bundle || 'Clean Commercial Scene',
          addedAt: new Date().toISOString().slice(0, 10),
        },
      ])
    );
    notify(`Attached clean reference: ${asset.label || 'V10 Scene'}`);
  };

  const updateAttachmentCaption = (id, caption) => {
    setAttachments((prev) => prev.map((a) => (a.id === id ? { ...a, caption } : a)));
  };

  const removeAttachment = (id) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
    notify('Removed visual attachment');
  };

  const handleClearAllAttachments = () => {
    setAttachments([]);
    setConfirmClearAttachments(false);
    notify('Cleared all visual scope attachments');
  };

  const handleSaveJson = () => {
    const normalizedItems = items.map((it) => {
      const roundNumber = getItemRoundNumber(it);
      return {
        ...it,
        roundNumber,
        roundRef: formatRoundRef(roundNumber, safeIncludedRounds),
      };
    });
    const payload = {
      schema: 'v10-scope-gatekeeper-v2',
      exportedAt: new Date().toISOString(),
      activePresetId,
      brand: {
        ...DEFAULT_AGENCY_BRAND,
        ...brand,
        accentColor: normalizeHexAccent(brand.accentColor, DEFAULT_AGENCY_BRAND.accentColor),
      },
      project,
      items: normalizedItems,
      attachments,
      approval,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    triggerDownload(blob, `${project.coNumber || 'change-order'}.v10.json`);
    notify('Saved Change-Order project (.JSON)');
  };

  const handleLoadJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (parsed.activePresetId) setActivePresetId(parsed.activePresetId);
        if (parsed.brand && typeof parsed.brand === 'object') {
          setBrand({
            ...DEFAULT_AGENCY_BRAND,
            ...parsed.brand,
            accentColor: normalizeHexAccent(parsed.brand.accentColor, DEFAULT_AGENCY_BRAND.accentColor),
          });
        }
        let nextIncluded = safeIncludedRounds;
        if (parsed.project && typeof parsed.project === 'object') {
          nextIncluded = safeRoundInt(parsed.project.includedRounds ?? DEFAULT_PRESET.state.project.includedRounds, 20);
          setProject({
            ...DEFAULT_PRESET.state.project,
            ...parsed.project,
            currency: CURRENCIES[parsed.project.currency] ? parsed.project.currency : DEFAULT_PRESET.state.project.currency,
            includedRounds: nextIncluded,
            usedRounds: safeRoundInt(parsed.project.usedRounds ?? DEFAULT_PRESET.state.project.usedRounds, 30),
            extraRoundFee: safeNonNeg(parsed.project.extraRoundFee ?? DEFAULT_PRESET.state.project.extraRoundFee),
            taxRate: normalizeTaxRate(parsed.project.taxRate ?? 0),
            depositPct: normalizeDepositPct(parsed.project.depositPct ?? 50),
          });
        }
        if (Array.isArray(parsed.items)) {
          setItems(parsed.items.map((it, idx) => normalizeLoadedItem(it, idx, nextIncluded)));
        }
        if (Array.isArray(parsed.attachments)) {
          setAttachments(deduplicateAttachmentsList(parsed.attachments));
        }
        if (parsed.approval && typeof parsed.approval === 'object') {
          setApproval({ ...DEFAULT_PRESET.state.approval, ...parsed.approval });
        }
        setConfirmClearAttachments(false);
        notify('Loaded Change-Order project (.JSON)');
      } catch {
        notify('Invalid project JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const buildClientApprovalSummaryText = () => {
    const agencyLabel = brand.enabled && brand.agencyName?.trim() ? brand.agencyName.trim() : 'Agency Operations';
    const outItems = items.filter((it) => it.scope === 'out-of-scope');
    const inItems = items.filter((it) => it.scope === 'in-scope');
    const approvalStatusText = isSignedWithInk
      ? 'E-SIGNED & DIGITALLY AUTHORIZED (HANDWRITTEN CANVAS SIGNATURE)'
      : isAuthorized
        ? 'DIGITALLY AUTHORIZED VIA CHECKBOX (NO DRAWN E-SIGNATURE)'
        : 'AWAITING CLIENT APPROVAL';
    const timestampLabel = approval.signedTimestamp || approval.signedAt || new Date().toISOString().slice(0, 10);
    const lines = [
      `CHANGE-ORDER ADDENDUM SUMMARY — ${project.coNumber || 'CO-DRAFT'}`,
      `Agency: ${agencyLabel}${brand.enabled && brand.email ? ` (${brand.email})` : ''}`,
      `Project: ${project.projectTitle || 'Untitled Project'}`,
      `Client: ${project.clientCompany || 'Client Entity'}${project.clientContact ? ` · Attn: ${project.clientContact}` : ''}`,
      `Master SOW Ref: ${project.masterSowRef || 'N/A'}`,
      '',
      `REVISION TOKEN STATUS: ${isOutOfScopeLocked ? 'OUT-OF-SCOPE LOCK ACTIVE' : 'WITHIN CONTRACTED SCOPE'}`,
      `• Included Rounds: ${safeIncludedRounds} | Used Rounds: ${safeUsedRounds} | Overage Rounds: ${overageRounds}`,
      '',
      `BILLABLE OUT-OF-SCOPE ITEMS (${outItems.length}):`,
      ...(outItems.length
        ? outItems.map((it, i) => {
            const amt = getItemLineAmount(it);
            const roundLabel = formatRoundRef(getItemRoundNumber(it), safeIncludedRounds);
            const basis =
              it.billingType === 'flat'
                ? 'Flat Fee'
                : `${safeNonNeg(it.hours)}h × ${fmtMoney(it.rate, project.currency)}`;
            const noteStr = it.requestNote ? ` | Ref: ${it.requestNote}` : '';
            return `${i + 1}. ${it.title} [${roundLabel}] (${basis}) — ${fmtMoney(amt, project.currency)}${noteStr}`;
          })
        : ['• No out-of-scope deliverables logged yet.']),
      '',
      ...(inItems.length
        ? [
            `INCLUDED IN-SCOPE ITEMS LOGGED (${inItems.length} · Waived Value: ${fmtMoney(financials.inScopeValue, project.currency)}):`,
            ...inItems.map((it) => {
              const roundLabel = formatRoundRef(getItemRoundNumber(it), safeIncludedRounds);
              return `• ${it.title} [${roundLabel}] (${fmtZero(project.currency)} Included)`;
            }),
            '',
          ]
        : []),
      'FINANCIAL BREAKDOWN:',
      `• Out-of-Scope Deliverables: ${fmtMoney(financials.outOfScopeBase, project.currency)}`,
      `• Revision Cap Overage (${overageRounds} × ${fmtMoney(project.extraRoundFee, project.currency)}): ${fmtMoney(financials.roundOverageFee, project.currency)}`,
      `• Rush SLA (${rushTier.label} · ${rushTier.badge}): +${fmtMoney(financials.rushSurcharge, project.currency)}`,
      `• Taxable Subtotal: ${fmtMoney(financials.subtotal, project.currency)}`,
      `• Tax / VAT (${safeTaxRate}%): ${fmtMoney(financials.taxAmount, project.currency)}`,
      `• ${isAuthorized ? 'TOTAL ADDENDUM AUTHORIZED' : 'TOTAL CHANGE-ORDER QUOTE'}: ${fmtMoney(financials.grandTotal, project.currency)}`,
      `• ${safeDepositPct}% Mobilization Deposit Due to Commence: ${fmtMoney(financials.depositDue, project.currency)}`,
      `• Remaining Balance (${roundCents(100 - safeDepositPct)}%): ${fmtMoney(financials.balanceDue, project.currency)}`,
      '',
      ...(attachments.length
        ? [`Visual Scope Proofs Attached: ${attachments.length} file(s)`, '']
        : []),
      `APPROVAL STATUS: ${approvalStatusText}`,
      `Signatory: ${approval.approverName || 'Pending'}${approval.poNumber ? ` | PO Ref: ${approval.poNumber}` : ''} | Timestamp: ${timestampLabel}`,
      `Payment Terms: ${approval.paymentMethod || 'Standard Wire / ACH'}`,
      '',
      'Please reply "APPROVED" or return the countersigned Change-Order Addendum PDF to unlock immediate production.',
    ];
    return lines.join('\n');
  };

  const handleCopyApprovalSummary = async () => {
    const text = buildClientApprovalSummaryText();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedSummary(true);
    notify('Copied Client Approval Summary (ready for Email / Slack)');
    setTimeout(() => setCopiedSummary(false), 2400);
  };

  const handleExportPdf = async (mode = 'draft') => {
    const isDraft = mode === 'draft';
    if (!isDraft && !isAuthorized) {
      notify('Check the Client Authorization box first, or use Export Draft Quote PDF');
      return;
    }

    const pdfAuthorized = !isDraft && isAuthorized;
    const pdfHasInk = pdfAuthorized && hasCanvasSignature;
    const timestampDisplay = approval.signedTimestamp || approval.signedAt || formatUtcTimestamp();

    setExportingMode(mode);
    try {
      const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#ffffff' });
      const logoJpeg =
        brand.enabled && brand.logoDataUrl
          ? await imageUrlToPdfJpeg(brand.logoDataUrl, 240, 240, 0.92, '#090b10')
          : null;
      const accent = activeAccent;

      const headerTitle = isDraft
        ? 'CHANGE-ORDER DRAFT QUOTE & SCOPE ESTIMATE'
        : pdfHasInk
          ? 'SIGNED CHANGE-ORDER ADDENDUM & PAYMENT AUTHORIZATION'
          : 'AUTHORIZED CHANGE-ORDER ADDENDUM';

      drawAgencyPdfHeader(pdf, brand, {
        title: headerTitle,
        subtitle: `MASTER SOW: ${project.masterSowRef || 'TBD'}`,
        docRef: isDraft ? `${project.coNumber || 'CO-DRAFT'} · DRAFT` : project.coNumber || 'CO-FINAL',
        logoJpeg,
        isProUnlocked,
      });

      let y = 112;

      // Client & Engagement Card
      pdf.rect(40, y, 515, 76, { fill: '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.7 });
      pdf.text('CLIENT & ENGAGEMENT METADATA', 52, y + 16, { size: 8, font: 'F2', color: '#64748b' });
      pdf.text(`Project: ${project.projectTitle || 'Untitled Client Project'}`, 52, y + 32, {
        size: 10.5,
        font: 'F2',
        color: '#0f172a',
      });
      pdf.text(
        `Client Entity: ${project.clientCompany || 'TBD'}  |  Contact: ${project.clientContact || 'TBD'}${project.clientTitle ? ` (${project.clientTitle})` : ''}`,
        52,
        y + 48,
        { size: 8.5, font: 'F1', color: '#334155' }
      );
      pdf.text(
        `Email: ${project.clientEmail || 'TBD'}  |  Turnaround SLA: ${rushTier.label} (${rushTier.multiplier.toFixed(2)}x)  |  Currency: ${project.currency}`,
        52,
        y + 63,
        { size: 8.5, font: 'F1', color: '#475569' }
      );
      y += 90;

      // Revision Token Audit Banner
      const bannerBg = isOutOfScopeLocked ? '#fef2f2' : '#ecfdf5';
      const bannerStroke = isOutOfScopeLocked ? '#ef4444' : '#10b981';
      const bannerFg = isOutOfScopeLocked ? '#991b1b' : '#065f46';
      pdf.rect(40, y, 515, 44, { fill: bannerBg, stroke: bannerStroke, lineWidth: 1 });
      pdf.text(
        isOutOfScopeLocked
          ? 'REVISION TOKEN AUDIT: OUT-OF-SCOPE LOCK ACTIVE'
          : 'REVISION TOKEN AUDIT: WITHIN CONTRACTED CAP',
        52,
        y + 18,
        { size: 9.5, font: 'F2', color: bannerFg }
      );
      pdf.text(
        `Included Rounds: ${safeIncludedRounds}   |   Used Rounds: ${safeUsedRounds}   |   Overage Rounds: ${overageRounds}   |   Overage Fee: ${fmtMoney(financials.roundOverageFee, project.currency)}`,
        52,
        y + 34,
        { size: 8.5, font: 'F1', color: '#1e293b' }
      );
      y += 58;

      // Itemized Table Header
      pdf.text(`ITEMIZED CHANGE-REQUEST LEDGER (${items.length})`, 40, y, {
        size: 9.5,
        font: 'F2',
        color: '#0f172a',
      });
      y += 12;
      pdf.rect(40, y, 515, 22, { fill: '#0f172a' });
      pdf.text('DELIVERABLE / REQUEST', 48, y + 14, { size: 7.8, font: 'F2', color: '#ffffff' });
      pdf.text('CLASSIFICATION', 300, y + 14, { size: 7.8, font: 'F2', color: '#ffffff' });
      pdf.text('BASIS', 392, y + 14, { size: 7.8, font: 'F2', color: '#ffffff' });
      pdf.text('BILLABLE', 545, y + 14, { size: 7.8, font: 'F2', color: accent, align: 'right' });
      y += 22;

      if (items.length === 0) {
        pdf.rect(40, y, 515, 28, { fill: '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.4 });
        pdf.text('No line items logged in this Change-Order Ledger.', 48, y + 17, {
          size: 8.2,
          font: 'F1',
          color: '#64748b',
        });
        y += 28;
      }

      items.forEach((item, idx) => {
        const hasNote = Boolean(item.requestNote && item.requestNote.trim());
        const rowH = hasNote ? 34 : 26;
        if (y + rowH > 670) {
          pdf.addPage('#ffffff');
          drawAgencyPdfHeader(pdf, brand, {
            title: isDraft ? 'CHANGE-ORDER DRAFT QUOTE (CONTINUED)' : 'CHANGE-ORDER ADDENDUM (CONTINUED)',
            subtitle: project.masterSowRef || 'TBD',
            docRef: project.coNumber || 'CO-DRAFT',
            logoJpeg,
            isProUnlocked,
          });
          y = 116;
        }
        pdf.rect(40, y, 515, rowH, {
          fill: idx % 2 === 0 ? '#ffffff' : '#f8fafc',
          stroke: '#e2e8f0',
          lineWidth: 0.4,
        });
        const lineAmt = item.scope === 'in-scope' ? 0 : getItemLineAmount(item);
        const basis =
          item.billingType === 'flat'
            ? 'Flat Fee'
            : `${safeNonNeg(item.hours)}h x ${fmtMoney(item.rate, project.currency)}`;
        const dynamicRoundLabel = formatRoundRef(getItemRoundNumber(item), safeIncludedRounds);
        const titleTrim =
          item.title.length > 46 ? `${item.title.slice(0, 44)}...` : item.title || 'Untitled Request';
        pdf.text(titleTrim, 48, y + 11, { size: 8.5, font: 'F2', color: '#0f172a' });
        pdf.text(`${item.category || 'General'}  |  ${dynamicRoundLabel}`, 48, y + 21, {
          size: 7.2,
          font: 'F1',
          color: '#64748b',
        });
        if (hasNote) {
          const noteTrim =
            item.requestNote.length > 58
              ? `${item.requestNote.slice(0, 56)}...`
              : item.requestNote;
          pdf.text(`Source: ${noteTrim}`, 48, y + 30, { size: 6.8, font: 'F1', color: '#475569' });
        }
        pdf.text(
          item.scope === 'in-scope' ? `IN-SCOPE (${fmtZero(project.currency)})` : 'OUT-OF-SCOPE',
          300,
          y + 15,
          {
            size: 7.8,
            font: 'F2',
            color: item.scope === 'in-scope' ? '#059669' : '#dc2626',
          }
        );
        pdf.text(basis, 392, y + 15, { size: 7.8, font: 'F1', color: '#334155' });
        pdf.text(
          item.scope === 'in-scope' ? 'INCLUDED' : fmtMoney(lineAmt, project.currency),
          545,
          y + 15,
          { size: 8.5, font: 'F2', color: '#0f172a', align: 'right' }
        );
        y += rowH;
      });

      y += 14;
      if (y > 505) {
        pdf.addPage('#ffffff');
        drawAgencyPdfHeader(pdf, brand, {
          title: isDraft
            ? 'DRAFT QUOTE FINANCIAL SUMMARY & SIGN-OFF'
            : 'CHANGE-ORDER FINANCIAL SUMMARY & AUTHORIZATION',
          subtitle: project.masterSowRef || 'TBD',
          docRef: project.coNumber || 'CO-DRAFT',
          logoJpeg,
          isProUnlocked,
        });
        y = 116;
      }

      // Financial Summary Box (Right) + Terms (Left)
      const summaryBoxH = 140;
      pdf.rect(40, y, 275, summaryBoxH, { fill: '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.6 });
      pdf.text('ADDENDUM TERMS & PRODUCTION LOCK', 50, y + 16, { size: 8, font: 'F2', color: '#0f172a' });
      pdf.paragraph(project.notes || 'Standard Master SOW terms apply.', 50, y + 32, {
        size: 8,
        leading: 11.5,
        maxChars: 44,
        color: '#334155',
      });
      pdf.text(`Agency Entity: ${activeAgencyName}`, 50, y + 96, {
        size: 7.4,
        font: 'F2',
        color: '#334155',
      });
      pdf.text(`Payment Schedule: ${approval.paymentMethod || 'Wire / ACH'}`, 50, y + 110, {
        size: 7.4,
        font: 'F2',
        color: '#0f172a',
      });
      pdf.text(
        `Complimentary In-Scope Value Logged: ${fmtMoney(financials.inScopeValue, project.currency)}`,
        50,
        y + 125,
        { size: 7.4, font: 'F1', color: '#059669' }
      );

      pdf.rect(327, y, 228, summaryBoxH, { fill: '#090b10', stroke: accent, lineWidth: 1 });
      const rows = [
        ['Out-of-Scope Deliverables', fmtMoney(financials.outOfScopeBase, project.currency), '#e2e8f0'],
        [`Revision Cap Overage (${overageRounds}x)`, fmtMoney(financials.roundOverageFee, project.currency), '#fca5a5'],
        [`Rush SLA (${rushTier.badge})`, `+${fmtMoney(financials.rushSurcharge, project.currency)}`, '#fcd34d'],
        ['Taxable Subtotal', fmtMoney(financials.subtotal, project.currency), '#ffffff'],
        [`Tax / VAT (${safeTaxRate}%)`, fmtMoney(financials.taxAmount, project.currency), '#cbd5e1'],
      ];
      let ry = y + 18;
      rows.forEach(([lbl, val, col]) => {
        pdf.text(lbl, 338, ry, { size: 7.8, font: 'F1', color: '#94a3b8' });
        pdf.text(val, 544, ry, { size: 8.2, font: 'F2', color: col, align: 'right' });
        ry += 14;
      });
      pdf.line(338, ry - 4, 544, ry - 4, { stroke: accent, lineWidth: 0.8 });
      pdf.text(isDraft ? 'TOTAL DRAFT QUOTE' : 'TOTAL ADDENDUM AUTHORIZED', 338, ry + 11, {
        size: 8.2,
        font: 'F2',
        color: '#ffffff',
      });
      pdf.text(fmtMoney(financials.grandTotal, project.currency), 544, ry + 11, {
        size: 11.2,
        font: 'F2',
        color: accent,
        align: 'right',
      });
      pdf.text(
        `${safeDepositPct}% Deposit to Commence: ${fmtMoney(financials.depositDue, project.currency)}`,
        338,
        ry + 25,
        { size: 7.3, font: 'F1', color: '#34d399' }
      );
      pdf.text(
        `Balance (${roundCents(100 - safeDepositPct)}%): ${fmtMoney(financials.balanceDue, project.currency)}`,
        338,
        ry + 37,
        { size: 7.1, font: 'F1', color: '#94a3b8' }
      );

      y += summaryBoxH + 14;

      // Digital Approval & Payment Authorization Signature Block
      const sigJpeg = pdfHasInk
        ? await imageUrlToPdfJpeg(approval.signatureDataUrl, 420, 140, 0.92, '#ffffff')
        : null;

      pdf.rect(40, y, 515, 122, { fill: '#ffffff', stroke: pdfAuthorized ? accent : '#cbd5e1', lineWidth: 0.9 });
      pdf.rect(40, y, 4, 122, { fill: isDraft ? '#f59e0b' : pdfHasInk ? '#10b981' : '#0284c7' });

      const approvalHeading = isDraft
        ? 'CLIENT APPROVAL & COUNTERSIGNATURE (DRAFT QUOTE — UNSIGNED)'
        : pdfHasInk
          ? 'FORMAL CLIENT E-SIGNATURE & PAYMENT AUTHORIZATION'
          : 'FORMAL CLIENT DIGITAL AUTHORIZATION (CHECKBOX CONFIRMED)';

      pdf.text(approvalHeading, 54, y + 18, {
        size: 8.5,
        font: 'F2',
        color: '#0f172a',
      });
      pdf.text(
        `Authorized Signatory: ${approval.approverName || 'Pending'}${approval.approverTitle ? ` (${approval.approverTitle})` : ''}`,
        54,
        y + 36,
        { size: 8.3, font: 'F1', color: '#1e293b' }
      );
      pdf.text(
        `Purchase Order / Billing Ref: ${approval.poNumber || 'TBD'}   |   Agency: ${activeAgencyName}`,
        54,
        y + 52,
        { size: 8.1, font: 'F1', color: '#475569' }
      );
      pdf.text(
        isDraft
          ? `Quote Issue Date: ${new Date().toISOString().slice(0, 10)}   |   Client Countersignature Required`
          : `${pdfHasInk ? 'Signed Timestamp' : 'Authorized Timestamp'}: ${timestampDisplay}`,
        54,
        y + 68,
        { size: 8.1, font: 'F1', color: '#475569' }
      );
      pdf.text(
        isDraft
          ? 'STATUS: UNSIGNED DRAFT QUOTE — FOR CLIENT REVIEW & AUTHORIZATION'
          : pdfHasInk
            ? 'STATUS: E-SIGNED & AUTHORIZED FOR IMMEDIATE BILLING & PRODUCTION'
            : 'STATUS: DIGITALLY AUTHORIZED VIA CHECKBOX (NO CANVAS E-SIGNATURE DRAWN)',
        54,
        y + 86,
        { size: 7.9, font: 'F2', color: isDraft ? '#d97706' : pdfHasInk ? '#059669' : '#0369a1' }
      );
      pdf.text(
        isDraft
          ? 'Document Type: Unexecuted Client Estimate (Work remains paused until authorized)'
          : pdfHasInk
            ? 'Verification: Handwritten Canvas e-Signature + Client Name + Timestamp Embedded'
            : 'Verification: Digital Authorization Checkbox Confirmed (No Drawn e-Signature)',
        54,
        y + 104,
        { size: 7.2, font: 'F1', color: '#64748b' }
      );

      // Right Signature / Authorization Box
      if (isDraft) {
        pdf.rect(360, y + 22, 180, 62, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.6 });
        pdf.text('UNSIGNED DRAFT QUOTE', 450, y + 48, {
          size: 8.2,
          font: 'F2',
          color: '#94a3b8',
          align: 'center',
        });
        pdf.text('Awaiting Client Authorization', 450, y + 63, {
          size: 7.2,
          font: 'F1',
          color: '#64748b',
          align: 'center',
        });
        pdf.line(360, y + 92, 540, y + 92, { stroke: '#94a3b8', lineWidth: 0.7 });
        pdf.text('Client Signature & Date (Pending)', 450, y + 105, {
          size: 7.1,
          font: 'F1',
          color: '#64748b',
          align: 'center',
        });
      } else if (pdfHasInk && sigJpeg?.bytes) {
        pdf.rect(360, y + 20, 180, 58, { fill: '#ffffff', stroke: '#cbd5e1', lineWidth: 0.6 });
        const sigBoxW = 174;
        const sigBoxH = 52;
        const sigScale = Math.min(sigBoxW / (sigJpeg.width || sigBoxW), sigBoxH / (sigJpeg.height || sigBoxH));
        const drawSigW = (sigJpeg.width || sigBoxW) * sigScale;
        const drawSigH = (sigJpeg.height || sigBoxH) * sigScale;
        const sigX = 363 + (sigBoxW - drawSigW) / 2;
        const sigY = y + 23 + (sigBoxH - drawSigH) / 2;
        pdf.addJpegImage(sigJpeg, sigX, sigY, drawSigW, drawSigH);
        pdf.line(360, y + 84, 540, y + 84, { stroke: '#0f172a', lineWidth: 0.8 });
        pdf.text(approval.approverName || 'Authorized Signatory', 450, y + 96, {
          size: 7.8,
          font: 'F2',
          color: '#0f172a',
          align: 'center',
        });
        pdf.text(`E-Signed: ${timestampDisplay}`, 450, y + 109, {
          size: 6.9,
          font: 'F1',
          color: '#059669',
          align: 'center',
        });
      } else {
        pdf.rect(360, y + 20, 180, 66, { fill: '#f0f9ff', stroke: '#7dd3fc', lineWidth: 0.7 });
        pdf.text('DIGITALLY AUTHORIZED', 450, y + 36, {
          size: 8.2,
          font: 'F2',
          color: '#0369a1',
          align: 'center',
        });
        pdf.text(approval.approverName || 'Authorized Signatory', 450, y + 51, {
          size: 8.8,
          font: 'F2',
          color: '#0f172a',
          align: 'center',
        });
        pdf.text('Checkbox Confirmed (No Ink Signature)', 450, y + 64, {
          size: 6.7,
          font: 'F1',
          color: '#475569',
          align: 'center',
        });
        pdf.text(timestampDisplay, 450, y + 76, {
          size: 6.6,
          font: 'F1',
          color: '#0369a1',
          align: 'center',
        });
        pdf.line(360, y + 94, 540, y + 94, { stroke: '#0f172a', lineWidth: 0.8 });
        pdf.text('Typed Digital Authorization Record', 450, y + 106, {
          size: 7.1,
          font: 'F1',
          color: '#64748b',
          align: 'center',
        });
      }

      // Visual Scope Attachments & Client Request Proof Pages (if attached)
      if (attachments.length > 0) {
        const prepared = [];
        for (const att of attachments) {
          const candidates = buildV10ImageFallbackCandidates({
            src: att.url,
            thumb: att.sourceSrc || att.url,
          });
          let jpeg = null;
          for (const cand of candidates) {
            jpeg = await imageUrlToPdfJpeg(cand, 760, 520, 0.85, '#0f172a');
            if (jpeg?.bytes) break;
          }
          if (jpeg?.bytes) {
            prepared.push({ att, jpeg });
          }
        }

        if (prepared.length > 0) {
          const perPage = 4;
          for (let pageIdx = 0; pageIdx < prepared.length; pageIdx += perPage) {
            pdf.addPage('#ffffff');
            drawAgencyPdfHeader(pdf, brand, {
              title: 'VISUAL SCOPE ATTACHMENTS & CLIENT REQUEST PROOF',
              subtitle: `MASTER SOW: ${project.masterSowRef || 'TBD'}`,
              docRef: project.coNumber || 'CO-DRAFT',
              logoJpeg,
              isProUnlocked,
            });

            pdf.text(
              `ANNEX EXHIBITS ${pageIdx + 1}-${Math.min(pageIdx + perPage, prepared.length)} OF ${prepared.length}  |  REFERENCED UNDER ${project.coNumber || 'CHANGE ORDER'}`,
              40,
              114,
              { size: 8.5, font: 'F2', color: '#0f172a' }
            );

            const slice = prepared.slice(pageIdx, pageIdx + perPage);
            slice.forEach(({ att, jpeg }, idx) => {
              const col = idx % 2;
              const row = Math.floor(idx / 2);
              const cardW = 248;
              const cardH = 305;
              const cx = 40 + col * 267;
              const cy = 128 + row * 324;

              pdf.rect(cx, cy, cardW, cardH, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.7 });
              pdf.rect(cx, cy, cardW, 22, { fill: '#0f172a' });
              pdf.text(`EXHIBIT #${pageIdx + idx + 1}  ·  ${String(att.sourceBadge || 'PROOF').toUpperCase()}`, cx + 8, cy + 14, {
                size: 7.4,
                font: 'F2',
                color: accent,
              });

              // Aspect-fit image inside 232x212 frame
              const boxW = cardW - 16;
              const boxH = 212;
              const ratio = Math.min(boxW / jpeg.width, boxH / jpeg.height);
              const drawW = jpeg.width * ratio;
              const drawH = jpeg.height * ratio;
              const imgX = cx + 8 + (boxW - drawW) / 2;
              const imgY = cy + 28 + (boxH - drawH) / 2;

              pdf.rect(cx + 8, cy + 28, boxW, boxH, { fill: '#0f172a' });
              pdf.addJpegImage(jpeg, imgX, imgY, drawW, drawH);

              const cap = String(att.caption || 'Attached Scope Proof').slice(0, 72);
              pdf.paragraph(cap, cx + 10, cy + 256, {
                size: 8.2,
                leading: 11,
                maxChars: 38,
                font: 'F2',
                color: '#0f172a',
              });
              pdf.text(
                `${att.meta || 'Client Scope Evidence'}${att.addedAt ? `  |  ${att.addedAt}` : ''}`,
                cx + 10,
                cy + 294,
                { size: 7, font: 'F1', color: '#64748b' }
              );
            });
          }
        }
      }

      const blob = pdf.buildBlob();
      const fileSuffix = isDraft ? 'Draft-Quote' : pdfHasInk ? 'Signed-Addendum' : 'Authorized-Addendum';
      triggerDownload(blob, `${project.coNumber || 'change-order'}-${fileSuffix}.pdf`);
      notify(
        isDraft
          ? 'Exported Draft Change-Order Quote PDF (unsigned client estimate)'
          : pdfHasInk
            ? 'Exported Signed Change-Order Addendum Vector PDF (with canvas e-signature)'
            : 'Exported Authorized Change-Order Addendum PDF (checkbox authorization)'
      );
    } catch (err) {
      console.error(err);
      notify('PDF export failed — check inputs');
    } finally {
      setExportingMode('');
    }
  };

  return (
    <div className="flex-1 bg-[radial-gradient(ellipse_at_top,#151926_0%,#07090e_62%)] min-w-0 overflow-x-hidden">
      <div className="max-w-[1520px] mx-auto px-4 sm:px-6 py-5 space-y-5 min-w-0">
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-emerald-500 text-black font-black text-xs shadow-2xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{toast}</span>
          </div>
        )}

        {/* White-Label Agency Header Bar */}
        <WhiteLabelAgencyBar
          brand={brand}
          onChange={setBrand}
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
        />

        {/* 4 B2B Industry Presets + Start Blank Change-Order + Reset Demo */}
        <div className="rounded-2xl border border-white/10 bg-[#0d1119]/95 p-3.5 space-y-2.5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                B2B Industry Change-Order Templates &amp; Quick Start
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[9px] font-bold text-emerald-300">
                {saveBadge}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="v10-start-blank-co-btn"
                onClick={handleStartBlank}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black uppercase tracking-wider border flex items-center gap-1.5 transition-colors cursor-pointer ${
                  activePresetId === 'blank'
                    ? 'bg-emerald-400 text-black border-emerald-300 shadow-md'
                    : 'bg-emerald-500/15 hover:bg-emerald-400 text-emerald-200 hover:text-black border-emerald-400/40'
                }`}
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                <span>+ Start Blank Change-Order (Clear Sample Ledger)</span>
              </button>

              <button
                type="button"
                onClick={handleResetDemo}
                className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-[11px] font-bold text-zinc-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                <span>Reset Demo</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {SCOPE_B2B_PRESETS.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                    isActive
                      ? 'bg-amber-400/15 border-amber-400 text-white shadow-[0_0_16px_rgba(251,191,36,0.16)]'
                      : 'bg-white/[0.02] border-white/10 text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <span className="text-[11px] font-black truncate">{preset.shortLabel}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold shrink-0 ${
                      isActive ? 'bg-amber-400 text-black' : 'bg-white/10 text-zinc-400'
                    }`}
                  >
                    {preset.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Top Action & Revision Token Gatekeeper Strip */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 min-w-0">
          {/* Revision Token Tracker */}
          <div
            className={`xl:col-span-8 rounded-2xl border p-5 min-w-0 ${
              isOutOfScopeLocked
                ? 'border-rose-500/50 bg-gradient-to-br from-rose-950/35 via-[#0d1119] to-[#0d1119]'
                : 'border-emerald-500/35 bg-gradient-to-br from-emerald-950/25 via-[#0d1119] to-[#0d1119]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`p-2 rounded-xl border ${
                    isOutOfScopeLocked
                      ? 'bg-rose-500/15 border-rose-400/40 text-rose-400'
                      : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-400'
                  }`}
                >
                  {isOutOfScopeLocked ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
                </span>
                <div className="min-w-0">
                  <h1 className="text-base sm:text-lg font-black text-white truncate">
                    Visual Revision Token Tracker
                  </h1>
                  <p className="text-xs text-zinc-400">
                    Enforce contracted revision ceilings automatically before unpaid scope creep erodes margin.
                  </p>
                </div>
              </div>

              <span
                className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border flex items-center gap-1.5 shrink-0 ${
                  isOutOfScopeLocked
                    ? 'bg-rose-500 text-white border-rose-300 shadow-[0_0_24px_rgba(244,63,94,0.45)]'
                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                }`}
              >
                {isOutOfScopeLocked ? <ShieldAlert className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                {isOutOfScopeLocked ? 'OUT-OF-SCOPE LOCK ACTIVE' : 'WITHIN CONTRACTED SCOPE'}
              </span>
            </div>

            {/* Visual Token Pills */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {Array.from({ length: Math.max(safeIncludedRounds, safeUsedRounds, 4) }).map((_, i) => {
                const roundNum = i + 1;
                const isIncluded = roundNum <= safeIncludedRounds;
                const isUsed = roundNum <= safeUsedRounds;
                const isOverage = isUsed && !isIncluded;
                return (
                  <div
                    key={roundNum}
                    className={`px-3 py-2 rounded-xl border text-xs font-black flex items-center gap-2 ${
                      isOverage
                        ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                        : isUsed
                          ? 'bg-amber-400/20 border-amber-400/50 text-amber-200'
                          : 'bg-white/[0.03] border-white/10 text-zinc-400'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isOverage ? 'bg-rose-400 animate-pulse' : isUsed ? 'bg-amber-400' : 'bg-zinc-600'
                      }`}
                    />
                    <span>Round {roundNum}</span>
                    <span className="text-[9px] uppercase tracking-wider opacity-80">
                      {isOverage ? 'BILLABLE OVERAGE' : isUsed ? 'USED' : 'INCLUDED'}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Spacious 6-Field Controls Row (Dedicated TAX/VAT % and Mobilization Deposit %) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-3 border-t border-white/10">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Included Rounds
                </label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  step={1}
                  value={safeIncludedRounds}
                  onChange={(e) => updateProject({ includedRounds: safeRoundInt(e.target.value, 20) })}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-sm font-black text-white focus:border-amber-400 outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Used Rounds
                </label>
                <div className="mt-1 flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updateProject({ usedRounds: Math.max(0, safeUsedRounds - 1) })}
                    className="px-2 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-white font-black text-xs cursor-pointer"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    step={1}
                    value={safeUsedRounds}
                    onChange={(e) => updateProject({ usedRounds: safeRoundInt(e.target.value, 30) })}
                    className="w-full text-center px-1.5 py-2 rounded-xl bg-black/50 border border-white/10 text-sm font-black text-white focus:border-amber-400 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => updateProject({ usedRounds: Math.min(30, safeUsedRounds + 1) })}
                    className="px-2 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-400/40 font-black text-xs cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Fee / Extra Round
                </label>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={project.extraRoundFee}
                  onChange={(e) => updateProject({ extraRoundFee: safeNonNeg(e.target.value) })}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-sm font-black text-amber-300 focus:border-amber-400 outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Currency
                </label>
                <select
                  value={project.currency}
                  onChange={(e) => updateProject({ currency: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-sm font-black text-white focus:border-amber-400 outline-none"
                >
                  {Object.values(CURRENCIES).map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  TAX / VAT (%)
                </label>
                <div className="mt-1 relative flex items-center">
                  <input
                    type="number"
                    data-testid="v10-tax-vat-input"
                    min={0}
                    max={50}
                    step="0.1"
                    value={project.taxRate}
                    onChange={(e) => {
                      const raw = e.target.value;
                      updateProject({ taxRate: raw === '' ? 0 : normalizeTaxRate(raw) });
                    }}
                    placeholder="20"
                    className="w-full pl-3 pr-7 py-2 rounded-xl bg-black/50 border border-amber-400/35 text-sm font-black font-mono text-white focus:border-amber-400 outline-none"
                  />
                  <span className="pointer-events-none absolute right-2.5 text-xs font-black text-amber-400">
                    %
                  </span>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  Deposit (%)
                </label>
                <div className="mt-1 relative flex items-center">
                  <input
                    type="number"
                    data-testid="v10-deposit-pct-input"
                    min={0}
                    max={100}
                    step={5}
                    value={safeDepositPct}
                    onChange={(e) => {
                      const raw = e.target.value;
                      updateProject({ depositPct: raw === '' ? 0 : normalizeDepositPct(raw) });
                    }}
                    placeholder="50"
                    className="w-full pl-3 pr-7 py-2 rounded-xl bg-black/50 border border-emerald-400/35 text-sm font-black font-mono text-emerald-300 focus:border-emerald-400 outline-none"
                  />
                  <span className="pointer-events-none absolute right-2.5 text-xs font-black text-emerald-400">
                    %
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Live Financial Authorization Summary */}
          <div
            className="xl:col-span-4 rounded-2xl border bg-[#0d1119] p-5 flex flex-col justify-between min-w-0"
            style={{ borderColor: `${activeAccent}66` }}
          >
            <div>
              {brand.enabled && (brand.logoDataUrl || brand.agencyName?.trim()) && (
                <div className="flex items-center gap-2 pb-2.5 mb-2.5 border-b border-white/10 min-w-0">
                  {brand.logoDataUrl && (
                    <img
                      src={brand.logoDataUrl}
                      alt={activeAgencyName}
                      className="h-5 w-5 rounded object-contain bg-black/60 border border-white/10 p-0.5 shrink-0"
                    />
                  )}
                  <span
                    className="text-[10px] font-black uppercase tracking-wider truncate"
                    style={{ color: activeAccent }}
                  >
                    {activeAgencyName}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 mb-3">
                <span
                  className="text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5"
                  style={{ color: activeAccent }}
                >
                  <Coins className="w-3.5 h-3.5" />
                  Billable Change-Order Total
                </span>
                <span className="text-[10px] font-mono text-zinc-400">{project.coNumber || 'CO-DRAFT'}</span>
              </div>
              <div className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                {fmtMoney(financials.grandTotal, project.currency)}
              </div>
              <div className="text-xs text-emerald-400 font-bold mt-1 flex flex-wrap items-center justify-between gap-1.5">
                <span>
                  {safeDepositPct}% Mobilization Deposit: {fmtMoney(financials.depositDue, project.currency)}
                </span>
                <span className="inline-flex items-center gap-1">
                  {[30, 50, 100].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => updateProject({ depositPct: pct })}
                      className={`px-1.5 py-0.5 rounded text-[9px] font-black cursor-pointer border ${
                        safeDepositPct === pct
                          ? 'bg-emerald-400 text-black border-emerald-300'
                          : 'bg-white/5 text-zinc-400 border-white/10 hover:text-white'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </span>
              </div>
              <div className="text-[11px] text-zinc-400 mt-0.5 font-mono">
                Remaining Balance ({roundCents(100 - safeDepositPct)}%): {fmtMoney(financials.balanceDue, project.currency)}
              </div>

              <div className="mt-3.5 space-y-1.5 text-xs border-t border-white/10 pt-3">
                <div className="flex justify-between text-zinc-400">
                  <span>Out-of-Scope Deliverables</span>
                  <span className="font-mono text-white">
                    {fmtMoney(financials.outOfScopeBase, project.currency)}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>
                    Overage Rounds ({overageRounds} × {fmtMoney(project.extraRoundFee, project.currency)})
                  </span>
                  <span className="font-mono text-rose-300">
                    {fmtMoney(financials.roundOverageFee, project.currency)}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>
                    Rush SLA ({rushTier.label} · {rushTier.badge})
                  </span>
                  <span className="font-mono text-amber-300">
                    +{fmtMoney(financials.rushSurcharge, project.currency)}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-300 pt-1 border-t border-white/5 font-semibold">
                  <span>Taxable Subtotal</span>
                  <span className="font-mono text-white">
                    {fmtMoney(financials.subtotal, project.currency)}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Tax / VAT ({safeTaxRate}%)</span>
                  <span className="font-mono text-zinc-200">
                    {fmtMoney(financials.taxAmount, project.currency)}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-400/90 pt-1 border-t border-white/5">
                  <span>Logged In-Scope Value (Waived)</span>
                  <span className="font-mono">{fmtMoney(financials.inScopeValue, project.currency)}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 space-y-2">
              <button
                type="button"
                data-testid="v10-export-draft-quote-pdf-btn"
                disabled={exporting}
                onClick={() => handleExportPdf('draft')}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer disabled:opacity-60"
              >
                <FileText className="w-4 h-4" />
                <span>
                  {exportingMode === 'draft' ? 'Building Draft Quote PDF...' : 'Export Draft Quote PDF'}
                </span>
              </button>
              <p className="text-[10px] text-zinc-400 text-center leading-tight">
                Exports an unsigned quote / estimate to send to your client for approval. Use the Approval Block below for the final authorized or signed PDF.
              </p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleSaveJson}
                  className="py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 hover:text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileJson className="w-3.5 h-3.5 text-amber-400" />
                  <span>Save .JSON</span>
                </button>
                <input ref={jsonInputRef} type="file" accept=".json" onChange={handleLoadJson} className="hidden" />
                <button
                  type="button"
                  onClick={() => jsonInputRef.current?.click()}
                  className="py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 hover:text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Load .JSON</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Rush Turnaround Multiplier Selector */}
        <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              Rush Turnaround Multiplier SLA
            </span>
            <span className="text-[11px] text-zinc-400">
              Active Multiplier: <strong className="text-amber-300">{rushTier.label} ({rushTier.badge})</strong>
            </span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {RUSH_TIERS.map((tier) => {
              const active = project.rushTierId === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => updateProject({ rushTierId: tier.id })}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-amber-400/15 border-amber-400 text-white shadow-[0_0_20px_rgba(251,191,36,0.18)]'
                      : 'bg-white/[0.02] border-white/10 text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black">{tier.label}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-black ${
                        active ? 'bg-amber-400 text-black' : 'bg-white/10 text-zinc-300'
                      }`}
                    >
                      {tier.badge}
                    </span>
                  </div>
                  <div className="text-[10px] text-zinc-400 mt-1">{tier.detail}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Workspace: Change Request Ledger + Visual Attachments (Left 8) | Client Metadata & Digital Approval (Right 4) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 min-w-0">
          {/* Left Column */}
          <div className="xl:col-span-8 space-y-5 min-w-0">
            {/* Itemized Change-Request Builder */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-black uppercase tracking-wider text-white">
                    Itemized Client Change-Request Ledger ({items.length})
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Classify every client request as In-Scope ({fmtZero(project.currency)}) or Billable Out-of-Scope — reorder, duplicate, or remove any row.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => addItem('out-of-scope')}
                    className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-400/40 text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Out-of-Scope</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => addItem('in-scope')}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500 text-emerald-300 hover:text-black border border-emerald-400/40 text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Log In-Scope</span>
                  </button>
                </div>
              </div>

              {items.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-black/30 p-7 text-center space-y-3">
                  <p className="text-xs text-zinc-300 font-bold">
                    Clean Change-Order Ledger — 0 items logged.
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    Click &ldquo;Add Out-of-Scope&rdquo; to bill extra client requests or pick one of the 4 B2B industry templates above.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => addItem('out-of-scope')}
                      className="px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-400/40 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add First Out-of-Scope Item</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => addItem('in-scope')}
                      className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500 text-emerald-300 hover:text-black border border-emerald-400/40 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Log In-Scope Item</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map((item, idx) => {
                    const isBillable = item.scope === 'out-of-scope';
                    const lineVal = getItemLineAmount(item);
                    const itemRoundNum = getItemRoundNumber(item);
                    const itemIsOverCap = itemRoundNum > safeIncludedRounds;
                    const maxRoundOption = Math.max(12, safeUsedRounds + 2, safeIncludedRounds + 4, itemRoundNum);

                    return (
                      <div
                        key={item.id}
                        data-testid={`v10-ledger-row-${idx}`}
                        className={`rounded-xl border p-3.5 space-y-2.5 min-w-0 ${
                          isBillable
                            ? 'border-rose-500/30 bg-rose-950/10'
                            : 'border-emerald-500/25 bg-emerald-950/10'
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-zinc-400 shrink-0">
                            #{idx + 1}
                          </span>
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) => updateItem(item.id, { title: e.target.value })}
                            placeholder="Deliverable or Client Request Title"
                            className="flex-1 min-w-[180px] px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-white focus:border-amber-400 outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateItem(item.id, {
                                scope: isBillable ? 'in-scope' : 'out-of-scope',
                              })
                            }
                            className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border cursor-pointer shrink-0 ${
                              isBillable
                                ? 'bg-rose-500/20 border-rose-400/50 text-rose-300'
                                : 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                            }`}
                          >
                            {isBillable ? 'Billable Out-of-Scope' : `In-Scope (${fmtZero(project.currency)})`}
                          </button>

                          {/* Row Action Controls: Move Up/Down, Duplicate, Remove */}
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveItem(idx, -1)}
                              title="Move up"
                              aria-label="Move item up"
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-zinc-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === items.length - 1}
                              onClick={() => moveItem(idx, 1)}
                              title="Move down"
                              aria-label="Move item down"
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-zinc-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => duplicateItem(item.id)}
                              title="Duplicate item"
                              className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-amber-400/20 border border-white/10 hover:border-amber-400/40 text-zinc-300 hover:text-amber-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Copy className="w-3 h-3" />
                              <span>Duplicate</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              title="Remove item"
                              className="px-2 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500 border border-red-500/30 text-red-300 hover:text-white text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-center">
                          <input
                            type="text"
                            value={item.category}
                            onChange={(e) => updateItem(item.id, { category: e.target.value })}
                            placeholder="Category"
                            className="px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-[11px] text-zinc-200 outline-none"
                          />
                          <select
                            value={item.billingType}
                            onChange={(e) => updateItem(item.id, { billingType: e.target.value })}
                            className="px-2 py-1.5 rounded-lg bg-black/60 border border-white/10 text-[11px] font-bold text-white outline-none"
                          >
                            <option value="hourly">Hourly Rate</option>
                            <option value="flat">Flat Fee</option>
                          </select>

                          {item.billingType === 'hourly' ? (
                            <>
                              <div className="flex items-center gap-1 bg-black/40 border border-white/10 rounded-lg px-2 py-1">
                                <span className="text-[10px] text-zinc-400">Hrs</span>
                                <input
                                  type="number"
                                  min={0}
                                  step={0.5}
                                  value={item.hours}
                                  onChange={(e) => updateItem(item.id, { hours: safeNonNeg(e.target.value) })}
                                  className="w-full bg-transparent text-xs font-mono text-white outline-none text-right"
                                />
                              </div>
                              <div className="flex items-center gap-1 bg-black/40 border border-white/10 rounded-lg px-2 py-1">
                                <span className="text-[10px] text-zinc-400">Rate</span>
                                <input
                                  type="number"
                                  min={0}
                                  step={10}
                                  value={item.rate}
                                  onChange={(e) => updateItem(item.id, { rate: safeNonNeg(e.target.value) })}
                                  className="w-full bg-transparent text-xs font-mono text-white outline-none text-right"
                                />
                              </div>
                            </>
                          ) : (
                            <div className="col-span-2 flex items-center gap-1 bg-black/40 border border-white/10 rounded-lg px-2 py-1">
                              <span className="text-[10px] text-zinc-400">Flat Fee ({project.currency})</span>
                              <input
                                type="number"
                                min={0}
                                step={50}
                                value={item.flatFee}
                                onChange={(e) => updateItem(item.id, { flatFee: safeNonNeg(e.target.value) })}
                                className="w-full bg-transparent text-xs font-mono text-white outline-none text-right"
                              />
                            </div>
                          )}

                          <div className="text-right font-mono text-xs font-black">
                            {isBillable ? (
                              <span className="text-amber-300">{fmtMoney(lineVal, project.currency)}</span>
                            ) : (
                              <span className="text-emerald-400 line-through opacity-75">
                                {fmtMoney(lineVal, project.currency)}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Optional Client Request Note / Source + Dynamic Round Ref */}
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                          <input
                            type="text"
                            value={item.requestNote || ''}
                            onChange={(e) => updateItem(item.id, { requestNote: e.target.value })}
                            placeholder='Client Request Note / Source (e.g. "Requested via Slack/Email · Dec 18")'
                            className="sm:col-span-8 px-2.5 py-1.5 rounded-lg bg-black/35 border border-white/10 text-[11px] text-zinc-300 placeholder:text-zinc-500 focus:border-amber-400/60 outline-none"
                          />
                          <div className="sm:col-span-4 flex items-center gap-1.5">
                            <select
                              aria-label="Revision Round"
                              data-testid={`v10-ledger-round-${idx}`}
                              value={itemRoundNum}
                              onChange={(e) =>
                                updateItem(item.id, {
                                  roundNumber: parseRoundNumber(e.target.value, 1),
                                })
                              }
                              className={`flex-1 min-w-0 px-2 py-1.5 rounded-lg bg-black/55 border text-[11px] font-mono font-bold outline-none cursor-pointer ${
                                itemIsOverCap
                                  ? 'border-rose-400/50 text-rose-200 focus:border-rose-400'
                                  : 'border-emerald-400/30 text-emerald-200 focus:border-emerald-400'
                              }`}
                            >
                              {Array.from({ length: maxRoundOption }, (_, rIdx) => {
                                const rNum = rIdx + 1;
                                return (
                                  <option key={rNum} value={rNum}>
                                    {formatRoundRef(rNum, safeIncludedRounds)}
                                  </option>
                                );
                              })}
                            </select>
                            <span
                              className={`px-1.5 py-1 rounded text-[9px] font-black uppercase tracking-wider shrink-0 border ${
                                itemIsOverCap
                                  ? 'bg-rose-500/20 border-rose-400/45 text-rose-300'
                                  : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                              }`}
                              title={
                                itemIsOverCap
                                  ? `Round ${itemRoundNum} exceeds Included Rounds (${safeIncludedRounds})`
                                  : `Round ${itemRoundNum} is within Included Rounds (${safeIncludedRounds})`
                              }
                            >
                              {itemIsOverCap ? 'Over Cap' : 'In Cap'}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* VISUAL SCOPE ATTACHMENTS & CLIENT REQUEST PROOF */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                    <Paperclip className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Visual Scope Attachments &amp; Client Request Proof ({attachments.length})</span>
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Attach client email/Slack screenshots, PDF briefs, or reference scenes — embedded automatically onto an exhibit page in the exported Change-Order Vector PDF.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {attachments.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      {confirmClearAttachments ? (
                        <>
                          <button
                            type="button"
                            data-testid="v10-confirm-clear-attachments-btn"
                            onClick={handleClearAllAttachments}
                            className="px-2.5 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-[10px] font-black uppercase tracking-wider cursor-pointer transition-colors"
                          >
                            Confirm Clear All ({attachments.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmClearAttachments(false)}
                            className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 text-[10px] font-bold cursor-pointer transition-colors"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          data-testid="v10-clear-attachments-btn"
                          onClick={() => setConfirmClearAttachments(true)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-400/40 text-zinc-300 hover:text-rose-200 text-[10px] font-black uppercase tracking-wider cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Clear All ({attachments.length})</span>
                        </button>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowVaultPicker((v) => !v)}
                    className={`px-3 py-1.5 rounded-xl border text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                      showVaultPicker
                        ? 'bg-amber-400 text-black border-amber-300'
                        : 'bg-amber-500/15 hover:bg-amber-400 text-amber-200 hover:text-black border-amber-400/40'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>
                      {showVaultPicker
                        ? 'Hide V10 Luxury Vault'
                        : `+ Pick Reference From V10 Luxury Vault (${V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()} Clean Scenes)`}
                    </span>
                  </button>
                </div>
              </div>

              {/* Prominent Drag & Drop + Upload + Ctrl+V Bar */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragOver(false);
                  ingestFiles(e.dataTransfer?.files, 'Uploaded Screenshot');
                }}
                className={`rounded-xl border-2 border-dashed p-4 transition-colors flex flex-wrap items-center justify-between gap-3 ${
                  isDragOver
                    ? 'border-amber-400 bg-amber-400/10'
                    : 'border-white/15 bg-black/30 hover:border-amber-400/45'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/35 text-amber-300 flex items-center justify-center shrink-0">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-white">
                      Drag &amp; Drop Client Screenshot, Reference Photo, or PDF Brief
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      Supports <strong className="text-zinc-200">JPG, PNG, WebP, PDF</strong> · Press{' '}
                      <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 text-[10px] font-mono text-amber-300">
                        Ctrl+V
                      </kbd>{' '}
                      anywhere to paste a screenshot directly from clipboard
                    </div>
                  </div>
                </div>

                <input
                  ref={attachmentInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={(e) => {
                    ingestFiles(e.target.files, 'Uploaded Screenshot');
                    e.target.value = '';
                  }}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => attachmentInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shrink-0 shadow cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Client Screenshot / Reference Photo or PDF</span>
                </button>
              </div>

              {/* Clean V10 Luxury Vault Picker (Strict isAdCampaignCleanScene filter — 0 phones, 0 laptops, 0 blank billboards) */}
              {showVaultPicker && (
                <div className="rounded-xl border border-amber-400/30 bg-black/35 p-3.5">
                  <V10AssetPicker
                    title={`V10 Luxury Vault (${V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()} Clean Scenes · Zero Blank Mockups)`}
                    itemFilter={isAdCampaignCleanScene}
                    selectedSrc={attachments[attachments.length - 1]?.sourceSrc || attachments[attachments.length - 1]?.url || ''}
                    addedSrcs={addedAttachmentSrcs}
                    pageSize={24}
                    columns={4}
                    compact
                    onSelect={handleSelectVaultAttachment}
                  />
                </div>
              )}

              {/* Attached Proof Cards Grid */}
              {attachments.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {attachments.map((att, idx) => (
                    <div
                      key={att.id}
                      className={`rounded-xl border bg-black/45 overflow-hidden flex flex-col transition-all ${
                        highlightedAttachmentId === att.id
                          ? 'border-amber-400 ring-2 ring-amber-400/50'
                          : 'border-white/10'
                      }`}
                    >
                      <div className="relative aspect-[16/10] bg-[#070a11] overflow-hidden">
                        <ExhibitPreviewImg att={att} />
                        <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded bg-black/80 border border-amber-400/40 text-[9px] font-black uppercase tracking-wider text-amber-300">
                          Exhibit #{idx + 1} · {att.sourceBadge}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeAttachment(att.id)}
                          title="Remove attachment"
                          aria-label="Remove attachment"
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/80 hover:bg-red-500 text-white border border-white/20 flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="p-2.5 space-y-1.5">
                        <input
                          type="text"
                          value={att.caption}
                          onChange={(e) => updateAttachmentCaption(att.id, e.target.value)}
                          placeholder="Exhibit caption / request context"
                          className="w-full px-2 py-1 rounded-lg bg-black/50 border border-white/10 text-[11px] font-bold text-white focus:border-amber-400 outline-none"
                        />
                        <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono">
                          <span className="truncate">{att.meta || 'Scope Proof'}</span>
                          <span className="shrink-0">{att.addedAt}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Client Metadata & Digital Approval Block */}
          <div className="xl:col-span-4 space-y-5 min-w-0">
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3 min-w-0">
              <h2 className="text-xs font-black uppercase tracking-widest text-amber-400">
                Engagement &amp; Client Details
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Change Order #</span>
                  <input
                    type="text"
                    value={project.coNumber}
                    onChange={(e) => updateProject({ coNumber: e.target.value })}
                    placeholder="CO-2026-0001"
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-mono text-white outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Master SOW Ref</span>
                  <input
                    type="text"
                    value={project.masterSowRef}
                    onChange={(e) => updateProject({ masterSowRef: e.target.value })}
                    placeholder="MSA-CLIENT-2026"
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-mono text-white outline-none"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Project Title</span>
                <input
                  type="text"
                  value={project.projectTitle}
                  onChange={(e) => updateProject({ projectTitle: e.target.value })}
                  placeholder="Enter Client Project Name"
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                />
              </label>
              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Client Company</span>
                <input
                  type="text"
                  value={project.clientCompany}
                  onChange={(e) => updateProject({ clientCompany: e.target.value })}
                  placeholder="Client Legal Entity"
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                />
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Client Contact</span>
                  <input
                    type="text"
                    value={project.clientContact}
                    onChange={(e) => updateProject({ clientContact: e.target.value })}
                    placeholder="Contact Name"
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Client Email</span>
                  <input
                    type="email"
                    value={project.clientEmail}
                    onChange={(e) => updateProject({ clientEmail: e.target.value })}
                    placeholder="client@company.com"
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Addendum Conditions</span>
                <textarea
                  rows={2}
                  value={project.notes}
                  onChange={(e) => updateProject({ notes: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-200 outline-none resize-none"
                />
              </label>
            </div>

            {/* Client Digital Approval Block */}
            <div className="rounded-2xl border border-emerald-400/30 bg-[#0d1119] p-5 space-y-3 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-black uppercase tracking-widest text-emerald-400">
                  Client Digital Approval Block
                </h2>
                <span
                  data-testid="v10-approval-status-badge"
                  className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                    isSignedWithInk
                      ? 'bg-emerald-400 text-black'
                      : isAuthorized
                        ? 'bg-sky-400 text-black'
                        : 'bg-amber-400/20 text-amber-300'
                  }`}
                >
                  {isSignedWithInk ? 'E-SIGNED' : isAuthorized ? 'AUTHORIZED' : 'AWAITING APPROVAL'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Signatory Name</span>
                  <input
                    type="text"
                    value={approval.approverName}
                    onChange={(e) => updateApproval({ approverName: e.target.value })}
                    placeholder="Authorized Signatory"
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">PO / Billing Ref</span>
                  <input
                    type="text"
                    value={approval.poNumber}
                    onChange={(e) => updateApproval({ poNumber: e.target.value })}
                    placeholder="PO-2026-000"
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-mono text-white outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Payment Authorization Terms</span>
                <input
                  type="text"
                  value={approval.paymentMethod}
                  onChange={(e) => updateApproval({ paymentMethod: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-200 outline-none"
                />
              </label>

              {/* Optional Interactive HTML5 Canvas e-Signature Pad */}
              <CompactSignaturePad
                value={approval.signatureDataUrl || ''}
                onChange={(dataUrl) =>
                  updateApproval({
                    signatureDataUrl: dataUrl,
                    signedAt: new Date().toISOString().slice(0, 10),
                    signedTimestamp: dataUrl
                      ? formatUtcTimestamp()
                      : approval.authorized
                        ? approval.signedTimestamp || formatUtcTimestamp()
                        : '',
                  })
                }
              />

              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/10 cursor-pointer">
                <input
                  type="checkbox"
                  data-testid="v10-authorization-checkbox"
                  checked={isAuthorized}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    updateApproval({
                      authorized: checked,
                      signedAt: checked ? new Date().toISOString().slice(0, 10) : approval.signedAt,
                      signedTimestamp: checked ? formatUtcTimestamp() : '',
                    });
                  }}
                  className="mt-0.5 accent-emerald-400"
                />
                <span className="text-[11px] text-zinc-300 leading-snug">
                  I authorize <strong style={{ color: activeAccent }}>{activeAgencyName}</strong> to execute the itemized
                  out-of-scope deliverables for{' '}
                  <strong className="text-amber-300">{fmtMoney(financials.grandTotal, project.currency)}</strong>{' '}
                  ({safeDepositPct}% deposit: {fmtMoney(financials.depositDue, project.currency)}) under{' '}
                  {project.coNumber || 'this Change Order'}.
                </span>
              </label>

              {isOutOfScopeLocked && !isAuthorized && (
                <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-[11px] text-rose-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>Production paused until client authorizes Change Order PDF.</span>
                </div>
              )}

              <button
                type="button"
                data-testid="v10-download-final-addendum-pdf-btn"
                onClick={() => handleExportPdf('final')}
                disabled={exporting || !isAuthorized}
                className={`w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow transition-colors ${
                  !isAuthorized
                    ? 'bg-white/5 text-zinc-400 border border-white/15 cursor-not-allowed'
                    : isSignedWithInk
                      ? 'bg-emerald-400 hover:bg-emerald-300 text-black cursor-pointer'
                      : 'bg-sky-400 hover:bg-sky-300 text-black cursor-pointer'
                }`}
              >
                {!isAuthorized ? (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Check Authorization Above to Unlock Final PDF</span>
                  </>
                ) : exportingMode === 'final' ? (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Building Final Addendum PDF...</span>
                  </>
                ) : isSignedWithInk ? (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Download Signed Addendum Vector PDF</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Download Authorized Addendum PDF</span>
                  </>
                )}
              </button>

              <p className="text-[10px] text-zinc-400 leading-snug text-center">
                {!isAuthorized
                  ? 'Tick the authorization checkbox above to unlock the final addendum PDF (or use Export Draft Quote PDF above for an unsigned quote).'
                  : isSignedWithInk
                    ? `Canvas e-signature + signatory name + timestamp (${approval.signedTimestamp || approval.signedAt}) will be embedded in the PDF.`
                    : 'Checkbox authorized without drawn signature — PDF will record typed digital authorization (draw on canvas above to embed an e-signature).'}
              </p>

              <button
                type="button"
                data-testid="v10-copy-approval-summary-btn"
                onClick={handleCopyApprovalSummary}
                className="w-full py-2.5 px-3 rounded-xl bg-white/5 hover:bg-amber-400/15 border border-white/15 hover:border-amber-400/45 text-zinc-200 hover:text-amber-200 font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {copiedSummary ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-300">Copied Summary to Clipboard!</span>
                  </>
                ) : (
                  <>
                    <ClipboardCopy className="w-4 h-4 text-amber-400" />
                    <span>Copy Client Approval Summary (Email / Slack Text)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
