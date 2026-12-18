import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, CheckCircle2, Crown, Download, Eye, FileArchive, FileJson, FolderOpen,
  Image as ImageIcon, LayoutGrid, Loader2, ShieldCheck, Sliders, Sparkles, Upload, X
} from 'lucide-react';
import {
  ACCENT_PALETTES,
  AD_FORMATS,
  TYPOGRAPHY_STYLES,
  V10_HERO_SAMPLES,
  canvasToCleanBytes,
  exportAllFormatsZip,
  renderAdFormatToCanvas,
} from './adFormats';
import { triggerDownload } from '../shared/vectorPdf';
import {
  V10AssetPicker,
  isAdCampaignCleanScene,
} from '../shared/V10AssetLibrary';
import {
  clearAllStudioBridgeSession,
  loadBridgeImageGracefully,
  readActiveStudioBridge,
} from '../shared/v10StudioBridge';

const FORMAT_COUNT = AD_FORMATS.length;
const ALL_GROUP_LABEL = `All ${FORMAT_COUNT}`;
const GROUPS = [ALL_GROUP_LABEL, 'Meta & Social', 'Google Display', 'LinkedIn & X', 'Video & CTV', 'OOH & Billboard'];

// Clean commercial photography scenes ONLY — zero laptops, iPads, phones, monitors, or billboard/wall/plaque mockups
const AD_CATALOG_GROUPS = [
  { id: 'watches', label: 'Watches', keys: ['watches'] },
  { id: 'automotive', label: 'Automotive', keys: ['automotive'] },
  { id: 'yachtsAndJets', label: 'Yachts & Jets', keys: ['yachtsAndJets'] },
  { id: 'culinary', label: 'Culinary', keys: ['culinary'] },
  { id: 'architecture', label: 'Architecture', keys: ['architecture'] },
  { id: 'cinemaAndSurreal', label: 'Cinema & Surreal', keys: ['cinemaAndRelics', 'creativeAndSurreal'] },
  { id: 'nature', label: 'Nature', keys: ['nature'] },
];

function AdPreviewCard({ format, heroImg, logoImg, cfg, showSafeZone, onInspect, onDownloadSingle }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const maxPreviewW = format.w > 1800 ? 420 : format.w >= 900 ? 340 : 300;
    const scale = Math.min(1, maxPreviewW / Math.max(format.w, format.h));
    renderAdFormatToCanvas(canvas, format, heroImg, logoImg, cfg, { scale, showSafeZone, watermark: false });
  }, [format, heroImg, logoImg, cfg, showSafeZone]);

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0d1119] overflow-hidden flex flex-col min-w-0 hover:border-amber-400/50 transition-colors">
      <div className="px-3 py-2 border-b border-white/10 flex items-center justify-between gap-2 bg-white/[0.02]">
        <div className="min-w-0">
          <div className="text-[11px] font-black text-white truncate">{format.name}</div>
          <div className="text-[10px] text-zinc-400 font-mono truncate">
            {format.w}×{format.h}px · {format.subtitle || format.group}
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onInspect(format)}
            title="Inspect full preview"
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-zinc-300 hover:text-white cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDownloadSingle(format)}
            title={`Download ${format.w}×${format.h}`}
            className="p-1.5 rounded-lg bg-amber-400/15 hover:bg-amber-400 text-amber-300 hover:text-black transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onInspect(format)}
        className="flex-1 p-3 bg-[#06080d] flex items-center justify-center min-h-[175px] max-h-[240px] overflow-hidden cursor-pointer group"
      >
        <canvas
          ref={canvasRef}
          className="max-w-full max-h-[215px] w-auto h-auto rounded shadow-[0_10px_28px_rgba(0,0,0,0.65)] group-hover:scale-[1.02] transition-transform"
        />
      </button>
    </div>
  );
}

export default function AdCampaignEngineStudio({ isProUnlocked, openLicenseModal }) {
  const heroInputRef = useRef(null);
  const logoInputRef = useRef(null);
  const jsonInputRef = useRef(null);
  const modalCanvasRef = useRef(null);

  const [activeSampleId, setActiveSampleId] = useState(V10_HERO_SAMPLES[0].id);
  const [heroSrc, setHeroSrc] = useState(V10_HERO_SAMPLES[0].src);
  const [heroImg, setHeroImg] = useState(null);
  const [logoSrc, setLogoSrc] = useState('');
  const [logoImg, setLogoImg] = useState(null);

  const [headline, setHeadline] = useState(V10_HERO_SAMPLES[0].title);
  const [subheadline, setSubheadline] = useState(V10_HERO_SAMPLES[0].subheadline);
  const [ctaText, setCtaText] = useState(V10_HERO_SAMPLES[0].cta);
  const [brandBadge, setBrandBadge] = useState(V10_HERO_SAMPLES[0].badge);
  const [focalX, setFocalX] = useState(50);
  const [focalY, setFocalY] = useState(45);
  const [paletteId, setPaletteId] = useState('gold');
  const [customAccent, setCustomAccent] = useState('#D4AF37');
  const [typographyId, setTypographyId] = useState('editorial');
  const [scrimDirection, setScrimDirection] = useState('bottom');
  const [scrimStrength, setScrimStrength] = useState(74);
  const [showSafeZone, setShowSafeZone] = useState(true);
  const [exportFormat, setExportFormat] = useState('png');
  const [activeGroup, setActiveGroup] = useState(ALL_GROUP_LABEL);

  const [inspectedFormat, setInspectedFormat] = useState(null);
  const [zipProgress, setZipProgress] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [toast, setToast] = useState('');
  const [bridgedVideoMeta, setBridgedVideoMeta] = useState(null);
  const [bridgedBundleMeta, setBridgedBundleMeta] = useState(null);

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3600);
  }, []);

  // Auto-load bridged hero from /video-ads (dataURL) OR /stock & /stock-2 (remote URL + bundle meta)
  useEffect(() => {
    const activeBridge = readActiveStudioBridge();
    if (!activeBridge) return;
    if (activeBridge.source === 'stock' && activeBridge.src) {
      setActiveSampleId('stock-bridge');
      setHeroSrc(activeBridge.src);
      setBridgedVideoMeta(null);
      setBridgedBundleMeta(activeBridge.bundleMeta);
      if (activeBridge.bundleMeta?.division) {
        setBrandBadge(activeBridge.bundleMeta.division.toUpperCase());
      }
      notify(`Loaded live preview from "${activeBridge.bundleMeta?.title || 'V10 /stock Bundle'}" across all ${FORMAT_COUNT} ad formats.`);
    } else if (activeBridge.source === 'video' && activeBridge.src) {
      setActiveSampleId('video-bridge');
      setHeroSrc(activeBridge.src);
      setBridgedBundleMeta(null);
      setBridgedVideoMeta(activeBridge.videoMeta);
      notify(`Loaded bridged video frame "${activeBridge.videoMeta?.title || '4K Still'}" across all ${FORMAT_COUNT} ad formats.`);
    }
  }, [notify]);

  const cfg = useMemo(
    () => ({
      headline,
      subheadline,
      ctaText,
      brandBadge,
      focalX,
      focalY,
      paletteId,
      customAccent,
      typographyId,
      scrimDirection,
      scrimStrength,
    }),
    [headline, subheadline, ctaText, brandBadge, focalX, focalY, paletteId, customAccent, typographyId, scrimDirection, scrimStrength]
  );

  // Load hero image (graceful CORS handling for remote /stock previews)
  useEffect(() => {
    if (!heroSrc) return undefined;
    let active = true;
    loadBridgeImageGracefully(heroSrc)
      .then(({ img }) => {
        if (active) setHeroImg(img);
      })
      .catch(() => {
        // Keep current heroImg if remote load fails
      });
    return () => { active = false; };
  }, [heroSrc]);

  // Load optional custom logo
  useEffect(() => {
    if (!logoSrc) { setLogoImg(null); return; }
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { if (active) setLogoImg(img); };
    img.src = logoSrc;
    return () => { active = false; };
  }, [logoSrc]);

  // Render modal inspector canvas
  useEffect(() => {
    if (!inspectedFormat || !modalCanvasRef.current) return;
    const maxDim = 900;
    const scale = Math.min(1, maxDim / Math.max(inspectedFormat.w, inspectedFormat.h));
    renderAdFormatToCanvas(modalCanvasRef.current, inspectedFormat, heroImg, logoImg, cfg, {
      scale,
      showSafeZone,
      watermark: false,
    });
  }, [inspectedFormat, heroImg, logoImg, cfg, showSafeZone]);

  const applySample = (sample) => {
    setActiveSampleId(sample.id);
    setHeroSrc(sample.src);
    setHeadline(sample.title);
    setSubheadline(sample.subheadline);
    setCtaText(sample.cta);
    setBrandBadge(sample.badge);
    setCustomAccent(sample.accent);
    notify(`Loaded ${sample.label} luxury campaign preset across all ${FORMAT_COUNT} ad formats.`);
  };

  const handleHeroFile = (file) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setActiveSampleId('custom');
    setHeroSrc(url);
    notify(`Loaded custom hero "${file.name}" across all ${FORMAT_COUNT} formats.`);
  };

  const handleLogoFile = (file) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setLogoSrc(url);
    notify(`Loaded brand logo "${file.name}".`);
  };

  const handleDownloadSingle = async (format) => {
    const offscreen = document.createElement('canvas');
    renderAdFormatToCanvas(offscreen, format, heroImg, logoImg, cfg, {
      scale: 1,
      showSafeZone: false,
      watermark: !isProUnlocked,
    });
    const mime = exportFormat === 'webp' ? 'image/webp' : 'image/png';
    const bytes = await canvasToCleanBytes(offscreen, mime, 0.94);
    const blob = new Blob([bytes], { type: mime });
    triggerDownload(blob, `v10_${format.id}_${format.w}x${format.h}.${exportFormat}`);
    notify(`Exported ${format.name} (${format.w}×${format.h} clean sRGB ${exportFormat.toUpperCase()}).`);
  };

  const handleBatchZip = async () => {
    if (zipProgress) return;
    setZipProgress({ done: 0, total: FORMAT_COUNT, label: `Initializing ${FORMAT_COUNT}-format batch...` });
    try {
      const zipBlob = await exportAllFormatsZip(heroImg, logoImg, cfg, {
        formatType: exportFormat,
        isProUnlocked,
        onProgress: (done, total, label) => setZipProgress({ done, total, label }),
      });
      triggerDownload(zipBlob, `v10_${FORMAT_COUNT}_format_campaign_${exportFormat}.zip`);
      notify(`Exported ${FORMAT_COUNT}-Format Campaign ZIP (${exportFormat.toUpperCase()} + manifest.json).`);
    } catch (err) {
      notify(`Batch export error: ${err?.message || 'Unknown error'}`);
    } finally {
      setZipProgress(null);
    }
  };

  const handleSaveJson = () => {
    const payload = {
      studio: 'v10-ad-campaign-engine',
      version: 1,
      activeSampleId,
      heroSrc: activeSampleId !== 'custom' ? heroSrc : '',
      cfg,
      exportFormat,
      showSafeZone,
    };
    triggerDownload(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), 'v10-ad-campaign-project.json');
    notify('Saved campaign project (.json).');
  };

  const handleLoadJson = async (file) => {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed.cfg) {
        setHeadline(parsed.cfg.headline ?? headline);
        setSubheadline(parsed.cfg.subheadline ?? subheadline);
        setCtaText(parsed.cfg.ctaText ?? ctaText);
        setBrandBadge(parsed.cfg.brandBadge ?? brandBadge);
        setFocalX(parsed.cfg.focalX ?? 50);
        setFocalY(parsed.cfg.focalY ?? 45);
        setPaletteId(parsed.cfg.paletteId ?? 'gold');
        setCustomAccent(parsed.cfg.customAccent ?? '#D4AF37');
        setTypographyId(parsed.cfg.typographyId ?? 'editorial');
        setScrimDirection(parsed.cfg.scrimDirection ?? 'bottom');
        setScrimStrength(parsed.cfg.scrimStrength ?? 74);
      }
      if (parsed.heroSrc) setHeroSrc(parsed.heroSrc);
      if (parsed.activeSampleId) setActiveSampleId(parsed.activeSampleId);
      if (parsed.exportFormat) setExportFormat(parsed.exportFormat);
      notify(`Loaded campaign project "${file.name}".`);
    } catch {
      notify('Invalid campaign .json file.');
    }
  };

  const visibleFormats = activeGroup === ALL_GROUP_LABEL ? AD_FORMATS : AD_FORMATS.filter((f) => f.group === activeGroup);

  return (
    <div
      className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0 overflow-x-hidden bg-[#07090e]"
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const f = e.dataTransfer?.files?.[0];
        if (f && f.type.startsWith('image/')) handleHeroFile(f);
      }}
    >
      {/* Left Control Sidebar */}
      <aside className="w-full lg:w-[360px] xl:w-[390px] shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0b0e16] p-4 flex flex-col gap-4 overflow-y-auto min-w-0">
        {bridgedBundleMeta && activeSampleId === 'stock-bridge' && (
          <div
            data-testid="v10-bridge-bundle-pill"
            className="rounded-2xl border border-[#D4AF37]/60 bg-gradient-to-r from-[#1a150a] via-[#13100a] to-[#0f131b] p-3 flex items-start justify-between gap-2 shadow-[0_8px_28px_rgba(212,175,55,0.16)]"
          >
            <Link
              to={bridgedBundleMeta.returnUrl || '/stock'}
              className="min-w-0 flex-1 group"
            >
              <div className="text-[10px] font-black uppercase tracking-wider text-[#F3E5AB] flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                <span>Live /stock Preview Active</span>
              </div>
              <div className="text-[11px] font-bold text-white group-hover:text-[#F3E5AB] transition-colors mt-1 leading-snug">
                Testing Live Preview from &ldquo;{bridgedBundleMeta.title}&rdquo; ·{' '}
                <span className="text-[#D4AF37] underline underline-offset-2 inline-flex items-center gap-0.5">
                  Unlock Full 150MP Print Master on {bridgedBundleMeta.returnUrl || '/stock'} →
                </span>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => {
                clearAllStudioBridgeSession();
                setBridgedBundleMeta(null);
                applySample(V10_HERO_SAMPLES[0]);
              }}
              title="Reset to default preset"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-rose-500 text-slate-300 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {bridgedVideoMeta && activeSampleId === 'video-bridge' && (
          <div
            data-testid="v10-ad-engine-bridged-banner"
            className="rounded-2xl border border-emerald-400/50 bg-emerald-500/10 p-3 flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <div className="text-[10px] font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Bridged From /video-ads (0 EXIF)</span>
              </div>
              <div className="text-[11px] font-bold text-white truncate mt-0.5">
                {bridgedVideoMeta.title || 'Captured 4K Video Still'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                try {
                  window.sessionStorage.removeItem('v10_bridge_hero_dataurl');
                  window.sessionStorage.removeItem('v10_bridge_hero_meta');
                } catch {
                  // Ignore sessionStorage restrictions
                }
                setBridgedVideoMeta(null);
                applySample(V10_HERO_SAMPLES[0]);
              }}
              title="Reset to default preset"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-rose-500 text-slate-300 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Sample Presets */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> V10 Luxury Campaign Presets
            </span>
            <span className="text-[10px] font-mono text-zinc-400">{FORMAT_COUNT} Formats Live</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-1.5">
            {V10_HERO_SAMPLES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => applySample(s)}
                className={`px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer min-w-0 ${
                  activeSampleId === s.id
                    ? 'bg-amber-400/15 border-amber-400 text-white'
                    : 'bg-white/[0.03] border-white/10 text-zinc-300 hover:bg-white/[0.07]'
                }`}
              >
                <div className="text-[11px] font-black truncate">{s.label}</div>
                <div className="text-[9px] text-zinc-400 truncate">{s.badge}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Full V10 Clean Campaign Scenes Picker (Local + Live Firestore Merge, zero device/billboard mockups) */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3">
          <V10AssetPicker
            title="V10 Clean Campaign Scenes"
            groups={AD_CATALOG_GROUPS}
            itemFilter={isAdCampaignCleanScene}
            selectedSrc={heroSrc}
            pageSize={24}
            columns={3}
            compact
            onSelect={(item) => {
              setActiveSampleId(item.id);
              setHeroSrc(item.src);
              notify(`Loaded "${item.label}" across all ${FORMAT_COUNT} ad formats.`);
            }}
          />
        </div>

        {/* Custom Media Upload */}
        <div className={`rounded-2xl border border-dashed p-3 transition-colors ${dragOver ? 'border-emerald-400 bg-emerald-500/10' : 'border-white/15 bg-white/[0.02]'}`}>
          <div className="text-[10px] font-black uppercase tracking-widest text-zinc-300 mb-2">Custom Hero & Brand Logo</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => heroInputRef.current?.click()}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-[11px] font-bold text-white cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-amber-400" />
              <span>Hero Image</span>
            </button>
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-[11px] font-bold text-white cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
              <span>{logoSrc ? 'Replace Logo' : 'PNG/SVG Logo'}</span>
            </button>
          </div>
          {logoSrc && (
            <button
              type="button"
              onClick={() => setLogoSrc('')}
              className="mt-2 text-[10px] text-zinc-400 hover:text-rose-400 cursor-pointer"
            >
              × Clear uploaded logo (use vector badge)
            </button>
          )}
          <input ref={heroInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleHeroFile(e.target.files?.[0])} />
          <input ref={logoInputRef} type="file" accept="image/png,image/svg+xml,image/webp" className="hidden" onChange={(e) => handleLogoFile(e.target.files?.[0])} />
        </div>

        {/* Copy & CTA */}
        <div className="space-y-2.5">
          <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Campaign Copy & CTA</div>
          <input
            type="text"
            value={brandBadge}
            onChange={(e) => setBrandBadge(e.target.value)}
            placeholder="Brand / Eyebrow Badge"
            className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white focus:border-amber-400 outline-none"
          />
          <input
            type="text"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="Campaign Headline"
            className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs font-bold text-white focus:border-amber-400 outline-none"
          />
          <input
            type="text"
            value={subheadline}
            onChange={(e) => setSubheadline(e.target.value)}
            placeholder="Subheadline"
            className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-zinc-200 focus:border-amber-400 outline-none"
          />
          <input
            type="text"
            value={ctaText}
            onChange={(e) => setCtaText(e.target.value)}
            placeholder="CTA Pill Button Label"
            className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs font-bold text-amber-300 focus:border-amber-400 outline-none"
          />
        </div>

        {/* Focal Point Smart Crop */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3 space-y-2.5">
          <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-amber-400" /> Focal-Point Smart Crop & Scrim
          </div>
          <label className="block text-[11px] text-zinc-300">
            <div className="flex justify-between mb-1"><span>Focal Point X</span><span className="font-mono text-amber-300">{focalX}%</span></div>
            <input type="range" min={0} max={100} value={focalX} onChange={(e) => setFocalX(Number(e.target.value))} className="w-full accent-amber-400" />
          </label>
          <label className="block text-[11px] text-zinc-300">
            <div className="flex justify-between mb-1"><span>Focal Point Y</span><span className="font-mono text-amber-300">{focalY}%</span></div>
            <input type="range" min={0} max={100} value={focalY} onChange={(e) => setFocalY(Number(e.target.value))} className="w-full accent-amber-400" />
          </label>
          <label className="block text-[11px] text-zinc-300">
            <div className="flex justify-between mb-1"><span>Luxury Gradient Scrim</span><span className="font-mono text-amber-300">{scrimStrength}%</span></div>
            <input type="range" min={15} max={95} value={scrimStrength} onChange={(e) => setScrimStrength(Number(e.target.value))} className="w-full accent-amber-400" />
          </label>
          <div className="grid grid-cols-4 gap-1">
            {['bottom', 'left', 'top', 'vignette'].map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => setScrimDirection(dir)}
                className={`py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                  scrimDirection === dir ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-400 hover:text-white'
                }`}
              >
                {dir}
              </button>
            ))}
          </div>
        </div>

        {/* Palette & Typography */}
        <div className="space-y-2.5">
          <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Brand Accent & Typography</div>
          <div className="flex items-center gap-2 flex-wrap">
            {ACCENT_PALETTES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => { setPaletteId(p.id); setCustomAccent(p.accent); }}
                title={p.label}
                className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                  customAccent.toLowerCase() === p.accent.toLowerCase() ? 'border-white scale-110' : 'border-white/20'
                }`}
                style={{ backgroundColor: p.accent }}
              />
            ))}
            <input
              type="color"
              value={customAccent}
              onChange={(e) => setCustomAccent(e.target.value)}
              className="w-7 h-7 rounded-lg bg-transparent border border-white/20 cursor-pointer"
              title="Custom brand hex"
            />
          </div>

          <div className="grid grid-cols-1 gap-1.5">
            {TYPOGRAPHY_STYLES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTypographyId(t.id)}
                className={`px-3 py-2 rounded-xl border text-left text-xs font-bold cursor-pointer ${
                  typographyId === t.id ? 'bg-white/10 border-amber-400 text-white' : 'bg-white/[0.02] border-white/10 text-zinc-400'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Project Save/Load & Export */}
        <div className="pt-2 border-t border-white/10 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
              <input
                type="checkbox"
                checked={showSafeZone}
                onChange={(e) => setShowSafeZone(e.target.checked)}
                className="accent-emerald-400"
              />
              <span>Platform Safe-Zone Guides</span>
            </label>
            <div className="flex rounded-lg overflow-hidden border border-white/15">
              {['png', 'webp'].map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setExportFormat(fmt)}
                  className={`px-2.5 py-1 text-[10px] font-black uppercase cursor-pointer ${
                    exportFormat === fmt ? 'bg-emerald-400 text-black' : 'bg-white/5 text-zinc-400'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleBatchZip}
            disabled={Boolean(zipProgress)}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl cursor-pointer disabled:opacity-60"
          >
            {zipProgress ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Rendering {zipProgress.done}/{zipProgress.total}…</span>
              </>
            ) : (
              <>
                <FileArchive className="w-4 h-4" />
                <span>Export All {FORMAT_COUNT} Formats ZIP ({exportFormat.toUpperCase()})</span>
              </>
            )}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleSaveJson}
              className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5 text-amber-400" /> Save .JSON
            </button>
            <button
              type="button"
              onClick={() => jsonInputRef.current?.click()}
              className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5 text-emerald-400" /> Load .JSON
            </button>
            <input ref={jsonInputRef} type="file" accept="application/json" className="hidden" onChange={(e) => handleLoadJson(e.target.files?.[0])} />
          </div>

          {!isProUnlocked && (
            <button
              type="button"
              onClick={openLicenseModal}
              className="w-full py-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-amber-500/25 cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5" /> Remove Preview Badge · Unlock Pro
            </button>
          )}
        </div>
      </aside>

      {/* Main 20-Format Wall */}
      <section className="flex-1 min-w-0 p-4 sm:p-6 overflow-y-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 flex-wrap">
            {GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setActiveGroup(g)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider cursor-pointer transition-colors ${
                  activeGroup === g
                    ? 'bg-emerald-400 text-black'
                    : 'bg-white/5 text-zinc-400 border border-white/10 hover:text-white'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-zinc-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Zero-Server HTML5 Canvas · Clean sRGB 0-EXIF Masters</span>
          </div>
        </div>

        {toast && (
          <div className="mb-4 px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
          {visibleFormats.map((format) => (
            <AdPreviewCard
              key={format.id}
              format={format}
              heroImg={heroImg}
              logoImg={logoImg}
              cfg={cfg}
              showSafeZone={showSafeZone}
              onInspect={setInspectedFormat}
              onDownloadSingle={handleDownloadSingle}
            />
          ))}
        </div>
      </section>

      {/* Full Format Inspector Modal */}
      {inspectedFormat && (
        <div className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-4xl rounded-3xl border border-white/15 bg-[#0d1119] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-black text-white flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4 text-amber-400" />
                  <span>{inspectedFormat.name}</span>
                </div>
                <div className="text-xs text-zinc-400 font-mono">
                  Exact Master Output: {inspectedFormat.w} × {inspectedFormat.h} px · {inspectedFormat.subtitle || inspectedFormat.group}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadSingle(inspectedFormat)}
                  className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export {exportFormat.toUpperCase()}
                </button>
                <button
                  type="button"
                  onClick={() => setInspectedFormat(null)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-zinc-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 p-6 bg-[#06080d] flex items-center justify-center overflow-auto">
              <canvas ref={modalCanvasRef} className="max-w-full max-h-[68vh] w-auto h-auto rounded-lg shadow-2xl" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
