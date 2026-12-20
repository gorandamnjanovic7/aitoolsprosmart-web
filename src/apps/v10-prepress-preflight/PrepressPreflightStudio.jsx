import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, CheckCircle2, Crown, Download, Eye, FileJson, FileText,
  FolderOpen, Gauge, Layers, Loader2, Printer, Ruler, ShieldCheck, Sparkles, Upload
} from 'lucide-react';
import {
  DEFAULT_PREPRESS_SAMPLE_SRC,
  PRINT_PRESETS,
  PRINT_PRESET_GROUPS,
  analyzeAndRenderPrepressCanvas,
  computePreflightMetrics,
  generatePreflightCertificatePdf,
  inspectBinaryExifIcc,
  renderCropMarkedPrintMasterCanvas,
} from './prepressEngine';
import { triggerDownload } from '../shared/vectorPdf';
import { V10AssetPicker, isAdCampaignCleanScene } from '../shared/V10AssetLibrary';
import { loadBridgeImageGracefully } from '../shared/v10StudioBridge';

// Clean commercial print photography categories ONLY — zero blank billboards, wall frames, plaques, or device screens.
// Explicit `id: 'all', keys: null` guarantees ALL pulls 100% of clean static + live Firestore images & thumbnails.
const PREPRESS_CATALOG_GROUPS = [
  { id: 'all', label: 'ALL', keys: null },
  { id: 'watches', label: 'Watches', keys: ['watches'] },
  { id: 'automotive', label: 'Automotive', keys: ['automotive'] },
  { id: 'yachtsAndJets', label: 'Yachts & Jets', keys: ['yachtsAndJets'] },
  { id: 'culinary', label: 'Culinary', keys: ['culinary'] },
  { id: 'architecture', label: 'Architecture', keys: ['architecture'] },
  { id: 'creativeAndSurreal', label: 'Creative & Luxury', keys: ['creativeAndSurreal'] },
  { id: 'cinemaAndRelics', label: 'Cinema & Relics', keys: ['cinemaAndRelics'] },
  { id: 'nature', label: 'Nature & Macro', keys: ['nature'] },
  { id: 'homeTech', label: 'Home Tech', keys: ['homeTech'] },
];

const PRESET_SAMPLE_SET = new Set(PRINT_PRESETS.map((p) => p.sampleSrc));

export default function PrepressPreflightStudio({ isProUnlocked, openLicenseModal }) {
  const fileInputRef = useRef(null);
  const jsonInputRef = useRef(null);
  const previewCanvasRef = useRef(null);

  const [presetGroup, setPresetGroup] = useState('all');
  const [presetId, setPresetId] = useState(PRINT_PRESETS[0].id);
  const [jobName, setJobName] = useState('AURELIA_GENEVA_PRINT_MASTER_V10');
  const [imgSrc, setImgSrc] = useState(DEFAULT_PREPRESS_SAMPLE_SRC);
  const [isCustomArtwork, setIsCustomArtwork] = useState(false);
  const [imgObj, setImgObj] = useState(null);
  const [binaryAudit, setBinaryAudit] = useState(inspectBinaryExifIcc(null));

  const [widthVal, setWidthVal] = useState(PRINT_PRESETS[0].widthVal);
  const [heightVal, setHeightVal] = useState(PRINT_PRESETS[0].heightVal);
  const [unit, setUnit] = useState(PRINT_PRESETS[0].unit);
  const [targetDpi, setTargetDpi] = useState(PRINT_PRESETS[0].targetDpi);
  const [bleedMm, setBleedMm] = useState(PRINT_PRESETS[0].bleedMm);
  const [safeMm, setSafeMm] = useState(PRINT_PRESETS[0].safeMm);
  const [tacLimit, setTacLimit] = useState(PRINT_PRESETS[0].tacLimit);

  const [viewMode, setViewMode] = useState('rgb'); // 'rgb' | 'cmyk' | 'tac' | 'gamut'
  const [showGuides, setShowGuides] = useState(true);
  const [inkStats, setInkStats] = useState({ maxTac: 0, avgTac: 0, tacExceedPct: '0.00', outOfGamutPct: '0.00' });
  const [busyExport, setBusyExport] = useState('');
  const [toast, setToast] = useState('');

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3600);
  }, []);

  const activePreset = useMemo(() => PRINT_PRESETS.find((p) => p.id === presetId) || null, [presetId]);

  const visiblePresets = useMemo(
    () => (presetGroup === 'all' ? PRINT_PRESETS : PRINT_PRESETS.filter((p) => p.group === presetGroup)),
    [presetGroup]
  );

  useEffect(() => {
    if (!imgSrc) return undefined;
    let active = true;
    loadBridgeImageGracefully(imgSrc)
      .then(({ img }) => {
        if (active) setImgObj(img);
      })
      .catch(() => {
        // Keep current imgObj if remote load fails
      });
    return () => { active = false; };
  }, [imgSrc]);

  const metrics = useMemo(
    () =>
      computePreflightMetrics({
        imgW: imgObj?.naturalWidth || 1920,
        imgH: imgObj?.naturalHeight || 1080,
        widthVal,
        heightVal,
        unit,
        targetDpi,
        bleedMm,
      }),
    [imgObj, widthVal, heightVal, unit, targetDpi, bleedMm]
  );

  useEffect(() => {
    if (!imgObj || !previewCanvasRef.current) return;
    const stats = analyzeAndRenderPrepressCanvas({
      canvas: previewCanvasRef.current,
      img: imgObj,
      viewMode,
      showGuides,
      bleedMm,
      safeMm,
      wMm: metrics.wMm,
      hMm: metrics.hMm,
      tacLimit,
      foldLines: activePreset?.foldLines || [],
    });
    setInkStats(stats);
  }, [imgObj, viewMode, showGuides, bleedMm, safeMm, metrics.wMm, metrics.hMm, tacLimit, activePreset]);

  const applyPreset = (p) => {
    setPresetId(p.id);
    setWidthVal(p.widthVal);
    setHeightVal(p.heightVal);
    setUnit(p.unit);
    setTargetDpi(p.targetDpi);
    setBleedMm(p.bleedMm);
    setSafeMm(p.safeMm);
    setTacLimit(p.tacLimit);
    if (!isCustomArtwork && PRESET_SAMPLE_SET.has(imgSrc)) {
      setImgSrc(p.sampleSrc);
      setBinaryAudit(inspectBinaryExifIcc(null));
    }
    notify(`Loaded print spec: ${p.name}.`);
  };

  const handleUploadFile = async (file) => {
    if (!file) return;
    const buf = new Uint8Array(await file.arrayBuffer());
    setBinaryAudit(inspectBinaryExifIcc(buf));
    setImgSrc(URL.createObjectURL(file));
    setIsCustomArtwork(true);
    setJobName(file.name.replace(/\.[^.]+$/, '').toUpperCase().replace(/[^A-Z0-9_-]+/g, '_'));
    notify(`Audited binary headers & loaded "${file.name}".`);
  };

  const handleExportPrintMaster = async () => {
    if (!imgObj) return;
    setBusyExport('png');
    try {
      const canvas = renderCropMarkedPrintMasterCanvas({
        img: imgObj,
        jobName,
        widthVal,
        heightVal,
        unit,
        bleedMm,
        targetDpi,
        isProUnlocked,
        foldLines: activePreset?.foldLines || [],
      });
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      triggerDownload(blob, `${jobName}_CROP_MARKED_MASTER.png`);
      notify('Exported Crop-Marked Print Master PNG with registration & CMYK bar.');
    } finally {
      setBusyExport('');
    }
  };

  const handleExportCertPdf = async () => {
    if (!previewCanvasRef.current) return;
    setBusyExport('pdf');
    try {
      const presetName = activePreset?.name || `Custom ${widthVal}×${heightVal}${unit} @ ${targetDpi} DPI`;
      const blob = await generatePreflightCertificatePdf({
        jobName,
        presetName,
        widthVal,
        heightVal,
        unit,
        targetDpi,
        bleedMm,
        safeMm,
        tacLimit,
        metrics,
        inkStats,
        binaryAudit,
        previewCanvas: previewCanvasRef.current,
        isProUnlocked,
      });
      triggerDownload(blob, `${jobName}_PREFLIGHT_CERTIFICATE.pdf`);
      notify('Exported Signed Pre-Press Preflight Certificate Vector PDF.');
    } finally {
      setBusyExport('');
    }
  };

  const handleSaveJson = () => {
    const data = { studio: 'v10-prepress-preflight', presetId, jobName, widthVal, heightVal, unit, targetDpi, bleedMm, safeMm, tacLimit, viewMode };
    triggerDownload(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), `${jobName}_preflight.json`);
    notify('Saved preflight spec (.json).');
  };

  const handleLoadJson = async (file) => {
    if (!file) return;
    try {
      const d = JSON.parse(await file.text());
      if (d.presetId) setPresetId(d.presetId);
      if (d.jobName) setJobName(d.jobName);
      if (d.widthVal !== undefined) setWidthVal(Number(d.widthVal) || 1);
      if (d.heightVal !== undefined) setHeightVal(Number(d.heightVal) || 1);
      if (d.unit) setUnit(d.unit);
      if (d.targetDpi !== undefined) setTargetDpi(Number(d.targetDpi) || 300);
      if (d.bleedMm !== undefined) setBleedMm(Math.max(0, Number(d.bleedMm) || 0));
      if (d.safeMm !== undefined) setSafeMm(Math.max(0, Number(d.safeMm) || 0));
      if (d.tacLimit !== undefined) setTacLimit(Number(d.tacLimit) || 300);
      notify(`Loaded preflight spec "${file.name}".`);
    } catch {
      notify('Invalid preflight .json file.');
    }
  };

  const overallPass = metrics.dpiVerdict !== 'WARNING' && Number(inkStats.tacExceedPct) < 5;

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0 overflow-x-hidden bg-[#07090e]">
      {/* Left Spec Sidebar */}
      <aside className="w-full lg:w-[370px] xl:w-[410px] shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0b0e16] p-4 flex flex-col gap-4 overflow-y-auto min-w-0">
        {/* Real Print Presets — OOH, Magazines, Flyers, Posters & Small Print */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
              <Printer className="w-3.5 h-3.5" /> Print Format Presets
            </div>
            <span className="text-[9.5px] font-mono text-zinc-400">{PRINT_PRESETS.length} Formats</span>
          </div>

          {/* Preset Group Filter Pills */}
          <div className="flex flex-wrap gap-1 mb-2">
            {PRINT_PRESET_GROUPS.map((g) => {
              const count = g.id === 'all' ? PRINT_PRESETS.length : PRINT_PRESETS.filter((p) => p.group === g.id).length;
              const active = presetGroup === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setPresetGroup(g.id)}
                  className={`px-2 py-1 rounded-lg text-[9.5px] font-bold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-amber-400 text-black border-amber-300'
                      : 'bg-white/[0.04] text-zinc-300 border-white/10 hover:bg-white/10'
                  }`}
                >
                  {g.id === 'all' ? `All (${count})` : `${g.label} (${count})`}
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
            {visiblePresets.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className={`w-full px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                  presetId === p.id ? 'bg-amber-400/15 border-amber-400 text-white' : 'bg-white/[0.03] border-white/10 text-zinc-300 hover:bg-white/[0.06]'
                }`}
              >
                <div className="text-[11px] font-black truncate">{p.name}</div>
                <div className="text-[9px] text-zinc-400">
                  {p.category} · {p.targetDpi} DPI · Bleed {p.bleedMm}mm · Safe {p.safeMm}mm · TAC ≤ {p.tacLimit}%
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Full V10 Clean Print Master Archive (Local + Live Firestore, zero blank mockups or device frames) */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3">
          <V10AssetPicker
            title="V10 /stock Print Master Preview"
            groups={PREPRESS_CATALOG_GROUPS}
            itemFilter={isAdCampaignCleanScene}
            selectedSrc={imgSrc}
            pageSize={24}
            columns={3}
            compact
            onSelect={(item) => {
              setImgSrc(item.src);
              setIsCustomArtwork(true);
              setJobName(item.label.toUpperCase().replace(/[^A-Z0-9]+/g, '_').slice(0, 36));
              setBinaryAudit(inspectBinaryExifIcc(null));
              notify(`Running ${targetDpi} DPI & CMYK TAC preflight on "${item.label}".`);
            }}
          />
        </div>

        {/* Upload Artwork */}
        <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-3 space-y-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white flex items-center justify-center gap-2 cursor-pointer"
          >
            <Upload className="w-4 h-4 text-emerald-400" /> Upload Artwork (Binary EXIF/ICC Audit)
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadFile(e.target.files?.[0])} />
          <input
            type="text"
            value={jobName}
            onChange={(e) => setJobName(e.target.value)}
            className="w-full px-3 py-1.5 rounded-xl bg-black/50 border border-white/10 text-xs font-mono text-white outline-none"
            placeholder="Print Job Slug"
          />
        </div>

        {/* Custom Dimensions & Target DPI */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3 space-y-2.5">
          <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-1.5">
            <Ruler className="w-3.5 h-3.5 text-amber-400" /> Physical Trim, Bleed & DPI
          </div>
          <div className="grid grid-cols-3 gap-2">
            <label className="text-[10px] text-zinc-400">
              Width
              <input
                type="number"
                step="0.1"
                min={1}
                value={widthVal}
                onChange={(e) => {
                  setPresetId('custom');
                  setWidthVal(Math.max(0.1, Number(e.target.value) || 1));
                }}
                className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-white outline-none"
              />
            </label>
            <label className="text-[10px] text-zinc-400">
              Height
              <input
                type="number"
                step="0.1"
                min={1}
                value={heightVal}
                onChange={(e) => {
                  setPresetId('custom');
                  setHeightVal(Math.max(0.1, Number(e.target.value) || 1));
                }}
                className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-white outline-none"
              />
            </label>
            <label className="text-[10px] text-zinc-400">
              Unit
              <select
                value={unit}
                onChange={(e) => {
                  setPresetId('custom');
                  setUnit(e.target.value);
                }}
                className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/70 border border-white/10 text-xs font-bold text-white outline-none"
              >
                <option value="mm">mm</option>
                <option value="cm">cm</option>
                <option value="in">in</option>
                <option value="m">m</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <label className="text-[10px] text-zinc-400">
              Target DPI
              <input type="number" min={15} max={600} value={targetDpi} onChange={(e) => setTargetDpi(Math.max(15, Number(e.target.value) || 150))} className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-amber-300 outline-none" />
            </label>
            <label className="text-[10px] text-zinc-400">
              Bleed (mm)
              <input type="number" min={0} max={50} step={0.5} value={bleedMm} onChange={(e) => setBleedMm(Math.max(0, Number(e.target.value) || 0))} className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-white outline-none" />
            </label>
            <label className="text-[10px] text-zinc-400">
              Safe (mm)
              <input type="number" min={0} max={200} step={0.5} value={safeMm} onChange={(e) => setSafeMm(Math.max(0, Number(e.target.value) || 0))} className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-emerald-300 outline-none" />
            </label>
            <label className="text-[10px] text-zinc-400">
              TAC %
              <input type="number" min={240} max={340} value={tacLimit} onChange={(e) => setTacLimit(Number(e.target.value) || 300)} className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-rose-300 outline-none" />
            </label>
          </div>
          <label className="flex items-center gap-2 text-xs text-zinc-200 cursor-pointer pt-1">
            <input type="checkbox" checked={showGuides} onChange={(e) => setShowGuides(e.target.checked)} className="accent-emerald-400" />
            <span>Overlay Trim / Bleed ({bleedMm}mm) / Safe ({safeMm}mm) Guides</span>
          </label>
        </div>

        {/* Binary EXIF / ICC Audit */}
        <div className="rounded-2xl border border-white/10 bg-[#101521] p-3 space-y-1.5">
          <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" /> Binary EXIF / ICC Header Audit
          </div>
          <div className="text-xs font-bold text-white">{binaryAudit.format} · {binaryAudit.status}</div>
          <div className="text-[11px] text-zinc-400">{binaryAudit.iccLabel}</div>
        </div>

        {/* Exports */}
        <div className="pt-2 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={handleExportCertPdf}
            disabled={Boolean(busyExport)}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl cursor-pointer disabled:opacity-60"
          >
            {busyExport === 'pdf' ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            <span>Export Signed Preflight Certificate PDF</span>
          </button>

          <button
            type="button"
            onClick={handleExportPrintMaster}
            disabled={Boolean(busyExport)}
            className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white flex items-center justify-center gap-2 cursor-pointer"
          >
            {busyExport === 'png' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4 text-amber-400" />}
            <span>Export Crop-Marked Print Master PNG</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={handleSaveJson} className="py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-zinc-300 flex items-center justify-center gap-1 cursor-pointer">
              <FileJson className="w-3.5 h-3.5 text-amber-400" /> Save .JSON
            </button>
            <button type="button" onClick={() => jsonInputRef.current?.click()} className="py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-zinc-300 flex items-center justify-center gap-1 cursor-pointer">
              <FolderOpen className="w-3.5 h-3.5 text-emerald-400" /> Load .JSON
            </button>
            <input ref={jsonInputRef} type="file" accept="application/json" className="hidden" onChange={(e) => handleLoadJson(e.target.files?.[0])} />
          </div>

          {!isProUnlocked && (
            <button type="button" onClick={openLicenseModal} className="w-full py-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer">
              <Crown className="w-3.5 h-3.5" /> Unlock Commercial Print License
            </button>
          )}
        </div>
      </aside>

      {/* Main Inspection Light Table */}
      <section className="flex-1 min-w-0 p-4 sm:p-6 overflow-y-auto space-y-4">
        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              ['rgb', 'Source RGB Proof'],
              ['cmyk', 'CMYK FOGRA39 Soft-Proof'],
              ['tac', `TAC >${tacLimit}% Ink Heatmap`],
              ['gamut', 'Out-of-Gamut Neon Warning'],
            ].map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                className={`px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider cursor-pointer ${
                  viewMode === m
                    ? m === 'tac' ? 'bg-rose-500 text-white' : m === 'gamut' ? 'bg-cyan-400 text-black' : 'bg-amber-400 text-black'
                    : 'bg-white/5 text-zinc-400 border border-white/10 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div
            className={`px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1.5 border ${
              overallPass
                ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-300'
                : 'bg-amber-500/15 border-amber-400/45 text-amber-300'
            }`}
          >
            {overallPass ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            <span>{overallPass ? 'PREFLIGHT PASS' : 'PREFLIGHT WARNING'}</span>
          </div>
        </div>

        {toast && (
          <div className="px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* KPI Metric Strip */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-3.5">
            <div className="text-[10px] font-bold uppercase text-zinc-400 flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-amber-400" /> Effective DPI
            </div>
            <div className="text-2xl font-black text-white mt-1 font-mono">{metrics.effectiveDpi} DPI</div>
            <div className="text-[10px] text-zinc-400 mt-0.5">Target {targetDpi} DPI · {metrics.dpiVerdict}</div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-3.5">
            <div className="text-[10px] font-bold uppercase text-zinc-400 flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-emerald-400" /> Optimal Viewing Distance
            </div>
            <div className="text-2xl font-black text-emerald-400 mt-1 font-mono">{metrics.optimalDistanceMeters} m</div>
            <div className="text-[10px] text-zinc-400 mt-0.5">{metrics.optimalDistanceFeet} ft optical acuity threshold</div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-3.5">
            <div className="text-[10px] font-bold uppercase text-zinc-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-rose-400" /> Max Ink Coverage (TAC)
            </div>
            <div className={`text-2xl font-black mt-1 font-mono ${inkStats.maxTac > tacLimit ? 'text-rose-400' : 'text-white'}`}>
              {inkStats.maxTac}%
            </div>
            <div className="text-[10px] text-zinc-400 mt-0.5">Over {tacLimit}%: {inkStats.tacExceedPct}% area</div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-3.5">
            <div className="text-[10px] font-bold uppercase text-zinc-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Out-of-Gamut Neon
            </div>
            <div className="text-2xl font-black text-cyan-300 mt-1 font-mono">{inkStats.outOfGamutPct}%</div>
            <div className="text-[10px] text-zinc-400 mt-0.5">
              Source {imgObj?.naturalWidth || 0}×{imgObj?.naturalHeight || 0} ({metrics.sourceMp}MP)
            </div>
          </div>
        </div>

        {/* Light Table Proof Canvas */}
        <div className="rounded-3xl border border-white/15 bg-[#05070b] p-4 sm:p-6 flex flex-col items-center justify-center shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
          <canvas
            ref={previewCanvasRef}
            className="max-w-full max-h-[58vh] w-auto h-auto rounded-lg shadow-2xl"
          />
          <div className="w-full mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400 font-mono">
            <span>REQUIRED MASTER: {metrics.requiredPxW} × {metrics.requiredPxH} px ({metrics.requiredMp} MP)</span>
            <span>PHYSICAL TRIM: {Math.round(metrics.wMm)} × {Math.round(metrics.hMm)} mm</span>
            <span>CMYK PROFILE: ISO COATED v2 (FOGRA39)</span>
          </div>
        </div>
      </section>
    </div>
  );
}
