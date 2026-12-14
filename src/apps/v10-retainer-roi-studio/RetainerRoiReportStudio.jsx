import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  BarChart3, CheckCircle2, FileJson, FileSpreadsheet, FileText, FolderOpen,
  Plus, Sliders, Sparkles, Trash2, TrendingUp, Trophy, Upload
} from 'lucide-react';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import {
  ALL_V10_ASSETS,
  V10AssetPicker,
  V10StockMasterBadge,
  getCategoryAssets,
} from '../shared/V10AssetLibrary';
import {
  DEFAULT_AGENCY_BRAND,
  WhiteLabelAgencyBar,
  drawAgencyPdfHeader,
} from '../shared/WhiteLabelAgencyBar';

const CATALOG_GROUPS = [
  { id: 'watches', label: 'Watches', keys: ['watches'] },
  { id: 'yachtsAndJets', label: 'Yachts & Jets', keys: ['yachtsAndJets'] },
  { id: 'automotive', label: 'Automotive', keys: ['automotive'] },
  { id: 'architecture', label: 'Architecture', keys: ['architecture'] },
  { id: 'culinary', label: 'Culinary', keys: ['culinary'] },
  { id: 'billboards', label: 'Billboards', keys: ['billboards'] },
];

const DEFAULT_CHANNELS = [
  { id: 'ch-1', channel: 'Meta Paid Social (IG/FB Luxury)', spend: 18500, impressions: 1420000, clicks: 31240, conversions: 214, revenue: 118400, prevRevenue: 94200 },
  { id: 'ch-2', channel: 'Google Search & PMax Brand', spend: 14200, impressions: 685000, clicks: 26850, conversions: 289, revenue: 156800, prevRevenue: 132000 },
  { id: 'ch-3', channel: 'LinkedIn Executive ABM', spend: 9800, impressions: 310000, clicks: 6820, conversions: 74, revenue: 88900, prevRevenue: 69500 },
  { id: 'ch-4', channel: 'Shopify Retargeting & VIP Email', spend: 4600, impressions: 295000, clicks: 12100, conversions: 162, revenue: 74200, prevRevenue: 61800 },
  { id: 'ch-5', channel: 'Programmatic DOOH & YouTube 4K', spend: 6900, impressions: 940000, clicks: 11400, conversions: 68, revenue: 39600, prevRevenue: 31400 },
];

function buildInitialWinners() {
  const watches = getCategoryAssets('watches');
  const yachts = getCategoryAssets('yachtsAndJets');
  const auto = getCategoryAssets('automotive');
  const w1 = watches[0] || ALL_V10_ASSETS[0];
  const w2 = yachts[0] || ALL_V10_ASSETS[1];
  const w3 = auto[0] || ALL_V10_ASSETS[2];
  return [
    {
      id: 'win-1',
      title: 'Chronograph 18K Obsidian Hero (4:5)',
      channel: 'Meta Paid Social',
      roas: '7.4x ROAS',
      ctr: '2.84% CTR',
      src: w1?.src || '/og/og-ad-campaign-engine.webp',
    },
    {
      id: 'win-2',
      title: 'Mediterranean Superyacht Charter Film Cut',
      channel: 'LinkedIn Executive ABM',
      roas: '9.1x ROAS',
      ctr: '2.21% CTR',
      src: w2?.src || '/og/og-luxury-showcases.jpg',
    },
    {
      id: 'win-3',
      title: 'Midnight Apex GT Showroom Carousel',
      channel: 'Google PMax + YouTube',
      roas: '11.0x ROAS',
      ctr: '3.92% CTR',
      src: w3?.src || '/og/og-product-3d-studio.jpg',
    },
  ];
}

function parseCsvLine(line) {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if ((ch === ',' || ch === ';') && !inQuotes) {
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
  const n = Number(String(val || '').replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

function autoMapCsvToChannels(csvText) {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return null;
  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());

  const findIdx = (patterns) =>
    headers.findIndex((h) => patterns.some((p) => h.includes(p)));

  const iChannel = findIdx(['channel', 'campaign', 'source', 'platform', 'ad set', 'name']);
  const iSpend = findIdx(['spend', 'cost', 'amount spent', 'budget']);
  const iImpr = findIdx(['impression', 'impr', 'reach', 'views']);
  const iClicks = findIdx(['click', 'visits', 'sessions']);
  const iConv = findIdx(['conversion', 'lead', 'purchase', 'order', 'result']);
  const iRev = findIdx(['revenue', 'conversion value', 'sales', 'value', 'return']);
  const iPrev = findIdx(['prev', 'prior', 'last month']);

  const rows = [];
  for (let r = 1; r < lines.length; r++) {
    const cols = parseCsvLine(lines[r]);
    if (!cols.length) continue;
    const spend = iSpend >= 0 ? cleanNumber(cols[iSpend]) : 0;
    const revenue = iRev >= 0 ? cleanNumber(cols[iRev]) : 0;
    const impressions = iImpr >= 0 ? cleanNumber(cols[iImpr]) : 0;
    const clicks = iClicks >= 0 ? cleanNumber(cols[iClicks]) : 0;
    const conversions = iConv >= 0 ? cleanNumber(cols[iConv]) : 0;
    if (spend === 0 && revenue === 0 && impressions === 0) continue;
    rows.push({
      id: `csv-${Date.now()}-${r}`,
      channel: (iChannel >= 0 && cols[iChannel]) || `Channel Row ${r}`,
      spend,
      impressions,
      clicks,
      conversions,
      revenue,
      prevRevenue: iPrev >= 0 ? cleanNumber(cols[iPrev]) : Math.round(revenue * 0.84),
    });
  }
  return rows.length ? rows : null;
}

function fmtUsd(n) {
  return `$${Math.round(Number(n || 0)).toLocaleString('en-US')}`;
}

export default function RetainerRoiReportStudio({ isProUnlocked, isAdmin, openLicenseModal }) {
  const [brand, setBrand] = useState({ ...DEFAULT_AGENCY_BRAND });
  const [meta, setMeta] = useState({
    clientName: 'Sovereign Yachts & Private Aviation Group',
    reportPeriod: 'October 2026 Executive Monthly Retainer Review',
    accountDirector: 'Elena Vance, Managing Partner',
    monthlyRetainerFee: 12500,
    executiveSummary:
      'Blended ROAS surged to 8.85x (+22.9% MoM) driven by high-intent LinkedIn Executive ABM and 18K Obsidian hero creatives on Meta. Shifting 20% of lower-funnel spend into top-performing video cuts unlocked $89K in incremental pipeline while compressing blended CPA by 18%.',
  });
  const [channels, setChannels] = useState(DEFAULT_CHANNELS);
  const [winners, setWinners] = useState(() => buildInitialWinners());
  const [activeWinnerSlot, setActiveWinnerSlot] = useState(0);
  const [sim, setSim] = useState({
    spendIncreasePct: 35,
    retentionEfficiencyPct: 92,
    proposedRetainerFee: 15000,
  });
  const [dragOver, setDragOver] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState('');

  const csvInputRef = useRef(null);
  const winnerUploadRef = useRef(null);
  const jsonInputRef = useRef(null);

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3600);
  }, []);

  const kpis = useMemo(() => {
    const totalSpend = channels.reduce((s, c) => s + Number(c.spend || 0), 0);
    const totalRevenue = channels.reduce((s, c) => s + Number(c.revenue || 0), 0);
    const prevRevenue = channels.reduce((s, c) => s + Number(c.prevRevenue || 0), 0);
    const totalImpressions = channels.reduce((s, c) => s + Number(c.impressions || 0), 0);
    const totalClicks = channels.reduce((s, c) => s + Number(c.clicks || 0), 0);
    const totalConversions = channels.reduce((s, c) => s + Number(c.conversions || 0), 0);
    const blendedRoas = totalSpend > 0 ? totalRevenue / totalSpend : 0;
    const cpa = totalConversions > 0 ? totalSpend / totalConversions : 0;
    const ctr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;
    const momLift = prevRevenue > 0 ? ((totalRevenue - prevRevenue) / prevRevenue) * 100 : 0;
    const retainerRoi = meta.monthlyRetainerFee > 0 ? totalRevenue / meta.monthlyRetainerFee : 0;
    return {
      totalSpend,
      totalRevenue,
      prevRevenue,
      totalImpressions,
      totalClicks,
      totalConversions,
      blendedRoas,
      cpa,
      ctr,
      momLift,
      retainerRoi,
    };
  }, [channels, meta.monthlyRetainerFee]);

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
          if (parsed.brand) setBrand(parsed.brand);
          if (parsed.meta) setMeta(parsed.meta);
          if (parsed.winners) setWinners(parsed.winners);
          if (parsed.sim) setSim(parsed.sim);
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
      .map((c) => `"${c.channel}",${c.spend},${c.impressions},${c.clicks},${c.conversions},${c.revenue},${c.prevRevenue}`)
      .join('\n');
    triggerDownload(new Blob([header + body], { type: 'text/csv' }), 'v10-retainer-campaign-sample.csv');
    notify('Downloaded sample CSV template');
  };

  const handleWinnerUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setWinners((prev) =>
          prev.map((w, idx) => (idx === activeWinnerSlot ? { ...w, src: reader.result } : w))
        );
        notify(`Updated Creative Winner #${activeWinnerSlot + 1}`);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveJson = () => {
    const blob = new Blob(
      [JSON.stringify({ schema: 'v10-retainer-roi-v1', brand, meta, channels, winners, sim }, null, 2)],
      { type: 'application/json' }
    );
    triggerDownload(blob, `${meta.clientName.replace(/\s+/g, '-')}-retainer-roi.v10.json`);
    notify('Saved Retainer ROI Report (.JSON)');
  };

  const handleExportPdf = async () => {
    setExporting(true);
    try {
      const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#ffffff' });
      const logoJpeg = brand.enabled && brand.logoDataUrl ? await imageUrlToPdfJpeg(brand.logoDataUrl, 160, 160) : null;
      const accent = brand.enabled && brand.accentColor ? brand.accentColor : '#D4AF37';

      drawAgencyPdfHeader(pdf, brand, {
        title: 'EXECUTIVE MONTHLY RETAINER ROI REPORT',
        subtitle: meta.reportPeriod,
        docRef: `ROI-${new Date().toISOString().slice(0, 7)}`,
        logoJpeg,
        isProUnlocked,
      });

      let y = 110;
      pdf.rect(40, y, 515, 62, { fill: '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.7 });
      pdf.text(`CLIENT: ${meta.clientName}`, 52, y + 18, { size: 10.5, font: 'F2', color: '#0f172a' });
      pdf.text(`Account Director: ${meta.accountDirector}  |  Active Retainer: ${fmtUsd(meta.monthlyRetainerFee)}/mo  |  Retainer Multiple: ${kpis.retainerRoi.toFixed(1)}x`, 52, y + 34, { size: 8.2, font: 'F1', color: '#334155' });
      pdf.text(`Blended Efficiency: ${kpis.blendedRoas.toFixed(2)}x ROAS  |  MoM Revenue Lift: ${kpis.momLift >= 0 ? '+' : ''}${kpis.momLift.toFixed(1)}%`, 52, y + 50, { size: 8.2, font: 'F2', color: '#059669' });
      y += 74;

      // 6 KPI Cards (2 rows of 3)
      const kpiCards = [
        ['TOTAL AD SPEND', fmtUsd(kpis.totalSpend), '#0f172a'],
        ['ATTRIBUTED REVENUE', fmtUsd(kpis.totalRevenue), '#059669'],
        ['BLENDED ROAS', `${kpis.blendedRoas.toFixed(2)}x`, '#b45309'],
        ['BLENDED CPA / CPL', fmtUsd(kpis.cpa), '#0f172a'],
        ['BLENDED CTR', `${kpis.ctr.toFixed(2)}%`, '#0284c7'],
        ['MoM REVENUE LIFT', `${kpis.momLift >= 0 ? '+' : ''}${kpis.momLift.toFixed(1)}%`, '#059669'],
      ];
      kpiCards.forEach(([lbl, val, col], idx) => {
        const colIdx = idx % 3;
        const rowIdx = Math.floor(idx / 3);
        const x = 40 + colIdx * 175;
        const cy = y + rowIdx * 52;
        pdf.rect(x, cy, 165, 44, { fill: '#ffffff', stroke: '#cbd5e1', lineWidth: 0.7 });
        pdf.text(lbl, x + 10, cy + 15, { size: 7.2, font: 'F2', color: '#64748b' });
        pdf.text(val, x + 10, cy + 34, { size: 15, font: 'F2', color: col });
      });
      y += 116;

      // Executive Commentary
      pdf.rect(40, y, 515, 58, { fill: '#090b10', stroke: accent, lineWidth: 0.9 });
      pdf.text('BOARDROOM EXECUTIVE SUMMARY', 52, y + 16, { size: 8, font: 'F2', color: accent });
      pdf.paragraph(meta.executiveSummary, 52, y + 30, { size: 8.2, leading: 11.5, maxChars: 92, color: '#e2e8f0' });
      y += 72;

      // Channel Breakdown Table + Vector Revenue Bar
      pdf.text('MULTI-CHANNEL PERFORMANCE LEDGER', 40, y, { size: 9.2, font: 'F2', color: '#0f172a' });
      y += 10;
      pdf.rect(40, y, 515, 20, { fill: '#0f172a' });
      pdf.text('CHANNEL', 48, y + 13, { size: 7.5, font: 'F2', color: '#ffffff' });
      pdf.text('SPEND', 235, y + 13, { size: 7.5, font: 'F2', color: '#ffffff', align: 'right' });
      pdf.text('CLICKS', 295, y + 13, { size: 7.5, font: 'F2', color: '#ffffff', align: 'right' });
      pdf.text('CONV.', 350, y + 13, { size: 7.5, font: 'F2', color: '#ffffff', align: 'right' });
      pdf.text('REVENUE', 440, y + 13, { size: 7.5, font: 'F2', color: accent, align: 'right' });
      pdf.text('ROAS', 545, y + 13, { size: 7.5, font: 'F2', color: '#34d399', align: 'right' });
      y += 20;

      channels.forEach((c, idx) => {
        const roas = c.spend > 0 ? c.revenue / c.spend : 0;
        const rowH = 24;
        pdf.rect(40, y, 515, rowH, { fill: idx % 2 === 0 ? '#ffffff' : '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.4 });
        pdf.text(String(c.channel).slice(0, 30), 48, y + 15, { size: 8, font: 'F2', color: '#0f172a' });
        pdf.text(fmtUsd(c.spend), 235, y + 15, { size: 8, font: 'F1', color: '#334155', align: 'right' });
        pdf.text(Number(c.clicks || 0).toLocaleString(), 295, y + 15, { size: 8, font: 'F1', color: '#334155', align: 'right' });
        pdf.text(Number(c.conversions || 0).toLocaleString(), 350, y + 15, { size: 8, font: 'F1', color: '#334155', align: 'right' });
        pdf.text(fmtUsd(c.revenue), 440, y + 15, { size: 8.2, font: 'F2', color: '#059669', align: 'right' });
        pdf.text(`${roas.toFixed(2)}x`, 545, y + 15, { size: 8.2, font: 'F2', color: '#0f172a', align: 'right' });
        y += rowH;
      });

      y += 18;
      // Page 2: Top Performing Creative Winners + Next-Month Scaling Simulator
      pdf.addPage('#ffffff');
      drawAgencyPdfHeader(pdf, brand, {
        title: 'TOP CREATIVE WINNERS & NEXT-MONTH SCALING FORECAST',
        subtitle: meta.clientName,
        docRef: `SCALE-${new Date().toISOString().slice(0, 7)}`,
        logoJpeg,
        isProUnlocked,
      });

      let y2 = 114;
      pdf.text('TOP PERFORMING CREATIVE WINNERS', 40, y2, { size: 10, font: 'F2', color: '#0f172a' });
      y2 += 14;

      for (let i = 0; i < winners.length; i++) {
        const w = winners[i];
        const x = 40 + i * 175;
        pdf.rect(x, y2, 165, 166, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.7 });
        const jpeg = await imageUrlToPdfJpeg(w.src, 360, 240, 0.85);
        if (jpeg?.bytes) {
          pdf.addJpegImage(jpeg, x + 6, y2 + 6, 153, 102);
        }
        pdf.text(w.title.slice(0, 26), x + 8, y2 + 124, { size: 8.2, font: 'F2', color: '#0f172a' });
        pdf.text(w.channel, x + 8, y2 + 138, { size: 7.5, font: 'F1', color: '#475569' });
        pdf.text(`${w.roas}  |  ${w.ctr}`, x + 8, y2 + 154, { size: 8, font: 'F2', color: '#059669' });
      }
      y2 += 190;

      // Next-Month Retainer Scaling Simulator Box
      pdf.rect(40, y2, 515, 138, { fill: '#090b10', stroke: accent, lineWidth: 1.2 });
      pdf.text('NEXT-MONTH RETAINER SCALING SIMULATOR FORECAST', 54, y2 + 22, { size: 10, font: 'F2', color: accent });
      pdf.text(
        `Recommended Budget Expansion: +${sim.spendIncreasePct}%   |   Modeled Efficiency Retention: ${sim.retentionEfficiencyPct}%   |   Proposed Retainer: ${fmtUsd(sim.proposedRetainerFee)}/mo`,
        54,
        y2 + 40,
        { size: 8.2, font: 'F1', color: '#cbd5e1' }
      );
      const projBoxes = [
        ['PROJECTED AD SPEND', fmtUsd(projection.nextSpend), '#ffffff'],
        ['PROJECTED REVENUE', fmtUsd(projection.nextRevenue), '#34d399'],
        ['INCREMENTAL LIFT', `+${fmtUsd(projection.incrementalRev)}`, accent],
        ['RETAINER ROI MULTIPLE', `${projection.netRetainerMultiple.toFixed(1)}x`, '#38bdf8'],
      ];
      projBoxes.forEach(([lbl, val, col], idx) => {
        const bx = 54 + idx * 124;
        pdf.rect(bx, y2 + 58, 114, 62, { fill: '#111622', stroke: '#334155', lineWidth: 0.6 });
        pdf.text(lbl, bx + 8, y2 + 76, { size: 6.8, font: 'F2', color: '#94a3b8' });
        pdf.text(val, bx + 8, y2 + 102, { size: 13.5, font: 'F2', color: col });
      });

      const blob = pdf.buildBlob();
      triggerDownload(blob, `${meta.clientName.replace(/\s+/g, '-')}-Boardroom-ROI-Report.pdf`);
      notify('Exported White-Label Boardroom Retainer Vector PDF');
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
            <CheckCircle2 className="w-4 h-4" />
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

        {/* Top Header + CSV Drop + Export Buttons */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 min-w-0">
          <div className="xl:col-span-7 rounded-2xl border border-white/10 bg-[#0d1119] p-4 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-black text-white truncate">{meta.clientName}</h1>
                <p className="text-xs text-zinc-400 truncate">{meta.reportPeriod}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExportPdf}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>{exporting ? 'Building PDF...' : 'Export Boardroom PDF'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveJson}
                  title="Save project JSON"
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 cursor-pointer"
                >
                  <FileJson className="w-4 h-4" />
                </button>
                <input
                  ref={jsonInputRef}
                  type="file"
                  accept=".json"
                  onChange={(e) => {
                    handleImportDataFile(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => jsonInputRef.current?.click()}
                  title="Load JSON"
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 cursor-pointer"
                >
                  <FolderOpen className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={meta.clientName}
                onChange={(e) => setMeta((m) => ({ ...m, clientName: e.target.value }))}
                placeholder="Client Name"
                className="px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
              />
              <input
                type="text"
                value={meta.reportPeriod}
                onChange={(e) => setMeta((m) => ({ ...m, reportPeriod: e.target.value }))}
                placeholder="Reporting Period"
                className="px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
              />
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10">
                <span className="text-[10px] font-bold text-zinc-400 uppercase shrink-0">Retainer $/mo</span>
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
          </div>

          {/* Drag & Drop CSV Parser */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleImportDataFile(e.dataTransfer.files?.[0]);
            }}
            className={`xl:col-span-5 rounded-2xl border-2 border-dashed p-4 flex flex-col justify-between gap-2 transition-all min-w-0 ${
              dragOver ? 'border-emerald-400 bg-emerald-500/10' : 'border-white/15 bg-[#0d1119]'
            }`}
          >
            <input
              ref={csvInputRef}
              type="file"
              accept=".csv,.json,text/csv"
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
                  100% browser-side privacy — auto-maps Spend, Impressions, Clicks, Conversions &amp; Revenue.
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
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 min-w-0">
          {[
            { label: 'Total Ad Spend', value: fmtUsd(kpis.totalSpend), sub: `${channels.length} Active Channels`, color: 'text-white' },
            { label: 'Attributed Revenue', value: fmtUsd(kpis.totalRevenue), sub: `${kpis.retainerRoi.toFixed(1)}x Retainer Multiple`, color: 'text-emerald-400' },
            { label: 'Blended ROAS', value: `${kpis.blendedRoas.toFixed(2)}x`, sub: 'Cross-Channel Return', color: 'text-amber-300' },
            { label: 'Blended CPA / CPL', value: fmtUsd(kpis.cpa), sub: `${kpis.totalConversions.toLocaleString()} Conversions`, color: 'text-cyan-300' },
            { label: 'Blended CTR', value: `${kpis.ctr.toFixed(2)}%`, sub: `${kpis.totalClicks.toLocaleString()} Clicks`, color: 'text-white' },
            { label: 'MoM Revenue Lift', value: `${kpis.momLift >= 0 ? '+' : ''}${kpis.momLift.toFixed(1)}%`, sub: `vs ${fmtUsd(kpis.prevRevenue)} prior`, color: kpis.momLift >= 0 ? 'text-emerald-400' : 'text-rose-400' },
          ].map((k) => (
            <div key={k.label} className="rounded-2xl border border-white/10 bg-[#0d1119] p-4 min-w-0">
              <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 truncate">{k.label}</div>
              <div className={`text-2xl font-black mt-1 tracking-tight truncate ${k.color}`}>{k.value}</div>
              <div className="text-[10px] text-zinc-500 mt-0.5 truncate">{k.sub}</div>
            </div>
          ))}
        </div>

        {/* Visual SVG Performance Chart + Next-Month Scaling Simulator */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 min-w-0">
          {/* Executive SVG Chart */}
          <div className="xl:col-span-7 rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-4 min-w-0">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="text-xs font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4" />
                Channel Spend vs. Attributed Revenue (Executive Chart)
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

            <div className="space-y-3">
              {channels.map((c) => {
                const spendPct = Math.max(2, (Number(c.spend || 0) / maxChannelRev) * 100);
                const revPct = Math.max(2, (Number(c.revenue || 0) / maxChannelRev) * 100);
                const roas = c.spend > 0 ? c.revenue / c.spend : 0;
                return (
                  <div key={c.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-white truncate">{c.channel}</span>
                      <span className="font-mono text-[11px] shrink-0">
                        <span className="text-amber-300">{fmtUsd(c.spend)}</span>
                        <span className="text-zinc-500"> → </span>
                        <span className="text-emerald-400 font-black">{fmtUsd(c.revenue)}</span>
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
                  className="mt-1.5 w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-zinc-200 outline-none resize-none"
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
                  LIVE MODEL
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
                    <span className="font-mono font-black text-emerald-300">{sim.retentionEfficiencyPct}% ({projection.effRoas.toFixed(2)}x)</span>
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
                    <span className="font-mono font-black text-white">{fmtUsd(sim.proposedRetainerFee)}/mo</span>
                  </div>
                  <input
                    type="range"
                    min={3000}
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
                <div className="text-lg font-black text-white mt-0.5">{fmtUsd(projection.nextSpend)}</div>
              </div>
              <div className="rounded-xl bg-emerald-950/30 border border-emerald-400/35 p-3">
                <div className="text-[9px] font-black uppercase text-emerald-400">Projected Revenue</div>
                <div className="text-lg font-black text-emerald-300 mt-0.5">{fmtUsd(projection.nextRevenue)}</div>
              </div>
              <div className="rounded-xl bg-amber-950/30 border border-amber-400/35 p-3">
                <div className="text-[9px] font-black uppercase text-amber-300">Incremental Revenue Lift</div>
                <div className="text-lg font-black text-amber-300 mt-0.5">+{fmtUsd(projection.incrementalRev)}</div>
              </div>
              <div className="rounded-xl bg-cyan-950/30 border border-cyan-400/35 p-3">
                <div className="text-[9px] font-black uppercase text-cyan-300">Retainer ROI Multiple</div>
                <div className="text-lg font-black text-cyan-300 mt-0.5">{projection.netRetainerMultiple.toFixed(1)}x</div>
              </div>
            </div>
          </div>
        </div>

        {/* Editable Channel Table */}
        <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="text-xs font-black uppercase tracking-widest text-white">
              Multi-Channel Performance Dataset (Inline Editable)
            </h2>
            <button
              type="button"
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
              className="px-3 py-1.5 rounded-xl bg-emerald-400/15 hover:bg-emerald-400 text-emerald-300 hover:text-black border border-emerald-400/40 text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Channel</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[700px]">
              <thead>
                <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-zinc-400">
                  <th className="py-2 pr-2">Channel</th>
                  <th className="py-2 px-2 text-right">Spend ($)</th>
                  <th className="py-2 px-2 text-right">Impressions</th>
                  <th className="py-2 px-2 text-right">Clicks</th>
                  <th className="py-2 px-2 text-right">Conv.</th>
                  <th className="py-2 px-2 text-right">Revenue ($)</th>
                  <th className="py-2 px-2 text-right">ROAS</th>
                  <th className="py-2 pl-2 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {channels.map((c) => {
                  const roas = c.spend > 0 ? c.revenue / c.spend : 0;
                  return (
                    <tr key={c.id}>
                      <td className="py-2 pr-2">
                        <input
                          type="text"
                          value={c.channel}
                          onChange={(e) =>
                            setChannels((prev) => prev.map((x) => (x.id === c.id ? { ...x, channel: e.target.value } : x)))
                          }
                          className="w-full px-2 py-1 rounded bg-black/40 border border-white/10 text-white font-semibold outline-none"
                        />
                      </td>
                      {['spend', 'impressions', 'clicks', 'conversions', 'revenue'].map((field) => (
                        <td key={field} className="py-2 px-2">
                          <input
                            type="number"
                            min={0}
                            value={c[field]}
                            onChange={(e) =>
                              setChannels((prev) =>
                                prev.map((x) => (x.id === c.id ? { ...x, [field]: Math.max(0, Number(e.target.value)) } : x))
                              )
                            }
                            className="w-24 px-2 py-1 rounded bg-black/40 border border-white/10 text-right font-mono text-zinc-200 outline-none"
                          />
                        </td>
                      ))}
                      <td className="py-2 px-2 text-right font-mono font-black text-emerald-400">{roas.toFixed(2)}x</td>
                      <td className="py-2 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => setChannels((prev) => prev.filter((x) => x.id !== c.id))}
                          className="p-1 rounded bg-white/5 hover:bg-red-500/20 text-zinc-400 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Performing Creative Winners + V10AssetLibrary Picker */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 min-w-0">
          <div className="xl:col-span-7 rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
                <Trophy className="w-4 h-4" />
                Top Performing Creative Winners (Embedded in PDF)
              </h2>
              <div className="flex items-center gap-2">
                <V10StockMasterBadge src={winners[activeWinnerSlot]?.src} compact />
                <input ref={winnerUploadRef} type="file" accept="image/*" onChange={handleWinnerUpload} className="hidden" />
                <button
                  type="button"
                  onClick={() => winnerUploadRef.current?.click()}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[10px] font-bold text-white cursor-pointer"
                >
                  Upload Custom Slot #{activeWinnerSlot + 1}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {winners.map((w, idx) => (
                <div
                  key={w.id}
                  onClick={() => setActiveWinnerSlot(idx)}
                  className={`rounded-xl border overflow-hidden cursor-pointer transition-all ${
                    activeWinnerSlot === idx
                      ? 'border-amber-400 ring-1 ring-amber-400/50 bg-black/50'
                      : 'border-white/10 bg-black/30 hover:border-white/25'
                  }`}
                >
                  <div className="aspect-[16/10] bg-black overflow-hidden">
                    <img src={w.src} alt={w.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-2.5 space-y-1.5">
                    <input
                      type="text"
                      value={w.title}
                      onChange={(e) =>
                        setWinners((prev) => prev.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))
                      }
                      className="w-full bg-transparent text-xs font-black text-white outline-none border-b border-transparent focus:border-amber-400"
                    />
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-zinc-400 truncate">{w.channel}</span>
                      <span className="text-emerald-400 font-black shrink-0">{w.roas}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="xl:col-span-5 rounded-2xl border border-white/10 bg-[#0d1119] p-5 min-w-0">
            <V10AssetPicker
              title={`Swap Creative Winner Slot #${activeWinnerSlot + 1} from V10 Archive`}
              groups={CATALOG_GROUPS}
              selectedSrc={winners[activeWinnerSlot]?.src || ''}
              onSelect={(item) => {
                setWinners((prev) =>
                  prev.map((w, idx) =>
                    idx === activeWinnerSlot ? { ...w, src: item.src, title: item.label } : w
                  )
                );
                notify(`Assigned "${item.label}" to Creative Winner #${activeWinnerSlot + 1}`);
              }}
              pageSize={6}
              columns={3}
              compact
            />
          </div>
        </div>
      </div>
    </div>
  );
}
