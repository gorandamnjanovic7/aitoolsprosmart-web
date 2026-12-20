import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check, CheckCircle2, Code2, Crown, FileJson, FileText, FolderOpen,
  Grid, Loader2, Palette, ShieldCheck, Sparkles, SunMedium, Target, Type, Upload, XCircle
} from 'lucide-react';
import {
  BRAND_APPLICATIONS,
  ETCH_MODES,
  TYPOGRAPHY_PAIRINGS,
  buildCssDesignTokens,
  buildMonogramSvgDataUrl,
  contrastRatio,
  generateBrandBookVectorPdf,
  hexToRgb,
  nearestPantoneCode,
  pickClientDarkHex,
  pickClientGoldAccentHex,
  rgbToCmyk,
  sampleSurfaceCenterLuminance,
  wcagBadge,
} from './brandBookEngine';
import { triggerDownload } from '../shared/vectorPdf';
import { V10AssetPicker, V10StockMasterBadge } from '../shared/V10AssetLibrary';

const BRAND_SURFACE_GROUPS = [
  { id: 'glassPlaques', label: 'Glass Plaques', keys: ['glassPlaques'] },
  { id: 'walls', label: 'Corporate Walls', keys: ['walls'] },
  { id: 'hospitalityWalls', label: 'Hospitality & Lounges', keys: ['hospitalityWalls'] },
  { id: 'urbanDisplays', label: 'Facades & Totems', keys: ['urbanDisplays'] },
  { id: 'billboards', label: 'Billboards', keys: ['billboards'] },
];

const BRAND_SURFACE_BLOCKED_RE =
  /\b(laptop|macbook|ipad|tablet|iphone|smartphone|phone|monitor|desktop|ultrawide|device|saas|device\s*screen|desktop\s*screen|tablet\s*screen|phone\s*screen|triple-screen|workspace\s*trio|collection\s*of\s*images|scenic\s*nature|surreal\s*worlds|mythic\s*landscapes|before[ -]?after|filled|populated|ui\/ux\s*design)\b/i;

function isCleanBrandSurface(item) {
  if (!item || !item.src) return false;
  if (!item.label || !String(item.label).trim()) return false;
  if (item.isCleanBlank !== true) return false;
  const hay = `${item.label || ''} ${item.bundle || ''} ${item.bundleCategory || ''} ${item.category || ''} ${item.src || ''}`;
  if (BRAND_SURFACE_BLOCKED_RE.test(hay)) return false;
  return true;
}

const DEFAULT_SWATCHES = [
  { id: 's1', name: 'Obsidian Ink', role: 'Primary Ground', hex: '#0B0D12' },
  { id: 's2', name: '18K Aurelia Gold', role: 'Signature Accent', hex: '#D4AF37' },
  { id: 's3', name: 'Brushed Titanium', role: 'Surface / Frame', hex: '#1E242E' },
  { id: 's4', name: 'Monaco Emerald', role: 'Status / Action', hex: '#10B981' },
  { id: 's5', name: 'Gallery Ivory', role: 'Editorial Light', hex: '#F5F2EB' },
];

export default function BrandBookStudio({ isProUnlocked, openLicenseModal }) {
  const logoInputRef = useRef(null);
  const jsonInputRef = useRef(null);

  const [brandName, setBrandName] = useState('AURELIA HOROLOGIE');
  const [tagline, setTagline] = useState('Swiss Architectural Timepieces & Sovereign Craftsmanship');
  const [mission, setMission] = useState(
    'To engineer ultra-limited mechanical instruments that unite architectural titanium geometry, generational horological accuracy, and understated European luxury.'
  );
  const [story, setStory] = useState(
    'Founded in Geneva, Aurelia Horologie operates by private allocation only. Every touchpoint—from boardroom plaques and flagship marble signage to digital client dossiers—adheres strictly to our obsidian, brushed-titanium, and 18K gold identity system.'
  );
  const [voicePillars, setVoicePillars] = useState([
    'Architectural Precision',
    'Understated Sovereign Authority',
    'Tactile Material Mastery',
    'Zero-Compromise Provenance',
  ]);

  const [logoMode, setLogoMode] = useState('monogram'); // 'monogram' | 'upload'
  const [customLogoUrl, setCustomLogoUrl] = useState('');
  const [monogramText, setMonogramText] = useState('AH');
  const [crestShape, setCrestShape] = useState('diamond');
  const [swatches, setSwatches] = useState(DEFAULT_SWATCHES);
  const [pairingId, setPairingId] = useState(TYPOGRAPHY_PAIRINGS[0].id);
  const [clearSpaceMult, setClearSpaceMult] = useState(2);
  const [minPrintMm, setMinPrintMm] = useState(18);
  const [minDigitalPx, setMinDigitalPx] = useState(44);
  const [activeTab, setActiveTab] = useState('overview');
  const [applications, setApplications] = useState(BRAND_APPLICATIONS);
  const [activeAppIdx, setActiveAppIdx] = useState(0);
  const [surfaceLumaMap, setSurfaceLumaMap] = useState({});
  const [exportingPdf, setExportingPdf] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    let active = true;
    const uniqueSrcs = [...new Set(applications.map((a) => a.src).filter(Boolean))];
    uniqueSrcs.forEach((src) => {
      if (surfaceLumaMap[src]) return;
      sampleSurfaceCenterLuminance(src).then((metrics) => {
        if (!active) return;
        setSurfaceLumaMap((prev) => (prev[src] ? prev : { ...prev, [src]: metrics }));
      });
    });
    return () => {
      active = false;
    };
  }, [applications, surfaceLumaMap]);

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3400);
  }, []);

  const pairing = useMemo(
    () => TYPOGRAPHY_PAIRINGS.find((p) => p.id === pairingId) || TYPOGRAPHY_PAIRINGS[0],
    [pairingId]
  );

  const clientDarkHex = useMemo(() => pickClientDarkHex(swatches), [swatches]);
  const clientGoldHex = useMemo(() => pickClientGoldAccentHex(swatches), [swatches]);

  const activeLogoUrl = useMemo(() => {
    if (logoMode === 'upload' && customLogoUrl) return customLogoUrl;
    return buildMonogramSvgDataUrl({
      monogram: monogramText,
      shape: crestShape,
      accent: swatches[1]?.hex || '#D4AF37',
      bg: swatches[0]?.hex || '#0B0D12',
    });
  }, [logoMode, customLogoUrl, monogramText, crestShape, swatches]);

  const etchLogoUrls = useMemo(() => {
    if (logoMode === 'upload' && customLogoUrl) {
      return { obsidian: customLogoUrl, frosted: customLogoUrl, gold: customLogoUrl };
    }
    return {
      obsidian: buildMonogramSvgDataUrl({
        monogram: monogramText,
        shape: crestShape,
        accent: clientGoldHex,
        bg: clientDarkHex,
        etchMode: 'obsidian',
      }),
      frosted: buildMonogramSvgDataUrl({
        monogram: monogramText,
        shape: crestShape,
        accent: clientGoldHex,
        bg: clientDarkHex,
        etchMode: 'frosted',
      }),
      gold: buildMonogramSvgDataUrl({
        monogram: monogramText,
        shape: crestShape,
        accent: clientGoldHex,
        bg: clientDarkHex,
        etchMode: 'gold',
      }),
    };
  }, [logoMode, customLogoUrl, monogramText, crestShape, clientDarkHex, clientGoldHex]);

  const setSlotEtchMode = useCallback((slotIdx, mode) => {
    setApplications((prev) =>
      prev.map((app, i) => (i === slotIdx ? { ...app, etchMode: mode } : app))
    );
  }, []);

  const updateSwatch = (id, patch) => {
    setSwatches((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const handleLogoUpload = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCustomLogoUrl(String(reader.result || ''));
      setLogoMode('upload');
      notify(`Loaded custom logo "${file.name}".`);
    };
    reader.readAsDataURL(file);
  };

  const handleExportPdf = async () => {
    if (exportingPdf) return;
    setExportingPdf(true);
    try {
      const blob = await generateBrandBookVectorPdf({
        brandName,
        tagline,
        mission,
        story,
        voicePillars,
        swatches,
        pairing,
        clearSpaceMult,
        minPrintMm,
        minDigitalPx,
        logoDataUrl: activeLogoUrl,
        applications,
        isProUnlocked,
      });
      const slug = brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      triggerDownload(blob, `${slug}-executive-brand-guidelines.pdf`);
      notify('Exported 4-Page Executive Vector Brand Guidelines PDF.');
    } catch (err) {
      notify(`PDF export error: ${err?.message || 'Unknown'}`);
    } finally {
      setExportingPdf(false);
    }
  };

  const handleExportCss = () => {
    const css = buildCssDesignTokens(brandName, swatches, pairing);
    const slug = brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    triggerDownload(new Blob([css], { type: 'text/css' }), `${slug}-design-tokens.css`);
    notify('Exported CSS custom property design tokens.');
  };

  const handleExportTokensJson = () => {
    const tokens = {
      brandName,
      tagline,
      mission,
      story,
      voicePillars,
      monogramText,
      crestShape,
      pairingId,
      clearSpaceMult,
      minPrintMm,
      minDigitalPx,
      swatches: swatches.map((s) => {
        const rgb = hexToRgb(s.hex);
        const cmyk = rgbToCmyk(rgb);
        return { ...s, rgb, cmyk, pantone: nearestPantoneCode(s.hex) };
      }),
    };
    const slug = brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    triggerDownload(new Blob([JSON.stringify(tokens, null, 2)], { type: 'application/json' }), `${slug}-brand-book.json`);
    notify('Exported Brand Book project & design tokens (.json).');
  };

  const handleLoadJson = async (file) => {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.brandName) setBrandName(data.brandName);
      if (data.tagline) setTagline(data.tagline);
      if (data.mission) setMission(data.mission);
      if (data.story) setStory(data.story);
      if (Array.isArray(data.voicePillars)) setVoicePillars(data.voicePillars);
      if (Array.isArray(data.swatches) && data.swatches.length === 5) {
        setSwatches(data.swatches.map(({ id, name, role, hex }) => ({ id, name, role, hex })));
      }
      if (data.monogramText) setMonogramText(data.monogramText);
      if (data.crestShape) setCrestShape(data.crestShape);
      if (data.pairingId) setPairingId(data.pairingId);
      notify(`Loaded Brand Book "${file.name}".`);
    } catch {
      notify('Invalid Brand Book .json file.');
    }
  };

  const primaryHex = swatches[0]?.hex || '#0B0D12';
  const accentHex = swatches[1]?.hex || '#D4AF37';

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0 overflow-x-hidden bg-[#07090e]">
      {/* Left Editor Sidebar */}
      <aside className="w-full lg:w-[370px] xl:w-[400px] shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0b0e16] p-4 flex flex-col gap-4 overflow-y-auto min-w-0">
        {/* Brand Identity & Logo Crest */}
        <div className="space-y-2.5">
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Identity & Monogram Crest
          </div>
          <input
            type="text"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="Brand Name"
            className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs font-black text-white focus:border-amber-400 outline-none"
          />
          <input
            type="text"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Tagline / Subtitle"
            className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-zinc-200 focus:border-amber-400 outline-none"
          />
          <textarea
            rows={2}
            value={mission}
            onChange={(e) => setMission(e.target.value)}
            placeholder="Brand Mission"
            className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-zinc-200 focus:border-amber-400 outline-none resize-none"
          />
          <textarea
            rows={2}
            value={story}
            onChange={(e) => setStory(e.target.value)}
            placeholder="Brand Story"
            className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-zinc-300 focus:border-amber-400 outline-none resize-none"
          />
        </div>

        {/* Logo Mode */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-300">Brand Mark Source</span>
            <div className="flex rounded-lg overflow-hidden border border-white/15">
              <button
                type="button"
                onClick={() => setLogoMode('monogram')}
                className={`px-2 py-1 text-[10px] font-bold cursor-pointer ${logoMode === 'monogram' ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-400'}`}
              >
                Crest
              </button>
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className={`px-2 py-1 text-[10px] font-bold cursor-pointer ${logoMode === 'upload' ? 'bg-emerald-400 text-black' : 'bg-white/5 text-zinc-400'}`}
              >
                Upload
              </button>
            </div>
          </div>

          {logoMode === 'monogram' ? (
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                maxLength={3}
                value={monogramText}
                onChange={(e) => setMonogramText(e.target.value.toUpperCase())}
                placeholder="Initials"
                className="px-3 py-1.5 rounded-xl bg-black/50 border border-white/10 text-xs font-black text-amber-300 tracking-widest uppercase outline-none"
              />
              <select
                value={crestShape}
                onChange={(e) => setCrestShape(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-black/70 border border-white/10 text-xs text-white outline-none"
              >
                <option value="diamond">Diamond Crest</option>
                <option value="hexagon">Hexagon Monolith</option>
                <option value="shield">Heraldic Shield</option>
                <option value="square">Obsidian Tile</option>
              </select>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-emerald-400" /> Replace Client Logo (PNG / SVG)
            </button>
          )}
          <input ref={logoInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleLogoUpload(e.target.files?.[0])} />
        </div>

        {/* 5-Swatch Palette Builder */}
        <div className="space-y-2">
          <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-amber-400" /> 5-Swatch Brand Palette
          </div>
          {swatches.map((s) => (
            <div key={s.id} className="flex items-center gap-2 p-2 rounded-xl bg-white/[0.03] border border-white/10">
              <input
                type="color"
                value={s.hex}
                onChange={(e) => updateSwatch(s.id, { hex: e.target.value })}
                className="w-8 h-8 rounded-lg bg-transparent border border-white/20 cursor-pointer shrink-0"
              />
              <div className="min-w-0 flex-1">
                <input
                  type="text"
                  value={s.name}
                  onChange={(e) => updateSwatch(s.id, { name: e.target.value })}
                  className="w-full bg-transparent text-xs font-bold text-white outline-none"
                />
                <div className="text-[10px] text-zinc-400 font-mono truncate">
                  {s.hex.toUpperCase()} · {nearestPantoneCode(s.hex)}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Typography & Clear-Space */}
        <div className="space-y-2">
          <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5 text-emerald-400" /> Typography & Clear-Space Geometry
          </div>
          {TYPOGRAPHY_PAIRINGS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPairingId(p.id)}
              className={`w-full px-3 py-2 rounded-xl border text-left cursor-pointer ${
                pairingId === p.id ? 'bg-amber-400/15 border-amber-400 text-white' : 'bg-white/[0.02] border-white/10 text-zinc-400'
              }`}
            >
              <div className="text-xs font-bold">{p.name}</div>
              <div className="text-[10px] text-zinc-400 truncate">{p.displayLabel}</div>
            </button>
          ))}
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="rounded-xl bg-white/[0.03] border border-white/10 p-2">
              <div className="text-[9px] uppercase text-zinc-400">Clear-Space</div>
              <div className="flex gap-1 mt-1">
                {[1, 2].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setClearSpaceMult(m)}
                    className={`flex-1 py-1 rounded text-[10px] font-black cursor-pointer ${clearSpaceMult === m ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-300'}`}
                  >
                    {m}x
                  </button>
                ))}
              </div>
            </div>
            <label className="rounded-xl bg-white/[0.03] border border-white/10 p-2">
              <span className="text-[9px] uppercase text-zinc-400 block">Min Print mm</span>
              <input type="number" min={8} max={60} value={minPrintMm} onChange={(e) => setMinPrintMm(Number(e.target.value) || 18)} className="w-full bg-transparent text-xs font-black text-white mt-1 outline-none" />
            </label>
            <label className="rounded-xl bg-white/[0.03] border border-white/10 p-2">
              <span className="text-[9px] uppercase text-zinc-400 block">Min Web px</span>
              <input type="number" min={16} max={128} value={minDigitalPx} onChange={(e) => setMinDigitalPx(Number(e.target.value) || 44)} className="w-full bg-transparent text-xs font-black text-white mt-1 outline-none" />
            </label>
          </div>
        </div>

        {/* Exports */}
        <div className="pt-2 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={exportingPdf}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl cursor-pointer disabled:opacity-60"
          >
            {exportingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            <span>{exportingPdf ? 'Building Vector PDF…' : 'Export Executive Brand Book PDF'}</span>
          </button>

          <div className="grid grid-cols-3 gap-1.5">
            <button type="button" onClick={handleExportCss} className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-zinc-200 flex items-center justify-center gap-1 cursor-pointer">
              <Code2 className="w-3.5 h-3.5 text-emerald-400" /> .CSS
            </button>
            <button type="button" onClick={handleExportTokensJson} className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-zinc-200 flex items-center justify-center gap-1 cursor-pointer">
              <FileJson className="w-3.5 h-3.5 text-amber-400" /> .JSON
            </button>
            <button type="button" onClick={() => jsonInputRef.current?.click()} className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-zinc-200 flex items-center justify-center gap-1 cursor-pointer">
              <FolderOpen className="w-3.5 h-3.5 text-sky-400" /> Load
            </button>
            <input ref={jsonInputRef} type="file" accept="application/json" className="hidden" onChange={(e) => handleLoadJson(e.target.files?.[0])} />
          </div>

          {!isProUnlocked && (
            <button type="button" onClick={openLicenseModal} className="w-full py-2.5 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-300 text-[10.5px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
              <Crown className="w-3.5 h-3.5 shrink-0" />
              <span>Unlock $499 Pro / $1,990 White-Label</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Live Brand Book Specimen Canvas */}
      <section className="flex-1 min-w-0 p-4 sm:p-6 overflow-y-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              ['overview', 'Executive Overview'],
              ['palette', 'Color & WCAG 2.1 Matrix'],
              ['geometry', 'Clear-Space & Do / Don\'t'],
              ['applications', 'Glass Plaques & Walls'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider cursor-pointer ${
                  activeTab === id ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-400 border border-white/10 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-zinc-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" /> Zero-Server Vector PDF & Design Tokens
          </span>
        </div>

        {toast && (
          <div className="px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Executive Hero Card */}
        {(activeTab === 'overview' || activeTab === 'palette') && (
          <div
            className="rounded-3xl border border-white/15 p-6 sm:p-8 relative overflow-hidden"
            style={{ backgroundColor: primaryHex }}
          >
            <div className="absolute top-0 inset-x-0 h-1.5" style={{ backgroundColor: accentHex }} />
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <img
                src={activeLogoUrl}
                alt={`${brandName} Brand Mark`}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-contain bg-black/30 border border-white/15 p-2 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-black uppercase tracking-[0.25em]" style={{ color: accentHex }}>
                  Executive Brand Identity Standard
                </div>
                <h1
                  className="text-2xl sm:text-4xl font-black text-white mt-1 leading-tight"
                  style={{ fontFamily: pairing.displayFont }}
                >
                  {brandName}
                </h1>
                <p className="text-sm text-zinc-300 mt-1" style={{ fontFamily: pairing.bodyFont }}>
                  {tagline}
                </p>
                <p className="text-xs text-zinc-400 mt-3 max-w-3xl leading-relaxed">{mission}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
              {voicePillars.map((pillar, i) => (
                <div key={i} className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                  <div className="text-[10px] font-mono" style={{ color: accentHex }}>PILLAR 0{i + 1}</div>
                  <div className="text-xs font-bold text-white mt-0.5">{pillar}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Palette Specs & WCAG 2.1 Contrast Matrix */}
        {(activeTab === 'overview' || activeTab === 'palette') && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
              {swatches.map((s) => {
                const rgb = hexToRgb(s.hex);
                const cmyk = rgbToCmyk(rgb);
                return (
                  <div key={s.id} className="rounded-2xl border border-white/10 bg-[#0d1119] overflow-hidden">
                    <div className="h-24 w-full border-b border-white/10" style={{ backgroundColor: s.hex }} />
                    <div className="p-3 space-y-1 text-[11px]">
                      <div className="font-black text-white truncate">{s.name}</div>
                      <div className="text-[10px] text-amber-300 uppercase font-bold">{s.role}</div>
                      <div className="font-mono text-[10px] text-zinc-300 pt-1">HEX {s.hex.toUpperCase()}</div>
                      <div className="font-mono text-[10px] text-zinc-400">RGB {rgb.r}, {rgb.g}, {rgb.b}</div>
                      <div className="font-mono text-[10px] text-zinc-400">CMYK {cmyk.c}/{cmyk.m}/{cmyk.y}/{cmyk.k}</div>
                      <div className="text-[10px] text-emerald-300 font-semibold truncate">{nearestPantoneCode(s.hex)}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4 overflow-x-auto">
              <div className="text-xs font-black uppercase tracking-wider text-white mb-3">
                Live WCAG 2.1 AA / AAA Contrast Compliance Matrix
              </div>
              <table className="w-full text-left border-collapse min-w-[540px]">
                <thead>
                  <tr>
                    <th className="p-2 text-[10px] uppercase text-zinc-400 border-b border-white/10">Background \ Text</th>
                    {swatches.map((s) => (
                      <th key={s.id} className="p-2 text-[10px] font-bold text-zinc-300 border-b border-white/10">
                        <span className="inline-block w-2.5 h-2.5 rounded-full mr-1.5 align-middle border border-white/30" style={{ backgroundColor: s.hex }} />
                        {s.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {swatches.map((bg) => (
                    <tr key={bg.id}>
                      <td className="p-2 text-[11px] font-bold text-zinc-200 border-b border-white/5">
                        <span className="inline-block w-2.5 h-2.5 rounded-full mr-1.5 align-middle border border-white/30" style={{ backgroundColor: bg.hex }} />
                        {bg.name}
                      </td>
                      {swatches.map((fg) => {
                        if (bg.id === fg.id) {
                          return <td key={fg.id} className="p-2 text-center text-[10px] text-zinc-600 border-b border-white/5">—</td>;
                        }
                        const ratio = contrastRatio(bg.hex, fg.hex);
                        const badge = wcagBadge(ratio);
                        return (
                          <td key={fg.id} className="p-2 border-b border-white/5">
                            <div
                              className="rounded-lg px-2 py-1.5 text-center border border-white/10"
                              style={{ backgroundColor: bg.hex, color: fg.hex }}
                            >
                              <div className="text-[11px] font-black leading-none">Aa</div>
                              <div className="text-[9px] font-mono mt-1 opacity-90">
                                {ratio.toFixed(1)}:1 · {badge.label}
                              </div>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Clear-Space Geometry & Do / Don't Grid */}
        {(activeTab === 'overview' || activeTab === 'geometry') && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {/* Geometric Clear-Space Visualizer */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <div className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-1.5">
                    <Grid className="w-4 h-4 text-amber-400" /> Geometric Clear-Space ({clearSpaceMult}x X-Height)
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">
                    Protected optical breathing room around primary identity lockup
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-1 rounded bg-amber-400/15 text-amber-300 border border-amber-400/30">
                  Min {minPrintMm}mm / {minDigitalPx}px
                </span>
              </div>

              <div className="rounded-2xl bg-[#07090e] border border-white/10 p-6 flex items-center justify-center relative overflow-hidden">
                <div
                  className="relative border border-dashed border-amber-400/75 bg-amber-400/[0.04] transition-all"
                  style={{ padding: `${clearSpaceMult * 22}px` }}
                >
                  <span className="absolute top-1 left-2 text-[9px] font-mono text-amber-300">{clearSpaceMult}x</span>
                  <span className="absolute bottom-1 right-2 text-[9px] font-mono text-amber-300">{clearSpaceMult}x</span>
                  <div
                    className="flex items-center gap-3 px-4 py-3 rounded-xl border border-white/15"
                    style={{ backgroundColor: primaryHex }}
                  >
                    <img src={activeLogoUrl} alt="Clearspace mark" className="w-12 h-12 object-contain" />
                    <span className="text-base font-black text-white tracking-wider" style={{ fontFamily: pairing.displayFont }}>
                      {brandName}
                    </span>
                  </div>
                </div>
              </div>

              {/* Typography Scale Specimen */}
              <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
                <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">{pairing.name}</div>
                <div className="text-2xl font-bold text-white truncate" style={{ fontFamily: pairing.displayFont }}>
                  H1 · Sovereign Identity System
                </div>
                <div className="text-sm text-zinc-300" style={{ fontFamily: pairing.bodyFont }}>
                  Body · Balanced optical hierarchy calibrated for print brand manuals and 4K digital flagships.
                </div>
              </div>
            </div>

            {/* Automated Logo Do / Don't Grid */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5">
              <div className="text-xs font-black uppercase tracking-wider text-white mb-4">
                Automated Brand Governance — Logo Do & Don&apos;t Specimen
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-emerald-500/40 bg-[#080a0f] p-3 flex flex-col items-center gap-2">
                  <img src={activeLogoUrl} alt="Approved dark" className="w-14 h-14 object-contain" />
                  <span className="text-[10px] font-black text-emerald-400 flex items-center gap-1"><Check className="w-3 h-3" /> DO: Primary Dark</span>
                </div>
                <div className="rounded-xl border border-emerald-500/40 bg-[#f5f2eb] p-3 flex flex-col items-center gap-2">
                  <img src={activeLogoUrl} alt="Approved ivory" className="w-14 h-14 object-contain" />
                  <span className="text-[10px] font-black text-emerald-700 flex items-center gap-1"><Check className="w-3 h-3" /> DO: Ivory Light</span>
                </div>
                <div className="rounded-xl border border-rose-500/40 bg-[#080a0f] p-3 flex flex-col items-center gap-2 overflow-hidden">
                  <img src={activeLogoUrl} alt="Stretched" className="w-14 h-14 object-contain scale-x-150 scale-y-75 opacity-80" />
                  <span className="text-[10px] font-black text-rose-400 flex items-center gap-1"><XCircle className="w-3 h-3" /> DON&apos;T: Stretch</span>
                </div>
                <div className="rounded-xl border border-rose-500/40 bg-[#080a0f] p-3 flex flex-col items-center gap-2">
                  <img src={activeLogoUrl} alt="Rotated" className="w-14 h-14 object-contain rotate-[22deg] opacity-80" />
                  <span className="text-[10px] font-black text-rose-400 flex items-center gap-1"><XCircle className="w-3 h-3" /> DON&apos;T: Tilt</span>
                </div>
                <div className="rounded-xl border border-rose-500/40 bg-gradient-to-br from-fuchsia-600 to-lime-400 p-3 flex flex-col items-center gap-2">
                  <img src={activeLogoUrl} alt="Clash" className="w-14 h-14 object-contain hue-rotate-180" />
                  <span className="text-[10px] font-black text-white bg-black/70 px-1.5 py-0.5 rounded flex items-center gap-1"><XCircle className="w-3 h-3 text-rose-400" /> DON&apos;T: Recolor</span>
                </div>
                <div className="rounded-xl border border-rose-500/40 bg-[#080a0f] p-3 flex flex-col items-center gap-2">
                  <img src={activeLogoUrl} alt="Blur" className="w-14 h-14 object-contain blur-[2px] opacity-40" />
                  <span className="text-[10px] font-black text-rose-400 flex items-center gap-1"><XCircle className="w-3 h-3" /> DON&apos;T: Low Contrast</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Live Brand Application Previews on V10 Glass Plaques & Architectural Walls */}
        {(activeTab === 'overview' || activeTab === 'applications') && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-white">
                  Live Brand Applications — V10 Executive Glass Plaques &amp; Architectural Walls
                </div>
                <div className="text-[11px] text-zinc-400 mt-0.5">
                  Auto-detects center luminance per surface (Obsidian Etch on white glass · 18K Gold Foil on dark walls). Click any slot to target it.
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="group"
                  aria-label="Active Target Slot Selector"
                  data-v10-active-target-bar="true"
                  className="inline-flex items-center gap-1 rounded-xl border border-amber-400/35 bg-amber-500/10 p-1"
                >
                  <span className="px-2 text-[9.5px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
                    <Target className="w-3 h-3 shrink-0" />
                    <span>Active Target:</span>
                  </span>
                  {applications.map((_, idx) => {
                    const isTarget = activeAppIdx === idx;
                    return (
                      <button
                        key={`top-target-${idx}`}
                        type="button"
                        data-v10-slot-target-btn={idx + 1}
                        onClick={() => setActiveAppIdx(idx)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                          isTarget
                            ? 'bg-amber-400 text-black shadow-[0_0_16px_rgba(251,191,36,0.45)]'
                            : 'bg-black/40 text-zinc-300 hover:bg-white/10 hover:text-white border border-white/10'
                        }`}
                      >
                        SLOT #{idx + 1}
                      </button>
                    );
                  })}
                </div>
                <V10StockMasterBadge src={applications[activeAppIdx]?.src} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {applications.map((app, idx) => {
                const isTarget = activeAppIdx === idx;
                const luma = surfaceLumaMap[app.src];
                const lumaPct = luma ? Math.round(luma.avgLum * 100) : null;
                const selectedMode = app.etchMode || 'auto';
                const resolvedEtch =
                  selectedMode === 'auto'
                    ? luma?.recommendedEtch || 'gold'
                    : selectedMode;
                const isLightSurface = resolvedEtch === 'obsidian';
                const isFrosted = resolvedEtch === 'frosted';
                const isUploadedLogo = logoMode === 'upload' && Boolean(customLogoUrl);
                const slotLogoSrc = etchLogoUrls[resolvedEtch] || activeLogoUrl;

                return (
                  <div
                    key={`${app.id}-${idx}`}
                    data-v10-application-slot={idx + 1}
                    data-v10-resolved-etch={resolvedEtch}
                    onClick={() => setActiveAppIdx(idx)}
                    className={`rounded-2xl border bg-[#0d1119] overflow-hidden cursor-pointer transition-all ${
                      isTarget
                        ? 'border-amber-400 ring-2 ring-amber-400/50 shadow-[0_0_28px_rgba(251,191,36,0.2)]'
                        : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <div className="relative aspect-[16/10] bg-black overflow-hidden">
                      <img
                        src={app.src}
                        alt={app.label}
                        crossOrigin={/^https?:\/\//i.test(app.src) ? 'anonymous' : undefined}
                        className="w-full h-full object-cover"
                      />
                      {/* Preserve crystal brightness on white/light plaques; subtle depth scrim only on dark surfaces */}
                      <div
                        className="absolute inset-0 pointer-events-none transition-colors"
                        style={{
                          background: isLightSurface
                            ? 'radial-gradient(circle at 50% 48%, rgba(255,255,255,0.06) 0%, rgba(11,13,18,0.12) 100%)'
                            : isFrosted
                            ? 'rgba(11,13,18,0.1)'
                            : 'rgba(0,0,0,0.22)',
                        }}
                      />

                      {/* Top Card Overlay Row: Active Target Badge + Luminance Telemetry (zero overlap) */}
                      <div className="absolute top-2 inset-x-2 z-10 flex items-center justify-between gap-1.5 pointer-events-none">
                        <span
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[8.5px] font-black uppercase tracking-wider shadow-lg border shrink-0 ${
                            isTarget
                              ? 'bg-amber-400 text-black border-amber-200'
                              : 'bg-black/75 text-zinc-200 border-white/15 backdrop-blur-sm'
                          }`}
                        >
                          {isTarget && <span className="w-1.5 h-1.5 rounded-full bg-black animate-pulse shrink-0" />}
                          <span>{isTarget ? `TARGET · SLOT #${idx + 1}` : `SLOT #${idx + 1}`}</span>
                        </span>

                        {lumaPct !== null && (
                          <span
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[8px] font-mono font-bold uppercase tracking-wider backdrop-blur-sm border shrink-0 ${
                              luma.tone === 'light'
                                ? 'bg-white/85 text-zinc-900 border-zinc-900/20'
                                : 'bg-black/75 text-amber-300 border-amber-400/30'
                            }`}
                          >
                            <SunMedium className="w-2.5 h-2.5 shrink-0" />
                            <span>
                              {luma.tone === 'light' ? 'LIGHT' : luma.tone === 'mid' ? 'MID' : 'DARK'} · L{lumaPct}%
                            </span>
                          </span>
                        )}
                      </div>

                      {/* Contrast-Aware Mounted Brand Crest & Wordmark */}
                      <div
                        className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 pointer-events-none max-w-[88%]"
                        style={{ left: `${app.overlay.xPct}%`, top: `${Math.max(55, app.overlay.yPct)}%` }}
                      >
                        <img
                          src={slotLogoSrc}
                          alt={`${brandName} on ${app.label}`}
                          className="w-14 h-14 sm:w-16 sm:h-16 object-contain transition-all"
                          style={
                            isLightSurface
                              ? {
                                  filter: isUploadedLogo
                                    ? 'brightness(0.14) contrast(1.45) drop-shadow(0 1px 0 rgba(255,255,255,0.8)) drop-shadow(0 4px 10px rgba(11,13,18,0.28))'
                                    : 'drop-shadow(0 1px 0 rgba(255,255,255,0.75)) drop-shadow(0 6px 14px rgba(11,13,18,0.26))',
                                }
                              : isFrosted
                              ? {
                                  filter: 'drop-shadow(0 4px 14px rgba(11,13,18,0.35))',
                                }
                              : {
                                  filter: 'drop-shadow(0 10px 24px rgba(0,0,0,0.92))',
                                }
                          }
                        />
                        <span
                          className="px-3 py-1 rounded-md text-[11px] font-black tracking-[0.2em] uppercase text-center truncate max-w-full transition-all"
                          style={
                            isLightSurface
                              ? {
                                  fontFamily: pairing.displayFont,
                                  color: clientDarkHex,
                                  backgroundColor: 'rgba(255,255,255,0.74)',
                                  border: '1px solid rgba(11,13,18,0.2)',
                                  backdropFilter: 'blur(6px)',
                                  textShadow: '0 1px 0 rgba(255,255,255,0.85)',
                                  boxShadow: '0 4px 14px rgba(11,13,18,0.16), inset 0 1px 0 rgba(255,255,255,0.9)',
                                }
                              : isFrosted
                              ? {
                                  fontFamily: pairing.displayFont,
                                  color: clientDarkHex,
                                  backgroundColor: 'rgba(248,250,252,0.84)',
                                  border: `1px solid ${clientGoldHex}`,
                                  backdropFilter: 'blur(8px)',
                                  boxShadow: '0 6px 18px rgba(0,0,0,0.28)',
                                }
                              : {
                                  fontFamily: pairing.displayFont,
                                  color: clientGoldHex,
                                  backgroundColor: 'rgba(9,11,16,0.68)',
                                  border: '1px solid rgba(212,175,55,0.38)',
                                  backdropFilter: 'blur(6px)',
                                  textShadow: '0 2px 10px rgba(0,0,0,0.85)',
                                  boxShadow: '0 8px 22px rgba(0,0,0,0.65)',
                                }
                          }
                        >
                          {brandName}
                        </span>
                      </div>
                    </div>

                    {/* Card Footer: Title + Per-Slot Etch Mode Switcher */}
                    <div className="px-3.5 py-2.5 space-y-2 border-t border-white/5 bg-[#0b0f17]">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-white truncate" title={app.label}>
                          {app.label}
                        </span>
                        <span
                          className={`text-[9.5px] font-black font-mono shrink-0 uppercase ${
                            isTarget ? 'text-amber-300' : 'text-emerald-400'
                          }`}
                        >
                          {resolvedEtch === 'obsidian'
                            ? 'OBSIDIAN ETCH'
                            : resolvedEtch === 'frosted'
                            ? 'FROSTED ETCH'
                            : '18K GOLD FOIL'}
                        </span>
                      </div>

                      <div
                        className="grid grid-cols-4 gap-1"
                        onClick={(e) => e.stopPropagation()}
                        role="group"
                        aria-label={`Slot ${idx + 1} Etch Mode`}
                      >
                        {ETCH_MODES.map((m) => {
                          const activeMode = selectedMode === m.id;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              title={m.desc}
                              data-v10-slot-etch-btn={`${idx + 1}-${m.id}`}
                              onClick={() => {
                                setActiveAppIdx(idx);
                                setSlotEtchMode(idx, m.id);
                              }}
                              className={`py-1 px-1 rounded-md text-[9px] font-black uppercase tracking-wider border transition-colors cursor-pointer truncate ${
                                activeMode
                                  ? 'bg-amber-400 text-black border-amber-300'
                                  : 'bg-white/[0.04] text-zinc-400 border-white/10 hover:text-white hover:bg-white/10'
                              }`}
                            >
                              {m.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4 space-y-3">
              {/* Synced Target Slot Bar right above gallery thumbnails */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[10px] font-black uppercase tracking-wider">
                    <Target className="w-3.5 h-3.5 shrink-0" />
                    <span>ACTIVE TARGET: SLOT #{activeAppIdx + 1}</span>
                  </span>
                  <span className="text-[11px] text-zinc-300 truncate max-w-[340px]">
                    Click any surface below to mount into <strong className="text-white">Slot #{activeAppIdx + 1}</strong> ({applications[activeAppIdx]?.label})
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {applications.map((slot, idx) => (
                    <button
                      key={`picker-target-${idx}`}
                      type="button"
                      title={`Target Slot #${idx + 1}: ${slot.label}`}
                      onClick={() => setActiveAppIdx(idx)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border transition-colors cursor-pointer ${
                        activeAppIdx === idx
                          ? 'bg-amber-400 text-black border-amber-300'
                          : 'bg-white/[0.04] text-zinc-300 border-white/10 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      Slot #{idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              <V10AssetPicker
                title={`Swap Slot #${activeAppIdx + 1} Surface — Clean Plaques, Architectural Walls, Hospitality & Totems`}
                groups={BRAND_SURFACE_GROUPS}
                itemFilter={isCleanBrandSurface}
                selectedSrc={applications[activeAppIdx]?.src}
                pageSize={24}
                columns={4}
                compact
                showUpsell={false}
                onSelect={(item) => {
                  setApplications((prev) =>
                    prev.map((a, idx) =>
                      idx === activeAppIdx
                        ? { ...a, id: item.id, label: item.label, src: item.src, etchMode: 'auto' }
                        : a
                    )
                  );
                  notify(`Mounted "${item.label}" into Slot #${activeAppIdx + 1} (Auto Contrast Active).`);
                }}
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
