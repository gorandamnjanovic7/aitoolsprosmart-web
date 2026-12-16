// ============================================================================
// POČETAK FAJLA: src/componentsStockBerza/V8Stock2.jsx
// ============================================================================
import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { CLOUDINARY_UPLOAD_PRESET, CLOUDINARY_CLOUD_NAME } from '../data';
import {
  Zap, X, UploadCloud, DownloadCloud, Crown, AlertCircle,
  Layers, FileText, Diamond, RefreshCcw, Aperture, Shield,
  ShieldCheck, Edit, Trash2, Sparkles, Compass, Mail,
  CheckCircle2, ChevronDown, Cpu, Home, Snowflake, Gem, Flame,
  Lock, ArrowLeft, Search
} from 'lucide-react';
import { db, auth } from '../firebase';
import {
  collection, addDoc, deleteDoc, deleteField, doc, updateDoc, serverTimestamp,
  query, getDoc, getDocs, setDoc, where, onSnapshot
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { v8Toast } from '../v8Utils';
import { AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  pickVerifiedBundlePreviewUrl,
  saveStockBridgeToSession
} from '../apps/shared/v10StudioBridge';

import V8SecureCheckout from '../V8SecureCheckout';
import LoginRequiredModal from '../LoginRequiredModal';
import V10LiveBrandTesterModal, { V10BespokeCommissionBanner } from '../dodatno/V10LiveBrandTesterModal';
import V10AgencyPassSection, {
  detectAgencyPassFromPaidRecord,
  consumeAgencyPassCredit,
  getCurrentYearMonthKey
} from '../dodatno/V10AgencyPassSection';
import V10CustomMixVaultDrawer, {
  useV10CustomMixVault,
  V10ScenePickButton,
  MAX_MIX_SCENES,
  MIX_PRICE_STANDARD
} from '../dodatno/V10CustomMixVaultDrawer';
import V10CorporateQuoteGuideModal from '../dodatno/V10CorporateQuoteGuideModal';
import V10IPClearancePreviewModal from '../dodatno/V10IPClearancePreviewModal';
import {
  EXCLUSIVE_BUYOUT_PRICE,
  subscribeRetiredAssetIds,
  isAssetRetired
} from '../dodatno/V10B2BConversionEngine';

import {
  toFastWebp,
  FormattedVaultDescription,
  FullScreenLightbox,
  V10BuyerToolkitSection,
  V10TopVaultNavigatorBar
} from '../dodatno/V10StockSharedUI';
import { trackV8Action } from '../utils/analytics';
import {
  extractDriveFileId,
  normalizeDriveZipLink,
  resolveVaultDownloadUrl,
  buildCatalogSku,
  inferResolutionSpecs,
  inferItemCount,
  normalizeCatalogPackage,
  sortPackagesByDateDesc
} from '../utils/v10CatalogUtils';
import V10BeforeAfter150MP from '../dodatno/V10BeforeAfter150MP';
import { useV10AntiTheftShield, V10AdminDownloadBtn } from '../dodatno/V10AdminMediaGuard';

// Zasebna Firebase kolekcija za Stock Vault II (/stock-2)
const STOCK2_COLLECTION = 'v8_stock2_paketi';

class V8ErrorGuard extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, errorInfo) {
    console.error('🚨 [V8 ŠTIT UHVATIO GREŠKU EKSTENZIJE]:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B0E14] flex flex-col items-center justify-center p-6 text-center z-[999999] relative text-[#EAE6DF]">
          <AlertCircle size={56} className="text-[#C5A059] mb-6" />
          <h1 className="text-2xl md:text-3xl font-black uppercase tracking-widest mb-4">Sistemska Blokada</h1>
          <p className="text-slate-400 max-w-md mx-auto mb-8 font-medium leading-relaxed">
            Vaš pretraživač ili aktivna ekstenzija blokira učitavanje modula. Pauzirajte ad-blocker ili osvežite stranicu.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="flex items-center justify-center gap-2 bg-[#C5A059] hover:bg-[#D4AF37] text-[#0B0E14] px-8 py-4 rounded-xl font-black uppercase tracking-widest transition-all shadow-lg mx-auto cursor-pointer"
          >
            <RefreshCcw size={18} /> Osveži Sistem
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const VAULT2_TABS = [
  {
    id: 'all',
    label: 'ALL VAULTS II',
    shortLabel: 'ALL VAULTS II',
    formatCode: 'G01 PRODUCTS & LUXURY LIGHTING (20x 150MP + 4K + WEBP)',
    icon: Layers,
    headline: 'OPTICAL CAMERA ARCHIVE II — 150MP + 4K + WEBP',
    subheadline: 'CURATED COMMERCIAL PHOTOGRAPHY, CINEMA & IMPERIAL RELIC DIVISIONS ENGINEERED WITH AUTHENTIC OPTICAL PHYSICS. TRIPLE DELIVERY IN EVERY ZIP: 150MP MASTER PRINT JPG + 4K UHD JPG + WEB-READY WEBP.'
  },
  {
    id: 'g1_products',
    label: '1. PRODUCTS & LUXURY LIGHTING',
    shortLabel: 'PRODUCTS & STUDIO',
    formatCode: 'G01 PRODUCTS & LUXURY LIGHTING (20x 150MP + 4K + WEBP)',
    icon: Diamond,
    headline: 'COMMERCIAL PRODUCT PHOTOGRAPHY & LUXURY STUDIO LIGHTING',
    subheadline: 'UNBRANDED GLASS PERFUMES, METAL TIMEPIECES, MACRO JEWELRY, LEATHER HANDBAGS, COSMETICS, DARK-SLATE TECH HARDWARE, CONDENSATION BOTTLES & BESPOKE PACKAGING.'
  },
  {
    id: 'g5_architecture_interiors',
    label: '2. ARCHITECTURE, INTERIORS & REAL ESTATE',
    shortLabel: 'ARCHITECTURE & SPACES',
    formatCode: 'G05 ARCHITECTURE & INTERIORS (20x 150MP + 4K + WEBP)',
    icon: Home,
    headline: 'TILT-SHIFT ARCHITECTURE, LUXURY INTERIORS & REAL ESTATE',
    subheadline: 'RECTILINEAR CONTEMPORARY FACADES AT DUSK, LUXURY LIVING SUITES, HOTEL LOBBIES, MINIMALIST KITCHENS, SPA BATHROOMS, EXECUTIVE OFFICES & MONUMENTAL STAIRCASE GEOMETRY.'
  },
  {
    id: 'g6_landscapes_travel',
    label: '3. LANDSCAPES & TRAVEL',
    shortLabel: 'LANDSCAPES & TRAVEL',
    formatCode: 'G06 LANDSCAPES & TRAVEL (20x 150MP + 4K + WEBP)',
    icon: Compass,
    headline: 'EPIC MOUNTAIN VISTAS, MISTY VALLEYS & COASTAL HORIZONS',
    subheadline: 'FOCUS-STACKED ALPINE PEAKS, GOLDEN-HOUR VALLEYS, LONG-EXPOSURE WATERFALLS, DESERT DUNES, FOGGY FORESTS, MIRROR-STILL LAKES & DRAMATIC SEA CLIFFS.'
  },
  {
    id: 'g7_macro_textures',
    label: '4. MACRO, TEXTURES & MATERIALS',
    shortLabel: 'MACRO & TEXTURES',
    formatCode: 'G07 MACRO TEXTURES & MATERIALS (20x 150MP + 4K + WEBP)',
    icon: Gem,
    headline: '1:1 EXTREME MACRO, SURFACE TEXTURES & TACTILE MATERIALS',
    subheadline: 'LEAF DEWDROPS, RAW MINERAL STONE, ANISOTROPIC BRUSHED METAL, TIMBER RINGS, WOVEN TEXTILE FIBERS, TRANSLUCENT CRYSTALS, EXPOSED WATCH GEARS & GLASS REFRACTION.'
  },
  {
    id: 'g9_night_lowlight',
    label: '5. NIGHT, LOW LIGHT & LONG EXPOSURE',
    shortLabel: 'NIGHT & LOW LIGHT',
    formatCode: 'G09 NIGHT & LONG EXPOSURE (20x 150MP + 4K + WEBP)',
    icon: Snowflake,
    headline: 'NOCTURNAL RAIN STREETS, LIGHT TRAILS & BLUE-HOUR CITIES',
    subheadline: 'RAIN-SLICKED URBAN ASPHALT REFLECTIONS, TRAFFIC LIGHT STREAKS, MILKY WAY ASTRO-LANDSCAPES, NEON PORTRAITS, STARLIT CAMPFIRES & ILLUMINATED NIGHT BRIDGES.'
  },
  {
    id: 'g10_cinema_frames',
    label: '6. CINEMA FRAMES & STORYTELLING',
    shortLabel: 'CINEMA & STORYTELLING',
    formatCode: 'G10 CINEMA & STORYTELLING (20x 150MP + 4K + WEBP)',
    icon: Flame,
    headline: 'ANAMORPHIC & LARGE-FORMAT CINEMA FRAMES IN MOTION',
    subheadline: 'TRUE 180-DEGREE SHUTTER CINEMA AESTHETICS: ANAMORPHIC NIGHT SCENES, WIDE MASTER ESTABLISHING SHOTS, THRILLER INTERIORS, WARM 35MM NOSTALGIA, SILHOUETTES & SCI-FI CORRIDORS.'
  },
  {
    id: 'g11_imperial_relics',
    label: '7. IMPERIAL RELICS & OBSIDIAN',
    shortLabel: 'IMPERIAL RELICS & OBSIDIAN',
    formatCode: 'G11 IMPERIAL RELICS & OBSIDIAN (20x 150MP + 4K + WEBP)',
    icon: Shield,
    headline: 'DARK IMPERIAL RELICS, BLACKENED BRONZE & OBSIDIAN VAULT',
    subheadline: 'TORCH-LIT ROMAN-INSPIRED HELMETS, IMPERIAL BUSTS, CUIRASS ARMOR, GLADIUS RELICS & ANTIQUE 24K GOLD ORNAMENTATION ON FRACTURED OBSIDIAN & BLACK MARBLE — 100% IP-SAFE, ZERO SPQR OR TEXT.'
  },
  {
    id: 'cinematic_legacy',
    label: '8. CINEMA & LEGACY',
    shortLabel: 'CINEMA & LEGACY',
    formatCode: 'V10 CINEMATIC & WORLD (20x 150MP + 4K + WEBP)',
    icon: Crown,
    headline: 'CINEMA & LEGACY REALMS, ARCHITECTURE & KEY ART',
    subheadline: 'HIGH-IMPACT KEY ART, ANCIENT MONUMENTS, SUBMERGED PALACES, BRUTALIST WORLDS & MULTI-RATIO PRODUCTION BUNDLES FOR FILM STUDIOS, PUBLISHERS & GAME DEVELOPERS.'
  },
  {
    id: 'legacy_mystic_ancient',
    label: '9. MYSTIC & ANCIENT ARCHIVE',
    shortLabel: 'MYSTIC & ANCIENT',
    formatCode: '150MP ULTRA MYSTIC BUNDLE',
    icon: Cpu,
    headline: 'V10 150MP FANTASY REALMS & ANCIENT CIVILIZATIONS',
    subheadline: 'MONUMENTAL MULTI-RATIO 150MP PRODUCTION ARCHIVES FOR FANTASY WORLD-BUILDING, HISTORICAL RECONSTRUCTION & KEY ART.'
  },
  {
    id: 'g12_imax_worlds_scifi',
    label: '10. IMAX WORLDS, SCI-FI & SKIES',
    shortLabel: 'IMAX WORLDS & SCI-FI',
    formatCode: 'G12 IMAX WORLDS & SCI-FI (20x 150MP + 4K + WEBP)',
    icon: Sparkles,
    headline: '16-BIT ACEScg IMAX WORLDS, SCI-FI REALMS & ATMOSPHERIC SKIES',
    subheadline: 'HYPER-DETAILED 16:9 IMAX FILM-STILL LANDSCAPES, ALPENGLOW PEAKS, EMERALD WATERFALLS, FANTASY CITADELS, COSMIC EXOPLANETS, ARMORED CREATURES & STYLIZED CUMULUS SKIES FOR FILM, GAMING & WEB HEROES.'
  }
];

const buildVault2Description = (formatCode, isAgency45 = false) => {
  const count = isAgency45 ? 45 : 20;
  const totalFiles = count * 3;
  const code = (formatCode || '').toUpperCase();

  if (code.includes('V10 CINEMATIC & WORLD') || code.includes('CINEMATIC & LEGACY') || code.includes('CINEMA & LEGACY')) {
    return `UNIFIED CINEMA & LEGACY DELIVERY:\n- ${count}x 150MP Master Print JPG + ${count}x 4K UHD JPG + ${count}x Web-Ready WebP (${totalFiles} production files).\n- High-impact cinematic key-art, ancient civilizations, submerged palaces, brutalist sanctuaries, surreal campaign concepts & daylight steampunk worlds (Zero logos, zero readable text, zero watermarks).\n- Phase One XF IQ4 150MP & ARRI Alexa 65 IMAX 70mm optical aesthetics with natural highlight rolloff, sRGB ICC color profile, and stripped EXIF metadata.`;
  }

  const groupMap = {
    G01: { title: 'COMMERCIAL PRODUCTS & LUXURY STUDIO LIGHTING', bullets: 'Catalog three-quarter studio shots, backlit crystal perfume flacons, reflection-controlled metal watches, focus-stacked macro jewelry, grazed-leather handbags, matte-black tech devices & condensation bottles.' },
    G05: { title: 'TILT-SHIFT ARCHITECTURE, LUXURY INTERIORS & REAL ESTATE', bullets: 'Rectilinear 24mm tilt-shift facades, twilight exterior-interior balance, designer living rooms, luxury hotel lobbies, minimalist marble kitchens, spa bathrooms & executive workspaces.' },
    G06: { title: 'LANDSCAPES, MISTY VALLEYS & TRAVEL EXPEDITIONS', bullets: 'Focus-stacked mountain ranges, misty layered valleys, golden-hour landscapes, silky long-exposure waterfalls, desert dune shadows, mirror-reflection alpine lakes & dramatic coastal cliffs.' },
    G07: { title: '1:1 EXTREME MACRO, SURFACE TEXTURES & MATERIALS', bullets: '100mm 1:1 macro water droplets, raw stone micro-relief, anisotropic brushed metal, timber grain, textile weave fibers, backlit mineral crystals, exposed mechanical watch gears & glass caustics.' },
    G09: { title: 'NIGHT URBANISM, LOW LIGHT & LONG EXPOSURES', bullets: 'Wet nocturnal street reflections, tripod vehicle light trails, clean astrophotography skies, controlled neon portraits, blue-hour skylines, backlit rain & illuminated night bridges.' },
    G10: { title: 'LARGE-FORMAT & ANAMORPHIC CINEMA FRAMES', bullets: 'Authentic cinema-prime depth & 180-degree shutter aesthetics: anamorphic nocturnal frames, wide master spaces, moody thriller interiors, warm 35mm film grain, backlit mist silhouettes & sci-fi corridors.' },
    G11: { title: 'IMPERIAL RELICS, BLACKENED BRONZE & OBSIDIAN VAULT', bullets: 'Torch-lit Roman-inspired ceremonial helmets, cracked imperial marble busts with antique 24K gold inlay, blackened bronze cuirass & shield relics, gladius artifacts, and laurel crowns resting on fractured obsidian & Nero Marquina marble plinths (Zero SPQR, zero readable text).' },
    G12: { title: '16-BIT ACEScg IMAX WORLDS, SCI-FI REALMS & ATMOSPHERIC SKIES', bullets: 'Hyper-detailed 16:9 IMAX film-still nature vistas, alpenglow peaks, emerald forest waterfalls, monumental fantasy citadels, cosmic exoplanets, magma leviathans, armored creature portraits & stylized cumulus skies engineered in 16-bit ACEScg tonal latitude.' }
  };

  const prefix = code.slice(0, 3);
  if (groupMap[prefix]) {
    return `V10 ${groupMap[prefix].title} DELIVERY:\n- ${count}x 150MP Master Print JPG + ${count}x 4K UHD JPG + ${count}x Web-Ready WebP (${totalFiles} production files).\n- ${groupMap[prefix].bullets}\n- 100% IP-Safe, Unbranded & Textless Commercial Assets (Zero logos, zero trademarks, zero watermarks, sRGB ICC profile, stripped EXIF).`;
  }

  return `V10 150MP MASTER ARCHIVE DELIVERY:\n- Multi-ratio 150MP Ultra Print + 4K UHD + WebP production collection.\n- Processed through the V10 Master Engine utilizing precision LANCZOS interpolation, highlight rolloff protection, organic anti-plastic grain, embedded sRGB ICC profile, and 100% IP-safe metadata cleanup.`;
};

const detectVault2Industry = (paket) => {
  const fmt = (paket.format || '').toUpperCase();
  const text = `${paket.format || ''} ${paket.kategorijaEn || ''} ${paket.nazivEn || ''} ${paket.opisEn || ''}`.toUpperCase();

  if (fmt.startsWith('G12') || fmt.includes('IMAX WORLDS') || text.includes('IMAX WORLDS & SCI-FI') || text.includes('ACESCG')) return 'g12_imax_worlds_scifi';
  if (fmt.includes('V10 CINEMATIC & WORLD') || fmt.includes('CINEMATIC & LEGACY') || fmt.includes('CINEMA & LEGACY') || text.includes('CINEMATIC & LEGACY') || text.includes('CINEMA & LEGACY') || text.includes('KEY-ART') || text.includes('STEAMPUNK') || text.includes('SUBMERGED') || text.includes('AEROGEL')) return 'cinematic_legacy';
  if (fmt.startsWith('G11') || text.includes('IMPERIAL RELIC') || text.includes('RELICS & OBSIDIAN') || text.includes('ROMAN HELMET') || text.includes('GLADIUS') || text.includes('CUIRASS')) return 'g11_imperial_relics';
  if (fmt.startsWith('G01') || text.includes('PERFUME') || text.includes('PACKAGING') || text.includes('PRODUCT')) return 'g1_products';
  if (fmt.startsWith('G05') || text.includes('ARCHITECT') || text.includes('INTERIOR') || text.includes('REAL ESTATE') || text.includes('LOBBY') || text.includes('KITCHEN')) return 'g5_architecture_interiors';
  if (fmt.startsWith('G06') || text.includes('LANDSCAPE') || text.includes('TRAVEL') || text.includes('MOUNTAIN') || text.includes('DUNE') || text.includes('COAST')) return 'g6_landscapes_travel';
  if (fmt.startsWith('G07') || text.includes('MACRO') || text.includes('TEXTURE') || text.includes('CRYSTAL') || text.includes('MATERIAL')) return 'g7_macro_textures';
  if (fmt.startsWith('G09') || text.includes('NIGHT') || text.includes('LOW LIGHT') || text.includes('NEON') || text.includes('MILKY WAY') || text.includes('LONG EXPOSURE')) return 'g9_night_lowlight';
  if (fmt.startsWith('G10') || text.includes('ANAMORPHIC') || text.includes('STORYTELLING') || text.includes('SCI-FI')) return 'g10_cinema_frames';
  if (fmt.includes('MYSTIC') || fmt.includes('ANCIENT') || text.includes('MYSTIC') || text.includes('ANCIENT')) return 'legacy_mystic_ancient';
  return 'cinematic_legacy';
};

const isLegacyOrMovedCinematic = (paket) => {
  const fmt = (paket.format || '').toUpperCase();
  return fmt.includes('V10 CINEMATIC & WORLD') || fmt.includes('CINEMATIC & LEGACY') || fmt.includes('CINEMA & LEGACY') || fmt.includes('150MP ULTRA MYSTIC') || fmt.includes('150MP ULTRA 2') || fmt.includes('150MP ANCIENT');
};

const isRemovedVault2Category = (paket) => {
  const fmt = (paket?.format || '').toUpperCase();
  const titleAndCat = `${paket?.kategorijaEn || ''} ${paket?.nazivEn || ''}`.toUpperCase();
  return (
    fmt.startsWith('G02') ||
    fmt.startsWith('G03') ||
    fmt.startsWith('G04') ||
    fmt.startsWith('G08') ||
    fmt.includes('ACTION SPORT') ||
    titleAndCat.includes('ACTION, SPORT') ||
    titleAndCat.includes('ACTION SPORT')
  );
};

const isPaket45Scenes = (paket) => {
  const volText = `${paket?.volume || ''} ${paket?.nazivEn || ''} ${paket?.volTitle || ''}`.toUpperCase();
  const priceNum = parseFloat(paket?.cena || '0');
  return volText.includes('45X') || volText.includes('AGENCY BUNDLE') || priceNum >= 450;
};

const getPaketPreviewSlotCount = (paket) => {
  if (paket?.previewSlotCount === 20) return 20;
  if ((paket?.primeri?.length || 0) > 10) return 20;
  const priceNum = parseFloat(paket?.cena || '0');
  const volText = `${paket?.volume || ''} ${paket?.nazivEn || ''} ${paket?.volTitle || ''}`.toUpperCase();
  if (priceNum >= 349 || volText.includes('45X') || volText.includes('AGENCY BUNDLE') || volText.includes('MASTER PACK')) return 20;
  return 10;
};

const computeDefaultEnterprisePrice = (standardCena) => {
  const base = parseFloat(standardCena);
  if (isNaN(base) || base <= 0) return '0.00';
  if (Math.round(base) === 149) return '299.00';
  if (Math.round(base) === 399) return '690.00';
  if (Math.round(base) === 499) return '890.00';
  if (Math.round(base) === 99) return '199.00';
  return Math.round(base * 1.95).toFixed(2);
};

const resolveStockLicenseMeta = (licenseTier = 'standard') => {
  const isBuyout = licenseTier === 'buyout';
  const isEnt = licenseTier === 'enterprise' || isBuyout;
  const licenseTitle = isBuyout
    ? 'EXCLUSIVE MARKET BUYOUT — RETIRED FROM STORE'
    : isEnt
    ? 'GLOBAL ENTERPRISE LICENSE'
    : 'STANDARD COMMERCIAL LICENSE';
  const licensePdf = isEnt ? '/PREMIUM ENTERPRISE LICENSE.pdf' : '/V8_COMMERCIAL_LICENSE.pdf';
  return { isEnt, isBuyout, licenseTitle, licensePdf };
};

const V8Stock2Base = () => {
  const navigate = useNavigate();
  const [vault2Paketi, setVault2Paketi] = useState([]);
  const [legacyPaketi, setLegacyPaketi] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [isMigratingLinks, setIsMigratingLinks] = useState(false);

  // Aktivira blokadu desnog klika i prevlačenja slika za sve koji nisu Admin
  useV10AntiTheftShield(isAdmin);

  const [selectedLicenses, setSelectedLicenses] = useState({});
  const [retiredAssetIds, setRetiredAssetIds] = useState(() => new Set());
  const [liveTesterPaket, setLiveTesterPaket] = useState(null);
  const [activeAgencyPass, setActiveAgencyPass] = useState({ active: false, tier: null, limit: 0, label: '', downloadedIds: [] });

  useEffect(() => {
    const unsub = subscribeRetiredAssetIds(setRetiredAssetIds);
    return () => unsub();
  }, []);

  const {
    mixItems,
    isDrawerOpen,
    setIsDrawerOpen,
    isSceneInMix,
    toggleSceneInMix,
    removeSceneFromMix,
    clearCustomMix
  } = useV10CustomMixVault();

  const [checkoutData, setCheckoutData] = useState({ isOpen: false, paketId: null, name: '', price: 0, licenseTier: 'standard', previewUrl: '' });
  const [loginRequiredData, setLoginRequiredData] = useState({ isOpen: false, paket: null, licenseTier: 'standard', name: '', price: 0, customPriceOverride: null });

  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingPrimer, setIsUploadingPrimer] = useState(false);
  const [primeriUrls, setPrimeriUrls] = useState([]);
  const [editingPaketId, setEditingPaketId] = useState(null);
  const [editingSourceCol, setEditingSourceCol] = useState(STOCK2_COLLECTION);
  const [lightboxState, setLightboxState] = useState({ isOpen: false, images: [], currentIndex: 0, title: '' });

  const openGalleryLightbox = (imagesArray, startIndex = 0, title = '') => {
    const validImages = (imagesArray || []).filter(Boolean);
    if (validImages.length === 0) return;
    setLightboxState({ isOpen: true, images: validImages, currentIndex: Math.max(0, Math.min(startIndex, validImages.length - 1)), title });
  };

  const [activeTab, setActiveTab] = useState(() => {
    const saved = localStorage.getItem('v10_vault2_10groups_tab');
    return VAULT2_TABS.some(t => t.id === saved) ? saved : 'all';
  });

  const handleBridgeToStudio = (paket, matchedTab, targetRoute, studioLabel) => {
    const verifiedUrl = pickVerifiedBundlePreviewUrl(paket);
    if (!verifiedUrl) {
      v8Toast.error('No preview image available for this bundle yet.');
      return;
    }
    const ok = saveStockBridgeToSession({
      imageUrl: verifiedUrl,
      title: paket?.nazivEn || formatPaketDisplayTitle(paket) || 'V10 Optical Vault Bundle',
      division: matchedTab?.shortLabel || 'Stock Vault II',
      returnUrl: '/stock-2',
      paketId: paket?.id || ''
    });
    if (!ok) {
      v8Toast.error('Unable to prepare studio preview in browser storage.');
      return;
    }
    trackV8Action('stock2_to_studio_bridge', { studio: targetRoute, bundle: paket?.nazivEn || paket?.id });
    v8Toast.success(`Loaded "${paket?.nazivEn || 'Bundle Preview'}" → ${studioLabel}`);
    window.scrollTo(0, 0);
    navigate(targetRoute);
  };

  useEffect(() => {
    localStorage.setItem('v10_vault2_10groups_tab', activeTab);
    trackV8Action('tab_view', { event_category: 'Luxury_Store_Vault2', event_label: activeTab });
  }, [activeTab]);

  const [sampleEmail, setSampleEmail] = useState('');
  const [sampleUnlocked, setSampleUnlocked] = useState(false);
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);
  const [customSampleUrl, setCustomSampleUrl] = useState('');
  const [adminSampleInput, setAdminSampleInput] = useState('');
  const [showTechSpecs, setShowTechSpecs] = useState(false);

  const [kupljeniPaketiIds, setKupljeniPaketiIds] = useState([]);
  const [kupljeneLicencePoPaketu, setKupljeneLicencePoPaketu] = useState({});
  const [paidPayoneer, setPaidPayoneer] = useState([]);
  const [paidCrypto, setPaidCrypto] = useState([]);
  const [paidPaypal, setPaidPaypal] = useState([]);

  const [paketTier, setPaketTier] = useState('standard');
  const [adminSlotLimit, setAdminSlotLimit] = useState(10);
  const [noviVolNaslov, setNoviVolNaslov] = useState('VOL. 01');
  const [noviNazivEn, setNoviNazivEn] = useState('');
  const [noviVolume, setNoviVolume] = useState('20x 150MP + 20x 4K + 20x WEBP');
  const [noviFormat, setNoviFormat] = useState('G01 PRODUCTS & LUXURY LIGHTING (20x 150MP + 4K + WEBP)');
  const [novaKategorijaEn, setNovaKategorijaEn] = useState('');
  const [novaCena, setNovaCena] = useState('149.00');
  const [novaEnterpriseCena, setNovaEnterpriseCena] = useState('299.00');
  const [noviTip] = useState('Image');
  const [noviOpisEn, setNoviOpisEn] = useState(() => buildVault2Description('G01 PRODUCTS & LUXURY LIGHTING (20x 150MP + 4K + WEBP)', false));
  const [noviResolutionSpecs, setNoviResolutionSpecs] = useState('150MP Master + 4K UHD + WebP');
  const [noviItemCount, setNoviItemCount] = useState('20');
  const [noviSku, setNoviSku] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [zipLink, setZipLink] = useState('');
  const [isFree, setIsFree] = useState(false);

  const mainImageRef = useRef(null);
  const galleryImagesRef = useRef(null);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
        setIsAdmin(user.email === 'damnjanovicgoran7@gmail.com' || user.email === 'aitoolsprosmart@gmail.com' || user.email === 'info@aitoolsprosmart.com');
      } else {
        setCurrentUser(null);
        setIsAdmin(false);
        setKupljeniPaketiIds([]);
        setKupljeneLicencePoPaketu({});
      }
    });

    const unsubVault2 = onSnapshot(query(collection(db, STOCK2_COLLECTION)), (snap) => {
      const ucitani = snap.docs
        .map(d => normalizeCatalogPackage(d.data(), d.id, STOCK2_COLLECTION))
        .filter(p => p.published !== false && !isRemovedVault2Category(p));
      setVault2Paketi(sortPackagesByDateDesc(ucitani));
    });

    const unsubLegacy = onSnapshot(query(collection(db, 'v8_stock_paketi')), (snap) => {
      const stari = snap.docs
        .map(d => normalizeCatalogPackage(d.data(), d.id, 'v8_stock_paketi'))
        .filter(p => p.published !== false && isLegacyOrMovedCinematic(p));
      setLegacyPaketi(sortPackagesByDateDesc(stari));
    }, () => {});

    getDoc(doc(db, 'v8_settings', 'free_sample_config')).then((snap) => {
      if (snap.exists() && snap.data().sampleZipUrl) {
        setCustomSampleUrl(snap.data().sampleZipUrl);
        setAdminSampleInput(snap.data().sampleZipUrl);
      }
    }).catch(() => {});

    return () => { unsubAuth(); unsubVault2(); unsubLegacy(); };
  }, []);

  const paketi = [...vault2Paketi, ...legacyPaketi.filter(lp => !vault2Paketi.some(vp => vp.id === lp.id))];

  useEffect(() => {
    if (!currentUser) { setPaidPayoneer([]); setPaidCrypto([]); setPaidPaypal([]); return; }
    const extractPaid = (snap) => {
      const list = [];
      snap.forEach(d => {
        const data = d.data();
        if (data.paketId && data.isPaid === true) {
          const tier = /ENTERPRISE/i.test(String(data.licenseType || data.productName || data.zeliPaket || '')) ? 'enterprise' : 'standard';
          list.push({ paketId: data.paketId, tier });
        }
      });
      return list;
    };
    const u1 = onSnapshot(query(collection(db, 'v8_payoneer_requests'), where('uid', '==', currentUser.uid), where('isPaid', '==', true)), s => setPaidPayoneer(extractPaid(s)));
    const u2 = onSnapshot(query(collection(db, 'v8_crypto_requests'), where('uid', '==', currentUser.uid), where('isPaid', '==', true)), s => setPaidCrypto(extractPaid(s)));
    const u3 = onSnapshot(query(collection(db, 'v8_paypal_requests'), where('uid', '==', currentUser.uid), where('isPaid', '==', true)), s => setPaidPaypal(extractPaid(s)));
    return () => { u1(); u2(); u3(); };
  }, [currentUser]);

  useEffect(() => {
    const merged = [...paidPayoneer, ...paidCrypto, ...paidPaypal];
    const licMap = {};
    merged.forEach(x => {
      if (!licMap[x.paketId]) licMap[x.paketId] = { standard: false, enterprise: false };
      if (x.tier === 'enterprise') { licMap[x.paketId].enterprise = true; licMap[x.paketId].standard = true; }
      else licMap[x.paketId].standard = true;
    });
    setKupljeniPaketiIds(Array.from(new Set(merged.map(x => x.paketId))));
    setKupljeneLicencePoPaketu(licMap);
  }, [paidPayoneer, paidCrypto, paidPaypal]);

  useEffect(() => {
    if (!currentUser) { setActiveAgencyPass({ active: false, tier: null, limit: 0, label: '', downloadedIds: [] }); return; }
    const syncPass = async () => {
      try {
        let found = null;
        const check = (snap) => snap.forEach((d) => {
          const det = detectAgencyPassFromPaidRecord(d.data());
          if (det && (!found || det.limit > found.limit)) found = det;
        });
        const ym = getCurrentYearMonthKey();
        const [s1, s2, s3, usageSnap] = await Promise.all([
          getDocs(query(collection(db, 'v8_paypal_requests'), where('uid', '==', currentUser.uid), where('isPaid', '==', true))),
          getDocs(query(collection(db, 'v8_crypto_requests'), where('uid', '==', currentUser.uid), where('isPaid', '==', true))),
          getDocs(query(collection(db, 'v8_payoneer_requests'), where('uid', '==', currentUser.uid), where('isPaid', '==', true))),
          getDoc(doc(db, 'v8_agency_pass_usage', `${currentUser.uid}_${ym}`))
        ]);
        check(s1); check(s2); check(s3);
        if (found) setActiveAgencyPass({ active: true, tier: found.tier, limit: found.limit, label: found.label, downloadedIds: usageSnap.exists() ? usageSnap.data().downloadedIds || [] : [] });
        else setActiveAgencyPass({ active: false, tier: null, limit: 0, label: '', downloadedIds: [] });
      } catch (err) { console.error(err); }
    };
    syncPass();
  }, [currentUser, kupljeniPaketiIds]);

  useEffect(() => {
    if (editingPaketId) return;
    const foundTab = VAULT2_TABS.find(t => t.id === activeTab);
    if (foundTab && activeTab !== 'all') {
      const is45 = paketTier === 'master';
      setNoviFormat(foundTab.formatCode);
      setNoviVolume(is45 ? '45x 150MP + 45x 4K + 45x WEBP' : '20x 150MP + 20x 4K + 20x WEBP');
      setNoviOpisEn(buildVault2Description(foundTab.formatCode, is45));
      setNoviResolutionSpecs(inferResolutionSpecs('stock-2', foundTab.formatCode, is45 ? '45x' : '20x'));
      setNoviItemCount(is45 ? '45' : '20');
    }
  }, [activeTab, editingPaketId, paketTier]);

  const dohvatiSiguranZipLink = async (paket) => {
    if (!paket) return null;
    for (const colName of ['v8_stock_vault_links', 'v8_mockup_vault_links']) {
      try {
        const s = await getDoc(doc(db, colName, paket.id));
        if (s.exists()) {
          const resolved = resolveVaultDownloadUrl(s.data());
          if (resolved) return resolved;
        }
      } catch (e) { console.error(e); }
    }
    return resolveVaultDownloadUrl(paket, paket.zipLink) || null;
  };

  const otvoriSiguranDownload = async (paket) => {
    const url = await dohvatiSiguranZipLink(paket);
    if (url) window.open(url, '_blank');
    else v8Toast.error('Download link nije pronađen u sefu!');
  };

  const nezasticeniPaketi = paketi.filter(p => p.zipLink && String(p.zipLink).trim() !== '');

  const migrirajJavneLinkoveUSef = async () => {
    if (nezasticeniPaketi.length === 0) return;
    setIsMigratingLinks(true);
    try {
      for (const p of nezasticeniPaketi) {
        const colName = p._sourceCol || STOCK2_COLLECTION;
        const normalizedUrl = normalizeDriveZipLink(p.zipLink);
        const driveFileId = extractDriveFileId(normalizedUrl);
        await setDoc(doc(db, 'v8_stock_vault_links', p.id), {
          zipLink: normalizedUrl,
          ...(driveFileId ? { driveFileId } : {}),
          paketId: p.id,
          category: 'stock-2',
          title: p.title || p.nazivEn || '',
          nazivEn: p.nazivEn || p.title || '',
          sku: p.sku || buildCatalogSku({ category: 'stock-2', title: p.nazivEn || p.title, volume: p.volume, volTitle: p.volTitle }),
          migratedAt: serverTimestamp()
        }, { merge: true });
        await updateDoc(doc(db, colName, p.id), { zipLink: deleteField(), hasDriveVault: true, vaultCollection: 'v8_stock_vault_links' });
      }
      v8Toast.success(`🔒 Zaštićeno ${nezasticeniPaketi.length} paketa u tajni sef!`);
    } catch (err) { alert(err.message); } finally { setIsMigratingLinks(false); }
  };

  const handleSelectTierPreset = (tier) => {
    setPaketTier(tier); setIsFree(false);
    if (tier === 'master') {
      setNovaCena('499.00'); setNovaEnterpriseCena('890.00'); setAdminSlotLimit(20);
      setNoviVolNaslov('AGENCY BUNDLE'); setNoviVolume('45x 150MP + 45x 4K + 45x WEBP');
      setNoviOpisEn(buildVault2Description(noviFormat, true));
    } else if (tier === 'bundle399') {
      setNovaCena('399.00'); setNovaEnterpriseCena('690.00'); setAdminSlotLimit(20);
      setNoviVolNaslov('MASTER PACK'); setNoviVolume('20x 150MP + 20x 4K + 20x WEBP');
      setNoviOpisEn(buildVault2Description(noviFormat, false));
    } else {
      setNovaCena('149.00'); setNovaEnterpriseCena('299.00'); setAdminSlotLimit(10);
      if (noviVolNaslov === 'AGENCY BUNDLE' || noviVolNaslov === 'MASTER PACK') setNoviVolNaslov('VOL. 01');
      setNoviVolume('20x 150MP + 20x 4K + 20x WEBP');
      setNoviOpisEn(buildVault2Description(noviFormat, false));
    }
  };

  const handleFormatRadioChange = (fmt) => {
    setNoviFormat(fmt);
    if (!editingPaketId) {
      const is45 = paketTier === 'master';
      setNoviVolume(is45 ? '45x 150MP + 45x 4K + 45x WEBP' : '20x 150MP + 20x 4K + 20x WEBP');
      setNoviOpisEn(buildVault2Description(fmt, is45));
    }
  };

  const getStandardCena = (p) => (isNaN(parseFloat(p?.cena)) ? '0.00' : parseFloat(p.cena).toFixed(2));
  const getEnterpriseCena = (p) => {
    if (p?.isFree || parseFloat(p?.cena) === 0) return '0.00';
    const ex = parseFloat(p?.cenaEnterprise);
    return !isNaN(ex) && ex > 0 ? ex.toFixed(2) : computeDefaultEnterprisePrice(p?.cena);
  };
  const getActiveCardLicense = (id) => selectedLicenses[id] || 'standard';
  const setCardLicense = (id, tier) => { setSelectedLicenses(prev => ({ ...prev, [id]: tier })); trackV8Action('license_tier_switched', { paketId: id, license_tier: tier }); };

  const formatPaketDisplayTitle = (p) => {
    const base = p.nazivEn || 'Optical Campaign Vault';
    const vol = (p.volTitle || '').trim();
    return !vol || base.toUpperCase().includes(vol.toUpperCase()) ? base : `${vol} — ${base}`;
  };

  const handleSaveSampleConfig = async () => {
    try {
      await setDoc(doc(db, 'v8_settings', 'free_sample_config'), { sampleZipUrl: adminSampleInput.trim(), updatedAt: serverTimestamp() }, { merge: true });
      setCustomSampleUrl(adminSampleInput.trim());
      v8Toast.success('✅ Free 150MP Sample Link Saved!');
    } catch (err) { alert(err.message); }
  };

  const handleUnlockFreeSample = async (e) => {
    e.preventDefault();
    if (!sampleEmail.trim()) return;
    setIsSubmittingLead(true);
    try {
      await addDoc(collection(db, 'v8_b2b_sample_leads'), { email: sampleEmail.trim().toLowerCase(), activeIndustry: `vault2_${activeTab}`, createdAt: serverTimestamp() });
      setSampleUnlocked(true);
      v8Toast.success('🔓 150MP + WebP Master Sample Unlocked!');
      const freePkg = paketi.find(p => p.isFree || parseFloat(p.cena) === 0);
      const vaultUrl = freePkg ? await dohvatiSiguranZipLink(freePkg) : null;
      window.open(customSampleUrl || vaultUrl || '/VISIONARY_V10_ZIP_VALIDATION.txt', '_blank');
    } catch { setSampleUnlocked(true); } finally { setIsSubmittingLead(false); }
  };

  const buildOrderMeta = (paket, licenseTier = 'standard', customPriceOverride = null) => {
    const { isEnt, isBuyout, licenseTitle } = resolveStockLicenseMeta(licenseTier);
    const displayTitle = formatPaketDisplayTitle(paket);
    const baseFull = paket.volume ? `${displayTitle} (${paket.volume})` : displayTitle;
    const pid = String(paket.id || '');
    const isSpecial = pid.startsWith('v10_agency_') || pid.startsWith('v10_configurator_buyout_') || pid.startsWith('v10_custom_mix_');
    const isUpgrade = customPriceOverride !== null && !isSpecial;
    const fullName = pid.startsWith('v10_agency_')
      ? `${displayTitle} — [GLOBAL ENTERPRISE RETAINER]`
      : pid.startsWith('v10_configurator_buyout_')
      ? displayTitle
      : isUpgrade
      ? `${baseFull} — [UPGRADE TO ${licenseTitle}]`
      : `${baseFull} — [${licenseTitle}]`;
    const finalPrice =
      customPriceOverride !== null
        ? customPriceOverride
        : isBuyout
        ? EXCLUSIVE_BUYOUT_PRICE
        : isEnt
        ? getEnterpriseCena(paket)
        : getStandardCena(paket);
    return { fullName, finalPrice, isSpecial, isUpgrade, licenseTitle };
  };

  const otvoriCheckoutIliPaddle = async (user, paket, licenseTier = 'standard', customPriceOverride = null) => {
    if (!user || !paket) return;
    const { fullName, finalPrice, isSpecial, isUpgrade } = buildOrderMeta(paket, licenseTier, customPriceOverride);
    if (!isUpgrade && !isSpecial && licenseTier !== 'buyout' && paket.paddleLink && paket.paddleLink.trim() !== '') { window.location.href = paket.paddleLink; return; }
    setCheckoutData({
      isOpen: true,
      paketId: paket.id,
      name: fullName,
      price: finalPrice,
      licenseTier,
      previewUrl: paket.previewUrl || '/v8-secure-blue.webp',
      preselectedCrossSell: Boolean(paket.preselectedCrossSell),
      crossSellOfferOverride: paket.crossSellOfferOverride || null,
      quoteCode: paket.mixCode || '',
      quoteItems: paket.scenes || [],
      sourceCollection: paket._sourceCol || 'v8_stock2_paketi'
    });
  };

  const prijavaIKupovina = async (paket, licenseTier = 'standard', customPriceOverride = null) => {
    if (paket.isFree || paket.cena === '0.00' || parseFloat(paket.cena) === 0) {
      v8Toast.success('🚀 ACCESS GRANTED: Downloading Free 150MP Sample...');
      await otvoriSiguranDownload(paket);
      return;
    }
    const { fullName, finalPrice, licenseTitle } = buildOrderMeta(paket, licenseTier, customPriceOverride);
    const userNow = currentUser || auth.currentUser;
    trackV8Action('checkout_initiated', { event_category: 'B2B_Sales_Vault2', item_name: fullName, license_tier: licenseTitle, value: Number(finalPrice), currency: 'USD' });
    if (userNow) { await otvoriCheckoutIliPaddle(userNow, paket, licenseTier, customPriceOverride); return; }
    setLoginRequiredData({ isOpen: true, paket, licenseTier, name: fullName, price: finalPrice, customPriceOverride });
  };

  const handleUploadPreview = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    setIsUploading(true);
    const fd = new FormData(); fd.append('file', file); fd.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/upload`, { method: 'POST', body: fd });
      const d = await res.json();
      if (d.secure_url) {
        setPreviewUrl(d.secure_url);
        v8Toast.success('Cover uploaded!');
      } else {
        v8Toast.error('Cloudinary cover upload failed!');
      }
    } catch { v8Toast.error('Upload error!'); } finally { setIsUploading(false); e.target.value = null; }
  };

  const handleUploadPrimeri = async (e) => {
    const files = Array.from(e.target.files);
    const free = adminSlotLimit - primeriUrls.length;
    if (files.length === 0 || free <= 0) return;
    setIsUploadingPrimer(true);
    try {
      const added = [];
      for (const file of files.slice(0, free)) {
        const fd = new FormData(); fd.append('file', file); fd.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
        const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/upload`, { method: 'POST', body: fd });
        const d = await res.json();
        if (d.secure_url) added.push(d.secure_url);
      }
      setPrimeriUrls(prev => [...prev, ...added]);
      if (added.length > 0) v8Toast.success(`Uploaded ${added.length} thumbnail(s)!`);
    } catch {
      v8Toast.error('Thumbnail upload error!');
    } finally { setIsUploadingPrimer(false); e.target.value = null; }
  };

  const ukloniPrimerIzForme = (indexToRemove) => {
    setPrimeriUrls(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const stoziEdit = () => {
    setEditingPaketId(null); setEditingSourceCol(STOCK2_COLLECTION); setPaketTier('standard'); setAdminSlotLimit(10);
    setNoviVolNaslov('VOL. 01'); setNoviNazivEn(''); setNoviVolume('20x 150MP + 20x 4K + 20x WEBP');
    setNoviFormat('G01 PRODUCTS & LUXURY LIGHTING (20x 150MP + 4K + WEBP)'); setNovaKategorijaEn('');
    setNovaCena('149.00'); setNovaEnterpriseCena('299.00');
    setNoviResolutionSpecs('150MP Master + 4K UHD + WebP'); setNoviItemCount('20'); setNoviSku('');
    setNoviOpisEn(buildVault2Description('G01 PRODUCTS & LUXURY LIGHTING (20x 150MP + 4K + WEBP)', false));
    setPreviewUrl(''); setZipLink(''); setIsFree(false); setPrimeriUrls([]);
  };

  const dodajPaket = async (e) => {
    e.preventDefault();
    if (!previewUrl || !zipLink) { v8Toast.error('Cover & Google Drive ZIP link required!'); return; }
    const cleanTitle = noviNazivEn.trim();
    const cleanVolume = noviVolume.trim() || '20x 150MP + 20x 4K + 20x WEBP';
    const cleanVolTitle = noviVolNaslov.trim();
    const normalizedZipUrl = normalizeDriveZipLink(zipLink);
    const driveFileId = extractDriveFileId(normalizedZipUrl);
    const computedResolutionSpecs = inferResolutionSpecs('stock-2', noviFormat, cleanVolume, noviResolutionSpecs);
    const computedItemCount = inferItemCount(cleanVolume, noviFormat, noviItemCount, paketTier === 'master' ? 45 : 20);
    const computedSku = buildCatalogSku({
      category: 'stock-2',
      title: cleanTitle,
      volume: cleanVolume,
      volTitle: cleanVolTitle,
      existingSku: noviSku
    });
    const cenaStr = isFree ? '0.00' : novaCena;
    const entCenaStr = isFree ? '0.00' : (novaEnterpriseCena || computeDefaultEnterprisePrice(novaCena));
    const numericPrice = isFree ? 0 : (parseFloat(novaCena) || 0);

    const data = {
      volTitle: cleanVolTitle,
      title: cleanTitle,
      nazivEn: cleanTitle,
      category: 'stock-2',
      route: '/stock-2',
      volume: cleanVolume,
      format: noviFormat,
      kategorijaEn: novaKategorijaEn.trim(),
      resolutionSpecs: computedResolutionSpecs,
      itemCount: computedItemCount,
      price: numericPrice,
      cena: cenaStr,
      cenaEnterprise: entCenaStr,
      tip: noviTip,
      description: noviOpisEn,
      opisEn: noviOpisEn,
      previewUrl,
      coverImage: previewUrl,
      sku: computedSku,
      isFree,
      previewSlotCount: adminSlotLimit,
      primeri: primeriUrls.slice(0, adminSlotLimit),
      vaultCollection: 'v8_stock_vault_links',
      hasDriveVault: true,
      published: true,
      updatedAt: serverTimestamp()
    };
    try {
      let tid = editingPaketId;
      const targetCol = editingPaketId ? editingSourceCol : STOCK2_COLLECTION;
      if (editingPaketId) await updateDoc(doc(db, targetCol, editingPaketId), { ...data, zipLink: deleteField() });
      else { const r = await addDoc(collection(db, STOCK2_COLLECTION), { ...data, createdAt: serverTimestamp() }); tid = r.id; }
      await setDoc(doc(db, 'v8_stock_vault_links', tid), {
        zipLink: normalizedZipUrl,
        ...(driveFileId ? { driveFileId } : {}),
        paketId: tid,
        sku: computedSku,
        category: 'stock-2',
        title: cleanTitle,
        nazivEn: cleanTitle,
        resolutionSpecs: computedResolutionSpecs,
        itemCount: computedItemCount,
        updatedAt: serverTimestamp()
      }, { merge: true });
      v8Toast.success(editingPaketId ? 'Vault II Updated & Synced with Hermes!' : 'Published Live to /stock-2 & Hermes AI!');
      stoziEdit();
    } catch (err) { v8Toast.error(err.message); }
  };

  const startEditPaket = async (p) => {
    const slots = getPaketPreviewSlotCount(p);
    const is45 = isPaket45Scenes(p);
    const stdNum = Math.round(parseFloat(p.cena || '149'));
    setEditingPaketId(p.id); setEditingSourceCol(p._sourceCol || STOCK2_COLLECTION); setAdminSlotLimit(slots);
    setPaketTier(is45 ? 'master' : stdNum >= 350 ? 'bundle399' : 'standard');
    setNoviVolNaslov(p.volTitle || 'VOL. 01'); setNoviNazivEn(p.title || p.nazivEn || ''); setNoviVolume(p.volume || '20x 150MP + 20x 4K + 20x WEBP');
    setNoviFormat(p.format || 'G01 PRODUCTS & LUXURY LIGHTING (20x 150MP + 4K + WEBP)'); setNovaKategorijaEn(p.kategorijaEn || '');
    setNovaCena(p.cena || '149.00'); setNovaEnterpriseCena(p.cenaEnterprise || computeDefaultEnterprisePrice(p.cena || '149.00'));
    setNoviResolutionSpecs(p.resolutionSpecs || inferResolutionSpecs('stock-2', p.format, p.volume));
    setNoviItemCount(String(p.itemCount || inferItemCount(p.volume, p.format, null, is45 ? 45 : 20)));
    setNoviSku(p.sku || '');
    setNoviOpisEn(p.opisEn || p.description || buildVault2Description(p.format || '', is45));
    setPreviewUrl(p.previewUrl || p.coverImage || ''); setIsFree(p.isFree || false); setPrimeriUrls(p.primeri || []); setZipLink(p.zipLink || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const vUrl = await dohvatiSiguranZipLink(p); if (vUrl) setZipLink(vUrl);
  };

  const obrisiPaket = async (p) => {
    if (window.confirm('Remove this package permanently?')) {
      await deleteDoc(doc(db, p._sourceCol || STOCK2_COLLECTION, p.id));
      await deleteDoc(doc(db, 'v8_stock_vault_links', p.id)).catch(() => {});
    }
  };

  const currentTabInfo = VAULT2_TABS.find(t => t.id === activeTab) || VAULT2_TABS[0];
  const filtriraniPaketi = activeTab === 'all' ? paketi : paketi.filter(p => detectVault2Industry(p) === activeTab);
  const getCountForTab = (tid) => (tid === 'all' ? paketi.length : paketi.filter(p => detectVault2Industry(p) === tid).length);

  const topStripSlotCount = filtriraniPaketi.some(p => getPaketPreviewSlotCount(p) === 20) ? 20 : 10;
  const activeTabPreviewItems = filtriraniPaketi.flatMap((p) => {
    if (p.primeri?.length > 0) return p.primeri.filter(Boolean).map((url, idx) => ({ url, uid: `stock2_${p.id}_SLOT_${idx + 1}`, paketId: p.id, paketTitle: p.nazivEn || 'Stock Vault II', volTitle: p.volTitle || '', slotLabel: `#${idx + 1}` }));
    return p.previewUrl ? [{ url: p.previewUrl, uid: `stock2_${p.id}_COVER`, paketId: p.id, paketTitle: p.nazivEn || 'Stock Vault II', volTitle: p.volTitle || '', slotLabel: 'COVER' }] : [];
  }).slice(0, topStripSlotCount);
  const activeTabPreviewUrls = activeTabPreviewItems.map(it => it.url);

  const seoTitle = activeTab === 'all' ? 'Optical Camera Archive II — 150MP & 4K Commercial Stock Vaults | Visionary Factory V10' : `${currentTabInfo.shortLabel} — 150MP & 4K IP-Safe Commercial Vault II`;
  const seoDesc = 'License 100% IP-safe, unbranded 150MP Master Print JPG, 4K UHD & WebP commercial photography bundles across Optical, Cinema, Macro, IMAX Worlds & Imperial Relics.';

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#090C12] via-[#0E131D] to-[#090C12] text-[#EAE6DF] font-sans relative pb-28" data-v10-protected="true">
      <Helmet>
        <html lang="en" />
        <title>{seoTitle}</title>
        <meta name="description" content={seoDesc} />
        <link rel="canonical" href="https://aitoolsprosmart.com/stock-2" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Visionary Factory V10" />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDesc} />
        <meta property="og:url" content="https://aitoolsprosmart.com/stock-2" />
        <meta property="og:image" content="https://aitoolsprosmart.com/og/og-stock-vault-2.jpg" />
        <meta property="og:image:secure_url" content="https://aitoolsprosmart.com/og/og-stock-vault-2.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="675" />
        <meta property="og:image:alt" content="Stock Vault II commercial photography collection" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoTitle} />
        <meta name="twitter:description" content={seoDesc} />
        <meta name="twitter:image" content="https://aitoolsprosmart.com/og/og-stock-vault-2.jpg" />
      </Helmet>

      <div className="relative z-10 pt-28 sm:pt-32 md:pt-36 px-4 sm:px-6 max-w-[1600px] mx-auto">

        {/* 0. GORNJA TRAKA SA 3 TABA KOJA OTVARAJU PLAVI INFORMATIVNI MODAL */}
        <V10TopVaultNavigatorBar
          currentVault="vault2"
          mixCount={mixItems.length}
          maxScenes={MAX_MIX_SCENES}
          onNavigateVault={(path) => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            navigate(path);
          }}
          onOpenMixDrawer={() => setIsDrawerOpen(true)}
        />

        {/* 1. HERO SEKCIJA */}
        <div className="rounded-[2.25rem] bg-[#121722] border border-[#C5A059]/30 shadow-[0_25px_70px_rgba(0,0,0,0.65)] pt-10 px-6 pb-8 sm:pt-12 sm:px-8 md:pt-16 md:px-14 md:pb-14 mb-8 text-center relative overflow-hidden scroll-mt-36">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#C5A059] to-transparent" />
          <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-[#1A2130] border border-[#C5A059]/40 text-[#F3E5AB] text-[10px] md:text-[11px] font-extrabold uppercase tracking-[0.22em] mb-6">
            <span>100% IP-Safe Unbranded Commercial Archive</span>
            <span className="text-[#C5A059]">•</span>
            <span>3x &amp; 5x 150MP Optical Loupe Enabled</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-[50px] font-black uppercase tracking-tight text-[#F7F4EE] max-w-5xl mx-auto leading-[1.08] mb-5">{currentTabInfo.headline}</h1>
          <p className="text-slate-300 text-xs sm:text-[13.5px] font-semibold uppercase tracking-[0.12em] max-w-4xl mx-auto leading-relaxed mb-9">{currentTabInfo.subheadline}</p>

          <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-6xl mx-auto">
            {VAULT2_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button key={tab.id} type="button" onClick={() => { setActiveTab(tab.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className={`px-3.5 py-3 sm:px-4 sm:py-3 rounded-xl font-extrabold text-[10px] sm:text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer border ${isActive ? 'bg-gradient-to-r from-[#C5A059] via-[#E2C383] to-[#C5A059] text-[#0B0E14] border-[#F3E5AB] shadow-[0_10px_28px_rgba(197,160,89,0.28)] scale-[1.02]' : 'bg-[#171E2C] text-slate-200 border-white/10 hover:bg-[#1E2738] hover:border-[#C5A059]/50 hover:text-white'}`}>
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#0B0E14]' : 'text-[#C5A059]'}`} />
                  <span>{tab.shortLabel}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${isActive ? 'bg-[#0B0E14] text-[#F3E5AB]' : 'bg-[#0B0E14]/70 text-[#C5A059]'}`}>{getCountForTab(tab.id)}</span>
                </button>
              );
            })}
          </div>

          {activeTabPreviewItems.length > 0 && (
            <div className="mt-8 pt-6 border-t border-white/10 w-full">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3 px-1">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#C5A059]">{currentTabInfo.shortLabel} — {activeTabPreviewItems.length}-IMAGE INSTANT WEBP PREVIEW STRIP</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1"><Search size={12} className="text-[#C5A059]" /> Click image for 3x/5x Loupe • Click &quot;+ Mix&quot; to add to Custom Vault</span>
              </div>
              <div className={`w-full grid ${activeTabPreviewItems.length <= 10 ? 'grid-cols-5' : 'grid-cols-5 sm:grid-cols-10'} gap-2.5`} style={{ width: '100%' }}>
                {activeTabPreviewItems.map((item, idx) => (
                  <div key={item.uid} onClick={() => openGalleryLightbox(activeTabPreviewUrls, idx, `${currentTabInfo.shortLabel} — PREVIEW`)} className="w-full aspect-square rounded-xl overflow-hidden border border-[#C5A059]/40 hover:border-[#F3E5AB] transition-colors duration-300 bg-[#0B0E14] cursor-zoom-in group relative">
                    <img src={toFastWebp(item.url, 420)} loading="lazy" draggable={isAdmin} onContextMenu={(e) => !isAdmin && e.preventDefault()} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out select-none" />
                    <V10ScenePickButton compact selected={isSceneInMix(item.uid)} onToggle={() => toggleSceneInMix({ uid: item.uid, storeSection: `STOCK II • ${currentTabInfo.shortLabel}`, paketId: item.paketId, paketTitle: item.paketTitle, volTitle: item.volTitle, slotLabel: item.slotLabel, imageUrl: toFastWebp(item.url, 500) })} className="absolute top-1 left-1" />
                    <V10AdminDownloadBtn isAdmin={isAdmin} compact url={item.url} filename={`${item.paketTitle}_Strip_${idx + 1}`} className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <span className="absolute bottom-0.5 right-1 text-[9px] font-black text-[#F3E5AB] bg-black/75 px-1 rounded z-20">#{idx + 1}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 1A. VODIČ ZA KUPCE: SVE 4 OPCIJE (LUPA, 3D LOGO, MIX $349, LICENCE/VAULT I) */}
        <V10BuyerToolkitSection
          mixCount={mixItems.length}
          maxScenes={MAX_MIX_SCENES}
          mixPrice={MIX_PRICE_STANDARD}
          onOpenMixCart={() => setIsDrawerOpen(true)}
          onSwitchVault={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); navigate('/stock'); }}
          switchVaultLabel="← Switch to Stock Vault I Divisions"
        />
        <V10BeforeAfter150MP
          paketi={filtriraniPaketi.length > 0 ? filtriraniPaketi : paketi}
          sectionLabel={`STOCK VAULT II • ${currentTabInfo.shortLabel}`}
        />

        {/* 1B. AGENCY ALL-ACCESS VAULT PASS */}
        <V10AgencyPassSection activePassState={activeAgencyPass} onSelectPass={(plan) => prijavaIKupovina({ id: plan.id, nazivEn: plan.name, cena: plan.price, cenaEnterprise: plan.price, previewUrl: '/v8-secure-blue.webp' }, 'enterprise', plan.price)} />

        {/* 2. B2B LEAD MAGNET BAR */}
        <div className="mb-10 rounded-3xl bg-gradient-to-r from-[#111927] via-[#162235] to-[#111927] border border-[#C5A059]/40 p-6 sm:p-9 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="max-w-2xl text-center lg:text-left">
              <div className="inline-flex items-center gap-1.5 text-[#0B0E14] bg-gradient-to-r from-[#F3E5AB] to-[#C5A059] px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-3"><CheckCircle2 className="w-3.5 h-3.5" /> Agency Quality Verification • Zero Risk</div>
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-[#F7F4EE]">Inspect True 150MP + 4K + WebP Files Before Licensing</h2>
              <p className="text-xs sm:text-sm text-slate-200 mt-1.5 leading-relaxed">Enter your work email to unlock a complimentary <strong className="text-[#F3E5AB]">150MP Master Print + 4K UHD + WebP Sample</strong>.</p>
            </div>
            {!sampleUnlocked ? (
              <form onSubmit={handleUnlockFreeSample} className="w-full lg:w-auto flex flex-col sm:flex-row gap-2.5 shrink-0">
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#C5A059] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input type="email" required value={sampleEmail} onChange={(e) => setSampleEmail(e.target.value)} placeholder="Enter agency or work email..." className="w-full sm:w-72 bg-[#0B0E14] border border-[#C5A059]/50 rounded-xl pl-11 pr-4 py-3.5 text-xs sm:text-sm text-[#F7F4EE] font-semibold outline-none" />
                </div>
                <button type="submit" disabled={isSubmittingLead} className="px-6 py-3.5 bg-gradient-to-r from-[#C5A059] via-[#E2C383] to-[#C5A059] text-[#0B0E14] font-black text-xs uppercase tracking-widest rounded-xl shadow-lg cursor-pointer whitespace-nowrap">
                  {isSubmittingLead ? 'Unlocking...' : 'Download 150MP Sample'}
                </button>
              </form>
            ) : (
              <div className="bg-[#0B0E14] border border-emerald-500/50 rounded-2xl px-6 py-4 text-center"><div className="text-xs font-extrabold uppercase text-emerald-400">✓ Sample Unlocked!</div></div>
            )}
          </div>
          {isAdmin && (
            <div className="mt-5 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center gap-3">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#F3E5AB] shrink-0">🔧 ADMIN Sample Link:</span>
              <input type="url" value={adminSampleInput} onChange={(e) => setAdminSampleInput(e.target.value)} placeholder="Google Drive Sample ZIP URL..." className="flex-1 w-full bg-[#0B0E14] border border-[#C5A059]/40 rounded-lg px-3 py-2 text-xs text-[#F7F4EE] font-semibold outline-none" />
              <button type="button" onClick={handleSaveSampleConfig} className="px-4 py-2 bg-[#C5A059] text-[#0B0E14] font-black text-[11px] uppercase rounded-lg cursor-pointer shrink-0">Save</button>
            </div>
          )}
        </div>

        {/* 2B. $950 BESPOKE COMMISSION BANNER */}
        <V10BespokeCommissionBanner onCommissionClick={() => prijavaIKupovina({ id: 'bespoke_vault2_950', nazivEn: 'BESPOKE 30-SCENE 150MP EXCLUSIVE VAULT (48H TURNKEY)', cena: '950.00', cenaEnterprise: '950.00', previewUrl: '/v8-secure-blue.webp' }, 'enterprise', null)} />

        {/* 3. ADMIN FORMA (SA SVA 3 PRESETA + VIZUELNI PREGLED COVERA I MALIH SLIKA) */}
        {isAdmin && (
          <form onSubmit={dodajPaket} className="bg-[#121722] border-2 border-[#C5A059]/40 rounded-[2rem] p-6 md:p-8 mb-16 shadow-2xl max-w-5xl mx-auto">
            {nezasticeniPaketi.length > 0 && (
              <div className="mb-6 p-4 rounded-2xl bg-amber-950/40 border border-[#C5A059] flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-[#F3E5AB] font-bold">🔒 Detektovano {nezasticeniPaketi.length} paketa sa javnim linkom. Prebaci u sef!</div>
                <button type="button" disabled={isMigratingLinks} onClick={migrirajJavneLinkoveUSef} className="px-5 py-3 rounded-xl bg-[#C5A059] text-[#0B0E14] font-black text-[11px] uppercase cursor-pointer shrink-0">{isMigratingLinks ? 'Zaključavam...' : 'Zaključaj u Sef'}</button>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4 mb-6">
              <h2 className="text-lg font-black text-[#F7F4EE] uppercase tracking-widest flex items-center gap-2"><Zap className="w-5 h-5 text-[#C5A059]" /> {editingPaketId ? 'EDIT VAULT II PACKAGE' : 'PUBLISH PACKAGE TO STOCK VAULT II'}</h2>
              {editingPaketId && <button type="button" onClick={stoziEdit} className="text-xs font-bold uppercase px-4 py-2 bg-[#1B2232] rounded-lg text-[#F3E5AB] cursor-pointer">Cancel Edit</button>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6 p-3.5 bg-[#0B0E14] rounded-2xl border border-[#C5A059]/30">
              <button type="button" onClick={() => handleSelectTierPreset('standard')} className={`p-3.5 rounded-xl border text-left cursor-pointer flex items-center justify-between ${paketTier === 'standard' ? 'bg-[#C5A059] text-[#0B0E14] border-[#F3E5AB]' : 'bg-[#121722] text-slate-300 border-white/10'}`}>
                <div><div className="text-xs font-black uppercase">1. Standard Pack (20 Scenes)</div><div className="text-[10px] font-bold opacity-80">Std: $149 • Ent: $299 • 10 Slots</div></div><span className="text-xs font-black">$149</span>
              </button>
              <button type="button" onClick={() => handleSelectTierPreset('bundle399')} className={`p-3.5 rounded-xl border text-left cursor-pointer flex items-center justify-between ${paketTier === 'bundle399' ? 'bg-[#C5A059] text-[#0B0E14] border-[#F3E5AB]' : 'bg-[#121722] text-slate-300 border-white/10'}`}>
                <div><div className="text-xs font-black uppercase">2. Master Pack ($399)</div><div className="text-[10px] font-bold opacity-80">Std: $399 • Ent: $690 • 20 Slots</div></div><span className="text-xs font-black">$399</span>
              </button>
              <button type="button" onClick={() => handleSelectTierPreset('master')} className={`p-3.5 rounded-xl border text-left cursor-pointer flex items-center justify-between ${paketTier === 'master' ? 'bg-[#C5A059] text-[#0B0E14] border-[#F3E5AB]' : 'bg-[#121722] text-slate-300 border-white/10'}`}>
                <div><div className="text-xs font-black uppercase">3. Agency Bundle (45 Scenes)</div><div className="text-[10px] font-bold opacity-80">Std: $499 • Ent: $890 • 20 Slots</div></div><span className="text-xs font-black">$499</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
              <input type="text" value={noviVolNaslov} onChange={(e) => setNoviVolNaslov(e.target.value)} placeholder="VOL. 01 or MASTER PACK" className="bg-[#0B0E14] border border-[#C5A059]/50 p-3.5 rounded-xl text-sm font-black uppercase text-[#F3E5AB] outline-none" />
              <input type="text" value={noviNazivEn} onChange={(e) => setNoviNazivEn(e.target.value)} placeholder="Package Title" className="bg-[#0B0E14] border border-white/15 p-3.5 rounded-xl text-sm font-bold text-white outline-none" required />
              <input type="text" value={novaKategorijaEn} onChange={(e) => setNovaKategorijaEn(e.target.value)} placeholder="Sub-Niche Tag" className="bg-[#0B0E14] border border-white/15 p-3.5 rounded-xl text-sm font-bold text-white outline-none" required />
              <input type="text" value={noviVolume} onChange={(e) => setNoviVolume(e.target.value)} placeholder="20x 150MP + 20x 4K + 20x WEBP" className="bg-[#0B0E14] border border-white/15 p-3.5 rounded-xl text-sm font-bold text-white outline-none" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
              <textarea value={noviOpisEn} onChange={(e) => setNoviOpisEn(e.target.value)} rows={8} className="bg-[#0B0E14] border border-white/15 p-3.5 rounded-xl text-xs text-slate-200 outline-none resize-none" required />
              <div className="md:col-span-2 flex flex-col gap-4">
                <div className="grid grid-cols-3 gap-3">
                  <input type="text" value={novaCena} onChange={(e) => setNovaCena(e.target.value)} disabled={isFree} placeholder="Std ($149)" className="bg-[#0B0E14] border border-white/15 p-3 rounded-xl text-sm font-black text-white outline-none" />
                  <input type="text" value={novaEnterpriseCena} onChange={(e) => setNovaEnterpriseCena(e.target.value)} disabled={isFree} placeholder="Ent ($299)" className="bg-[#0B0E14] border border-[#C5A059]/50 p-3 rounded-xl text-sm font-black text-[#F3E5AB] outline-none" />
                  <div className="grid grid-cols-2 gap-1.5">
                    <button type="button" onClick={() => setAdminSlotLimit(10)} className={`rounded-xl text-[11px] font-black uppercase border cursor-pointer ${adminSlotLimit === 10 ? 'bg-[#C5A059] text-[#0B0E14]' : 'bg-[#0B0E14] text-slate-300 border-white/15'}`}>10 Slots</button>
                    <button type="button" onClick={() => setAdminSlotLimit(20)} className={`rounded-xl text-[11px] font-black uppercase border cursor-pointer ${adminSlotLimit === 20 ? 'bg-[#C5A059] text-[#0B0E14]' : 'bg-[#0B0E14] text-slate-300 border-white/15'}`}>20 Slots</button>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {VAULT2_TABS.filter(t => t.id !== 'all').map((t) => (
                    <label key={t.formatCode} className={`cursor-pointer p-2.5 rounded-xl border text-center font-extrabold text-[10px] uppercase ${noviFormat === t.formatCode ? 'bg-[#C5A059] text-[#0B0E14] border-[#F3E5AB]' : 'bg-[#0B0E14] border-white/15 text-slate-300'}`}>
                      <input type="radio" name="format" value={t.formatCode} checked={noviFormat === t.formatCode} onChange={() => handleFormatRadioChange(t.formatCode)} className="hidden" />
                      {t.shortLabel}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
              <input type="text" value={noviResolutionSpecs} onChange={(e) => setNoviResolutionSpecs(e.target.value)} placeholder="Resolution Specs (e.g. 150MP Master + 4K UHD + WebP)" className="bg-[#0B0E14] border border-white/15 p-3 rounded-xl text-xs font-bold text-white outline-none" />
              <input type="number" min="1" value={noviItemCount} onChange={(e) => setNoviItemCount(e.target.value)} placeholder="Item Count (20)" className="bg-[#0B0E14] border border-white/15 p-3 rounded-xl text-xs font-bold text-white outline-none" />
              <input type="text" value={noviSku} onChange={(e) => setNoviSku(e.target.value)} placeholder={`SKU (${buildCatalogSku({ category: 'stock-2', title: noviNazivEn || 'VAULT2', volTitle: noviVolNaslov })})`} className="bg-[#0B0E14] border border-[#C5A059]/40 p-3 rounded-xl text-xs font-mono font-bold text-[#F3E5AB] outline-none uppercase" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
              <div className="flex flex-col gap-1.5">
                <input type="text" value={zipLink} onChange={(e) => setZipLink(e.target.value)} placeholder="Google Drive ZIP Link or File ID (Private Vault)..." className="bg-[#0B0E14] border border-white/15 p-3.5 rounded-xl text-xs font-bold text-white outline-none" required />
                {extractDriveFileId(zipLink) && (
                  <div className="text-[10px] font-mono font-bold text-emerald-300 flex items-center gap-1.5 px-1">
                    <CheckCircle2 size={12} className="text-emerald-400 shrink-0" />
                    <span>Drive ID: {extractDriveFileId(zipLink)} • Auto-syncs to /stock-2 &amp; Hermes AI</span>
                  </div>
                )}
              </div>
              <button type="button" onClick={() => { const n = !isFree; setIsFree(n); setNovaCena(n ? '0.00' : '149.00'); setNovaEnterpriseCena(n ? '0.00' : '299.00'); }} className={`p-3.5 rounded-xl font-extrabold text-xs uppercase border cursor-pointer ${isFree ? 'bg-emerald-600 text-white' : 'bg-[#0B0E14] border-white/15 text-slate-300'}`}>
                {isFree ? '⚡ FREE PACKAGE ($0.00)' : 'PAID DUAL-LICENSE PACKAGE'}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={() => mainImageRef.current.click()} className="bg-[#182030] hover:bg-[#222d42] text-white border border-[#C5A059]/40 px-5 py-3 rounded-xl font-extrabold text-xs uppercase flex items-center gap-2 cursor-pointer transition-colors">
                  <UploadCloud size={16} className="text-[#C5A059]" /> {isUploading ? 'Uploading Cover...' : previewUrl ? 'Change Cover ✓' : 'Upload Cover'}
                </button>
                <input type="file" accept="image/*" ref={mainImageRef} onChange={handleUploadPreview} className="hidden" />

                <button type="button" onClick={() => galleryImagesRef.current.click()} className="bg-[#182030] hover:bg-[#222d42] text-white border border-[#C5A059]/40 px-5 py-3 rounded-xl font-extrabold text-xs uppercase flex items-center gap-2 cursor-pointer transition-colors">
                  <UploadCloud size={16} className="text-[#C5A059]" /> {isUploadingPrimer ? 'Uploading Thumbnails...' : `Thumbnails (${Math.min(primeriUrls.length, adminSlotLimit)}/${adminSlotLimit})`}
                </button>
                <input type="file" accept="image/*" multiple ref={galleryImagesRef} onChange={handleUploadPrimeri} className="hidden" />

                {primeriUrls.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPrimeriUrls([])}
                    className="bg-red-950/50 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/30 px-4 py-3 rounded-xl font-extrabold text-[11px] uppercase flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Trash2 size={14} /> Clear All Thumbnails
                  </button>
                )}
              </div>
              <button type="submit" className="px-8 py-3.5 rounded-xl font-black text-xs uppercase bg-gradient-to-r from-[#C5A059] via-[#E2C383] to-[#C5A059] text-[#0B0E14] flex items-center gap-2 cursor-pointer shadow-lg">
                <Zap size={15} /> {editingPaketId ? 'SAVE UPDATES' : 'PUBLISH TO VAULT II'}
              </button>
            </div>

            {/* VIZUELNI PREGLED COVER SLIKE I SVIH MALIH SLIKA (THUMBNAILS) U ADMIN FORMI */}
            <div className="mt-5 pt-5 border-t border-white/10 bg-[#0B0E14]/90 rounded-2xl p-4 border border-[#C5A059]/25">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-black uppercase tracking-widest text-[#F3E5AB]">
                  LIVE UPLOAD PREVIEW — COVER &amp; THUMBNAIL SLOTS ({Math.min(primeriUrls.length, adminSlotLimit)}/{adminSlotLimit})
                </span>
                <span className="text-[10px] font-semibold text-slate-400">
                  Klikni na sliku za uvećanje • Klikni na X da obrišeš pojedinačnu sliku • Klikni zeleno dugme za Admin Save
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                {/* LEVO: COVER PREVIEW (16:9) */}
                <div className="lg:col-span-4">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#C5A059] mb-1.5">
                    Main Cover (16:9)
                  </div>
                  {previewUrl ? (
                    <div className="relative aspect-[16/9] rounded-xl overflow-hidden border-2 border-[#C5A059] bg-[#121722] group">
                      <img
                        src={toFastWebp(previewUrl, 640)}
                        alt="Cover preview"
                        onClick={() => openGalleryLightbox([previewUrl], 0, 'COVER PREVIEW')}
                        className="w-full h-full object-cover cursor-zoom-in group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute bottom-1.5 left-2 bg-black/80 text-[#F3E5AB] text-[9px] font-black uppercase px-2 py-0.5 rounded">
                        COVER ✓
                      </span>
                      <V10AdminDownloadBtn
                        isAdmin={isAdmin}
                        compact
                        url={previewUrl}
                        filename={`${noviNazivEn || 'Vault2_Cover'}_COVER`}
                        className="absolute top-1.5 left-1.5"
                      />
                      <button
                        type="button"
                        onClick={() => setPreviewUrl('')}
                        title="Remove cover"
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-lg cursor-pointer z-20"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => mainImageRef.current.click()}
                      className="w-full aspect-[16/9] rounded-xl border-2 border-dashed border-[#C5A059]/40 hover:border-[#C5A059] bg-[#121722]/60 flex flex-col items-center justify-center gap-1.5 text-slate-400 hover:text-[#F3E5AB] cursor-pointer transition-colors"
                    >
                      <UploadCloud size={22} className="text-[#C5A059]" />
                      <span className="text-[10px] font-black uppercase tracking-wider">Click to Select Cover</span>
                    </button>
                  )}
                </div>

                {/* DESNO: MREŽA MALIH SLIKA (10 ILI 20 SLOTOVA) */}
                <div className="lg:col-span-8">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#C5A059] mb-1.5">
                    Small Gallery Thumbnails ({Math.min(primeriUrls.length, adminSlotLimit)} / {adminSlotLimit} Slots)
                  </div>
                  <div className={`w-full grid ${adminSlotLimit <= 10 ? 'grid-cols-5' : 'grid-cols-5 sm:grid-cols-10'} gap-2`} style={{ width: '100%' }}>
                    {Array.from({ length: adminSlotLimit }).map((_, idx) => {
                      const imgUrl = primeriUrls[idx];
                      return imgUrl ? (
                        <div
                          key={idx}
                          className="relative aspect-square rounded-xl overflow-hidden border border-[#C5A059]/70 bg-[#121722] group"
                        >
                          <img
                            src={toFastWebp(imgUrl, 260)}
                            alt={`Thumbnail ${idx + 1}`}
                            onClick={() => openGalleryLightbox(primeriUrls.slice(0, adminSlotLimit), idx, `THUMBNAIL #${idx + 1}`)}
                            className="w-full h-full object-cover cursor-zoom-in group-hover:scale-110 transition-transform duration-300"
                          />
                          <V10AdminDownloadBtn
                            isAdmin={isAdmin}
                            compact
                            url={imgUrl}
                            filename={`${noviNazivEn || 'Vault2_Thumb'}_${idx + 1}`}
                            className="absolute top-1 left-1"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              ukloniPrimerIzForme(idx);
                            }}
                            title={`Remove thumbnail #${idx + 1}`}
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600/95 hover:bg-red-500 text-white flex items-center justify-center shadow-md cursor-pointer z-20"
                          >
                            <X size={11} />
                          </button>
                          <span className="absolute bottom-0.5 left-1 bg-black/80 text-[#F3E5AB] text-[8px] font-black px-1 rounded pointer-events-none">
                            #{idx + 1}
                          </span>
                        </div>
                      ) : (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => galleryImagesRef.current.click()}
                          title={`Add image to slot #${idx + 1}`}
                          className="aspect-square rounded-xl border border-dashed border-white/15 hover:border-[#C5A059]/70 bg-[#121722]/50 flex flex-col items-center justify-center text-slate-500 hover:text-[#F3E5AB] cursor-pointer transition-colors"
                        >
                          <span className="text-[10px] font-black leading-none">+</span>
                          <span className="text-[8px] font-bold mt-0.5">#{idx + 1}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* 4. KARTICE PROIZVODA SA "+ MIX" DUGMIĆIMA, 3X/5X LUPOM I ADMIN SAVE DUGMETOM */}
        {filtriraniPaketi.length === 0 ? (
          <div className="text-center py-20 bg-[#121722] border border-white/10 rounded-3xl mb-16 shadow-xl">
            <Aperture className="w-11 h-11 text-[#C5A059] mx-auto mb-3" />
            <h3 className="text-lg font-black uppercase tracking-widest text-[#F7F4EE]">New 150MP + 4K + WebP Vaults Arriving in {currentTabInfo.shortLabel}</h3>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {activeTab !== 'all' && <button type="button" onClick={() => setActiveTab('all')} className="px-6 py-3.5 bg-[#C5A059] text-[#0B0E14] font-black text-xs uppercase rounded-xl cursor-pointer">Show All Vault II ({paketi.length})</button>}
              <button type="button" onClick={() => navigate('/stock')} className="px-6 py-3.5 bg-amber-400 text-slate-950 font-black text-xs uppercase rounded-xl cursor-pointer flex items-center gap-2"><ArrowLeft size={15} /> Back to Stock Vault I</button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-20 items-stretch">
            {filtriraniPaketi.map((paket) => {
              const isFreePkg = paket.isFree || parseFloat(paket.cena) === 0;
              const ownedTiers = kupljeneLicencePoPaketu[paket.id] || { standard: false, enterprise: false };
              const isPassUnlocked = activeAgencyPass.active && activeAgencyPass.downloadedIds.includes(paket.id);
              const detectedId = detectVault2Industry(paket);
              const matchedTab = VAULT2_TABS.find(t => t.id === detectedId) || VAULT2_TABS[9];
              const cardSlotCount = getPaketPreviewSlotCount(paket);
              const activeLic = getActiveCardLicense(paket.id);
              const { isEnt: isCardEnt, isBuyout: isCardBuyout, licensePdf: activeLicensePdf } = resolveStockLicenseMeta(activeLic);
              const isRetired = isAssetRetired(paket, retiredAssetIds);
              const stdPrice = getStandardCena(paket);
              const entPrice = getEnterpriseCena(paket);
              const isCurrentTierOwned = isFreePkg || isPassUnlocked || (!isCardBuyout && (isCardEnt ? ownedTiers.enterprise : (ownedTiers.standard || ownedTiers.enterprise)));
              const isUpgradeEligible = !isFreePkg && !isPassUnlocked && !isCardBuyout && isCardEnt && ownedTiers.standard && !ownedTiers.enterprise;
              const upgradeDiff = Math.max(0, parseFloat(entPrice) - parseFloat(stdPrice)).toFixed(2);
              const displayedPrice = isFreePkg ? '0.00' : isCardBuyout ? EXCLUSIVE_BUYOUT_PRICE : isUpgradeEligible ? upgradeDiff : (isCardEnt ? entPrice : stdPrice);
              const canSeeSelectedPdf = !isFreePkg && (isAdmin || isPassUnlocked || (isCardEnt ? ownedTiers.enterprise : (ownedTiers.standard || ownedTiers.enterprise)));
              const coverMixUid = `stock2_${paket.id}_COVER`;

              return (
                <div key={paket.id} className={`bg-[#121722] border ${isCardEnt || cardSlotCount === 20 ? 'border-[#C5A059]/40' : 'border-white/10'} hover:border-[#C5A059]/90 rounded-[2rem] overflow-hidden shadow-[0_18px_48px_-18px_rgba(0,0,0,0.45)] transition-colors duration-300 ease-out flex flex-col h-full`}>
                  <div className="p-4 sm:p-5 w-full bg-[#0D111A] border-b border-white/10" style={{ width: '100%' }}>
                    <div onClick={() => { const vp = (paket.primeri || []).slice(0, cardSlotCount).filter(Boolean); openGalleryLightbox([paket.previewUrl, ...vp.filter(u => u !== paket.previewUrl)].filter(Boolean), 0, formatPaketDisplayTitle(paket)); }} className="w-full aspect-[16/9] rounded-2xl overflow-hidden cursor-zoom-in relative group border border-white/10 bg-[#080A0F]" style={{ width: '100%' }}>
                      <img src={toFastWebp(paket.previewUrl, 1200)} loading="lazy" draggable={isAdmin} onContextMenu={(e) => !isAdmin && e.preventDefault()} alt={formatPaketDisplayTitle(paket)} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out select-none" />

                      <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-20 flex flex-wrap items-center gap-1.5 max-w-[68%] pointer-events-none">
                        {paket.volTitle && <span className="bg-gradient-to-r from-[#C5A059] to-[#E2C383] text-[#0B0E14] text-[10px] font-black uppercase tracking-widest inline-flex items-center min-h-6 sm:min-h-7 px-2.5 sm:px-3 py-1 leading-3 rounded-full backdrop-blur-md shadow-md">{paket.volTitle}</span>}
                        <span className="bg-[#0B0E14]/90 border border-white/15 text-[#F7F4EE] text-[10px] font-extrabold uppercase inline-flex items-center min-h-6 sm:min-h-7 px-2.5 sm:px-3 py-1 leading-3 rounded-full backdrop-blur-md shadow-md">{paket.volume || '20x 150MP + 4K + WEBP'}</span>
                      </div>

                      <div onClick={(e) => e.stopPropagation()} className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-30 flex items-center gap-1.5">
                        <span className="hidden sm:inline-flex bg-[#0B0E14]/90 border border-[#C5A059]/60 text-[#F3E5AB] text-[10px] font-black uppercase items-center min-h-7 px-3 py-1 leading-3 rounded-full backdrop-blur-md shadow-md pointer-events-none">150MP + 4K + WEBP</span>
                        <V10AdminDownloadBtn
                          isAdmin={isAdmin}
                          url={paket.previewUrl}
                          filename={`${paket.nazivEn || 'Vault2_Package'}_COVER`}
                        />
                      </div>

                      <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-4 pointer-events-none">
                        <span className="px-3.5 py-1.5 rounded-full bg-[#0B0E14]/90 border border-[#C5A059]/60 text-[10px] font-black uppercase tracking-widest text-[#F3E5AB] flex items-center gap-1.5"><Search size={13} className="text-[#C5A059]" /> Inspect + 3x/5x 150MP Loupe</span>
                      </div>
                      {isRetired && (
                        <div className="absolute inset-0 z-30 bg-[#0B0E14]/70 backdrop-blur-[2px] flex items-center justify-center p-4 pointer-events-none">
                          <span className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] text-[#0B0E14] font-black text-[11px] uppercase tracking-[0.18em] shadow-[0_0_35px_rgba(197,160,89,0.75)] flex items-center gap-2 border-2 border-white/60">
                            <Lock size={14} strokeWidth={2.8} /> EXCLUSIVE BUYOUT — RETIRED FROM MARKET
                          </span>
                        </div>
                      )}
                      <V10ScenePickButton disabled={isRetired} selected={isSceneInMix(coverMixUid)} onToggle={() => toggleSceneInMix({ uid: coverMixUid, storeSection: `STOCK II • ${matchedTab.shortLabel}`, paketId: paket.id, paketTitle: paket.nazivEn || 'Optical Campaign Vault', volTitle: paket.volTitle || '', slotLabel: 'COVER', imageUrl: toFastWebp(paket.previewUrl, 600) })} className="absolute bottom-3 left-3" />
                      <button type="button" onClick={(e) => { e.stopPropagation(); setLiveTesterPaket(paket); }} className="absolute bottom-3 right-3 z-30 px-3.5 py-2 rounded-xl bg-[#0B0E14]/90 hover:bg-[#C5A059] text-[#F3E5AB] hover:text-[#0B0E14] border border-[#C5A059]/70 text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 cursor-pointer">
                        <Sparkles size={13} /> Test Your Logo / Text
                      </button>
                    </div>

                    <div className={`w-full grid ${cardSlotCount === 20 ? 'grid-cols-5 sm:grid-cols-10' : 'grid-cols-5'} gap-2 mt-3.5`} style={{ width: '100%' }}>
                      {Array.from({ length: cardSlotCount }).map((_, idx) => {
                        const thumb = paket.primeri && paket.primeri[idx];
                        const slotMixUid = `stock2_${paket.id}_SLOT_${idx + 1}`;
                        return thumb ? (
                          <div key={idx} onClick={() => { const vp = (paket.primeri || []).slice(0, cardSlotCount).filter(Boolean); openGalleryLightbox(vp, Math.max(0, vp.indexOf(thumb)), `${formatPaketDisplayTitle(paket)} — THUMBNAILS`); }} className="w-full aspect-square rounded-xl overflow-hidden cursor-zoom-in border border-white/15 hover:border-[#F3E5AB] transition-colors duration-300 bg-[#080A0F] relative group">
                            <img src={toFastWebp(thumb, 420)} loading="lazy" draggable={isAdmin} onContextMenu={(e) => !isAdmin && e.preventDefault()} alt={`Asset ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out select-none" />
                            <V10ScenePickButton compact disabled={isRetired} selected={isSceneInMix(slotMixUid)} onToggle={() => toggleSceneInMix({ uid: slotMixUid, storeSection: `STOCK II • ${matchedTab.shortLabel}`, paketId: paket.id, paketTitle: paket.nazivEn || 'Optical Campaign Vault', volTitle: paket.volTitle || '', slotLabel: `#${idx + 1}`, imageUrl: toFastWebp(thumb, 500) })} className="absolute top-1 left-1" />
                            <V10AdminDownloadBtn
                              isAdmin={isAdmin}
                              compact
                              url={thumb}
                              filename={`${paket.nazivEn || 'Vault2_Scene'}_${idx + 1}`}
                              className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            />
                            <span className="absolute bottom-0.5 right-1 text-[9px] font-black text-[#F3E5AB] bg-black/75 px-1 rounded z-20 pointer-events-none">#{idx + 1}</span>
                          </div>
                        ) : (
                          <div key={idx} onClick={() => isAdmin && startEditPaket(paket)} className="w-full aspect-square rounded-xl border border-dashed border-white/10 bg-[#080A0F]/60 flex items-center justify-center text-slate-600"><span className="text-[9px] font-bold">#{idx + 1}</span></div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-6 sm:p-8 flex flex-col flex-grow bg-[#121722]">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-md bg-[#1C2436] border border-[#C5A059]/50 text-[#F3E5AB] text-[10px] font-black uppercase">{paket.volTitle || 'VAULT II'}</span>
                        <span className="text-[11px] font-black uppercase tracking-wider text-[#C5A059]">{matchedTab.shortLabel}</span>
                      </div>
                      <span className="text-[10px] font-extrabold uppercase text-emerald-400">● Verified ZIP + License</span>
                    </div>

                    <h3 title={paket.nazivEn} className="text-xl sm:text-[22px] font-black uppercase text-white leading-[1.24] lg:min-h-[3.5rem] line-clamp-2 mb-4">{paket.nazivEn}</h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
                      <div className="bg-[#0B0E14] border border-white/12 rounded-xl px-3.5 py-3 flex items-center gap-2.5"><Aperture className="w-4 h-4 text-[#C5A059] shrink-0" /><span className="text-[11px] font-extrabold uppercase text-white">150MP Print + 4K + WebP</span></div>
                      <div className="bg-emerald-950/40 border border-emerald-500/35 rounded-xl px-3.5 py-3 flex items-center gap-2.5"><ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" /><span className="text-[11px] font-extrabold uppercase text-emerald-300">Zero Text • Zero Logos • IP-Safe</span></div>
                    </div>

                    <FormattedVaultDescription rawText={paket.opisEn || buildVault2Description(paket.format || '', isPaket45Scenes(paket))} />

                    {/* 1-Click /stock-2 -> V10 Studios Reverse Bridge */}
                    <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-2" data-testid="v10-stock-studio-bridge-row">
                      <button
                        type="button"
                        data-testid="v10-stock-bridge-ad-engine"
                        onClick={() => handleBridgeToStudio(paket, matchedTab, '/apps/ad-campaign-engine', '18-Format Ad Engine')}
                        className="px-3.5 py-2.5 rounded-xl bg-[#0B1420] hover:bg-emerald-500/20 border border-emerald-400/40 hover:border-emerald-300 text-emerald-200 hover:text-white text-[10.5px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Layers size={13} className="text-emerald-400 shrink-0" />
                        <span>Test in 18 Ad Formats →</span>
                      </button>
                      <button
                        type="button"
                        data-testid="v10-stock-bridge-mockup"
                        onClick={() => handleBridgeToStudio(paket, matchedTab, '/apps/mockup-composer', '3D Billboard Mockup Studio')}
                        className="px-3.5 py-2.5 rounded-xl bg-[#15120B] hover:bg-[#C5A059]/20 border border-[#C5A059]/45 hover:border-[#F3E5AB] text-[#F3E5AB] hover:text-white text-[10.5px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Sparkles size={13} className="text-[#C5A059] shrink-0" />
                        <span>Preview on 3D Billboard →</span>
                      </button>
                    </div>

                    <div className="mt-auto">
                      {!isFreePkg && !isRetired && (
                        <div className="mb-5 p-3.5 rounded-2xl bg-[#0B0E14] border border-[#C5A059]/35">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 px-1">
                            <span className="text-[10px] font-black uppercase tracking-wider text-[#F3E5AB]">SELECT COMMERCIAL LICENSE TIER:</span>
                            <V10IPClearancePreviewModal
                              productName={formatPaketDisplayTitle(paket)}
                              licenseTier={activeLic}
                              assetIds={[paket.id]}
                              compact
                            />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <button type="button" onClick={() => setCardLicense(paket.id, 'standard')} className={`p-3 rounded-xl border text-left cursor-pointer flex flex-col justify-between ${activeLic === 'standard' ? 'bg-[#182235] border-[#C5A059]' : 'bg-[#111622] border-white/10 opacity-80'}`}>
                              <div className="flex items-center justify-between gap-1"><span className="text-[10.5px] font-black uppercase text-white">Standard</span><span className="text-sm font-black text-[#F3E5AB]">${stdPrice}</span></div>
                              <div className="text-[10px] text-slate-300 mt-1">1 Client • Print ≤5K</div>
                            </button>
                            <button type="button" onClick={() => setCardLicense(paket.id, 'enterprise')} className={`p-3 rounded-xl border text-left cursor-pointer flex flex-col justify-between ${activeLic === 'enterprise' ? 'bg-gradient-to-br from-[#231E15] to-[#171E2E] border-[#F3E5AB]' : 'bg-[#111622] border-white/10 opacity-80'}`}>
                              <div className="flex items-center justify-between gap-1"><span className="text-[10.5px] font-black uppercase text-[#F3E5AB] flex items-center gap-1"><Crown size={11} className="text-[#C5A059]" /> Enterprise</span><span className="text-sm font-black text-[#F3E5AB]">${entPrice}</span></div>
                              <div className="text-[10px] text-slate-200 mt-1">Unlimited OOH &amp; TV</div>
                            </button>
                            <button type="button" onClick={() => setCardLicense(paket.id, 'buyout')} className={`p-3 rounded-xl border text-left cursor-pointer flex flex-col justify-between ${isCardBuyout ? 'bg-gradient-to-br from-[#3A280A] to-[#1C1407] border-amber-300 shadow-[0_0_18px_rgba(245,158,11,0.3)]' : 'bg-[#151109] border-amber-500/40 hover:border-amber-300'}`}>
                              <div className="flex items-center justify-between gap-1"><span className="text-[10.5px] font-black uppercase text-amber-300 flex items-center gap-1"><Lock size={11} className="text-amber-400" /> Buyout</span><span className="text-sm font-black text-amber-300">$1,290</span></div>
                              <div className="text-[10px] text-amber-100/85 mt-1">Retires From Store</div>
                            </button>
                          </div>
                        </div>
                      )}

                      {isRetired && (
                        <div className="mb-5 p-4 rounded-2xl bg-gradient-to-r from-[#2D210B] via-[#3A2B10] to-[#2D210B] border-2 border-[#C5A059] text-center">
                          <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-[0.16em] text-[#F3E5AB]">
                            <Crown size={15} className="text-amber-400" /> EXCLUSIVE BUYOUT — RETIRED FROM MARKET
                          </span>
                          <p className="text-[11px] text-amber-100/85 mt-1">
                            Permanently retired by an exclusive corporate licensee. No longer available for public purchase.
                          </p>
                        </div>
                      )}

                      <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-center sm:text-left">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-300 block mb-0.5">{isRetired ? 'Permanently Retired' : isFreePkg ? 'Complimentary Sample' : isCardBuyout ? 'Exclusive Buyout (Retired)' : isCardEnt ? 'Global Enterprise Rights' : 'Standard Commercial Rights'}</span>
                          <span className="text-3xl sm:text-4xl font-black text-[#F3E5AB]">{isRetired ? 'RETIRED' : `$${displayedPrice}`}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 justify-center">
                          {!isRetired && !isFreePkg && (
                            <V10CorporateQuoteGuideModal
                              compactButton
                              paketId={paket.id}
                              defaultEmail={currentUser?.email || ''}
                              defaultTier={activeLic}
                              priceStandard={stdPrice}
                              priceEnterprise={entPrice}
                              priceBuyout={EXCLUSIVE_BUYOUT_PRICE}
                              packageTitleOverride={formatPaketDisplayTitle(paket)}
                              previewUrl={paket.previewUrl || '/v8-secure-blue.webp'}
                              buttonLabel="Quote PDF"
                              className="py-4"
                            />
                          )}
                          <button type="button" onClick={() => setLiveTesterPaket(paket)} className="px-4 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest bg-[#182030] hover:bg-[#C5A059] text-[#F3E5AB] hover:text-[#0B0E14] border border-[#C5A059]/50 flex items-center gap-1.5 cursor-pointer"><Sparkles size={14} /> Test Logo</button>

                          {!isRetired && activeAgencyPass.active && !isCurrentTierOwned && !isAdmin && (
                            <button type="button" onClick={async () => { const res = await consumeAgencyPassCredit(currentUser.uid, paket.id, activeAgencyPass); if (!res.ok) { v8Toast.error(res.reason); return; } setActiveAgencyPass(prev => ({ ...prev, downloadedIds: [...prev.downloadedIds, paket.id] })); otvoriSiguranDownload(paket); }} className="px-5 py-4 rounded-xl font-black text-xs uppercase bg-emerald-600 text-white flex items-center gap-2 cursor-pointer">
                              <DownloadCloud size={16} /> Pass ({Math.max(0, activeAgencyPass.limit - activeAgencyPass.downloadedIds.length)})
                            </button>
                          )}

                          {isRetired && !isAdmin && !isCurrentTierOwned ? (
                            <button type="button" disabled className="px-6 py-4 rounded-xl font-black text-xs uppercase tracking-widest flex items-center gap-2 bg-[#1A160E] text-[#C5A059] border border-[#C5A059]/50 cursor-not-allowed opacity-85">
                              <Lock size={15} /> Retired From Market
                            </button>
                          ) : (
                            <button type="button" onClick={() => { if (isAdmin || isCurrentTierOwned) otvoriSiguranDownload(paket); else if (isUpgradeEligible) prijavaIKupovina(paket, 'enterprise', upgradeDiff); else prijavaIKupovina(paket, activeLic, null); }} className={`px-7 py-4 rounded-xl font-black text-xs uppercase tracking-widest flex items-center gap-2 cursor-pointer shadow-lg ${!isAdmin && isCurrentTierOwned ? 'bg-emerald-600 text-white' : 'bg-gradient-to-r from-[#C5A059] via-[#E2C383] to-[#C5A059] text-[#0B0E14]'}`}>
                              {(isAdmin || isCurrentTierOwned) ? <><DownloadCloud size={16} /> Download ZIP</> : isCardBuyout ? <><Lock size={15} /> Buy Exclusive ($1,290)</> : isUpgradeEligible ? <><Crown size={15} /> Upgrade (+${upgradeDiff})</> : isCardEnt ? <><Crown size={15} /> Buy Enterprise</> : <><Diamond size={15} /> Buy Standard</>}
                            </button>
                          )}

                          {canSeeSelectedPdf && (
                            <a href={isPassUnlocked ? '/PREMIUM ENTERPRISE LICENSE.pdf' : activeLicensePdf} download target="_blank" rel="noopener noreferrer" className="px-4 py-4 rounded-xl font-black text-[10px] uppercase bg-[#1A2232] text-[#F3E5AB] border border-[#C5A059]/50 flex items-center gap-1.5"><FileText size={14} /> PDF</a>
                          )}
                        </div>
                      </div>
                    </div>

                    {isAdmin && (
                      <div className="mt-5 pt-4 border-t border-white/10 flex gap-3">
                        <button type="button" onClick={() => startEditPaket(paket)} className="flex-1 bg-[#1A2232] hover:bg-[#C5A059] text-slate-200 hover:text-[#0B0E14] py-2.5 rounded-xl text-[10px] font-extrabold uppercase flex items-center justify-center gap-1.5 cursor-pointer"><Edit size={13} /> Edit</button>
                        <button type="button" onClick={() => obrisiPaket(paket)} className="flex-1 bg-red-950/50 hover:bg-red-600 text-red-300 hover:text-white py-2.5 rounded-xl text-[10px] font-extrabold uppercase flex items-center justify-center gap-1.5 cursor-pointer"><Trash2 size={13} /> Delete</button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 5. DONJI MOST NATRAG KA STOCK VAULT I + TEHNIČKI SERTIFIKAT */}
        <div className="max-w-5xl mx-auto mb-8 rounded-3xl bg-gradient-to-r from-[#1d1710] via-[#2b2113] to-[#1d1710] border-2 border-amber-400/50 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-5 shadow-2xl">
          <div className="text-center md:text-left">
            <span className="text-[10px] font-black uppercase tracking-[0.22em] text-amber-300 block mb-1">Your Custom 20-Scene Mix Cart Carries Over Automatically</span>
            <h3 className="text-lg sm:text-2xl font-black uppercase text-white">Need Obsidian SaaS Web Heroes, Real Estate Villas, Michelin Food or Luxury Tech?</h3>
          </div>
          <button type="button" onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); navigate('/stock'); }} className="px-7 py-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-widest flex items-center gap-2 cursor-pointer shrink-0">
            <ArrowLeft size={16} strokeWidth={2.8} /> <span>Back to Stock Vault I</span>
          </button>
        </div>

        <div className="max-w-5xl mx-auto border border-[#C5A059]/30 bg-[#121722] rounded-3xl overflow-hidden shadow-xl">
          <button type="button" onClick={() => setShowTechSpecs(!showTechSpecs)} className="w-full p-6 flex items-center justify-between text-left hover:bg-[#171E2C] cursor-pointer">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#C5A059] block">V10 Master Engine • Optical, Cinema &amp; Relic Divisions</span>
              <h3 className="text-base sm:text-lg font-black uppercase text-[#F7F4EE] mt-0.5">View Triple Delivery (150MP + 4K + WebP) &amp; Color Science</h3>
            </div>
            <ChevronDown className={`w-6 h-6 text-[#C5A059] transition-transform ${showTechSpecs ? 'rotate-180' : ''}`} />
          </button>
          {showTechSpecs && (
            <div className="p-6 pt-2 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
              <div className="p-4 bg-[#0B0E14] rounded-xl border border-white/10"><strong className="text-[#F3E5AB] uppercase block mb-1">1. Triple Commercial Delivery</strong>Every ZIP contains <code className="text-[#F3E5AB]">01_Master_Resolution_JPG</code> (150MP), <code className="text-[#F3E5AB]">02_4K_UHD_JPG</code>, and <code className="text-[#F3E5AB]">03_Web_Ready_WEBP</code>.</div>
              <div className="p-4 bg-[#0B0E14] rounded-xl border border-white/10"><strong className="text-[#F3E5AB] uppercase block mb-1">2. 100% IP-Safe &amp; Textless</strong>Zero logos, zero readable packaging or SPQR text, embedded sRGB ICC profile, and stripped EXIF metadata.</div>
            </div>
          )}
        </div>
      </div>

      <V10CustomMixVaultDrawer mixItems={mixItems} isOpen={isDrawerOpen} onOpen={() => setIsDrawerOpen(true)} onClose={() => setIsDrawerOpen(false)} onRemoveItem={removeSceneFromMix} onClearAll={clearCustomMix} currentUserEmail={currentUser?.email || ''} onCheckoutCustomMix={(customPkt, licTier, customPrice) => prijavaIKupovina(customPkt, licTier, customPrice)} />

      <V10LiveBrandTesterModal isOpen={Boolean(liveTesterPaket)} onClose={() => setLiveTesterPaket(null)} paket={liveTesterPaket} priceDisplay={liveTesterPaket ? (getActiveCardLicense(liveTesterPaket.id) === 'enterprise' ? getEnterpriseCena(liveTesterPaket) : getStandardCena(liveTesterPaket)) : '149.00'} onBuyClick={(pkt) => { if (String(pkt?.id || '').startsWith('v10_configurator_buyout_')) prijavaIKupovina(pkt, 'enterprise', pkt.cena); else prijavaIKupovina(pkt, getActiveCardLicense(pkt.id), null); }} />

      <LoginRequiredModal isOpen={loginRequiredData.isOpen} onClose={() => setLoginRequiredData({ isOpen: false, paket: null, licenseTier: 'standard', name: '', price: 0, customPriceOverride: null })} packageName={loginRequiredData.name} price={loginRequiredData.price} onLoginSuccess={async (user) => { if (loginRequiredData.paket) await otvoriCheckoutIliPaddle(user, loginRequiredData.paket, loginRequiredData.licenseTier, loginRequiredData.customPriceOverride); setLoginRequiredData({ isOpen: false, paket: null, licenseTier: 'standard', name: '', price: 0, customPriceOverride: null }); }} />

      {lightboxState.isOpen && (
        <>
          <FullScreenLightbox
            images={lightboxState.images}
            currentIndex={lightboxState.currentIndex}
            title={lightboxState.title}
            onSelectIndex={(newIdx) => setLightboxState(prev => ({ ...prev, currentIndex: newIdx }))}
            onClose={() => setLightboxState({ isOpen: false, images: [], currentIndex: 0, title: '' })}
          />
          {isAdmin && lightboxState.images[lightboxState.currentIndex] && (
            <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[1000001]">
              <V10AdminDownloadBtn
                isAdmin={isAdmin}
                url={lightboxState.images[lightboxState.currentIndex]}
                filename={`${lightboxState.title || 'Vault2_Scene'}_${lightboxState.currentIndex + 1}`}
                className="px-4 py-2 text-xs"
              />
            </div>
          )}
        </>
      )}

      <AnimatePresence>
        {checkoutData.isOpen && <V8SecureCheckout isOpen={checkoutData.isOpen} paketId={checkoutData.paketId} productName={checkoutData.name} price={checkoutData.price} licenseTier={checkoutData.licenseTier} projectImage={checkoutData.previewUrl || '/v8-secure-blue.webp'} preselectedCrossSell={checkoutData.preselectedCrossSell} crossSellOfferOverride={checkoutData.crossSellOfferOverride} quoteCode={checkoutData.quoteCode} quoteItems={checkoutData.quoteItems} sourceCollection={checkoutData.sourceCollection} onClose={() => setCheckoutData({ isOpen: false, paketId: null, name: '', price: 0, licenseTier: 'standard', previewUrl: '' })} />}
      </AnimatePresence>
    </div>
  );
};

const V8Stock2 = () => (
  <V8ErrorGuard>
    <V8Stock2Base />
  </V8ErrorGuard>
);

export default V8Stock2;
// KRAJ FAJLA: src/componentsStockBerza/V8Stock2.jsx
