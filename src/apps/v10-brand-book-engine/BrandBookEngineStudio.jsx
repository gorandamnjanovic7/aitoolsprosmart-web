import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Aperture, BookOpen, Check, CheckCircle2, Code2, Copy, Crown, Download,
  FileJson, FileText, Layers, Lock, Mail, Palette, RefreshCw, Search,
  ShieldCheck, Sliders, Sparkles, Unlock, Zap
} from 'lucide-react';
import {
  DEFAULT_AGENCY_BRAND,
  WhiteLabelAgencyBar,
} from '../shared/WhiteLabelAgencyBar';
import { triggerDownload } from '../shared/vectorPdf';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import { COMMERCIAL_PROMPTS_VAULT, PROMPT_CATEGORIES } from './commercialPromptsVault';
import {
  AI_MODELS,
  ASPECT_RATIOS,
  B2B_CONCIERGE_EMAIL,
  BRAND_DNA_PRESETS,
  CAMERA_BODIES,
  HARMONY_RULES,
  LENS_SPECS,
  LIGHTING_RIGS,
  SURFACE_MATERIALS,
  buildBespokeBriefMailto,
  buildBrandColorNarrative,
  buildPromptsJsonExport,
  buildPromptsTxtExport,
  buildStandaloneClientHtml,
  compilePromptVault,
  exportBrandBookPdf,
  hexToColorInfo,
  normalizeHex,
} from './brandBookEngine';

const BATCH_OPTIONS = [
  { id: 10, label: '10' },
  { id: 20, label: '20' },
  { id: 50, label: '50' },
  { id: 70, label: 'All 70' },
];

function copyToClipboard(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
  } catch {
    /* ignore clipboard fallback errors */
  }
  document.body.removeChild(ta);
}

export default function BrandBookEngineStudio({
  isProUnlocked: propProUnlocked,
  isAdmin: propIsAdmin,
  openLicenseModal,
  openCheckoutForProduct,
}) {
  const localEntitlement = useV10AppEntitlement('brand-book-engine');
  const isProUnlocked =
    typeof propProUnlocked === 'boolean' ? propProUnlocked : Boolean(localEntitlement?.pro);
  const isAdmin =
    typeof propIsAdmin === 'boolean' ? propIsAdmin : Boolean(localEntitlement?.isAdmin);

  const [agencyBrand, setAgencyBrand] = useState(DEFAULT_AGENCY_BRAND);
  const [activePresetId, setActivePresetId] = useState(BRAND_DNA_PRESETS[0].id);
  const [brandDna, setBrandDna] = useState(() => ({
    ...BRAND_DNA_PRESETS[0],
    swatches: BRAND_DNA_PRESETS[0].swatches.map((s) => ({ ...s })),
  }));

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [batchLimit, setBatchLimit] = useState(70);
  const [viewMode, setViewMode] = useState('compiled'); // 'compiled' | 'master'

  // Permanent copied status per prompt ID (value = copy count so re-copy works anytime)
  const [copiedCounts, setCopiedCounts] = useState({});
  const [recentFlashId, setRecentFlashId] = useState(null);
  const [exportNotice, setExportNotice] = useState('');
  const [pdfBusy, setPdfBusy] = useState(false);

  const bespokeSectionRef = useRef(null);

  const flashNotice = useCallback((msg) => {
    setExportNotice(msg);
    setTimeout(() => {
      setExportNotice((prev) => (prev === msg ? '' : prev));
    }, 4200);
  }, []);

  const applyPreset = useCallback((preset) => {
    setActivePresetId(preset.id);
    setBrandDna({
      ...preset,
      swatches: preset.swatches.map((s) => ({ ...s })),
    });
    flashNotice(`Loaded "${preset.name}" Brand DNA preset across all 70 prompts.`);
  }, [flashNotice]);

  const updateDna = useCallback((patch) => {
    setBrandDna((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateSwatch = useCallback((index, patch) => {
    setBrandDna((prev) => {
      const next = prev.swatches.map((sw, idx) => (idx === index ? { ...sw, ...patch } : sw));
      return { ...prev, swatches: next };
    });
  }, []);

  const swatchInfos = useMemo(
    () => (brandDna.swatches || []).map((s) => hexToColorInfo(s.hex, s.role)),
    [brandDna.swatches]
  );

  const colorNarrative = useMemo(
    () => buildBrandColorNarrative(brandDna.swatches),
    [brandDna.swatches]
  );

  // Compile all 70 commercial prompts deterministically
  const allCompiledPrompts = useMemo(
    () => compilePromptVault(brandDna, COMMERCIAL_PROMPTS_VAULT),
    [brandDna]
  );

  const filteredPrompts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allCompiledPrompts.filter((shot) => {
      if (activeCategory !== 'all' && shot.categoryId !== activeCategory) return false;
      if (!q) return true;
      const hay = `${shot.code} ${shot.title} ${shot.shotType} ${shot.categoryLabel} ${shot.compiledPrompt} ${shot.basePrompt}`.toLowerCase();
      return hay.includes(q);
    });
  }, [allCompiledPrompts, activeCategory, searchQuery]);

  const visiblePrompts = useMemo(
    () => filteredPrompts.slice(0, batchLimit),
    [filteredPrompts, batchLimit]
  );

  const totalCopiedUnique = useMemo(
    () => Object.keys(copiedCounts).length,
    [copiedCounts]
  );

  const activeModelMeta = useMemo(
    () => AI_MODELS.find((m) => m.id === brandDna.modelTarget) || AI_MODELS[0],
    [brandDna.modelTarget]
  );

  const handleCopyPrompt = useCallback(async (shot) => {
    const textToCopy = viewMode === 'master' ? shot.basePrompt : shot.compiledPrompt;
    await copyToClipboard(textToCopy);
    setCopiedCounts((prev) => ({
      ...prev,
      [shot.id]: (prev[shot.id] || 0) + 1,
    }));
    setRecentFlashId(shot.id);
    setTimeout(() => {
      setRecentFlashId((cur) => (cur === shot.id ? null : cur));
    }, 1500);
  }, [viewMode]);

  const handleCopyBatch = useCallback(async () => {
    if (!visiblePrompts.length) return;
    const content = buildPromptsTxtExport(visiblePrompts, brandDna, agencyBrand, { isProUnlocked });
    await copyToClipboard(content);
    setCopiedCounts((prev) => {
      const next = { ...prev };
      visiblePrompts.forEach((p) => {
        next[p.id] = (next[p.id] || 0) + 1;
      });
      return next;
    });
    flashNotice(`Copied ${visiblePrompts.length} compiled commercial prompts to clipboard.`);
  }, [visiblePrompts, brandDna, agencyBrand, isProUnlocked, flashNotice]);

  const getSlug = () =>
    (brandDna.clientBrand || 'v10-brand')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'v10-brand';

  const handleDownloadTxt = useCallback(() => {
    const exportList = visiblePrompts.length ? visiblePrompts : allCompiledPrompts;
    const txt = buildPromptsTxtExport(exportList, brandDna, agencyBrand, { isProUnlocked });
    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    triggerDownload(blob, `${getSlug()}-${exportList.length}-prompts-${brandDna.modelTarget}.txt`);
    flashNotice(`Downloaded .TXT pack (${exportList.length} prompts · ${activeModelMeta.label}).`);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visiblePrompts, allCompiledPrompts, brandDna, agencyBrand, isProUnlocked, activeModelMeta.label, flashNotice]);

  const handleDownloadJson = useCallback(() => {
    const exportList = visiblePrompts.length ? visiblePrompts : allCompiledPrompts;
    const json = buildPromptsJsonExport(exportList, brandDna, agencyBrand, { isProUnlocked });
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    triggerDownload(blob, `${getSlug()}-brand-dna-${exportList.length}-vault.json`);
    flashNotice(`Downloaded structured .JSON Brand DNA Vault (${exportList.length} prompts).`);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visiblePrompts, allCompiledPrompts, brandDna, agencyBrand, isProUnlocked, flashNotice]);

  const handleExportStandaloneHtml = useCallback(() => {
    const html = buildStandaloneClientHtml(brandDna, agencyBrand, { isProUnlocked });
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const suffix = isProUnlocked ? '70-prompt-client-engine' : 'demo-5-prompt-preview';
    triggerDownload(blob, `${getSlug()}-${suffix}.html`);
    flashNotice(
      isProUnlocked
        ? `Exported standalone White-Label Client .HTML Prompt Engine (all 70 locked prompts).`
        : `Exported Demo .HTML Preview (5 prompts). Unlock Pro / White-Label for all 70 prompts unwatermarked.`
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brandDna, agencyBrand, isProUnlocked, flashNotice]);

  const handleExportPdf = useCallback(async () => {
    if (pdfBusy) return;
    setPdfBusy(true);
    try {
      const exportList = visiblePrompts.length ? visiblePrompts : allCompiledPrompts;
      await exportBrandBookPdf({
        brandDna,
        agencyBrand,
        compiledPrompts: exportList,
        isProUnlocked,
      });
      flashNotice(
        isProUnlocked
          ? `Exported Executive AI Brand Visual Bible PDF (${exportList.length} prompts, White-Label).`
          : `Exported Demo AI Brand Bible PDF (first 10 prompts). Unlock Pro for all 70 prompts.`
      );
    } finally {
      setPdfBusy(false);
    }
  }, [pdfBusy, visiblePrompts, allCompiledPrompts, brandDna, agencyBrand, isProUnlocked, flashNotice]);

  // Wire 48h Turnkey Bespoke AI Brand Engine ($590 / $1,490) cleanly to V8SecureCheckout
  const handleCommissionBespoke = useCallback(
    (mode = 'multi') => {
      if (!openCheckoutForProduct) {
        openLicenseModal?.();
        return;
      }
      const company = agencyBrand?.enabled && agencyBrand?.agencyName
        ? agencyBrand.agencyName
        : brandDna.clientBrand || '';

      if (mode === 'single') {
        openCheckoutForProduct({
          paketId: 'v10-bespoke-brand-engine-590',
          productName: `48h Turnkey Bespoke AI Brand Engine — Single Brand (${brandDna.clientBrand || 'Custom Client'})`,
          price: 590,
          licenseTier: 'enterprise',
          disableExclusiveBuyout: true,
          productCategory: 'software_studio',
          buyerCompany: company,
          zipLink: '',
        });
        return;
      }
      if (mode === 'agency') {
        openCheckoutForProduct({
          paketId: 'v10-bespoke-brand-engine-1490',
          productName: `48h Non-Exclusive Agency White-Label AI Engine System (${agencyBrand?.agencyName || 'Agency Edition'})`,
          price: 1490,
          licenseTier: 'whitelabel',
          disableExclusiveBuyout: true,
          productCategory: 'software_studio',
          buyerCompany: company,
          zipLink: '',
        });
        return;
      }

      // Multi-tier V8SecureCheckout modal offering both $590 Single Brand & $1,490 Non-Exclusive Agency White-Label
      openCheckoutForProduct({
        paketId: 'v10-bespoke-brand-engine-590',
        productName: '48h Turnkey Bespoke AI Brand Engine',
        price: 590,
        licenseTier: 'enterprise',
        disableExclusiveBuyout: true,
        productCategory: 'software_studio',
        buyerCompany: company,
        zipLink: '',
        availableTiers: [
          {
            id: 'bespoke-single-590',
            name: '48h Custom Brand Engine — Single Brand',
            desc: 'Locked 50,000-Combination .HTML Generator + 150MP Calibration Visuals · 1 Client Brand',
            price: 590,
            isMonthly: false,
          },
          {
            id: 'bespoke-agency-1490',
            name: '48h Non-Exclusive Agency White-Label & Source System',
            desc: 'Rebrand & self-host for client campaigns · Creator retains IP on aitoolsprosmart.com · No raw source resale',
            price: 1490,
            isMonthly: false,
          },
        ],
      });
    },
    [openCheckoutForProduct, openLicenseModal, agencyBrand, brandDna.clientBrand]
  );

  const briefMailtoHref = useMemo(
    () => buildBespokeBriefMailto(brandDna, agencyBrand),
    [brandDna, agencyBrand]
  );

  return (
    <div className="flex-1 w-full bg-[#07090e] text-zinc-100">
      <div className="max-w-[1620px] mx-auto px-3 sm:px-5 lg:px-6 py-4 sm:py-6 flex flex-col gap-5">
        {/* White-Label Agency Bar */}
        <WhiteLabelAgencyBar
          brand={agencyBrand}
          onChange={setAgencyBrand}
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
        />

        {/* Executive Obsidian & Champagne-Gold Studio Command Bar */}
        <section className="rounded-3xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#0e121b] via-[#0a0d14] to-[#13100a] p-4 sm:p-6 shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/45 text-[#F3E5AB] text-[10px] font-black uppercase tracking-[0.18em]">
                  <Sparkles className="w-3 h-3 text-[#D4AF37]" />
                  STUDIO #21 · 70-PROMPT COMMERCIAL ENGLISH VAULT
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-black uppercase tracking-wider">
                  <ShieldCheck className="w-3 h-3" />
                  100% IP-SAFE · ZERO TEXT / LOGOS
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-zinc-300 text-[10px] font-bold uppercase tracking-wider">
                  {activeModelMeta.label}
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-white">
                Custom AI Brand Book &amp; Prompt Engine Architect
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 max-w-3xl leading-relaxed">
                Lock a client’s visual identity — HEX-to-material color descriptors, Camera × Lens optical signature, lighting rig, surface textures, and strict IP-safe guardrails — across all{' '}
                <strong className="text-[#F3E5AB]">70 Commercial Master Prompts</strong>, then export a standalone locked Client <code className="text-[#F3E5AB]">.HTML</code> Generator, Executive Vector Brand Bible PDF, or <code className="text-[#F3E5AB]">.TXT / .JSON</code> vault.
              </p>
            </div>

            {/* Primary Deliverable Export Deck */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleExportStandaloneHtml}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#e5c35c] to-[#C5A059] hover:brightness-110 text-black font-black text-[11px] uppercase tracking-wider shadow-[0_10px_30px_rgba(212,175,55,0.28)] transition-all cursor-pointer"
              >
                <Code2 className="w-4 h-4" />
                <span>{isProUnlocked ? 'Export Client .HTML Engine (70)' : 'Export Demo .HTML (5)'}</span>
              </button>

              <button
                type="button"
                disabled={pdfBusy}
                onClick={handleExportPdf}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-[#D4AF37]/40 text-[#F3E5AB] font-black text-[11px] uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-60"
              >
                <BookOpen className="w-4 h-4 text-[#D4AF37]" />
                <span>{pdfBusy ? 'Building PDF...' : 'Export Brand Bible PDF'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadTxt}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-zinc-200 font-bold text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-amber-300" />
                <span>.TXT ({visiblePrompts.length})</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-zinc-200 font-bold text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
              >
                <FileJson className="w-3.5 h-3.5 text-sky-300" />
                <span>.JSON ({visiblePrompts.length})</span>
              </button>

              <button
                type="button"
                onClick={() => bespokeSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/45 text-emerald-200 font-black text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 text-emerald-400" />
                <span>48h Bespoke ($590/$1,490)</span>
              </button>
            </div>
          </div>

          {/* Live Status / KPI Strip */}
          <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2.5">
            <div className="rounded-xl bg-black/45 border border-white/10 px-3 py-2">
              <div className="text-[9.5px] font-black uppercase tracking-widest text-zinc-400">Client Identity</div>
              <div className="text-xs font-black text-white truncate mt-0.5">{brandDna.clientBrand || 'Custom Client'}</div>
            </div>
            <div className="rounded-xl bg-black/45 border border-white/10 px-3 py-2">
              <div className="text-[9.5px] font-black uppercase tracking-widest text-zinc-400">Commercial Vault</div>
              <div className="text-xs font-black text-[#F3E5AB] mt-0.5">
                {visiblePrompts.length} Shown · 70 Master Shots
              </div>
            </div>
            <div className="rounded-xl bg-black/45 border border-white/10 px-3 py-2">
              <div className="text-[9.5px] font-black uppercase tracking-widest text-zinc-400">Optical DNA Lock</div>
              <div className={`text-xs font-black mt-0.5 flex items-center gap-1.5 ${brandDna.brandDnaLock ? 'text-emerald-300' : 'text-amber-300'}`}>
                {brandDna.brandDnaLock ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                <span>{brandDna.brandDnaLock ? 'Unified Brand Lock ON' : 'Native Shot Optics'}</span>
              </div>
            </div>
            <div className="rounded-xl bg-black/45 border border-white/10 px-3 py-2">
              <div className="text-[9.5px] font-black uppercase tracking-widest text-zinc-400">Copied Progress</div>
              <div className="text-xs font-black text-emerald-300 mt-0.5">
                {totalCopiedUnique} / 70 Copied
              </div>
            </div>
            <div className="rounded-xl bg-black/45 border border-white/10 px-3 py-2 col-span-2 sm:col-span-4 lg:col-span-1">
              <div className="text-[9.5px] font-black uppercase tracking-widest text-zinc-400">Deliverable Tier</div>
              <div className="text-xs font-black mt-0.5 flex items-center justify-between gap-2">
                <span className={isProUnlocked ? 'text-emerald-300' : 'text-amber-300'}>
                  {isAdmin ? 'Admin Full White-Label' : isProUnlocked ? 'Pro White-Label Active' : 'Interactive Demo Mode'}
                </span>
                {!isProUnlocked && (
                  <button
                    type="button"
                    onClick={openLicenseModal}
                    className="text-[9.5px] underline text-[#F3E5AB] hover:text-white cursor-pointer"
                  >
                    Unlock
                  </button>
                )}
              </div>
            </div>
          </div>

          {exportNotice && (
            <div className="mt-3 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{exportNotice}</span>
            </div>
          )}
        </section>

        {/* Main 2-Column Architect + 70-Prompt Vault Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-[410px_minmax(0,1fr)] gap-5 items-start">
          {/* LEFT COLUMN: BRAND VISUAL DNA ARCHITECT */}
          <aside className="flex flex-col gap-4 xl:sticky xl:top-20">
            {/* 1. 6 Luxury Brand DNA Presets */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                  <h2 className="text-xs font-black uppercase tracking-[0.16em] text-white">
                    1. Brand Visual DNA Presets (6)
                  </h2>
                </div>
                <span className="text-[10px] font-bold text-zinc-400">1-Click Load</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-2">
                {BRAND_DNA_PRESETS.map((preset) => {
                  const active = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className={`text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        active
                          ? 'bg-[#1a150a] border-[#D4AF37]/75 shadow-[0_0_20px_rgba(212,175,55,0.12)]'
                          : 'bg-black/35 border-white/10 hover:border-white/25 hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className={`text-xs font-black truncate ${active ? 'text-[#F3E5AB]' : 'text-zinc-100'}`}>
                          {preset.name}
                        </div>
                        <div className="text-[10px] text-zinc-400 truncate mt-0.5">
                          {preset.clientBrand} · {preset.cameraBody}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {preset.swatches.map((s, idx) => (
                          <span
                            key={idx}
                            className="w-3.5 h-3.5 rounded-full border border-white/25"
                            style={{ backgroundColor: s.hex }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Client Profile & Locked HEX-to-Material Palette */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4 flex flex-col gap-3.5">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#D4AF37]" />
                <h2 className="text-xs font-black uppercase tracking-[0.16em] text-white">
                  2. Client Brand &amp; HEX-to-Material Palette
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Client Brand Name</span>
                  <input
                    type="text"
                    value={brandDna.clientBrand}
                    onChange={(e) => updateDna({ clientBrand: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 focus:border-[#D4AF37] text-xs font-bold text-white outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Brand Mandate / Tagline</span>
                  <input
                    type="text"
                    value={brandDna.tagline}
                    onChange={(e) => updateDna({ tagline: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 focus:border-[#D4AF37] text-xs text-zinc-200 outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Color Harmony Rule</span>
                  <select
                    value={brandDna.harmonyRule}
                    onChange={(e) => updateDna({ harmonyRule: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-[#090c12] border border-white/10 focus:border-[#D4AF37] text-xs text-zinc-100 outline-none"
                  >
                    {HARMONY_RULES.map((hr) => (
                      <option key={hr.id} value={hr.id}>{hr.label}</option>
                    ))}
                  </select>
                </label>
              </div>

              {/* 4 Editable Swatches with Auto-Translated Material Descriptors */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  <span>4 Locked Brand Swatches</span>
                  <span className="text-emerald-400">Zero #HEX in Prompts</span>
                </div>
                {brandDna.swatches.map((sw, idx) => {
                  const info = swatchInfos[idx];
                  return (
                    <div
                      key={idx}
                      className="rounded-xl bg-black/45 border border-white/10 p-2.5 flex flex-col gap-1.5"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={normalizeHex(sw.hex)}
                          onChange={(e) => updateSwatch(idx, { hex: e.target.value.toUpperCase() })}
                          aria-label={`Pick color for ${sw.role}`}
                          className="w-8 h-8 rounded-lg bg-transparent border border-white/20 cursor-pointer shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-[10px] font-black uppercase tracking-wider text-[#F3E5AB]">
                            {sw.role}
                          </div>
                          <div className="text-[10px] text-zinc-400 truncate">
                            {info.rgbString} · {info.cmykString}
                          </div>
                        </div>
                        <input
                          type="text"
                          value={sw.hex}
                          onChange={(e) => updateSwatch(idx, { hex: e.target.value })}
                          onBlur={(e) => updateSwatch(idx, { hex: normalizeHex(e.target.value) })}
                          className="w-20 px-2 py-1 rounded-lg bg-[#090c12] border border-white/15 text-[11px] font-mono text-white text-center uppercase outline-none focus:border-[#D4AF37]"
                        />
                      </div>
                      <div className="text-[10.5px] text-emerald-300/95 bg-emerald-500/10 border border-emerald-400/20 rounded-lg px-2 py-1 leading-snug">
                        <span className="text-zinc-400 font-bold mr-1">Material Light:</span>
                        {info.materialDescriptor}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-xl bg-[#090c12] border border-[#D4AF37]/25 p-2.5 text-[10.5px] text-zinc-300 leading-relaxed">
                <div className="text-[9.5px] font-black uppercase tracking-widest text-[#D4AF37] mb-1">
                  Compiled Color Narrative (Injected Into Prompts)
                </div>
                {colorNarrative}
              </div>
            </div>

            {/* 3. Optical Signature, Lighting Rig, Model Target & Strict IP-Safe Guardrail */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4 flex flex-col gap-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Aperture className="w-4 h-4 text-[#D4AF37]" />
                  <h2 className="text-xs font-black uppercase tracking-[0.16em] text-white">
                    3. Optical Lock &amp; AI Syntax
                  </h2>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(brandDna.brandDnaLock)}
                  onClick={() => updateDna({ brandDnaLock: !brandDna.brandDnaLock })}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border transition-colors cursor-pointer ${
                    brandDna.brandDnaLock
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : 'bg-white/5 border-white/15 text-zinc-300'
                  }`}
                >
                  {brandDna.brandDnaLock ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                  <span>{brandDna.brandDnaLock ? 'DNA Lock ON' : 'Native Optics'}</span>
                </button>
              </div>

              <p className="text-[11px] text-zinc-400 leading-snug">
                {brandDna.brandDnaLock
                  ? 'DNA Lock ON unifies all 70 commercial prompts under your client’s locked Camera × Lens, Lighting Rig, and Surface Materials.'
                  : 'Native Optics mode preserves each prompt’s original Phase One / Hasselblad optical spec while applying your brand color harmony and model syntax.'}
              </p>

              {/* AI Model Target */}
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1.5">
                  Target AI Engine Syntax
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-2 gap-1.5">
                  {AI_MODELS.map((m) => {
                    const active = brandDna.modelTarget === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => updateDna({ modelTarget: m.id })}
                        className={`px-2.5 py-2 rounded-xl border text-[11px] font-black transition-all cursor-pointer text-left ${
                          active
                            ? 'bg-[#D4AF37] text-black border-[#D4AF37]'
                            : 'bg-black/40 text-zinc-200 border-white/10 hover:border-white/25'
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-1.5 text-[10px] text-zinc-400">{activeModelMeta.syntaxNote}</div>
              </div>

              {/* Aspect Ratio Selector */}
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1.5">
                  Master Aspect Ratio
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ASPECT_RATIOS.map((ar) => {
                    const active = brandDna.aspectRatio === ar.id;
                    return (
                      <button
                        key={ar.id}
                        type="button"
                        title={ar.description}
                        onClick={() => updateDna({ aspectRatio: ar.id })}
                        className={`px-2.5 py-1.5 rounded-lg border text-[10.5px] font-black uppercase tracking-wider cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#F3E5AB] text-black border-[#F3E5AB]'
                            : 'bg-black/40 text-zinc-300 border-white/10 hover:border-white/25'
                        }`}
                      >
                        {ar.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Camera, Lens, Lighting, Surfaces */}
              <div className={`space-y-2.5 transition-opacity ${brandDna.brandDnaLock ? 'opacity-100' : 'opacity-60'}`}>
                <label className="block">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Locked Camera Body</span>
                  <select
                    value={brandDna.cameraBody}
                    onChange={(e) => updateDna({ cameraBody: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-[#090c12] border border-white/10 focus:border-[#D4AF37] text-xs text-zinc-100 outline-none"
                  >
                    {CAMERA_BODIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Locked Lens Signature</span>
                  <select
                    value={brandDna.lensSpec}
                    onChange={(e) => updateDna({ lensSpec: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-[#090c12] border border-white/10 focus:border-[#D4AF37] text-xs text-zinc-100 outline-none"
                  >
                    {LENS_SPECS.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Locked Lighting Rig</span>
                  <select
                    value={brandDna.lightingRig}
                    onChange={(e) => updateDna({ lightingRig: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-[#090c12] border border-white/10 focus:border-[#D4AF37] text-xs text-zinc-100 outline-none"
                  >
                    {LIGHTING_RIGS.map((rig) => (
                      <option key={rig} value={rig}>{rig}</option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Locked Surface Materials</span>
                  <select
                    value={brandDna.surfaceMaterials}
                    onChange={(e) => updateDna({ surfaceMaterials: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-[#090c12] border border-white/10 focus:border-[#D4AF37] text-xs text-zinc-100 outline-none"
                  >
                    {SURFACE_MATERIALS.map((mat) => (
                      <option key={mat} value={mat}>{mat}</option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Extra Custom Negatives */}
              <label className="block">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Additional Brand Negative Exclusions
                </span>
                <input
                  type="text"
                  value={brandDna.extraNegatives || ''}
                  onChange={(e) => updateDna({ extraNegatives: e.target.value })}
                  placeholder="e.g., plastic reflections, cluttered props, harsh neon"
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 focus:border-[#D4AF37] text-xs text-zinc-200 outline-none"
                />
              </label>

              {/* Strict IP-Safe Guardrail Toggle (Locked ON by Default) */}
              <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/[0.08] p-3 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-emerald-300">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Strict IP-Safe Guardrail</span>
                  </div>
                  <p className="text-[10.5px] text-zinc-300 leading-snug">
                    Enforces zero text, zero letters, zero numbers, zero logos, zero watermarks, zero third-party trademarks &amp; zero biometric faces across all 70 outputs.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(brandDna.ipSafeGuardrail)}
                  onClick={() => updateDna({ ipSafeGuardrail: !brandDna.ipSafeGuardrail })}
                  className={`relative w-11 h-6 rounded-full border transition-colors shrink-0 cursor-pointer mt-0.5 ${
                    brandDna.ipSafeGuardrail
                      ? 'bg-emerald-500/40 border-emerald-400'
                      : 'bg-white/10 border-white/20'
                  }`}
                >
                  <span
                    className={`block w-4 h-4 rounded-full transition-transform ${
                      brandDna.ipSafeGuardrail ? 'translate-x-5 bg-emerald-300' : 'translate-x-1 bg-zinc-400'
                    }`}
                  />
                </button>
              </div>
            </div>
          </aside>

          {/* RIGHT COLUMN: 70-PROMPT COMMERCIAL MASTER VAULT */}
          <section className="flex flex-col gap-4 min-w-0">
            {/* Category Filter Tabs Across All 7 Verticals */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4 flex flex-col gap-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#D4AF37]" />
                  <h2 className="text-xs sm:text-sm font-black uppercase tracking-[0.14em] text-white">
                    70-Prompt Commercial Master Vault
                  </h2>
                </div>
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="text-zinc-400">
                    Showing <strong className="text-white">{visiblePrompts.length}</strong> of{' '}
                    <strong className="text-[#F3E5AB]">{filteredPrompts.length}</strong> matching shots
                  </span>
                </div>
              </div>

              {/* 7 Vertical Category Tabs + All 70 */}
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Commercial Prompt Verticals">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === 'all'}
                  onClick={() => setActiveCategory('all')}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider border transition-all cursor-pointer ${
                    activeCategory === 'all'
                      ? 'bg-[#D4AF37] text-black border-[#D4AF37]'
                      : 'bg-black/40 text-zinc-300 border-white/10 hover:border-white/25 hover:text-white'
                  }`}
                >
                  All 70
                </button>
                {PROMPT_CATEGORIES.map((cat) => {
                  const active = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveCategory(cat.id)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#D4AF37] text-black border-[#D4AF37] font-black'
                          : 'bg-black/40 text-zinc-300 border-white/10 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {cat.shortLabel} ({cat.count})
                    </button>
                  );
                })}
              </div>

              {/* Search, Batch Selector & View Mode Toolbar */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search all 70 prompts (e.g., tourbillon, travertine, flacon, superyacht, titanium, caliper)..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/55 border border-white/15 focus:border-[#D4AF37] text-xs text-white placeholder:text-zinc-500 outline-none"
                  />
                </div>

                {/* Batch Count Selector: 10 / 20 / 50 / All 70 */}
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-black/50 border border-white/10">
                  <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400 px-2">Batch:</span>
                  {BATCH_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setBatchLimit(opt.id)}
                      className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black transition-colors cursor-pointer ${
                        batchLimit === opt.id
                          ? 'bg-[#D4AF37] text-black'
                          : 'text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Compiled vs Original Verbatim Master Toggle */}
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-black/50 border border-white/10">
                  <button
                    type="button"
                    onClick={() => setViewMode('compiled')}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black transition-colors cursor-pointer ${
                      viewMode === 'compiled'
                        ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Compiled DNA
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('master')}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black transition-colors cursor-pointer ${
                      viewMode === 'master'
                        ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Master Verbatim
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleCopyBatch}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-[10.5px] font-black uppercase tracking-wider text-white cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Copy Batch ({visiblePrompts.length})</span>
                </button>

                {totalCopiedUnique > 0 && (
                  <button
                    type="button"
                    onClick={() => setCopiedCounts({})}
                    title="Reset copied status badges"
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Reset ({totalCopiedUnique})</span>
                  </button>
                )}
              </div>
            </div>

            {/* Active Category Description Banner */}
            {activeCategory !== 'all' && (
              <div className="rounded-xl border border-[#D4AF37]/25 bg-[#12100a] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#F3E5AB]">
                  {PROMPT_CATEGORIES.find((c) => c.id === activeCategory)?.label} (Shots{' '}
                  {PROMPT_CATEGORIES.find((c) => c.id === activeCategory)?.range})
                </span>
                <span className="text-zinc-400">
                  {PROMPT_CATEGORIES.find((c) => c.id === activeCategory)?.description}
                </span>
              </div>
            )}

            {/* Prompt Cards Grid */}
            {visiblePrompts.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-12 text-center">
                <Sliders className="w-8 h-8 text-zinc-600 mx-auto mb-3" />
                <div className="text-sm font-bold text-white">No commercial prompts match &ldquo;{searchQuery}&rdquo;</div>
                <p className="text-xs text-zinc-400 mt-1">
                  Try clearing your search or switching back to &ldquo;All 70&rdquo; categories.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('all');
                  }}
                  className="mt-4 px-4 py-2 rounded-xl bg-[#D4AF37] text-black text-xs font-black uppercase tracking-wider cursor-pointer"
                >
                  Show All 70 Prompts
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 2xl:grid-cols-2 gap-3.5">
                {visiblePrompts.map((shot) => {
                  const copyCount = copiedCounts[shot.id] || 0;
                  const isCopied = copyCount > 0;
                  const isFlashing = recentFlashId === shot.id;
                  const displayPrompt = viewMode === 'master' ? shot.basePrompt : shot.compiledPrompt;

                  return (
                    <article
                      key={shot.id}
                      className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                        isCopied
                          ? 'bg-[#0b1313] border-emerald-500/35'
                          : 'bg-[#0d1119] border-white/10 hover:border-[#D4AF37]/40'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2 py-0.5 rounded-md bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#F3E5AB] text-[10.5px] font-black font-mono">
                                #{shot.code}
                              </span>
                              <h3 className="text-sm font-black text-white leading-snug">
                                {shot.title}
                              </h3>
                            </div>
                            <div className="text-[10.5px] text-zinc-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <span>{shot.categoryLabel}</span>
                              <span>·</span>
                              <span className="text-zinc-300 font-semibold">{shot.shotType}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-bold text-zinc-300 font-mono">
                              {shot.effectiveAspect}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-bold text-[#F3E5AB]">
                              {viewMode === 'master' ? 'Master' : activeModelMeta.shortLabel}
                            </span>
                          </div>
                        </div>

                        <div className="rounded-xl bg-[#07090e] border border-white/10 p-3 font-mono text-[11.5px] leading-relaxed text-zinc-200 whitespace-pre-wrap break-words select-all">
                          {displayPrompt}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-2">
                          {isCopied ? (
                            <span
                              data-copied-badge="true"
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[10px] font-black uppercase tracking-wider"
                            >
                              <Check className="w-3 h-3" />
                              <span>{isFlashing ? 'Copied!' : copyCount > 1 ? `Copied ×${copyCount}` : 'Copied'}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                              <ShieldCheck className="w-3 h-3 text-emerald-500/70" />
                              IP-Safe Ready
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopyPrompt(shot)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                            isFlashing
                              ? 'bg-emerald-400 text-black'
                              : isCopied
                              ? 'bg-white/10 hover:bg-[#D4AF37] text-zinc-100 hover:text-black border border-white/15'
                              : 'bg-[#D4AF37] hover:bg-[#e5c35c] text-black'
                          }`}
                        >
                          {isFlashing ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{isFlashing ? 'Copied' : isCopied ? 'Copy Again' : 'Copy Prompt'}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* EMBEDDED HIGH-TICKET B2B SERVICE OFFER: 48H TURNKEY BESPOKE AI BRAND ENGINE ($590 / $1,490) */}
        <section
          ref={bespokeSectionRef}
          aria-label="48h Turnkey Bespoke AI Brand Engine Service Offer"
          className="mt-2 rounded-3xl border border-[#D4AF37]/45 bg-gradient-to-br from-[#120f08] via-[#0b0e15] to-[#0a1314] p-5 sm:p-7 shadow-[0_28px_90px_rgba(0,0,0,0.75)]"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-white/10">
            <div className="space-y-2 max-w-3xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#F3E5AB] text-[10px] font-black uppercase tracking-[0.2em]">
                <Crown className="w-3.5 h-3.5 text-[#D4AF37]" />
                DONE-FOR-YOU ENTERPRISE B2B SERVICE · 48-HOUR SLA
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                48h Turnkey Bespoke AI Brand Engine{' '}
                <span className="text-[#D4AF37]">($590 / $1,490)</span>
              </h2>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                Need a custom-engineered, client-locked <strong className="text-white">50,000-combination standalone <code>.HTML</code> AI Prompt Generator</strong> +{' '}
                <strong className="text-[#F3E5AB]">150MP optical calibration visuals</strong> built from your client’s real brand guidelines, SKU photography, and typography guardrails? Our senior engineering desk builds and delivers your turnkey system within 48 hours.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => handleCommissionBespoke('multi')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#ebd074] to-[#C5A059] hover:brightness-110 text-black font-black text-xs uppercase tracking-wider shadow-[0_12px_36px_rgba(212,175,55,0.35)] transition-all cursor-pointer"
              >
                <Zap className="w-4 h-4" />
                <span>Commission 48h Bespoke Engine ($590 / $1,490)</span>
              </button>

              <a
                href={briefMailtoHref}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-black text-xs uppercase tracking-wider transition-colors"
              >
                <Mail className="w-4 h-4 text-[#D4AF37]" />
                <span>Send Custom Brand Brief</span>
              </a>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Tier 1: $590 Single Brand */}
            <div className="rounded-2xl border border-white/15 bg-black/45 p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-[0.18em] text-[#D4AF37]">
                      Single Brand Turnkey Build
                    </div>
                    <h3 className="text-lg sm:text-xl font-black text-white mt-1">
                      48h Custom Brand Engine — Single Brand
                    </h3>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-3xl font-black text-white">$590</div>
                    <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold">One-Time · 48h Delivery</div>
                  </div>
                </div>

                <ul className="space-y-2 text-xs text-zinc-300">
                  {[
                    'Custom-engineered 50,000-combination standalone locked .HTML prompt generator for 1 brand',
                    'Exact client palette translated into natural photographic material & lighting descriptors',
                    '150MP medium-format calibration reference visuals + Executive Vector Brand Bible PDF',
                    'Multi-model syntax switcher (Midjourney v7, Mystic 2.5, Flux Prose, SDXL, GPT Image) + IP-safe lock',
                  ].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleCommissionBespoke('single')}
                  className="flex-1 min-w-[200px] py-3 px-4 rounded-xl bg-[#D4AF37] hover:bg-[#e5c35c] text-black font-black text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Commission Single Brand · $590</span>
                </button>
                <a
                  href={buildBespokeBriefMailto(brandDna, agencyBrand, '$590 Single Brand 48h Engine')}
                  className="py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-zinc-200 font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  Email Brief
                </a>
              </div>
            </div>

            {/* Tier 2: $1,490 Multi-Client Agency License */}
            <div className="rounded-2xl border border-emerald-400/40 bg-gradient-to-br from-emerald-950/35 via-black/50 to-[#141008] p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-400">
                      Non-Exclusive Agency White-Label &amp; Source License
                    </div>
                    <h3 className="text-lg sm:text-xl font-black text-white mt-1">
                      48h Agency Multi-Brand White-Label System
                    </h3>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-3xl font-black text-emerald-300">$1,490</div>
                    <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold">One-Time · Non-Exclusive Agency</div>
                  </div>
                </div>

                <ul className="space-y-2 text-xs text-zinc-200">
                  {[
                    'Multi-client 50,000-combination locked .HTML generator system branded 100% under your agency',
                    'Non-exclusive agency white-label license — rebrand & self-host for client campaigns; creator retains full IP on aitoolsprosmart.com (raw source resale prohibited)',
                    'Bespoke 150MP calibration visual matrix across your agency’s core luxury verticals delivered within 48h',
                    `Direct senior engineering concierge & custom taxonomy calibration via ${B2B_CONCIERGE_EMAIL}`,
                  ].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleCommissionBespoke('agency')}
                  className="flex-1 min-w-[200px] py-3 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <Crown className="w-4 h-4" />
                  <span>Commission Agency Multi-Brand · $1,490</span>
                </button>
                <a
                  href={buildBespokeBriefMailto(brandDna, agencyBrand, '$1,490 Agency Multi-Brand 48h System')}
                  className="py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-zinc-200 font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  Email Brief
                </a>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400">
            <span>
              Direct B2B Concierge &amp; Pro-Forma Invoicing:{' '}
              <a href={briefMailtoHref} className="text-[#F3E5AB] font-bold hover:underline">
                {B2B_CONCIERGE_EMAIL}
              </a>
            </span>
            <span>Pre-fills your active Brand DNA ({brandDna.clientBrand || 'Current Client'}) automatically in your brief.</span>
          </div>
        </section>
      </div>
    </div>
  );
}
