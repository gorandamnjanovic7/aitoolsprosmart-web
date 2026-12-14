import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, CheckCircle2, Crown, Download, Eye, FileJson, FileText,
  FolderOpen, Gauge, Layers, Loader2, Printer, Ruler, ShieldCheck, Sparkles, Upload
} from 'lucide-react';
import {
  PRINT_PRESETS,
  analyzeAndRenderPrepressCanvas,
  computePreflightMetrics,
  generatePreflightCertificatePdf,
  inspectBinaryExifIcc,
  renderCropMarkedPrintMasterCanvas,
} from './prepressEngine';
import { triggerDownload } from '../shared/vectorPdf';
import { V10AssetPicker } from '../shared/V10AssetLibrary';

const PREPRESS_CATALOG_GROUPS = [
  { id: 'billboards', label: 'Billboards', keys: ['billboards', 'urbanDisplays'] },
  { id: 'walls', label: 'Walls & Plaques', keys: ['walls', 'hospitalityWalls', 'glassPlaques'] },
  { id: 'watches', label: 'Watches', keys: ['watches'] },
  { id: 'automotive', label: 'Auto', keys: ['automotive'] },
  { id: 'yachtsAndJets', label: 'Yachts & Jets', keys: ['yachtsAndJets'] },
  { id: 'architecture', label: 'Architecture', keys: ['architecture'] },
  { id: 'cinema', label: 'Cinema & Nature', keys: ['cinemaAndRelics', 'creativeAndSurreal', 'nature'] },
];

export default function PrepressPreflightStudio({ isProUnlocked, openLicenseModal }) {
  const fileInputRef = useRef(null);
  const jsonInputRef = useRef(null);
  const previewCanvasRef = useRef(null);

  const [presetId, setPresetId] = useState(PRINT_PRESETS[0].id);
  const [jobName, setJobName] = useState('AURELIA_GENEVA_OOH_MASTER_V10');
  const [imgSrc, setImgSrc] = useState(PRINT_PRESETS[0].sampleSrc);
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

  useEffect(() => {
    if (!imgSrc) return;
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { if (active) setImgObj(img); };
    img.src = imgSrc;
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
    });
    setInkStats(stats);
  }, [imgObj, viewMode, showGuides, bleedMm, safeMm, metrics.wMm, metrics.hMm, tacLimit]);

  const applyPreset = (p) => {
    setPresetId(p.id);
    setWidthVal(p.widthVal);
    setHeightVal(p.heightVal);
    setUnit(p.unit);
    setTargetDpi(p.targetDpi);
    setBleedMm(p.bleedMm);
    setSafeMm(p.safeMm);
    setTacLimit(p.tacLimit);
    setImgSrc(p.sampleSrc);
    setBinaryAudit(inspectBinaryExifIcc(null));
    notify(`Loaded print spec: ${p.name}.`);
  };

  const handleUploadFile = async (file) => {
    if (!file) return;
    const buf = new Uint8Array(await file.arrayBuffer());
    setBinaryAudit(inspectBinaryExifIcc(buf));
    setImgSrc(URL.createObjectURL(file));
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
      const presetName = PRINT_PRESETS.find((p) => p.id === presetId)?.name || `Custom ${widthVal}×${heightVal}${unit} @ ${targetDpi} DPI`;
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
      if (d.jobName) setJobName(d.jobName);
      if (d.widthVal) setWidthVal(d.widthVal);
      if (d.heightVal) setHeightVal(d.heightVal);
      if (d.unit) setUnit(d.unit);
      if (d.targetDpi) setTargetDpi(d.targetDpi);
      if (d.bleedMm) setBleedMm(d.bleedMm);
      if (d.safeMm) setSafeMm(d.safeMm);
      if (d.tacLimit) setTacLimit(d.tacLimit);
      notify(`Loaded preflight spec "${file.name}".`);
    } catch {
      notify('Invalid preflight .json file.');
    }
  };

  const overallPass = metrics.dpiVerdict !== 'WARNING' && Number(inkStats.tacExceedPct) < 5;

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0 overflow-x-hidden bg-[#07090e]">
      {/* Left Spec Sidebar */}
      <aside className="w-full lg:w-[370px] xl:w-[400px] shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0b0e16] p-4 flex flex-col gap-4 overflow-y-auto min-w-0">
        {/* Real Print Presets */}
        <div>
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5 mb-2">
            <Printer className="w-3.5 h-3.5" /> Large-Format & Pre-Press Presets
          </div>
          <div className="space-y-1.5">
            {PRINT_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className={`w-full px-3 py-2 rounded-xl border text-left cursor-pointer ${
                  presetId === p.id ? 'bg-amber-400/15 border-amber-400 text-white' : 'bg-white/[0.03] border-white/10 text-zinc-300 hover:bg-white/[0.06]'
                }`}
              >
                <div className="text-[11px] font-black truncate">{p.name}</div>
                <div className="text-[9px] text-zinc-400">{p.category} · Bleed {p.bleedMm}mm · TAC ≤ {p.tacLimit}%</div>
              </button>
            ))}
          </div>
        </div>

        {/* Full V10 /stock Archive Preflight Selector */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3">
          <V10AssetPicker
            title="V10 /stock Print Master Preview"
            groups={PREPRESS_CATALOG_GROUPS}
            selectedSrc={imgSrc}
            pageSize={6}
            columns={3}
            compact
            onSelect={(item) => {
              setImgSrc(item.src);
              setJobName(item.label.toUpperCase().replace(/[^A-Z0-9]+/g, '_').slice(0, 36));
              setBinaryAudit(inspectBinaryExifIcc(null));
              notify(`Running 300 DPI & CMYK TAC preflight on "${item.label}".`);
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
              <input type="number" step="0.1" value={widthVal} onChange={(e) => setWidthVal(Number(e.target.value) || 1)} className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-white outline-none" />
            </label>
            <label className="text-[10px] text-zinc-400">
              Height
              <input type="number" step="0.1" value={heightVal} onChange={(e) => setHeightVal(Number(e.target.value) || 1)} className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-white outline-none" />
            </label>
            <label className="text-[10px] text-zinc-400">
              Unit
              <select value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/70 border border-white/10 text-xs font-bold text-white outline-none">
                <option value="mm">mm</option>
                <option value="cm">cm</option>
                <option value="in">in</option>
                <option value="m">m</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <label className="text-[10px] text-zinc-400">
              Target DPI
              <input type="number" min={15} max={600} value={targetDpi} onChange={(e) => setTargetDpi(Number(e.target.value) || 150)} className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-amber-300 outline-none" />
            </label>
            <label className="text-[10px] text-zinc-400">
              Bleed (mm)
              <input type="number" min={3} max={25} value={bleedMm} onChange={(e) => setBleedMm(Number(e.target.value) || 3)} className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-white outline-none" />
            </label>
            <label className="text-[10px] text-zinc-400">
              TAC Limit %
              <input type="number" min={240} max={340} value={tacLimit} onChange={(e) => setTacLimit(Number(e.target.value) || 300)} className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-rose-300 outline-none" />
            </label>
          </div>
          <label className="flex items-center gap-2 text-xs text-zinc-200 cursor-pointer pt-1">
            <input type="checkbox" checked={showGuides} onChange={(e) => setShowGuides(e.target.checked)} className="accent-emerald-400" />
            <span>Overlay Trim / Bleed ({bleedMm}mm) / Safe-Zone Guides</span>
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
