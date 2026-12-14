import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Download, FolderOpen, Grid, Image as ImageIcon, Layers, RotateCcw, Save,
  Sliders, Sparkles, Upload, Eye, EyeOff, CheckCircle2, Crown, ShieldCheck
} from 'lucide-react';
import {
  DEMO_ARTWORKS,
  SURFACE_PRESETS,
  createDemoArtworkCanvas,
  fileToDataUrl,
  loadImageElement,
  renderMockupComposite,
} from './perspectiveEngine';
import { triggerDownload } from '../shared/vectorPdf';

const BLEND_MODES = [
  { value: 'source-over', label: 'Normal (Direct Print)' },
  { value: 'multiply', label: 'Multiply (Wall / Matte)' },
  { value: 'screen', label: 'Screen (Illuminated LED)' },
  { value: 'overlay', label: 'Overlay (High Contrast)' },
  { value: 'soft-light', label: 'Soft Light (Architectural)' },
];

const CORNER_LABELS = ['TL', 'TR', 'BR', 'BL'];

export default function MockupComposerStudio({ isProUnlocked, openLicenseModal }) {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const artworkInputRef = useRef(null);
  const backdropInputRef = useRef(null);
  const projectInputRef = useRef(null);

  const [surfaceId, setSurfaceId] = useState('billboard');
  const [customBackdropDataUrl, setCustomBackdropDataUrl] = useState('');
  const [backdropImg, setBackdropImg] = useState(null);
  const [backdropMeta, setBackdropMeta] = useState({ w: 1920, h: 1080, name: 'Urban Highway Billboard' });

  const [demoArtId, setDemoArtId] = useState('aurelia');
  const [customArtworkDataUrl, setCustomArtworkDataUrl] = useState('');
  const [artworkSource, setArtworkSource] = useState(null);
  const [artworkName, setArtworkName] = useState('Aurelia Horology (Demo)');

  const [corners, setCorners] = useState(() => SURFACE_PRESETS[0].corners.map((c) => ({ ...c })));
  const [settings, setSettings] = useState(() => ({
    ...SURFACE_PRESETS[0].defaults,
    fitMode: 'cover',
    artworkZoom: 1,
    artworkOffsetX: 0,
    artworkOffsetY: 0,
  }));

  const [showHandles, setShowHandles] = useState(true);
  const [showMesh, setShowMesh] = useState(false);
  const [draggingCorner, setDraggingCorner] = useState(-1);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState('');

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3400);
  }, []);

  // Load backdrop image
  useEffect(() => {
    let active = true;
    const preset = SURFACE_PRESETS.find((s) => s.id === surfaceId);
    const src = surfaceId === 'custom' ? customBackdropDataUrl : preset?.src;
    if (!src) return undefined;

    loadImageElement(src)
      .then((img) => {
        if (!active) return;
        setBackdropImg(img);
        setBackdropMeta({
          w: img.naturalWidth || 1920,
          h: img.naturalHeight || 1080,
          name: surfaceId === 'custom' ? 'Custom Backdrop' : preset?.name || 'Surface',
        });
      })
      .catch(() => {
        if (active) notify('Could not load backdrop image.');
      });
    return () => {
      active = false;
    };
  }, [surfaceId, customBackdropDataUrl, notify]);

  // Load artwork source (custom upload or procedural demo)
  useEffect(() => {
    let active = true;
    if (customArtworkDataUrl) {
      loadImageElement(customArtworkDataUrl)
        .then((img) => {
          if (active) setArtworkSource(img);
        })
        .catch(() => notify('Invalid artwork image.'));
      return () => {
        active = false;
      };
    }
    const demoCanvas = createDemoArtworkCanvas(demoArtId);
    setArtworkSource(demoCanvas);
    return undefined;
  }, [customArtworkDataUrl, demoArtId, notify]);

  // Re-render live canvas whenever state changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !backdropImg) return;

    const maxPreviewW = 1440;
    const scale = Math.min(1, maxPreviewW / (backdropImg.naturalWidth || 1440));
    const cw = Math.max(640, Math.round((backdropImg.naturalWidth || 1440) * scale));
    const ch = Math.max(400, Math.round((backdropImg.naturalHeight || 900) * scale));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }

    renderMockupComposite(canvas, backdropImg, artworkSource, corners, settings, {
      showMesh,
      watermarkDemo: false,
      cols: 24,
      rows: 14,
    });
  }, [backdropImg, artworkSource, corners, settings, showMesh]);

  const handleSelectSurface = (preset) => {
    setSurfaceId(preset.id);
    setCorners(preset.corners.map((c) => ({ ...c })));
    setSettings((prev) => ({ ...prev, ...preset.defaults }));
    notify(`Loaded surface: ${preset.name}`);
  };

  const handleUploadBackdrop = async (file) => {
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    setCustomBackdropDataUrl(dataUrl);
    setSurfaceId('custom');
    setCorners([
      { x: 0.2, y: 0.2 },
      { x: 0.8, y: 0.2 },
      { x: 0.8, y: 0.78 },
      { x: 0.2, y: 0.78 },
    ]);
    notify(`Custom backdrop loaded: ${file.name}`);
  };

  const handleUploadArtwork = async (file) => {
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    setCustomArtworkDataUrl(dataUrl);
    setArtworkName(file.name);
    notify(`Artwork mounted: ${file.name}`);
  };

  // Dragging 4-corner homography handles
  const updateCornerFromPointer = useCallback((clientX, clientY, idx) => {
    const el = canvasRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = Math.max(0.01, Math.min(0.99, (clientX - rect.left) / rect.width));
    const ny = Math.max(0.01, Math.min(0.99, (clientY - rect.top) / rect.height));
    setCorners((prev) => prev.map((pt, i) => (i === idx ? { x: nx, y: ny } : pt)));
  }, []);

  useEffect(() => {
    if (draggingCorner < 0) return undefined;
    const onMove = (e) => updateCornerFromPointer(e.clientX, e.clientY, draggingCorner);
    const onUp = () => setDraggingCorner(-1);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [draggingCorner, updateCornerFromPointer]);

  const handleResetQuad = () => {
    const preset = SURFACE_PRESETS.find((s) => s.id === surfaceId);
    if (preset) {
      setCorners(preset.corners.map((c) => ({ ...c })));
      setSettings((prev) => ({ ...prev, ...preset.defaults, artworkZoom: 1, artworkOffsetX: 0, artworkOffsetY: 0 }));
    } else {
      setCorners([
        { x: 0.2, y: 0.2 },
        { x: 0.8, y: 0.2 },
        { x: 0.8, y: 0.78 },
        { x: 0.2, y: 0.78 },
      ]);
      setSettings((prev) => ({ ...prev, curve: 0, artworkZoom: 1, artworkOffsetX: 0, artworkOffsetY: 0 }));
    }
    notify('Perspective quad reset to calibrated defaults.');
  };

  // High-resolution metadata-stripped sRGB PNG / WebP Export
  const handleExport = async (format = 'png') => {
    if (!backdropImg || !artworkSource || exporting) return;
    setExporting(true);
    try {
      const targetMaxW = isProUnlocked ? 3840 : 1280;
      const nativeW = backdropImg.naturalWidth || 1920;
      const nativeH = backdropImg.naturalHeight || 1080;
      const scale = isProUnlocked ? Math.min(targetMaxW / nativeW, Math.max(1, 2400 / nativeW)) : Math.min(1, targetMaxW / nativeW);
      const outW = Math.round(nativeW * scale);
      const outH = Math.round(nativeH * scale);

      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = outW;
      exportCanvas.height = outH;

      renderMockupComposite(exportCanvas, backdropImg, artworkSource, corners, settings, {
        showMesh: false,
        watermarkDemo: !isProUnlocked,
        cols: 36,
        rows: 20,
      });

      const mime = format === 'webp' ? 'image/webp' : 'image/png';
      const blob = await new Promise((resolve) => exportCanvas.toBlob(resolve, mime, 0.95));
      if (!blob) throw new Error('Export failed');
      const slug = backdropMeta.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const filename = `V10-Mockup-${slug}-${outW}x${outH}-sRGB.${format}`;
      triggerDownload(blob, filename);
      notify(
        `Exported metadata-stripped sRGB ${format.toUpperCase()} (${outW}×${outH} · ${(blob.size / 1024).toFixed(0)} KB)`
      );
    } catch {
      notify('Export failed. Try another image.');
    } finally {
      setExporting(false);
    }
  };

  // JSON Project Save & Reopen
  const handleSaveProject = () => {
    const payload = {
      schema: 'v10-mockup-composer/1.0',
      savedAt: new Date().toISOString(),
      surfaceId,
      customBackdropDataUrl: surfaceId === 'custom' ? customBackdropDataUrl : '',
      demoArtId,
      customArtworkDataUrl,
      artworkName,
      corners,
      settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    triggerDownload(blob, `v10-mockup-project-${Date.now()}.json`);
    notify('Project saved as .JSON archive.');
  };

  const handleLoadProject = async (file) => {
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (data.schema !== 'v10-mockup-composer/1.0') throw new Error('Unsupported schema');
      setSurfaceId(data.surfaceId || 'billboard');
      setCustomBackdropDataUrl(data.customBackdropDataUrl || '');
      setDemoArtId(data.demoArtId || 'aurelia');
      setCustomArtworkDataUrl(data.customArtworkDataUrl || '');
      setArtworkName(data.artworkName || 'Restored Artwork');
      if (Array.isArray(data.corners) && data.corners.length === 4) setCorners(data.corners);
      if (data.settings) setSettings((prev) => ({ ...prev, ...data.settings }));
      notify('Project restored cleanly from .JSON');
    } catch {
      notify('Invalid V10 Mockup Composer .JSON file.');
    }
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-0 bg-[#080a0f]">
      {/* Left Rail — Surfaces & Artwork */}
      <aside className="w-full lg:w-72 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0c0f16] p-4 flex flex-col gap-5 overflow-y-auto">
        {/* Surfaces */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              V10 Surfaces
            </span>
            <button
              type="button"
              onClick={() => backdropInputRef.current?.click()}
              className="text-[10px] font-bold text-zinc-300 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
            >
              <Upload className="w-3 h-3" /> Custom
            </button>
            <input
              ref={backdropInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleUploadBackdrop(e.target.files?.[0])}
            />
          </div>
          <div className="grid grid-cols-3 lg:grid-cols-1 gap-2">
            {SURFACE_PRESETS.map((preset) => {
              const active = surfaceId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectSurface(preset)}
                  className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-amber-500/15 border-amber-400/60 text-white'
                      : 'bg-white/[0.02] border-white/10 hover:border-white/25 text-zinc-300'
                  }`}
                >
                  <img src={preset.src} alt={preset.name} className="w-12 h-9 rounded-lg object-cover shrink-0 border border-white/10" />
                  <div className="min-w-0 hidden lg:block">
                    <div className="text-xs font-bold truncate">{preset.name}</div>
                    <div className="text-[10px] text-zinc-400">{preset.category}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Artwork Upload */}
        <div className="border-t border-white/10 pt-4">
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5 mb-2.5">
            <ImageIcon className="w-3.5 h-3.5" />
            Campaign Artwork
          </div>
          <button
            type="button"
            onClick={() => artworkInputRef.current?.click()}
            className="w-full py-3 px-3 rounded-xl border border-dashed border-amber-400/45 bg-amber-500/5 hover:bg-amber-500/10 text-amber-200 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Your Artwork</span>
          </button>
          <input
            ref={artworkInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleUploadArtwork(e.target.files?.[0])}
          />
          <div className="mt-2 text-[10px] text-zinc-400 truncate">Active: <span className="text-zinc-200 font-semibold">{artworkName}</span></div>

          <div className="mt-3 grid grid-cols-3 gap-1.5">
            {DEMO_ARTWORKS.map((demo) => (
              <button
                key={demo.id}
                type="button"
                onClick={() => {
                  setCustomArtworkDataUrl('');
                  setDemoArtId(demo.id);
                  setArtworkName(`${demo.label} (Demo)`);
                }}
                className={`px-2 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer truncate ${
                  !customArtworkDataUrl && demoArtId === demo.id
                    ? 'bg-amber-400 text-black border-amber-300'
                    : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
                }`}
              >
                {demo.label.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Project Persistence */}
        <div className="border-t border-white/10 pt-4 mt-auto">
          <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Project File (.JSON)</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleSaveProject}
              className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-200 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-amber-400" /> Save
            </button>
            <button
              type="button"
              onClick={() => projectInputRef.current?.click()}
              className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-200 cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5 text-emerald-400" /> Open
            </button>
            <input
              ref={projectInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => handleLoadProject(e.target.files?.[0])}
            />
          </div>
        </div>
      </aside>

      {/* Center Interactive Homography Stage */}
      <section className="flex-1 flex flex-col min-w-0 bg-[radial-gradient(circle_at_center,#141925_0%,#080a0f_100%)]">
        {/* Stage Toolbar */}
        <div className="px-4 py-2.5 border-b border-white/10 bg-[#0b0e15]/80 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHandles((v) => !v)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border font-bold text-[11px] cursor-pointer ${
                showHandles ? 'bg-amber-500/15 border-amber-400/50 text-amber-300' : 'bg-white/5 border-white/10 text-zinc-400'
              }`}
            >
              {showHandles ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>4-Corner Pins</span>
            </button>
            <button
              type="button"
              onClick={() => setShowMesh((v) => !v)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border font-bold text-[11px] cursor-pointer ${
                showMesh ? 'bg-sky-500/15 border-sky-400/50 text-sky-300' : 'bg-white/5 border-white/10 text-zinc-400'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Subdivision Mesh</span>
            </button>
            <button
              type="button"
              onClick={handleResetQuad}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 font-bold text-[11px] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Quad</span>
            </button>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-zinc-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Native: {backdropMeta.w}×{backdropMeta.h} · Clean sRGB Pipeline</span>
          </div>
        </div>

        {/* Viewport Canvas + Draggable Corner Pins */}
        <div
          ref={stageRef}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file?.type?.startsWith('image/')) handleUploadArtwork(file);
          }}
          className="flex-1 flex items-center justify-center p-4 sm:p-6 overflow-hidden relative"
        >
          <div className="relative inline-block max-w-full max-h-[72vh] select-none shadow-[0_25px_80px_rgba(0,0,0,0.75)] rounded-xl overflow-hidden border border-white/15">
            <canvas ref={canvasRef} className="block max-w-full max-h-[72vh] w-auto h-auto" />

            {/* Draggable 4-Corner Handles */}
            {showHandles &&
              corners.map((pt, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Drag corner ${CORNER_LABELS[idx]}`}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setDraggingCorner(idx);
                  }}
                  style={{ left: `${pt.x * 100}%`, top: `${pt.y * 100}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full border-2 flex items-center justify-center text-[9px] font-black shadow-lg touch-none cursor-grab active:cursor-grabbing transition-transform ${
                    draggingCorner === idx
                      ? 'bg-amber-400 border-white text-black scale-125'
                      : 'bg-black/80 border-amber-400 text-amber-300 hover:scale-110'
                  }`}
                >
                  {CORNER_LABELS[idx]}
                </button>
              ))}
          </div>

          {toast && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-4 py-2 rounded-xl bg-black/90 border border-emerald-400/50 text-emerald-300 text-xs font-bold flex items-center gap-2 shadow-2xl">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{toast}</span>
            </div>
          )}
        </div>
      </section>

      {/* Right Rail — Homography Curve, Lighting & sRGB Export */}
      <aside className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#0c0f16] p-4 flex flex-col gap-4 overflow-y-auto">
        <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5" />
          Warp & Surface Optics
        </div>

        {/* Horizontal Curve / Arch */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-zinc-300 font-semibold">Horizontal Curve / Arch</span>
            <span className="font-mono text-amber-300">{Math.round((settings.curve || 0) * 100)}%</span>
          </div>
          <input
            type="range"
            min={-0.45}
            max={0.45}
            step={0.01}
            value={settings.curve}
            onChange={(e) => setSettings((s) => ({ ...s, curve: parseFloat(e.target.value) }))}
            className="w-full accent-amber-400"
          />
        </div>

        {/* Blend Mode & Opacity */}
        <div className="space-y-2 border-t border-white/10 pt-3">
          <label className="block text-xs text-zinc-300 font-semibold">Surface Blend Mode</label>
          <select
            value={settings.blendMode}
            onChange={(e) => setSettings((s) => ({ ...s, blendMode: e.target.value }))}
            className="w-full rounded-xl bg-black/60 border border-white/15 px-3 py-2 text-xs text-white focus:border-amber-400 outline-none"
          >
            {BLEND_MODES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          <div className="flex justify-between text-xs pt-1">
            <span className="text-zinc-300 font-semibold">Artwork Opacity</span>
            <span className="font-mono text-amber-300">{Math.round(settings.opacity * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.15}
            max={1}
            step={0.01}
            value={settings.opacity}
            onChange={(e) => setSettings((s) => ({ ...s, opacity: parseFloat(e.target.value) }))}
            className="w-full accent-amber-400"
          />
        </div>

        {/* Glass Reflection & Ambient Shadow */}
        <div className="space-y-2.5 border-t border-white/10 pt-3">
          <div className="flex justify-between text-xs">
            <span className="text-zinc-300 font-semibold">Glass Reflection Sheen</span>
            <span className="font-mono text-sky-300">{Math.round(settings.glassReflection * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={settings.glassReflection}
            onChange={(e) => setSettings((s) => ({ ...s, glassReflection: parseFloat(e.target.value) }))}
            className="w-full accent-sky-400"
          />

          <div className="flex justify-between text-xs">
            <span className="text-zinc-300 font-semibold">Reflection Angle</span>
            <span className="font-mono text-sky-300">{settings.reflectionAngle}°</span>
          </div>
          <input
            type="range"
            min={-75}
            max={75}
            step={1}
            value={settings.reflectionAngle}
            onChange={(e) => setSettings((s) => ({ ...s, reflectionAngle: parseInt(e.target.value, 10) }))}
            className="w-full accent-sky-400"
          />

          <div className="flex justify-between text-xs">
            <span className="text-zinc-300 font-semibold">Ambient Shadow & AO</span>
            <span className="font-mono text-amber-300">{Math.round(settings.ambientShadow * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={settings.ambientShadow}
            onChange={(e) => setSettings((s) => ({ ...s, ambientShadow: parseFloat(e.target.value) }))}
            className="w-full accent-amber-400"
          />
        </div>

        {/* Artwork Fit & Color Match */}
        <div className="space-y-2 border-t border-white/10 pt-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-300 font-semibold">Artwork Fit</span>
            <div className="flex gap-1">
              {['cover', 'contain', 'stretch'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSettings((s) => ({ ...s, fitMode: m }))}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase cursor-pointer ${
                    settings.fitMode === m ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-400'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-between text-xs">
            <span className="text-zinc-300">Brightness / Contrast</span>
            <span className="font-mono text-zinc-400">{settings.brightness}% / {settings.contrast}%</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="range"
              min={60}
              max={140}
              value={settings.brightness}
              onChange={(e) => setSettings((s) => ({ ...s, brightness: parseInt(e.target.value, 10) }))}
              className="w-full accent-amber-400"
            />
            <input
              type="range"
              min={60}
              max={140}
              value={settings.contrast}
              onChange={(e) => setSettings((s) => ({ ...s, contrast: parseInt(e.target.value, 10) }))}
              className="w-full accent-amber-400"
            />
          </div>
        </div>

        {/* Export Box */}
        <div className="mt-auto border-t border-white/10 pt-4 space-y-2.5">
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3 py-2 text-[10px] text-emerald-300 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isProUnlocked
                ? 'PRO UNLOCKED: Full-Res Metadata-Stripped sRGB Exports Active'
                : 'DEMO MODE: Exports 1280px preview. Unlock Pro for clean 4K Print masters.'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={exporting}
              onClick={() => handleExport('png')}
              className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export PNG</span>
            </button>
            <button
              type="button"
              disabled={exporting}
              onClick={() => handleExport('webp')}
              className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>Export WebP</span>
            </button>
          </div>

          {!isProUnlocked && (
            <button
              type="button"
              onClick={openLicenseModal}
              className="w-full py-2 rounded-xl border border-amber-400/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Unlock 4K Unwatermarked Pro / White-Label</span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
