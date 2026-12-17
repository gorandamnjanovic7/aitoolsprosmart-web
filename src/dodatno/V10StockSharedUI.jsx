// ============================================================================
// FAJL: src/dodatno/V10StockSharedUI.jsx
// NAMENA: Plavi Info-Modal + Lightbox BEZ SKAKANJA SLIKA + SVIH 20 SLIČICA +
//         "+ Mix" + Live Web Hero (W) + Color & CSS (C) + Print Scale (S) + 150MP Lupa (L)
// ============================================================================
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { saveStockBridgeToSession } from '../apps/shared/v10StudioBridge';
import {
  X, ChevronDown, ChevronUp, ChevronLeft, ChevronRight,
  Search, Sparkles, Layers, Crown, ArrowRight, ArrowLeft,
  Info, CheckCircle2, ShieldCheck, Plus, Check, Maximize2, Monitor, Palette
} from 'lucide-react';
import { trackV8Action } from '../utils/analytics';
import { useV10CustomMixVault, MAX_MIX_SCENES } from './V10CustomMixVaultDrawer';
import V10PrintScaleSimulator from './V10PrintScaleSimulator';
import V10LiveWebsiteHeroSimulator from './V10LiveWebsiteHeroSimulator';
import V10ColorSpecInspector from './V10ColorSpecInspector';

// eslint-disable-next-line react-refresh/only-export-components
export const toFastWebp = (url, width = 800) => {
  if (!url || typeof url !== 'string') return url;
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  if (url.includes('/upload/f_webp')) return url;
  return url.replace('/upload/', `/upload/f_webp,q_auto:good,w_${width}/`);
};

// eslint-disable-next-line react-refresh/only-export-components
export const toMasterLoupeUrl = (url) => {
  if (!url || typeof url !== 'string') return url;
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  const cleaned = url.replace(/\/upload\/f_webp,[^/]+\//, '/upload/');
  if (cleaned.includes('/upload/f_auto,q_100/')) return cleaned;
  return cleaned.replace('/upload/', '/upload/f_auto,q_100/');
};

const makeFallbackMixUid = (url = '', idx = 0) => {
  let h = 0;
  const str = String(url);
  for (let i = 0; i < str.length; i += 1) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return `lb_mix_${Math.abs(h).toString(16)}_${idx + 1}`;
};

// ============================================================================
// 0. GORNJA TRAKA SA 3 TABA + SAFIRNO-PLAVI INFORMATIVNI MODAL
// ============================================================================
const TOP_TABS_MODAL_CONTENT = {
  vault1: {
    badge: 'DIVISION ARCHIVE 01 • FLAGSHIP LUXURY & SAAS',
    title: 'Stock Vault I — 14 Luxury, Real Estate & SaaS Divisions',
    subtitle: 'Your primary commercial vault engineered for high-ticket websites, luxury real estate, hospitality, horology, and dark-mode SaaS hero sections.',
    howItWorks: [
      'Filter instantly across 14 specialized B2B tabs (Real Estate Villas, Luxury Interiors, Obsidian 21:9 Web Heroes, Watches, Home Tech, Exotic Auto & Michelin Food).',
      'Open any image to test Live Website Hero (W), extract HEX/CSS Colors (C), check 24m VIP Jet Print Scale (S), or inspect 150MP detail at 3x/5x zoom (L).',
      'License complete 20-scene ($149) or 45-scene ($499) ZIP bundles, or click "+ Mix" on thumbnails to cherry-pick scenes.'
    ],
    whyUseful: 'Eliminates $15,000+ studio & location shoot costs. Every image is delivered in Triple Resolution (150MP Master Print JPG + 4K UHD + Web-Ready WebP), 100% unbranded, zero logos, and cleared for immediate client campaigns.'
  },
  vault2: {
    badge: 'DIVISION ARCHIVE 02 • OPTICAL, CINEMA & RELICS',
    title: 'Stock Vault II — Cinema Key-Art, 1:1 Macro, Landscapes & Imperial Relics',
    subtitle: 'Our specialized optical camera archive built with Tilt-Shift, 100mm 1:1 Macro, Anamorphic Cinema, and Torch-Lit Relic physics.',
    howItWorks: [
      'Explore 10 dedicated optical divisions including Commercial Studio Products, Landscapes & Travel, 1:1 Macro Surface Textures, Night Long-Exposures, Cinema Frames & Imperial Relics.',
      'Every thumbnail supports Live Website Hero preview, Auto HEX/CSS Palette Extractor, 24m Print Scale Simulation, 3x/5x Loupe, and "+ Mix" cart sync.',
      'Every bundle includes organized 150MP Master Print, 4K UHD, and fast-loading WebP folders with commercial licensing.'
    ],
    whyUseful: 'Gives creative directors, film/game studios, and print agencies rare anamorphic key-art, tactile material macros, and dramatic dark-obsidian relics that cannot be found on generic stock websites.'
  },
  mixcart: {
    badge: 'B2B MIX & MATCH BUILDER • FLAT $349 BUNDLE',
    title: 'Custom 20-Scene Mix Cart — Build Your Own Cross-Niche Vault',
    subtitle: 'Why buy 4 separate industry packs when your campaign needs specific scenes from Real Estate, Interiors, Cinema, and Billboards?',
    howItWorks: [
      'Click "+ Mix" on ANY card cover, small thumbnail, or directly inside the Full-Screen Lightbox across Stock Vault I, Stock Vault II, and Mockups.',
      'Your hand-picked scenes are saved automatically in your Mix Cart (up to 20 scenes total) and can be shared via a branded Client Pitch Link!',
      'Open the cart anytime to review your 20 slots, choose Standard Commercial ($349) or Global Enterprise ($590), and checkout in one click.'
    ],
    whyUseful: 'Saves agencies over 55% on multi-niche campaigns! Instead of spending $600–$800 on multiple full packs, you get the exact 20 scenes (in 150MP + 4K + WebP) tailored to your client’s brief.'
  }
};

export const V10TopVaultNavigatorBar = ({
  currentVault = 'vault1',
  mixCount = 0,
  maxScenes = 20,
  onNavigateVault,
  onOpenMixDrawer
}) => {
  const [activeInfoKey, setActiveInfoKey] = useState(null);

  useEffect(() => {
    if (!activeInfoKey) return;
    const onKey = (e) => { if (e.key === 'Escape') setActiveInfoKey(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeInfoKey]);

  const modalData = activeInfoKey ? TOP_TABS_MODAL_CONTENT[activeInfoKey] : null;

  const handlePrimaryAction = () => {
    const key = activeInfoKey;
    setActiveInfoKey(null);
    if (key === 'mixcart') { if (onOpenMixDrawer) onOpenMixDrawer(); return; }
    if (key === 'vault2' && currentVault !== 'vault2') { if (onNavigateVault) onNavigateVault('/stock-2'); return; }
    if (key === 'vault1' && currentVault !== 'vault1') { if (onNavigateVault) onNavigateVault('/stock'); }
  };

  return (
    <>
      <div className="mb-6 rounded-3xl bg-gradient-to-r from-[#121928] via-[#192438] to-[#121928] border-2 border-[#C5A059]/65 p-3.5 sm:p-5 shadow-[0_18px_45px_rgba(0,0,0,0.65)] flex flex-col lg:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
          <button
            type="button"
            onClick={() => { trackV8Action('top_tab_info_modal_opened', { tab: 'vault1' }); setActiveInfoKey('vault1'); }}
            className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all cursor-pointer shadow-md border ${
              currentVault === 'vault1'
                ? 'bg-gradient-to-r from-[#C5A059] via-[#E2C383] to-[#C5A059] text-[#0B0E14] border-[#F3E5AB] hover:brightness-110'
                : 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-200 shadow-[0_0_25px_rgba(251,191,36,0.35)] hover:scale-[1.02]'
            }`}
          >
            {currentVault === 'vault2' ? <ArrowLeft size={15} strokeWidth={2.8} /> : <Layers size={15} />}
            <span>{currentVault === 'vault1' ? 'Stock Vault I (Active • 14 Luxury & SaaS Divisions)' : 'Stock Vault I (Real Estate, Interiors, Obsidian & Tech)'}</span>
            <Info size={14} className="opacity-80 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => { trackV8Action('top_tab_info_modal_opened', { tab: 'vault2' }); setActiveInfoKey('vault2'); }}
            className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all cursor-pointer border ${
              currentVault === 'vault2'
                ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400/70 hover:bg-emerald-500/35'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-200 shadow-[0_0_25px_rgba(16,185,129,0.45)] hover:scale-[1.02]'
            }`}
          >
            <Sparkles size={15} />
            <span>{currentVault === 'vault2' ? 'Stock Vault II (Active • 10 Optical, Cinema & Relic Divisions)' : 'Explore Stock Vault II (Cinema, Macro, Landscapes & Imperial Relics)'}</span>
            {currentVault === 'vault1' && <ArrowRight size={15} strokeWidth={2.8} />}
            <Info size={14} className="opacity-80 shrink-0" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => { trackV8Action('top_tab_info_modal_opened', { tab: 'mixcart' }); setActiveInfoKey('mixcart'); }}
          className="px-4 sm:px-5 py-2.5 rounded-xl bg-[#0B162C] hover:bg-sky-500 text-sky-200 hover:text-slate-950 border border-sky-400/60 text-[11px] font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-[0_0_20px_rgba(56,189,248,0.2)]"
        >
          <Layers size={14} />
          <span>Custom Mix Cart ({mixCount}/{maxScenes})</span>
          <Info size={14} className="opacity-85 shrink-0" />
        </button>
      </div>

      {modalData && createPortal(
        <div className="fixed inset-0 z-[999999] bg-[#040914]/85 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 font-sans" onClick={() => setActiveInfoKey(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl rounded-[2rem] bg-gradient-to-b from-[#0D1E3A] via-[#0A172E] to-[#071022] border-2 border-sky-400/60 shadow-[0_25px_90px_rgba(0,0,0,0.9),0_0_50px_rgba(56,189,248,0.28)] overflow-hidden text-white relative">
            <div className="h-1.5 w-full bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-500" />
            <div className="px-6 sm:px-8 pt-6 pb-5 border-b border-sky-400/20 flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-300/40 text-cyan-200 text-[10px] font-black uppercase tracking-[0.2em] mb-2.5">
                  <Sparkles size={12} className="text-cyan-300" /> {modalData.badge}
                </span>
                <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white leading-snug">{modalData.title}</h3>
                <p className="text-xs sm:text-sm text-sky-100/85 mt-1.5 leading-relaxed">{modalData.subtitle}</p>
              </div>
              <button type="button" onClick={() => setActiveInfoKey(null)} className="p-2.5 rounded-full bg-[#13294B] hover:bg-sky-400 text-sky-200 hover:text-slate-950 border border-sky-400/40 transition cursor-pointer shrink-0">
                <X size={20} strokeWidth={2.6} />
              </button>
            </div>

            <div className="px-6 sm:px-8 py-6 space-y-5 max-h-[70vh] overflow-y-auto">
              <div className="rounded-2xl bg-[#071224]/90 border border-sky-400/25 p-5">
                <div className="text-[11px] font-black uppercase tracking-[0.18em] text-cyan-300 mb-3 flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-sky-400" /> How This Feature Works
                </div>
                <ul className="space-y-2.5">
                  {modalData.howItWorks.map((step, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-xs sm:text-[13.5px] text-slate-100 leading-relaxed">
                      <span className="w-5 h-5 rounded-full bg-sky-500/25 border border-sky-400/50 text-cyan-200 text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-gradient-to-r from-sky-500/15 via-blue-600/15 to-cyan-500/15 border border-cyan-300/35 p-5">
                <div className="text-[11px] font-black uppercase tracking-[0.18em] text-cyan-200 mb-1.5 flex items-center gap-2">
                  <ShieldCheck size={16} className="text-cyan-300" /> Why This Is Valuable For Your Agency &amp; Brand
                </div>
                <p className="text-xs sm:text-[13.5px] text-sky-50 leading-relaxed font-medium">{modalData.whyUseful}</p>
              </div>
            </div>

            <div className="px-6 sm:px-8 py-4 bg-[#060E1D] border-t border-sky-400/20 flex flex-col sm:flex-row items-center justify-between gap-3">
              <button type="button" onClick={() => setActiveInfoKey(null)} className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#102342] hover:bg-[#17315B] text-sky-200 border border-sky-400/30 text-xs font-extrabold uppercase tracking-wider transition cursor-pointer">
                Got It • Close Guide
              </button>
              <button type="button" onClick={handlePrimaryAction} className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-400 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(56,189,248,0.45)] cursor-pointer">
                {activeInfoKey === 'mixcart' ? (
                  <><Layers size={15} /><span>Open My Custom Mix Cart ({mixCount}/{maxScenes})</span><ArrowRight size={15} strokeWidth={2.8} /></>
                ) : activeInfoKey === 'vault2' ? (
                  currentVault === 'vault2' ? <><CheckCircle2 size={15} /><span>Browse Stock Vault II Below</span></> : <><Sparkles size={15} /><span>Proceed to Stock Vault II Now</span><ArrowRight size={15} strokeWidth={2.8} /></>
                ) : currentVault === 'vault1' ? (
                  <><CheckCircle2 size={15} /><span>Browse Stock Vault I Below</span></>
                ) : (
                  <><ArrowLeft size={15} strokeWidth={2.8} /><span>Return to Stock Vault I Now</span></>
                )}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

// 1. KOMPONENTA ZA STRUKTURIRAN OPIS PAKETA NA KARTICAMA
export const FormattedVaultDescription = ({ rawText = '' }) => {
  const [expanded, setExpanded] = useState(false);
  const lines = String(rawText || '').split('\n').map((l) => l.trim()).filter(Boolean);
  const isLongText = rawText.length > 430 || lines.length > 5;

  return (
    <div className="mb-5 rounded-2xl bg-[#0B0E14] border border-white/12 p-4 sm:p-5 flex flex-col justify-between">
      <div className={`space-y-2.5 pr-1 transition-all ${!expanded ? 'lg:h-[235px] overflow-y-auto' : 'h-auto'}`} style={{ scrollbarWidth: 'thin', scrollbarColor: '#C5A059 #0B0E14' }}>
        {lines.map((line, idx) => {
          const cleanLine = line.replace(/^[-•▸]\s*/, '');
          const isHeaderLine = /:$/.test(cleanLine) || cleanLine.toUpperCase().startsWith("WHAT'S INCLUDED") || cleanLine.toUpperCase().startsWith('UNIFIED ') || (cleanLine.toUpperCase().includes('DELIVERY:') && idx === 0);
          const isSpecItem = /^[-•▸]/.test(line) || /^\d+x\s/i.test(cleanLine) || /^100%\s/i.test(cleanLine);

          if (isHeaderLine) {
            return <div key={idx} className="text-[11px] sm:text-xs font-black uppercase tracking-[0.12em] text-[#F3E5AB] border-b border-[#C5A059]/25 pb-1.5 pt-1">{cleanLine}</div>;
          }
          if (isSpecItem) {
            const dashSplit = cleanLine.includes(' — ') ? cleanLine.split(' — ') : cleanLine.includes(': ') ? cleanLine.split(': ') : null;
            return (
              <div key={idx} className="flex items-start gap-2.5 text-[13px] sm:text-[13.5px] leading-[1.6] text-[#ECE8DF]">
                <span className="text-[#C5A059] font-black mt-0.5 shrink-0">▸</span>
                <p className="text-left">{dashSplit ? <><strong className="text-[#F3E5AB] font-extrabold">{dashSplit[0]}:</strong> <span>{dashSplit.slice(1).join(' — ')}</span></> : cleanLine}</p>
              </div>
            );
          }
          return <p key={idx} className="text-[13px] sm:text-[13.5px] leading-[1.68] text-[#EDEAE2] font-normal text-left sm:text-justify">{cleanLine}</p>;
        })}
      </div>
      <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">sRGB ICC • Cleaned EXIF • Commercial Ready</span>
        {isLongText ? (
          <button type="button" onClick={() => setExpanded((prev) => !prev)} className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-[#F3E5AB] hover:text-white transition cursor-pointer">
            {expanded ? <><ChevronUp size={13} className="text-[#C5A059]" /> Collapse Specs</> : <><ChevronDown size={13} className="text-[#C5A059]" /> Expand Full Specs</>}
          </button>
        ) : (
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#C5A059]">Verified Archive</span>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 2. FULLSCREEN LIGHTBOX SA SVIH 5 PROFESIONALNIH REŽIMA
// ============================================================================
export const FullScreenLightbox = ({
  images = [],
  currentIndex = 0,
  title = '',
  mixItemsMeta = [],
  onClose,
  onSelectIndex
}) => {
  const [highResLoaded, setHighResLoaded] = useState(false);
  const [loupeActive, setLoupeActive] = useState(false);
  const [loupeZoom, setLoupeZoom] = useState(3);
  const [loupeVisible, setLoupeVisible] = useState(false);
  const [loupePos, setLoupePos] = useState({ pxX: 0, pxY: 0, width: 0, height: 0 });
  const [scaleSimActive, setScaleSimActive] = useState(false);
  const [webHeroActive, setWebHeroActive] = useState(false);
  const [colorSpecActive, setColorSpecActive] = useState(false);

  const navigate = useNavigate();
  const imgWrapperRef = useRef(null);
  const activeThumbRef = useRef(null);

  const handleLightboxBridge = (targetRoute) => {
    if (!currentUrl) return;
    const cleanTitle = String(title || 'V10 150MP Bundle').replace(/\s*—\s*(THUMBNAILS|PREVIEW)$/i, '').trim();
    const isVault2 = title.toUpperCase().includes('VAULT II') || window.location.pathname.startsWith('/stock-2');
    const saved = saveStockBridgeToSession({
      imageUrl: currentUrl,
      title: cleanTitle,
      division: isVault2 ? 'Stock Vault II' : 'Stock Vault I',
      returnUrl: isVault2 ? '/stock-2' : '/stock',
    });
    if (!saved) return;
    onClose?.();
    window.scrollTo(0, 0);
    navigate(targetRoute);
  };

  const { mixItems, isSceneInMix, toggleSceneInMix } = useV10CustomMixVault();

  const total = images.length;
  const safeIndex = total > 0 ? ((currentIndex % total) + total) % total : 0;
  const currentUrl = total > 0 ? images[safeIndex] : null;
  const masterLoupeSrc = currentUrl ? toMasterLoupeUrl(currentUrl) : '';

  const getSceneMixObjAtIndex = (idx) => {
    const explicit = Array.isArray(mixItemsMeta) ? mixItemsMeta[idx] : null;
    if (explicit && explicit.uid) return explicit;
    const rawTitle = String(title || 'V10 Vault').replace(/\s*—\s*(THUMBNAILS|PREVIEW)$/i, '').trim();
    const targetUrl = images[idx] || '';
    return {
      uid: makeFallbackMixUid(targetUrl, idx),
      storeSection: title.toUpperCase().includes('VAULT II') ? 'STOCK II' : 'STOCK VAULT',
      paketId: '',
      paketTitle: rawTitle,
      volTitle: '',
      slotLabel: `#${idx + 1}`,
      imageUrl: toFastWebp(targetUrl, 500)
    };
  };

  const currentSceneMixObj = getSceneMixObjAtIndex(safeIndex);
  const isCurrentSelectedInMix = isSceneInMix(currentSceneMixObj.uid);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setHighResLoaded(false);
      setLoupeVisible(false);
    });
    return () => { active = false; };
  }, [currentUrl]);

  useEffect(() => {
    if (activeThumbRef.current) {
      activeThumbRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest'
      });
    }
  }, [safeIndex]);

  useEffect(() => {
    if (currentUrl) {
      document.body.style.overflow = 'hidden';
      trackV8Action('image_zoom', { event_category: 'Engagement', slide_index: safeIndex + 1 });
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [currentUrl, safeIndex]);

  useEffect(() => {
    if (total <= 1) return;
    [1, 2, 3, -1].forEach((offset) => {
      const target = images[(safeIndex + offset + total) % total];
      if (target) {
        const pre = new window.Image();
        pre.src = toFastWebp(target, 2400);
      }
    });
  }, [images, safeIndex, total]);

  useEffect(() => {
    if (!loupeActive || !masterLoupeSrc) return;
    const preMaster = new window.Image();
    preMaster.src = masterLoupeSrc;
  }, [loupeActive, masterLoupeSrc]);

  useEffect(() => {
    if (!currentUrl) return;
    const handleKeyDown = (e) => {
      const tag = (e.target?.tagName || '').toUpperCase();
      const isTypingInInput = tag === 'INPUT' || tag === 'TEXTAREA';

      if (e.key === 'Escape') { e.preventDefault(); onClose(); }
      else if (!isTypingInInput && e.key === 'ArrowRight' && total > 1) { e.preventDefault(); onSelectIndex((safeIndex + 1) % total); }
      else if (!isTypingInInput && e.key === 'ArrowLeft' && total > 1) { e.preventDefault(); onSelectIndex((safeIndex - 1 + total) % total); }
      else if (!isTypingInInput && (e.key === 'l' || e.key === 'L')) {
        e.preventDefault();
        setScaleSimActive(false); setWebHeroActive(false); setColorSpecActive(false);
        setLoupeActive((prev) => !prev);
      } else if (!isTypingInInput && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        setLoupeActive(false); setWebHeroActive(false); setColorSpecActive(false);
        setScaleSimActive((prev) => !prev);
      } else if (!isTypingInInput && (e.key === 'w' || e.key === 'W')) {
        e.preventDefault();
        setLoupeActive(false); setScaleSimActive(false); setColorSpecActive(false);
        setWebHeroActive((prev) => !prev);
      } else if (!isTypingInInput && (e.key === 'c' || e.key === 'C')) {
        e.preventDefault();
        setLoupeActive(false); setScaleSimActive(false); setWebHeroActive(false);
        setColorSpecActive((prev) => !prev);
      } else if (!isTypingInInput && (e.key === 'm' || e.key === 'M')) {
        e.preventDefault();
        toggleSceneInMix(getSceneMixObjAtIndex(safeIndex));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  if (!currentUrl) return null;

  const updateLoupePosition = (clientX, clientY) => {
    if (!imgWrapperRef.current) return;
    const rect = imgWrapperRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const clampedX = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const clampedY = Math.max(0, Math.min(rect.height, clientY - rect.top));
    setLoupePos({ pxX: clampedX, pxY: clampedY, width: rect.width, height: rect.height });
    setLoupeVisible(true);
  };

  const loupeDiameter = 210;
  const bgWidthPx = loupePos.width * loupeZoom;
  const bgHeightPx = loupePos.height * loupeZoom;
  const bgPosX = -(loupePos.pxX * loupeZoom - loupeDiameter / 2);
  const bgPosY = -(loupePos.pxY * loupeZoom - loupeDiameter / 2);

  return createPortal(
    <div className="fixed inset-0 z-[999999] bg-[#06080C]/95 backdrop-blur-xl flex flex-col items-center justify-center p-3 sm:p-5 select-none" onClick={onClose}>
      {/* GORNJA KOMANDNA TRAKA */}
      <div className="w-full max-w-6xl flex flex-wrap items-center justify-between gap-2 mb-2.5 z-[1000000] px-1" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <span className="bg-[#C5A059] text-[#0B0E14] text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded-full shadow-lg shrink-0">
            {safeIndex + 1} / {total}
          </span>
          {title && <span className="text-xs font-black uppercase tracking-wider text-[#F3E5AB] truncate max-w-[130px] sm:max-w-[200px]">{title}</span>}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {/* 1. DUGME "+ MIX" (M) */}
          <button
            type="button"
            onClick={() => toggleSceneInMix(currentSceneMixObj)}
            className={`px-3 py-2 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-wider border-2 flex items-center gap-1 transition-all cursor-pointer shadow-lg ${
              isCurrentSelectedInMix
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-200 scale-105'
                : 'bg-[#0B162C] hover:bg-[#C5A059] text-[#F3E5AB] hover:text-[#0B0E14] border-[#C5A059]'
            }`}
          >
            {isCurrentSelectedInMix ? <Check size={13} strokeWidth={3} /> : <Plus size={13} strokeWidth={3} />}
            <span>{isCurrentSelectedInMix ? `In Mix (${mixItems.length}/${MAX_MIX_SCENES})` : `+ Mix (${mixItems.length}/${MAX_MIX_SCENES})`}</span>
          </button>

          {/* 2. LIVE WEBSITE HERO TESTER (W) */}
          <button
            type="button"
            onClick={() => {
              setWebHeroActive((prev) => !prev);
              setScaleSimActive(false); setLoupeActive(false); setColorSpecActive(false);
            }}
            className={`px-3 py-2 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-wider border-2 flex items-center gap-1.5 transition-all cursor-pointer ${
              webHeroActive
                ? 'bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-300 text-slate-950 border-white shadow-[0_0_25px_rgba(192,132,252,0.6)] scale-105'
                : 'bg-[#17122B] hover:bg-[#231B42] text-fuchsia-200 border-fuchsia-400/60'
            }`}
          >
            <Monitor size={13} strokeWidth={2.6} />
            <span>{webHeroActive ? 'Web Hero: ON' : 'Live Web Hero'}</span>
          </button>

          {/* 🔥 3. NOVO DUGME: COLOR & CSS SPEC INSPECTOR (C) 🔥 */}
          <button
            type="button"
            onClick={() => {
              setColorSpecActive((prev) => !prev);
              setWebHeroActive(false); setScaleSimActive(false); setLoupeActive(false);
            }}
            className={`px-3 py-2 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-wider border-2 flex items-center gap-1.5 transition-all cursor-pointer ${
              colorSpecActive
                ? 'bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 text-slate-950 border-white shadow-[0_0_25px_rgba(52,211,153,0.55)] scale-105'
                : 'bg-[#0B221D] hover:bg-[#11332B] text-emerald-200 border-emerald-400/60'
            }`}
          >
            <Palette size={13} strokeWidth={2.6} />
            <span>{colorSpecActive ? 'Color & CSS: ON' : 'Color & CSS'}</span>
          </button>

          {/* 4. PRINT & VIP JET SCALE SIMULATOR (S) */}
          <button
            type="button"
            onClick={() => {
              setScaleSimActive((prev) => !prev);
              setWebHeroActive(false); setLoupeActive(false); setColorSpecActive(false);
            }}
            className={`px-3 py-2 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-wider border-2 flex items-center gap-1.5 transition-all cursor-pointer ${
              scaleSimActive
                ? 'bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-400 text-slate-950 border-white shadow-[0_0_25px_rgba(56,189,248,0.55)] scale-105'
                : 'bg-[#0B162C] hover:bg-[#13264A] text-sky-200 border-sky-400/60'
            }`}
          >
            <Maximize2 size={13} strokeWidth={2.6} />
            <span>{scaleSimActive ? 'Print Scale: ON' : 'Print & Jet'}</span>
          </button>

          {/* 5. 150MP OPTIČKA LUPA (L) */}
          <button
            type="button"
            onClick={() => {
              setScaleSimActive(false); setWebHeroActive(false); setColorSpecActive(false);
              setLoupeActive((prev) => !prev);
            }}
            className={`px-3 py-2 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-wider border-2 flex items-center gap-1.5 transition-all cursor-pointer ${
              loupeActive
                ? 'bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] text-[#0B0E14] border-[#F3E5AB] shadow-[0_0_25px_rgba(197,160,89,0.55)] scale-105'
                : 'bg-[#121722] hover:bg-[#1A2232] text-[#F3E5AB] border-[#C5A059]/60'
            }`}
          >
            <Search size={13} strokeWidth={2.6} />
            <span>{loupeActive ? `Loupe ${loupeZoom}x` : '150MP Loupe'}</span>
          </button>

          <div className="inline-flex items-center rounded-full bg-[#0B0E14] border border-[#C5A059]/50 p-0.5">
            {[3, 5].map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => {
                  setScaleSimActive(false); setWebHeroActive(false); setColorSpecActive(false);
                  setLoupeZoom(z); setLoupeActive(true);
                }}
                className={`px-2 py-1 rounded-full text-[10px] font-black uppercase transition cursor-pointer ${
                  loupeActive && loupeZoom === z ? 'bg-[#C5A059] text-[#0B0E14]' : 'text-slate-300 hover:text-[#F3E5AB]'
                }`}
              >
                {z}x
              </button>
            ))}
          </div>

          {/* 1-Click Studio Bridge inside Lightbox Preview */}
          <button
            type="button"
            onClick={() => handleLightboxBridge('/apps/ad-campaign-engine')}
            className="px-3 py-2 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-wider border-2 flex items-center gap-1.5 transition-all cursor-pointer bg-[#0B1E18] hover:bg-emerald-400 text-emerald-200 hover:text-slate-950 border-emerald-400/60"
          >
            <Layers size={13} strokeWidth={2.6} />
            <span>18 Ad Formats →</span>
          </button>

          <button
            type="button"
            onClick={() => handleLightboxBridge('/apps/mockup-composer')}
            className="px-3 py-2 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-wider border-2 flex items-center gap-1.5 transition-all cursor-pointer bg-[#1A160B] hover:bg-[#C5A059] text-[#F3E5AB] hover:text-slate-950 border-[#C5A059]/70"
          >
            <Sparkles size={13} strokeWidth={2.6} />
            <span>3D Billboard →</span>
          </button>

          <button type="button" onClick={(e) => { e.stopPropagation(); onClose(); }} className="bg-[#C5A059] hover:bg-[#D4AF37] text-[#0B0E14] p-2.5 rounded-full font-black transition-all hover:scale-105 cursor-pointer shadow-2xl">
            <X size={20} strokeWidth={2.6} />
          </button>
        </div>
      </div>

      {/* GLAVNI PRIKAZ PO AKTIVNOM ALATU */}
      {colorSpecActive ? (
        <V10ColorSpecInspector imageUrl={toFastWebp(currentUrl, 1200)} title={title} />
      ) : webHeroActive ? (
        <V10LiveWebsiteHeroSimulator imageUrl={toFastWebp(currentUrl, 2400)} />
      ) : scaleSimActive ? (
        <V10PrintScaleSimulator imageUrl={toFastWebp(currentUrl, 2400)} jetReferenceUrl="/jets/22.webp" />
      ) : (
        <div className="relative w-full max-w-6xl flex-1 flex items-center justify-center min-h-0">
          {total > 1 && (
            <button type="button" onClick={(e) => { e.stopPropagation(); onSelectIndex((safeIndex - 1 + total) % total); }} className="absolute left-1 sm:left-3 z-[1000000] bg-[#0B0E14]/90 hover:bg-[#C5A059] text-[#F3E5AB] hover:text-[#0B0E14] border-2 border-[#C5A059]/70 p-3 sm:p-4 rounded-full transition-all hover:scale-110 cursor-pointer shadow-[0_10px_30px_rgba(0,0,0,0.8)]">
              <ChevronLeft size={28} strokeWidth={2.5} />
            </button>
          )}

          <div
            ref={imgWrapperRef}
            onClick={(e) => { e.stopPropagation(); if (!loupeActive) { setLoupeActive(true); updateLoupePosition(e.clientX, e.clientY); } }}
            onPointerEnter={(e) => { if (loupeActive) updateLoupePosition(e.clientX, e.clientY); }}
            onPointerMove={(e) => { if (loupeActive) updateLoupePosition(e.clientX, e.clientY); }}
            onPointerDown={(e) => { if (loupeActive) updateLoupePosition(e.clientX, e.clientY); }}
            onPointerLeave={() => setLoupeVisible(false)}
            className={`relative flex items-center justify-center max-w-full max-h-[73vh] rounded-2xl overflow-hidden ${loupeActive ? 'cursor-none touch-none' : 'cursor-zoom-in'}`}
          >
            {!highResLoaded && (
              <img
                src={toFastWebp(currentUrl, 600)}
                alt="Preview"
                className="w-[84vw] max-w-5xl max-h-[73vh] aspect-[16/9] object-cover rounded-2xl border border-[#C5A059]/40 blur-sm opacity-95 pointer-events-none"
              />
            )}
            <img
              key={currentUrl}
              src={toFastWebp(currentUrl, 2400)}
              onLoad={() => setHighResLoaded(true)}
              alt="150MP Full Screen Inspection"
              className={`max-w-full max-h-[73vh] object-contain rounded-2xl shadow-2xl border border-[#C5A059]/40 transition-opacity duration-150 pointer-events-none ${highResLoaded ? 'opacity-100 relative' : 'opacity-0 absolute inset-0 m-auto'}`}
            />

            {!loupeActive && highResLoaded && (
              <div className="pointer-events-none absolute bottom-3 right-3 bg-[#0B0E14]/85 backdrop-blur-md border border-[#C5A059]/60 text-[#F3E5AB] px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-lg">
                <Search size={12} className="text-[#C5A059]" /> L Loupe • W Web Hero • C Colors • S Scale
              </div>
            )}

            {loupeActive && loupeVisible && loupePos.width > 0 && (
              <div
                style={{
                  width: `${loupeDiameter}px`,
                  height: `${loupeDiameter}px`,
                  left: `${loupePos.pxX}px`,
                  top: `${loupePos.pxY}px`,
                  transform: 'translate(-50%, -50%)',
                  backgroundImage: `url("${masterLoupeSrc}")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: `${bgWidthPx}px ${bgHeightPx}px`,
                  backgroundPosition: `${bgPosX}px ${bgPosY}px`
                }}
                className="pointer-events-none absolute z-30 rounded-full border-[3px] border-[#F3E5AB] ring-4 ring-[#C5A059]/50 shadow-[0_20px_60px_rgba(0,0,0,0.95),inset_0_0_22px_rgba(0,0,0,0.55)] bg-[#080A0F]"
              >
                <div className="absolute inset-0 flex items-center justify-center opacity-35">
                  <div className="w-4 h-[1px] bg-[#F3E5AB]" />
                  <div className="h-4 w-[1px] bg-[#F3E5AB] absolute" />
                </div>
                <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-[#0B0E14] border border-[#C5A059] text-[9px] font-black uppercase tracking-widest text-[#F3E5AB] shadow-md">
                  150MP • {loupeZoom}X OPTICS
                </span>
              </div>
            )}
          </div>

          {total > 1 && (
            <button type="button" onClick={(e) => { e.stopPropagation(); onSelectIndex((safeIndex + 1) % total); }} className="absolute right-1 sm:right-3 z-[1000000] bg-[#0B0E14]/90 hover:bg-[#C5A059] text-[#F3E5AB] hover:text-[#0B0E14] border-2 border-[#C5A059]/70 p-3 sm:p-4 rounded-full transition-all hover:scale-110 cursor-pointer shadow-[0_10px_30px_rgba(0,0,0,0.8)]">
              <ChevronRight size={28} strokeWidth={2.5} />
            </button>
          )}
        </div>
      )}

      {/* DONJA TRAKA SA SVIH 20 SLIČICA + AUTO-SCROLL */}
      {total > 1 && (
        <div
          className="w-full max-w-6xl mt-2.5 pt-1.5 z-[1000000] overflow-x-auto"
          style={{ scrollbarWidth: 'thin', scrollbarColor: '#C5A059 #0B0E14' }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2.5 px-3 pb-1.5 w-max mx-auto">
            {images.map((thumbUrl, idx) => {
              const itemMixObj = getSceneMixObjAtIndex(idx);
              const picked = isSceneInMix(itemMixObj.uid);
              const isCurrent = idx === safeIndex;

              return (
                <div
                  key={idx}
                  ref={isCurrent ? activeThumbRef : null}
                  onClick={() => onSelectIndex(idx)}
                  className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer group ${
                    isCurrent
                      ? 'border-[#F3E5AB] ring-2 ring-[#C5A059] scale-105 opacity-100'
                      : 'border-white/15 opacity-70 hover:opacity-100 hover:border-[#C5A059]/70'
                  }`}
                >
                  <img src={toFastWebp(thumbUrl, 320)} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); toggleSceneInMix(itemMixObj); }}
                    title={picked ? 'Remove from Custom Mix' : 'Add to Custom Mix ($349)'}
                    className={`absolute top-0.5 left-0.5 z-20 px-1.5 py-0.5 rounded-md text-[8px] font-black uppercase flex items-center gap-0.5 cursor-pointer shadow border transition ${
                      picked
                        ? 'bg-emerald-500 text-slate-950 border-emerald-200'
                        : 'bg-[#0B0E14]/90 hover:bg-[#C5A059] text-[#F3E5AB] hover:text-[#0B0E14] border-[#C5A059]/80'
                    }`}
                  >
                    {picked ? <Check size={9} strokeWidth={3} /> : <Plus size={9} strokeWidth={3} />}
                    <span>{picked ? 'In' : 'Mix'}</span>
                  </button>
                  <span className="absolute bottom-0 right-0.5 text-[8px] font-black text-[#F3E5AB] bg-black/85 px-1 rounded">
                    {itemMixObj.slotLabel || `#${idx + 1}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>,
    document.body
  );
};

// 3. JASNO VIDLJIV VODIČ ZA KUPCE (SVE 4 OPCIJE NA SAJTU)
export const V10BuyerToolkitSection = ({
  mixCount = 0,
  maxScenes = 20,
  mixPrice = '349.00',
  onOpenMixCart,
  onSwitchVault,
  switchVaultLabel = 'Visit Stock Vault II Divisions →'
}) => (
  <div className="mb-10 rounded-3xl bg-[#111622] border border-[#C5A059]/45 p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.55)]">
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-5 mb-6 border-b border-white/10">
      <div>
        <span className="text-[10px] font-black uppercase tracking-[0.22em] text-[#C5A059] block">
          Interactive B2B Buyer Toolkit • How To Inspect, Test &amp; License
        </span>
        <h2 className="text-lg sm:text-2xl font-black uppercase tracking-tight text-white mt-0.5">
          4 Ways To Inspect, Customize &amp; License V10 150MP Assets
        </h2>
      </div>
      <button
        type="button"
        onClick={onOpenMixCart}
        className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#E2C383] to-[#C5A059] hover:brightness-110 text-[#0B0E14] font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer shadow-lg shrink-0"
      >
        <Layers size={15} />
        <span>Open Custom 20-Scene Vault ({mixCount}/{maxScenes})</span>
      </button>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <div className="rounded-2xl bg-[#0B0E14] border border-white/12 p-5 flex flex-col justify-between">
        <div>
          <div className="w-10 h-10 rounded-xl bg-[#C5A059]/15 border border-[#C5A059]/40 flex items-center justify-center mb-3">
            <Search className="w-5 h-5 text-[#F3E5AB]" />
          </div>
          <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#F3E5AB] mb-1.5">
            1. Loupe, Web Hero, CSS &amp; Scale
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Open any scene: press <strong className="text-fuchsia-300">W</strong> for Live Web Hero, <strong className="text-emerald-300">C</strong> for HEX/CSS Palette, <strong className="text-cyan-300">S</strong> for 24m Jet Scale, or <strong className="text-white">L</strong> for 3x/5x Loupe!
          </p>
        </div>
        <span className="mt-3 pt-2.5 border-t border-white/10 text-[10px] font-extrabold uppercase tracking-widest text-emerald-400">
          ● Active on Every Thumbnail
        </span>
      </div>

      <div className="rounded-2xl bg-[#0B0E14] border border-white/12 p-5 flex flex-col justify-between">
        <div>
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center mb-3">
            <Sparkles className="w-5 h-5 text-cyan-300" />
          </div>
          <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-cyan-300 mb-1.5">
            2. Live 3D Brand &amp; Logo Tester
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Click <strong className="text-white">&quot;Test Your Logo / Text&quot;</strong> on any card to upload your client&apos;s PNG/SVG logo, test 24K Gold or Etched Glass finishes, or license the widget (<strong className="text-cyan-300">$1,490 Buyout</strong>).
          </p>
        </div>
        <span className="mt-3 pt-2.5 border-t border-white/10 text-[10px] font-extrabold uppercase tracking-widest text-cyan-300">
          ● Instant WhatsApp / Email Spec
        </span>
      </div>

      <div className="rounded-2xl bg-[#0B0E14] border border-[#C5A059]/45 p-5 flex flex-col justify-between">
        <div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center mb-3">
            <Layers className="w-5 h-5 text-emerald-400" />
          </div>
          <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-emerald-300 mb-1.5">
            3. Custom 20-Scene Mix (${mixPrice})
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Click <strong className="text-[#F3E5AB]">&quot;+ Mix&quot;</strong> across <strong className="text-white">Vault I, Vault II &amp; Mockups</strong> to build a custom 20-scene bundle or share a <strong className="text-sky-300">Client Pitch Link</strong> for approval.
          </p>
        </div>
        <button type="button" onClick={onOpenMixCart} className="mt-3 pt-2.5 border-t border-white/10 text-left text-[10px] font-black uppercase tracking-widest text-[#F3E5AB] hover:underline cursor-pointer">
          Open Mix Cart ({mixCount}/{maxScenes}) →
        </button>
      </div>

      <div className="rounded-2xl bg-[#0B0E14] border border-white/12 p-5 flex flex-col justify-between">
        <div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center mb-3">
            <Crown className="w-5 h-5 text-amber-300" />
          </div>
          <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-white mb-1.5">
            4. Dual Licensing &amp; Partner Vault
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Choose <strong className="text-white">Standard ($149)</strong> or <strong className="text-[#F3E5AB]">Global Enterprise ($299)</strong> per pack, unlock monthly packs via <strong className="text-white">Agency Pass</strong>, or commission a <strong className="text-amber-300">$950 Exclusive 48h Vault</strong>.
          </p>
        </div>
        <button type="button" onClick={onSwitchVault} className="mt-3 pt-2.5 border-t border-white/10 text-left text-[10px] font-black uppercase tracking-widest text-emerald-400 hover:underline cursor-pointer">
          {switchVaultLabel}
        </button>
      </div>
    </div>
  </div>
);
// KRAJ FAJLA: src/dodatno/V10StockSharedUI.jsx