import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity, CheckCircle2, Clipboard, Crown, DollarSign, Eye, EyeOff, FileJson,
  FilePlus2, FileText, FolderOpen, ImagePlus, Loader2, MapPin, Plus, ShieldCheck,
  Sparkles, Trash2, TrendingUp, Upload, X
} from 'lucide-react';
import {
  CURRENCY_OPTIONS,
  SCORE_PILLARS,
  SEVERITIES,
  UX_SAMPLE_SCREENS,
  computeRoiSimulation,
  computeWeightedScore,
  formatMoney,
  generateUxAuditProposalPdf,
  getCurrencyMeta,
} from './uxAuditEngine';
import { triggerDownload } from '../shared/vectorPdf';
import { V10AssetPicker, isAdCampaignCleanScene } from '../shared/V10AssetLibrary';

// Clean luxury visuals ONLY — strictly zero phones, laptops, iPads, monitors, billboards, walls, or plaques.
// Explicit `id: 'all', keys: null` pulls 100% of verified static + live Firestore clean luxury scenes (1,366+).
const UX_CATALOG_GROUPS = [
  { id: 'all', label: 'ALL', keys: null },
  { id: 'architecture', label: 'Architecture & Estates', keys: ['architecture'] },
  { id: 'yachtsAndJets', label: 'Superyachts & Aviation', keys: ['yachtsAndJets'] },
  { id: 'watches', label: 'Haute Horlogerie & Watches', keys: ['watches'] },
  { id: 'automotive', label: 'Supercars & Automotive', keys: ['automotive'] },
  { id: 'culinary', label: 'Michelin Culinary & Hospitality', keys: ['culinary'] },
  { id: 'creativeAndSurreal', label: 'Luxury Hero Concepts', keys: ['creativeAndSurreal'] },
  { id: 'cinemaAndRelics', label: 'Cinema & Relics', keys: ['cinemaAndRelics'] },
  { id: 'nature', label: 'Nature & Botanical', keys: ['nature'] },
];

export default function UxAuditTeardownStudio({ isProUnlocked, openLicenseModal }) {
  const screenInputRef = useRef(null);
  const logoInputRef = useRef(null);
  const jsonInputRef = useRef(null);
  const canvasRef = useRef(null);
  const cardRefs = useRef({});
  const dragStateRef = useRef(null);
  const suppressNextClickRef = useRef(false);

  const [sampleId, setSampleId] = useState(UX_SAMPLE_SCREENS[0].id);
  const [clientName, setClientName] = useState(UX_SAMPLE_SCREENS[0].client);
  const [targetUrl, setTargetUrl] = useState(UX_SAMPLE_SCREENS[0].url);
  const [agencyName, setAgencyName] = useState('Visionary Factory V10 UX Advisory');
  const [agencyLogoSrc, setAgencyLogoSrc] = useState('');
  const [screenSrc, setScreenSrc] = useState(UX_SAMPLE_SCREENS[0].src);
  const [scores, setScores] = useState(UX_SAMPLE_SCREENS[0].scores);
  const [pins, setPins] = useState(UX_SAMPLE_SCREENS[0].pins);
  const [selectedPinId, setSelectedPinId] = useState(UX_SAMPLE_SCREENS[0].pins[0]?.id || '');
  const [draggingPinId, setDraggingPinId] = useState('');
  const [placingPin, setPlacingPin] = useState(false);
  const [showPinsOnPreview, setShowPinsOnPreview] = useState(true);
  const [dropActive, setDropActive] = useState(false);
  const [canvasDropActive, setCanvasDropActive] = useState(false);
  const [userUploads, setUserUploads] = useState([]);

  const [currency, setCurrency] = useState('USD');
  const [roiInputs, setRoiInputs] = useState({
    visitors: 18500,
    currentCrPct: 1.4,
    dealValue: 4800,
    liftRelPct: 32,
    redesignFee: 14500,
  });

  const [exportingPdf, setExportingPdf] = useState(false);
  const [toast, setToast] = useState('');

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3600);
  }, []);

  const currencyMeta = useMemo(() => getCurrencyMeta(currency), [currency]);
  const weighted = useMemo(() => computeWeightedScore(scores), [scores]);
  const roi = useMemo(() => computeRoiSimulation(roiInputs), [roiInputs]);

  const ingestImageFiles = useCallback(
    (fileList, sourceTag = 'Upload') => {
      const files = Array.from(fileList || []).filter((f) => f && /^image\//i.test(f.type));
      if (!files.length) {
        notify('Please drop or paste JPG, PNG, or WebP screenshot images.');
        return;
      }
      const created = files.map((file, idx) => {
        const objectUrl = URL.createObjectURL(file);
        const cleanName = (file.name || `${sourceTag} Screen ${idx + 1}`)
          .replace(/\.[^.]+$/, '')
          .replace(/[_-]+/g, ' ')
          .trim();
        return {
          id: `upload-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          label: cleanName || `${sourceTag} Screen`,
          bundle: sourceTag === 'Clipboard' ? 'Ctrl+V Paste' : 'Client Upload',
          category: 'userUploads',
          src: objectUrl,
          thumb: objectUrl,
        };
      });

      setUserUploads((prev) => [...created, ...prev]);
      setSampleId(created[0].id);
      setScreenSrc(created[0].src);
      if (files.length === 1) {
        notify(`Loaded "${created[0].label}" onto canvas & saved to MY UPLOADS.`);
      } else {
        notify(`Uploaded ${files.length} screens into MY UPLOADS — click any page to switch.`);
      }
    },
    [notify]
  );

  // Global Ctrl+V clipboard screenshot paste anywhere in the studio
  useEffect(() => {
    const onPaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const imageFiles = [];
      for (const item of items) {
        if (item.kind === 'file' && /^image\//i.test(item.type)) {
          const blob = item.getAsFile();
          if (blob) {
            const ext = (blob.type.split('/')[1] || 'png').replace(/[^a-z0-9]/gi, '');
            const namedFile = new File([blob], `Clipboard_Screen_${new Date().toLocaleTimeString('en-GB').replace(/:/g, '-')}.${ext}`, {
              type: blob.type || 'image/png',
            });
            imageFiles.push(namedFile);
          }
        }
      }
      if (imageFiles.length > 0) {
        e.preventDefault();
        ingestImageFiles(imageFiles, 'Clipboard');
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [ingestImageFiles]);

  // Smooth mouse/pointer dragging for numbered UX pins on the canvas
  useEffect(() => {
    const handlePointerMove = (e) => {
      const drag = dragStateRef.current;
      if (!drag || !canvasRef.current) return;
      const dx = Math.abs(e.clientX - drag.startClientX);
      const dy = Math.abs(e.clientY - drag.startClientY);
      if (!drag.moved && dx + dy > 4) {
        drag.moved = true;
        setDraggingPinId(drag.pinId);
      }
      if (!drag.moved) return;
      const rect = canvasRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nextX = Math.max(3, Math.min(97, Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 10));
      const nextY = Math.max(3, Math.min(97, Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 10));
      setPins((prev) => prev.map((p) => (p.id === drag.pinId ? { ...p, x: nextX, y: nextY } : p)));
    };

    const handlePointerUp = () => {
      const drag = dragStateRef.current;
      if (!drag) return;
      if (drag.moved) {
        suppressNextClickRef.current = true;
        setTimeout(() => {
          suppressNextClickRef.current = false;
        }, 80);
      }
      dragStateRef.current = null;
      setDraggingPinId('');
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, []);

  const handleRemoveUpload = useCallback(
    (uploadId) => {
      setUserUploads((prev) => {
        const target = prev.find((u) => u.id === uploadId);
        if (target?.src?.startsWith('blob:')) {
          URL.revokeObjectURL(target.src);
        }
        const remaining = prev.filter((u) => u.id !== uploadId);
        if (target && screenSrc === target.src) {
          if (remaining[0]) {
            setScreenSrc(remaining[0].src);
            setSampleId(remaining[0].id);
          } else {
            setScreenSrc(UX_SAMPLE_SCREENS[0].src);
            setSampleId(UX_SAMPLE_SCREENS[0].id);
          }
        }
        return remaining;
      });
      notify('Removed uploaded screen from MY UPLOADS.');
    },
    [notify, screenSrc]
  );

  const handleAgencyLogoUpload = (file) => {
    if (!file || !/^image\//i.test(file.type)) return;
    if (agencyLogoSrc.startsWith('blob:')) URL.revokeObjectURL(agencyLogoSrc);
    setAgencyLogoSrc(URL.createObjectURL(file));
    notify(`Loaded white-label agency logo "${file.name}".`);
  };

  const applySample = (s) => {
    setSampleId(s.id);
    setClientName(s.client);
    setTargetUrl(s.url);
    setScreenSrc(s.src);
    setScores(s.scores);
    setPins(s.pins);
    setSelectedPinId(s.pins[0]?.id || '');
    setPlacingPin(false);
    notify(`Loaded luxury UX teardown preset: ${s.label}.`);
  };

  const handleStartBlankAudit = () => {
    setSampleId('blank-client-audit');
    setClientName('New Client Website Audit');
    setTargetUrl('https://client-website.com');
    setPins([]);
    setSelectedPinId('');
    setScores([70, 70, 65, 70, 68, 75]);
    setPlacingPin(true);
    notify('Started blank client audit — click anywhere on the screen to drop Pin #1 or upload your screenshot.');
  };

  const scrollToFindingCard = useCallback((pinId) => {
    setSelectedPinId(pinId);
    const el = cardRefs.current[pinId];
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  const addNewPinAt = useCallback(
    (x, y, severity = 'High Impact') => {
      const id = `ux-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const nextNum = pins.length + 1;
      const defaultSev = pins.length === 0 ? 'Critical Friction' : severity;
      const nextPin = {
        id,
        x: Math.max(4, Math.min(96, x)),
        y: Math.max(4, Math.min(96, y)),
        severity: defaultSev,
        title: `UX Finding #${nextNum}`,
        finding: '',
        fix: '',
        liftPct: 12,
      };
      setPins((prev) => [...prev, nextPin]);
      setSelectedPinId(id);
      setShowPinsOnPreview(true);
      setPlacingPin(false);
      notify(`Placed UX Pin #${nextNum} — drag it anywhere on the image or edit card #${nextNum} below.`);
      setTimeout(() => {
        const el = cardRefs.current[id];
        if (el && typeof el.scrollIntoView === 'function') {
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 60);
    },
    [pins.length, notify]
  );

  const handleCanvasClick = (e) => {
    if (suppressNextClickRef.current) return;
    if (!placingPin || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 10;
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 10;
    addNewPinAt(x, y);
  };

  const handleQuickAddFinding = () => {
    const offset = (pins.length * 13) % 56;
    addNewPinAt(22 + offset, 26 + ((pins.length * 17) % 44));
  };

  const handleClearAllPins = () => {
    setPins([]);
    setSelectedPinId('');
    notify('Cleared all UX pins from the canvas.');
  };

  const updatePin = (id, patch) => setPins((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const deletePin = (id) => {
    setPins((prev) => prev.filter((p) => p.id !== id));
    if (selectedPinId === id) setSelectedPinId('');
  };

  const handleExportPdf = async () => {
    if (exportingPdf) return;
    setExportingPdf(true);
    try {
      const blob = await generateUxAuditProposalPdf({
        clientName,
        targetUrl,
        agencyName,
        agencyLogoSrc,
        currency,
        scores,
        weighted,
        pins,
        roiInputs,
        roi,
        screenSrc,
        isProUnlocked,
      });
      const slug = (clientName || 'client-audit').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      triggerDownload(blob, `${slug}-ux-audit-redesign-proposal.pdf`);
      notify('Exported 3-Page White-Label Executive UX Audit & Redesign Proposal Vector PDF.');
    } finally {
      setExportingPdf(false);
    }
  };

  const handleSaveJson = () => {
    const payload = {
      studio: 'v10-ux-audit-studio',
      sampleId,
      clientName,
      targetUrl,
      agencyName,
      currency,
      scores,
      pins,
      roiInputs,
    };
    triggerDownload(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), 'v10-ux-audit-teardown.json');
    notify('Saved UX Audit project (.json).');
  };

  const handleLoadJson = async (file) => {
    if (!file) return;
    try {
      const d = JSON.parse(await file.text());
      if (typeof d.clientName === 'string') setClientName(d.clientName);
      if (typeof d.targetUrl === 'string') setTargetUrl(d.targetUrl);
      if (typeof d.agencyName === 'string') setAgencyName(d.agencyName);
      if (d.currency && CURRENCY_OPTIONS.some((c) => c.code === d.currency)) setCurrency(d.currency);
      if (Array.isArray(d.scores) && d.scores.length === 6) setScores(d.scores);
      if (Array.isArray(d.pins)) setPins(d.pins);
      if (d.roiInputs) setRoiInputs(d.roiInputs);
      notify(`Loaded UX Audit "${file.name}".`);
    } catch {
      notify('Invalid UX Audit .json file.');
    }
  };

  const severityStyles = (sev) => {
    if (sev === 'Critical Friction') return 'bg-rose-500 text-white border-rose-950';
    if (sev === 'High Impact') return 'bg-amber-400 text-black border-amber-950';
    return 'bg-emerald-400 text-black border-emerald-950';
  };

  const severityLabelShort = (sev) => {
    if (sev === 'Critical Friction') return 'Critical Blocker';
    if (sev === 'High Impact') return 'High-Impact Leak';
    return 'Quick Win';
  };

  const updateRoiField = (field, rawVal) => {
    setRoiInputs((r) => ({
      ...r,
      [field]: rawVal === '' ? '' : Number(rawVal),
    }));
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0 overflow-x-hidden bg-[#07090e]">
      {/* Hidden global file inputs */}
      <input
        ref={screenInputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) ingestImageFiles(e.target.files, 'Upload');
          e.target.value = '';
        }}
      />
      <input
        ref={logoInputRef}
        type="file"
        accept="image/png,image/svg+xml,image/webp,image/jpeg"
        className="hidden"
        onChange={(e) => {
          handleAgencyLogoUpload(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* Left Audit & Scorecard Sidebar */}
      <aside className="w-full lg:w-[390px] xl:w-[420px] shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0b0e16] p-4 flex flex-col gap-4 overflow-y-auto min-w-0">
        {/* 1. TOP PROMINENT CLIENT UPLOAD & WHITE-LABEL BRANDING ZONE */}
        <div className="rounded-2xl border border-emerald-400/35 bg-gradient-to-b from-emerald-500/[0.08] to-white/[0.02] p-3.5 space-y-3 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[10px] font-black uppercase tracking-widest text-emerald-300 flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5" /> Upload Your Website / UI Screenshot / Design
            </div>
            <span className="px-1.5 py-0.5 rounded bg-emerald-400/15 border border-emerald-400/35 text-[9px] font-mono font-bold text-emerald-200 inline-flex items-center gap-1">
              <Clipboard className="w-2.5 h-2.5" /> Ctrl+V
            </span>
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={() => screenInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                screenInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDropActive(true);
            }}
            onDragLeave={() => setDropActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDropActive(false);
              if (e.dataTransfer?.files?.length) ingestImageFiles(e.dataTransfer.files, 'Upload');
            }}
            className={`rounded-xl border-2 border-dashed p-3 text-center transition-all cursor-pointer ${
              dropActive
                ? 'border-emerald-300 bg-emerald-400/20 scale-[1.01]'
                : 'border-emerald-400/40 bg-black/45 hover:border-emerald-300 hover:bg-emerald-500/10'
            }`}
          >
            <div className="flex items-center justify-center gap-2 text-xs font-black text-white">
              <ImagePlus className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Drop or Click to Upload Screens (JPG, PNG, WebP)</span>
            </div>
            <p className="text-[10px] text-zinc-400 mt-1">
              Batch multiple pages (Home, Pricing, Checkout) or press <span className="text-emerald-300 font-bold">Ctrl+V</span> anywhere to paste a screenshot instantly.
            </p>
          </div>

          {/* Quick-Switch Strip for Client's Uploaded Pages */}
          {userUploads.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[9.5px] font-black uppercase tracking-wider text-emerald-300 flex items-center justify-between">
                <span>My Uploads ({userUploads.length}) — Switch Pages</span>
                <button
                  type="button"
                  onClick={() => screenInputRef.current?.click()}
                  className="text-[9px] text-amber-300 hover:text-amber-200 underline cursor-pointer"
                >
                  + Add More
                </button>
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {userUploads.map((item) => {
                  const active = screenSrc === item.src;
                  return (
                    <div
                      key={item.id}
                      className={`relative shrink-0 w-24 rounded-lg overflow-hidden border transition-all ${
                        active ? 'border-emerald-400 ring-1 ring-emerald-400/60' : 'border-white/15 hover:border-emerald-400/60'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSampleId(item.id);
                          setScreenSrc(item.src);
                          notify(`Switched canvas to "${item.label}".`);
                        }}
                        className="w-full block text-left cursor-pointer"
                      >
                        <img src={item.thumb} alt={item.label} className="w-full h-12 object-cover bg-black" />
                        <div className="px-1.5 py-0.5 bg-black/85 text-[9px] font-bold text-zinc-200 truncate">
                          {item.label}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveUpload(item.id);
                        }}
                        title="Remove uploaded screen"
                        className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/85 hover:bg-rose-500 text-white grid place-items-center cursor-pointer"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Client / Agency Editable Fields + Agency Logo Upload */}
          <div className="space-y-2 pt-1 border-t border-white/10">
            <label className="block">
              <span className="text-[9.5px] font-bold uppercase tracking-wider text-zinc-400">Client / Property Name</span>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Acme SaaS or Client Brand"
                className="w-full mt-0.5 px-2.5 py-1.5 rounded-xl bg-black/55 border border-white/10 focus:border-emerald-400 text-xs font-bold text-white outline-none"
              />
            </label>
            <label className="block">
              <span className="text-[9.5px] font-bold uppercase tracking-wider text-zinc-400">Target Website URL</span>
              <input
                type="text"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://client-website.com"
                className="w-full mt-0.5 px-2.5 py-1.5 rounded-xl bg-black/55 border border-white/10 focus:border-emerald-400 text-xs text-zinc-200 outline-none"
              />
            </label>
            <label className="block">
              <span className="text-[9.5px] font-bold uppercase tracking-wider text-zinc-400">Prepared By / Agency Name</span>
              <input
                type="text"
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                placeholder="Your Agency or Consultant Name"
                className="w-full mt-0.5 px-2.5 py-1.5 rounded-xl bg-black/55 border border-white/10 focus:border-amber-400 text-xs font-semibold text-amber-300 outline-none"
              />
            </label>

            {/* Optional White-Label Agency Logo for PDF */}
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="flex-1 py-1.5 px-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-[10.5px] font-bold text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5 text-amber-400" />
                <span>{agencyLogoSrc ? 'Change Agency Logo (PDF)' : 'Upload Agency Logo (White-Label PDF)'}</span>
              </button>
              {agencyLogoSrc && (
                <div className="flex items-center gap-1 bg-black/60 border border-white/15 rounded-lg px-1.5 py-1 shrink-0">
                  <img src={agencyLogoSrc} alt="Agency logo" className="h-5 max-w-[54px] object-contain" />
                  <button
                    type="button"
                    onClick={() => {
                      if (agencyLogoSrc.startsWith('blob:')) URL.revokeObjectURL(agencyLogoSrc);
                      setAgencyLogoSrc('');
                    }}
                    title="Remove agency logo"
                    className="text-zinc-400 hover:text-rose-400 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 2. BUILT-IN LUXURY PROPERTY SAMPLES (6 Verified Clean Luxury Hero Presets) */}
        <div>
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center justify-between gap-1.5 mb-2">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Built-In Luxury Property Samples
            </span>
            <span className="text-[9px] font-mono text-zinc-400">{UX_SAMPLE_SCREENS.length} Presets</span>
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {UX_SAMPLE_SCREENS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => applySample(s)}
                className={`p-1.5 pr-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                  sampleId === s.id
                    ? 'bg-amber-400/15 border-amber-400 text-white'
                    : 'bg-white/[0.03] border-white/10 text-zinc-300 hover:bg-white/[0.06]'
                }`}
              >
                <img
                  src={s.src}
                  alt={s.label}
                  loading="lazy"
                  className="w-14 h-9 rounded-lg object-cover shrink-0 border border-white/10 bg-black"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-black truncate">{s.label}</div>
                  <div className="text-[9.5px] text-zinc-400 truncate">{s.client}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 3. V10 LUXURY HERO & PORTAL VAULT (1,366+ Clean Luxury Scenes — Zero Blank Devices/Mockups) */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3">
          <V10AssetPicker
            title="V10 Luxury Hero & Portal Vault"
            groups={UX_CATALOG_GROUPS}
            itemFilter={isAdCampaignCleanScene}
            userUploads={userUploads}
            onRemoveUserUpload={handleRemoveUpload}
            selectedSrc={screenSrc}
            searchPlaceholder="Search villas, yachts, jets, watches, supercars, culinary..."
            pageSize={24}
            columns={3}
            compact
            onSelect={(item) => {
              setSampleId(item.id);
              setScreenSrc(item.src);
              if (item.category !== 'userUploads') {
                setClientName(item.bundle || item.label);
              }
              notify(`Loaded "${item.label}" for UX teardown & scorecard audit.`);
            }}
          />
        </div>

        {/* 4. 6-Pillar Weighted Scorecard Sliders */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-300 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-amber-400" /> 6-Pillar B2B Scorecard
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-400 text-black text-[10px] font-black">
              {weighted.score}/100 · {weighted.grade}
            </span>
          </div>
          {SCORE_PILLARS.map((pillar, idx) => (
            <label key={pillar.id} className="block text-[11px] text-zinc-300">
              <div className="flex justify-between mb-0.5 gap-2">
                <span className="truncate">
                  {pillar.label} <span className="text-zinc-500">({Math.round(pillar.weight * 100)}%)</span>
                </span>
                <span className="font-mono text-amber-300 shrink-0">{scores[idx]}</span>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                value={scores[idx]}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setScores((prev) => prev.map((s, i) => (i === idx ? val : s)));
                }}
                className="w-full accent-amber-400"
              />
            </label>
          ))}
        </div>

        {/* 5. ROI Simulator Inputs with Multi-Currency Selector ($, €, £, CHF) */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5" /> B2B Revenue ROI Simulator
            </div>
            <div className="flex items-center gap-1">
              {CURRENCY_OPTIONS.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCurrency(c.code)}
                  className={`px-1.5 py-0.5 rounded text-[9.5px] font-black cursor-pointer transition-colors ${
                    currency === c.code
                      ? 'bg-emerald-400 text-black'
                      : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {c.symbol.trim()}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="text-[10px] text-zinc-400">
              Monthly Visitors
              <input
                type="number"
                min={0}
                value={roiInputs.visitors}
                onChange={(e) => updateRoiField('visitors', e.target.value)}
                className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-white outline-none focus:border-emerald-400"
              />
            </label>
            <label className="text-[10px] text-zinc-400">
              Current CR (%)
              <input
                type="number"
                min={0}
                step="0.1"
                value={roiInputs.currentCrPct}
                onChange={(e) => updateRoiField('currentCrPct', e.target.value)}
                className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-white outline-none focus:border-emerald-400"
              />
            </label>
            <label className="text-[10px] text-zinc-400">
              Avg Deal Value ({currencyMeta.symbol.trim()})
              <input
                type="number"
                min={0}
                value={roiInputs.dealValue}
                onChange={(e) => updateRoiField('dealValue', e.target.value)}
                className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-white outline-none focus:border-emerald-400"
              />
            </label>
            <label className="text-[10px] text-zinc-400">
              Projected Lift (+%)
              <input
                type="number"
                min={0}
                value={roiInputs.liftRelPct}
                onChange={(e) => updateRoiField('liftRelPct', e.target.value)}
                className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-emerald-300 outline-none focus:border-emerald-400"
              />
            </label>
          </div>
          <label className="block text-[10px] text-zinc-400">
            Proposed Agency Redesign Fee ({currencyMeta.symbol.trim()} {currencyMeta.code})
            <input
              type="number"
              min={0}
              value={roiInputs.redesignFee}
              onChange={(e) => updateRoiField('redesignFee', e.target.value)}
              className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-amber-300 outline-none focus:border-amber-400"
            />
          </label>
        </div>

        {/* 6. Exports */}
        <div className="pt-2 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={exportingPdf}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl cursor-pointer disabled:opacity-60"
          >
            {exportingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            <span>Export UX Audit & Proposal PDF</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleSaveJson}
              className="py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-zinc-300 flex items-center justify-center gap-1 cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5 text-amber-400" /> Save .JSON
            </button>
            <button
              type="button"
              onClick={() => jsonInputRef.current?.click()}
              className="py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-zinc-300 flex items-center justify-center gap-1 cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5 text-emerald-400" /> Load .JSON
            </button>
            <input ref={jsonInputRef} type="file" accept="application/json" className="hidden" onChange={(e) => handleLoadJson(e.target.files?.[0])} />
          </div>

          {!isProUnlocked && (
            <button
              type="button"
              onClick={openLicenseModal}
              className="w-full py-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5" /> Unlock White-Label ($499 Pro / $1,890 Agency)
            </button>
          )}
        </div>
      </aside>

      {/* Main Teardown Canvas + ROI Dashboard */}
      <section className="flex-1 min-w-0 p-4 sm:p-6 overflow-y-auto space-y-5">
        {/* Top KPI Bar */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4">
            <div className="text-[10px] uppercase font-bold text-zinc-400">Composite UX Score</div>
            <div className="text-2xl font-black text-white mt-1 font-mono">
              {weighted.score}/100 <span className="text-amber-400 text-lg">({weighted.grade})</span>
            </div>
            <div className="text-[10px] text-zinc-400 mt-0.5">6-Pillar Weighted Index</div>
          </div>

          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] p-4">
            <div className="text-[10px] uppercase font-bold text-emerald-300 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> Monthly Revenue Lift
            </div>
            <div className="text-2xl font-black text-emerald-400 mt-1 font-mono">
              +{formatMoney(roi.monthlyUplift, currency)}
            </div>
            <div className="text-[10px] text-zinc-300 mt-0.5">
              CR {roiInputs.currentCrPct || 0}% → {roi.projectedCrPct}%
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4">
            <div className="text-[10px] uppercase font-bold text-zinc-400">Annualized Gain</div>
            <div className="text-2xl font-black text-amber-300 mt-1 font-mono">
              +{formatMoney(roi.annualUplift, currency)}
            </div>
            <div className="text-[10px] text-zinc-400 mt-0.5">
              {Math.max(0, roi.projectedLeads - roi.currentLeads)} extra B2B deals / mo
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4">
            <div className="text-[10px] uppercase font-bold text-zinc-400">Redesign Payback</div>
            <div className="text-2xl font-black text-white mt-1 font-mono">
              {roi.paybackDays > 0 ? `${roi.paybackDays} days` : '—'}
            </div>
            <div className="text-[10px] text-emerald-400 font-bold mt-0.5">{roi.roiMultiple}x 12-Month ROI</div>
          </div>
        </div>

        {toast && (
          <div className="px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Interactive Annotated Canvas */}
        <div className="rounded-3xl border border-white/15 bg-[#0b0e16] overflow-hidden shadow-2xl">
          {/* Canvas Top Action Toolbar */}
          <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 text-xs font-black text-white min-w-0">
              {agencyLogoSrc ? (
                <img src={agencyLogoSrc} alt={agencyName} className="h-5 max-w-[68px] object-contain rounded shrink-0" />
              ) : (
                <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
              )}
              <span className="truncate">Interactive UX Teardown Canvas — {clientName || 'Untitled Client'}</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => screenInputRef.current?.click()}
                className="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-400 hover:text-black border border-emerald-400/40 text-emerald-200 text-[10.5px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" /> Upload Your Screen
              </button>

              <button
                type="button"
                onClick={handleStartBlankAudit}
                className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-zinc-200 text-[10.5px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <FilePlus2 className="w-3.5 h-3.5 text-amber-400" /> + Start Blank Audit
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowPinsOnPreview(true);
                  setPlacingPin((v) => !v);
                }}
                className={`px-3 py-1.5 rounded-xl text-[10.5px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
                  placingPin ? 'bg-emerald-400 text-black ring-2 ring-emerald-200/70' : 'bg-amber-400 text-black hover:brightness-110'
                }`}
              >
                <Plus className="w-3.5 h-3.5" /> {placingPin ? 'Click Image to Drop Pin…' : '+ Place UX Pin'}
              </button>

              <button
                type="button"
                onClick={handleQuickAddFinding}
                className="px-2.5 py-1.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/35 text-amber-200 text-[10.5px] font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Finding
              </button>

              <button
                type="button"
                onClick={() => setShowPinsOnPreview((v) => !v)}
                title="Toggle numbered UX pins on preview"
                className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10.5px] font-bold text-zinc-200 flex items-center gap-1 cursor-pointer"
              >
                {showPinsOnPreview ? <Eye className="w-3.5 h-3.5 text-emerald-400" /> : <EyeOff className="w-3.5 h-3.5 text-zinc-400" />}
                <span>{showPinsOnPreview ? 'Hide Pins' : 'Show Pins'}</span>
              </button>

              {pins.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAllPins}
                  className="px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/25 border border-rose-400/30 text-rose-300 text-[10.5px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" /> Clear All Pins
                </button>
              )}
            </div>
          </div>

          {/* Crystal-Clear Interactive Legend Bar for #1, #2, #3 UX Pins */}
          <div className="px-4 py-2.5 border-b border-white/10 bg-[#090d16] flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-400/40 text-rose-200 font-bold">
                <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[9.5px] font-black grid place-items-center">1</span>
                <span>#1 Critical Blocker</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-200 font-bold">
                <span className="w-4 h-4 rounded-full bg-amber-400 text-black text-[9.5px] font-black grid place-items-center">2</span>
                <span>#2 High-Impact Leak</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-400/15 border border-emerald-400/40 text-emerald-200 font-bold">
                <span className="w-4 h-4 rounded-full bg-emerald-400 text-black text-[9.5px] font-black grid place-items-center">3</span>
                <span>#3 Quick Conversion Win</span>
              </span>
            </div>
            <div className="text-[10.5px] text-zinc-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>
                Click <strong className="text-amber-300">+ Place UX Pin</strong> (or click &amp; drag any numbered pin{' '}
                <strong className="text-white">#1, #2, #3</strong> on the image) to mark exact problem spots linked to your numbered audit cards below.
              </span>
            </div>
          </div>

          {/* Interactive Screenshot Stage (Click-to-Place, Drag-and-Drop Pins & Drop Image) */}
          <div
            ref={canvasRef}
            onClick={handleCanvasClick}
            onDragOver={(e) => {
              e.preventDefault();
              setCanvasDropActive(true);
            }}
            onDragLeave={() => setCanvasDropActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setCanvasDropActive(false);
              if (e.dataTransfer?.files?.length) ingestImageFiles(e.dataTransfer.files, 'Upload');
            }}
            className={`relative w-full aspect-[16/9] bg-black overflow-hidden select-none ${
              placingPin ? 'cursor-crosshair' : draggingPinId ? 'cursor-grabbing' : 'cursor-default'
            }`}
          >
            <img src={screenSrc} alt={`${clientName} Audited Screen`} className="w-full h-full object-cover pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20 pointer-events-none" />

            {canvasDropActive && (
              <div className="absolute inset-0 z-30 bg-emerald-950/80 border-4 border-dashed border-emerald-300 flex flex-col items-center justify-center gap-2 pointer-events-none">
                <Upload className="w-10 h-10 text-emerald-300" />
                <div className="text-sm font-black text-white uppercase tracking-wider">Drop Screenshot Here to Audit</div>
              </div>
            )}

            {showPinsOnPreview &&
              pins.map((pin, idx) => {
                const isSelected = selectedPinId === pin.id;
                const isDragging = draggingPinId === pin.id;
                const tooltipBelow = Number(pin.y) < 22;
                return (
                  <div
                    key={pin.id}
                    style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                    className={`group absolute -translate-x-1/2 -translate-y-1/2 ${
                      isDragging ? 'z-40' : isSelected ? 'z-30' : 'z-20 hover:z-30'
                    }`}
                  >
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        dragStateRef.current = {
                          pinId: pin.id,
                          startClientX: e.clientX,
                          startClientY: e.clientY,
                          moved: false,
                        };
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (suppressNextClickRef.current) return;
                        scrollToFindingCard(pin.id);
                      }}
                      aria-label={`UX Pin #${idx + 1}: ${pin.title || 'Untitled Finding'} — drag to reposition or click to jump to card`}
                      className={`w-9 h-9 rounded-full border-2 font-black text-xs grid place-items-center shadow-[0_6px_20px_rgba(0,0,0,0.65)] transition-transform touch-none ${
                        isDragging ? 'cursor-grabbing scale-125 ring-2 ring-white' : 'cursor-grab'
                      } ${severityStyles(pin.severity)} ${
                        isSelected && !isDragging ? 'scale-125 ring-2 ring-white' : 'hover:scale-110'
                      }`}
                    >
                      {idx + 1}
                    </button>

                    {/* Hover Tooltip directly beside numbered pin */}
                    {!isDragging && (
                      <div
                        className={`pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 ${
                          tooltipBelow ? 'top-full mt-2' : 'bottom-full mb-2'
                        } w-max max-w-[230px] px-2.5 py-1.5 rounded-xl bg-[#090d16]/95 border border-white/20 shadow-2xl text-left`}
                      >
                        <div className="text-[10px] font-black text-white truncate">
                          #{idx + 1} · {pin.title || 'Untitled UX Finding'}
                        </div>
                        <div className="text-[9px] text-zinc-300 flex items-center justify-between gap-2 mt-0.5">
                          <span className="truncate">{severityLabelShort(pin.severity)}</span>
                          <span className="font-mono text-emerald-300 font-bold shrink-0">+{pin.liftPct || 0}% lift</span>
                        </div>
                        <div className="text-[8.5px] text-amber-300/90 mt-0.5">Drag to move · Click to edit card</div>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>

        {/* Editable Findings Deck */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-black uppercase tracking-wider text-white">
              Prioritized UX Friction Findings & Redesign Roadmap ({pins.length})
            </div>
            <div className="text-[10.5px] text-zinc-400">
              Every card is 100% editable and syncs live to your Executive Proposal PDF.
            </div>
          </div>

          {pins.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-[#0d1119] p-6 text-center space-y-3">
              <div className="text-sm font-black text-white">Blank Audit Ready — Drop Your First UX Pin</div>
              <p className="text-xs text-zinc-400 max-w-lg mx-auto">
                Click <strong className="text-amber-300">+ Place UX Pin</strong> and click anywhere on your screenshot, or add a finding card right away to start writing your client teardown.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowPinsOnPreview(true);
                    setPlacingPin(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:brightness-110 text-black text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" /> Place UX Pin on Screenshot
                </button>
                <button
                  type="button"
                  onClick={handleQuickAddFinding}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-emerald-400" /> + Add First Finding Card
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
              {pins.map((pin, idx) => (
                <div
                  key={pin.id}
                  ref={(el) => {
                    if (el) cardRefs.current[pin.id] = el;
                    else delete cardRefs.current[pin.id];
                  }}
                  onClick={() => setSelectedPinId(pin.id)}
                  className={`rounded-2xl border p-4 space-y-2.5 transition-all cursor-pointer ${
                    selectedPinId === pin.id
                      ? 'bg-[#121826] border-amber-400 shadow-[0_0_0_1px_rgba(251,191,36,0.35)]'
                      : 'bg-[#0d1119] border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span className={`w-6 h-6 rounded-full text-xs font-black grid place-items-center shrink-0 ${severityStyles(pin.severity)}`}>
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={pin.title}
                        onChange={(e) => updatePin(pin.id, { title: e.target.value })}
                        placeholder={`Finding #${idx + 1} title (e.g. Primary CTA contrast too weak)`}
                        className="w-full bg-transparent text-xs font-black text-white placeholder:text-zinc-500 outline-none min-w-0"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deletePin(pin.id);
                      }}
                      title="Delete finding & pin"
                      className="text-zinc-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1">
                      {SEVERITIES.map((sev) => (
                        <button
                          key={sev}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            updatePin(pin.id, { severity: sev });
                          }}
                          className={`px-2 py-0.5 rounded text-[9px] font-black uppercase cursor-pointer ${
                            pin.severity === sev ? severityStyles(sev) : 'bg-white/5 text-zinc-400 hover:bg-white/10'
                          }`}
                        >
                          {sev}
                        </button>
                      ))}
                    </div>
                    <label className="text-[10px] font-mono text-emerald-300 flex items-center gap-1">
                      Est. Lift +
                      <input
                        type="number"
                        min={0}
                        max={200}
                        value={pin.liftPct}
                        onChange={(e) => updatePin(pin.id, { liftPct: e.target.value === '' ? '' : Number(e.target.value) })}
                        className="w-12 px-1.5 py-0.5 rounded bg-black/50 border border-white/15 text-emerald-300 text-center outline-none"
                      />
                      %
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-400">Problem Description</span>
                    <textarea
                      rows={2}
                      value={pin.finding}
                      onChange={(e) => updatePin(pin.id, { finding: e.target.value })}
                      placeholder="Describe the exact usability bottleneck or conversion leak spotted at this pin..."
                      className="w-full mt-0.5 px-2.5 py-1.5 rounded-xl bg-black/40 border border-white/10 focus:border-amber-400 text-[11px] text-zinc-200 placeholder:text-zinc-500 outline-none resize-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-400/90">Recommended Redesign Fix</span>
                    <textarea
                      rows={2}
                      value={pin.fix}
                      onChange={(e) => updatePin(pin.id, { fix: e.target.value })}
                      placeholder="Specify the concrete UI, copy, layout, or funnel redesign action..."
                      className="w-full mt-0.5 px-2.5 py-1.5 rounded-xl bg-emerald-950/25 border border-emerald-500/25 focus:border-emerald-400 text-[11px] text-emerald-200 placeholder:text-emerald-200/40 outline-none resize-none"
                    />
                  </label>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
