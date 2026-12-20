// ============================================================================
// POČETAK FAJLA: src/StandardMocup.jsx (DEO 1 OD 2)
// (PLAVI INFO-MODAL TABOVI + 4-TOOLKIT VODIČ + LIGHTBOX "+ MIX" & 3X/5X LUPA)
// ============================================================================
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Helmet } from 'react-helmet-async';
import { CLOUDINARY_UPLOAD_PRESET, CLOUDINARY_CLOUD_NAME } from './data';
import {
  Zap, X, Image as ImageIcon, Images, DownloadCloud, Type, Layers,
  FolderArchive, FileText, Wallet, MonitorPlay, Diamond, Aperture,
  Trash2, Monitor, LayoutGrid, ShieldCheck, Edit, Award, CheckCircle2,
  ArrowLeft, ArrowRight, Sparkles, Lock, Search, Info
} from 'lucide-react';
import { db, auth } from './firebase';
import {
  collection, addDoc, getDoc, getDocs, setDoc, deleteDoc, deleteField,
  doc, updateDoc, serverTimestamp, query, where, onSnapshot
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { v8Toast } from './v8Utils';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

import V8SecureCheckout from './V8SecureCheckout';
import LoginRequiredModal from './LoginRequiredModal';
import V10LiveBrandTesterModal, { V10BespokeCommissionBanner } from './dodatno/V10LiveBrandTesterModal';
import V10CustomMixVaultDrawer, {
  useV10CustomMixVault,
  V10ScenePickButton,
  V10CustomMixPromoStrip,
  MAX_MIX_SCENES,
  MIX_PRICE_STANDARD
} from './dodatno/V10CustomMixVaultDrawer';
import V10CorporateQuoteGuideModal from './dodatno/V10CorporateQuoteGuideModal';
import V10IPClearancePreviewModal from './dodatno/V10IPClearancePreviewModal';
import {
  EXCLUSIVE_BUYOUT_PRICE,
  subscribeRetiredAssetIds,
  isAssetRetired
} from './dodatno/V10B2BConversionEngine';
import {
  toFastWebp,
  FullScreenLightbox,
  V10BuyerToolkitSection
} from './dodatno/V10StockSharedUI';
import { trackV8Action } from './utils/analytics';
import {
  extractDriveFileId,
  normalizeDriveZipLink,
  resolveVaultDownloadUrl,
  buildCatalogSku,
  inferResolutionSpecs,
  inferItemCount,
  normalizeCatalogPackage,
  sortPackagesByDateDesc
} from './utils/v10CatalogUtils';
import V10BeforeAfter150MP from './dodatno/V10BeforeAfter150MP';
import { useV10AntiTheftShield, V10AdminDownloadBtn } from './dodatno/V10AdminMediaGuard';

// ============================================================================
// GORNJA NAVIGACIONA TRAKA ZA MOCKUPOVE + SAFIRNO-PLAVI INFORMATIVNI MODAL
// ============================================================================
const MOCKUP_TOP_MODAL_DATA = {
  mockups: {
    badge: 'COMMERCIAL MOCKUP ARCHIVE • 150MP + 4K UHD',
    title: 'V10 Commercial Mockups — Billboards, Architectural Walls, Plaques & UI',
    subtitle: 'Ultra-high-resolution 150MP & 4K 16:9 presentation environments engineered for mega-scale outdoor campaigns, retail walls, corporate awards, and SaaS showcases.',
    howItWorks: [
      'Switch between 4 specialized engines below: Billboard Mockups, Architectural Wall Mockups, Executive Glass Plaques Extreme, and Digital UI/Images.',
      'Click any main cover or small thumbnail to open Full-Screen Inspection with the 3x/5x 150MP Optical Loupe, or click "Test Your Logo / Text Live" to preview 24K Gold & Etched Glass engraving.',
      'Buy full category bundles or click "+ Mix" on individual scenes (on cards or inside Full-Screen view) to combine mockups with Stock Vault I & II.'
    ],
    whyUseful: 'Lets agencies pitch clients with photorealistic 150MP city billboards, architectural walls, and crystal awards in seconds — 100% unbranded, zero watermarks, and full commercial rights.'
  },
  vault1: {
    badge: 'DIVISION ARCHIVE 01 • 14 LUXURY & SAAS NICHES',
    title: 'Stock Vault I — Real Estate, Interiors, Obsidian Web Heroes, Tech & Food',
    subtitle: 'Our flagship commercial photography archive built for luxury real estate portals, hospitality, horology, automotive, and dark-mode SaaS hero sections.',
    howItWorks: [
      'Browse 14 specialized B2B divisions with Triple Delivery in every ZIP (150MP Master Print JPG + 4K UHD + WebP).',
      'Your active Custom 20-Scene Mix Cart carries over automatically — mix Billboards & Plaques from this page with Villas or Interiors from Stock Vault I!',
      'Choose Standard Commercial ($149) or Global Enterprise ($299) licensing on every package.'
    ],
    whyUseful: 'Gives your design team a complete visual ecosystem: pair your outdoor & plaque mockups with matching 150MP luxury campaign photography in one unified workflow.'
  },
  vault2: {
    badge: 'DIVISION ARCHIVE 02 • 10 OPTICAL, CINEMA & RELIC DIVISIONS',
    title: 'Stock Vault II — Cinema Key-Art, 1:1 Macro, Landscapes & Imperial Relics',
    subtitle: 'Specialized optical camera divisions engineered with Tilt-Shift, 100mm 1:1 Macro, Anamorphic Cinema, and Torch-Lit Obsidian Relic physics.',
    howItWorks: [
      'Explore Studio Products, Landscapes & Travel, 1:1 Macro Surface Textures, High-Speed Action/Auto, Night Long-Exposures, Cinema Frames & Imperial Relics.',
      'Every thumbnail supports the 3x/5x 150MP Optical Loupe and "+ Mix" selection synced directly with your cart on this page.',
      'Instant Google Drive Vault ZIP delivery with embedded sRGB ICC profile and cleaned EXIF metadata.'
    ],
    whyUseful: 'Ideal when your client brief demands dramatic anamorphic storytelling, tactile 1:1 material macros, or museum-grade imperial bronze & obsidian aesthetics.'
  },
  mixcart: {
    badge: 'CROSS-VAULT BUILDER • FLAT $349 FOR 20 SCENES',
    title: 'Custom 20-Scene Mix Cart — Combine Mockups + Stock Vault I & II',
    subtitle: 'Build a tailor-made 20-scene master archive across Billboards, Wall Mockups, Executive Plaques, Luxury Real Estate, and Cinema!',
    howItWorks: [
      'Click "+ Mix" on any cover image, small slot thumbnail (#1–#10), or directly inside the Full-Screen 150MP Lightbox.',
      'Select up to 20 scenes across Standard Mockups, Stock Vault I (/stock), and Stock Vault II (/stock-2) — your picks stay saved as you browse.',
      'Open your Mix Cart drawer to review all 20 scenes and checkout under Standard Commercial ($349) or Global Enterprise ($590).'
    ],
    whyUseful: 'Saves agencies over 55% when a campaign needs 5 billboards, 5 executive plaques, 5 luxury interiors, and 5 dark-mode web heroes in one purchase.'
  }
};

const MockupTopNavigatorBar = ({ mixCount = 0, onNavigate, onOpenMixDrawer }) => {
  const [modalKey, setModalKey] = useState(null);

  useEffect(() => {
    if (!modalKey) return;
    const onKey = (e) => { if (e.key === 'Escape') setModalKey(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalKey]);

  const info = modalKey ? MOCKUP_TOP_MODAL_DATA[modalKey] : null;

  const handleAction = () => {
    const k = modalKey;
    setModalKey(null);
    if (k === 'vault1') { window.scrollTo({ top: 0, behavior: 'smooth' }); onNavigate('/stock'); }
    else if (k === 'vault2') { window.scrollTo({ top: 0, behavior: 'smooth' }); onNavigate('/stock-2'); }
    else if (k === 'mixcart') { onOpenMixDrawer(); }
  };

  return (
    <>
      <div className="mb-6 rounded-3xl bg-gradient-to-r from-[#121928]/95 via-[#192438]/95 to-[#121928]/95 backdrop-blur-md border-2 border-[#C5A059]/65 p-3.5 sm:p-5 shadow-[0_18px_45px_rgba(0,0,0,0.65)] flex flex-col xl:flex-row items-center justify-between gap-3.5">
        <div className="flex flex-wrap items-center justify-center xl:justify-start gap-2.5">
          <button
            type="button"
            onClick={() => { trackV8Action('top_tab_info_modal_opened', { tab: 'mockups' }); setModalKey('mockups'); }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#ff6a00] to-amber-500 text-slate-950 font-black text-xs uppercase tracking-widest shadow-md border border-amber-200 cursor-pointer hover:brightness-110 transition"
          >
            <Monitor size={15} />
            <span>150MP Mockups (Active • 4 Divisions)</span>
            <Info size={14} className="opacity-85 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => { trackV8Action('top_tab_info_modal_opened', { tab: 'vault1' }); setModalKey('vault1'); }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#E2C383] to-[#C5A059] hover:brightness-110 text-[#0B0E14] font-black text-xs uppercase tracking-widest border border-[#F3E5AB] shadow-md cursor-pointer transition"
          >
            <Layers size={15} />
            <span>Stock Vault I (14 Luxury &amp; SaaS Divisions)</span>
            <ArrowRight size={14} strokeWidth={2.8} />
            <Info size={14} className="opacity-80 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => { trackV8Action('top_tab_info_modal_opened', { tab: 'vault2' }); setModalKey('vault2'); }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-widest border border-emerald-200 shadow-[0_0_22px_rgba(16,185,129,0.4)] cursor-pointer transition"
          >
            <Sparkles size={15} />
            <span>Stock Vault II (Cinema, Macro &amp; Relics)</span>
            <ArrowRight size={14} strokeWidth={2.8} />
            <Info size={14} className="opacity-80 shrink-0" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => { trackV8Action('top_tab_info_modal_opened', { tab: 'mixcart' }); setModalKey('mixcart'); }}
          className="px-4 sm:px-5 py-2.5 rounded-xl bg-[#0B162C] hover:bg-sky-500 text-sky-200 hover:text-slate-950 border border-sky-400/60 text-[11px] font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-[0_0_20px_rgba(56,189,248,0.2)] shrink-0"
        >
          <Layers size={14} />
          <span>Custom Mix Cart ({mixCount}/{MAX_MIX_SCENES})</span>
          <Info size={14} className="opacity-85 shrink-0" />
        </button>
      </div>

      {info && createPortal(
        <div className="fixed inset-0 z-[999999] bg-[#040914]/85 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 font-sans" onClick={() => setModalKey(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl rounded-[2rem] bg-gradient-to-b from-[#0D1E3A] via-[#0A172E] to-[#071022] border-2 border-sky-400/60 shadow-[0_25px_90px_rgba(0,0,0,0.9),0_0_50px_rgba(56,189,248,0.28)] overflow-hidden text-white relative">
            <div className="h-1.5 w-full bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-500" />
            <div className="px-6 sm:px-8 pt-6 pb-5 border-b border-sky-400/20 flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-300/40 text-cyan-200 text-[10px] font-black uppercase tracking-[0.2em] mb-2.5">
                  <Sparkles size={12} className="text-cyan-300" /> {info.badge}
                </span>
                <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white leading-snug">{info.title}</h3>
                <p className="text-xs sm:text-sm text-sky-100/85 mt-1.5 leading-relaxed">{info.subtitle}</p>
              </div>
              <button type="button" onClick={() => setModalKey(null)} className="p-2.5 rounded-full bg-[#13294B] hover:bg-sky-400 text-sky-200 hover:text-slate-950 border border-sky-400/40 transition cursor-pointer shrink-0">
                <X size={20} strokeWidth={2.6} />
              </button>
            </div>

            <div className="px-6 sm:px-8 py-6 space-y-5 max-h-[70vh] overflow-y-auto">
              <div className="rounded-2xl bg-[#071224]/90 border border-sky-400/25 p-5">
                <div className="text-[11px] font-black uppercase tracking-[0.18em] text-cyan-300 mb-3 flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-sky-400" /> How This Feature Works
                </div>
                <ul className="space-y-2.5">
                  {info.howItWorks.map((step, i) => (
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
                <p className="text-xs sm:text-[13.5px] text-sky-50 leading-relaxed font-medium">{info.whyUseful}</p>
              </div>
            </div>

            <div className="px-6 sm:px-8 py-4 bg-[#060E1D] border-t border-sky-400/20 flex flex-col sm:flex-row items-center justify-between gap-3">
              <button type="button" onClick={() => setModalKey(null)} className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#102342] hover:bg-[#17315B] text-sky-200 border border-sky-400/30 text-xs font-extrabold uppercase tracking-wider transition cursor-pointer">
                Got It • Close Guide
              </button>
              <button type="button" onClick={handleAction} className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-400 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(56,189,248,0.45)] cursor-pointer">
                {modalKey === 'mixcart' ? (
                  <><Layers size={15} /><span>Open My Custom Mix Cart ({mixCount}/{MAX_MIX_SCENES})</span><ArrowRight size={15} strokeWidth={2.8} /></>
                ) : modalKey === 'vault1' ? (
                  <><Layers size={15} /><span>Proceed to Stock Vault I</span><ArrowRight size={15} strokeWidth={2.8} /></>
                ) : modalKey === 'vault2' ? (
                  <><Sparkles size={15} /><span>Proceed to Stock Vault II</span><ArrowRight size={15} strokeWidth={2.8} /></>
                ) : (
                  <><CheckCircle2 size={15} /><span>Browse Mockup Divisions Below</span></>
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

export default function StandardMocup() {
  const navigate = useNavigate();

  const [paketi, setPaketi] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [isMigratingLinks, setIsMigratingLinks] = useState(false);

  // Aktivira blokadu desnog klika, prevlačenja i preuzimanja slika za sve koji nisu Admin
  useV10AntiTheftShield(isAdmin);

  const [checkoutData, setCheckoutData] = useState({ isOpen: false, id: '', name: '', price: 0, desc: '', previewUrl: '', licenseTier: 'standard' });
  const [retiredAssetIds, setRetiredAssetIds] = useState(() => new Set());
  const [selectedMockupTiers, setSelectedMockupTiers] = useState({});

  useEffect(() => {
    const unsub = subscribeRetiredAssetIds(setRetiredAssetIds);
    return () => unsub();
  }, []);
  const [loginRequiredData, setLoginRequiredData] = useState({ isOpen: false, paket: null, name: '', price: 0, customPriceOverride: null });
  const [liveTesterPaket, setLiveTesterPaket] = useState(null);

  const {
    mixItems,
    isDrawerOpen,
    setIsDrawerOpen,
    isSceneInMix,
    toggleSceneInMix,
    removeSceneFromMix,
    clearCustomMix
  } = useV10CustomMixVault();

  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingPrimer, setIsUploadingPrimer] = useState(false);
  const [primeriUrls, setPrimeriUrls] = useState([]);
  const [editingPaketId, setEditingPaketId] = useState(null);

  // Višeslikovni Lightbox state (sa 3x/5x lupom + "+ Mix" na svakoj maloj sličici!)
  const [lightboxState, setLightboxState] = useState({
    isOpen: false,
    images: [],
    currentIndex: 0,
    title: '',
    mixItemsMeta: []
  });

  const openGalleryLightbox = (imagesArray, startIndex = 0, title = '', mixMetaArray = []) => {
    const validImages = (imagesArray || []).filter(Boolean);
    if (validImages.length === 0) return;
    setLightboxState({
      isOpen: true,
      images: validImages,
      currentIndex: Math.max(0, Math.min(startIndex, validImages.length - 1)),
      title,
      mixItemsMeta: mixMetaArray
    });
  };

  const [activeTab, setActiveTab] = useState(() => localStorage.getItem('v8_active_mocup_tab') || 'ultra5');
  const [otvoreniOpisi, setOtvoreniOpisi] = useState([]);
  const [kupljeniPaketiIds, setKupljeniPaketiIds] = useState([]);
  const [paidPayoneer, setPaidPayoneer] = useState([]);
  const [paidCrypto, setPaidCrypto] = useState([]);
  const [paidPaypal, setPaidPaypal] = useState([]);

  const [noviNazivEn, setNoviNazivEn] = useState('');
  const [noviVolume, setNoviVolume] = useState('');
  const [noviFormat, setNoviFormat] = useState('150MP EXECUTIVE PLAQUES EXTREME');
  const [novaKategorijaEn, setNovaKategorijaEn] = useState('');
  const [novaCena, setNovaCena] = useState('49.99');
  const [noviTip] = useState('Image');
  const [noviOpisEn, setNoviOpisEn] = useState('');
  const [noviResolutionSpecs, setNoviResolutionSpecs] = useState('150MP Master + 4K UHD');
  const [noviItemCount, setNoviItemCount] = useState('10');
  const [noviSku, setNoviSku] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [zipLink, setZipLink] = useState('');
  const [isFree, setIsFree] = useState(false);

  const mainImageRef = useRef(null);
  const galleryImagesRef = useRef(null);

  useEffect(() => {
    if (activeTab === 'ultra1' || activeTab === 'ultra2') setActiveTab('ultra5');
    else localStorage.setItem('v8_active_mocup_tab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
        setIsAdmin(
          user.email === 'damnjanovicgoran7@gmail.com' ||
          user.email === 'aitoolsprosmart@gmail.com' ||
          user.email === 'info@aitoolsprosmart.com'
        );
      } else {
        setCurrentUser(null);
        setIsAdmin(false);
        setKupljeniPaketiIds([]);
      }
    });

    const unsubPaketi = onSnapshot(
      query(collection(db, 'v8_standard_mockups')),
      (snap) => {
        const loaded = snap.docs
          .map(d => normalizeCatalogPackage(d.data(), d.id, 'v8_standard_mockups'))
          .filter(p => p.published !== false);
        setPaketi(sortPackagesByDateDesc(loaded));
      },
      (err) => {
        console.error('Real-time mockup feed error, falling back to getDocs:', err);
        fetchPaketi();
      }
    );

    return () => {
      unsub();
      unsubPaketi();
    };
  }, []);

  useEffect(() => {
    if (!currentUser) { setPaidPayoneer([]); setPaidCrypto([]); setPaidPaypal([]); return; }
    const qPayoneer = query(collection(db, 'v8_payoneer_requests'), where('uid', '==', currentUser.uid), where('isPaid', '==', true));
    const unsubPayoneer = onSnapshot(qPayoneer, (snap) => { const items = []; snap.forEach(d => { if (d.data().paketId) items.push(d.data().paketId); }); setPaidPayoneer(items); });

    const qCrypto = query(collection(db, 'v8_crypto_requests'), where('uid', '==', currentUser.uid), where('isPaid', '==', true));
    const unsubCrypto = onSnapshot(qCrypto, (snap) => { const items = []; snap.forEach(d => { if (d.data().paketId) items.push(d.data().paketId); }); setPaidCrypto(items); });

    const qPaypal = query(collection(db, 'v8_paypal_requests'), where('uid', '==', currentUser.uid), where('isPaid', '==', true));
    const unsubPaypal = onSnapshot(qPaypal, (snap) => { const items = []; snap.forEach(d => { if (d.data().paketId) items.push(d.data().paketId); }); setPaidPaypal(items); });

    return () => { unsubPayoneer(); unsubCrypto(); unsubPaypal(); };
  }, [currentUser]);

  useEffect(() => {
    setKupljeniPaketiIds(Array.from(new Set([...paidPayoneer, ...paidCrypto, ...paidPaypal])));
  }, [paidPayoneer, paidCrypto, paidPaypal]);

  useEffect(() => {
    trackV8Action('tab_view', { event_category: 'Navigation', event_label: activeTab });
  }, [activeTab]);

  useEffect(() => {
    setIsFree(false);
    if (activeTab === 'ultra3') setNoviFormat('150MP BILLBOARD MOCKUPS');
    else if (activeTab === 'ultra4') setNoviFormat('150MP WALL MOCKUPS');
    else if (activeTab === 'ultra5') setNoviFormat('150MP EXECUTIVE PLAQUES EXTREME');
    else if (activeTab === 'uiux') setNoviFormat('150MP UI/UX DESIGN');
  }, [activeTab]);

  useEffect(() => {
    if (editingPaketId) return;
    if (noviFormat === '150MP BILLBOARD MOCKUPS') {
      setNoviResolutionSpecs('150MP Master + 4K UHD');
      setNoviItemCount('20');
      setNoviOpisEn('V10 BILLBOARD MOCKUPS BUNDLE — 150 MP MASTER + 4K UHD\nA premium collection of 20 renders featuring mega-scale outdoor displays and urban billboards in a 16:9 aspect ratio. Each visual is available in two resolutions: 150 MP for large-format applications and detailed presentations, and 4K UHD (3840 × 2160 px) for digital presentations, websites, and displays.\nProcessed through the V10 Master Engine using precision LANCZOS interpolation, UnsharpMask micro-contrast enhancement, custom NumPy processing for flawless environmental integration, and detailed shadow profiling. An sRGB ICC profile is embedded in every image.\nIdeal for high-visibility luxury ad campaigns, epic city-scale showcases, and extreme macro cropping. No text, watermarks, or logos. Includes a license granting full commercial usage rights and cleaned metadata.\n- 20 premium visuals, each available in 150 MP and 4K UHD versions.\n- Epic City & Urban Environments engineered for mega-scale brands.\n- Ready for websites, portfolios, investor decks, and advertising campaigns.');
    } else if (noviFormat === '150MP WALL MOCKUPS') {
      setNoviResolutionSpecs('150MP Master + 4K UHD');
      setNoviItemCount('20');
      setNoviOpisEn('V10 WALL MOCKUPS BUNDLE — 150 MP MASTER + 4K UHD\nA premium collection of 20 renders featuring high-end exterior & interior architectural wall displays in a 16:9 aspect ratio. Each visual is available in two resolutions: 150 MP for large-format applications and detailed presentations, and 4K UHD (3840 × 2160 px) for digital presentations, websites, and displays.\nProcessed through the V10 Master Engine using precision LANCZOS interpolation, UnsharpMask micro-contrast enhancement, custom NumPy processing for flawless indoor/outdoor lighting reflection, and detailed shadow profiling. An sRGB ICC profile is embedded in every image.\nIdeal for luxury retail exhibitions, boutique showcases, and premium waterfront branding. No text, watermarks, or logos. Includes a license granting full commercial usage rights and cleaned metadata.\n- 20 premium visuals, each available in 150 MP and 4K UHD versions.\n- Luxury Retail & Boutique Environments engineered for prestige.\n- Ready for websites, portfolios, investor decks, and corporate displays.');
    } else if (noviFormat.includes('EXECUTIVE PLAQUES')) {
      setNoviResolutionSpecs('150MP Master + 4K UHD');
      setNoviItemCount('10');
      setNoviOpisEn('V10 EXECUTIVE PLAQUES BUNDLE — 150 MP MASTER + 4K UHD\nA premium collection of 10 renders featuring prestigious corporate awards and executive plaques in a 16:9 aspect ratio. Each visual is available in two resolutions: 150 MP for large-format applications and detailed presentations, and 4K UHD (3840 × 2160 px) for digital presentations, websites, and displays.\nProcessed through the V10 Master Engine using precision LANCZOS interpolation, UnsharpMask micro-contrast enhancement, custom NumPy processing of glass and metal reflections, and detailed shadow profiling. An sRGB ICC profile is embedded in every image.\nIdeal for showcasing business achievements, prestigious certifications, and executive portfolios. No text, watermarks, or logos. Includes a license granting full commercial usage rights and cleaned metadata.\n- 10 premium visuals, each available in 150 MP and 4K UHD versions.\n- Prestigious corporate and executive environments.\n- Ready for websites, portfolios, investor decks, and corporate displays.');
    } else if (noviFormat === '150MP UI/UX DESIGN') {
      setNoviResolutionSpecs('150MP Master + 4K UHD');
      setNoviItemCount('20');
      setNoviOpisEn('V10 IMAGES BUNDLE — 150 MP MASTER + 4K UHD\nA premium collection of 20 high-end IMAGES and digital product environments in a 16:9 aspect ratio. Each visual is available in two resolutions: 150 MP for large-format applications and detailed presentations, and 4K UHD (3840 × 2160 px) for digital presentations, websites, and displays.\nProcessed through the V10 Master Engine using precision LANCZOS interpolation, UnsharpMask micro-contrast enhancement, custom NumPy processing of glassmorphism elements, and detailed shadow profiling. An sRGB ICC profile is embedded in every image.\nIdeal for showcasing SaaS products, mobile apps, and digital portfolios. No text, watermarks, or logos. Includes a license granting full commercial usage rights and cleaned metadata.\n- 20 premium visuals, each available in 150 MP and 4K UHD versions.\n- High-end digital environments engineered for tech brands.\n- Ready for websites, portfolios, investor decks, and agencies.');
    }
  }, [noviFormat, editingPaketId]);

  const fetchPaketi = async () => {
    const snap = await getDocs(query(collection(db, 'v8_standard_mockups')));
    const loaded = snap.docs
      .map(d => normalizeCatalogPackage(d.data(), d.id, 'v8_standard_mockups'))
      .filter(p => p.published !== false);
    setPaketi(sortPackagesByDateDesc(loaded));
  };

  const dohvatiSiguranZipLink = async (paket) => {
    if (!paket) return null;
    for (const colName of ['v8_mockup_vault_links', 'v8_stock_vault_links']) {
      try {
        const vaultSnap = await getDoc(doc(db, colName, paket.id));
        if (vaultSnap.exists()) {
          const resolved = resolveVaultDownloadUrl(vaultSnap.data());
          if (resolved) return resolved;
        }
      } catch (err) {
        console.error(`Greška pri čitanju iz sefa (${colName}):`, err);
      }
    }
    return resolveVaultDownloadUrl(paket, paket.zipLink) || null;
  };

  const otvoriSiguranDownload = async (paket) => {
    const url = await dohvatiSiguranZipLink(paket);
    if (url) window.open(url, '_blank');
    else v8Toast.error('Download link nije pronađen u sefu! Prijavite se ili kontaktirajte podršku.');
  };

  const nezasticeniPaketi = paketi.filter(p => p.zipLink && String(p.zipLink).trim() !== '');

  const migrirajJavneLinkoveUSef = async () => {
    if (nezasticeniPaketi.length === 0) return;
    setIsMigratingLinks(true);
    try {
      for (const p of nezasticeniPaketi) {
        const normalizedUrl = normalizeDriveZipLink(p.zipLink);
        const driveFileId = extractDriveFileId(normalizedUrl);
        await setDoc(doc(db, 'v8_mockup_vault_links', p.id), {
          zipLink: normalizedUrl,
          ...(driveFileId ? { driveFileId } : {}),
          paketId: p.id,
          category: 'mockups',
          title: p.title || p.nazivEn || '',
          nazivEn: p.nazivEn || p.title || '',
          sku: p.sku || buildCatalogSku({ category: 'mockups', title: p.nazivEn || p.title, volume: p.volume }),
          migratedAt: serverTimestamp()
        }, { merge: true });
        await updateDoc(doc(db, 'v8_standard_mockups', p.id), { zipLink: deleteField(), hasDriveVault: true, vaultCollection: 'v8_mockup_vault_links' });
      }
      v8Toast.success(`🔒 Zaštićeno ${nezasticeniPaketi.length} Standard Mockup paketa u tajni sef!`);
      await fetchPaketi();
    } catch (err) {
      alert('Greška pri migraciji u sef: ' + err.message);
    } finally {
      setIsMigratingLinks(false);
    }
  };

  const getGlobalCena = (cena) => {
    const numCena = parseFloat(cena);
    return isNaN(numCena) ? '0.00' : numCena.toFixed(2);
  };

  const snimiKupcaUPayoneerBazu = async (user, paket, finalPrice) => {
    try {
      await addDoc(collection(db, 'v8_payoneer_requests'), {
        ime: user.displayName || 'Client',
        email: user.email,
        uid: user.uid,
        zeliPaket: paket.nazivEn || 'Premium Mockup',
        paketId: paket.id,
        cenaPaketa: finalPrice || paket.cena,
        vreme: serverTimestamp(),
        isPaid: false
      });
    } catch (error) { console.error(error); }
  };

  const otvoriCheckoutIliPaddle = async (user, paket, customPriceOverride = null, licenseTier = 'standard') => {
    if (!user || !paket) return;
    const isBuyout = licenseTier === 'buyout';
    const isEnt = licenseTier === 'enterprise' || isBuyout;
    const baseStd = getGlobalCena(paket.cena);
    const entPrice = (Math.round(parseFloat(baseStd || 199) * 1.85) || 349).toFixed(2);
    const fullNameBase = paket.volume ? `${paket.nazivEn} - ${paket.volume}` : paket.nazivEn;
    const fullName = isBuyout
      ? `${fullNameBase} — [EXCLUSIVE MARKET BUYOUT — RETIRED FROM STORE]`
      : isEnt
      ? `${fullNameBase} — [GLOBAL ENTERPRISE LICENSE]`
      : fullNameBase;
    const finalPrice =
      customPriceOverride !== null
        ? getGlobalCena(customPriceOverride)
        : isBuyout
        ? EXCLUSIVE_BUYOUT_PRICE
        : isEnt
        ? entPrice
        : baseStd;

    await snimiKupcaUPayoneerBazu(user, paket, finalPrice);
    if (!customPriceOverride && !isBuyout && paket.paddleLink && paket.paddleLink.trim() !== '') {
      window.location.href = paket.paddleLink;
      return;
    }

    setCheckoutData({
      isOpen: true,
      id: paket.id,
      name: fullName,
      price: finalPrice,
      licenseTier,
      desc: isBuyout
        ? 'Full Exclusive Commercial Buyout — Retires Asset From Public Store'
        : isEnt
        ? 'Global Enterprise Unlimited Commercial License'
        : 'Full Commercial License & IP-Safe Cleanup',
      previewUrl: paket.previewUrl || '/v8-secure-blue.webp',
      preselectedCrossSell: Boolean(paket.preselectedCrossSell),
      crossSellOfferOverride: paket.crossSellOfferOverride || null,
      quoteCode: paket.mixCode || '',
      quoteItems: paket.scenes || []
    });
  };

  const prijavaIKupovina = async (paket, licTier = 'standard', customPriceOverride = null) => {
    if (paket.isFree || paket.cena === '0.00' || parseFloat(paket.cena) === 0) {
      trackV8Action('free_asset_download', { asset_name: paket.nazivEn });
      v8Toast.success('🚀 ACCESS GRANTED: Downloading Free V8 Asset...');
      await otvoriSiguranDownload(paket);
      return;
    }
    if (kupljeniPaketiIds.includes(paket.id) && licTier !== 'buyout') {
      trackV8Action('owned_asset_download', { asset_name: paket.nazivEn });
      v8Toast.success('🚀 DOWNLOADING PURCHASED ASSET...');
      await otvoriSiguranDownload(paket);
      return;
    }
    const baseStd = getGlobalCena(paket.cena);
    const entPrice = (Math.round(parseFloat(baseStd || 199) * 1.85) || 349).toFixed(2);
    const fullName = paket.volume ? `${paket.nazivEn} - ${paket.volume}` : paket.nazivEn;
    const finalPrice =
      customPriceOverride !== null
        ? getGlobalCena(customPriceOverride)
        : licTier === 'buyout'
        ? EXCLUSIVE_BUYOUT_PRICE
        : licTier === 'enterprise'
        ? entPrice
        : baseStd;
    const userNow = currentUser || auth.currentUser;
    trackV8Action('checkout_initiated', { event_category: 'B2B_Sales', item_name: fullName, license_tier: licTier, value: Number(finalPrice), currency: 'USD' });
    if (userNow) { await otvoriCheckoutIliPaddle(userNow, paket, customPriceOverride, licTier); return; }
    setLoginRequiredData({ isOpen: true, paket, name: fullName, price: finalPrice, customPriceOverride, licenseTier: licTier });
  };

  const pokreniBespoke950Narudzbinu = async () => {
    await prijavaIKupovina({
      id: 'bespoke_150mp_custom_vault',
      nazivEn: 'BESPOKE 20-SCENE 150MP + 4K EXCLUSIVE VAULT (48H TURNKEY)',
      cena: '950.00',
      previewUrl: '/og-cover-v10.jpg'
    });
  };
// === KRAJ 1. DELA ZA src/StandardMocup.jsx — ODMAH ISPOD ZALEPI DEO 2 ===
// ============================================================================
// NASTAVAK FAJLA: src/StandardMocup.jsx (DEO 2 OD 2)
// ============================================================================
  const handleUploadPreview = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    setIsUploading(true);
    const fd = new FormData(); fd.append('file', file); fd.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/upload`, { method: 'POST', body: fd });
      const resData = await res.json();
      setPreviewUrl(resData.secure_url);
    } catch { v8Toast.error('Upload error!'); } finally { setIsUploading(false); e.target.value = null; }
  };

  const handleUploadPrimeri = async (e) => {
    const files = Array.from(e.target.files);
    const slobodnaMesta = 10 - primeriUrls.length;
    if (files.length === 0 || slobodnaMesta <= 0) return;
    setIsUploadingPrimer(true);
    const noveSlike = [];
    try {
      for (const file of files.slice(0, slobodnaMesta)) {
        const fd = new FormData(); fd.append('file', file); fd.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
        const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/upload`, { method: 'POST', body: fd });
        const resData = await res.json();
        noveSlike.push(resData.secure_url);
      }
      setPrimeriUrls(prev => [...prev, ...noveSlike]);
    } finally { setIsUploadingPrimer(false); e.target.value = null; }
  };

  const removeMainImage = () => setPreviewUrl('');
  const removeThumbnail = (indexToRemove) => setPrimeriUrls(prev => prev.filter((_, idx) => idx !== indexToRemove));

  const stoziEdit = () => {
    setEditingPaketId(null); setNoviNazivEn(''); setNoviVolume('');
    setNoviFormat('150MP EXECUTIVE PLAQUES EXTREME'); setNovaKategorijaEn('');
    setNovaCena('49.99'); setNoviResolutionSpecs('150MP Master + 4K UHD');
    setNoviItemCount('10'); setNoviSku('');
    setPreviewUrl(''); setZipLink(''); setIsFree(false); setPrimeriUrls([]);
  };

  const dodajPaket = async (e) => {
    e.preventDefault();
    if (!previewUrl || !zipLink) { v8Toast.error('Image & Google Drive ZIP link needed!'); return; }
    const cleanTitle = noviNazivEn.trim();
    const normalizedZipUrl = normalizeDriveZipLink(zipLink);
    const driveFileId = extractDriveFileId(normalizedZipUrl);
    const computedResolutionSpecs = inferResolutionSpecs('mockups', noviFormat, noviVolume, noviResolutionSpecs);
    const computedItemCount = inferItemCount(noviVolume, noviFormat, noviItemCount, noviFormat.includes('EXECUTIVE PLAQUES') ? 10 : 20);
    const computedSku = buildCatalogSku({
      category: 'mockups',
      title: cleanTitle,
      volume: noviVolume,
      existingSku: noviSku
    });
    const cenaStr = isFree ? '0.00' : novaCena;
    const numericPrice = isFree ? 0 : (parseFloat(novaCena) || 0);

    const paketData = {
      title: cleanTitle,
      nazivEn: cleanTitle,
      category: 'mockups',
      route: '/standard-mockup',
      volume: noviVolume.trim(),
      format: noviFormat,
      kategorijaEn: novaKategorijaEn.trim(),
      resolutionSpecs: computedResolutionSpecs,
      itemCount: computedItemCount,
      price: numericPrice,
      cena: cenaStr,
      tip: noviTip,
      description: noviOpisEn,
      opisEn: noviOpisEn,
      previewUrl,
      coverImage: previewUrl,
      sku: computedSku,
      isFree,
      primeri: primeriUrls,
      vaultCollection: 'v8_mockup_vault_links',
      hasDriveVault: true,
      published: true,
      updatedAt: serverTimestamp()
    };
    try {
      let targetId = editingPaketId;
      if (editingPaketId) await updateDoc(doc(db, 'v8_standard_mockups', editingPaketId), { ...paketData, zipLink: deleteField() });
      else { const createdRef = await addDoc(collection(db, 'v8_standard_mockups'), { ...paketData, createdAt: serverTimestamp() }); targetId = createdRef.id; }

      await setDoc(doc(db, 'v8_mockup_vault_links', targetId), {
        zipLink: normalizedZipUrl,
        ...(driveFileId ? { driveFileId } : {}),
        paketId: targetId,
        sku: computedSku,
        category: 'mockups',
        title: cleanTitle,
        nazivEn: cleanTitle,
        resolutionSpecs: computedResolutionSpecs,
        itemCount: computedItemCount,
        updatedAt: serverTimestamp()
      }, { merge: true });
      v8Toast.success(editingPaketId ? 'Updated, Vault Locked & Live in Hermes!' : 'Published Live to /standard-mockup & Hermes AI!');
      stoziEdit();
    } catch (error) { v8Toast.error(error.message); }
  };

  const startEditPaket = async (paket) => {
    setEditingPaketId(paket.id); setNoviNazivEn(paket.title || paket.nazivEn || ''); setNoviVolume(paket.volume || '');
    const fmt = (paket.format || '').includes('EXECUTIVE PLAQUES') ? '150MP EXECUTIVE PLAQUES EXTREME' : (paket.format || '150MP EXECUTIVE PLAQUES EXTREME');
    setNoviFormat(fmt); setNovaKategorijaEn(paket.kategorijaEn || ''); setNovaCena(paket.cena || '49.99');
    setNoviResolutionSpecs(paket.resolutionSpecs || inferResolutionSpecs('mockups', fmt, paket.volume));
    setNoviItemCount(String(paket.itemCount || inferItemCount(paket.volume, fmt, null, fmt.includes('EXECUTIVE PLAQUES') ? 10 : 20)));
    setNoviSku(paket.sku || '');
    setNoviOpisEn(paket.opisEn || paket.description || ''); setPreviewUrl(paket.previewUrl || paket.coverImage || ''); setZipLink(paket.zipLink || '');
    setIsFree(paket.isFree || false); setPrimeriUrls(paket.primeri || []);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const vaultUrl = await dohvatiSiguranZipLink(paket);
    if (vaultUrl) setZipLink(vaultUrl);
  };

  const obrisiPaket = async (id) => {
    if (window.confirm('Are you sure?')) {
      await deleteDoc(doc(db, 'v8_standard_mockups', id));
      await deleteDoc(doc(db, 'v8_mockup_vault_links', id)).catch(() => {});
    }
  };

  const ultra150_3Paketi = paketi.filter(p => (p.format || '').toUpperCase().includes('150MP BILLBOARD MOCKUPS'));
  const ultra150_5Paketi = paketi.filter(p => (p.format || '').toUpperCase().includes('EXECUTIVE PLAQUES'));
  const uiuxPaketi = paketi.filter(p => (p.format || '').toUpperCase().includes('UI/UX'));
  const ultra150_4Paketi = paketi.filter(p => {
    const fmt = (p.format || '').toUpperCase();
    if (fmt.includes('150MP WALL MOCKUPS')) return true;
    // Fallback: ensure any structured 'mockups' package without a legacy format string still renders
    return !fmt.includes('150MP BILLBOARD MOCKUPS') && !fmt.includes('EXECUTIVE PLAQUES') && !fmt.includes('UI/UX');
  });

  const renderV8Manifest = () => {
    let title = 'V10 MOCKUP ENGINE'; let subtitleClass = 'text-amber-400'; let borderClass = 'border-amber-500/30';
    let glowClass = 'shadow-[0_0_20px_rgba(245,158,11,0.15)] border-amber-400/60'; let primaryText = 'text-amber-400';
    let secondaryText = 'text-amber-500'; let dropShadow = 'drop-shadow-[0_0_8px_rgba(245,158,11,0.8)]';

    if (activeTab === 'ultra3') {
      title = 'V10 BILLBOARD ENGINE'; subtitleClass = 'text-emerald-400'; borderClass = 'border-emerald-500/30';
      glowClass = 'shadow-[0_0_20px_rgba(16,185,129,0.15)] border-emerald-500/50'; primaryText = 'text-emerald-400';
      secondaryText = 'text-emerald-500'; dropShadow = 'drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]';
    } else if (activeTab === 'ultra4') {
      title = 'V10 ARCHITECTURAL ENGINE'; subtitleClass = 'text-blue-400'; borderClass = 'border-blue-500/30';
      glowClass = 'shadow-[0_0_20px_rgba(59,130,246,0.15)] border-blue-500/50'; primaryText = 'text-cyan-400';
      secondaryText = 'text-blue-400'; dropShadow = 'drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]';
    } else if (activeTab === 'ultra5') {
      title = 'V10 EXECUTIVE ENGINE'; subtitleClass = 'text-violet-400'; borderClass = 'border-violet-500/30';
      glowClass = 'shadow-[0_0_20px_rgba(139,92,246,0.15)] border-violet-500/50'; primaryText = 'text-fuchsia-400';
      secondaryText = 'text-violet-400'; dropShadow = 'drop-shadow-[0_0_8px_rgba(139,92,246,0.8)]';
    } else if (activeTab === 'uiux') {
      title = 'V10 IMAGES ENGINE'; subtitleClass = 'text-cyan-400'; borderClass = 'border-cyan-500/30';
      glowClass = 'shadow-[0_0_20px_rgba(6,182,212,0.15)] border-cyan-500/50'; primaryText = 'text-cyan-400';
      secondaryText = 'text-blue-400'; dropShadow = 'drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]';
    }

    const specifikacije = [
      { t: '1. Lanczos Upscale', d: 'Direct premium interpolation.', insight: 'Direct premium LANCZOS interpolation to approx. 150MP by aspect ratio.' },
      { t: '2. sRGB Conversion + ICC', d: 'Color profile embedding.', insight: 'Clean sRGB conversion with embedded sRGB ICC profile when available.' },
      { t: '3. MedianFilter Cleanup', d: 'Texture-safe dirt reduction.', insight: 'Texture-safe MedianFilter cleanup to reduce compression dirt without destroying detail.' },
      { t: '4. UnsharpMask Sharpness', d: 'Micro-contrast sharpening.', insight: 'Gentle UnsharpMask micro-contrast sharpening calibrated for 150MP output.' },
      { t: '5. Color Grading', d: 'Commercial color & contrast tuning.', insight: 'Controlled premium color, contrast, and brightness tuning for commercial impact.' },
      { t: '6. Highlight Rolloff', d: 'Compression of extreme highlights.', insight: 'Smooth compression of extreme highlights to protect lava, fire, neon, metal, glass, and bright edges.' },
      { t: '7. Shadow Depth', d: 'Richer blacks and tactile detail.', insight: 'Controlled dark-value treatment for richer blacks while retaining tactile shadow detail.' },
      { t: '8. Product Ad Polish', d: 'Final commercial refinement.', insight: 'Final restrained commercial refinement for premium stock / print presentation.' },
      { t: '9. Anti-Plastic Grain', d: 'Organic micro-grain integration.', insight: 'Subtle organic micro-grain to break artificial smoothness after heavy upscale.' },
      { t: '10. IP-Safe Metadata', d: 'Technical export cleanup.', insight: 'Technical export cleanup: no EXIF, no hidden camera data, clean production-ready JPG export.' },
      { t: '11. Anti-Halo Protection', d: 'High-contrast edge protection.', insight: 'Extra protection around high-contrast bright edges to reduce ugly glow/outline artifacts.' },
      { t: '12. Banding Protection', d: 'Fine dithering in dark gradients.', insight: 'Fine dithering in dark gradients, smoke, mist, and sky areas to reduce banding.' },
      { t: '13. Texture Engine', d: 'Detail-safe surface finish.', insight: 'Texture-preserving finish for rocks, fabric, skin, water, leaves, metal, jewelry, and product surfaces.' },
      { t: '14. Quality Gate', d: 'Final validation & reporting.', insight: 'Final validation of 150MP dimensions, JPEG integrity, TXT report, CSV report, and ZIP validation report.' }
    ];

    return (
      <div className={`w-full max-w-[1200px] mx-auto mb-12 bg-gradient-to-b from-[#171e2c]/95 to-[#0d121b]/95 backdrop-blur-xl border rounded-[2rem] p-8 md:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-colors duration-500 ${borderClass}`}>
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-[0.2em] text-white">{title}</h2>
          <p className={`text-[12px] md:text-[14px] font-bold uppercase tracking-[0.3em] mt-3 italic ${subtitleClass}`}>Technical Specifications</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
          {specifikacije.map((item, i) => {
            const isOpen = otvoreniOpisi.includes(i);
            return (
              <div key={i} onClick={() => setOtvoreniOpisi(prev => (prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]))} className={`bg-[#121722]/90 border p-6 rounded-2xl transition-all duration-500 cursor-pointer relative overflow-hidden ${isOpen ? glowClass : 'border-white/10 hover:border-white/25'}`}>
                <div className="relative z-10 flex justify-between items-center">
                  <div>
                    <h4 className={`text-[13px] md:text-[15px] font-black uppercase flex items-center gap-3 mb-2 ${isOpen ? primaryText : secondaryText}`}><span>💎</span> {item.t}</h4>
                    <p className={`text-[11px] md:text-[13px] font-medium ${isOpen ? 'text-white' : 'text-slate-400'}`}>{item.d}</p>
                  </div>
                  <div className={`ml-4 text-xs font-black transition-all ${isOpen ? `rotate-180 ${primaryText} ${dropShadow}` : `${secondaryText} ${dropShadow}`}`}>▼</div>
                </div>
                {isOpen && (
                  <div className="pt-4 mt-4 border-t border-white/10">
                    <p className={`text-[11px] md:text-[12px] text-slate-300 font-mono leading-relaxed border-l-2 pl-3 ${secondaryText.replace('text-', 'border-')}`}>
                      <span className={`font-bold ${primaryText}`}>Tech Insight:</span> {item.insight}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-10 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <a href="/VISIONARY_V10_ZIP_VALIDATION.txt" target="_blank" rel="noopener noreferrer" download className="flex items-center gap-2 px-6 py-3 md:px-8 md:py-4 rounded-full font-black text-[11px] md:text-[13px] uppercase tracking-widest transition-all shadow-lg hover:scale-105 bg-[#121722] text-slate-300 hover:text-white border border-white/20 hover:border-[#ff6a00]"><DownloadCloud className="w-4 h-4 text-[#ff6a00]" /> DOWNLOAD ZIP VALIDATION</a>
          <a href="/PREMIUM ENTERPRISE LICENSE.pdf" target="_blank" rel="noopener noreferrer" download className="flex items-center gap-2 px-6 py-3 md:px-8 md:py-4 rounded-full font-black text-[11px] md:text-[13px] uppercase tracking-widest transition-all shadow-lg hover:scale-105 bg-[#121722] text-slate-300 hover:text-white border border-white/20 hover:border-[#ff6a00]"><DownloadCloud className="w-4 h-4 text-[#ff6a00]" /> DOWNLOAD LICENSE</a>
        </div>
      </div>
    );
  };

  // eslint-disable-next-line no-unused-vars
  const renderBundleBanner = ({ iconBg, borderCol, accentText, title, formatSpec, badgeLabel, bodyTitle, bodyDesc, IconComp = Diamond }) => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className={`w-full max-w-[1200px] mx-auto mb-12 bg-gradient-to-b from-[#171e2c] to-[#0d121b] border ${borderCol} rounded-[2rem] shadow-[0_20px_60px_rgba(0,0,0,0.55)] font-sans flex flex-col md:flex-row relative z-10`}>
      <div className="w-full md:w-[35%] bg-[#121722]/90 border-b md:border-b-0 md:border-r border-white/10 p-6 md:p-8 flex flex-col relative rounded-t-[2rem] md:rounded-l-[2rem] md:rounded-tr-none">
        <div className={`w-14 h-14 ${iconBg} rounded-2xl flex items-center justify-center mb-6 border border-white/30`}><IconComp className="text-white w-7 h-7" strokeWidth={2} /></div>
        <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-widest leading-tight mb-2">{title}</h2>
        <p className={`${accentText} text-[10px] md:text-xs font-bold uppercase tracking-widest mb-8`}>The Pinnacle of 150MP Resolution</p>
        <div className={`flex items-start gap-4 bg-[#0d121b] border-2 ${borderCol} p-5 md:p-6 rounded-2xl md:-ml-10 lg:-ml-14 md:w-[calc(100%+2.5rem)] lg:w-[calc(100%+3.5rem)] relative z-30`}>
          <Monitor className={`${accentText} w-7 h-7 shrink-0 mt-1`} />
          <div><p className="text-white text-sm md:text-base font-black tracking-wider leading-relaxed uppercase">{formatSpec}</p></div>
        </div>
      </div>
      <div className="w-full md:w-[65%] p-6 md:p-8 flex flex-col justify-center relative">
        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border ${borderCol} w-fit mb-6`}><ShieldCheck className={`w-4 h-4 ${accentText}`} /><span className={`text-[10px] font-black tracking-widest uppercase ${accentText}`}>{badgeLabel}</span></div>
        <div className="text-slate-300 text-[13px] md:text-sm leading-relaxed font-medium text-justify space-y-3">
          <p className="text-white font-black">{bodyTitle}</p>
          <p>{bodyDesc}</p>
          <p className="text-xs text-amber-200 font-bold">💡 Click any image or small thumbnail below to open the 3x/5x 150MP Optical Loupe + Full-Screen &quot;+ Mix&quot; picker ($349 for 20 scenes).</p>
        </div>
      </div>
    </motion.div>
  );

  const renderV10Cards = (paketiZaRender, tabId) => {
    if (!paketiZaRender || paketiZaRender.length === 0) {
      return <div className="w-full text-center py-20 text-slate-400 font-black uppercase tracking-widest">Awaiting Assets. Radar is clear.</div>;
    }

    let mainColorClass = 'text-amber-400'; let borderClass = 'border-amber-500/25'; let hoverShadow = 'hover:shadow-[0_20px_50px_rgba(245,158,11,0.18)]';
    let gradientBg = 'bg-gradient-to-r from-amber-500 to-orange-500'; let btnBg = 'bg-gradient-to-r from-amber-400 to-orange-500 text-[#121722]';
    let badgeText = '150MP ULTRA'; let hoverBorder = 'hover:border-amber-400/60'; let sectionName = 'MOCKUPS';

    if (tabId === 'ultra3') {
      mainColorClass = 'text-emerald-400'; borderClass = 'border-emerald-500/25'; hoverShadow = 'hover:shadow-[0_20px_50px_rgba(16,185,129,0.2)]';
      gradientBg = 'bg-gradient-to-r from-emerald-500 to-teal-400'; btnBg = 'bg-gradient-to-r from-emerald-500 to-teal-400 text-[#121722]';
      badgeText = '150MP BILLBOARD'; hoverBorder = 'hover:border-emerald-400/60'; sectionName = 'MOCKUP • BILLBOARD';
    } else if (tabId === 'ultra4') {
      mainColorClass = 'text-blue-400'; borderClass = 'border-blue-500/25'; hoverShadow = 'hover:shadow-[0_20px_50px_rgba(59,130,246,0.2)]';
      gradientBg = 'bg-gradient-to-r from-blue-600 to-cyan-500'; btnBg = 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white';
      badgeText = '150MP ARCHITECTURE'; hoverBorder = 'hover:border-blue-400/60'; sectionName = 'MOCKUP • WALL';
    } else if (tabId === 'ultra5') {
      mainColorClass = 'text-violet-400'; borderClass = 'border-violet-500/25'; hoverShadow = 'hover:shadow-[0_20px_50px_rgba(139,92,246,0.2)]';
      gradientBg = 'bg-gradient-to-r from-violet-600 to-fuchsia-500'; btnBg = 'bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white';
      badgeText = '150MP EXECUTIVE EXTREME'; hoverBorder = 'hover:border-violet-400/60'; sectionName = 'MOCKUP • PLAQUE';
    } else if (tabId === 'uiux') {
      mainColorClass = 'text-cyan-400'; borderClass = 'border-cyan-500/25'; hoverShadow = 'hover:shadow-[0_20px_50px_rgba(6,182,212,0.2)]';
      gradientBg = 'bg-gradient-to-r from-cyan-500 to-blue-500'; btnBg = 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white';
      badgeText = '150MP IMAGES'; hoverBorder = 'hover:border-cyan-400/60'; sectionName = 'MOCKUP • UI/UX';
    }

    return (
      <>
        {paketiZaRender.map((paket) => {
          const isOwned = kupljeniPaketiIds?.includes(paket.id) || paket.isFree || parseFloat(paket.cena) === 0;
          const isRetired = isAssetRetired(paket, retiredAssetIds);
          const isFreeMockup = paket.isFree || parseFloat(paket.cena) === 0;
          const activeMockupTier = selectedMockupTiers[paket.id] || 'standard';
          const stdMockupPrice = getGlobalCena(paket.cena);
          const entMockupPrice = (Math.round(parseFloat(stdMockupPrice || 199) * 1.85) || 349).toFixed(2);
          const displayedMockupPrice =
            isFreeMockup
              ? '0.00'
              : activeMockupTier === 'buyout'
              ? EXCLUSIVE_BUYOUT_PRICE
              : activeMockupTier === 'enterprise'
              ? entMockupPrice
              : stdMockupPrice;
          const coverMixUid = `mockup_${paket.id}_COVER`;
          const coverMixObj = {
            uid: coverMixUid,
            storeSection: sectionName,
            paketId: paket.id,
            paketTitle: paket.nazivEn || 'Commercial Mockup',
            volTitle: paket.volume || '',
            slotLabel: 'COVER',
            imageUrl: toFastWebp(paket.previewUrl, 600)
          };

          const validThumbItems = [];
          (paket.primeri || []).slice(0, 10).forEach((imgUrl, idx) => {
            if (imgUrl) {
              validThumbItems.push({
                url: imgUrl,
                meta: {
                  uid: `mockup_${paket.id}_SLOT_${idx + 1}`,
                  storeSection: sectionName,
                  paketId: paket.id,
                  paketTitle: paket.nazivEn || 'Commercial Mockup',
                  volTitle: paket.volume || '',
                  slotLabel: `#${idx + 1}`,
                  imageUrl: toFastWebp(imgUrl, 500)
                }
              });
            }
          });

          const openCardFullGallery = () => {
            const imgs = [];
            const metas = [];
            if (paket.previewUrl) { imgs.push(paket.previewUrl); metas.push(coverMixObj); }
            validThumbItems.forEach((it) => {
              if (it.url !== paket.previewUrl) { imgs.push(it.url); metas.push(it.meta); }
            });
            openGalleryLightbox(imgs, 0, paket.nazivEn || '150MP Mockup', metas);
          };

          return (
            <div key={paket.id} className={`bg-gradient-to-b from-[#171e2c] to-[#0d121b] rounded-3xl sm:rounded-[2.5rem] border ${borderClass} overflow-hidden shadow-[0_15px_40px_rgba(0,0,0,0.5)] ${hoverShadow} transition-all flex flex-col relative w-full lg:w-[calc(50%-1.5rem)]`}>
              <div className="p-4 md:p-5 relative w-full" style={{ width: '100%' }}>
                {paket.volume && (
                  <div className={`absolute top-8 left-8 z-20 pointer-events-none ${gradientBg} text-white text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full shadow-lg`}>{paket.volume}</div>
                )}
                <div onClick={(e) => e.stopPropagation()} className="absolute top-8 right-8 z-30 flex flex-col items-end gap-2">
                  <div className="flex items-center gap-1.5">
                    <div className={`${gradientBg} text-white text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full shadow-lg pointer-events-none`}>{badgeText}</div>
                    <V10AdminDownloadBtn
                      isAdmin={isAdmin}
                      url={paket.previewUrl}
                      filename={`${paket.nazivEn || 'Mockup_Package'}_COVER`}
                    />
                  </div>
                  {paket.kategorijaEn && (
                    <div className={`bg-[#121722]/90 backdrop-blur-md border ${borderClass} ${mainColorClass} text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full pointer-events-none`}>{paket.kategorijaEn}</div>
                  )}
                </div>

                <div className="w-full aspect-[16/9] rounded-2xl overflow-hidden cursor-zoom-in relative group border border-[#ff6a00]/40 hover:border-[#ff6a00] transition-colors" onClick={openCardFullGallery}>
                  <motion.img
                    src={toFastWebp(paket.previewUrl, 1200)}
                    alt={paket.nazivEn}
                    draggable={isAdmin}
                    onContextMenu={(e) => !isAdmin && e.preventDefault()}
                    onDragStart={(e) => !isAdmin && e.preventDefault()}
                    className="w-full h-full object-cover transform-gpu will-change-transform select-none"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  <div className="absolute inset-0 bg-[#0d121b]/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20 pointer-events-none">
                    <span className="px-3.5 py-1.5 rounded-full bg-[#0B0E14]/90 border border-amber-400/60 text-[10px] font-black uppercase tracking-widest text-amber-300 flex items-center gap-1.5 shadow-xl">
                      <Search size={13} /> Inspect Full-Screen + 3x/5x Loupe + Mix
                    </span>
                  </div>

                  {isRetired && (
                    <div className="absolute inset-0 z-30 bg-[#0B0E14]/72 backdrop-blur-[2px] flex items-center justify-center p-4 pointer-events-none">
                      <span className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] text-[#0B0E14] font-black text-[11px] uppercase tracking-[0.18em] shadow-[0_0_35px_rgba(197,160,89,0.75)] flex items-center gap-2 border-2 border-white/60">
                        <Lock size={14} strokeWidth={2.8} /> EXCLUSIVE BUYOUT — RETIRED FROM MARKET
                      </span>
                    </div>
                  )}

                  <V10ScenePickButton disabled={isRetired} selected={isSceneInMix(coverMixUid)} onToggle={() => toggleSceneInMix(coverMixObj)} className="absolute bottom-3 left-3" />

                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); trackV8Action('live_brand_tester_opened', { asset_name: paket.nazivEn }); setLiveTesterPaket(paket); }}
                    className="absolute bottom-3 right-3 z-30 px-4 py-2 rounded-xl bg-[#0b0f17]/90 hover:bg-amber-400 text-amber-300 hover:text-slate-950 border border-amber-400/60 text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Test Your Logo / Text Live
                  </button>
                </div>

                {validThumbItems.length > 0 && (
                  <div className="w-full grid grid-cols-5 sm:grid-cols-10 gap-2 mt-3.5" style={{ width: '100%' }}>
                    {validThumbItems.map((item, idx) => (
                      <div
                        key={item.meta.uid}
                        onClick={(e) => {
                          e.stopPropagation();
                          openGalleryLightbox(
                            validThumbItems.map(it => it.url),
                            idx,
                            `${paket.nazivEn || 'Mockup'} — THUMBNAILS`,
                            validThumbItems.map(it => it.meta)
                          );
                        }}
                        className={`w-full relative cursor-zoom-in group rounded-xl overflow-hidden border border-white/15 ${hoverBorder} transition-all duration-300 aspect-square bg-[#0d121b] shadow-md`}
                      >
                        <img
                          src={toFastWebp(item.url, 360)}
                          loading="lazy"
                          alt={`Preview ${idx + 1}`}
                          draggable={isAdmin}
                          onContextMenu={(e) => !isAdmin && e.preventDefault()}
                          onDragStart={(e) => !isAdmin && e.preventDefault()}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out select-none"
                        />
                        <V10ScenePickButton compact disabled={isRetired} selected={isSceneInMix(item.meta.uid)} onToggle={() => toggleSceneInMix(item.meta)} className="absolute top-1 left-1" />
                        <V10AdminDownloadBtn
                          isAdmin={isAdmin}
                          compact
                          url={item.url}
                          filename={`${paket.nazivEn || 'Mockup_Scene'}_${idx + 1}`}
                          className="absolute top-1 right-1"
                        />
                        <span className="absolute bottom-0.5 right-1 text-[8px] font-black text-amber-300 bg-black/80 px-1 rounded z-20 pointer-events-none">{item.meta.slotLabel}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-6 md:p-8 pt-2 flex flex-col flex-grow">
                <h3 className="text-xl md:text-[22px] leading-tight font-black uppercase text-white mb-5 tracking-widest flex items-start gap-3">
                  <Aperture className={`${mainColorClass} shrink-0 mt-0.5`} size={24} />
                  <span>{paket.nazivEn}</span>
                </h3>

                <div className={`bg-[#121722] border ${borderClass} rounded-xl p-3 mb-3 flex items-center justify-between gap-2`}>
                  <div className="flex items-center gap-2"><Aperture size={14} className={`${mainColorClass} shrink-0`} /><span className={`text-[9px] md:text-[10px] ${mainColorClass} font-black uppercase tracking-widest`}>150 MEGAPIXELS (V10 ENGINE)</span></div>
                  <button type="button" onClick={() => setLiveTesterPaket(paket)} className="text-[10px] font-black uppercase tracking-wider text-amber-300 hover:underline cursor-pointer flex items-center gap-1"><Sparkles size={12} /> Try Logo Live →</button>
                </div>

                <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-3 mb-5 flex items-center gap-2">
                  <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
                  <span className="text-[9px] md:text-[10px] text-emerald-400 font-black uppercase tracking-widest">INCLUDES FULL COMMERCIAL RIGHTS LICENSE &amp; 100% IP-SAFE METADATA CLEANUP</span>
                </div>

                <p className="text-[10px] md:text-[11px] text-slate-300 font-bold uppercase tracking-widest mb-5 leading-relaxed whitespace-pre-line">{paket.opisEn}</p>

                {!isFreeMockup && !isRetired && (
                  <div className="mb-5 p-3 rounded-2xl bg-[#0B0E14] border border-[#C5A059]/35">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
                      <span className="text-[9.5px] font-black uppercase tracking-wider text-[#F3E5AB]">LICENSE TIER:</span>
                      <V10IPClearancePreviewModal
                        productName={paket.nazivEn || 'V10 Commercial Mockup'}
                        licenseTier={activeMockupTier}
                        assetIds={[paket.id]}
                        compact
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <button type="button" onClick={() => setSelectedMockupTiers(prev => ({ ...prev, [paket.id]: 'standard' }))} className={`min-h-[48px] sm:min-h-0 p-3 sm:p-2.5 rounded-xl border text-left flex sm:block items-center justify-between cursor-pointer ${activeMockupTier === 'standard' ? 'bg-[#182235] border-[#C5A059]' : 'bg-[#111622] border-white/10 opacity-80'}`}>
                        <div className="text-[13px] sm:text-[10px] font-black uppercase text-white">Standard</div>
                        <div className="text-sm sm:text-xs font-black text-[#F3E5AB]">${stdMockupPrice}</div>
                      </button>
                      <button type="button" onClick={() => setSelectedMockupTiers(prev => ({ ...prev, [paket.id]: 'enterprise' }))} className={`min-h-[48px] sm:min-h-0 p-3 sm:p-2.5 rounded-xl border text-left flex sm:block items-center justify-between cursor-pointer ${activeMockupTier === 'enterprise' ? 'bg-[#231E15] border-[#F3E5AB]' : 'bg-[#111622] border-white/10 opacity-80'}`}>
                        <div className="text-[13px] sm:text-[10px] font-black uppercase text-[#F3E5AB]">Enterprise</div>
                        <div className="text-sm sm:text-xs font-black text-[#F3E5AB]">${entMockupPrice}</div>
                      </button>
                      <button type="button" onClick={() => setSelectedMockupTiers(prev => ({ ...prev, [paket.id]: 'buyout' }))} className={`min-h-[48px] sm:min-h-0 p-3 sm:p-2.5 rounded-xl border text-left flex sm:block items-center justify-between cursor-pointer ${activeMockupTier === 'buyout' ? 'bg-[#3A280A] border-amber-300' : 'bg-[#151109] border-amber-500/40'}`}>
                        <div className="text-[13px] sm:text-[10px] font-black uppercase text-amber-300">Buyout</div>
                        <div className="text-sm sm:text-xs font-black text-amber-300">$1,290</div>
                      </button>
                    </div>
                  </div>
                )}

                {isRetired && (
                  <div className="mb-5 p-3.5 rounded-2xl bg-gradient-to-r from-[#2D210B] via-[#3A2B10] to-[#2D210B] border-2 border-[#C5A059] text-center">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.16em] text-[#F3E5AB]">
                      <Lock size={13} className="text-amber-400" /> EXCLUSIVE BUYOUT — RETIRED FROM MARKET
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap items-end justify-between gap-3 mt-auto pt-6 border-t border-white/10">
                  <div>
                    <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-1 flex items-center gap-1"><ShieldCheck size={10} className="text-emerald-400" /> {isRetired ? 'PERMANENTLY RETIRED' : activeMockupTier === 'buyout' ? 'EXCLUSIVE MARKET BUYOUT' : activeMockupTier === 'enterprise' ? 'GLOBAL ENTERPRISE RIGHTS' : 'FULL COMMERCIAL RIGHTS'}</p>
                    <p className={`text-3xl md:text-4xl font-black ${mainColorClass} drop-shadow-md`}>{isRetired ? 'RETIRED' : `$${displayedMockupPrice}`}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {!isRetired && !isFreeMockup && (
                      <V10CorporateQuoteGuideModal
                        compactButton
                        paketId={paket.id}
                        defaultEmail={currentUser?.email || ''}
                        defaultTier={activeMockupTier}
                        priceStandard={stdMockupPrice}
                        priceEnterprise={entMockupPrice}
                        priceBuyout={EXCLUSIVE_BUYOUT_PRICE}
                        packageTitleOverride={paket.nazivEn || 'V10 Commercial Mockup'}
                        previewUrl={paket.previewUrl || '/v8-secure-blue.webp'}
                        buttonLabel="Quote PDF"
                        className="py-4"
                      />
                    )}
                    <button type="button" onClick={() => setLiveTesterPaket(paket)} className="px-4 py-4 rounded-xl font-black text-[10px] md:text-[11px] uppercase tracking-wider bg-[#121722] hover:bg-amber-400 text-amber-300 hover:text-slate-950 border border-amber-400/50 transition-all flex items-center gap-1.5 cursor-pointer">
                      <Sparkles size={14} /> TEST LOGO
                    </button>
                    {isRetired && !isAdmin && !isOwned ? (
                      <button type="button" disabled className="px-5 py-4 rounded-xl font-black text-[11px] uppercase tracking-widest bg-[#1A160E] text-[#C5A059] border border-[#C5A059]/50 cursor-not-allowed flex items-center gap-1.5">
                        <Lock size={14} /> RETIRED
                      </button>
                    ) : (
                      <button
                        onClick={() => { if (isAdmin || (isOwned && activeMockupTier !== 'buyout')) otvoriSiguranDownload(paket); else prijavaIKupovina(paket, activeMockupTier, null); }}
                        className={`px-6 py-4 rounded-xl font-black text-[11px] md:text-[13px] uppercase tracking-widest transition-all flex items-center gap-2 hover:scale-105 cursor-pointer ${(!isAdmin && isOwned && activeMockupTier !== 'buyout') ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-[#121722]' : btnBg}`}
                      >
                        {(isAdmin || (isOwned && activeMockupTier !== 'buyout')) ? <><DownloadCloud size={16} /> DOWNLOAD</> : activeMockupTier === 'buyout' ? <><Lock size={15} /> BUY EXCLUSIVE ($1,290)</> : <><Diamond size={16} /> GET ACCESS</>}
                      </button>
                    )}
                  </div>
                </div>

                {isAdmin && (
                  <div className="mt-6 pt-4 border-t border-red-500/20 flex justify-between gap-3">
                    <button onClick={() => startEditPaket(paket)} className="flex-1 bg-[#121722] hover:bg-white text-slate-300 hover:text-[#121722] py-3 rounded-xl border border-white/15 text-[10px] font-black uppercase flex items-center justify-center gap-2 cursor-pointer">EDIT <Edit size={14} /></button>
                    <button onClick={() => obrisiPaket(paket.id)} className="flex-1 bg-red-500/15 hover:bg-red-500 text-red-400 hover:text-white py-3 rounded-xl border border-red-500/30 text-[10px] font-black uppercase flex items-center justify-center gap-2 cursor-pointer">REMOVE <Trash2 size={14} /></button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </>
    );
  };

  let seoTitle = '150MP Commercial Mockups | AI Tools Pro Smart';
  let seoDesc = '150MP Billboard, Architectural Wall, and Executive Glass Plaque Mockups engineered for B2B presentations and enterprise campaigns.';
  if (activeTab === 'ultra3') seoTitle = '150MP Billboard Mockups | V10 Master Engine';
  else if (activeTab === 'ultra4') seoTitle = '150MP Architectural Wall Mockups | V10 Master Engine';
  else if (activeTab === 'ultra5') seoTitle = '150MP Executive Plaques Extreme | V10 Master Engine';
  else if (activeTab === 'uiux') seoTitle = '150MP Commercial Images Bundles | V10 Master Engine';

  return (
    <div className="min-h-screen bg-[#121722] font-sans text-white relative transition-all duration-1000 ease-in-out" data-v10-protected="true">
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDesc} />
        <link rel="canonical" href="https://aitoolsprosmart.com/standard-mockup" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Visionary Factory V10" />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDesc} />
        <meta property="og:url" content="https://aitoolsprosmart.com/standard-mockup" />
        <meta property="og:image" content="https://aitoolsprosmart.com/og/og-stock-vault-1.jpg" />
        <meta property="og:image:secure_url" content="https://aitoolsprosmart.com/og/og-stock-vault-1.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="675" />
        <meta property="og:image:alt" content="Diamond imagery for commercial mockups" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoTitle} />
        <meta name="twitter:description" content={seoDesc} />
        <meta name="twitter:image" content="https://aitoolsprosmart.com/og/og-stock-vault-1.jpg" />
      </Helmet>

      {activeTab === 'ultra3' && (<video autoPlay loop muted playsInline className="fixed inset-0 w-full h-full object-cover z-0 opacity-35" src="/vertical_trece_dugme.mp4" />)}
      {activeTab === 'ultra4' && (<video autoPlay loop muted playsInline className="fixed inset-0 w-full h-full object-cover z-0 opacity-35" src="/vertical_cetvrto_dugme.mp4" />)}
      {activeTab === 'ultra5' && (<video autoPlay loop muted playsInline className="fixed inset-0 w-full h-full object-cover z-0 opacity-35" src="/VERTIKAL_GLASS.mp4" />)}
      {activeTab === 'uiux' && (<video autoPlay loop muted playsInline className="fixed inset-0 w-full h-full object-cover z-0 opacity-35" src="/vertical_drugo_dugme.mp4" />)}
      <div className="fixed inset-0 bg-[#121722]/75 z-0 pointer-events-none" />

      <div className="relative z-10 pt-28 pb-28 px-4 sm:px-6">
        {lightboxState.isOpen && (
          <>
            <FullScreenLightbox
              images={lightboxState.images}
              currentIndex={lightboxState.currentIndex}
              title={lightboxState.title}
              mixItemsMeta={lightboxState.mixItemsMeta}
              onSelectIndex={(newIdx) => setLightboxState(prev => ({ ...prev, currentIndex: newIdx }))}
              onClose={() => setLightboxState({ isOpen: false, images: [], currentIndex: 0, title: '', mixItemsMeta: [] })}
            />
            {isAdmin && lightboxState.images[lightboxState.currentIndex] && (
              <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[1000001]">
                <V10AdminDownloadBtn
                  isAdmin={isAdmin}
                  url={lightboxState.images[lightboxState.currentIndex]}
                  filename={`${lightboxState.title || 'Mockup_Scene'}_${lightboxState.currentIndex + 1}`}
                  className="px-4 py-2 text-xs"
                />
              </div>
            )}
          </>
        )}

        <V10LiveBrandTesterModal
          isOpen={Boolean(liveTesterPaket)}
          onClose={() => setLiveTesterPaket(null)}
          paket={liveTesterPaket}
          priceDisplay={liveTesterPaket ? getGlobalCena(liveTesterPaket.cena) : '199.00'}
          onBuyClick={(pkt) => prijavaIKupovina(pkt)}
        />

        <V10CustomMixVaultDrawer
          mixItems={mixItems}
          isOpen={isDrawerOpen}
          onOpen={() => setIsDrawerOpen(true)}
          onClose={() => setIsDrawerOpen(false)}
          onRemoveItem={removeSceneFromMix}
          onClearAll={clearCustomMix}
          currentUserEmail={currentUser?.email || ''}
          onCheckoutCustomMix={(customPkt, licTier, customPrice) => prijavaIKupovina(customPkt, licTier, customPrice)}
        />

        <LoginRequiredModal
          isOpen={loginRequiredData.isOpen}
          onClose={() => setLoginRequiredData({ isOpen: false, paket: null, name: '', price: 0, customPriceOverride: null })}
          packageName={loginRequiredData.name}
          price={loginRequiredData.price}
          onLoginSuccess={async (user) => {
            if (loginRequiredData.paket) await otvoriCheckoutIliPaddle(user, loginRequiredData.paket, loginRequiredData.customPriceOverride, loginRequiredData.licenseTier || 'standard');
            setLoginRequiredData({ isOpen: false, paket: null, name: '', price: 0, customPriceOverride: null });
          }}
        />

        <AnimatePresence>
          {checkoutData.isOpen && (
            <V8SecureCheckout
              isOpen={checkoutData.isOpen}
              paketId={checkoutData.id || null}
              onClose={() => setCheckoutData({ isOpen: false, id: '', name: '', price: 0, desc: '', previewUrl: '', licenseTier: 'standard' })}
              productName={checkoutData.name}
              price={checkoutData.price}
              licenseTier={checkoutData.licenseTier || 'standard'}
              projectImage={checkoutData.previewUrl || '/v8-secure-blue.webp'}
              preselectedCrossSell={checkoutData.preselectedCrossSell}
              crossSellOfferOverride={checkoutData.crossSellOfferOverride}
              quoteCode={checkoutData.quoteCode}
              quoteItems={checkoutData.quoteItems}
              sourceCollection="v8_standard_mockups"
            />
          )}
        </AnimatePresence>

        <div className="max-w-[1650px] mx-auto w-full">

          {/* 0. GORNJA TRAKA SA SAFIRNO-PLAVIM MODALOM ZA MOKAPOVE, VAULT I, VAULT II I MIX CART */}
          <MockupTopNavigatorBar
            mixCount={mixItems.length}
            onNavigate={(path) => navigate(path)}
            onOpenMixDrawer={() => setIsDrawerOpen(true)}
          />

          <div className="w-full flex justify-start mb-5 px-1">
            <button onClick={() => navigate(-1)} className="flex items-center justify-center bg-[#171e2c]/90 hover:bg-[#ff6a00] text-slate-300 hover:text-[#121722] border border-white/15 hover:border-[#ff6a00] p-3 rounded-full transition-all shadow-lg hover:scale-105 cursor-pointer" title="Go Back">
              <ArrowLeft size={20} strokeWidth={3} />
            </button>
          </div>

          {/* 1. GLAVNI VIDEO HERO BOKS */}
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="relative w-full mb-10 rounded-[3rem] overflow-hidden border border-blue-400/25 shadow-[0_20px_60px_rgba(0,0,0,0.55)] bg-[#171e2c]">
            {activeTab === 'ultra3' && (<video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover z-0 opacity-35" src="/horizontal_treci_box.mp4" />)}
            {activeTab === 'ultra4' && (<video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover z-0 opacity-35" src="/horizontal_cetvrti_box.mp4" />)}
            {activeTab === 'ultra5' && (<video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover z-0 opacity-35" src="/HORIZONTAL_GLASS.mp4" />)}
            {activeTab === 'uiux' && (<video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover z-0 opacity-35" src="/horizontal_drugi_box.mp4" />)}
            <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#171e2c]/45 via-[#121722]/85 to-[#0d121b]" />

            <div className="relative z-10 text-center py-16 md:py-20 px-6">
              <h1 className="text-3xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter mb-4 text-white drop-shadow-[0_10px_30px_rgba(0,0,0,0.9)]">
                {activeTab === 'ultra3' && (<>V10 150MP ULTRA <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-green-500">COLLECTION OF BILLBOARD MOCKUPS</span></>)}
                {activeTab === 'ultra4' && (<>V10 150MP ULTRA <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-500">COLLECTION OF WALL MOCKUPS</span></>)}
                {activeTab === 'ultra5' && (<>V10 150MP ULTRA <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-500">COLLECTION OF EXECUTIVE PLAQUES EXTREME</span></>)}
                {activeTab === 'uiux' && (<>V10 150MP ULTRA <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">COLLECTION OF IMAGES</span></>)}
              </h1>
              <p className="text-slate-200 font-bold uppercase tracking-[0.2em] text-[10px] md:text-[12px] max-w-4xl mx-auto leading-relaxed mb-10 bg-[#121722]/60 border border-white/10 p-4 rounded-xl backdrop-blur-sm">
                {activeTab === 'ultra3' && 'THE ULTIMATE OUT-OF-HOME PRESTIGE. 150 MEGAPIXELS OF FLAWLESS OUTDOOR REALITY—ENGINEERED FOR MEGA-SCALE CAMPAIGNS, URBAN BILLBOARDS, AND ELITE ADVERTISING AGENCIES.'}
                {activeTab === 'ultra4' && 'THE APEX OF INTERIOR SHOWCASING. 150 MEGAPIXELS OF ARCHITECTURAL PERFECTION—CRAFTED FOR GALLERY DISPLAYS, MUSEUM EXHIBITIONS, AND PREMIUM INDOOR BRANDING.'}
                {activeTab === 'ultra5' && 'THE PINNACLE OF CORPORATE PRESTIGE. 150 MEGAPIXELS OF LUXURY AWARD SHOWCASES—CRAFTED STRICTLY FOR EXECUTIVE PORTFOLIOS, ENTERPRISE ACHIEVEMENTS, AND ELITE BRAND RECOGNITION.'}
                {activeTab === 'uiux' && 'THE NEW STANDARD IN DIGITAL PRESENTATION. 150 MEGAPIXELS OF PREMIUM IMAGES ENVIRONMENTS—ENGINEERED STRICTLY FOR TOP-TIER SAAS PORTFOLIOS AND DIGITAL PRODUCT ARCHITECTURE.'}
              </p>

              <div className="flex justify-center relative z-10 mt-8">
                <div className="bg-[#121722]/90 backdrop-blur-md border border-white/15 p-3 rounded-[2rem] inline-flex flex-wrap items-center justify-center shadow-2xl gap-4 md:gap-6 max-w-6xl mx-auto">
                  <button onClick={() => setActiveTab('ultra3')} className={`px-5 py-4 md:px-6 md:py-4 rounded-full font-black text-[11px] md:text-[13px] uppercase tracking-widest transition-all flex items-center gap-2 cursor-pointer ${activeTab === 'ultra3' ? 'bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-[0_0_25px_rgba(16,185,129,0.75)] border-2 border-emerald-400 scale-105' : 'text-slate-300 bg-[#171e2c] border border-white/15 hover:border-emerald-500/50'}`}><Monitor className="w-4 h-4 md:w-5 md:h-5" /> BILLBOARD MOCKUP</button>
                  <button onClick={() => setActiveTab('ultra4')} className={`px-5 py-4 md:px-6 md:py-4 rounded-full font-black text-[11px] md:text-[13px] uppercase tracking-widest transition-all flex items-center gap-2 cursor-pointer ${activeTab === 'ultra4' ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-[0_0_25px_rgba(59,130,246,0.75)] border-2 border-blue-400 scale-105' : 'text-slate-300 bg-[#171e2c] border border-white/15 hover:border-blue-500/50'}`}><LayoutGrid className="w-4 h-4 md:w-5 md:h-5" /> WALL MOCKUP</button>
                  <button onClick={() => setActiveTab('ultra5')} className={`px-5 py-4 md:px-6 md:py-4 rounded-full font-black text-[11px] md:text-[13px] uppercase tracking-widest transition-all flex items-center gap-2 cursor-pointer ${activeTab === 'ultra5' ? 'bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white shadow-[0_0_25px_rgba(139,92,246,0.75)] border-2 border-violet-400 scale-105' : 'text-slate-300 bg-[#171e2c] border border-white/15 hover:border-violet-500/50'}`}><Award className="w-4 h-4 md:w-5 md:h-5" /> EXECUTIVE PLAQUES EXTREME</button>
                  <button onClick={() => setActiveTab('uiux')} className={`px-5 py-4 md:px-6 md:py-4 rounded-full font-black text-[11px] md:text-[13px] uppercase tracking-widest transition-all flex items-center gap-2 cursor-pointer ${activeTab === 'uiux' ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-[0_0_25px_rgba(6,182,212,0.75)] border-2 border-cyan-400 scale-105' : 'text-slate-300 bg-[#171e2c] border border-white/15 hover:border-cyan-500/50'}`}><LayoutGrid className="w-4 h-4 md:w-5 md:h-5" /> IMAGES</button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* 1A. VODIČ ZA KUPCE SA 4 INTERAKTIVNA ALATA */}
          <V10BuyerToolkitSection
            mixCount={mixItems.length}
            maxScenes={MAX_MIX_SCENES}
            mixPrice={MIX_PRICE_STANDARD}
            onOpenMixCart={() => setIsDrawerOpen(true)}
            onSwitchVault={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); navigate('/stock'); }}
            switchVaultLabel="Explore Stock Vault I & II Divisions →"
          />
          <V10BeforeAfter150MP
  paketi={paketi}
  sectionLabel="150MP COMMERCIAL MOCKUP ENGINE"
/>

          <V10CustomMixPromoStrip mixCount={mixItems.length} onOpenDrawer={() => setIsDrawerOpen(true)} />
          <V10BespokeCommissionBanner onCommissionClick={pokreniBespoke950Narudzbinu} />

          {activeTab === 'ultra3' && (() => {
            const showcase = [
              { src: '/bil_1.webp', alt: 'Billboard 1', badge: 'URBAN STREET', colorClass: 'border-emerald-500/40 text-emerald-400', uid: 'mockup_showcase_bil_1' },
              { src: '/bil_2.webp', alt: 'Billboard 2', badge: 'CORPORATE PLAZA', colorClass: 'border-green-500/40 text-green-400', uid: 'mockup_showcase_bil_2' },
              { src: '/bil_3.webp', alt: 'Billboard 3', badge: 'PREMIUM LOBBY', colorClass: 'border-teal-500/40 text-teal-400', uid: 'mockup_showcase_bil_3' }
            ];
            const metas = showcase.map((s, i) => ({ uid: s.uid, storeSection: 'MOCKUP • BILLBOARD', paketId: 'billboard_showcase', paketTitle: `Billboard Showcase — ${s.badge}`, volTitle: '', slotLabel: `#${i + 1}`, imageUrl: s.src }));
            return (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 px-4 lg:px-0">
                {showcase.map((img, idx) => (
                  <div key={img.uid} onClick={() => openGalleryLightbox(showcase.map(x => x.src), idx, '150MP Billboard Showcase', metas)} className="relative rounded-3xl overflow-hidden border border-white/15 hover:border-emerald-400/60 transition-all cursor-zoom-in group shadow-2xl bg-[#171e2c]">
                    <div className={`absolute top-4 left-4 z-20 bg-[#121722]/85 backdrop-blur-md border px-3 py-1.5 rounded-lg pointer-events-none ${img.colorClass}`}><span className="text-[9px] font-black uppercase tracking-widest">{img.badge}</span></div>
                    <V10AdminDownloadBtn isAdmin={isAdmin} compact url={img.src} filename={`Billboard_Showcase_${idx + 1}`} className="absolute top-3.5 right-3.5" />
                    <V10ScenePickButton selected={isSceneInMix(img.uid)} onToggle={() => toggleSceneInMix(metas[idx])} className="absolute bottom-3 left-3" />
                    <img src={img.src} alt={img.alt} draggable={isAdmin} onContextMenu={(e) => !isAdmin && e.preventDefault()} onDragStart={(e) => !isAdmin && e.preventDefault()} className="w-full aspect-[16/9] object-cover group-hover:scale-105 transition-transform duration-700 select-none" />
                  </div>
                ))}
              </div>
            );
          })()}

          {activeTab === 'ultra4' && (() => {
            const showcase = [
              { src: '/wall_1.webp', alt: 'Wall 1', badge: 'LUXURY RETAIL', colorClass: 'border-blue-500/40 text-blue-400', uid: 'mockup_showcase_wall_1' },
              { src: '/wall_2.webp', alt: 'Wall 2', badge: 'BOUTIQUE EXTERIOR', colorClass: 'border-cyan-500/40 text-cyan-400', uid: 'mockup_showcase_wall_2' },
              { src: '/wall_3.webp', alt: 'Wall 3', badge: 'WATERFRONT PLAZA', colorClass: 'border-indigo-500/40 text-indigo-400', uid: 'mockup_showcase_wall_3' }
            ];
            const metas = showcase.map((s, i) => ({ uid: s.uid, storeSection: 'MOCKUP • WALL', paketId: 'wall_showcase', paketTitle: `Wall Showcase — ${s.badge}`, volTitle: '', slotLabel: `#${i + 1}`, imageUrl: s.src }));
            return (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 px-4 lg:px-0">
                {showcase.map((img, idx) => (
                  <div key={img.uid} onClick={() => openGalleryLightbox(showcase.map(x => x.src), idx, '150MP Wall Mockup Showcase', metas)} className="relative rounded-3xl overflow-hidden border border-white/15 hover:border-blue-400/60 transition-all cursor-zoom-in group shadow-2xl bg-[#171e2c]">
                    <div className={`absolute top-4 left-4 z-20 bg-[#121722]/85 backdrop-blur-md border px-3 py-1.5 rounded-lg pointer-events-none ${img.colorClass}`}><span className="text-[9px] font-black uppercase tracking-widest">{img.badge}</span></div>
                    <V10AdminDownloadBtn isAdmin={isAdmin} compact url={img.src} filename={`Wall_Showcase_${idx + 1}`} className="absolute top-3.5 right-3.5" />
                    <V10ScenePickButton selected={isSceneInMix(img.uid)} onToggle={() => toggleSceneInMix(metas[idx])} className="absolute bottom-3 left-3" />
                    <img src={img.src} alt={img.alt} draggable={isAdmin} onContextMenu={(e) => !isAdmin && e.preventDefault()} onDragStart={(e) => !isAdmin && e.preventDefault()} className="w-full aspect-[16/9] object-cover group-hover:scale-105 transition-transform duration-700 select-none" />
                  </div>
                ))}
              </div>
            );
          })()}

          {isAdmin && (
            <form onSubmit={dodajPaket} className="bg-gradient-to-b from-[#171e2c] to-[#0d121b] border-2 border-[#ff6a00]/50 rounded-[2.5rem] p-8 mb-16 shadow-2xl max-w-5xl mx-auto">
              {nezasticeniPaketi.length > 0 && (
                <div className="mb-8 p-4 rounded-2xl bg-amber-950/50 border border-amber-400 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-xs text-amber-200 font-bold flex items-center gap-2"><Lock className="w-4 h-4 text-amber-400 shrink-0" /><span>Detektovano {nezasticeniPaketi.length} paketa sa javnim linkom. Prebaci u v8_mockup_vault_links!</span></div>
                  <button type="button" disabled={isMigratingLinks} onClick={migrirajJavneLinkoveUSef} className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-[#121722] font-black text-[11px] uppercase cursor-pointer shrink-0">{isMigratingLinks ? 'Zaključavam...' : 'Zaključaj u Sef'}</button>
                </div>
              )}

              <h2 className="text-xl font-black text-[#ff6a00] uppercase tracking-widest mb-8 flex items-center gap-2 border-b border-[#ff6a00]/20 pb-4"><Zap className="w-6 h-6" /> {editingPaketId ? 'EDIT PACKAGE (VAULT LOCKED)' : 'ADD NEW ZIP PACKAGE (SAVED IN VAULT)'}</h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="flex flex-col gap-2"><label className="flex items-center gap-2 text-[#ff6a00] font-black text-[11px] tracking-widest uppercase"><Type size={14} /> PACKAGE TITLE</label><input type="text" value={noviNazivEn} onChange={(e) => setNoviNazivEn(e.target.value)} placeholder="Package Title" className="bg-[#121722] border border-[#ff6a00]/50 p-4 rounded-xl text-[14px] font-black text-white w-full outline-none" required /></div>
                <div className="flex flex-col gap-2"><label className="flex items-center gap-2 text-[#ff6a00] font-black text-[11px] tracking-widest uppercase"><Layers size={14} /> CATEGORY</label><input type="text" value={novaKategorijaEn} onChange={(e) => setNovaKategorijaEn(e.target.value)} placeholder="Category" className="bg-[#121722] border border-[#ff6a00]/50 p-4 rounded-xl text-[14px] font-black text-white w-full outline-none" required /></div>
                <div className="flex flex-col gap-2"><label className="flex items-center gap-2 text-[#ff6a00] font-black text-[11px] tracking-widest uppercase"><FolderArchive size={14} /> COLLECTION (VOLUME)</label><input type="text" placeholder="VOL 1" value={noviVolume} onChange={(e) => setNoviVolume(e.target.value)} className="bg-[#121722] text-white border border-white/15 p-4 rounded-xl text-[13px] font-black outline-none" /></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="flex flex-col gap-2 md:col-span-1"><label className="flex items-center gap-2 text-[#ff6a00] font-black text-[11px] tracking-widest uppercase"><FileText size={14} /> DESCRIPTION</label><textarea value={noviOpisEn} onChange={(e) => setNoviOpisEn(e.target.value)} rows={8} className="bg-[#121722] border border-white/15 p-4 rounded-xl text-[12px] font-bold text-white w-full outline-none resize-none h-full" required /></div>
                <div className="flex flex-col gap-6 md:col-span-2">
                  <div className="flex flex-col gap-2"><label className="flex items-center gap-2 text-[#ff6a00] font-black text-[11px] tracking-widest uppercase"><Wallet size={14} /> PRICE (USD)</label><input type="text" value={novaCena} onChange={(e) => setNovaCena(e.target.value)} disabled={isFree} placeholder="399.00" className="bg-[#121722] border border-white/15 p-4 rounded-xl text-[13px] font-bold text-white outline-none" /></div>
                  <div className="flex flex-col gap-2">
                    <label className="flex items-center gap-2 text-[#ff6a00] font-black text-[11px] tracking-widest uppercase"><MonitorPlay size={14} /> FORMAT</label>
                    <div className="flex flex-wrap gap-2.5">
                      {['150MP BILLBOARD MOCKUPS', '150MP WALL MOCKUPS', '150MP EXECUTIVE PLAQUES EXTREME', '150MP UI/UX DESIGN'].map((fmt) => (
                        <label key={fmt} className={`cursor-pointer py-3.5 px-3 rounded-xl border-2 text-center font-black text-[10px] uppercase flex items-center justify-center flex-1 min-w-[130px] ${noviFormat === fmt ? 'bg-[#ff6a00] text-[#121722] border-amber-300' : 'bg-[#121722] border-white/15 text-slate-400'}`}>
                          <input type="radio" name="format" value={fmt} checked={noviFormat === fmt} onChange={(e) => setNoviFormat(e.target.value)} className="hidden" />
                          {fmt === '150MP UI/UX DESIGN' ? 'IMAGES' : fmt.replace('150MP ', '')}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 pt-6 mt-2">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-amber-300">RESOLUTION SPECS</label>
                    <input type="text" value={noviResolutionSpecs} onChange={(e) => setNoviResolutionSpecs(e.target.value)} placeholder="150MP Master + 4K UHD" className="bg-[#121722] border border-white/15 p-3.5 rounded-xl text-[12px] font-bold text-white outline-none" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-amber-300">ITEM COUNT (SCENES)</label>
                    <input type="number" min="1" value={noviItemCount} onChange={(e) => setNoviItemCount(e.target.value)} placeholder="20" className="bg-[#121722] border border-white/15 p-3.5 rounded-xl text-[12px] font-bold text-white outline-none" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-amber-300">CHECKOUT SKU (AUTO IF BLANK)</label>
                    <input type="text" value={noviSku} onChange={(e) => setNoviSku(e.target.value)} placeholder={buildCatalogSku({ category: 'mockups', title: noviNazivEn || 'MOCKUP', volume: noviVolume })} className="bg-[#121722] border border-white/15 p-3.5 rounded-xl text-[12px] font-mono font-bold text-amber-200 outline-none uppercase" />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="flex flex-col gap-2">
                    <label className="flex items-center gap-2 text-blue-400 font-black text-[11px] tracking-widest uppercase"><Lock size={14} /> GOOGLE DRIVE ZIP LINK OR FILE ID (PRIVATE VAULT)</label>
                    <input type="text" value={zipLink} onChange={(e) => setZipLink(e.target.value)} placeholder="https://drive.google.com/file/d/.../view or File ID" className="bg-[#121722] border border-blue-500/50 p-4 rounded-xl text-[13px] text-white w-full outline-none font-bold" required />
                    {extractDriveFileId(zipLink) && (
                      <div className="text-[10px] font-mono font-bold text-emerald-300 flex items-center gap-1.5 px-1">
                        <CheckCircle2 size={12} className="text-emerald-400 shrink-0" />
                        <span>Drive ID: {extractDriveFileId(zipLink)} • Auto-publishes to /standard-mockup &amp; Hermes AI</span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2"><label className="flex items-center gap-2 text-emerald-400 font-black text-[11px] tracking-widest uppercase"><Zap size={14} /> SECURITY PROTOCOL TYPE</label><button type="button" onClick={() => { const next = !isFree; setIsFree(next); setNovaCena(next ? '0.00' : '49.99'); }} className={`w-full p-4 rounded-xl font-black text-[13px] uppercase border-2 cursor-pointer ${isFree ? 'bg-emerald-600 border-emerald-400 text-white' : 'bg-[#121722] border-white/15 text-slate-400'}`}>{isFree ? '⚡ FREE PROTOCOL: ACTIVE DOWNLOAD' : 'SET AS FREE PACKAGE'}</button></div>
                </div>

                {(previewUrl || primeriUrls.length > 0) && (
                  <div className="flex flex-wrap gap-3 p-4 mb-4 bg-[#121722] rounded-xl border border-white/15">
                    {previewUrl && (
                      <div className="relative w-20 h-20 rounded-lg overflow-hidden border-2 border-[#ff6a00] group">
                        <span className="absolute top-0 left-0 bg-[#ff6a00] text-[#121722] text-[9px] font-black px-2 py-0.5 z-10 pointer-events-none">MAIN</span>
                        <V10AdminDownloadBtn isAdmin={isAdmin} compact url={previewUrl} filename={`${noviNazivEn || 'Mockup'}_COVER`} className="absolute bottom-1 left-1" />
                        <button type="button" onClick={removeMainImage} className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 z-20 cursor-pointer"><X size={12} /></button>
                        <img src={toFastWebp(previewUrl, 260)} alt="Main" className="w-full h-full object-cover" />
                      </div>
                    )}
                    {primeriUrls.map((url, idx) => (
                      <div key={idx} className="w-20 h-20 rounded-lg overflow-hidden border border-white/20 relative group">
                        <V10AdminDownloadBtn isAdmin={isAdmin} compact url={url} filename={`${noviNazivEn || 'Mockup'}_Thumb_${idx + 1}`} className="absolute top-1 left-1" />
                        <button type="button" onClick={() => removeThumbnail(idx)} className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 z-20 cursor-pointer"><X size={12} /></button>
                        <span className="absolute bottom-0.5 right-1 bg-black/80 text-amber-300 text-[8px] font-black px-1 rounded pointer-events-none">#{idx + 1}</span>
                        <img src={toFastWebp(url, 260)} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-4 items-end">
                  <button type="button" onClick={() => mainImageRef.current.click()} className="bg-[#121722] hover:bg-[#ff6a00] text-white hover:text-[#121722] border-2 border-white/20 px-6 py-4 rounded-xl font-black text-[13px] uppercase flex items-center gap-2 cursor-pointer"><ImageIcon size={16} /> {isUploading ? 'UPLOADING...' : 'ADD PREVIEW'}</button>
                  <input type="file" ref={mainImageRef} onChange={handleUploadPreview} className="hidden" />
                  <button type="button" onClick={() => galleryImagesRef.current.click()} className="bg-[#121722] hover:bg-[#ff6a00] text-white hover:text-[#121722] border-2 border-white/20 px-6 py-4 rounded-xl font-black text-[13px] uppercase flex items-center gap-2 cursor-pointer"><Images size={16} /> {isUploadingPrimer ? 'UPLOADING...' : `ADD THUMBNAILS (${primeriUrls.length}/10)`}</button>
                  <input type="file" multiple ref={galleryImagesRef} onChange={handleUploadPrimeri} className="hidden" />
                  <button type="submit" className="ml-auto px-10 py-5 rounded-xl font-black text-[15px] tracking-widest uppercase bg-[#ff6a00] hover:bg-orange-500 text-[#121722] shadow-[0_0_30px_rgba(255,106,0,0.65)] flex items-center gap-2 cursor-pointer"><Zap size={20} strokeWidth={3} /> {editingPaketId ? 'SAVE CHANGES' : 'SAVE PACKAGE'}</button>
                </div>
              </div>
            </form>
          )}

          <div className="flex flex-wrap justify-center gap-6 lg:gap-12 w-full mx-auto px-4 lg:px-8">
            {activeTab === 'ultra3' && (
              <>
                {renderV8Manifest()}
                {renderBundleBanner({ iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-500', borderCol: 'border-emerald-500/40', accentText: 'text-emerald-400', title: 'V10 Billboard Mockups Bundle', formatSpec: '20 files in 150MP & 20 files in 4K UHD all 40 files in 16:9 Aspect Ratio', badgeLabel: 'High-End Out-Of-Home Showcase', bodyTitle: 'V10 BILLBOARD MOCKUPS BUNDLE — 150 MP MASTER + 4K UHD', bodyDesc: 'A premium collection of 20 renders featuring mega-scale outdoor displays and urban billboards in a 16:9 aspect ratio. No text, watermarks, or logos. Includes full commercial usage rights and cleaned metadata.' })}
                {renderV10Cards(ultra150_3Paketi, 'ultra3')}
              </>
            )}
            {activeTab === 'ultra4' && (
              <>
                {renderV8Manifest()}
                {renderBundleBanner({ iconBg: 'bg-gradient-to-br from-blue-600 to-cyan-500', borderCol: 'border-blue-500/40', accentText: 'text-cyan-400', title: 'V10 Wall Mockups Bundle', formatSpec: '10 files in 150MP & 10 files in 4K all 20 files in 16:9 Aspect Ratio', badgeLabel: 'High-End Architectural Showcase', bodyTitle: 'V10 WALL MOCKUPS BUNDLE — 150 MP MASTER + 4K UHD', bodyDesc: 'A premium collection of high-end exterior & interior architectural wall displays in a 16:9 aspect ratio. No text, watermarks, or logos. Includes full commercial usage rights.' })}
                {renderV10Cards(ultra150_4Paketi, 'ultra4')}
              </>
            )}
            {activeTab === 'ultra5' && (
              <>
                {renderV8Manifest()}
                {renderBundleBanner({ iconBg: 'bg-gradient-to-br from-violet-600 to-fuchsia-500', borderCol: 'border-violet-500/40', accentText: 'text-fuchsia-400', title: 'V10 Executive Plaques Bundle', formatSpec: '10 files in 150MP & 10 files in 4K all 20 files in 16:9 Aspect Ratio', badgeLabel: 'High-End Corporate Showcase', bodyTitle: 'V10 EXECUTIVE PLAQUES BUNDLE — 150 MP MASTER + 4K UHD', bodyDesc: 'Prestigious unmarked optical glass and metal executive plaques in 150MP + 4K UHD. Click "Test Your Logo / Text Live" on any card below to preview etched crystal or 24K gold engraving live.' })}
                {renderV10Cards(ultra150_5Paketi, 'ultra5')}
              </>
            )}
            {activeTab === 'uiux' && (
              <>
                {renderV8Manifest()}
                {renderBundleBanner({ iconBg: 'bg-gradient-to-br from-cyan-500 to-blue-500', borderCol: 'border-cyan-500/40', accentText: 'text-cyan-400', title: 'V10 Images Bundle', formatSpec: '10 files in 150MP & 10 files in 4K all 20 files in 16:9 Aspect Ratio', badgeLabel: 'High-End Digital Showcase', bodyTitle: 'V10 IMAGES BUNDLE — 150 MP MASTER + 4K UHD', bodyDesc: 'A premium collection of 20 high-end IMAGES and digital product presentations in 150 MP + 4K UHD. Click "Test Your Logo / Text Live" on any bundle below to preview your UI headline live.', IconComp: LayoutGrid })}
                {renderV10Cards(uiuxPaketi, 'uiux')}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
// KRAJ FAJLA: src/StandardMocup.jsx