// ============================================================================
// FAJL: src/dodatno/V10LiveBrandTesterModal.jsx
// NAMENA: Interaktivni B2B Live Logo/Headline 3D Konfigurator + 150MP Lupa +
//         Scene Ambient Mode + WhatsApp/Email Spec + $1,490 React Buyout + $950 Bespoke
// ============================================================================
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  X, Upload, Type, Sparkles, RotateCcw, Diamond, Crown, Move, Layers,
  Zap, ShieldCheck, Search, Sun, MessageCircle, Mail, Copy, Check, Code2
} from 'lucide-react';

// Broj i mejl za prijem gotovih B2B specifikacija iz konfiguratora
const VENDOR_WHATSAPP_NUMBER = '38164820496';
const VENDOR_EMAIL = 'info@aitoolsprosmart.com';
const CONFIGURATOR_BUYOUT_PRICE = '1490.00';

const FINISH_PRESETS = [
  { id: 'clean', label: 'Clean Original', filter: 'none', mix: 'normal' },
  { id: 'white', label: 'Pure White Knock-Out', filter: 'brightness(0) invert(1)', mix: 'normal' },
  {
    id: 'etched',
    label: 'Etched Crystal Glass',
    filter: 'brightness(0) invert(1) drop-shadow(0 2px 10px rgba(255,255,255,0.35))',
    mix: 'overlay'
  },
  {
    id: 'gold',
    label: '24K Gold Foil',
    filter: 'brightness(0) invert(1) sepia(1) saturate(4) hue-rotate(5deg)',
    mix: 'normal'
  },
  {
    id: 'screen',
    label: 'Neon / Screen Glow',
    filter: 'drop-shadow(0 0 18px rgba(56,189,248,0.65))',
    mix: 'screen'
  }
];

const AMBIENT_MODES = [
  { id: 'studio', label: 'Studio Original', bgFilter: 'none', overlayBg: 'transparent' },
  {
    id: 'dusk',
    label: 'Moody Night OOH',
    bgFilter: 'brightness(0.76) contrast(1.18) saturate(1.12)',
    overlayBg: 'radial-gradient(circle at 50% 45%, rgba(56,189,248,0.08), rgba(6,9,15,0.48))'
  },
  {
    id: 'lobby',
    label: 'Warm Gold Lobby',
    bgFilter: 'brightness(0.95) contrast(1.08) sepia(0.18) saturate(1.25)',
    overlayBg: 'radial-gradient(circle at 50% 35%, rgba(251,191,36,0.12), rgba(15,12,8,0.28))'
  },
  {
    id: 'architectural',
    label: 'Crisp Daylight',
    bgFilter: 'brightness(1.06) contrast(1.1) saturate(0.94)',
    overlayBg: 'linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.18) 100%)'
  }
];

const TEXT_COLORS = [
  { id: 'white', label: 'White', hex: '#FFFFFF' },
  { id: 'gold', label: '24K Gold', hex: '#F3E5AB' },
  { id: 'cyan', label: 'Cyan Tech', hex: '#38BDF8' },
  { id: 'silver', label: 'Silver', hex: '#CBD5E1' }
];

export function V10BespokeCommissionBanner({ onCommissionClick }) {
  return (
    <div className="w-full max-w-[1200px] mx-auto mb-14 rounded-[2rem] bg-gradient-to-r from-[#141b29] via-[#1b2436] to-[#141b29] border-2 border-amber-400/50 p-6 md:p-9 shadow-[0_20px_60px_rgba(0,0,0,0.65)] relative overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
      <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="space-y-2.5 text-center lg:text-left max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[10px] font-black uppercase tracking-[0.2em]">
            <Crown className="w-3.5 h-3.5 text-amber-400" /> VIP Agency Service • 100% Exclusive Buyout
          </div>
          <h3 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-white">
            Need Custom 150MP Visuals Built Exclusively For Your Client?
          </h3>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
            Commission a bespoke <strong className="text-amber-300">30-Scene 150MP Master + 4K UHD Vault</strong> tailored to your exact creative brief, architecture, product niche, or OOH campaign. Delivered in <strong className="text-white">48 hours</strong> with full exclusive commercial buyout (never resold on the store).
          </p>
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-1 text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
            <span className="flex items-center gap-1"><ShieldCheck className="w-4 h-4" /> 30 Exclusive 150MP + 4K Scenes</span>
            <span>•</span>
            <span>48h Priority Turnaround</span>
            <span>•</span>
            <span>Global Enterprise Rights Included</span>
          </div>
        </div>

        <div className="flex flex-col items-center lg:items-end shrink-0 bg-[#0b0f17] border border-amber-400/35 rounded-2xl p-5 min-w-[250px]">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Turnkey Exclusive Production</span>
          <div className="text-3xl md:text-4xl font-black text-amber-300 my-1">$950</div>
          <span className="text-[10px] text-slate-400 mb-3">One-time • Full Copyright Buyout</span>
          <button
            type="button"
            onClick={onCommissionClick}
            className="w-full px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-orange-500 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-widest shadow-[0_0_25px_rgba(251,191,36,0.35)] transition cursor-pointer flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4 fill-slate-950" /> Commission Custom Vault
          </button>
        </div>
      </div>
    </div>
  );
}

export default function V10LiveBrandTesterModal({
  isOpen,
  onClose,
  paket,
  priceDisplay = '199.00',
  onBuyClick
}) {
  const allSlides = paket
    ? [paket.previewUrl, ...(paket.primeri || []).filter((u) => u && u !== paket.previewUrl)].filter(Boolean)
    : [];

  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [headline, setHeadline] = useState('YOUR BRAND');
  const [subline, setSubline] = useState('ENTERPRISE 150MP CAMPAIGN PREVIEW');
  const [logoUrl, setLogoUrl] = useState(null);
  const [logoFileName, setLogoFileName] = useState('');
  const [finishId, setFinishId] = useState('clean');
  const [ambientId, setAmbientId] = useState('studio');
  const [textColorHex, setTextColorHex] = useState('#FFFFFF');
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [scale, setScale] = useState(100);
  const [rotY, setRotY] = useState(0);
  const [rotX, setRotX] = useState(0);
  const [opacity, setOpacity] = useState(95);

  // 150MP Lupa (Deep-Zoom Magnifier)
  const [loupeEnabled, setLoupeEnabled] = useState(false);
  const [loupeHover, setLoupeHover] = useState(false);
  const [loupeCoords, setLoupeCoords] = useState({ x: 50, y: 50 });

  // Izbor režima kupovine: 'bundle' (slike) ili 'configurator' ($1,490 React Buyout)
  const [purchaseMode, setPurchaseMode] = useState('bundle');
  const [copiedSpec, setCopiedSpec] = useState(false);

  const stageRef = useRef(null);
  const draggingRef = useRef(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setActiveSlideIdx(0);
      setLoupeEnabled(false);
      setPurchaseMode('bundle');
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, paket?.id]);

  // Kratak deterministički kod konfiguracije na osnovu trenutnih izbora
  const configCode = useMemo(() => {
    const raw = `${paket?.id || 'V10'}-${activeSlideIdx + 1}-${finishId}-${ambientId}-${rotX}-${rotY}-${scale}`;
    let hash = 0;
    for (let i = 0; i < raw.length; i += 1) {
      hash = (hash << 5) - hash + raw.charCodeAt(i);
      hash |= 0;
    }
    const hex = Math.abs(hash).toString(16).toUpperCase().slice(0, 4).padStart(4, '0');
    return `V10-CFG-${hex}`;
  }, [paket?.id, activeSlideIdx, finishId, ambientId, rotX, rotY, scale]);

  if (!isOpen || !paket) return null;

  const activeBg = allSlides[activeSlideIdx] || paket.previewUrl;
  const activeFinish = FINISH_PRESETS.find((f) => f.id === finishId) || FINISH_PRESETS[0];
  const activeAmbient = AMBIENT_MODES.find((a) => a.id === ambientId) || AMBIENT_MODES[0];
  const selectedColorObj = TEXT_COLORS.find((c) => c.hex === textColorHex) || TEXT_COLORS[0];

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (logoUrl) {
      URL.revokeObjectURL(logoUrl);
    }
    const url = URL.createObjectURL(file);
    setLogoUrl(url);
    setLogoFileName(file.name);
    e.target.value = null;
  };

  const handleRemoveLogo = () => {
    if (logoUrl) {
      URL.revokeObjectURL(logoUrl);
    }
    setLogoUrl(null);
    setLogoFileName('');
  };

  const handlePointerDown = (e) => {
    if (loupeEnabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 100;
    const ny = ((e.clientY - rect.top) / rect.height) * 100;
    setPos({
      x: Math.max(8, Math.min(92, nx)),
      y: Math.max(10, Math.min(90, ny))
    });
  };

  const handlePointerUp = (e) => {
    if (draggingRef.current) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      draggingRef.current = false;
    }
  };

  const handleStageMouseMove = (e) => {
    if (!loupeEnabled || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * 100;
    const ly = ((e.clientY - rect.top) / rect.height) * 100;
    setLoupeCoords({
      x: Math.max(0, Math.min(100, lx)),
      y: Math.max(0, Math.min(100, ly))
    });
  };

  const resetPlacement = () => {
    setPos({ x: 50, y: 50 });
    setScale(100);
    setRotX(0);
    setRotY(0);
    setOpacity(95);
    setFinishId('clean');
    setAmbientId('studio');
  };

  // Sklapanje čiste B2B tekstualne specifikacije za WhatsApp i Email
  const buildSpecificationSummary = () => {
    const orderTypeLabel =
      purchaseMode === 'configurator'
        ? `INTERACTIVE REACT CONFIGURATOR BUYOUT ($${CONFIGURATOR_BUYOUT_PRICE})`
        : `150MP + 4K COMMERCIAL BUNDLE ($${priceDisplay})`;

    return [
      `VISIONARY V10 — LIVE CONFIGURATOR SPEC [${configCode}]`,
      `--------------------------------------------`,
      `• Option Selected: ${orderTypeLabel}`,
      `• Base Vault / Package: ${paket.nazivEn || 'V10 Commercial Vault'}`,
      `• Selected Scene: #${activeSlideIdx + 1} of ${allSlides.length || 1}`,
      `• Surface Material Finish: ${activeFinish.label}`,
      `• Ambient Lighting Mode: ${activeAmbient.label}`,
      `• Headline Text: ${headline.trim() ? `"${headline.trim()}"` : '(None - Logo Only)'}`,
      `• Tagline Text: ${subline.trim() ? `"${subline.trim()}"` : '(None)'}`,
      `• Typography Accent: ${selectedColorObj.label} (${selectedColorObj.hex})`,
      `• Uploaded Logo File: ${logoFileName || 'Not attached yet (will send PNG/SVG)'}`,
      `• 3D Placement Coordinates: X=${Math.round(pos.x)}%, Y=${Math.round(pos.y)}%, Scale=${scale}%, TiltX=${rotX}deg, TiltY=${rotY}deg, Opacity=${opacity}%`,
      `• Page Origin: ${typeof window !== 'undefined' ? window.location.href : 'https://aitoolsprosmart.com'}`
    ].join('\n');
  };

  const handleSendWhatsAppSpec = () => {
    const text = buildSpecificationSummary();
    const waUrl = `https://wa.me/${VENDOR_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleSendEmailSpec = () => {
    const subject = `[${configCode}] V10 Configurator Spec — ${
      purchaseMode === 'configurator' ? 'React Component Buyout ($1,490)' : (paket.nazivEn || '150MP Bundle')
    }`;
    const body = buildSpecificationSummary();
    window.location.href = `mailto:${VENDOR_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleCopySpec = async () => {
    try {
      await navigator.clipboard.writeText(buildSpecificationSummary());
      setCopiedSpec(true);
      setTimeout(() => setCopiedSpec(false), 2200);
    } catch {
      // fallback ignore
    }
  };

  const handlePrimaryCheckout = () => {
    onClose();
    if (!onBuyClick) return;

    if (purchaseMode === 'configurator') {
      onBuyClick({
        id: `v10_configurator_buyout_${paket.id || 'custom'}`,
        nazivEn: `INTERACTIVE 3D/WEBGL REACT CONFIGURATOR BUYOUT (${configCode}) — ${paket.nazivEn || 'V10 MODULE'}`,
        volume: 'FULL SOURCE CODE + 150MP LAYERS + WHATSAPP/EMAIL LEAD ENGINE',
        cena: CONFIGURATOR_BUYOUT_PRICE,
        cenaEnterprise: CONFIGURATOR_BUYOUT_PRICE,
        previewUrl: activeBg || paket.previewUrl,
        isFree: false
      });
    } else {
      onBuyClick(paket);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[999999] bg-[#06090f]/95 backdrop-blur-xl flex items-center justify-center p-2.5 sm:p-5 font-sans text-white"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[1280px] bg-[#111722] border border-amber-400/40 rounded-3xl shadow-[0_25px_90px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col max-h-[95vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* GORNJA TRAKA */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#0b0f17] border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-widest shrink-0 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> V10 Live 3D Configurator
            </span>
            <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-200 truncate">
              {paket.nazivEn || '150MP Commercial Preview'}
            </h3>
            <span className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-[10px] font-mono font-bold">
              {configCode}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLoupeEnabled((prev) => !prev)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border flex items-center gap-1.5 transition cursor-pointer ${
                loupeEnabled
                  ? 'bg-cyan-400 text-slate-950 border-cyan-300 shadow-[0_0_20px_rgba(56,189,248,0.45)]'
                  : 'bg-[#151d2b] text-cyan-300 border-cyan-400/40 hover:bg-cyan-400/20'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              {loupeEnabled ? '150MP Loupe: ON (3.2x)' : 'Inspect 150MP Loupe'}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-slate-800 hover:bg-amber-400 text-slate-300 hover:text-slate-950 transition cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* SREDNJI DEO: SCENA LEVO + KONTROLE DESNO */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-0">
          {/* INTERAKTIVNI 16:9 STAGE */}
          <div className="lg:col-span-8 p-4 sm:p-6 bg-[#080b11] flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 mb-2.5">
              <span className="flex items-center gap-1.5 font-bold text-amber-300">
                {loupeEnabled ? (
                  <>
                    <Search className="w-3.5 h-3.5 text-cyan-300" /> Move cursor across the stage to inspect 150MP surface grain
                  </>
                ) : (
                  <>
                    <Move className="w-3.5 h-3.5" /> Drag your logo or headline anywhere on the 150MP stage
                  </>
                )}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPos({ x: 26, y: 50 })}
                  className="px-2.5 py-1 rounded bg-[#151c28] hover:bg-slate-700 text-[10px] font-bold uppercase text-slate-200 cursor-pointer"
                >
                  Left UI
                </button>
                <button
                  type="button"
                  onClick={() => setPos({ x: 50, y: 50 })}
                  className="px-2.5 py-1 rounded bg-[#151c28] hover:bg-slate-700 text-[10px] font-bold uppercase text-slate-200 cursor-pointer"
                >
                  Center
                </button>
                <button
                  type="button"
                  onClick={() => setPos({ x: 74, y: 50 })}
                  className="px-2.5 py-1 rounded bg-[#151c28] hover:bg-slate-700 text-[10px] font-bold uppercase text-slate-200 cursor-pointer"
                >
                  Right UI
                </button>
              </div>
            </div>

            {/* GLAVNO PLATNO */}
            <div
              ref={stageRef}
              onMouseEnter={() => setLoupeHover(true)}
              onMouseLeave={() => setLoupeHover(false)}
              onMouseMove={handleStageMouseMove}
              className={`relative w-full aspect-[16/9] rounded-2xl overflow-hidden border border-white/15 bg-black select-none shadow-2xl ${
                loupeEnabled ? 'cursor-crosshair' : ''
              }`}
              style={{ perspective: '1100px' }}
            >
              <img
                src={activeBg}
                alt="150MP Scene Stage"
                style={{ filter: activeAmbient.bgFilter }}
                className="w-full h-full object-cover pointer-events-none select-none transition-all duration-300"
              />

              {/* AMBIJENTALNI SVETLOSNI SLOJ */}
              <div
                style={{ background: activeAmbient.overlayBg }}
                className="absolute inset-0 pointer-events-none z-10 transition-all duration-300"
              />

              {/* DRAGGABLE BRAND LAYER */}
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{
                  left: `${pos.x}%`,
                  top: `${pos.y}%`,
                  opacity: opacity / 100,
                  mixBlendMode: activeFinish.mix,
                  transform: `translate(-50%, -50%) scale(${scale / 100}) rotateX(${rotX}deg) rotateY(${rotY}deg)`
                }}
                className={`absolute z-20 p-3 rounded-xl border border-dashed border-transparent transition-colors text-center max-w-[82%] ${
                  loupeEnabled ? 'pointer-events-none' : 'cursor-grab active:cursor-grabbing hover:border-amber-400/70'
                }`}
              >
                {logoUrl && (
                  <img
                    src={logoUrl}
                    alt="Uploaded Client Logo"
                    style={{ filter: activeFinish.filter }}
                    className="max-h-24 sm:max-h-32 w-auto mx-auto mb-2 object-contain pointer-events-none"
                  />
                )}

                {headline.trim() !== '' && (
                  <div
                    style={{
                      color: textColorHex,
                      filter:
                        finishId === 'etched'
                          ? 'drop-shadow(0 2px 8px rgba(0,0,0,0.75))'
                          : 'drop-shadow(0 4px 18px rgba(0,0,0,0.65))'
                    }}
                    className="text-xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight leading-none pointer-events-none"
                  >
                    {headline}
                  </div>
                )}

                {subline.trim() !== '' && (
                  <div
                    style={{ color: textColorHex }}
                    className="text-[9px] sm:text-xs font-extrabold uppercase tracking-[0.24em] mt-1.5 opacity-85 pointer-events-none"
                  >
                    {subline}
                  </div>
                )}
              </div>

              {/* 150MP OPTIČKA LUPA (3.2x DEEP ZOOM) */}
              {loupeEnabled && loupeHover && (
                <div
                  style={{
                    left: `${loupeCoords.x}%`,
                    top: `${loupeCoords.y}%`,
                    transform: 'translate(-50%, -50%)',
                    backgroundImage: `url(${activeBg})`,
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: '320% 320%',
                    backgroundPosition: `${loupeCoords.x}% ${loupeCoords.y}%`,
                    filter: activeAmbient.bgFilter
                  }}
                  className="pointer-events-none absolute z-30 w-40 h-40 sm:w-48 sm:h-48 rounded-full border-2 border-cyan-300 shadow-[0_15px_50px_rgba(0,0,0,0.9),0_0_25px_rgba(56,189,248,0.45)]"
                >
                  <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded bg-slate-950/90 border border-cyan-400/50 text-[9px] font-black uppercase tracking-widest text-cyan-300">
                    150MP Detail • 3.2x
                  </span>
                </div>
              )}
            </div>

            {/* DONJA TRAKA ISPOD SCENE: SLIKE IZ PAKETA + BRZI EKSPORT SPECIFIKACIJE */}
            <div className="mt-3 pt-3 border-t border-white/10 flex flex-col gap-3">
              {allSlides.length > 1 && (
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-1.5">
                    Switch Scene Inside This Bundle ({activeSlideIdx + 1}/{allSlides.length}):
                  </span>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {allSlides.slice(0, 14).map((u, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveSlideIdx(idx)}
                        className={`w-14 h-10 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer transition ${
                          activeSlideIdx === idx
                            ? 'border-amber-400 scale-105'
                            : 'border-white/15 opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img src={u} alt={`Scene ${idx + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* SEND LIVE SPECIFICATION BAR (WHATSAPP + EMAIL + COPY) */}
              <div className="rounded-2xl bg-[#0d131f] border border-white/10 p-3 flex flex-col sm:flex-row items-center justify-between gap-2.5">
                <div className="text-center sm:text-left">
                  <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 block">
                    Instant Specification Dispatch ({configCode})
                  </span>
                  <span className="text-[11px] text-slate-300">
                    Send your exact scene, finish &amp; 3D placement to WhatsApp or Email:
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleSendWhatsAppSpec}
                    className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer shadow-md"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Spec
                  </button>

                  <button
                    type="button"
                    onClick={handleSendEmailSpec}
                    className="px-3.5 py-2 rounded-xl bg-[#182234] hover:bg-cyan-400 text-cyan-300 hover:text-slate-950 border border-cyan-400/40 font-black text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5" /> Email Spec
                  </button>

                  <button
                    type="button"
                    onClick={handleCopySpec}
                    className="px-3 py-2 rounded-xl bg-[#151c28] hover:bg-slate-700 text-slate-200 border border-white/10 font-bold text-[10px] uppercase tracking-wider flex items-center gap-1 transition cursor-pointer"
                  >
                    {copiedSpec ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-amber-300" /> Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* KONTROLNI PANEL DESNO */}
          <div className="lg:col-span-4 p-4 sm:p-5 bg-[#111722] flex flex-col justify-between space-y-4">
            <div className="space-y-3.5">
              {/* 1. UPLOAD LOGOTIPA */}
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-amber-300 block mb-1.5">
                  1. Upload Client PNG / SVG Logo
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-[#1a2333] hover:bg-amber-400 hover:text-slate-950 border border-amber-400/40 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer truncate"
                  >
                    <Upload className="w-4 h-4 shrink-0" />
                    <span className="truncate">{logoFileName || 'Upload Logo'}</span>
                  </button>
                  {logoUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="px-3 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white text-xs font-bold cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </div>
              </div>

              {/* 2. LIVE TEKST */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-cyan-300 flex items-center gap-1.5">
                  <Type className="w-3.5 h-3.5" /> 2. Live Headline &amp; Tagline
                </label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="Type Headline (or clear for logo only)..."
                  className="w-full rounded-xl bg-[#090d14] border border-white/15 focus:border-amber-400 px-3 py-2 text-xs font-bold text-white outline-none"
                />
                <input
                  type="text"
                  value={subline}
                  onChange={(e) => setSubline(e.target.value)}
                  placeholder="Type Subheadline..."
                  className="w-full rounded-xl bg-[#090d14] border border-white/15 focus:border-amber-400 px-3 py-2 text-xs text-slate-200 outline-none"
                />

                <div className="flex items-center gap-1.5 pt-0.5">
                  {TEXT_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setTextColorHex(c.hex)}
                      className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold border cursor-pointer ${
                        textColorHex === c.hex
                          ? 'border-amber-400 bg-white/10 text-white'
                          : 'border-white/10 text-slate-400'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. MATERIJAL LOGOTIPA */}
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-300 flex items-center gap-1.5 mb-1.5">
                  <Layers className="w-3.5 h-3.5 text-amber-400" /> 3. Surface Finish Mode
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {FINISH_PRESETS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFinishId(f.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-[10px] font-extrabold uppercase border text-left transition cursor-pointer ${
                        finishId === f.id
                          ? 'bg-amber-400 text-slate-950 border-amber-300'
                          : 'bg-[#090d14] text-slate-300 border-white/10 hover:border-white/30'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. OSVETLJENJE SCENE (AMBIENT LIGHTING) */}
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-300 flex items-center gap-1.5 mb-1.5">
                  <Sun className="w-3.5 h-3.5 text-cyan-400" /> 4. Scene Ambient Lighting
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {AMBIENT_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setAmbientId(m.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-[10px] font-extrabold uppercase border text-left transition cursor-pointer ${
                        ambientId === m.id
                          ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                          : 'bg-[#090d14] text-slate-300 border-white/10 hover:border-white/30'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 5. 3D PERSPEKTIVA */}
              <div className="space-y-1.5 pt-1.5 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    5. 3D Angle &amp; Scale (Wall / Plaque Warp)
                  </span>
                  <button
                    type="button"
                    onClick={resetPlacement}
                    className="text-[10px] font-bold text-amber-300 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <div>
                    <span className="text-slate-400 block">Size: {scale}%</span>
                    <input
                      type="range"
                      min="35"
                      max="200"
                      value={scale}
                      onChange={(e) => setScale(Number(e.target.value))}
                      className="w-full accent-amber-400"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block">Opacity: {opacity}%</span>
                    <input
                      type="range"
                      min="25"
                      max="100"
                      value={opacity}
                      onChange={(e) => setOpacity(Number(e.target.value))}
                      className="w-full accent-amber-400"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block">3D Tilt Y: {rotY}°</span>
                    <input
                      type="range"
                      min="-45"
                      max="45"
                      value={rotY}
                      onChange={(e) => setRotY(Number(e.target.value))}
                      className="w-full accent-cyan-400"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block">3D Tilt X: {rotX}°</span>
                    <input
                      type="range"
                      min="-35"
                      max="35"
                      value={rotX}
                      onChange={(e) => setRotX(Number(e.target.value))}
                      className="w-full accent-cyan-400"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* DONJI B2B IZBOR: Karta 1 (ZIP Slike) ili Karta 2 ($1,490 React Konfigurator Buyout) */}
            <div className="pt-3 border-t border-white/10 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPurchaseMode('bundle')}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    purchaseMode === 'bundle'
                      ? 'bg-[#1b2436] border-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.2)]'
                      : 'bg-[#0b0f17] border-white/10 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="text-[9px] font-black uppercase tracking-wider text-slate-300">
                    150MP Visuals Only
                  </div>
                  <div className="text-sm font-black text-amber-300 mt-0.5">${priceDisplay}</div>
                  <div className="text-[9px] text-slate-400 leading-tight mt-0.5">
                    Clean ZIP + License
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPurchaseMode('configurator')}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    purchaseMode === 'configurator'
                      ? 'bg-gradient-to-br from-[#19283a] to-[#121c2d] border-cyan-400 shadow-[0_0_18px_rgba(56,189,248,0.25)]'
                      : 'bg-[#0b0f17] border-white/10 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="text-[9px] font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1">
                    <Code2 className="w-3 h-3" /> React Widget Buyout
                  </div>
                  <div className="text-sm font-black text-white mt-0.5">${CONFIGURATOR_BUYOUT_PRICE}</div>
                  <div className="text-[9px] text-slate-300 leading-tight mt-0.5">
                    Embed on Client Site
                  </div>
                </button>
              </div>

              <button
                type="button"
                onClick={handlePrimaryCheckout}
                className={`w-full py-3.5 rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition cursor-pointer ${
                  purchaseMode === 'configurator'
                    ? 'bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 hover:brightness-110 text-slate-950 shadow-[0_0_30px_rgba(56,189,248,0.35)]'
                    : 'bg-gradient-to-r from-amber-400 via-amber-300 to-orange-500 hover:brightness-110 text-slate-950 shadow-[0_0_30px_rgba(251,191,36,0.35)]'
                }`}
              >
                {purchaseMode === 'configurator' ? (
                  <>
                    <Code2 className="w-4 h-4" /> Buy Turnkey React Configurator ($1,490)
                  </>
                ) : (
                  <>
                    <Diamond className="w-4 h-4" /> License Full 150MP Bundle (${priceDisplay})
                  </>
                )}
              </button>

              <p className="text-[10px] text-center text-slate-400 leading-snug">
                {purchaseMode === 'configurator'
                  ? 'Full JSX Source Code + 150MP Layers + WhatsApp/Email Lead Engine (Zero Monthly Fees)'
                  : 'Includes clean unbranded 150MP Master + 4K UHD files & Commercial License'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}