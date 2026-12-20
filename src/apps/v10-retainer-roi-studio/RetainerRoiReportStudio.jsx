import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3, Check, CheckCircle2, ClipboardCopy, Coins, Copy, FileJson,
  FilePlus2, FileSpreadsheet, FileText, FolderOpen, Image as ImageIcon,
  Link2, Plus, RotateCcw, Sparkles, Trash2, TrendingUp, Trophy, Upload, X
} from 'lucide-react';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import {
  V10AssetPicker,
  V10_CLEAN_CAMPAIGN_COUNT,
  isAdCampaignCleanScene,
} from '../shared/V10AssetLibrary';
import {
  DEFAULT_AGENCY_BRAND,
  WhiteLabelAgencyBar,
  drawAgencyPdfHeader,
} from '../shared/WhiteLabelAgencyBar';
import {
  CURRENCIES,
  CURRENCY_LIST,
  buildRetainerPresets,
  createBlankReportState,
  formatMoney,
  getCurrencySymbolTrimmed,
} from './retainerPresets';

const STORAGE_KEY = 'v10_retainer_roi_studio_v2';

// Strictly clean luxury commercial photography ONLY — zero billboards, walls, plaques, or device mockups.
// Explicit `id: 'all', keys: null` exposes all 1,366+ verified static + live Firestore clean scenes.
const CATALOG_GROUPS = [
  { id: 'all', label: 'ALL', keys: null },
  { id: 'watches', label: 'Watches', keys: ['watches'] },
  { id: 'yachtsAndJets', label: 'Yachts & Jets', keys: ['yachtsAndJets'] },
  { id: 'automotive', label: 'Automotive', keys: ['automotive'] },
  { id: 'architecture', label: 'Architecture', keys: ['architecture'] },
  { id: 'culinary', label: 'Culinary', keys: ['culinary'] },
  { id: 'luxuryAndCreative', label: 'Luxury & Creative', keys: ['creativeAndSurreal', 'diamondsAndGold', 'homeTech'] },
  { id: 'cinemaAndRelics', label: 'Cinema & Relics', keys: ['cinemaAndRelics'] },
  { id: 'nature', label: 'Nature & Macro', keys: ['nature'] },
];

function detectCsvDelimiter(headerLine) {
  const counts = {
    ',': (headerLine.match(/,/g) || []).length,
    ';': (headerLine.match(/;/g) || []).length,
    '\t': (headerLine.match(/\t/g) || []).length,
  };
  if (counts['\t'] > counts[','] && counts['\t'] >= counts[';']) return '\t';
  if (counts[';'] > counts[',']) return ';';
  return ',';
}

function parseCsvLine(line, delimiter = ',') {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function cleanNumber(val) {
  let s = String(val ?? '').trim();
  if (!s) return 0;
  // Remove currency symbols, spaces, percent signs, letters
  s = s.replace(/[^\d.,-]/g, '');
  if (!s) return 0;
  // Handle European format like "12.450,75" vs US "12,450.75"
  const lastComma = s.lastIndexOf(',');
  const lastDot = s.lastIndexOf('.');
  if (lastComma > lastDot && lastComma > -1) {
    const afterComma = s.length - lastComma - 1;
    if (afterComma === 1 || afterComma === 2) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else {
      s = s.replace(/,/g, '');
    }
  } else {
    s = s.replace(/,/g, '');
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

function autoMapCsvToChannels(rawText) {
  const csvText = String(rawText || '').replace(/^\uFEFF/, '');
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return null;

  const delimiter = detectCsvDelimiter(lines[0]);
  const headers = parseCsvLine(lines[0], delimiter).map((h) =>
    h.replace(/^"|"$/g, '').trim().toLowerCase()
  );

  const findIdx = (patterns, exclude = []) =>
    headers.findIndex(
      (h) =>
        patterns.some((p) => h.includes(p)) &&
        !exclude.some((ex) => h.includes(ex))
    );

  const iChannel = findIdx([
    'channel', 'campaign name', 'campaign', 'ad set name', 'ad set', 'marketing channel',
    'traffic source', 'utm_source', 'source / medium', 'source', 'platform', 'referrer', 'name',
  ]);
  const iSpend = findIdx(
    ['amount spent', 'total spent', 'ad spend', 'spend', 'cost', 'budget', 'media spend'],
    ['cost per', 'cpa', 'cpc', 'cpm']
  );
  const iImpr = findIdx(['impressions', 'impression', 'impr.', 'impr', 'reach', 'views']);
  const iClicks = findIdx(
    ['link clicks', 'clicks', 'click', 'sessions', 'visits'],
    ['click-through', 'ctr', 'cpc', 'cost per click']
  );
  const iConv = findIdx(
    ['conversions', 'conversion', 'purchases', 'purchase', 'orders', 'leads', 'lead', 'results', 'result', 'conv.'],
    ['conversion value', 'conv. value', 'conversion rate', 'cost per']
  );
  const iRev = findIdx(
    [
      'purchases conversion value', 'conversion value', 'conv. value', 'total conversion value',
      'attributed revenue', 'revenue', 'total sales', 'net sales', 'gross sales', 'sales', 'return', 'value',
    ],
    ['prev', 'prior', 'last month', 'previous']
  );
  const iPrev = findIdx(['prevrevenue', 'prev_revenue', 'prev revenue', 'prior revenue', 'prior', 'previous', 'last month']);

  const rows = [];
  for (let r = 1; r < lines.length; r++) {
    const cols = parseCsvLine(lines[r], delimiter);
    if (!cols.length) continue;
    const rawName = iChannel >= 0 ? String(cols[iChannel] || '').replace(/^"|"$/g, '').trim() : '';
    if (/^(total|summary|all campaigns|grand total)$/i.test(rawName)) continue;

    const spend = iSpend >= 0 ? Math.max(0, cleanNumber(cols[iSpend])) : 0;
    const revenue = iRev >= 0 ? Math.max(0, cleanNumber(cols[iRev])) : 0;
    const impressions = iImpr >= 0 ? Math.max(0, Math.round(cleanNumber(cols[iImpr]))) : 0;
    const clicks = iClicks >= 0 ? Math.max(0, Math.round(cleanNumber(cols[iClicks]))) : 0;
    const conversions = iConv >= 0 ? Math.max(0, Math.round(cleanNumber(cols[iConv]))) : 0;
    if (spend === 0 && revenue === 0 && impressions === 0 && clicks === 0) continue;

    rows.push({
      id: `csv-${Date.now()}-${r}`,
      channel: rawName || `Channel Row ${r}`,
      spend: Math.round(spend),
      impressions,
      clicks,
      conversions,
      revenue: Math.round(revenue),
      prevRevenue: iPrev >= 0 ? Math.max(0, Math.round(cleanNumber(cols[iPrev]))) : Math.round(revenue * 0.84),
    });
  }
  return rows.length ? rows : null;
}

async function compressImageFileToDataUrl(file, maxDim = 1280, quality = 0.85) {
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
          ctx.fillStyle = '#090b10';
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

function loadInitialStudioState(presets) {
  const def = presets[0];
  const fallback = {
    activePresetId: def.id,
    currency: def.currency,
    brand: { ...def.brand },
    meta: { ...def.meta },
    channels: def.channels.map((c) => ({ ...c })),
    winners: def.winners.map((w) => ({ ...w })),
    sim: { ...def.sim },
    momConfig: { ...def.momConfig },
    userUploads: [],
  };

  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    const safeCurrency = CURRENCIES[parsed.currency] ? parsed.currency : fallback.currency;
    return {
      activePresetId: typeof parsed.activePresetId === 'string' ? parsed.activePresetId : fallback.activePresetId,
      currency: safeCurrency,
      brand: parsed.brand && typeof parsed.brand === 'object'
        ? { ...DEFAULT_AGENCY_BRAND, ...parsed.brand }
        : fallback.brand,
      meta: parsed.meta && typeof parsed.meta === 'object'
        ? { ...fallback.meta, ...parsed.meta }
        : fallback.meta,
      channels: Array.isArray(parsed.channels)
        ? parsed.channels.map((c, idx) => ({
            id: c.id || `ch-restored-${idx}`,
            channel: String(c.channel ?? ''),
            spend: Math.max(0, Number(c.spend || 0)),
            impressions: Math.max(0, Number(c.impressions || 0)),
            clicks: Math.max(0, Number(c.clicks || 0)),
            conversions: Math.max(0, Number(c.conversions || 0)),
            revenue: Math.max(0, Number(c.revenue || 0)),
            prevRevenue: Math.max(0, Number(c.prevRevenue || 0)),
          }))
        : fallback.channels,
      winners: Array.isArray(parsed.winners) && parsed.winners.length === 3
        ? parsed.winners.map((w, idx) => ({
            id: w.id || `win-${idx + 1}`,
            title: String(w.title ?? ''),
            channel: String(w.channel ?? ''),
            roas: String(w.roas ?? ''),
            ctr: String(w.ctr ?? ''),
            linkedChannelId: String(w.linkedChannelId ?? ''),
            src: String(w.src ?? ''),
          }))
        : fallback.winners,
      sim: parsed.sim && typeof parsed.sim === 'object'
        ? { ...fallback.sim, ...parsed.sim }
        : fallback.sim,
      momConfig: parsed.momConfig && typeof parsed.momConfig === 'object'
        ? {
            mode: ['auto', 'baseline', 'pct'].includes(parsed.momConfig.mode) ? parsed.momConfig.mode : 'auto',
            customPrevRevenue: Math.max(0, Number(parsed.momConfig.customPrevRevenue || 0)),
            customLiftPct: Number.isFinite(Number(parsed.momConfig.customLiftPct))
              ? Number(parsed.momConfig.customLiftPct)
              : 0,
          }
        : fallback.momConfig,
      userUploads: Array.isArray(parsed.userUploads)
        ? parsed.userUploads.filter((u) => u && u.src)
        : [],
    };
  } catch {
    return fallback;
  }
}

export default function RetainerRoiReportStudio({ isProUnlocked, isAdmin, openLicenseModal }) {
  const presets = useMemo(() => buildRetainerPresets(), []);
  const initialState = useMemo(() => loadInitialStudioState(presets), [presets]);

  const [activePresetId, setActivePresetId] = useState(initialState.activePresetId);
  const [currency, setCurrency] = useState(initialState.currency);
  const [brand, setBrand] = useState(initialState.brand);
  const [meta, setMeta] = useState(initialState.meta);
  const [channels, setChannels] = useState(initialState.channels);
  const [winners, setWinners] = useState(initialState.winners);
  const [sim, setSim] = useState(initialState.sim);
  const [momConfig, setMomConfig] = useState(initialState.momConfig);
  const [userUploads, setUserUploads] = useState(initialState.userUploads);

  const [activeWinnerSlot, setActiveWinnerSlot] = useState(0);
  const [dragOverCsv, setDragOverCsv] = useState(false);
  const [dragOverSlot, setDragOverSlot] = useState(-1);
  const [exporting, setExporting] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [toast, setToast] = useState('');

  const csvInputRef = useRef(null);
  const jsonInputRef = useRef(null);
  const slotFileRefs = useRef([null, null, null]);

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3600);
  }, []);

  const fmtCur = useCallback(
    (amount, opts) => formatMoney(amount, currency, opts),
    [currency]
  );

  const curSym = useMemo(() => getCurrencySymbolTrimmed(currency), [currency]);

  // localStorage auto-save with QuotaExceeded graceful fallback
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const payload = {
      schema: 'v10-retainer-roi-v2',
      activePresetId,
      currency,
      brand,
      meta,
      channels,
      winners,
      sim,
      momConfig,
      userUploads,
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      try {
        // Fallback: save full report without large base64 gallery history
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            ...payload,
            userUploads: [],
          })
        );
      } catch {
        // ignore storage restrictions
      }
    }
  }, [activePresetId, currency, brand, meta, channels, winners, sim, momConfig, userUploads]);

  // Resolve Creative Winner live metrics if linked to a channel row in the dataset
  const resolvedWinners = useMemo(() => {
    return winners.map((w) => {
      const linked = w.linkedChannelId ? channels.find((c) => c.id === w.linkedChannelId) : null;
      if (!linked) {
        return {
          ...w,
          displayChannel: w.channel,
          displayRoas: w.roas,
          displayCtr: w.ctr,
          isLinked: false,
        };
      }
      const chRoas = linked.spend > 0 ? linked.revenue / linked.spend : 0;
      const chCtr = linked.impressions > 0 ? (linked.clicks / linked.impressions) * 100 : 0;
      return {
        ...w,
        displayChannel: w.channel || linked.channel,
        displayRoas: `${chRoas.toFixed(2)}x ROAS`,
        displayCtr: `${chCtr.toFixed(2)}% CTR`,
        isLinked: true,
        linkedChannelName: linked.channel,
      };
    });
  }, [winners, channels]);

  // Handle uploading/dropping/pasting an ad image into a specific Creative Winner slot
  const ingestWinnerImageFile = useCallback(
    async (file, slotIdx, sourceLabel = 'Uploaded Ad') => {
      if (!file || !file.type?.startsWith('image/')) {
        notify('Please drop or paste a valid image file (PNG, JPG, WebP)');
        return;
      }
      try {
        const dataUrl = await compressImageFileToDataUrl(file, 1280, 0.85);
        const cleanLabel = (file.name || `Ad Creative #${slotIdx + 1}`)
          .replace(/\.[^.]+$/, '')
          .replace(/[_-]+/g, ' ')
          .trim() || `Ad Creative #${slotIdx + 1}`;

        const uploadItem = {
          id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          label: cleanLabel,
          bundle: sourceLabel,
          category: 'userUploads',
          src: dataUrl,
          thumb: dataUrl,
        };

        setUserUploads((prev) => [uploadItem, ...prev].slice(0, 24));
        setWinners((prev) =>
          prev.map((w, idx) =>
            idx === slotIdx
              ? {
                  ...w,
                  src: dataUrl,
                  title: !w.title || w.title.includes('Drop or Upload Ad Image') ? cleanLabel : w.title,
                }
              : w
          )
        );
        setActiveWinnerSlot(slotIdx);
        notify(`Loaded "${cleanLabel}" into Creative Winner Slot #${slotIdx + 1} & MY UPLOADS`);
      } catch {
        notify('Could not process uploaded image');
      }
    },
    [notify]
  );

  const handleRemoveUserUpload = useCallback(
    (uploadId) => {
      setUserUploads((prev) => prev.filter((u) => u.id !== uploadId));
      notify('Removed image from MY UPLOADS');
    },
    [notify]
  );

  // Global Ctrl+V clipboard image paste into the active Creative Winner slot + MY UPLOADS
  useEffect(() => {
    const onPaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (it.kind === 'file' && it.type.startsWith('image/')) {
          const blob = it.getAsFile();
          if (blob) {
            e.preventDefault();
            const ext = it.type.split('/')[1] || 'png';
            const named = new File([blob], `Clipboard-Ad-Slot-${activeWinnerSlot + 1}.${ext}`, {
              type: it.type,
            });
            ingestWinnerImageFile(named, activeWinnerSlot, 'Clipboard Paste');
          }
          break;
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [activeWinnerSlot, ingestWinnerImageFile]);

  const kpis = useMemo(() => {
    const totalSpend = channels.reduce((s, c) => s + Number(c.spend || 0), 0);
    const totalRevenue = channels.reduce((s, c) => s + Number(c.revenue || 0), 0);
    const autoPrevRevenue = channels.reduce((s, c) => s + Number(c.prevRevenue || 0), 0);
    const totalImpressions = channels.reduce((s, c) => s + Number(c.impressions || 0), 0);
    const totalClicks = channels.reduce((s, c) => s + Number(c.clicks || 0), 0);
    const totalConversions = channels.reduce((s, c) => s + Number(c.conversions || 0), 0);
    const blendedRoas = totalSpend > 0 ? totalRevenue / totalSpend : 0;
    const cpa = totalConversions > 0 ? totalSpend / totalConversions : 0;
    const ctr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;

    let prevRevenue = autoPrevRevenue;
    let momLift = 0;
    if (momConfig.mode === 'baseline') {
      prevRevenue = Math.max(0, Number(momConfig.customPrevRevenue || 0));
      momLift = prevRevenue > 0 ? ((totalRevenue - prevRevenue) / prevRevenue) * 100 : 0;
    } else if (momConfig.mode === 'pct') {
      momLift = Number(momConfig.customLiftPct || 0);
      const denom = 1 + momLift / 100;
      prevRevenue = denom > 0 ? totalRevenue / denom : 0;
    } else {
      momLift = autoPrevRevenue > 0 ? ((totalRevenue - autoPrevRevenue) / autoPrevRevenue) * 100 : 0;
    }

    const retainerRoi = meta.monthlyRetainerFee > 0 ? totalRevenue / meta.monthlyRetainerFee : 0;
    return {
      totalSpend,
      totalRevenue,
      prevRevenue,
      autoPrevRevenue,
      totalImpressions,
      totalClicks,
      totalConversions,
      blendedRoas,
      cpa,
      ctr,
      momLift,
      retainerRoi,
    };
  }, [channels, meta.monthlyRetainerFee, momConfig]);

  const projection = useMemo(() => {
    const nextSpend = kpis.totalSpend * (1 + sim.spendIncreasePct / 100);
    const effRoas = kpis.blendedRoas * (sim.retentionEfficiencyPct / 100);
    const nextRevenue = nextSpend * effRoas;
    const incrementalRev = nextRevenue - kpis.totalRevenue;
    const netRetainerMultiple = sim.proposedRetainerFee > 0 ? nextRevenue / sim.proposedRetainerFee : 0;
    return { nextSpend, effRoas, nextRevenue, incrementalRev, netRetainerMultiple };
  }, [kpis, sim]);

  const maxChannelRev = useMemo(
    () => Math.max(1, ...channels.map((c) => Math.max(Number(c.revenue || 0), Number(c.spend || 0)))),
    [channels]
  );

  const handleLoadPreset = (preset) => {
    setActivePresetId(preset.id);
    setCurrency(preset.currency);
    setMeta({ ...preset.meta });
    setChannels(preset.channels.map((c) => ({ ...c })));
    setWinners(preset.winners.map((w) => ({ ...w })));
    setSim({ ...preset.sim });
    setMomConfig({ ...preset.momConfig });
    setActiveWinnerSlot(0);
    notify(`Loaded Preset: ${preset.shortLabel} (${preset.currency})`);
  };

  const handleStartBlank = () => {
    const blank = createBlankReportState(currency);
    setActivePresetId(blank.activePresetId);
    setMeta(blank.meta);
    setChannels(blank.channels);
    setWinners(blank.winners);
    setSim(blank.sim);
    setMomConfig(blank.momConfig);
    setActiveWinnerSlot(0);
    notify('Started Blank Retainer ROI Report — drop your CSV or type client metrics');
  };

  const handleResetDemo = () => {
    const def = presets[0];
    setBrand({ ...DEFAULT_AGENCY_BRAND });
    handleLoadPreset(def);
    notify('Reset to Default Executive Retainer Demo');
  };

  const handleImportDataFile = async (file) => {
    if (!file) return;
    const text = await file.text();
    if (file.name.toLowerCase().endsWith('.json')) {
      try {
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) {
          setChannels(parsed);
          notify(`Imported ${parsed.length} channel rows from JSON`);
          return;
        }
        if (parsed.channels) {
          if (parsed.currency && CURRENCIES[parsed.currency]) setCurrency(parsed.currency);
          if (parsed.brand) setBrand({ ...DEFAULT_AGENCY_BRAND, ...parsed.brand });
          if (parsed.meta) setMeta((prev) => ({ ...prev, ...parsed.meta }));
          if (Array.isArray(parsed.winners) && parsed.winners.length === 3) setWinners(parsed.winners);
          if (parsed.sim) setSim((prev) => ({ ...prev, ...parsed.sim }));
          if (parsed.momConfig) setMomConfig((prev) => ({ ...prev, ...parsed.momConfig }));
          if (Array.isArray(parsed.userUploads)) setUserUploads(parsed.userUploads);
          if (parsed.activePresetId) setActivePresetId(parsed.activePresetId);
          setChannels(parsed.channels);
          notify('Loaded Retainer ROI Studio Project (.JSON)');
          return;
        }
      } catch {
        notify('Invalid JSON format');
        return;
      }
    }
    const mapped = autoMapCsvToChannels(text);
    if (mapped) {
      setChannels(mapped);
      notify(`Parsed ${mapped.length} channels from ${file.name} (100% local)`);
    } else {
      notify('Could not detect Spend/Revenue columns in CSV');
    }
  };

  const handleDownloadSampleCsv = () => {
    const header = 'Channel,Spend,Impressions,Clicks,Conversions,Revenue,PrevRevenue\n';
    const body = channels
      .map((c) => `"${String(c.channel).replace(/"/g, '""')}",${c.spend},${c.impressions},${c.clicks},${c.conversions},${c.revenue},${c.prevRevenue}`)
      .join('\n');
    triggerDownload(new Blob([header + body], { type: 'text/csv' }), 'v10-retainer-campaign-sample.csv');
    notify('Downloaded sample CSV template');
  };

  const handleSaveJson = () => {
    const safeName = (meta.clientName || 'client-retainer-report').trim().replace(/\s+/g, '-');
    const blob = new Blob(
      [
        JSON.stringify(
          {
            schema: 'v10-retainer-roi-v2',
            exportedAt: new Date().toISOString(),
            activePresetId,
            currency,
            brand,
            meta,
            channels,
            winners,
            sim,
            momConfig,
            userUploads,
          },
          null,
          2
        ),
      ],
      { type: 'application/json' }
    );
    triggerDownload(blob, `${safeName}-retainer-roi.v10.json`);
    notify('Saved Retainer ROI Report (.JSON)');
  };

  const handleCopyExecutiveSummary = async () => {
    const topChannel = [...channels].sort((a, b) => Number(b.revenue || 0) - Number(a.revenue || 0))[0];
    const topRoas = topChannel && topChannel.spend > 0 ? (topChannel.revenue / topChannel.spend).toFixed(2) : '0.00';
    const agencyLabel = brand.enabled && brand.agencyName ? brand.agencyName : 'Executive Agency Advisory';
    const lines = [
      `${agencyLabel.toUpperCase()} — MONTHLY RETAINER ROI SUMMARY`,
      `Client: ${meta.clientName || 'Client Account'}`,
      `Period: ${meta.reportPeriod || 'Monthly Executive Review'}`,
      meta.accountDirector ? `Account Director: ${meta.accountDirector}` : null,
      `Reporting Currency: ${currency}`,
      '',
      'KEY PERFORMANCE HIGHLIGHTS:',
      `• Total Ad Spend: ${fmtCur(kpis.totalSpend)} (${channels.length} active channels)`,
      `• Attributed Revenue: ${fmtCur(kpis.totalRevenue)} (${kpis.retainerRoi.toFixed(1)}x Retainer Multiple on ${fmtCur(meta.monthlyRetainerFee)}/mo)`,
      `• Blended ROAS: ${kpis.blendedRoas.toFixed(2)}x`,
      `• Blended CPA / CPL: ${fmtCur(kpis.cpa)} (${kpis.totalConversions.toLocaleString()} conversions)`,
      `• Blended CTR: ${kpis.ctr.toFixed(2)}% (${kpis.totalClicks.toLocaleString()} clicks)`,
      `• MoM Revenue Lift: ${kpis.momLift >= 0 ? '+' : ''}${kpis.momLift.toFixed(1)}% (vs ${fmtCur(kpis.prevRevenue)} prior baseline)`,
      topChannel ? `• Top Revenue Driver: ${topChannel.channel} — ${fmtCur(topChannel.revenue)} (${topRoas}x ROAS)` : null,
      '',
      'TOP PERFORMING CREATIVE WINNERS:',
      ...resolvedWinners.map(
        (w, i) => `  ${i + 1}. ${w.title || `Creative #${i + 1}`} [${w.displayChannel || 'Paid Media'}] — ${w.displayRoas || 'N/A'}${w.displayCtr ? ` · ${w.displayCtr}` : ''}`
      ),
      '',
      'NEXT-MONTH SCALING RECOMMENDATION:',
      `• Proposed Ad Spend (+${sim.spendIncreasePct}%): ${fmtCur(projection.nextSpend)}`,
      `• Projected Revenue (${sim.retentionEfficiencyPct}% efficiency): ${fmtCur(projection.nextRevenue)} (+${fmtCur(projection.incrementalRev)} incremental lift)`,
      `• Proposed Retainer Tier: ${fmtCur(sim.proposedRetainerFee)}/mo (${projection.netRetainerMultiple.toFixed(1)}x projected multiple)`,
      meta.executiveSummary ? `\nEXECUTIVE NOTE:\n${meta.executiveSummary}` : null,
    ].filter((ln) => ln !== null);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      notify('Copied Executive Summary for Email / Slack');
      setTimeout(() => setCopiedSummary(false), 2600);
    } catch {
      notify('Clipboard blocked by browser — please copy manually');
    }
  };

  const handleDuplicateChannel = (row) => {
    const copy = {
      ...row,
      id: `ch-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      channel: `${row.channel} (Copy)`,
    };
    setChannels((prev) => {
      const idx = prev.findIndex((x) => x.id === row.id);
      if (idx < 0) return [...prev, copy];
      const next = [...prev];
      next.splice(idx + 1, 0, copy);
      return next;
    });
    notify(`Duplicated "${row.channel}"`);
  };

  const handleRemoveChannel = (row) => {
    setChannels((prev) => prev.filter((x) => x.id !== row.id));
    setWinners((prev) =>
      prev.map((w) => (w.linkedChannelId === row.id ? { ...w, linkedChannelId: '' } : w))
    );
    notify(`Removed channel "${row.channel}"`);
  };

  const handleExportPdf = async () => {
    setExporting(true);
    try {
      const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#ffffff' });
      const logoJpeg =
        brand.enabled && brand.logoDataUrl
          ? await imageUrlToPdfJpeg(brand.logoDataUrl, 160, 160, 0.9, '#090b10')
          : null;
      const accent = brand.enabled && brand.accentColor ? brand.accentColor : '#D4AF37';
      const clientDisplay = meta.clientName?.trim() || 'Client Executive Retainer Account';
      const periodDisplay = meta.reportPeriod?.trim() || 'Executive Monthly Retainer Review';
      const directorDisplay = meta.accountDirector?.trim() || 'Account Strategy Lead';

      drawAgencyPdfHeader(pdf, brand, {
        title: 'EXECUTIVE MONTHLY RETAINER ROI REPORT',
        subtitle: periodDisplay,
        docRef: `ROI-${currency}-${new Date().toISOString().slice(0, 7)}`,
        logoJpeg,
        isProUnlocked,
      });

      let y = 108;
      pdf.rect(40, y, 515, 62, { fill: '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.7 });
      pdf.text(`CLIENT: ${clientDisplay}`, 52, y + 18, { size: 10.5, font: 'F2', color: '#0f172a' });
      pdf.text(
        `Account Director: ${directorDisplay}  |  Retainer: ${fmtCur(meta.monthlyRetainerFee)}/mo  |  Multiple: ${kpis.retainerRoi.toFixed(1)}x`,
        52,
        y + 34,
        { size: 8, font: 'F1', color: '#334155' }
      );
      pdf.text(
        `Currency: ${currency}  |  Blended ROAS: ${kpis.blendedRoas.toFixed(2)}x  |  MoM Lift: ${kpis.momLift >= 0 ? '+' : ''}${kpis.momLift.toFixed(1)}% (vs ${fmtCur(kpis.prevRevenue)})`,
        52,
        y + 50,
        { size: 8, font: 'F2', color: '#059669' }
      );
      y += 74;

      // 6 KPI Cards (2 rows of 3)
      const kpiCards = [
        ['TOTAL AD SPEND', fmtCur(kpis.totalSpend), '#0f172a'],
        ['ATTRIBUTED REVENUE', fmtCur(kpis.totalRevenue), '#059669'],
        ['BLENDED ROAS', `${kpis.blendedRoas.toFixed(2)}x`, '#b45309'],
        ['BLENDED CPA / CPL', fmtCur(kpis.cpa), '#0f172a'],
        ['BLENDED CTR', `${kpis.ctr.toFixed(2)}%`, '#0284c7'],
        ['MoM REVENUE LIFT', `${kpis.momLift >= 0 ? '+' : ''}${kpis.momLift.toFixed(1)}%`, kpis.momLift >= 0 ? '#059669' : '#dc2626'],
      ];
      kpiCards.forEach(([lbl, val, col], idx) => {
        const colIdx = idx % 3;
        const rowIdx = Math.floor(idx / 3);
        const x = 40 + colIdx * 175;
        const cy = y + rowIdx * 52;
        pdf.rect(x, cy, 165, 44, { fill: '#ffffff', stroke: '#cbd5e1', lineWidth: 0.7 });
        pdf.text(lbl, x + 10, cy + 15, { size: 7.2, font: 'F2', color: '#64748b' });
        pdf.text(val, x + 10, cy + 34, { size: 14, font: 'F2', color: col });
      });
      y += 116;

      // Executive Commentary
      pdf.rect(40, y, 515, 60, { fill: '#090b10', stroke: accent, lineWidth: 0.9 });
      pdf.text('BOARDROOM EXECUTIVE SUMMARY', 52, y + 16, { size: 8, font: 'F2', color: accent });
      pdf.paragraph(
        meta.executiveSummary?.trim() ||
          `Multi-channel performance generated ${fmtCur(kpis.totalRevenue)} on ${fmtCur(kpis.totalSpend)} total media spend (${kpis.blendedRoas.toFixed(2)}x blended ROAS).`,
        52,
        y + 30,
        { size: 8.1, leading: 11.2, maxChars: 92, color: '#e2e8f0' }
      );
      y += 74;

      // Channel Breakdown Table
      pdf.text(`MULTI-CHANNEL PERFORMANCE LEDGER (${currency})`, 40, y, { size: 9.2, font: 'F2', color: '#0f172a' });
      y += 10;
      pdf.rect(40, y, 515, 20, { fill: '#0f172a' });
      pdf.text('CHANNEL', 48, y + 13, { size: 7.3, font: 'F2', color: '#ffffff' });
      pdf.text(`SPEND (${currency})`, 245, y + 13, { size: 7.3, font: 'F2', color: '#ffffff', align: 'right' });
      pdf.text('CLICKS', 302, y + 13, { size: 7.3, font: 'F2', color: '#ffffff', align: 'right' });
      pdf.text('CONV.', 352, y + 13, { size: 7.3, font: 'F2', color: '#ffffff', align: 'right' });
      pdf.text(`REVENUE (${currency})`, 458, y + 13, { size: 7.3, font: 'F2', color: accent, align: 'right' });
      pdf.text('ROAS', 547, y + 13, { size: 7.3, font: 'F2', color: '#34d399', align: 'right' });
      y += 20;

      const visibleRows = channels.slice(0, 14);
      visibleRows.forEach((c, idx) => {
        const roas = c.spend > 0 ? c.revenue / c.spend : 0;
        const rowH = 22;
        pdf.rect(40, y, 515, rowH, { fill: idx % 2 === 0 ? '#ffffff' : '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.4 });
        pdf.text(String(c.channel || 'Channel').slice(0, 28), 48, y + 14, { size: 7.8, font: 'F2', color: '#0f172a' });
        pdf.text(fmtCur(c.spend), 245, y + 14, { size: 7.8, font: 'F1', color: '#334155', align: 'right' });
        pdf.text(Number(c.clicks || 0).toLocaleString('en-US'), 302, y + 14, { size: 7.8, font: 'F1', color: '#334155', align: 'right' });
        pdf.text(Number(c.conversions || 0).toLocaleString('en-US'), 352, y + 14, { size: 7.8, font: 'F1', color: '#334155', align: 'right' });
        pdf.text(fmtCur(c.revenue), 458, y + 14, { size: 8, font: 'F2', color: '#059669', align: 'right' });
        pdf.text(`${roas.toFixed(2)}x`, 547, y + 14, { size: 8, font: 'F2', color: '#0f172a', align: 'right' });
        y += rowH;
      });

      // Totals Footer Row
      pdf.rect(40, y, 515, 22, { fill: '#f1f5f9', stroke: '#cbd5e1', lineWidth: 0.6 });
      pdf.text(`TOTAL (${channels.length} CHANNELS)`, 48, y + 14, { size: 7.8, font: 'F2', color: '#0f172a' });
      pdf.text(fmtCur(kpis.totalSpend), 245, y + 14, { size: 7.8, font: 'F2', color: '#0f172a', align: 'right' });
      pdf.text(kpis.totalClicks.toLocaleString('en-US'), 302, y + 14, { size: 7.8, font: 'F2', color: '#0f172a', align: 'right' });
      pdf.text(kpis.totalConversions.toLocaleString('en-US'), 352, y + 14, { size: 7.8, font: 'F2', color: '#0f172a', align: 'right' });
      pdf.text(fmtCur(kpis.totalRevenue), 458, y + 14, { size: 8.2, font: 'F2', color: '#059669', align: 'right' });
      pdf.text(`${kpis.blendedRoas.toFixed(2)}x`, 547, y + 14, { size: 8.2, font: 'F2', color: '#b45309', align: 'right' });

      // Page 2: Top Performing Creative Winners + Next-Month Scaling Simulator
      pdf.addPage('#ffffff');
      drawAgencyPdfHeader(pdf, brand, {
        title: 'TOP CREATIVE WINNERS & NEXT-MONTH SCALING FORECAST',
        subtitle: `${clientDisplay} (${currency})`,
        docRef: `SCALE-${currency}-${new Date().toISOString().slice(0, 7)}`,
        logoJpeg,
        isProUnlocked,
      });

      let y2 = 114;
      pdf.text('TOP PERFORMING CREATIVE WINNERS', 40, y2, { size: 10, font: 'F2', color: '#0f172a' });
      y2 += 14;

      for (let i = 0; i < resolvedWinners.length; i++) {
        const w = resolvedWinners[i];
        const x = 40 + i * 175;
        pdf.rect(x, y2, 165, 174, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.7 });
        const jpeg = w.src ? await imageUrlToPdfJpeg(w.src, 360, 240, 0.85) : null;
        if (jpeg?.bytes) {
          pdf.addJpegImage(jpeg, x + 6, y2 + 6, 153, 102);
        } else {
          pdf.rect(x + 6, y2 + 6, 153, 102, { fill: '#0f172a', stroke: '#334155', lineWidth: 0.5 });
          pdf.text(`SLOT #${i + 1} CREATIVE`, x + 82, y2 + 60, { size: 8, font: 'F2', color: '#94a3b8', align: 'center' });
        }
        pdf.text((w.title || `Creative Winner #${i + 1}`).slice(0, 26), x + 8, y2 + 125, { size: 8.2, font: 'F2', color: '#0f172a' });
        pdf.text((w.displayChannel || 'Paid Media').slice(0, 28), x + 8, y2 + 140, { size: 7.4, font: 'F1', color: '#475569' });
        const metricLine = [w.displayRoas, w.displayCtr].filter(Boolean).join('  |  ') || 'Custom Creative Metric';
        pdf.text(metricLine.slice(0, 28), x + 8, y2 + 158, { size: 7.8, font: 'F2', color: '#059669' });
      }
      y2 += 196;

      // Next-Month Retainer Scaling Simulator Box
      pdf.rect(40, y2, 515, 144, { fill: '#090b10', stroke: accent, lineWidth: 1.2 });
      pdf.text(`NEXT-MONTH RETAINER SCALING SIMULATOR FORECAST (${currency})`, 54, y2 + 22, { size: 10, font: 'F2', color: accent });
      pdf.text(
        `Budget Expansion: +${sim.spendIncreasePct}%   |   Efficiency Retention: ${sim.retentionEfficiencyPct}% (${projection.effRoas.toFixed(2)}x)   |   Proposed Retainer: ${fmtCur(sim.proposedRetainerFee)}/mo`,
        54,
        y2 + 40,
        { size: 8, font: 'F1', color: '#cbd5e1' }
      );
      const projBoxes = [
        ['PROJECTED AD SPEND', fmtCur(projection.nextSpend), '#ffffff'],
        ['PROJECTED REVENUE', fmtCur(projection.nextRevenue), '#34d399'],
        ['INCREMENTAL LIFT', `${projection.incrementalRev >= 0 ? '+' : ''}${fmtCur(projection.incrementalRev)}`, accent],
        ['RETAINER ROI MULTIPLE', `${projection.netRetainerMultiple.toFixed(1)}x`, '#38bdf8'],
      ];
      projBoxes.forEach(([lbl, val, col], idx) => {
        const bx = 54 + idx * 124;
        pdf.rect(bx, y2 + 58, 114, 66, { fill: '#111622', stroke: '#334155', lineWidth: 0.6 });
        pdf.text(lbl, bx + 8, y2 + 76, { size: 6.6, font: 'F2', color: '#94a3b8' });
        pdf.text(val, bx + 8, y2 + 104, { size: 12.2, font: 'F2', color: col });
      });

      const blob = pdf.buildBlob();
      const safeFile = clientDisplay.replace(/\s+/g, '-');
      triggerDownload(blob, `${safeFile}-Boardroom-ROI-Report-${currency}.pdf`);
      notify(`Exported White-Label Boardroom Vector PDF (${currency})`);
    } catch (err) {
      console.error(err);
      notify('PDF export error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex-1 bg-[radial-gradient(ellipse_at_top,#131b26_0%,#07090e_62%)] min-w-0 overflow-x-hidden">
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

        {/* 4 B2B Retainer Presets + Start Blank + Reset Demo + Currency Switcher */}
        <div className="rounded-2xl border border-white/10 bg-[#0d1119]/95 p-3.5 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                B2B Retainer Presets
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[9.5px] font-bold text-emerald-300">
                Auto-Saved Locally
              </span>
            </div>

            {/* Currency Switcher: USD ($) | EUR (€) | GBP (£) | CHF */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400 flex items-center gap-1 mr-1">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                Currency
              </span>
              <div
                className="inline-flex items-center rounded-xl bg-black/60 border border-white/15 p-0.5"
                role="group"
                aria-label="Report Currency Switcher"
                data-v10-currency-switcher="true"
              >
                {CURRENCY_LIST.map((c) => {
                  const active = currency === c.code;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      data-v10-currency={c.code}
                      onClick={() => {
                        setCurrency(c.code);
                        notify(`Switched all KPIs, charts, simulator & PDF to ${c.label}`);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black transition-all cursor-pointer ${
                        active
                          ? 'bg-amber-400 text-black shadow-sm'
                          : 'text-zinc-300 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {presets.map((p) => {
              const active = activePresetId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  data-v10-preset={p.id}
                  onClick={() => handleLoadPreset(p)}
                  className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    active
                      ? 'bg-amber-400/20 border-amber-400 text-amber-200 shadow-sm'
                      : 'bg-white/[0.03] border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span>{p.shortLabel}</span>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-black/40 text-zinc-400">
                    {p.currency}
                  </span>
                </button>
              );
            })}

            <div className="flex items-center gap-2 ml-auto flex-wrap">
              <button
                type="button"
                data-v10-start-blank-btn="true"
                onClick={handleStartBlank}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-400/15 hover:bg-emerald-400 text-emerald-300 hover:text-black border border-emerald-400/45 text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                <span>+ Start Blank Report</span>
              </button>
              <button
                type="button"
                data-v10-reset-demo-btn="true"
                onClick={handleResetDemo}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-[11px] font-bold text-zinc-200 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>↺ Reset Demo</span>
              </button>
            </div>
          </div>
        </div>

        {/* Top Header + CSV Drop + Export / Save / Copy Buttons */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 min-w-0">
          <div className="xl:col-span-7 rounded-2xl border border-white/10 bg-[#0d1119] p-4 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-black text-white truncate">
                  {meta.clientName || 'Untitled Client Retainer Report'}
                </h1>
                <p className="text-xs text-zinc-400 truncate">
                  {meta.reportPeriod || 'Enter Reporting Period Below'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExportPdf}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg cursor-pointer disabled:opacity-60"
                >
                  <FileText className="w-4 h-4" />
                  <span>{exporting ? 'Building PDF...' : 'Export Boardroom PDF'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveJson}
                  data-v10-save-json-btn="true"
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-zinc-200 hover:text-white font-bold text-[11px] flex items-center gap-1.5 cursor-pointer"
                >
                  <FileJson className="w-3.5 h-3.5 text-amber-400" />
                  <span>Save .JSON</span>
                </button>
                <input
                  ref={jsonInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={(e) => {
                    handleImportDataFile(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => jsonInputRef.current?.click()}
                  data-v10-load-json-btn="true"
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-zinc-200 hover:text-white font-bold text-[11px] flex items-center gap-1.5 cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Load .JSON</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <input
                type="text"
                value={meta.clientName}
                onChange={(e) => setMeta((m) => ({ ...m, clientName: e.target.value }))}
                placeholder="Client Name (e.g. Maison Valmont)"
                className="px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 focus:border-amber-400/60 text-xs text-white placeholder:text-zinc-500 outline-none"
              />
              <input
                type="text"
                value={meta.reportPeriod}
                onChange={(e) => setMeta((m) => ({ ...m, reportPeriod: e.target.value }))}
                placeholder="Reporting Period (e.g. Oct 2026)"
                className="px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 focus:border-amber-400/60 text-xs text-white placeholder:text-zinc-500 outline-none"
              />
              <input
                type="text"
                value={meta.accountDirector}
                onChange={(e) => setMeta((m) => ({ ...m, accountDirector: e.target.value }))}
                placeholder="Account Director"
                className="px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 focus:border-amber-400/60 text-xs text-white placeholder:text-zinc-500 outline-none"
              />
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 focus-within:border-amber-400/60">
                <span className="text-[10px] font-bold text-zinc-400 uppercase shrink-0">
                  Retainer {curSym}/mo
                </span>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={meta.monthlyRetainerFee}
                  onChange={(e) => setMeta((m) => ({ ...m, monthlyRetainerFee: Math.max(0, Number(e.target.value)) }))}
                  className="w-full bg-transparent text-xs font-mono font-black text-amber-300 text-right outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                data-v10-copy-summary-btn="true"
                onClick={handleCopyExecutiveSummary}
                className={`px-3.5 py-1.5 rounded-xl border font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer ${
                  copiedSummary
                    ? 'bg-emerald-400 text-black border-emerald-300'
                    : 'bg-sky-500/15 hover:bg-sky-400 text-sky-200 hover:text-black border-sky-400/35'
                }`}
              >
                {copiedSummary ? <Check className="w-3.5 h-3.5" /> : <ClipboardCopy className="w-3.5 h-3.5" />}
                <span>
                  {copiedSummary ? 'Copied Executive Summary!' : 'Copy Executive Summary (Email / Slack)'}
                </span>
              </button>
              <span className="text-[10px] text-zinc-500">
                Formats KPIs, Creative Winners &amp; Scaling Forecast in {currency} for instant client send.
              </span>
            </div>
          </div>

          {/* Drag & Drop CSV Parser */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverCsv(true);
            }}
            onDragLeave={() => setDragOverCsv(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOverCsv(false);
              handleImportDataFile(e.dataTransfer.files?.[0]);
            }}
            className={`xl:col-span-5 rounded-2xl border-2 border-dashed p-4 flex flex-col justify-between gap-2 transition-all min-w-0 ${
              dragOverCsv ? 'border-emerald-400 bg-emerald-500/10' : 'border-white/15 bg-[#0d1119]'
            }`}
          >
            <input
              ref={csvInputRef}
              type="file"
              accept=".csv,.tsv,.json,text/csv"
              onChange={(e) => {
                handleImportDataFile(e.target.files?.[0]);
                e.target.value = '';
              }}
              className="hidden"
            />
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-400 shrink-0">
                <FileSpreadsheet className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-black text-white">Drop Meta, Google, LinkedIn or Shopify .CSV / .JSON</div>
                <div className="text-[10px] text-zinc-400">
                  100% browser-side privacy — tolerant column auto-mapping (Amount Spent, Cost, Conv. Value, Total Sales, comma/semicolon/EU decimals).
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => csvInputRef.current?.click()}
                className="px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-black font-black text-[10px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Import CSV / JSON</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadSampleCsv}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 font-bold text-[10px] uppercase tracking-wider cursor-pointer"
              >
                Download Sample CSV
              </button>
            </div>
          </div>
        </div>

        {/* 6 Live KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 min-w-0" data-v10-kpi-grid="true">
          {[
            { label: 'Total Ad Spend', value: fmtCur(kpis.totalSpend), sub: `${channels.length} Active Channels · ${currency}`, color: 'text-white' },
            { label: 'Attributed Revenue', value: fmtCur(kpis.totalRevenue), sub: `${kpis.retainerRoi.toFixed(1)}x Retainer Multiple`, color: 'text-emerald-400' },
            { label: 'Blended ROAS', value: `${kpis.blendedRoas.toFixed(2)}x`, sub: 'Cross-Channel Return', color: 'text-amber-300' },
            { label: 'Blended CPA / CPL', value: fmtCur(kpis.cpa), sub: `${kpis.totalConversions.toLocaleString('en-US')} Conversions`, color: 'text-cyan-300' },
            { label: 'Blended CTR', value: `${kpis.ctr.toFixed(2)}%`, sub: `${kpis.totalClicks.toLocaleString('en-US')} Clicks`, color: 'text-white' },
            {
              label: 'MoM Revenue Lift',
              value: `${kpis.momLift >= 0 ? '+' : ''}${kpis.momLift.toFixed(1)}%`,
              sub: `vs ${fmtCur(kpis.prevRevenue)} prior`,
              color: kpis.momLift >= 0 ? 'text-emerald-400' : 'text-rose-400',
            },
          ].map((k) => (
            <div key={k.label} className="rounded-2xl border border-white/10 bg-[#0d1119] p-4 min-w-0">
              <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 truncate">{k.label}</div>
              <div className={`text-xl sm:text-2xl font-black mt-1 tracking-tight truncate ${k.color}`}>{k.value}</div>
              <div className="text-[10px] text-zinc-500 mt-0.5 truncate">{k.sub}</div>
            </div>
          ))}
        </div>

        {/* Visual Performance Chart + Next-Month Scaling Simulator */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 min-w-0">
          {/* Executive Chart */}
          <div className="xl:col-span-7 rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-4 min-w-0">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="text-xs font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4" />
                Channel Spend vs. Attributed Revenue ({currency})
              </h2>
              <div className="flex items-center gap-3 text-[10px] font-bold">
                <span className="flex items-center gap-1 text-zinc-300">
                  <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block" /> Spend
                </span>
                <span className="flex items-center gap-1 text-emerald-300">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400 inline-block" /> Revenue
                </span>
              </div>
            </div>

            {channels.length === 0 ? (
              <div className="py-10 text-center rounded-xl border border-dashed border-white/15 text-xs text-zinc-400">
                No channels yet — click <strong className="text-emerald-300">+ Add Channel</strong> below or drop a CSV export above.
              </div>
            ) : (
              <div className="space-y-3">
                {channels.map((c) => {
                  const spendPct = Math.max(2, (Number(c.spend || 0) / maxChannelRev) * 100);
                  const revPct = Math.max(2, (Number(c.revenue || 0) / maxChannelRev) * 100);
                  const roas = c.spend > 0 ? c.revenue / c.spend : 0;
                  return (
                    <div key={c.id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-white truncate">{c.channel || 'Unnamed Channel'}</span>
                        <span className="font-mono text-[11px] shrink-0">
                          <span className="text-amber-300">{fmtCur(c.spend)}</span>
                          <span className="text-zinc-500"> → </span>
                          <span className="text-emerald-400 font-black">{fmtCur(c.revenue)}</span>
                          <span className="ml-2 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-black">
                            {roas.toFixed(2)}x
                          </span>
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="h-2 w-full rounded-full bg-white/5 overflow-hidden">
                          <div className="h-full rounded-full bg-amber-400 transition-all duration-300" style={{ width: `${spendPct}%` }} />
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-white/5 overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-all duration-300" style={{ width: `${revPct}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Editable Commentary */}
            <div className="pt-3 border-t border-white/10">
              <label className="block">
                <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400">
                  Executive Boardroom Commentary (Printed on Page 1 of PDF)
                </span>
                <textarea
                  rows={2}
                  value={meta.executiveSummary}
                  onChange={(e) => setMeta((m) => ({ ...m, executiveSummary: e.target.value }))}
                  placeholder="Summarize key performance wins, creative optimizations, and next-month budget strategy..."
                  className="mt-1.5 w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 focus:border-amber-400/60 text-xs text-zinc-200 placeholder:text-zinc-500 outline-none resize-none"
                />
              </label>
            </div>
          </div>

          {/* Next-Month Retainer Scaling Simulator */}
          <div className="xl:col-span-5 rounded-2xl border border-amber-400/35 bg-gradient-to-br from-amber-950/20 via-[#0d1119] to-[#0d1119] p-5 flex flex-col justify-between space-y-4 min-w-0">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" />
                  Next-Month Retainer Scaling Simulator
                </h2>
                <span className="px-2 py-0.5 rounded bg-emerald-400 text-black text-[9px] font-black uppercase">
                  LIVE · {currency}
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-zinc-300 font-bold">Proposed Ad Spend Increase</span>
                    <span className="font-mono font-black text-amber-300">+{sim.spendIncreasePct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={150}
                    step={5}
                    value={sim.spendIncreasePct}
                    onChange={(e) => setSim((s) => ({ ...s, spendIncreasePct: Number(e.target.value) }))}
                    className="w-full accent-amber-400"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-zinc-300 font-bold">Modeled ROAS Efficiency Retention</span>
                    <span className="font-mono font-black text-emerald-300">
                      {sim.retentionEfficiencyPct}% ({projection.effRoas.toFixed(2)}x)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={65}
                    max={115}
                    step={1}
                    value={sim.retentionEfficiencyPct}
                    onChange={(e) => setSim((s) => ({ ...s, retentionEfficiencyPct: Number(e.target.value) }))}
                    className="w-full accent-emerald-400"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-zinc-300 font-bold">Proposed Monthly Retainer Tier</span>
                    <span className="font-mono font-black text-white">{fmtCur(sim.proposedRetainerFee)}/mo</span>
                  </div>
                  <input
                    type="range"
                    min={1000}
                    max={50000}
                    step={500}
                    value={sim.proposedRetainerFee}
                    onChange={(e) => setSim((s) => ({ ...s, proposedRetainerFee: Number(e.target.value) }))}
                    className="w-full accent-cyan-400"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-white/10">
              <div className="rounded-xl bg-black/50 border border-white/10 p-3">
                <div className="text-[9px] font-black uppercase text-zinc-400">Projected Ad Spend</div>
                <div className="text-lg font-black text-white mt-0.5 truncate">{fmtCur(projection.nextSpend)}</div>
              </div>
              <div className="rounded-xl bg-emerald-950/30 border border-emerald-400/35 p-3">
                <div className="text-[9px] font-black uppercase text-emerald-400">Projected Revenue</div>
                <div className="text-lg font-black text-emerald-300 mt-0.5 truncate">{fmtCur(projection.nextRevenue)}</div>
              </div>
              <div className="rounded-xl bg-amber-950/30 border border-amber-400/35 p-3">
                <div className="text-[9px] font-black uppercase text-amber-300">Incremental Revenue Lift</div>
                <div className="text-lg font-black text-amber-300 mt-0.5 truncate">
                  {projection.incrementalRev >= 0 ? '+' : ''}
                  {fmtCur(projection.incrementalRev)}
                </div>
              </div>
              <div className="rounded-xl bg-cyan-950/30 border border-cyan-400/35 p-3">
                <div className="text-[9px] font-black uppercase text-cyan-300">Retainer ROI Multiple</div>
                <div className="text-lg font-black text-cyan-300 mt-0.5">{projection.netRetainerMultiple.toFixed(1)}x</div>
              </div>
            </div>
          </div>
        </div>

        {/* Editable Multi-Channel Performance Dataset + MoM Baseline Control */}
        <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3.5 min-w-0">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h2 className="text-xs font-black uppercase tracking-widest text-white">
                Multi-Channel Performance Dataset (Inline Editable · {currency})
              </h2>
              <p className="text-[10.5px] text-zinc-400 mt-0.5">
                Edit Spend, Impressions, Clicks, Conversions, Revenue &amp; Prior Month Revenue directly — KPIs, Chart &amp; PDF update live.
              </p>
            </div>
            <button
              type="button"
              data-v10-add-channel-btn="true"
              onClick={() =>
                setChannels((prev) => [
                  ...prev,
                  {
                    id: `ch-${Date.now()}`,
                    channel: 'New Paid Channel',
                    spend: 5000,
                    impressions: 240000,
                    clicks: 5200,
                    conversions: 58,
                    revenue: 34500,
                    prevRevenue: 28000,
                  },
                ])
              }
              className="px-3.5 py-1.5 rounded-xl bg-emerald-400/15 hover:bg-emerald-400 text-emerald-300 hover:text-black border border-emerald-400/40 text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add Channel</span>
            </button>
          </div>

          {/* Previous Month Baseline / % MoM Lift Control Strip */}
          <div className="rounded-xl bg-black/40 border border-white/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                MoM Revenue Lift Baseline:
              </span>
              <div className="inline-flex items-center rounded-lg bg-black/60 border border-white/10 p-0.5">
                {[
                  { id: 'auto', label: 'Auto (Channel Prior Rev)' },
                  { id: 'baseline', label: 'Previous Month Total' },
                  { id: 'pct', label: 'Custom % MoM Lift' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMomConfig((cfg) => ({ ...cfg, mode: opt.id }))}
                    className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                      momConfig.mode === opt.id
                        ? 'bg-emerald-400 text-black font-black'
                        : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {momConfig.mode === 'auto' && (
                <span className="text-[11px] font-mono text-zinc-300">
                  Prior Month Sum: <strong className="text-white">{fmtCur(kpis.autoPrevRevenue)}</strong> →{' '}
                  <strong className={kpis.momLift >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                    {kpis.momLift >= 0 ? '+' : ''}
                    {kpis.momLift.toFixed(1)}% MoM
                  </strong>
                </span>
              )}

              {momConfig.mode === 'baseline' && (
                <label className="flex items-center gap-2 text-[11px] text-zinc-300">
                  <span className="font-bold">Prior Month Baseline ({curSym}):</span>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={momConfig.customPrevRevenue}
                    onChange={(e) =>
                      setMomConfig((cfg) => ({ ...cfg, customPrevRevenue: Math.max(0, Number(e.target.value)) }))
                    }
                    className="w-28 px-2 py-1 rounded-lg bg-black/60 border border-emerald-400/40 text-right font-mono font-bold text-white outline-none"
                  />
                </label>
              )}

              {momConfig.mode === 'pct' && (
                <label className="flex items-center gap-2 text-[11px] text-zinc-300">
                  <span className="font-bold">Override % MoM Lift:</span>
                  <input
                    type="number"
                    step={0.5}
                    value={momConfig.customLiftPct}
                    onChange={(e) =>
                      setMomConfig((cfg) => ({ ...cfg, customLiftPct: Number(e.target.value) }))
                    }
                    className="w-24 px-2 py-1 rounded-lg bg-black/60 border border-emerald-400/40 text-right font-mono font-bold text-emerald-300 outline-none"
                  />
                  <span className="font-bold text-zinc-400">%</span>
                </label>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[920px]">
              <thead>
                <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-zinc-400">
                  <th className="py-2 pr-2">Channel</th>
                  <th className="py-2 px-2 text-right">Spend ({curSym})</th>
                  <th className="py-2 px-2 text-right">Impressions</th>
                  <th className="py-2 px-2 text-right">Clicks</th>
                  <th className="py-2 px-2 text-right">Conv.</th>
                  <th className="py-2 px-2 text-right">Revenue ({curSym})</th>
                  <th className="py-2 px-2 text-right">Prior Rev ({curSym})</th>
                  <th className="py-2 px-2 text-right">ROAS</th>
                  <th className="py-2 pl-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {channels.map((c) => {
                  const roas = c.spend > 0 ? c.revenue / c.spend : 0;
                  return (
                    <tr key={c.id} className="hover:bg-white/[0.02]">
                      <td className="py-2 pr-2">
                        <input
                          type="text"
                          value={c.channel}
                          onChange={(e) =>
                            setChannels((prev) => prev.map((x) => (x.id === c.id ? { ...x, channel: e.target.value } : x)))
                          }
                          className="w-full min-w-[180px] px-2 py-1 rounded bg-black/40 border border-white/10 focus:border-amber-400/60 text-white font-semibold outline-none"
                        />
                      </td>
                      {['spend', 'impressions', 'clicks', 'conversions', 'revenue', 'prevRevenue'].map((field) => (
                        <td key={field} className="py-2 px-1.5">
                          <input
                            type="number"
                            min={0}
                            value={c[field]}
                            onChange={(e) =>
                              setChannels((prev) =>
                                prev.map((x) => (x.id === c.id ? { ...x, [field]: Math.max(0, Number(e.target.value)) } : x))
                              )
                            }
                            className="w-24 px-2 py-1 rounded bg-black/40 border border-white/10 focus:border-amber-400/60 text-right font-mono text-zinc-200 outline-none"
                          />
                        </td>
                      ))}
                      <td className="py-2 px-2 text-right font-mono font-black text-emerald-400">{roas.toFixed(2)}x</td>
                      <td className="py-2 pl-2 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDuplicateChannel(c)}
                            title="Duplicate channel row"
                            className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-zinc-300 hover:text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                            <span>Dup</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveChannel(c)}
                            title="Remove channel"
                            className="px-2 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 hover:text-rose-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Performing Creative Winners + Clean 1,366+ V10 Archive Gallery */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 min-w-0">
          <div className="xl:col-span-7 rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xs font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4" />
                  Top Performing Creative Winners (Embedded in Boardroom PDF)
                </h2>
                <p className="text-[10.5px] text-zinc-400 mt-0.5">
                  Upload, Drag &amp; Drop directly onto any card, or press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-zinc-200 font-mono text-[9.5px]">Ctrl+V</kbd> to paste into active Slot #{activeWinnerSlot + 1} (auto-saved to MY UPLOADS).
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-amber-400/15 border border-amber-400/35 text-amber-300 text-[10px] font-black uppercase tracking-wider shrink-0">
                Active Slot #{activeWinnerSlot + 1}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {resolvedWinners.map((w, idx) => {
                const isActive = activeWinnerSlot === idx;
                const isDropTarget = dragOverSlot === idx;
                return (
                  <div
                    key={w.id}
                    data-v10-winner-card={idx + 1}
                    onClick={() => setActiveWinnerSlot(idx)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setDragOverSlot(idx);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setDragOverSlot((cur) => (cur === idx ? -1 : cur));
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setDragOverSlot(-1);
                      const file = e.dataTransfer?.files?.[0];
                      if (file) {
                        ingestWinnerImageFile(file, idx, 'Drag & Drop Ad');
                      }
                    }}
                    className={`rounded-xl border overflow-hidden transition-all flex flex-col ${
                      isDropTarget
                        ? 'border-emerald-400 ring-2 ring-emerald-400/60 bg-emerald-950/25'
                        : isActive
                        ? 'border-amber-400 ring-1 ring-amber-400/50 bg-black/55'
                        : 'border-white/10 bg-black/35 hover:border-white/25'
                    }`}
                  >
                    {/* Hidden per-slot upload input */}
                    <input
                      ref={(el) => {
                        slotFileRefs.current[idx] = el;
                      }}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) ingestWinnerImageFile(file, idx, 'Uploaded Ad');
                        e.target.value = '';
                      }}
                      className="hidden"
                    />

                    {/* Card Slot Header Bar */}
                    <div className="px-2.5 py-1.5 bg-white/[0.03] border-b border-white/10 flex items-center justify-between gap-1.5">
                      <span
                        className={`text-[9.5px] font-black uppercase tracking-wider ${
                          isActive ? 'text-amber-300' : 'text-zinc-400'
                        }`}
                      >
                        Slot #{idx + 1} {isActive ? '· Active' : ''}
                      </span>
                      {w.isLinked && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[8.5px] font-black uppercase">
                          <Link2 className="w-2.5 h-2.5" />
                          Live Synced
                        </span>
                      )}
                    </div>

                    {/* Visual Stage + Drop Zone */}
                    <div className="relative aspect-[16/10] bg-[#070a11] overflow-hidden group">
                      {w.src ? (
                        <img
                          src={w.src}
                          alt={w.title || `Creative Winner #${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-zinc-500 p-3 text-center">
                          <ImageIcon className="w-6 h-6 text-zinc-600" />
                          <span className="text-[10px] font-bold">Drop Ad Image Here</span>
                        </div>
                      )}
                      {isDropTarget && (
                        <div className="absolute inset-0 bg-emerald-500/25 backdrop-blur-[2px] flex items-center justify-center">
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-400 text-black text-[10px] font-black uppercase shadow-lg">
                            Drop into Slot #{idx + 1}
                          </span>
                        </div>
                      )}
                      {w.src && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setWinners((prev) => prev.map((x, i) => (i === idx ? { ...x, src: '' } : x)));
                          }}
                          title="Clear slot image"
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/75 hover:bg-rose-500 text-white border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    {/* Prominent Per-Card Upload Ad Image Button */}
                    <div className="px-2.5 pt-2.5">
                      <button
                        type="button"
                        data-v10-upload-slot-btn={idx + 1}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveWinnerSlot(idx);
                          slotFileRefs.current[idx]?.click();
                        }}
                        className="w-full py-1.5 px-2.5 rounded-lg bg-emerald-400/15 hover:bg-emerald-400 text-emerald-200 hover:text-black border border-emerald-400/45 text-[10.5px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>↑ Upload Ad Image</span>
                      </button>
                    </div>

                    {/* 100% Inline Editable Fields: Title, Channel/Placement, Metric Badges + Channel Auto-Link */}
                    <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <label className="block">
                          <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">
                            Ad Creative Title
                          </span>
                          <input
                            type="text"
                            value={w.title}
                            onClick={(e) => e.stopPropagation()}
                            onFocus={() => setActiveWinnerSlot(idx)}
                            onChange={(e) =>
                              setWinners((prev) =>
                                prev.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x))
                              )
                            }
                            placeholder="e.g. Obsidian Hero Film (4:5)"
                            className="mt-0.5 w-full px-2 py-1 rounded-md bg-black/60 border border-white/10 focus:border-amber-400 text-[11px] font-black text-white placeholder:text-zinc-600 outline-none"
                          />
                        </label>

                        <label className="block">
                          <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">
                            Channel / Placement Tag
                          </span>
                          <input
                            type="text"
                            value={w.channel}
                            onClick={(e) => e.stopPropagation()}
                            onFocus={() => setActiveWinnerSlot(idx)}
                            onChange={(e) =>
                              setWinners((prev) =>
                                prev.map((x, i) => (i === idx ? { ...x, channel: e.target.value } : x))
                              )
                            }
                            placeholder="e.g. Meta Paid Social / Google PMax"
                            className="mt-0.5 w-full px-2 py-1 rounded-md bg-black/60 border border-white/10 focus:border-amber-400 text-[10.5px] font-semibold text-zinc-200 placeholder:text-zinc-600 outline-none"
                          />
                        </label>

                        <div className="grid grid-cols-2 gap-1.5">
                          <label className="block">
                            <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">
                              Primary Metric
                            </span>
                            <input
                              type="text"
                              value={w.isLinked ? w.displayRoas : w.roas}
                              onClick={(e) => e.stopPropagation()}
                              onFocus={() => setActiveWinnerSlot(idx)}
                              onChange={(e) =>
                                setWinners((prev) =>
                                  prev.map((x, i) =>
                                    i === idx ? { ...x, roas: e.target.value, linkedChannelId: '' } : x
                                  )
                                )
                              }
                              placeholder="7.4x ROAS"
                              className="mt-0.5 w-full px-2 py-1 rounded-md bg-emerald-950/40 border border-emerald-400/35 focus:border-emerald-400 text-[10.5px] font-mono font-black text-emerald-300 placeholder:text-zinc-600 outline-none"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">
                              CTR / CPA Badge
                            </span>
                            <input
                              type="text"
                              value={w.isLinked ? w.displayCtr : w.ctr}
                              onClick={(e) => e.stopPropagation()}
                              onFocus={() => setActiveWinnerSlot(idx)}
                              onChange={(e) =>
                                setWinners((prev) =>
                                  prev.map((x, i) =>
                                    i === idx ? { ...x, ctr: e.target.value, linkedChannelId: '' } : x
                                  )
                                )
                              }
                              placeholder="2.84% CTR"
                              className="mt-0.5 w-full px-2 py-1 rounded-md bg-black/60 border border-white/10 focus:border-amber-400 text-[10.5px] font-mono font-bold text-amber-200 placeholder:text-zinc-600 outline-none"
                            />
                          </label>
                        </div>
                      </div>

                      {/* Optional Auto-Link to Dataset Channel Row */}
                      <label className="block pt-1 border-t border-white/5">
                        <span className="text-[8.5px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1">
                          <Link2 className="w-2.5 h-2.5 text-cyan-400" />
                          Sync ROAS / CTR from Dataset Row
                        </span>
                        <select
                          value={w.linkedChannelId || ''}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => {
                            const chId = e.target.value;
                            const found = channels.find((c) => c.id === chId);
                            setWinners((prev) =>
                              prev.map((x, i) => {
                                if (i !== idx) return x;
                                if (!found) {
                                  return {
                                    ...x,
                                    linkedChannelId: '',
                                    roas: w.displayRoas || x.roas,
                                    ctr: w.displayCtr || x.ctr,
                                  };
                                }
                                const roasNum = found.spend > 0 ? found.revenue / found.spend : 0;
                                const ctrNum = found.impressions > 0 ? (found.clicks / found.impressions) * 100 : 0;
                                return {
                                  ...x,
                                  linkedChannelId: chId,
                                  channel: found.channel,
                                  roas: `${roasNum.toFixed(2)}x ROAS`,
                                  ctr: `${ctrNum.toFixed(2)}% CTR`,
                                };
                              })
                            );
                          }}
                          className="mt-0.5 w-full px-2 py-1 rounded-md bg-black/70 border border-white/10 focus:border-cyan-400 text-[10px] text-zinc-300 outline-none cursor-pointer truncate"
                        >
                          <option value="">Manual Custom Metric</option>
                          {channels.map((ch) => (
                            <option key={ch.id} value={ch.id}>
                              Auto-Sync: {ch.channel}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Gallery: 1,366+ Clean Luxury Scenes ONLY (ZERO Billboards/Blank Mockups, ZERO /stock Upsell Links) */}
          <div className="xl:col-span-5 rounded-2xl border border-white/10 bg-[#0d1119] p-5 min-w-0">
            <V10AssetPicker
              title={`Swap Creative Winner Slot #${activeWinnerSlot + 1} (${V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ Clean Scenes)`}
              groups={CATALOG_GROUPS}
              itemFilter={isAdCampaignCleanScene}
              userUploads={userUploads}
              onRemoveUserUpload={handleRemoveUserUpload}
              selectedSrc={winners[activeWinnerSlot]?.src || ''}
              showUpsell={false}
              searchPlaceholder="Search 1,366+ clean luxury scenes (Watches, Yachts, Automotive, Villas, Culinary...)"
              onSelect={(item) => {
                setWinners((prev) =>
                  prev.map((w, idx) =>
                    idx === activeWinnerSlot
                      ? { ...w, src: item.src, title: item.label || w.title }
                      : w
                  )
                );
                notify(`Assigned "${item.label}" to Creative Winner #${activeWinnerSlot + 1}`);
              }}
              pageSize={24}
              columns={3}
              compact
            />
          </div>
        </div>
      </div>
    </div>
  );
}
