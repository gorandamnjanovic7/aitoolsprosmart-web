import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2, Code2, Crown, Download, FileJson, FileText, Flame, FolderOpen,
  Layers, Loader2, MapPin, Plus, Search, ShieldCheck, Sliders, Sparkles, Stamp, Trash2, Upload
} from 'lucide-react';
import {
  COMPARISON_PRESETS,
  buildStandaloneEmbedHtml,
  computeDiffHeatmapCanvas,
  generateProofVectorPdf,
  render4KSideBySideProofCanvas,
  renderFilteredToCanvas,
} from './beforeAfterEngine';
import { triggerDownload } from '../shared/vectorPdf';
import { V10AssetPicker } from '../shared/V10AssetLibrary';

const PROOFING_CATALOG_GROUPS = [
  { id: 'watches', label: 'Watches', keys: ['watches'] },
  { id: 'automotive', label: 'Auto', keys: ['automotive'] },
  { id: 'architecture', label: 'Architecture', keys: ['architecture'] },
  { id: 'culinary', label: 'Culinary', keys: ['culinary'] },
  { id: 'yachtsAndJets', label: 'Yachts & Jets', keys: ['yachtsAndJets'] },
  { id: 'cinemaAndRelics', label: 'Cinema & Relics', keys: ['cinemaAndRelics', 'creativeAndSurreal'] },
  { id: 'billboards', label: 'Mockups', keys: ['billboards', 'walls', 'glassPlaques'] },
];

const PIN_STATUSES = ['Open', 'Resolved', 'Approved'];

export default function BeforeAfterProofingStudio({ isProUnlocked, openLicenseModal }) {
  const beforeInputRef = useRef(null);
  const afterInputRef = useRef(null);
  const jsonInputRef = useRef(null);
  const stageRef = useRef(null);
  const beforePreviewCanvasRef = useRef(null);
  const afterPreviewCanvasRef = useRef(null);
  const diffCanvasRef = useRef(null);
  const loupeBeforeRef = useRef(null);
  const loupeAfterRef = useRef(null);

  const [presetId, setPresetId] = useState(COMPARISON_PRESETS[0].id);
  const [projectTitle, setProjectTitle] = useState('Aurelia Chronograph — Retouch Proof R3');
  const [beforeLabel, setBeforeLabel] = useState(COMPARISON_PRESETS[0].beforeLabel);
  const [afterLabel, setAfterLabel] = useState(COMPARISON_PRESETS[0].afterLabel);
  const [beforeSrc, setBeforeSrc] = useState(COMPARISON_PRESETS[0].beforeSrc);
  const [afterSrc, setAfterSrc] = useState(COMPARISON_PRESETS[0].afterSrc);
  const [beforeFilter, setBeforeFilter] = useState(COMPARISON_PRESETS[0].beforeFilter);
  const [afterFilter, setAfterFilter] = useState(COMPARISON_PRESETS[0].afterFilter);
  const [beforeImg, setBeforeImg] = useState(null);
  const [afterImg, setAfterImg] = useState(null);

  const [compareMode, setCompareMode] = useState('horizontal'); // 'horizontal' | 'vertical' | 'onion'
  const [splitPct, setSplitPct] = useState(50);
  const [onionOpacity, setOnionOpacity] = useState(65);
  const [loupeZoom, setLoupeZoom] = useState(0); // 0 | 2 | 4
  const [hoverPos, setHoverPos] = useState({ x: 50, y: 50, inside: false });
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [diffStats, setDiffStats] = useState({ meanDeltaPct: '0.00', changedAreaPct: '0.0' });

  const [pinPlacementMode, setPinPlacementMode] = useState(false);
  const [pins, setPins] = useState(COMPARISON_PRESETS[0].defaultPins);
  const [selectedPinId, setSelectedPinId] = useState(COMPARISON_PRESETS[0].defaultPins[0].id);

  const [signOff, setSignOff] = useState({
    approved: false,
    clientName: 'Maison Aurelia Geneva',
    approverRole: 'Executive Creative Director',
    timestamp: new Date().toISOString().slice(0, 10),
  });

  const [busyExport, setBusyExport] = useState('');
  const [toast, setToast] = useState('');

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3500);
  }, []);

  useEffect(() => {
    if (!beforeSrc) return;
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { if (active) setBeforeImg(img); };
    img.src = beforeSrc;
    return () => { active = false; };
  }, [beforeSrc]);

  useEffect(() => {
    if (!afterSrc) return;
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { if (active) setAfterImg(img); };
    img.src = afterSrc;
    return () => { active = false; };
  }, [afterSrc]);

  // Render Before / After canvases + Diff Heatmap
  useEffect(() => {
    if (!beforeImg || !afterImg) return;
    const W = 1280;
    const H = 800;
    const bRendered = renderFilteredToCanvas(beforeImg, beforeFilter, W, H);
    const aRendered = renderFilteredToCanvas(afterImg, afterFilter, W, H);

    if (beforePreviewCanvasRef.current) {
      beforePreviewCanvasRef.current.width = W;
      beforePreviewCanvasRef.current.height = H;
      beforePreviewCanvasRef.current.getContext('2d').drawImage(bRendered, 0, 0);
    }
    if (afterPreviewCanvasRef.current) {
      afterPreviewCanvasRef.current.width = W;
      afterPreviewCanvasRef.current.height = H;
      afterPreviewCanvasRef.current.getContext('2d').drawImage(aRendered, 0, 0);
    }

    const diff = computeDiffHeatmapCanvas(bRendered, aRendered);
    setDiffStats({ meanDeltaPct: diff.meanDeltaPct, changedAreaPct: diff.changedAreaPct });
    if (diffCanvasRef.current) {
      diffCanvasRef.current.width = W;
      diffCanvasRef.current.height = H;
      diffCanvasRef.current.getContext('2d').drawImage(diff.canvas, 0, 0);
    }
  }, [beforeImg, afterImg, beforeFilter, afterFilter]);

  // Synchronized 2x / 4x precision loupe drawing
  useEffect(() => {
    if (!loupeZoom || !hoverPos.inside || !beforePreviewCanvasRef.current || !afterPreviewCanvasRef.current) return;
    const drawLoupe = (srcCanvas, dstCanvas) => {
      if (!dstCanvas) return;
      const size = 156;
      dstCanvas.width = size;
      dstCanvas.height = size;
      const ctx = dstCanvas.getContext('2d');
      const sw = srcCanvas.width / (loupeZoom * 3.2);
      const sh = srcCanvas.height / (loupeZoom * 3.2);
      const cx = (hoverPos.x / 100) * srcCanvas.width;
      const cy = (hoverPos.y / 100) * srcCanvas.height;
      const sx = Math.max(0, Math.min(srcCanvas.width - sw, cx - sw / 2));
      const sy = Math.max(0, Math.min(srcCanvas.height - sh, cy - sh / 2));
      ctx.fillStyle = '#090b10';
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(srcCanvas, sx, sy, sw, sh, 0, 0, size, size);
      // Crosshair
      ctx.strokeStyle = 'rgba(212,175,55,0.75)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(size / 2, 0); ctx.lineTo(size / 2, size);
      ctx.moveTo(0, size / 2); ctx.lineTo(size, size / 2);
      ctx.stroke();
    };
    drawLoupe(beforePreviewCanvasRef.current, loupeBeforeRef.current);
    drawLoupe(afterPreviewCanvasRef.current, loupeAfterRef.current);
  }, [loupeZoom, hoverPos]);

  const applyPreset = (preset) => {
    setPresetId(preset.id);
    setBeforeLabel(preset.beforeLabel);
    setAfterLabel(preset.afterLabel);
    setBeforeSrc(preset.beforeSrc);
    setAfterSrc(preset.afterSrc);
    setBeforeFilter(preset.beforeFilter);
    setAfterFilter(preset.afterFilter);
    setPins(preset.defaultPins);
    setSelectedPinId(preset.defaultPins[0]?.id || '');
    notify(`Loaded preset: ${preset.label}.`);
  };

  const handleUploadImage = (which, file) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPresetId('custom');
    if (which === 'before') {
      setBeforeSrc(url);
      setBeforeFilter('none');
      setBeforeLabel(file.name.replace(/\.[^.]+$/, '').toUpperCase().slice(0, 22));
    } else {
      setAfterSrc(url);
      setAfterFilter('none');
      setAfterLabel(file.name.replace(/\.[^.]+$/, '').toUpperCase().slice(0, 22));
    }
    notify(`Loaded ${which.toUpperCase()} master "${file.name}".`);
  };

  const handleStagePointer = (e, isClick = false) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setHoverPos({ x: xPct, y: yPct, inside: true });

    if (isClick && pinPlacementMode) {
      const id = `pin-${Date.now()}`;
      const next = {
        id,
        x: Math.round(xPct * 10) / 10,
        y: Math.round(yPct * 10) / 10,
        title: `Revision Note #${pins.length + 1}`,
        note: 'Describe retouch adjustment, exposure shift, or color correction.',
        status: 'Open',
      };
      setPins((prev) => [...prev, next]);
      setSelectedPinId(id);
      setPinPlacementMode(false);
      notify(`Placed Revision Pin #${pins.length + 1} at (${Math.round(xPct)}%, ${Math.round(yPct)}%).`);
      return;
    }

    if (!pinPlacementMode && e.buttons === 1) {
      if (compareMode === 'horizontal') setSplitPct(xPct);
      if (compareMode === 'vertical') setSplitPct(yPct);
    }
  };

  const updatePin = (id, patch) => setPins((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const removePin = (id) => setPins((prev) => prev.filter((p) => p.id !== id));

  const handleExport4KPng = async () => {
    if (!beforeImg || !afterImg) return;
    setBusyExport('png');
    try {
      const canvas = render4KSideBySideProofCanvas({
        beforeImg, afterImg, beforeFilter, afterFilter, beforeLabel, afterLabel, projectTitle, pins, signOff, isProUnlocked,
      });
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      triggerDownload(blob, 'v10-before-after-4k-proof.png');
      notify('Exported 4K (3840×2160) Side-by-Side Revision Proof PNG.');
    } finally {
      setBusyExport('');
    }
  };

  const handleExportPdf = async () => {
    if (!beforeImg || !afterImg) return;
    setBusyExport('pdf');
    try {
      const blob = await generateProofVectorPdf({
        beforeImg, afterImg, beforeFilter, afterFilter, beforeLabel, afterLabel, projectTitle, pins, signOff, isProUnlocked,
      });
      triggerDownload(blob, 'v10-revision-proof-certificate.pdf');
      notify('Exported Vector Revision Proof & Client Sign-Off PDF.');
    } finally {
      setBusyExport('');
    }
  };

  const handleExportEmbedHtml = () => {
    if (!beforeImg || !afterImg) return;
    const html = buildStandaloneEmbedHtml({
      beforeImg, afterImg, beforeFilter, afterFilter, beforeLabel, afterLabel, projectTitle,
    });
    triggerDownload(new Blob([html], { type: 'text/html;charset=utf-8' }), 'v10-interactive-before-after-widget.html');
    notify('Exported 1-Click Standalone Interactive HTML Embed Widget.');
  };

  const handleSaveJson = () => {
    const data = {
      studio: 'v10-before-after-studio',
      presetId,
      projectTitle,
      beforeLabel,
      afterLabel,
      compareMode,
      splitPct,
      pins,
      signOff,
    };
    triggerDownload(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), 'v10-proofing-session.json');
    notify('Saved proofing session (.json).');
  };

  const handleLoadJson = async (file) => {
    if (!file) return;
    try {
      const d = JSON.parse(await file.text());
      if (d.projectTitle) setProjectTitle(d.projectTitle);
      if (d.beforeLabel) setBeforeLabel(d.beforeLabel);
      if (d.afterLabel) setAfterLabel(d.afterLabel);
      if (Array.isArray(d.pins)) setPins(d.pins);
      if (d.signOff) setSignOff(d.signOff);
      notify(`Loaded proofing session "${file.name}".`);
    } catch {
      notify('Invalid proofing .json file.');
    }
  };

  const afterClipStyle =
    compareMode === 'horizontal'
      ? { clipPath: `inset(0 0 0 ${splitPct}%)`, opacity: 1 }
      : compareMode === 'vertical'
        ? { clipPath: `inset(${splitPct}% 0 0 0)`, opacity: 1 }
        : { clipPath: 'none', opacity: onionOpacity / 100 };

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0 overflow-x-hidden bg-[#07090e]">
      {/* Left Sidebar */}
      <aside className="w-full lg:w-[360px] xl:w-[390px] shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0b0e16] p-4 flex flex-col gap-4 overflow-y-auto min-w-0">
        {/* Presets */}
        <div>
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5 mb-2">
            <Sparkles className="w-3.5 h-3.5" /> V10 Comparison Presets
          </div>
          <div className="space-y-1.5">
            {COMPARISON_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className={`w-full px-3 py-2 rounded-xl border text-left cursor-pointer ${
                  presetId === p.id ? 'bg-amber-400/15 border-amber-400 text-white' : 'bg-white/[0.03] border-white/10 text-zinc-300 hover:bg-white/[0.06]'
                }`}
              >
                <div className="text-xs font-black truncate">{p.label}</div>
                <div className="text-[10px] text-zinc-400 truncate">{p.beforeLabel} → {p.afterLabel}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Full V10 /stock Retouch Source Picker */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3">
          <V10AssetPicker
            title="V10 /stock Proofing Scenes"
            groups={PROOFING_CATALOG_GROUPS}
            selectedSrc={afterSrc}
            pageSize={6}
            columns={3}
            compact
            onSelect={(item) => {
              setPresetId(item.id);
              setProjectTitle(`${item.label} — V10 Grade Proof`);
              setBeforeLabel('RAW Unretouched Flat');
              setAfterLabel('V10 150MP Master Grade');
              setBeforeSrc(item.src);
              setAfterSrc(item.src);
              setBeforeFilter('brightness(0.86) contrast(0.84) saturate(0.72)');
              setAfterFilter('brightness(1.06) contrast(1.14) saturate(1.14)');
              notify(`Loaded "${item.label}" into Before/After proofing stage.`);
            }}
          />
        </div>

        {/* Custom Before/After Upload */}
        <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-3 space-y-2">
          <div className="text-[10px] font-black uppercase tracking-widest text-zinc-300">Custom Before & After Uploads</div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => beforeInputRef.current?.click()} className="py-2 px-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-[11px] font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-zinc-300" /> Before Master
            </button>
            <button type="button" onClick={() => afterInputRef.current?.click()} className="py-2 px-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-[11px] font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-amber-400" /> After Master
            </button>
          </div>
          <input ref={beforeInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadImage('before', e.target.files?.[0])} />
          <input ref={afterInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadImage('after', e.target.files?.[0])} />
          <input
            type="text"
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            className="w-full px-3 py-1.5 rounded-xl bg-black/50 border border-white/10 text-xs font-bold text-white outline-none"
            placeholder="Proof Project Title"
          />
        </div>

        {/* Revision Callout Pins */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-amber-400" /> Revision Callout Pins ({pins.length})
            </span>
            <button
              type="button"
              onClick={() => setPinPlacementMode((v) => !v)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase flex items-center gap-1 cursor-pointer ${
                pinPlacementMode ? 'bg-emerald-400 text-black' : 'bg-amber-400/15 text-amber-300 border border-amber-400/35'
              }`}
            >
              <Plus className="w-3 h-3" /> {pinPlacementMode ? 'Click Image…' : 'Place Pin'}
            </button>
          </div>

          <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
            {pins.map((pin, idx) => (
              <div
                key={pin.id}
                onClick={() => setSelectedPinId(pin.id)}
                className={`rounded-xl p-2.5 border transition-colors cursor-pointer space-y-1.5 ${
                  selectedPinId === pin.id ? 'bg-white/[0.06] border-amber-400/60' : 'bg-white/[0.02] border-white/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0 flex-1">
                    <span className="w-5 h-5 rounded-full bg-amber-400 text-black text-[10px] font-black grid place-items-center shrink-0">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={pin.title}
                      onChange={(e) => updatePin(pin.id, { title: e.target.value })}
                      className="w-full bg-transparent text-xs font-bold text-white outline-none min-w-0"
                    />
                  </div>
                  <button type="button" onClick={() => removePin(pin.id)} className="text-zinc-500 hover:text-rose-400 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={pin.note}
                  onChange={(e) => updatePin(pin.id, { note: e.target.value })}
                  className="w-full bg-black/40 rounded-lg px-2 py-1 text-[11px] text-zinc-300 outline-none resize-none"
                />
                <div className="flex items-center gap-1">
                  {PIN_STATUSES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updatePin(pin.id, { status: st })}
                      className={`px-2 py-0.5 rounded text-[9px] font-black uppercase cursor-pointer ${
                        pin.status === st
                          ? st === 'Approved' ? 'bg-emerald-400 text-black' : st === 'Resolved' ? 'bg-sky-400 text-black' : 'bg-amber-400 text-black'
                          : 'bg-white/5 text-zinc-400'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Client Sign-Off Stamp */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-300 flex items-center gap-1.5">
              <Stamp className="w-3.5 h-3.5 text-emerald-400" /> Client Sign-Off Stamp
            </span>
            <button
              type="button"
              onClick={() => setSignOff((s) => ({ ...s, approved: !s.approved, timestamp: new Date().toISOString().slice(0, 10) }))}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase cursor-pointer ${
                signOff.approved ? 'bg-emerald-400 text-black' : 'bg-white/10 text-zinc-300'
              }`}
            >
              {signOff.approved ? 'Approved ✓' : 'Stamp Approval'}
            </button>
          </div>
          <input
            type="text"
            value={signOff.clientName}
            onChange={(e) => setSignOff((s) => ({ ...s, clientName: e.target.value }))}
            className="w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
            placeholder="Client Organization"
          />
          <input
            type="text"
            value={signOff.approverRole}
            onChange={(e) => setSignOff((s) => ({ ...s, approverRole: e.target.value }))}
            className="w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-300 outline-none"
            placeholder="Approver Name / Role"
          />
        </div>

        {/* Exports */}
        <div className="pt-2 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={handleExportEmbedHtml}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl cursor-pointer"
          >
            <Code2 className="w-4 h-4" /> Export Standalone HTML Embed
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExport4KPng}
              disabled={Boolean(busyExport)}
              className="py-2 rounded-xl bg-white/10 hover:bg-white/15 text-[11px] font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {busyExport === 'png' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5 text-amber-400" />}
              <span>4K Proof PNG</span>
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={Boolean(busyExport)}
              className="py-2 rounded-xl bg-white/10 hover:bg-white/15 text-[11px] font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {busyExport === 'pdf' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5 text-emerald-400" />}
              <span>Proof PDF</span>
            </button>
          </div>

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
              <Crown className="w-3.5 h-3.5" /> Unlock Clean 4K Agency Exports
            </button>
          )}
        </div>
      </aside>

      {/* Main Comparison Stage */}
      <section className="flex-1 min-w-0 p-4 sm:p-6 overflow-y-auto flex flex-col gap-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              ['horizontal', 'Horizontal Curtain'],
              ['vertical', 'Vertical Curtain'],
              ['onion', 'Onion-Skin Blend'],
            ].map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => { setCompareMode(m); setShowHeatmap(false); }}
                className={`px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider cursor-pointer ${
                  compareMode === m && !showHeatmap ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-400 border border-white/10 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setShowHeatmap((v) => !v)}
              className={`px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
                showHeatmap ? 'bg-rose-500 text-white' : 'bg-white/5 text-zinc-300 border border-white/10 hover:text-white'
              }`}
            >
              <Flame className="w-3.5 h-3.5" /> Pixel Diff Heatmap
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase text-zinc-400 flex items-center gap-1">
              <Search className="w-3.5 h-3.5 text-amber-400" /> Loupe:
            </span>
            {[0, 2, 4].map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => setLoupeZoom(z)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black cursor-pointer ${
                  loupeZoom === z ? 'bg-emerald-400 text-black' : 'bg-white/5 text-zinc-300 border border-white/10'
                }`}
              >
                {z === 0 ? 'OFF' : `${z}x`}
              </button>
            ))}
          </div>
        </div>

        {toast && (
          <div className="px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Interactive Proof Stage */}
        <div
          ref={stageRef}
          onPointerMove={(e) => handleStagePointer(e, false)}
          onPointerDown={(e) => handleStagePointer(e, false)}
          onClick={(e) => handleStagePointer(e, true)}
          onPointerLeave={() => setHoverPos((h) => ({ ...h, inside: false }))}
          className={`relative w-full aspect-[16/10] max-h-[64vh] rounded-3xl overflow-hidden border border-white/15 bg-[#05070b] select-none shadow-[0_24px_80px_rgba(0,0,0,0.75)] ${
            pinPlacementMode ? 'cursor-crosshair' : compareMode === 'vertical' ? 'cursor-ns-resize' : 'cursor-ew-resize'
          }`}
        >
          {/* Base Before Canvas */}
          <canvas ref={beforePreviewCanvasRef} className="absolute inset-0 w-full h-full object-cover" />

          {/* After Canvas Layer */}
          <canvas
            ref={afterPreviewCanvasRef}
            className="absolute inset-0 w-full h-full object-cover"
            style={showHeatmap ? { opacity: 0 } : afterClipStyle}
          />

          {/* Pixel-Difference Heatmap Overlay */}
          <canvas
            ref={diffCanvasRef}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity ${showHeatmap ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          />

          {/* Split Divider Handle */}
          {!showHeatmap && compareMode === 'horizontal' && (
            <div className="absolute top-0 bottom-0 w-0.5 bg-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.9)] pointer-events-none" style={{ left: `${splitPct}%` }}>
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#090b10] border-2 border-amber-400 text-amber-300 flex items-center justify-center font-black text-xs shadow-xl">
                ⇄
              </div>
            </div>
          )}
          {!showHeatmap && compareMode === 'vertical' && (
            <div className="absolute left-0 right-0 h-0.5 bg-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.9)] pointer-events-none" style={{ top: `${splitPct}%` }}>
              <div className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#090b10] border-2 border-amber-400 text-amber-300 flex items-center justify-center font-black text-xs shadow-xl">
                ⇅
              </div>
            </div>
          )}

          {/* Top Labels */}
          <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/80 border border-white/15 text-[10px] font-black uppercase tracking-wider text-zinc-200 pointer-events-none">
            {showHeatmap ? `PIXEL DELTA HEATMAP · ${diffStats.changedAreaPct}% CHANGED` : `BEFORE · ${beforeLabel}`}
          </div>
          {!showHeatmap && (
            <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/80 border border-amber-400/45 text-[10px] font-black uppercase tracking-wider text-amber-300 pointer-events-none">
              AFTER · {afterLabel}
            </div>
          )}

          {/* Client Sign-Off Stamp Overlay */}
          {signOff.approved && (
            <div className="absolute bottom-4 right-4 px-4 py-2 rounded-2xl bg-emerald-950/90 border-2 border-emerald-400 text-emerald-200 shadow-2xl pointer-events-none">
              <div className="text-[11px] font-black uppercase tracking-widest flex items-center gap-1.5 text-emerald-300">
                <ShieldCheck className="w-4 h-4" /> CLIENT APPROVED · {signOff.timestamp}
              </div>
              <div className="text-[10px] text-emerald-100/90">{signOff.clientName} — {signOff.approverRole}</div>
            </div>
          )}

          {/* Numbered Revision Callout Pins */}
          {pins.map((pin, idx) => {
            const colorClass =
              pin.status === 'Approved' ? 'bg-emerald-400 text-black border-emerald-950' :
              pin.status === 'Resolved' ? 'bg-sky-400 text-black border-sky-950' :
              'bg-amber-400 text-black border-amber-950';
            return (
              <button
                key={pin.id}
                type="button"
                onClick={(e) => { e.stopPropagation(); setSelectedPinId(pin.id); }}
                style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                title={`#${idx + 1} ${pin.title} (${pin.status})`}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full border-2 font-black text-xs grid place-items-center shadow-xl transition-transform cursor-pointer ${colorClass} ${
                  selectedPinId === pin.id ? 'scale-125 ring-2 ring-white' : 'hover:scale-110'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Bottom Precision Controls + Synchronized Dual Loupe */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4 space-y-3">
            <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" /> Curtain & Blend Telemetry
            </div>
            {compareMode === 'onion' ? (
              <label className="block text-xs text-zinc-300">
                <div className="flex justify-between mb-1"><span>After Layer Opacity</span><span className="font-mono text-amber-300">{onionOpacity}%</span></div>
                <input type="range" min={0} max={100} value={onionOpacity} onChange={(e) => setOnionOpacity(Number(e.target.value))} className="w-full accent-amber-400" />
              </label>
            ) : (
              <label className="block text-xs text-zinc-300">
                <div className="flex justify-between mb-1"><span>Curtain Split Position</span><span className="font-mono text-amber-300">{Math.round(splitPct)}%</span></div>
                <input type="range" min={0} max={100} value={splitPct} onChange={(e) => setSplitPct(Number(e.target.value))} className="w-full accent-amber-400" />
              </label>
            )}
            <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
              <div className="rounded-xl bg-black/40 border border-white/10 p-2.5">
                <div className="text-[9px] uppercase text-zinc-400">Mean Pixel Delta</div>
                <div className="text-sm font-black text-white font-mono">{diffStats.meanDeltaPct}%</div>
              </div>
              <div className="rounded-xl bg-black/40 border border-white/10 p-2.5">
                <div className="text-[9px] uppercase text-zinc-400">Modified Surface</div>
                <div className="text-sm font-black text-emerald-400 font-mono">{diffStats.changedAreaPct}%</div>
              </div>
            </div>
          </div>

          {/* Synchronized Dual Precision Inspection Loupe */}
          <div className="xl:col-span-2 rounded-2xl border border-white/10 bg-[#0d1119] p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" /> Synchronized {loupeZoom || 2}x Precision Loupe
              </div>
              <p className="text-xs text-zinc-400 mt-1 max-w-sm">
                {loupeZoom
                  ? 'Hover over the main stage above to inspect synchronized Before vs. After micro-pixels at exact cursor coordinates.'
                  : 'Activate 2x or 4x Loupe in the top toolbar to inspect pixel-level skin, metal reflections, and color roll-off side-by-side.'}
              </p>
              <div className="text-[10px] font-mono text-zinc-500 mt-2">
                Cursor: X {Math.round(hoverPos.x)}% · Y {Math.round(hoverPos.y)}%
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="text-center">
                <canvas ref={loupeBeforeRef} width={156} height={156} className="w-28 h-28 rounded-2xl border border-white/20 bg-black" />
                <div className="text-[9px] font-bold uppercase text-zinc-400 mt-1">Before {loupeZoom || 2}x</div>
              </div>
              <div className="text-center">
                <canvas ref={loupeAfterRef} width={156} height={156} className="w-28 h-28 rounded-2xl border border-amber-400/50 bg-black" />
                <div className="text-[9px] font-bold uppercase text-amber-300 mt-1">After {loupeZoom || 2}x</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
