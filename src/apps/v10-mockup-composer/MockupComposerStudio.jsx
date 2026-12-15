import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Download, FolderOpen, Grid, Image as ImageIcon, Layers, RotateCcw, Save,
  Search, Sliders, Sparkles, Upload, Eye, EyeOff, CheckCircle2, Crown, ShieldCheck, X
} from 'lucide-react';
import {
  DEMO_ARTWORKS,
  SURFACE_CATEGORIES,
  SURFACE_PRESETS,
  createDemoArtworkCanvas,
  fileToDataUrl,
  loadImageElement,
  renderMockupComposite,
} from './perspectiveEngine';
import { triggerDownload } from '../shared/vectorPdf';
import { V10StockMasterBadge } from '../shared/V10AssetLibrary';
import {
  clearAllStudioBridgeSession,
  loadBridgeImageGracefully,
  readActiveStudioBridge,
} from '../shared/v10StudioBridge';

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

  const [surfaceCategory, setSurfaceCategory] = useState('All');
  const [surfaceSearch, setSurfaceSearch] = useState('');
  const [visibleSurfaceCount, setVisibleSurfaceCount] = useState(14);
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

  const [exportScale, setExportScale] = useState('2x'); // '1x' | '2x' | '4k'
  const [showHandles, setShowHandles] = useState(true);
  const [showMesh, setShowMesh] = useState(false);
  const [draggingCorner, setDraggingCorner] = useState(-1);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState('');
  const [bridgedVideoMeta, setBridgedVideoMeta] = useState(null);
  const [bridgedBundleMeta, setBridgedBundleMeta] = useState(null);

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3400);
  }, []);

  // Auto-load bridged hero from /video-ads (dataURL) OR /stock & /stock-2 (remote URL + bundle meta)
  useEffect(() => {
    const activeBridge = readActiveStudioBridge();
    if (!activeBridge) return;
    if (activeBridge.source === 'stock' && activeBridge.src) {
      setCustomArtworkDataUrl(activeBridge.src);
      setArtworkName(
        activeBridge.bundleMeta?.title
          ? `${activeBridge.bundleMeta.title} (/stock Preview)`
          : 'V10 /stock 150MP Bundle Preview'
      );
      setBridgedVideoMeta(null);
      setBridgedBundleMeta(activeBridge.bundleMeta);
      notify(`Mounted live preview from "${activeBridge.bundleMeta?.title || 'V10 /stock Bundle'}" onto 3D Billboard Mockup.`);
    } else if (activeBridge.source === 'video' && activeBridge.src) {
      setCustomArtworkDataUrl(activeBridge.src);
      setArtworkName(
        activeBridge.videoMeta?.title
          ? `${activeBridge.videoMeta.title} (Video Frame)`
          : 'Bridged Video Hero Frame (sRGB)'
      );
      setBridgedBundleMeta(null);
      setBridgedVideoMeta(activeBridge.videoMeta);
      notify(`Mounted bridged video frame "${activeBridge.videoMeta?.title || '4K Still'}" onto 3D Billboard Mockup.`);
    }
  }, [notify]);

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
    return () => { active = false; };
  }, [surfaceId, customBackdropDataUrl, notify]);

  useEffect(() => {
    let active = true;
    if (customArtworkDataUrl) {
      loadBridgeImageGracefully(customArtworkDataUrl)
        .then(({ img }) => { if (active) setArtworkSource(img); })
        .catch(() => notify('Invalid artwork image.'));
      return () => { active = false; };
    }
    const demoCanvas = createDemoArtworkCanvas(demoArtId);
    setArtworkSource(demoCanvas);
    return undefined;
  }, [customArtworkDataUrl, demoArtId, notify]);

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
      setSettings((prev) => ({ ...prev, curve: 0, curveV: 0, artworkZoom: 1, artworkOffsetX: 0, artworkOffsetY: 0 }));
    }
    notify('Perspective quad & optics reset.');
  };

  const handleExport = async (format = 'png') => {
    if (!backdropImg || !artworkSource || exporting) return;
    setExporting(true);
    try {
      const nativeW = backdropImg.naturalWidth || 1920;
      const nativeH = backdropImg.naturalHeight || 1080;
      let targetW = 1280;
      if (isProUnlocked) {
        if (exportScale === '4k') targetW = 3840;
        else if (exportScale === '2x') targetW = Math.min(3840, Math.max(2400, nativeW * 2));
        else targetW = nativeW;
      } else {
        targetW = Math.min(1280, nativeW);
      }
      const scale = targetW / nativeW;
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
      triggerDownload(blob, `V10-Mockup-${slug}-${outW}x${outH}-sRGB.${format}`);
      notify(`Exported clean sRGB ${format.toUpperCase()} (${outW}×${outH} · ${(blob.size / 1024).toFixed(0)} KB)`);
    } catch {
      notify('Export failed. Try another image.');
    } finally {
      setExporting(false);
    }
  };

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
      const data = JSON.parse(await file.text());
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

  const activeSurfacePreset = useMemo(
    () => SURFACE_PRESETS.find((s) => s.id === surfaceId) || null,
    [surfaceId]
  );

  const filteredSurfaces = useMemo(() => {
    const byCat =
      surfaceCategory === 'All'
        ? SURFACE_PRESETS
        : SURFACE_PRESETS.filter((s) => s.category === surfaceCategory);
    const q = surfaceSearch.trim().toLowerCase();
    if (!q) return byCat;
    return byCat.filter((s) =>
      `${s.name} ${s.category} ${s.bundle || ''}`.toLowerCase().includes(q)
    );
  }, [surfaceCategory, surfaceSearch]);

  const visibleSurfaces = filteredSurfaces.slice(0, visibleSurfaceCount);

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0 max-w-full overflow-x-hidden bg-[#080a0f]">
      {/* Left Rail — Full Harvested V10 Surfaces & Artwork */}
      <aside className="w-full lg:w-80 shrink-0 min-w-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0c0f16] p-4 flex flex-col gap-4 overflow-y-auto overflow-x-hidden">
        {bridgedBundleMeta && customArtworkDataUrl && (
          <div
            data-testid="v10-bridge-bundle-pill"
            className="rounded-xl border border-[#D4AF37]/60 bg-gradient-to-r from-[#1a150a] via-[#13100a] to-[#0f131b] p-2.5 flex items-start justify-between gap-2 shadow-[0_8px_24px_rgba(212,175,55,0.16)]"
          >
            <Link
              to={bridgedBundleMeta.returnUrl || '/stock'}
              className="min-w-0 flex-1 group"
            >
              <div className="text-[9.5px] font-black uppercase tracking-wider text-[#F3E5AB] flex items-center gap-1">
                <Crown className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                <span>Live /stock Preview Mounted</span>
              </div>
              <div className="text-[10.5px] font-bold text-white group-hover:text-[#F3E5AB] transition-colors mt-1 leading-snug">
                Testing Live Preview from &ldquo;{bridgedBundleMeta.title}&rdquo; ·{' '}
                <span className="text-[#D4AF37] underline underline-offset-2">
                  Unlock Full 150MP Print Master on {bridgedBundleMeta.returnUrl || '/stock'} →
                </span>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => {
                clearAllStudioBridgeSession();
                setBridgedBundleMeta(null);
                setCustomArtworkDataUrl('');
                setArtworkName('Aurelia Horology (Demo)');
              }}
              title="Reset artwork"
              className="p-1 rounded-md bg-white/10 hover:bg-rose-500 text-zinc-200 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {bridgedVideoMeta && customArtworkDataUrl && (
          <div
            data-testid="v10-mockup-bridged-banner"
            className="rounded-xl border border-emerald-400/50 bg-emerald-500/10 p-2.5 flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <div className="text-[9.5px] font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Bridged Video Frame Mounted</span>
              </div>
              <div className="text-[10.5px] font-bold text-white truncate mt-0.5">
                {bridgedVideoMeta.title || 'Captured 4K Video Still'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                try {
                  window.sessionStorage.removeItem('v10_bridge_hero_dataurl');
                  window.sessionStorage.removeItem('v10_bridge_hero_meta');
                } catch {}
                setBridgedVideoMeta(null);
                setCustomArtworkDataUrl('');
                setArtworkName('Aurelia Horology (Demo)');
              }}
              className="px-2 py-1 rounded-md bg-white/10 hover:bg-rose-500 text-[9px] font-black uppercase text-zinc-200 hover:text-white cursor-pointer shrink-0"
            >
              Reset
            </button>
          </div>
        )}
        <div className="min-w-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 shrink-0" />
              V10 Surfaces ({filteredSurfaces.length})
            </span>
            <button
              type="button"
              onClick={() => backdropInputRef.current?.click()}
              className="text-[10px] font-bold text-zinc-300 hover:text-amber-300 flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Upload className="w-3 h-3" /> Custom
            </button>
            <input ref={backdropInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadBackdrop(e.target.files?.[0])} />
          </div>

          {/* Search Surfaces */}
          <div className="relative mb-2">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={surfaceSearch}
              onChange={(e) => {
                setSurfaceSearch(e.target.value);
                setVisibleSurfaceCount(14);
              }}
              placeholder="Search billboards, walls, glass..."
              className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-[11px] text-white placeholder:text-zinc-500 focus:border-amber-400 outline-none"
            />
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap gap-1 mb-2.5">
            {SURFACE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSurfaceCategory(cat);
                  setVisibleSurfaceCount(14);
                }}
                className={`px-2 py-1 rounded-md text-[9.5px] font-bold transition-colors cursor-pointer ${
                  surfaceCategory === cat
                    ? 'bg-amber-400 text-black'
                    : 'bg-white/5 text-zinc-400 hover:text-white'
                }`}
              >
                {cat === 'All' ? `All (${SURFACE_PRESETS.length})` : cat.split(' ')[0]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto pr-1">
            {visibleSurfaces.map((preset) => {
              const active = surfaceId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectSurface(preset)}
                  title={`${preset.name} — ${preset.bundle || preset.category}`}
                  className={`flex flex-col rounded-xl border overflow-hidden text-left transition-all cursor-pointer min-w-0 ${
                    active
                      ? 'bg-amber-500/15 border-amber-400 text-white ring-1 ring-amber-400/50'
                      : 'bg-white/[0.02] border-white/10 hover:border-white/30 text-zinc-300'
                  }`}
                >
                  <img src={preset.thumb || preset.src} alt={preset.name} loading="lazy" decoding="async" className="w-full h-16 object-cover bg-black" />
                  <div className="p-1.5 min-w-0">
                    <div className="text-[10px] font-bold truncate">{preset.name}</div>
                    <div className="text-[8.5px] text-zinc-500 truncate">{preset.bundle || preset.category.split(' ')[0]}</div>
                  </div>
                </button>
              );
            })}
          </div>
          {filteredSurfaces.length > visibleSurfaceCount && (
            <button
              type="button"
              onClick={() => setVisibleSurfaceCount((c) => c + 24)}
              className="mt-2 w-full py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-amber-300 cursor-pointer"
            >
              Show More Surfaces ({filteredSurfaces.length - visibleSurfaceCount} remaining)
            </button>
          )}
        </div>

        {/* Artwork Upload */}
        <div className="border-t border-white/10 pt-3 min-w-0">
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5 mb-2">
            <ImageIcon className="w-3.5 h-3.5" />
            Campaign Artwork
          </div>
          <button
            type="button"
            onClick={() => artworkInputRef.current?.click()}
            className="w-full py-2.5 px-3 rounded-xl border border-dashed border-amber-400/45 bg-amber-500/5 hover:bg-amber-500/10 text-amber-200 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4 shrink-0" />
            <span className="truncate">Upload Your Artwork</span>
          </button>
          <input ref={artworkInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadArtwork(e.target.files?.[0])} />
          <div className="mt-1.5 text-[10px] text-zinc-400 truncate">Active: <span className="text-zinc-200 font-semibold">{artworkName}</span></div>

          <div className="mt-2 grid grid-cols-3 gap-1.5">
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
        <div className="border-t border-white/10 pt-3 mt-auto">
          <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Project File (.JSON)</div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={handleSaveProject} className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-200 cursor-pointer">
              <Save className="w-3.5 h-3.5 text-amber-400" /> Save
            </button>
            <button type="button" onClick={() => projectInputRef.current?.click()} className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-200 cursor-pointer">
              <FolderOpen className="w-3.5 h-3.5 text-emerald-400" /> Open
            </button>
            <input ref={projectInputRef} type="file" accept=".json,application/json" className="hidden" onChange={(e) => handleLoadProject(e.target.files?.[0])} />
          </div>
        </div>
      </aside>

      {/* Center Interactive Homography Stage */}
      <section className="flex-1 flex flex-col min-w-0 bg-[radial-gradient(circle_at_center,#141925_0%,#080a0f_100%)]">
        <div className="px-4 py-2.5 border-b border-white/10 bg-[#0b0e15]/80 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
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
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
            <V10StockMasterBadge src={activeSurfacePreset?.src} compact />
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">Native: {backdropMeta.w}×{backdropMeta.h} · Clean sRGB</span>
          </div>
        </div>

        <div
          ref={stageRef}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file?.type?.startsWith('image/')) handleUploadArtwork(file);
          }}
          className="flex-1 flex items-center justify-center p-4 sm:p-6 overflow-hidden relative min-w-0"
        >
          <div className="relative inline-block max-w-full max-h-[72vh] select-none shadow-[0_25px_80px_rgba(0,0,0,0.75)] rounded-xl overflow-hidden border border-white/15">
            <canvas ref={canvasRef} className="block max-w-full max-h-[72vh] w-auto h-auto" />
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

      {/* Right Rail — Full Pro Warp, Color Match & 1x/2x/4K sRGB Export */}
      <aside className="w-full lg:w-80 shrink-0 min-w-0 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#0c0f16] p-4 flex flex-col gap-3.5 overflow-y-auto overflow-x-hidden">
        <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5 shrink-0" />
          Pro Warp & Surface Optics
        </div>

        {/* Horizontal + Vertical Bezier Arch/Cylinder Warp */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-zinc-300 font-semibold">Horizontal Arch Warp</span>
            <span className="font-mono text-amber-300">{Math.round((settings.curve || 0) * 100)}%</span>
          </div>
          <input type="range" min={-0.45} max={0.45} step={0.01} value={settings.curve} onChange={(e) => setSettings((s) => ({ ...s, curve: parseFloat(e.target.value) }))} className="w-full accent-amber-400" />

          <div className="flex justify-between text-xs">
            <span className="text-zinc-300 font-semibold">Vertical Cylinder Warp</span>
            <span className="font-mono text-amber-300">{Math.round((settings.curveV || 0) * 100)}%</span>
          </div>
          <input type="range" min={-0.35} max={0.35} step={0.01} value={settings.curveV || 0} onChange={(e) => setSettings((s) => ({ ...s, curveV: parseFloat(e.target.value) }))} className="w-full accent-amber-400" />
        </div>

        {/* Blend Mode & Opacity */}
        <div className="space-y-2 border-t border-white/10 pt-3">
          <label className="block text-xs text-zinc-300 font-semibold">Layer Blend Mode</label>
          <select value={settings.blendMode} onChange={(e) => setSettings((s) => ({ ...s, blendMode: e.target.value }))} className="w-full rounded-xl bg-black/60 border border-white/15 px-3 py-2 text-xs text-white focus:border-amber-400 outline-none">
            {BLEND_MODES.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>

          <div className="flex justify-between text-xs pt-1">
            <span className="text-zinc-300 font-semibold">Artwork Opacity</span>
            <span className="font-mono text-amber-300">{Math.round(settings.opacity * 100)}%</span>
          </div>
          <input type="range" min={0.15} max={1} step={0.01} value={settings.opacity} onChange={(e) => setSettings((s) => ({ ...s, opacity: parseFloat(e.target.value) }))} className="w-full accent-amber-400" />
        </div>

        {/* Glass Sheen & Ambient Shadow */}
        <div className="space-y-2 border-t border-white/10 pt-3">
          <div className="flex justify-between text-xs">
            <span className="text-zinc-300 font-semibold">Glass Reflection Sheen</span>
            <span className="font-mono text-sky-300">{Math.round(settings.glassReflection * 100)}%</span>
          </div>
          <input type="range" min={0} max={1} step={0.01} value={settings.glassReflection} onChange={(e) => setSettings((s) => ({ ...s, glassReflection: parseFloat(e.target.value) }))} className="w-full accent-sky-400" />

          <div className="flex justify-between text-xs">
            <span className="text-zinc-300 font-semibold">Sheen Angle</span>
            <span className="font-mono text-sky-300">{settings.reflectionAngle}°</span>
          </div>
          <input type="range" min={-75} max={75} step={1} value={settings.reflectionAngle} onChange={(e) => setSettings((s) => ({ ...s, reflectionAngle: parseInt(e.target.value, 10) }))} className="w-full accent-sky-400" />

          <div className="flex justify-between text-xs">
            <span className="text-zinc-300 font-semibold">Ambient Shadow & AO</span>
            <span className="font-mono text-amber-300">{Math.round(settings.ambientShadow * 100)}%</span>
          </div>
          <input type="range" min={0} max={1} step={0.01} value={settings.ambientShadow} onChange={(e) => setSettings((s) => ({ ...s, ambientShadow: parseFloat(e.target.value) }))} className="w-full accent-amber-400" />
        </div>

        {/* Color Match & Fit Helpers */}
        <div className="space-y-2 border-t border-white/10 pt-3">
          <div className="flex items-center justify-between text-xs gap-2">
            <span className="text-zinc-300 font-semibold shrink-0">Aspect Fit</span>
            <div className="flex gap-1">
              {['cover', 'contain', 'stretch'].map((m) => (
                <button key={m} type="button" onClick={() => setSettings((s) => ({ ...s, fitMode: m }))} className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase cursor-pointer ${settings.fitMode === m ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-400'}`}>
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div>
              <div className="flex justify-between text-zinc-400 mb-0.5"><span>Exposure</span><span>{settings.brightness}%</span></div>
              <input type="range" min={60} max={140} value={settings.brightness} onChange={(e) => setSettings((s) => ({ ...s, brightness: parseInt(e.target.value, 10) }))} className="w-full accent-amber-400" />
            </div>
            <div>
              <div className="flex justify-between text-zinc-400 mb-0.5"><span>Contrast</span><span>{settings.contrast}%</span></div>
              <input type="range" min={60} max={140} value={settings.contrast} onChange={(e) => setSettings((s) => ({ ...s, contrast: parseInt(e.target.value, 10) }))} className="w-full accent-amber-400" />
            </div>
            <div>
              <div className="flex justify-between text-zinc-400 mb-0.5"><span>Saturation</span><span>{settings.saturation}%</span></div>
              <input type="range" min={0} max={160} value={settings.saturation} onChange={(e) => setSettings((s) => ({ ...s, saturation: parseInt(e.target.value, 10) }))} className="w-full accent-amber-400" />
            </div>
            <div>
              <div className="flex justify-between text-zinc-400 mb-0.5"><span>Warmth</span><span>{settings.warmth || 0}%</span></div>
              <input type="range" min={0} max={45} value={settings.warmth || 0} onChange={(e) => setSettings((s) => ({ ...s, warmth: parseInt(e.target.value, 10) }))} className="w-full accent-amber-400" />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[11px] text-zinc-400 mb-0.5"><span>Lens Softness / Blur</span><span>{(settings.blur || 0).toFixed(1)}px</span></div>
            <input type="range" min={0} max={4} step={0.2} value={settings.blur || 0} onChange={(e) => setSettings((s) => ({ ...s, blur: parseFloat(e.target.value) }))} className="w-full accent-amber-400" />
          </div>
        </div>

        {/* Export Box */}
        <div className="mt-auto border-t border-white/10 pt-3 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-300 font-semibold">Export Scale</span>
            <div className="flex gap-1">
              {['1x', '2x', '4k'].map((sc) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => setExportScale(sc)}
                  className={`px-2 py-0.5 rounded text-[10px] font-black uppercase cursor-pointer ${exportScale === sc ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-400'}`}
                >
                  {sc === '4k' ? '4K Ultra' : sc}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3 py-2 text-[10px] text-emerald-300 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isProUnlocked
                ? 'PRO UNLOCKED: Clean Metadata-Stripped sRGB Exports Active'
                : 'DEMO MODE: Exports 1280px preview. Unlock Pro for 4K Print masters.'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button type="button" disabled={exporting} onClick={() => handleExport('png')} className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50">
              <Download className="w-3.5 h-3.5" /> PNG
            </button>
            <button type="button" disabled={exporting} onClick={() => handleExport('webp')} className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50">
              <Download className="w-3.5 h-3.5 text-amber-400" /> WebP
            </button>
          </div>

          {!isProUnlocked && (
            <button type="button" onClick={openLicenseModal} className="w-full py-2 rounded-xl border border-amber-400/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer">
              <Crown className="w-3.5 h-3.5" /> Unlock 4K Unwatermarked Pro
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
