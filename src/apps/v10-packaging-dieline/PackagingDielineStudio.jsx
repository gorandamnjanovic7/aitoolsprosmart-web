import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download, FileCode2, FileText, Image as ImageIcon, Layers, Play, Pause,
  Ruler, Sparkles, Upload
} from 'lucide-react';
import {
  DEFAULT_AGENCY_BRAND,
  WhiteLabelAgencyBar,
  drawAgencyPdfHeader,
} from '../shared/WhiteLabelAgencyBar';
import { V10AssetPicker, ALL_V10_ASSETS } from '../shared/V10AssetLibrary';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import {
  FOIL_PRESETS,
  PACKAGING_TEMPLATES,
  buildDielineGeometry,
  buildPrepressSvg,
  drawDielineCanvas,
  drawFoilSweepCanvas,
} from './dielineEngine';

const CALIPER_OPTIONS = [
  { label: '0.18mm Label Film / Cotton', value: 0.18 },
  { label: '0.35mm 250gsm Art Paper', value: 0.35 },
  { label: '0.45mm 350gsm Luxury SBS', value: 0.45 },
  { label: '1.50mm Rigid Horology Core', value: 1.5 },
  { label: '2.00mm 1200gsm Greyboard', value: 2.0 },
];

export default function PackagingDielineStudio({ isProUnlocked, isAdmin, openLicenseModal }) {
  const [brand, setBrand] = useState(DEFAULT_AGENCY_BRAND);
  const [templateId, setTemplateId] = useState(PACKAGING_TEMPLATES[0].id);
  const [dims, setDims] = useState(PACKAGING_TEMPLATES[0].defaults);
  const [foilId, setFoilId] = useState(FOIL_PRESETS[0].id);
  const [brandTitle, setBrandTitle] = useState('MAISON AURELIA');
  const [brandSub, setBrandSub] = useState('EXTRAIT DE PARFUM · 100ML');
  const [monogram, setMonogram] = useState('MA');
  const [lightAngle, setLightAngle] = useState(42);
  const [autoSweep, setAutoSweep] = useState(true);
  const [artworkOpacity, setArtworkOpacity] = useState(0.75);
  const [showBleed, setShowBleed] = useState(true);
  const [showDimensions, setShowDimensions] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [artworkSrc, setArtworkSrc] = useState(() => ALL_V10_ASSETS[0]?.src || '');
  const [loadedArtwork, setLoadedArtwork] = useState({ src: '', img: null });
  const [exportStatus, setExportStatus] = useState('');

  const dielineCanvasRef = useRef(null);
  const foilCanvasRef = useRef(null);
  const uploadInputRef = useRef(null);

  const artworkImg = artworkSrc && loadedArtwork.src === artworkSrc ? loadedArtwork.img : null;

  const activeTemplate = useMemo(
    () => PACKAGING_TEMPLATES.find((t) => t.id === templateId) || PACKAGING_TEMPLATES[0],
    [templateId]
  );

  const activeFoil = useMemo(
    () => FOIL_PRESETS.find((f) => f.id === foilId) || FOIL_PRESETS[0],
    [foilId]
  );

  const geo = useMemo(() => buildDielineGeometry(templateId, dims), [templateId, dims]);

  // Load selected artwork image
  useEffect(() => {
    if (!artworkSrc) return undefined;
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (active) setLoadedArtwork({ src: artworkSrc, img });
    };
    img.onerror = () => {
      if (active) setLoadedArtwork({ src: artworkSrc, img: null });
    };
    img.src = artworkSrc;
    return () => { active = false; };
  }, [artworkSrc]);

  // Smooth 60fps Foil & Spot-UV light sweep animation
  useEffect(() => {
    if (!autoSweep) return undefined;
    let rafId = 0;
    let start = performance.now();
    const tick = (now) => {
      const elapsed = (now - start) / 1000;
      const wave = 50 + Math.sin(elapsed * 1.15) * 44;
      setLightAngle(Math.round(wave));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoSweep]);

  // Render 2D Pre-Press Vector Canvas
  useEffect(() => {
    const canvas = dielineCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    drawDielineCanvas(ctx, canvas.width, canvas.height, geo, {
      artworkImg,
      artworkOpacity,
      showBleed,
      showDimensions,
      showLabels,
      foilPreset: activeFoil,
      brandTitle,
      brandSub,
    });
  }, [geo, artworkImg, artworkOpacity, showBleed, showDimensions, showLabels, activeFoil, brandTitle, brandSub]);

  // Render Foil & Spot-UV Simulator Canvas
  useEffect(() => {
    const canvas = foilCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    drawFoilSweepCanvas(ctx, canvas.width, canvas.height, {
      artworkImg,
      foilPreset: activeFoil,
      lightAngle,
      brandTitle,
      brandSub,
      monogram,
    });
  }, [artworkImg, activeFoil, lightAngle, brandTitle, brandSub, monogram]);

  const handleTemplateSelect = (tpl) => {
    setTemplateId(tpl.id);
    setDims(tpl.defaults);
  };

  const handleUploadArtwork = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setArtworkSrc(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleExportSvg = () => {
    if (!isProUnlocked) return openLicenseModal?.();
    const svg = buildPrepressSvg(geo, {
      templateName: activeTemplate.name,
      brandTitle,
      foilLabel: activeFoil.name,
    });
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    triggerDownload(blob, `V10_PrePress_Dieline_${activeTemplate.id}_${dims.w}x${dims.h}x${dims.d}mm.svg`);
    setExportStatus('Exported separated Pre-Press .SVG (Bleed / Cut / Fold / Glue layers).');
  };

  const handleExport4KBoard = () => {
    if (!isProUnlocked) return openLicenseModal?.();
    const board = document.createElement('canvas');
    board.width = 3840;
    board.height = 2160;
    const ctx = board.getContext('2d');

    ctx.fillStyle = '#07090F';
    ctx.fillRect(0, 0, 3840, 2160);

    // Top White-Label Header Band
    const accent = brand.enabled && brand.accentColor ? brand.accentColor : '#D4AF37';
    ctx.fillStyle = '#0C101B';
    ctx.fillRect(0, 0, 3840, 210);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 206, 3840, 4);

    ctx.fillStyle = accent;
    ctx.font = '800 30px Inter, system-ui, sans-serif';
    ctx.fillText(
      (brand.enabled && brand.agencyName ? brand.agencyName : 'V10 PACKAGING PRE-PRESS STUDIO').toUpperCase(),
      96,
      82
    );
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 54px Inter, system-ui, sans-serif';
    ctx.fillText(`${activeTemplate.name.toUpperCase()} — ${brandTitle.toUpperCase()}`, 96, 154);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '700 28px monospace';
    ctx.fillText(
      `FLAT: ${geo.flatWidthMm}×${geo.flatHeightMm}mm  |  BLEED: ${dims.bleed}mm  |  CALIPER: ${dims.caliper}mm`,
      3744,
      102
    );
    ctx.fillStyle = accent;
    ctx.fillText(`FINISH: ${activeFoil.name.toUpperCase()}`, 3744, 152);
    ctx.textAlign = 'left';

    // Left panel: Hi-res 2D Die-line schematic
    const leftCanvas = document.createElement('canvas');
    leftCanvas.width = 2320;
    leftCanvas.height = 1520;
    drawDielineCanvas(leftCanvas.getContext('2d'), 2320, 1520, geo, {
      artworkImg,
      artworkOpacity,
      showBleed,
      showDimensions,
      showLabels,
      foilPreset: activeFoil,
      brandTitle,
      brandSub,
    });
    ctx.drawImage(leftCanvas, 96, 280);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 3;
    ctx.strokeRect(96, 280, 2320, 1520);

    // Right panel: Foil / Spot-UV finish hero proof
    const rightCanvas = document.createElement('canvas');
    rightCanvas.width = 1240;
    rightCanvas.height = 1520;
    drawFoilSweepCanvas(rightCanvas.getContext('2d'), 1240, 1520, {
      artworkImg,
      foilPreset: activeFoil,
      lightAngle: 48,
      brandTitle,
      brandSub,
      monogram,
    });
    ctx.drawImage(rightCanvas, 2504, 280);
    ctx.strokeRect(2504, 280, 1240, 1520);

    // Bottom Spec Legend Strip
    ctx.fillStyle = '#0D121F';
    ctx.fillRect(96, 1850, 3648, 220);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.strokeRect(96, 1850, 3648, 220);

    const legendItems = [
      { color: '#F43F5E', label: 'CUT LINE (SOLID)', val: `${dims.w} × ${dims.h} × ${dims.d} mm` },
      { color: '#38BDF8', label: 'FOLD / CREASE (DASHED)', val: `Board Caliper ${dims.caliper} mm` },
      { color: '#10B981', label: 'OUTER BLEED', val: `${dims.bleed} mm Uniform All-Sides` },
      { color: '#F59E0B', label: 'GLUE FLAP', val: activeTemplate.boardSpec },
      { color: accent, label: 'METALLIC FOIL / UV', val: activeFoil.name },
    ];
    legendItems.forEach((item, idx) => {
      const lx = 140 + idx * 715;
      ctx.fillStyle = item.color;
      ctx.fillRect(lx, 1906, 26, 26);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '800 22px Inter, system-ui, sans-serif';
      ctx.fillText(item.label, lx + 42, 1928);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 28px Inter, system-ui, sans-serif';
      ctx.fillText(item.val, lx, 1995);
    });

    board.toBlob((blob) => {
      if (blob) {
        triggerDownload(blob, `V10_4K_Packaging_Board_${activeTemplate.id}.png`);
        setExportStatus('Exported 3840×2160 4K Packaging Presentation Board PNG.');
      }
    }, 'image/png');
  };

  const handleExportPdf = async () => {
    if (!isProUnlocked) return openLicenseModal?.();
    const pdf = new VectorPdfBuilder({ bgHex: '#ffffff' });
    const logoJpeg = brand.enabled && brand.logoDataUrl ? await imageUrlToPdfJpeg(brand.logoDataUrl, 160, 160) : null;
    const dielineJpeg = dielineCanvasRef.current
      ? await imageUrlToPdfJpeg(dielineCanvasRef.current.toDataURL('image/jpeg', 0.92), 920, 560)
      : null;
    const foilJpeg = foilCanvasRef.current
      ? await imageUrlToPdfJpeg(foilCanvasRef.current.toDataURL('image/jpeg', 0.92), 540, 560)
      : null;

    drawAgencyPdfHeader(pdf, brand, {
      title: 'PACKAGING DIE-LINE & FOIL PRE-PRESS SPEC',
      subtitle: `${activeTemplate.name} · ${activeFoil.short}`,
      docRef: `V10-DIE-${Date.now().toString().slice(-6)}`,
      logoJpeg,
      isProUnlocked,
    });

    // Engineering summary cards
    pdf.rect(40, 112, 515, 70, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.7 });
    pdf.text('STRUCTURAL TEMPLATE', 52, 130, { size: 8, font: 'F2', color: '#64748b' });
    pdf.text(activeTemplate.name, 52, 146, { size: 11, font: 'F2', color: '#0f172a' });
    pdf.text(`Stock: ${activeTemplate.boardSpec}`, 52, 164, { size: 8.5, font: 'F1', color: '#475569' });

    pdf.text('DIMENSIONS (W x H x D)', 260, 130, { size: 8, font: 'F2', color: '#64748b' });
    pdf.text(`${dims.w} x ${dims.h} x ${dims.d} mm`, 260, 146, { size: 11, font: 'F2', color: '#0f172a' });
    pdf.text(`Bleed: ${dims.bleed}mm | Caliper: ${dims.caliper}mm`, 260, 164, { size: 8.5, font: 'F1', color: '#475569' });

    pdf.text('FLAT SHEET SIZE', 430, 130, { size: 8, font: 'F2', color: '#64748b' });
    pdf.text(`${geo.flatWidthMm} x ${geo.flatHeightMm} mm`, 430, 146, { size: 11, font: 'F2', color: '#0f172a' });
    pdf.text(`Finish: ${activeFoil.short}`, 430, 164, { size: 8.5, font: 'F1', color: '#b45309' });

    if (dielineJpeg) {
      pdf.text('1. PARAMETRIC 2D PRE-PRESS VECTOR DIE-LINE (CUT / FOLD / BLEED / GLUE)', 40, 204, {
        size: 9.5,
        font: 'F2',
        color: '#0f172a',
      });
      pdf.addJpegImage(dielineJpeg, 40, 214, 515, 290);
    }

    if (foilJpeg) {
      pdf.text('2. METALLIC FOIL / SPOT-UV SURFACE PROOF & PRESS LEGEND', 40, 526, {
        size: 9.5,
        font: 'F2',
        color: '#0f172a',
      });
      pdf.addJpegImage(foilJpeg, 40, 536, 220, 220);
    }

    // Press Production Notes right of foil image
    const rx = 278;
    pdf.rect(rx, 536, 277, 220, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.7 });
    pdf.text('PRE-PRESS PRODUCTION CHECKLIST', rx + 14, 558, { size: 9.5, font: 'F2', color: '#0f172a' });
    const rows = [
      ['Cut Lines (Red #F43F5E)', '1pt overprint spot stroke — Die-Cut Blade'],
      ['Crease / Fold (Cyan #38BDF8)', 'Dashed crease rule compensated for caliper'],
      ['Outer Bleed (Green #10B981)', `${dims.bleed}mm minimum bleed on all trim edges`],
      ['Glue Flap (Amber #F59E0B)', 'Keep varnish & foil 100% free of glue zone'],
      ['Foil / Spot-UV Layer', `${activeFoil.name} — separate vector spot plate`],
      ['Brand Stamping Copy', `${brandTitle} / ${brandSub}`],
    ];
    let ry = 580;
    rows.forEach(([k, v]) => {
      pdf.text(k, rx + 14, ry, { size: 8, font: 'F2', color: '#1e293b' });
      pdf.text(v, rx + 14, ry + 11, { size: 7.5, font: 'F1', color: '#475569' });
      ry += 28;
    });

    triggerDownload(pdf.buildBlob(), `V10_Packaging_Dieline_Spec_${activeTemplate.id}.pdf`);
    setExportStatus('Exported Vector Packaging Die-Line & Foil Pre-Press PDF.');
  };

  return (
    <div className="flex-1 bg-[#07090f] text-zinc-100 p-4 sm:p-6">
      <div className="max-w-[1640px] mx-auto space-y-5">
        <WhiteLabelAgencyBar
          brand={brand}
          onChange={setBrand}
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
        />

        {/* Template Selector Strip */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5">
          {PACKAGING_TEMPLATES.map((tpl) => {
            const active = tpl.id === templateId;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleTemplateSelect(tpl)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-br from-amber-500/20 to-emerald-500/10 border-amber-400 text-white shadow-lg'
                    : 'bg-[#0d111a] border-white/10 text-zinc-300 hover:border-white/25'
                }`}
              >
                <div className="text-[9px] font-black uppercase tracking-widest text-amber-300">
                  {tpl.category}
                </div>
                <div className="text-xs font-black mt-1 leading-snug">{tpl.name}</div>
                <div className="text-[10px] text-zinc-400 mt-1 font-mono">
                  {tpl.defaults.w}×{tpl.defaults.h}×{tpl.defaults.d}mm
                </div>
              </button>
            );
          })}
        </div>

        {/* Main 3-Column Studio Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left Column: Parametric Controls + Artwork Picker */}
          <div className="xl:col-span-4 space-y-4">
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-300">
                  <Ruler className="w-4 h-4" />
                  <span>Parametric Millimeter Specs</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-300 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-400/30">
                  Flat {geo.flatWidthMm}×{geo.flatHeightMm}mm
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { key: 'w', label: 'Width W (mm)', min: 25, max: 360 },
                  { key: 'h', label: 'Height H (mm)', min: 25, max: 360 },
                  { key: 'd', label: 'Depth D (mm)', min: 15, max: 240 },
                ].map((f) => (
                  <label key={f.key} className="block">
                    <span className="text-[10px] font-bold uppercase text-zinc-400">{f.label}</span>
                    <input
                      type="number"
                      min={f.min}
                      max={f.max}
                      value={dims[f.key]}
                      onChange={(e) => setDims((prev) => ({ ...prev, [f.key]: Number(e.target.value) || f.min }))}
                      className="mt-1 w-full px-2.5 py-2 rounded-xl bg-black/60 border border-white/15 focus:border-amber-400 text-xs font-mono font-bold text-white outline-none"
                    />
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase text-zinc-400 block mb-1.5">Outer Bleed</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[3, 5].map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setDims((prev) => ({ ...prev, bleed: b }))}
                        className={`py-2 rounded-xl text-xs font-black border cursor-pointer ${
                          dims.bleed === b
                            ? 'bg-emerald-400 text-black border-emerald-300'
                            : 'bg-black/50 text-zinc-300 border-white/10'
                        }`}
                      >
                        {b}mm Bleed
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block">
                  <span className="text-[10px] font-bold uppercase text-zinc-400">Board Caliper</span>
                  <select
                    value={dims.caliper}
                    onChange={(e) => setDims((prev) => ({ ...prev, caliper: Number(e.target.value) }))}
                    className="mt-1.5 w-full px-2.5 py-2 rounded-xl bg-black/60 border border-white/15 text-xs font-bold text-white outline-none"
                  >
                    {CALIPER_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Foil & Emboss Identity */}
              <div className="pt-3 border-t border-white/10 space-y-2.5">
                <div className="text-[10px] font-black uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Metallic Foil &amp; Spot-UV Finish</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {FOIL_PRESETS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFoilId(f.id)}
                      className={`px-2.5 py-2 rounded-xl border text-[11px] font-bold flex items-center gap-2 cursor-pointer ${
                        foilId === f.id
                          ? 'bg-white/15 border-amber-400 text-white'
                          : 'bg-black/40 border-white/10 text-zinc-300 hover:bg-white/5'
                      }`}
                    >
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: f.accent }} />
                      <span className="truncate">{f.short}</span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <label className="col-span-2 block">
                    <span className="text-[10px] font-bold uppercase text-zinc-400">Brand Foil Title</span>
                    <input
                      type="text"
                      value={brandTitle}
                      onChange={(e) => setBrandTitle(e.target.value)}
                      className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[10px] font-bold uppercase text-zinc-400">Monogram</span>
                    <input
                      type="text"
                      maxLength={3}
                      value={monogram}
                      onChange={(e) => setMonogram(e.target.value)}
                      className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs font-bold uppercase text-white outline-none"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-[10px] font-bold uppercase text-zinc-400">Subtitle / Net Volume</span>
                  <input
                    type="text"
                    value={brandSub}
                    onChange={(e) => setBrandSub(e.target.value)}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white outline-none"
                  />
                </label>
              </div>
            </div>

            {/* Artwork Drop-In & V10 Asset Library */}
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-zinc-200 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-emerald-400" />
                  <span>Hero Panel Artwork</span>
                </span>
                <input
                  ref={uploadInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadArtwork}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => uploadInputRef.current?.click()}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-400 text-emerald-200 hover:text-black border border-emerald-400/40 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                >
                  <Upload className="w-3 h-3" />
                  <span>Upload Art</span>
                </button>
              </div>

              <label className="block">
                <div className="flex justify-between text-[10px] text-zinc-400 font-bold uppercase">
                  <span>Artwork Opacity on Substrate</span>
                  <span>{Math.round(artworkOpacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.15}
                  max={1}
                  step={0.05}
                  value={artworkOpacity}
                  onChange={(e) => setArtworkOpacity(Number(e.target.value))}
                  className="w-full accent-amber-400 mt-1"
                />
              </label>

              <V10AssetPicker
                title="Drop-In V10 Luxury Surfaces"
                selectedSrc={artworkSrc}
                onSelect={(item) => setArtworkSrc(item.src)}
                pageSize={6}
                columns={3}
                compact
              />
            </div>
          </div>

          {/* Right 8 Columns: 2D Vector Die-Line Canvas + 24K Foil Light Sweep Simulator + Exports */}
          <div className="xl:col-span-8 space-y-5">
            {/* 2D Vector Die-Line Canvas */}
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] overflow-hidden">
              <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 bg-black/30">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-rose-400" />
                  <span className="text-xs font-black uppercase tracking-wider text-white">
                    2D Pre-Press Vector Die-Line Schematic
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold">
                  <span className="inline-flex items-center gap-1 text-rose-300"><span className="w-2.5 h-0.5 bg-rose-500 inline-block" /> Cut</span>
                  <span className="inline-flex items-center gap-1 text-sky-300"><span className="w-2.5 h-0.5 bg-sky-400 inline-block" /> Fold/Crease</span>
                  <span className="inline-flex items-center gap-1 text-emerald-300"><span className="w-2.5 h-0.5 bg-emerald-400 inline-block" /> {dims.bleed}mm Bleed</span>
                  <span className="inline-flex items-center gap-1 text-amber-300"><span className="w-2.5 h-2.5 bg-amber-500/40 border border-amber-400 inline-block" /> Glue</span>
                  <button type="button" onClick={() => setShowBleed((v) => !v)} className={`px-2 py-0.5 rounded border cursor-pointer ${showBleed ? 'border-emerald-400/50 text-emerald-300' : 'border-white/10 text-zinc-500'}`}>Bleed</button>
                  <button type="button" onClick={() => setShowDimensions((v) => !v)} className={`px-2 py-0.5 rounded border cursor-pointer ${showDimensions ? 'border-sky-400/50 text-sky-300' : 'border-white/10 text-zinc-500'}`}>mm Specs</button>
                  <button type="button" onClick={() => setShowLabels((v) => !v)} className={`px-2 py-0.5 rounded border cursor-pointer ${showLabels ? 'border-amber-400/50 text-amber-300' : 'border-white/10 text-zinc-500'}`}>Labels</button>
                </div>
              </div>
              <div className="p-3 bg-[#06080e]">
                <canvas
                  ref={dielineCanvasRef}
                  width={1160}
                  height={620}
                  className="w-full h-auto rounded-xl border border-white/10"
                />
              </div>
            </div>

            {/* Bottom Split: Foil Light Sweep Simulator + Commercial Exports */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 rounded-2xl border border-amber-400/30 bg-[#0d111a] overflow-hidden">
                <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 bg-black/30">
                  <div className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    <span>{activeFoil.name} &amp; Spot-UV Light Sweep</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAutoSweep((v) => !v)}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[10px] font-black uppercase text-white flex items-center gap-1 cursor-pointer"
                  >
                    {autoSweep ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    <span>{autoSweep ? 'Pause Light' : 'Sweep Light'}</span>
                  </button>
                </div>
                <div className="p-3 bg-[#06080e] space-y-2.5">
                  <canvas
                    ref={foilCanvasRef}
                    width={640}
                    height={460}
                    className="w-full h-auto rounded-xl border border-white/10"
                  />
                  <div className="flex items-center gap-3 px-1">
                    <span className="text-[10px] font-bold uppercase text-zinc-400 shrink-0">Specular Angle</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={lightAngle}
                      onChange={(e) => {
                        setAutoSweep(false);
                        setLightAngle(Number(e.target.value));
                      }}
                      className="flex-1 accent-amber-400"
                    />
                    <span className="text-[10px] font-mono text-amber-300 w-9 text-right">{lightAngle}°</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#0d111a] p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="text-xs font-black uppercase tracking-wider text-emerald-300">
                    Press-Ready Commercial Exports
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Export print-house separated vector die-lines, multi-layer pre-press spec sheets, or 4K client presentation boards — 100% locally in your browser.
                  </p>

                  <div className="rounded-xl bg-black/40 border border-white/10 p-3 space-y-1.5 text-[11px]">
                    <div className="flex justify-between"><span className="text-zinc-400">Stock Spec:</span><span className="font-bold text-white text-right">{activeTemplate.boardSpec}</span></div>
                    <div className="flex justify-between"><span className="text-zinc-400">Flat Sheet:</span><span className="font-mono font-bold text-emerald-300">{geo.flatWidthMm} × {geo.flatHeightMm} mm</span></div>
                    <div className="flex justify-between"><span className="text-zinc-400">With Bleed:</span><span className="font-mono font-bold text-amber-300">{(geo.flatWidthMm + dims.bleed * 2).toFixed(1)} × {(geo.flatHeightMm + dims.bleed * 2).toFixed(1)} mm</span></div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={handleExportPdf}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Export Vector Die-Line PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportSvg}
                    className="w-full py-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-400 text-emerald-200 hover:text-black border border-emerald-400/50 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <FileCode2 className="w-4 h-4" />
                    <span>Export Separated Pre-Press .SVG</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExport4KBoard}
                    className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-amber-300" />
                    <span>Export 4K Presentation Board (3840×2160)</span>
                  </button>

                  {exportStatus && (
                    <div className="text-[11px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 rounded-xl px-3 py-2">
                      {exportStatus}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
