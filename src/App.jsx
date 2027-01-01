// ============================================================================
// START OF FILE: src/App.jsx
// ============================================================================
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { V10RouteSeo } from './seo/V10SeoHelmet';
import { Globe, Award, ChevronDown, Layers, Image as ImageIcon, Zap, Settings, ShieldAlert, Lock, LogOut, User, Video, MonitorPlay, CheckCircle, ChevronUp, Bitcoin, CreditCard, DollarSign, X, Palette } from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { V10HumanTelemetry } from './utils/v10Analytics';

import { db, auth } from './firebase';
import { onAuthStateChanged } from "firebase/auth";
import { collection, addDoc, query, orderBy, getDocs, limit, onSnapshot } from 'firebase/firestore';
import { v8Toast as sharedV8Toast } from './v8Utils';
import { PENDING_CHECKOUT_REDIRECT_KEY } from './utils/v10Auth';

import './App.css'; 

import HomePage from './HomePage';
import V8Enhancer10x from './V8Enhancer10x';
import V8Promo10xPage from './V8Promo10xPage'; 
import V8ContactWidget from './V8ContactWidget';
import V8StockBerza from './componentsStockBerza/V8StockBerza';
import V8Stock2 from './componentsStockBerza/V8Stock2'; 
import V8Showroom from './V8Showroom'; 
import VisitorCounter from './VisitorCounter';
import SingleProductPage from './SingleProductPage';
import V8MediaViewer from './v8-ui-components/V8MediaViewer'; 
import V8Terms from './V8Terms';
import V8Privacy from './V8Refund';
import V8Refund from './V8Refund';
import TrezorPage from './TrezorPage'; 
import V8DatabaseAdmin from "./V8DatabaseAdmin";
import V8AdminDashboard from "./V8AdminDashboard";
import V8Standard16MPWorkspace from "./V8Standard16MPWorkspace";
import V8GridSystem from './V8GridSystem';
import UgcAvatar from './UgcAvatar';
import VaultTransition from './v8-ui-components/VaultTransition'; 
import V8CinematicText from './v8-ui-components/V8CinematicText'; 
import CinematikPromptEngine from './CinematikPromptEngine';
import V8PayoneerDashboard from './V8PayoneerDashboard';
import V8JsonDeBrendingExtractorPage from './V8JsonDeBrendingExtractorPage';
import V8JsonDeExtractorPage from './V8JsonDeExtractorPage';
import V8MasterEngine33MP from './V8MasterEngine33MP';
import V8MasterEngine45MP from './V8MasterEngine45MP';
import V8MasterEngine60MP from './V8MasterEngine60MP';
import V8RadarCursor from './v8-ui-components/V8RadarCursor'; 
import V8Navbar from './V8Navbar';
import V8Footer from './V8Footer';
import V8SecureCheckout from './V8SecureCheckout';
import LoginRequiredModal from './LoginRequiredModal';
import V8UnlockModal from './V8UnlockModal'; 
import V8AdminLiveNotifier from './V8AdminLiveNotifier';
import V8PromptFactory from './V8PromptFactory';
import V8NeuralForge from './V8NeuralForge'; 
import V8RawRealityEngine from './V8RawRealityEngine';
import SaaSProtocolPage from './SaaSProtocolPage';
import StandardMocup from './StandardMocup';
import V10PdfTranslator from './apps/pdf/V10PdfTranslator';

// 🔥 SHOWCASE (aiagents folder) 🔥
import AIAgentsShowcase from './aiagents/AIAgentsShowcase';
import AIWorkflowsPage from './aiagents/AIWorkflowsPage';
import HermesAgentsPage from './aiagents/HermesAgentsPage';
import EnterpriseAgentsPage from './aiagents/EnterpriseAgentsPage';

// 🔥 TURNKEY B2B BRAND & WEB KITS (pages/kits folder) - 5 JETS KITS 🔥
import PrivateAviationKit from './pages/kits/aviation/PrivateAviationKit';
import CloudlinePrestige from './pages/kits/aviation/CloudlinePrestige';
import RunwayReserve from './pages/kits/aviation/RunwayReserve';
import SkyglassAviation from './pages/kits/aviation/SkyglassAviation';

// 🔥 SUPERYACHT KITS (1 TO 5) 🔥
import AquaYachtCharterKit from './pages/kits/yachts/AquaYachtCharterKit';
import AegeanYachtEscape from './pages/kits/yachts/AegeanYachtEscape';
import NautilusNightCharter from './pages/kits/yachts/NautilusNightCharter';
import SapphireVoyageYachts from './pages/kits/yachts/SapphireVoyageYachts';
import TideglassYachtSociety from './pages/kits/yachts/TideglassYachtSociety';

// 🔥 WATCH KITS (1 TO 5) 🔥
import AbyssChronograph from './pages/kits/watches/AbyssChronograph';
import AtelierHorology from './pages/kits/watches/AtelierHorology';
import MeridianWatchHouse from './pages/kits/watches/MeridianWatchHouse';
import LumenWatchCollective from './pages/kits/watches/LumenWatchCollective';
import MonarchTimepieces from './pages/kits/watches/MonarchTimepieces';

// 🔥 DIAMOND KITS (1 TO 5) 🔥
import VerdantOrangerieJewels from './pages/kits/diamonds/VerdantOrangerieJewels';
import SolenneHighJewelry from './pages/kits/diamonds/SolenneHighJewelry';
import CelesteOrbitalVault from './pages/kits/diamonds/CelesteOrbitalVault';
import AureliaLuminaMaison from './pages/kits/diamonds/AureliaLuminaMaison';
import ObsidianCrownSovereign from './pages/kits/diamonds/ObsidianCrownSovereign';

import { NotificationListener, NotificationModal } from './NotificationSystem';
import Portfolio from './Portfolio';
import V8PremiumTestMenu from './qrcode/V8PremiumTestMenu';
import PublicMenuTestQRMenu from './qrcode/PublicMenuTestQRMenu';

// 🔥 UI/UX V10 ENGINEERING 🔥
import UiUxHub from './ux/UiUxHub';
import VaultGrid from './ux/VaultGrid';
import V10SplitScreen from './ux/V10SplitScreen';
import CommercialOps from './ux/CommercialOps'; 
import V10MyVault from './ux/V10MyVault'; 

import MidnightAltitude from './pages/kits/aviation/MidnightAltitude';

//RESTORANI
import IgnisGoldRestaurant from './pages/kits/restaurants/IgnisGoldRestaurant';
import VillaSolisAmalfi from './pages/kits/restaurants/VillaSolisAmalfi';
import KurokawaKaiseki from './pages/kits/restaurants/KurokawaKaiseki';
import MaisonLumiereParis from './pages/kits/restaurants/MaisonLumiereParis';
import SolYObsidianaNikkei from './pages/kits/restaurants/SolYObsidianaNikkei';

//penthouse
import SolisSkyPenthouses from './pages/kits/kuce/SolisSkyPenthouses';
import CoastalCliffEstates from './pages/kits/kuce/CoastalCliffEstates';
import MonolithDesertVillas from './pages/kits/kuce/MonolithDesertVillas';
import NordicAlpineSanctuaries from './pages/kits/kuce/NordicAlpineSanctuaries';
import SovereignIslandMandates from './pages/kits/kuce/SovereignIslandMandates';

// FAJL: C:/goranov-sajt/frontend/src/App.jsx (hide)
import V10PromptGenerator from "./hide/V10PromptGenerator";
import GoranExif, { HIDDEN_EXIF_VAULT_ROUTE } from "./hide/GoranExif";
import V10RealismEngine, { HIDDEN_META_ROUTE } from "./hide/V10RealismEngine";
import UniqueKeywords, { HIDDEN_UNIQUE_VAULT_ROUTE } from './hide/UniqueKeywords';
import GoranMysticGenerator from "./hide/GoranMysticGenerator";
import V10PromptLoader from "./hide/V10PromptLoader";
import { HIDDEN_LOADER_VAULT_ROUTE } from "./hide/v10PromptLoaderData";


import V10ClientPitchPage from './dodatno/V10ClientPitchPage';
import V10QuoteReloadHandler from './dodatno/V10QuoteReloadHandler';
import AppSumoActivatePage from './dodatno/AppSumoActivatePage';

//VIDEO
import V10MotionAdStudio from './video/V10MotionAdStudio';
import { V10VipPitchBar } from './apps/shared/V10VipPitchBar';



//HERMES
import V10HermesConcierge from "./hermes/V10HermesConcierge";

//novi web
import LuxuryShowcasesHub from './web/LuxuryShowcasesHub';
import V10B2bSaas30Hub from './app2/V10B2bSaas30Hub';
import V10AgencyCloudSaasPage from './pages/V10AgencyCloudSaasPage';
import V10CloudSaasEdgeTab from './components/V10CloudSaasEdgeTab';

const ClientVault = React.lazy(() => import('./apps/v10-client-vault/App'));
const Product3DStudio = React.lazy(() => import('./apps/v10-product-3d-studio/App'));
const V10AppsHub = React.lazy(() => import('./apps/V10AppsHub'));
const MockupComposerStudio = React.lazy(() => import('./apps/v10-mockup-composer/App'));
const ScrollEngineStudio = React.lazy(() => import('./apps/v10-scroll-engine-studio/App'));
const AssetCleanroomStudio = React.lazy(() => import('./apps/v10-asset-cleanroom/App'));
const CulinaryStudio = React.lazy(() => import('./apps/v10-culinary-studio/App'));
const AgencyPitchDeckStudio = React.lazy(() => import('./apps/v10-agency-pitch-deck/App'));
const AdCampaignEngineStudio = React.lazy(() => import('./apps/v10-ad-campaign-engine/App'));
const BrandBookStudioApp = React.lazy(() => import('./apps/v10-brand-book-studio/App'));
const BeforeAfterProofingApp = React.lazy(() => import('./apps/v10-before-after-studio/App'));
const PrepressPreflightApp = React.lazy(() => import('./apps/v10-prepress-preflight/App'));
const UxAuditTeardownApp = React.lazy(() => import('./apps/v10-ux-audit-studio/App'));
const ScopeGatekeeperApp = React.lazy(() => import('./apps/v10-scope-gatekeeper/App'));
const OnboardingValidatorApp = React.lazy(() => import('./apps/v10-onboarding-validator/App'));
const RetainerRoiReportApp = React.lazy(() => import('./apps/v10-retainer-roi-studio/App'));
const IpClearanceDossierApp = React.lazy(() => import('./apps/v10-ip-clearance-dossier/App'));
const CampaignLocalizerApp = React.lazy(() => import('./apps/v10-campaign-localizer/App'));
const SowProfitArchitectApp = React.lazy(() => import('./apps/v10-sow-profit-architect/App'));
const AdPreflightLabApp = React.lazy(() => import('./apps/v10-ad-preflight-lab/App'));
const BrandBookEngineApp = React.lazy(() => import('./apps/v10-brand-book-engine/App'));
const PackagingDielineApp = React.lazy(() => import('./apps/v10-packaging-dieline/App'));
const StoryboardAnimaticApp = React.lazy(() => import('./apps/v10-storyboard-animatic/App'));
const ClientProofingRoomApp = React.lazy(() => import('./apps/v10-client-proofing/App'));
const IpProvenanceVaultApp = React.lazy(() => import('./apps/v10-ip-provenance-vault/App'));
const ObsidianGoldVault = React.lazy(() => import('./hide/ObsidianGoldVault'));

if (typeof window !== 'undefined') {
  if ('scrollRestoration' in window.history) { window.history.scrollRestoration = 'manual'; }
  const preserveHashes = [
    '#white-label-concierge',
    '#v10-enterprise-multi-agent-tier',
    '#turnkey-enterprise-systems',
    '#master-all-58-bundle',
    '#corporate-quote',
    '#v10-b2b-starter-deals',
    '#v10-agency-cloud-saas',
    '#v10-video-ads-spotlight',
    '#v10-ai-agents-spotlight',
    '#interactive-showcases',
    '#v10-arsenal-showcase',
    '#v10-full-arsenal'
  ];
  if (window.location.hash && !preserveHashes.includes(window.location.hash)) {
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search || ''}`);
    window.scrollTo(0, 0);
  } else if (!window.location.hash) {
    window.scrollTo(0, 0);
  }
}

let currentAudio = null; 

// eslint-disable-next-line react-refresh/only-export-components
export const playV8Sound = (type) => {
  try {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }
    let audioUrl = '';
    if (type === 'success') audioUrl = '/v8-success.mp3';
    else if (type === 'error' || type === 'alarm') audioUrl = '/v8-alarm.mp3';
    else if (type === 'checkout') audioUrl = '/v8-checkout.mp3';

    if (audioUrl) {
      currentAudio = new Audio(audioUrl);
      currentAudio.volume = 0.5;
      currentAudio.play().catch(e => console.warn("Browser blocked sound autoplay", e));
    }
  } catch { /* ignore audio errors */ }
};

// eslint-disable-next-line react-refresh/only-export-components
export const stopV8Sound = () => {
  try {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio = null;
    }
  } catch { /* ignore audio errors */ }
};

// eslint-disable-next-line react-refresh/only-export-components
export const v8AlertModal = {
  listeners: [],
  show: (data) => {
    if (data.type === 'success') playV8Sound('success');
    else if (data.type === 'error' || data.type === 'alarm') playV8Sound('alarm');
    else playV8Sound('success'); 
    v8AlertModal.listeners.forEach(l => l(data));
  },
  subscribe: (l) => {
    v8AlertModal.listeners.push(l);
    return () => v8AlertModal.listeners = v8AlertModal.listeners.filter(cb => cb !== l);
  }
};

const MOJA_IP = "213.196.99.2"; 
let globalUserIp = "";
const currentSessionId = Math.random().toString(36).substring(2, 15);

const fetchUserIp = async () => {
  try {
    const res = await fetch('https://api.ipify.org?format=json');
    const d = await res.json(); globalUserIp = d.ip;
  } catch { /* ignore IP lookup failure */ }
};
fetchUserIp();

// eslint-disable-next-line react-refresh/only-export-components
export const logAnalyticsEvent = async (type, details) => {
  const currentUser = auth.currentUser;
  if (!currentUser) return; 
  const isAdmin = ["damnjanovicgoran7@gmail.com", "aitoolsprosmart@gmail.com", "info@aitoolsprosmart.com"].includes((currentUser.email || "").toLowerCase().trim());
  if (globalUserIp === MOJA_IP || isAdmin || globalUserIp === "") return; 

  try { 
    await addDoc(collection(db, "analytics"), { 
      type, 
      ...details, 
      userEmail: currentUser.email, 
      timestamp: Date.now(), 
      sessionId: currentSessionId 
    }); 
  } catch { /* ignore analytics write error */ }
};

// eslint-disable-next-line react-refresh/only-export-components
export const v8Toast = sharedV8Toast;

const V8ToastContainer = () => {
  const [toasts, setToasts] = useState([]);
  useEffect(() => {
    return sharedV8Toast.subscribe((t) => {
      playV8Sound(t.type === 'error' ? 'error' : 'success');
      setToasts(p => [...p, t]);
      setTimeout(() => setToasts(p => p.filter(x => x.id !== t.id)), t.type === 'error' ? 6000 : 3500);
    });
  }, []);
  return (
    <div className="fixed top-24 right-6 z-[99999999] flex flex-col gap-3 max-w-md pointer-events-none">
      <AnimatePresence>
        {toasts.map(t => (
          <motion.div key={t.id} initial={{ opacity: 0, x: 50, scale: 0.9 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 20, scale: 0.9 }} className={`p-4 rounded-xl shadow-2xl border flex items-start gap-3 backdrop-blur-xl transform-gpu ${t.type === 'success' ? 'bg-green-900/75 border-green-500/60 text-green-100' : 'bg-red-950/90 border-red-500/70 text-red-100'}`}>
            {t.type === 'success' ? <CheckCircle className="w-5 h-5 text-green-400 shrink-0 mt-0.5" /> : <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />}
            <span className="text-[11px] font-black tracking-wide leading-relaxed">{t.msg}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

const V8AlertModalContainer = () => {
  const [modalData, setModalData] = useState(null);
  useEffect(() => {
    return v8AlertModal.subscribe((data) => setModalData(data));
  }, []);

  if (!modalData) return null;
  const handleClose = () => {
    stopV8Sound();
    setModalData(null);
  };

  let themeBg = 'bg-zinc-800';
  if (modalData.icon === 'uiux') themeBg = 'bg-[#0a0a0a] shadow-[0_0_50px_rgba(234,88,12,0.4)] border border-orange-500/50';
  else if (modalData.icon === 'b2b') themeBg = 'bg-gradient-to-br from-blue-600 to-blue-900 shadow-blue-500/50';
  else if (modalData.icon === 'paypal') themeBg = 'bg-gradient-to-br from-[#003087] to-[#009cde] shadow-[#009cde]/50';
  else if (modalData.icon === 'card') themeBg = 'bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 shadow-purple-500/50';
  else if (modalData.icon === 'crypto') themeBg = 'bg-gradient-to-br from-[#F7931A] to-[#D97B16] shadow-[#F7931A]/50';
  else if (modalData.type === 'error' || modalData.type === 'alarm') themeBg = 'bg-gradient-to-br from-red-600 to-red-900 shadow-red-500/50';

  return (
    <AnimatePresence>
      {modalData && (
        <motion.div 
          initial={{ opacity: 0, x: 100, scale: 0.9 }} 
          animate={{ opacity: 1, x: 0, scale: 1 }} 
          exit={{ opacity: 0, x: 100, scale: 0.9 }} 
          className={`fixed top-6 right-6 z-[99999999] w-80 md:w-96 rounded-2xl p-5 text-white shadow-2xl border border-white/20 backdrop-blur-xl transform-gpu ${themeBg}`}
        >
          <button onClick={handleClose} className="absolute top-3 right-3 text-white/70 hover:text-white transition-colors cursor-pointer z-50">
            <X size={24} strokeWidth={3} />
          </button>
          <div className="mb-4 pr-6">
            <h3 className="font-black text-lg leading-tight uppercase">{modalData.customerName}</h3>
            <p className="text-white/80 text-[12px] font-medium tracking-wider">{modalData.email}</p>
            {modalData.packageTitle && (
              <p className="text-orange-400 text-[10px] font-black tracking-widest uppercase mt-1">PKG: {modalData.packageTitle}</p>
            )}
          </div>
          <div className="flex justify-center items-center py-6 bg-black/20 rounded-xl mb-4 border border-white/10 shadow-inner">
            {modalData.icon === 'uiux' && (
              <div className="flex flex-col items-center gap-2 drop-shadow-[0_0_15px_rgba(234,88,12,0.5)]">
                <Palette className="w-14 h-14 text-orange-500" />
                <span className="text-[10px] font-black tracking-[0.3em] text-orange-500 uppercase">V10 UI/UX Asset Unlocked</span>
                {modalData.methodLabel && <span className="bg-orange-600/20 px-2 py-1 rounded text-[8px] text-orange-300 font-black tracking-widest">VIA {modalData.methodLabel}</span>}
              </div>
            )}
            {modalData.icon === 'b2b' && (
              <svg viewBox="0 0 250 60" className="w-48 h-auto drop-shadow-xl" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="payoneerGradient" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#ff5a00"/>
                    <stop offset="35%" stopColor="#ff004a"/>
                    <stop offset="70%" stopColor="#9000ff"/>
                    <stop offset="100%" stopColor="#00b4ff"/>
                  </linearGradient>
                </defs>
                <circle cx="30" cy="30" r="16" fill="none" stroke="url(#payoneerGradient)" strokeWidth="8" />
                <text x="58" y="40" fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" fontWeight="700" fontSize="32" fill="white" letterSpacing="-0.5">Payoneer</text>
              </svg>
            )}
            {modalData.icon === 'crypto' && <Bitcoin className="w-16 h-16 text-white drop-shadow-md" />}
            {modalData.icon === 'paypal' && (
              <svg viewBox="0 0 24 24" fill="white" className="w-16 h-16 drop-shadow-md">
                <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.815 1.01 1.15 1.304 2.815.871 4.715a9.151 9.151 0 0 1-1.876 3.943c-1.336 1.76-3.485 2.65-6.28 2.65H9.658c-.628 0-1.159.458-1.258 1.078L7.076 21.337z"/>
              </svg>
            )}
            {modalData.icon === 'card' && (
              <div className="flex flex-col items-center gap-1 drop-shadow-md">
                <span className="text-3xl font-black italic tracking-tighter">VISA</span>
                <CreditCard className="w-8 h-8 text-white" />
              </div>
            )}
          </div>
          <div className="flex justify-between items-end mt-2">
            <div>
              <p className="text-[10px] text-white/60 uppercase font-black tracking-widest mb-1">Timestamp</p>
              <p className="text-xs font-semibold">{modalData.timestamp}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-white/60 uppercase font-black tracking-widest mb-1">Amount</p>
              <p className="text-2xl font-black">${modalData.amount}</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const AdminLiveSalesTracker = () => {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user && ["damnjanovicgoran7@gmail.com", "aitoolsprosmart@gmail.com", "info@aitoolsprosmart.com"].includes((user.email || "").toLowerCase().trim())) {
        setIsAdmin(true);
      } else {
        setIsAdmin(false);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    let isFirstKupci = true;
    let isFirstCrypto = true;
    let isFirstPaypal = true;
    let isFirstPayoneer = true;

    const unsubKupci = onSnapshot(query(collection(db, "v8_kupci"), orderBy("vreme", "desc"), limit(1)), (snap) => {
      if (isFirstKupci) { isFirstKupci = false; return; }
      snap.docChanges().forEach(change => {
        if (change.type === 'added') {
          const d = change.doc.data();
          if (d.isPaid) {
             v8AlertModal.show({ 
              customerName: d.ime || d.klijent || 'B2B Client',
              email: d.email || 'No email',
              timestamp: new Date().toLocaleString('en-US'),
              amount: d.cenaPaketa ? Math.ceil(d.cenaPaketa/117) : (d.price || 0), 
              type: 'success',
              icon: 'b2b'
             });
          }
        }
      });
    });

    const unsubCrypto = onSnapshot(query(collection(db, "v8_crypto_requests"), orderBy("requestDate", "desc"), limit(1)), (snap) => {
      if (isFirstCrypto) { isFirstCrypto = false; return; }
      snap.docChanges().forEach(change => {
        if (change.type === 'added') {
          const d = change.doc.data();
          const isUiUx = d.selectedProjects && d.selectedProjects.length > 0;
          v8AlertModal.show({ 
            customerName: `${d.firstName} ${d.lastName}`,
            email: d.clientEmail || 'No email',
            packageTitle: d.productName || '',
            timestamp: new Date().toLocaleString('en-US'),
            amount: d.price || 0, 
            type: 'success',
            icon: isUiUx ? 'uiux' : 'crypto',
            methodLabel: 'CRYPTO'
          });
        }
      });
    });

    const unsubPaypal = onSnapshot(query(collection(db, "v8_paypal_requests"), orderBy("requestDate", "desc"), limit(1)), (snap) => {
      if (isFirstPaypal) { isFirstPaypal = false; return; }
      snap.docChanges().forEach(change => {
        if (change.type === 'added') {
          const d = change.doc.data();
          const isCard = d.paymentSource && d.paymentSource.toLowerCase() !== 'paypal';
          const isUiUx = d.selectedProjects && d.selectedProjects.length > 0;
          v8AlertModal.show({ 
            customerName: `${d.firstName} ${d.lastName}`,
            email: d.clientEmail || 'No email',
            packageTitle: d.productName || '',
            timestamp: new Date().toLocaleString('en-US'),
            amount: d.price || 0, 
            type: 'success',
            icon: isUiUx ? 'uiux' : (isCard ? 'card' : 'paypal'),
            methodLabel: isCard ? 'CREDIT CARD' : 'PAYPAL'
          });
        }
      });
    });

    const unsubPayoneer = onSnapshot(query(collection(db, "v8_payoneer_requests"), orderBy("requestDate", "desc"), limit(1)), (snap) => {
      if (isFirstPayoneer) { isFirstPayoneer = false; return; }
      snap.docChanges().forEach(change => {
        if (change.type === 'added') {
          const d = change.doc.data();
          v8AlertModal.show({ 
            customerName: `${d.firstName} ${d.lastName}`,
            email: d.clientEmail || 'No email',
            packageTitle: d.productName || '',
            timestamp: new Date().toLocaleString('en-US'),
            amount: d.price || 0, 
            type: 'success',
            icon: 'uiux',
            methodLabel: 'PAYONEER / B2B'
          });
        }
      });
    });

    return () => { unsubKupci(); unsubCrypto(); unsubPaypal(); unsubPayoneer(); };
  }, [isAdmin]);

  return null;
};

const V8PageWrapper = ({ children }) => {
  return (
    <div className="w-full h-full origin-center relative z-10">
      {children}
    </div>
  );
};

const SmartScrollButton = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  useEffect(() => { 
    const checkScroll = () => setIsScrolled(window.scrollY > 400); 
    window.addEventListener('scroll', checkScroll); 
    return () => window.removeEventListener('scroll', checkScroll); 
  }, []);
  const handleAction = () => { 
    const targetHeight = isScrolled ? 0 : Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
    window.scrollTo({ top: targetHeight, behavior: 'smooth' }); 
  };
  return (
    <button
      type="button"
      aria-label={isScrolled ? 'Scroll to top' : 'Scroll to bottom'}
      onClick={handleAction}
      className="hidden md:flex fixed md:bottom-[150px] md:right-6 z-[9990] flex-col items-center group transition-all duration-500"
    >
      <div className={`w-1.5 rounded-full transition-all duration-700 flex items-center justify-center ${isScrolled ? 'bg-orange-500 shadow-[0_0_12px_rgba(249,115,22,0.8)] h-16' : 'bg-white/20 h-10 hover:bg-white/40'}`}>
        <div className={`transition-transform duration-700 text-white ${isScrolled ? 'rotate-0' : 'rotate-180'}`}><ChevronUp size={14} strokeWidth={4} /></div>
      </div>
    </button>
  );
};

function AppContent({ appsData, refreshData }) {
  const IS_MAINTENANCE = false;
  const location = useLocation();
  const prevLocation = useRef(location.pathname);
  const entryTime = useRef(0);
  useEffect(() => { entryTime.current = Date.now(); }, []);
  const [notification, setNotification] = useState(null);
  const [authUser, setAuthUser] = useState(() =>
    auth.currentUser && !auth.currentUser.isAnonymous ? auth.currentUser : null
  );
  const [checkoutData, setCheckoutData] = useState({ isOpen: false, name: '', price: '', zipLink: '', paketId: null });
  const [loginRequiredData, setLoginRequiredData] = useState({ isOpen: false, name: '', price: '', zipLink: '', paketId: null });
  const [isDesktop, setIsDesktop] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 1024 : true));
  const isPublicMenuRoute = location.pathname.startsWith('/m/');

  useEffect(() => {
    const checkScreen = () => setIsDesktop(window.innerWidth >= 1024);
    checkScreen(); 
    window.addEventListener('resize', checkScreen);
    return () => window.removeEventListener('resize', checkScreen);
  }, []);

  const normalizeCheckoutArgs = useCallback((productOrObj, price, zipLink = '', paketId = null) => {
    if (productOrObj && typeof productOrObj === 'object') {
      return {
        name: productOrObj.name || productOrObj.productName || productOrObj.title || 'V10 Package',
        price: productOrObj.price ?? price ?? '',
        zipLink: productOrObj.zipLink || zipLink || '',
        paketId: productOrObj.paketId || productOrObj.id || paketId || null,
        licenseTier: productOrObj.licenseTier || null,
        availableTiers: Array.isArray(productOrObj.availableTiers) ? productOrObj.availableTiers : [],
        selectedProjects: Array.isArray(productOrObj.selectedProjects) ? productOrObj.selectedProjects : [],
        preselectedCrossSell: Boolean(productOrObj.preselectedCrossSell),
        crossSellOfferOverride: productOrObj.crossSellOfferOverride || null,
        quoteCode: productOrObj.quoteCode || '',
        buyerCompany: productOrObj.buyerCompany || '',
        quoteItems: productOrObj.quoteItems || [],
        sourceCollection: productOrObj.sourceCollection || '',
        disableExclusiveBuyout: Boolean(productOrObj.disableExclusiveBuyout),
        productCategory: productOrObj.productCategory || '',
        projectImage: productOrObj.projectImage || '/v8-secure-blue.webp'
      };
    }
    return {
      name: productOrObj || 'V10 Package',
      price: price ?? '',
      zipLink: zipLink || '',
      paketId: paketId || null,
      licenseTier: null,
      availableTiers: [],
      selectedProjects: [],
      preselectedCrossSell: false,
      crossSellOfferOverride: null,
      quoteCode: '',
      buyerCompany: '',
      quoteItems: [],
      sourceCollection: '',
      disableExclusiveBuyout: false,
      productCategory: '',
      projectImage: '/v8-secure-blue.webp'
    };
  }, []);

  const openSecureCheckout = useCallback((productName, price, zipLink = '', paketId = null) => {
    playV8Sound('checkout');
    const normalized = normalizeCheckoutArgs(productName, price, zipLink, paketId);
    setCheckoutData({ isOpen: true, ...normalized });
  }, [normalizeCheckoutArgs]);

  const handleOpenCheckout = useCallback((productName, price, zipLink = '', paketId = null) => {
    const normalized = normalizeCheckoutArgs(productName, price, zipLink, paketId);
    const liveUser = auth.currentUser && !auth.currentUser.isAnonymous ? auth.currentUser : authUser;
    if (!liveUser) {
      setLoginRequiredData({ isOpen: true, ...normalized });
      return;
    }
    openSecureCheckout(normalized);
  }, [authUser, normalizeCheckoutArgs, openSecureCheckout]);

  const handleCloseCheckout = useCallback(() => {
    setCheckoutData({ isOpen: false, name: '', price: '', zipLink: '', paketId: null });
  }, []);

  const handleCloseLoginRequired = useCallback(() => {
    setLoginRequiredData({ isOpen: false, name: '', price: '', zipLink: '', paketId: null });
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      const signedInUser = user && !user.isAnonymous ? user : null;
      setAuthUser(signedInUser);
      if (signedInUser && typeof window !== 'undefined' && window.gtag) {
        window.gtag('config', 'G-86XYNNT6H8', { 'user_id': signedInUser.uid });
      }
      if (signedInUser && typeof window !== 'undefined' && window.sessionStorage) {
        try {
          const rawPending = window.sessionStorage.getItem(PENDING_CHECKOUT_REDIRECT_KEY);
          if (rawPending) {
            window.sessionStorage.removeItem(PENDING_CHECKOUT_REDIRECT_KEY);
            const parsedPending = JSON.parse(rawPending);
            if (parsedPending && (parsedPending.name || parsedPending.price)) {
              openSecureCheckout(parsedPending);
            }
          }
        } catch {
          // Ignore malformed session payload
        }
      }
      if (!signedInUser) {
        setCheckoutData((prev) => (prev.isOpen ? { isOpen: false, name: '', price: '', zipLink: '', paketId: null } : prev));
      }
    });
    const handleForceLogout = () => {
      setAuthUser(null);
      setCheckoutData((prev) => (prev.isOpen ? { isOpen: false, name: '', price: '', zipLink: '', paketId: null } : prev));
    };
    window.addEventListener('v10:auth-logout', handleForceLogout);
    return () => {
      unsub();
      window.removeEventListener('v10:auth-logout', handleForceLogout);
    };
  }, [openSecureCheckout]);

  useEffect(() => {
    const handleContextMenu = (e) => { 
      const email = (auth.currentUser?.email || '').toLowerCase().trim();
      if (["damnjanovicgoran7@gmail.com", "aitoolsprosmart@gmail.com", "info@aitoolsprosmart.com"].includes(email)) return;
      if (e.target.tagName === 'IMG' || e.target.tagName === 'VIDEO') { e.preventDefault(); } 
    };
    document.addEventListener('contextmenu', handleContextMenu);
    return () => document.removeEventListener('contextmenu', handleContextMenu);
  }, []);

  useEffect(() => {
    if (prevLocation.current !== location.pathname) {
       const timeSpent = Date.now() - entryTime.current;
       logAnalyticsEvent('time_spent', { path: prevLocation.current, durationMS: timeSpent });
       prevLocation.current = location.pathname; entryTime.current = Date.now();
       if (!location.hash) window.scrollTo(0, 0);
       logAnalyticsEvent('page_view', { path: location.pathname });
       if (typeof window !== 'undefined' && window.gtag) {
            window.gtag('event', 'page_view', { page_path: location.pathname, page_location: window.location.href });
       }
    }
  }, [location.pathname, location.hash]);

  useEffect(() => { 
      logAnalyticsEvent('page_view', { path: location.pathname }); 
      if (typeof window !== 'undefined' && window.gtag) {
          window.gtag('event', 'page_view', { page_path: location.pathname, page_location: window.location.href });
      }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleGlobalClick = (e) => { 
        const target = e.target.closest('button, a'); 
        if (target) {
            logAnalyticsEvent('click', { elementText: target.innerText || target.getAttribute('aria-label') || 'Icon', path: window.location.pathname }); 
        }
    };
    document.addEventListener('click', handleGlobalClick); return () => document.removeEventListener('click', handleGlobalClick);
  }, []);

  const handleHomeClick = (e) => { if (location.pathname === '/') { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); window.history.replaceState(null, '', '/'); } };

  if (IS_MAINTENANCE) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center relative overflow-hidden font-sans">
        <Helmet><title>System Maintenance | V8 Engine</title></Helmet>
        <div className="relative z-10 text-center px-6 flex flex-col items-center">
          <ShieldAlert className="w-24 h-24 text-amber-500 mb-8 animate-pulse" />
          <h1 className="text-4xl md:text-6xl font-black text-amber-400 uppercase mb-4">Server Maintenance</h1>
          <p className="text-lg md:text-2xl text-zinc-400 uppercase mb-10">We will be back today</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-zinc-100 font-sans relative text-left">
      <div className="fixed inset-0 z-[-2] bg-[url('/v8-supercomputer-bg.jpg')] bg-cover bg-center bg-no-repeat pointer-events-none transform-gpu" />
      <div className="fixed inset-0 z-[-1] bg-[radial-gradient(circle_at_center,_rgba(5,5,5,0.95)_30%,_rgba(5,5,5,0.4)_100%)] pointer-events-none transform-gpu" />
      <style>{`
        @media (min-width: 1024px) {
          #v8-counter-container { position: fixed !important; bottom: 2.35rem !important; left: 7.25rem !important; z-index: 9990 !important; display: block !important; }
          #v8-counter-container > * { position: relative !important; right: auto !important; left: auto !important; bottom: auto !important; top: auto !important; margin: 0 !important; }
        }
        @media (max-width: 1023px) {
          #v8-counter-container { display: none !important; }
        }
        @media (max-width: 768px) {
          #v8-counter-container { display: none !important; }
        }
      `}</style>
      <div className="relative z-10 flex flex-col min-h-screen w-full pb-20 lg:pb-0">
        {isDesktop && <V8RadarCursor />}
        <V8ToastContainer />
        <V8AlertModalContainer />
        <AdminLiveSalesTracker />
        <NotificationListener setNotification={setNotification} />
        {!isPublicMenuRoute && <V8Navbar handleHomeClick={handleHomeClick} />}
        {!isPublicMenuRoute && <V8AdminLiveNotifier />}
        {!isPublicMenuRoute && <V8UnlockModal />}
        <div className={`flex-1 text-left ${isPublicMenuRoute ? '' : 'pt-20 lg:pt-[144px]'}`}>
          {!isPublicMenuRoute && <V10VipPitchBar variant="platform" />}
          <Routes>
            {/* HOME & CORE STOREFRONT */}
            <Route path="/" element={<V8PageWrapper><HomePage appsData={appsData} handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} refreshData={refreshData} /></V8PageWrapper>} />
            <Route path="/product/:id" element={<SingleProductPage appsData={appsData} handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />

            {/* 5-IN-1 AGENCY CLOUD OS WHITE-LABEL SAAS SUITE */}
            <Route path="/cloud-saas" element={<V10AgencyCloudSaasPage handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/agency-cloud-os" element={<Navigate to="/cloud-saas" replace />} />
            <Route path="/5in1-cloud-saas" element={<Navigate to="/cloud-saas" replace />} />

            {/* 30 WHITE-LABEL B2B SAAS APPS HUB (WITH NAVBAR) */}
            <Route path="/b2b-saas-30" element={<V10B2bSaas30Hub />} />
            <Route path="/b2b-saas" element={<V10B2bSaas30Hub />} />
            <Route path="/app2" element={<V10B2bSaas30Hub />} />

            {/* STOCK VAULTS, MOCKUPS, SHOWROOM & PORTFOLIO */}
            <Route path="/stock" element={<V8StockBerza handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/stock-2" element={<V8Stock2 handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/standard-mockup" element={<StandardMocup handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/standard-mocup" element={<Navigate to="/standard-mockup" replace />} />
            <Route path="/showroom" element={<V8Showroom handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/portfolio" element={<Portfolio handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />

            {/* 4K VIDEO ADS & MOTION STUDIO */}
            <Route path="/video-ads" element={<V10MotionAdStudio handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/motion-ads" element={<V10MotionAdStudio handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />

            {/* AI AGENTS, WORKFLOWS, HERMES & ENTERPRISE AI */}
            <Route path="/ai-agents" element={<AIAgentsShowcase handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/ai-workflows" element={<AIWorkflowsPage handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/hermes-agents" element={<HermesAgentsPage handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/enterprise-agents" element={<EnterpriseAgentsPage handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />

            {/* NEURAL PDF TRANSLATOR, QR MENU & SAAS PROTOCOL */}
            <Route path="/pdf-translator" element={<V10PdfTranslator handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/apps/pdf" element={<V10PdfTranslator handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/premium-menu" element={<V8PremiumTestMenu handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/m/:menuId" element={<PublicMenuTestQRMenu />} />
            <Route path="/m/:slug/:tableId" element={<PublicMenuTestQRMenu />} />
            <Route path="/saas-protocol" element={<SaaSProtocolPage handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />

            {/* UI/UX ENGINEERING, 60FPS SHOWCASES & MY VAULT */}
            <Route path="/ui-ux/showcases" element={<LuxuryShowcasesHub handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/ui-ux" element={<UiUxHub handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/ui-ux/vault" element={<VaultGrid handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/ui-ux/split" element={<V10SplitScreen handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/ui-ux/commercial" element={<CommercialOps handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/ui-ux/my-vault" element={<V10MyVault handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/my-vault" element={<V10MyVault handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/turnkey-kits" element={<LuxuryShowcasesHub handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />

            {/* PROMPT GENERATORS, UPSCALERS & V8 MASTER ENGINES */}
            <Route path="/prompt-factory" element={<V8PromptFactory handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/neural-forge" element={<V8NeuralForge handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/raw-reality" element={<V8RawRealityEngine handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/seedance" element={<CinematikPromptEngine mode="seedance" handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/kling" element={<CinematikPromptEngine mode="kling" handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/cinematik" element={<CinematikPromptEngine handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/enxance" element={<V8Enhancer10x handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/promo-10x" element={<V8Promo10xPage handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/master-60mp" element={<V8MasterEngine60MP handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/master-45mp" element={<V8MasterEngine45MP handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/master-33mp" element={<V8MasterEngine33MP handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/v8-standard-16mp" element={<V8Standard16MPWorkspace handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/extractor" element={<V8JsonDeExtractorPage handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/v8-debranding-extractor" element={<V8JsonDeBrendingExtractorPage handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/grid-system" element={<V8GridSystem handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/ugc-avatar" element={<UgcAvatar handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/media-viewer" element={<V8MediaViewer />} />
            <Route path="/vault-transition" element={<VaultTransition />} />
            <Route path="/cinematic-text" element={<V8CinematicText />} />

            {/* PRIVATE AVIATION JSX KITS (5 KITS) */}
            <Route path="/aviation-atelier-kit" element={<Navigate to="/aviation-charter-kit" replace />} />
            <Route path="/aviation-charter-kit" element={<PrivateAviationKit handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/aviation-cloudline-kit" element={<CloudlinePrestige handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/aviation-midnight-kit" element={<MidnightAltitude handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/aviation-runway-kit" element={<RunwayReserve handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/aviation-skyglass-kit" element={<SkyglassAviation handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />

            {/* SUPERYACHT CHARTER JSX KITS (5 KITS) */}
            <Route path="/superyacht-charter-kit" element={<AquaYachtCharterKit handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/aegean-yacht-kit" element={<AegeanYachtEscape handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/nautilus-yacht-kit" element={<NautilusNightCharter handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/sapphire-yacht-kit" element={<SapphireVoyageYachts handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/tideglass-yacht-kit" element={<TideglassYachtSociety handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />

            {/* LUXURY WATCHES JSX KITS (5 KITS) */}
            <Route path="/watch-page-1" element={<AbyssChronograph handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/abyss-chronograph" element={<AbyssChronograph handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/atelier-horology" element={<AtelierHorology handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/meridian-watch-house" element={<MeridianWatchHouse handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/lumen-watch-collective" element={<LumenWatchCollective handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/monarch-timepieces" element={<MonarchTimepieces handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />

            {/* DIAMONDS & HAUTE JOAILLERIE JSX KITS (5 KITS) */}
            <Route path="/diamonds-kit" element={<VerdantOrangerieJewels handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/verdant-orangerie-jewels" element={<VerdantOrangerieJewels handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/solenne-high-jewelry" element={<SolenneHighJewelry handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/celeste-orbital-vault" element={<CelesteOrbitalVault handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/aurelia-lumina-maison" element={<AureliaLuminaMaison handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/obsidian-crown-sovereign" element={<ObsidianCrownSovereign handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />

            {/* FINE DINING RESTAURANT JSX KITS (5 KITS) */}
            <Route path="/ignis-gold-restaurant" element={<IgnisGoldRestaurant handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/villa-solis" element={<VillaSolisAmalfi handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/kurokawa-kaiseki" element={<KurokawaKaiseki handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/maison-lumiere" element={<MaisonLumiereParis handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/sol-y-obsidiana" element={<SolYObsidianaNikkei handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />

            {/* REAL ESTATE, VILLAS & PENTHOUSES JSX KITS (5 KITS) */}
            <Route path="/real-estate-kit" element={<SolisSkyPenthouses handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/solis-sky-penthouses" element={<SolisSkyPenthouses handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/coastal-cliff-estates" element={<CoastalCliffEstates handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/monolith-desert-villas" element={<MonolithDesertVillas handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/nordic-alpine-sanctuaries" element={<NordicAlpineSanctuaries handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/sovereign-island-mandates" element={<SovereignIslandMandates handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />

            {/* VIP PITCH, APPSUMO, ADMIN, VAULT & LEGAL */}
            <Route path="/vip" element={<V10ClientPitchPage handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/pitch" element={<V10ClientPitchPage handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/appsumo-activate" element={<AppSumoActivatePage />} />
            <Route path="/trezor" element={<TrezorPage handleOpenCheckout={handleOpenCheckout} onOpenCheckout={handleOpenCheckout} />} />
            <Route path="/admin" element={<V8DatabaseAdmin refreshData={refreshData} />} />
            <Route path="/dashboard" element={<V8AdminDashboard />} />
            <Route path="/payoneer-dashboard" element={<V8PayoneerDashboard />} />
            <Route path="/terms" element={<V8Terms />} />
            <Route path="/privacy" element={<V8Privacy />} />
            <Route path="/refund" element={<V8Refund />} />

            {/* HIDDEN OWNER ROUTES */}
            <Route path="/goran-prompts" element={<V10PromptGenerator />} />
            <Route path={HIDDEN_EXIF_VAULT_ROUTE} element={<GoranExif />} />
            <Route path={HIDDEN_META_ROUTE} element={<V10RealismEngine />} />
            <Route path={HIDDEN_UNIQUE_VAULT_ROUTE} element={<UniqueKeywords />} />
            <Route path={HIDDEN_LOADER_VAULT_ROUTE} element={<V10PromptLoader />} />

            {/* FALLBACK */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>


        </div>
        {!isPublicMenuRoute && <SmartScrollButton />}
        {!isPublicMenuRoute && <V10CloudSaasEdgeTab />}
        {!isPublicMenuRoute && <V8ContactWidget />}
        {!isPublicMenuRoute && <V10HermesConcierge />}
        {!isPublicMenuRoute && isDesktop && (
          <div id="v8-counter-container">
            <VisitorCounter />
          </div>
        )}
        {!isPublicMenuRoute && <V8Footer />}
        <LoginRequiredModal
          isOpen={loginRequiredData.isOpen}
          onClose={handleCloseLoginRequired}
          packageName={loginRequiredData.name}
          price={loginRequiredData.price}
          pendingCheckoutPayload={loginRequiredData}
          onLoginSuccess={() => {
            const pendingPackage = { ...loginRequiredData };
            if (pendingPackage.name || pendingPackage.price) {
              openSecureCheckout(pendingPackage);
            }
          }}
        />
        <V10QuoteReloadHandler onOpenCheckout={handleOpenCheckout} />
        <AnimatePresence>
          {checkoutData.isOpen && (
            <V8SecureCheckout 
              isOpen={checkoutData.isOpen}
              paketId={checkoutData.paketId}
              productName={checkoutData.name} 
              price={checkoutData.price} 
              zipLink={checkoutData.zipLink}
              licenseTier={checkoutData.licenseTier}
              availableTiers={checkoutData.availableTiers}
              selectedProjects={checkoutData.selectedProjects}
              preselectedCrossSell={checkoutData.preselectedCrossSell}
              crossSellOfferOverride={checkoutData.crossSellOfferOverride}
              quoteCode={checkoutData.quoteCode}
              buyerCompany={checkoutData.buyerCompany}
              quoteItems={checkoutData.quoteItems}
              sourceCollection={checkoutData.sourceCollection}
              disableExclusiveBuyout={checkoutData.disableExclusiveBuyout}
              productCategory={checkoutData.productCategory}
              projectImage={checkoutData.projectImage}
              onClose={handleCloseCheckout} 
            />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {notification && (
            <NotificationModal data={notification} onClose={() => setNotification(null)} />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Platform() {
  const [appsData, setAppsData] = useState([]);
  const refreshData = useCallback(async () => {
    try {
      const q = query(collection(db, "v8_products"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAppsData(data);
    } catch {
      setAppsData([]);
    }
  }, []);
  useEffect(() => {
    const t = setTimeout(() => { refreshData(); }, 0);
    return () => clearTimeout(t);
  }, [refreshData]);
  return <AppContent appsData={appsData} refreshData={refreshData} />;
}

export default function App() {
  // Keep proofing and client links independent of platform overlays and auth remounts.
  const vault = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#070a10] text-white !cursor-default">Loading Client Vault…</div>}>
      <ClientVault />
    </React.Suspense>
  );
  const studio3d = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#111214] text-white !cursor-default">Loading 3D Product Studio…</div>}>
      <Product3DStudio />
    </React.Suspense>
  );
  const appsHub = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading V10 Enterprise Suite…</div>}>
      <V10AppsHub />
    </React.Suspense>
  );
  const mockupComposer = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading Mockup Composer…</div>}>
      <MockupComposerStudio />
    </React.Suspense>
  );
  const scrollEngineStudio = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading 60FPS Scroll Engine Studio…</div>}>
      <ScrollEngineStudio />
    </React.Suspense>
  );
  const assetCleanroom = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading Studio Cleanroom…</div>}>
      <AssetCleanroomStudio />
    </React.Suspense>
  );
  const culinaryStudio = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading Michelin Culinary Studio…</div>}>
      <CulinaryStudio />
    </React.Suspense>
  );
  const agencyPitchDeck = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading Executive Proposal Studio…</div>}>
      <AgencyPitchDeckStudio />
    </React.Suspense>
  );
  const adCampaignEngine = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading 20-Format Ad Campaign Engine…</div>}>
      <AdCampaignEngineStudio />
    </React.Suspense>
  );
  const brandBookStudio = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading Executive Brand Book Studio…</div>}>
      <BrandBookStudioApp />
    </React.Suspense>
  );
  const beforeAfterStudio = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading Before / After Proofing Studio…</div>}>
      <BeforeAfterProofingApp />
    </React.Suspense>
  );
  const prepressPreflight = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading 300 DPI Pre-Press Preflight Studio…</div>}>
      <PrepressPreflightApp />
    </React.Suspense>
  );
  const uxAuditStudio = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading B2B UI/UX Teardown Studio…</div>}>
      <UxAuditTeardownApp />
    </React.Suspense>
  );
  const scopeGatekeeperStudio = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading Scope Creep &amp; Change-Order Gatekeeper…</div>}>
      <ScopeGatekeeperApp />
    </React.Suspense>
  );
  const onboardingValidatorStudio = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading Client Onboarding &amp; Asset Validator…</div>}>
      <OnboardingValidatorApp />
    </React.Suspense>
  );
  const retainerRoiStudio = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading Executive Retainer ROI Studio…</div>}>
      <RetainerRoiReportApp />
    </React.Suspense>
  );
  const ipClearanceStudio = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading IP &amp; Brand-Safety Clearance Dossier…</div>}>
      <IpClearanceDossierApp />
    </React.Suspense>
  );
  const campaignLocalizerStudio = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading 16-Market Campaign Localizer…</div>}>
      <CampaignLocalizerApp />
    </React.Suspense>
  );
  const sowProfitArchitectStudio = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading Agency Profit Guard &amp; SOW Architect…</div>}>
      <SowProfitArchitectApp />
    </React.Suspense>
  );
  const adPreflightLabStudio = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading Ad Pre-Flight &amp; Eye-Tracking Heatmap Lab…</div>}>
      <AdPreflightLabApp />
    </React.Suspense>
  );
  const brandBookEngineStudio = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading Custom AI Brand Book &amp; Prompt Engine Architect…</div>}>
      <BrandBookEngineApp />
    </React.Suspense>
  );
  const packagingDielineStudio = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading Packaging Die-Line &amp; Gold-Foil Studio…</div>}>
      <PackagingDielineApp />
    </React.Suspense>
  );
  const storyboardAnimaticStudio = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading Director&apos;s Storyboard &amp; Animatic Studio…</div>}>
      <StoryboardAnimaticApp />
    </React.Suspense>
  );
  const clientProofingRoomStudio = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading Client Visual Proofing &amp; Sign-Off Room…</div>}>
      <ClientProofingRoomApp />
    </React.Suspense>
  );
  const ipProvenanceVaultStudio = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#090b10] text-white !cursor-default">Loading Agency EXIF Scrubber &amp; Provenance Vault…</div>}>
      <IpProvenanceVaultApp />
    </React.Suspense>
  );
  const obsidianGoldVault = (
    <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#05070B] text-[#D4AF37] !cursor-default">Loading Obsidian &amp; 24K Gold Vault…</div>}>
      <ObsidianGoldVault />
    </React.Suspense>
  );
  return (
    <Router>
      <V10RouteSeo />
      <V10HumanTelemetry />
      <Routes>
          <Route path="/apps" element={appsHub} />
          <Route path="/apps/client-vault" element={vault} />
          <Route path="/client-vault" element={vault} />
          <Route path="/apps/product-3d-studio" element={studio3d} />
          <Route path="/product-3d-studio" element={studio3d} />
          <Route path="/apps/mockup-composer" element={mockupComposer} />
          <Route path="/mockup-composer" element={mockupComposer} />
          <Route path="/apps/scroll-engine-studio" element={scrollEngineStudio} />
          <Route path="/apps/scrolly-engine-studio" element={<Navigate to="/apps/scroll-engine-studio" replace />} />
          <Route path="/scroll-engine-studio" element={scrollEngineStudio} />
          <Route path="/apps/asset-cleanroom" element={assetCleanroom} />
          <Route path="/asset-cleanroom" element={assetCleanroom} />
          <Route path="/apps/cleanroom-batch" element={assetCleanroom} />
          <Route path="/cleanroom-batch" element={assetCleanroom} />
          <Route path="/apps/culinary-studio" element={culinaryStudio} />
          <Route path="/culinary-studio" element={culinaryStudio} />
          <Route path="/apps/agency-pitch-deck" element={agencyPitchDeck} />
          <Route path="/agency-pitch-deck" element={agencyPitchDeck} />
          <Route path="/apps/b2b-proposal-studio" element={agencyPitchDeck} />
          <Route path="/b2b-proposal-studio" element={agencyPitchDeck} />
          <Route path="/apps/ad-campaign-engine" element={adCampaignEngine} />
          <Route path="/ad-campaign-engine" element={adCampaignEngine} />
          <Route path="/apps/brand-book-studio" element={brandBookStudio} />
          <Route path="/brand-book-studio" element={brandBookStudio} />
          <Route path="/apps/before-after-studio" element={beforeAfterStudio} />
          <Route path="/before-after-studio" element={beforeAfterStudio} />
          <Route path="/apps/prepress-preflight" element={prepressPreflight} />
          <Route path="/prepress-preflight" element={prepressPreflight} />
          <Route path="/apps/ux-audit-studio" element={uxAuditStudio} />
          <Route path="/ux-audit-studio" element={uxAuditStudio} />
          <Route path="/apps/scope-gatekeeper" element={scopeGatekeeperStudio} />
          <Route path="/scope-gatekeeper" element={scopeGatekeeperStudio} />
          <Route path="/apps/onboarding-validator" element={onboardingValidatorStudio} />
          <Route path="/onboarding-validator" element={onboardingValidatorStudio} />
          <Route path="/apps/retainer-roi-studio" element={retainerRoiStudio} />
          <Route path="/retainer-roi-studio" element={retainerRoiStudio} />
          <Route path="/apps/ip-clearance-dossier" element={ipClearanceStudio} />
          <Route path="/ip-clearance-dossier" element={ipClearanceStudio} />
          <Route path="/apps/campaign-localizer" element={campaignLocalizerStudio} />
          <Route path="/campaign-localizer" element={campaignLocalizerStudio} />
          <Route path="/apps/sow-profit-architect" element={sowProfitArchitectStudio} />
          <Route path="/sow-profit-architect" element={sowProfitArchitectStudio} />
          <Route path="/apps/profit-architect" element={sowProfitArchitectStudio} />
          <Route path="/profit-architect" element={sowProfitArchitectStudio} />
          <Route path="/apps/ad-preflight-lab" element={adPreflightLabStudio} />
          <Route path="/ad-preflight-lab" element={adPreflightLabStudio} />
          <Route path="/apps/brand-book-engine" element={brandBookEngineStudio} />
          <Route path="/brand-book-engine" element={brandBookEngineStudio} />
          <Route path="/apps/brand-prompt-architect" element={brandBookEngineStudio} />
          <Route path="/brand-prompt-architect" element={brandBookEngineStudio} />
          <Route path="/apps/packaging-dieline-studio" element={packagingDielineStudio} />
          <Route path="/packaging-dieline-studio" element={packagingDielineStudio} />
          <Route path="/apps/storyboard-animatic-studio" element={storyboardAnimaticStudio} />
          <Route path="/storyboard-animatic-studio" element={storyboardAnimaticStudio} />
          <Route path="/apps/client-proofing-room" element={clientProofingRoomStudio} />
          <Route path="/client-proofing-room" element={clientProofingRoomStudio} />
          <Route path="/apps/ip-provenance-vault" element={ipProvenanceVaultStudio} />
          <Route path="/ip-provenance-vault" element={ipProvenanceVaultStudio} />
          <Route path="/apps/provenance-vault" element={ipProvenanceVaultStudio} />
          <Route path="/provenance-vault" element={ipProvenanceVaultStudio} />

          {/* SKRIVENA RUTA ZA MYSTIC 2.5 FLEXIBLE GENERATOR */}
          <Route path="/goran-mystic" element={<GoranMysticGenerator />} />
          {/* SKRIVENA RUTA ZA OBSIDIAN & 24K GOLD PROMPT VAULT */}
          <Route path="/obsidian-gold" element={obsidianGoldVault} />

          <Route path="*" element={<Platform />} />
        </Routes>
    </Router>
  );
}
// ============================================================================
// END OF FILE: src/App.jsx
// ============================================================================
