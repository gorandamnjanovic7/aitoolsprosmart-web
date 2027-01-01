// POČETAK FAJLA: src/V8Navbar.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Globe, ChevronDown, Layers, Image as ImageIcon, Zap, Settings,
  ShieldAlert, Lock, LogOut, User, MonitorPlay, Grid3X3, ShieldCheck,
  LayoutGrid, Cpu, Gift, Menu, X, Sparkles, Bot, Clapperboard,
  Crown, AlertTriangle, Loader2, FolderOpen, FileText, RefreshCw, Briefcase, Cloud
} from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';

import { auth, db } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { v8Toast } from './v8Utils';
import {
  isAdminEmail,
  consumePendingGoogleRedirect,
  signOutCompletely,
  formatFirebaseAuthError
} from './utils/v10Auth';
import LoginRequiredModal from './LoginRequiredModal';
import * as data from './data';
import navBg from './navbar-bg.webp';

import { trackV8Action } from './utils/analytics';
import { APPS_REGISTRY } from './apps/appsRegistry';
import VisitorCounter from './VisitorCounter';
import { useHermesThreeDayScan } from './hermes/useHermesThreeDayScan';

const LIVE_APPS_COUNT = APPS_REGISTRY.length;
const B2B_SAAS_SUITE_ROUTE = '/b2b-saas-30';
const CLOUD_SAAS_5IN1_ROUTE = '/cloud-saas';

// POČETAK KOMPONENTE: AppsDirectNavLink
const AppsDirectNavLink = ({ mobile = false, active = false, count = LIVE_APPS_COUNT, onNavigate }) => {
  if (mobile) {
    return (
      <Link
        to="/apps"
        data-v8-apps-link="mobile"
        onClick={onNavigate}
        className={`flex items-center gap-3.5 min-h-[54px] px-4 py-3.5 rounded-2xl active:scale-[0.98] transition-all w-full min-w-0 cursor-pointer border-2 ${
          active
            ? 'bg-emerald-500 border-emerald-200 text-black shadow-[0_0_24px_rgba(16,185,129,0.55)]'
            : 'bg-emerald-950/45 border-emerald-500/70 text-emerald-300 hover:bg-emerald-500 hover:text-black shadow-[0_0_18px_rgba(16,185,129,0.28)]'
        }`}
      >
        <span className={`p-2 rounded-xl shrink-0 border ${active ? 'bg-black/15 text-black border-black/20' : 'bg-emerald-500/20 text-emerald-400 border-emerald-400/35'}`}>
          <Grid3X3 className="w-5 h-5" />
        </span>
        <span className="flex flex-col text-left min-w-0 flex-1">
          <span className={`text-[14px] font-black uppercase tracking-wider truncate ${active ? 'text-black' : 'text-white'}`}>
            APPS STUDIO HUB
          </span>
          <span className={`text-[12px] font-semibold truncate ${active ? 'text-black/80' : 'text-emerald-300/90'}`}>
            {count} Zero-Server B2B Studios
          </span>
        </span>
        <span
          data-v8-apps-count={count}
          className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wider ${
            active ? 'bg-black text-emerald-300' : 'bg-emerald-400 text-black'
          }`}
        >
          {count}
        </span>
      </Link>
    );
  }

  return (
    <Link
      to="/apps"
      data-v8-apps-link="desktop"
      onClick={onNavigate}
      className={`shrink-0 min-w-max min-h-[40px] xl:min-h-[44px] flex items-center gap-1.5 px-2.5 xl:px-3.5 2xl:px-4 py-2 xl:py-2.5 rounded-full border-2 font-black text-[9.5px] xl:text-[10.5px] 2xl:text-[11.5px] transition-all duration-150 whitespace-nowrap cursor-pointer ${
        active
          ? 'bg-emerald-400 border-emerald-200 text-black shadow-[0_0_24px_rgba(16,185,129,0.7)] scale-105'
          : 'bg-emerald-950/65 border-emerald-500 text-emerald-300 hover:bg-emerald-500 hover:text-black hover:scale-105 shadow-[0_0_15px_rgba(16,185,129,0.32)] hover:shadow-[0_0_25px_rgba(16,185,129,0.65)]'
      }`}
    >
      <Grid3X3 className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
      <span className="shrink-0 whitespace-nowrap tracking-wide xl:tracking-wider 2xl:tracking-widest">APPS</span>
      <span
        data-v8-apps-count={count}
        className={`shrink-0 rounded-full px-1.5 py-0.5 text-[8.5px] xl:text-[9.5px] font-black leading-none ${
          active ? 'bg-black text-emerald-300' : 'bg-emerald-400 text-black'
        }`}
      >
        {count}
      </span>
    </Link>
  );
};
// KRAJ KOMPONENTE: AppsDirectNavLink

// POČETAK KOMPONENTE: V8Navbar
const V8Navbar = ({ handleHomeClick }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  const [user, setUser] = useState(() => (auth.currentUser && !auth.currentUser.isAnonymous ? auth.currentUser : null));
  const [isVIPInDB, setIsVIPInDB] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isAccountPinned, setIsAccountPinned] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authBusy, setAuthBusy] = useState(''); // '' | 'login' | 'logout'
  const [authError, setAuthError] = useState('');
  const accountMenuRef = useRef(null);
  const accountCloseTimerRef = useRef(null);

  const [isStockMenuOpen, setIsStockMenuOpen] = useState(false);
  const [isStockMenuPinned, setIsStockMenuPinned] = useState(false);
  const stockMenuRef = useRef(null);
  const stockCloseTimerRef = useRef(null);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileStockOpen, setIsMobileStockOpen] = useState(false);
  const [userCredits, setUserCredits] = useState({ credits_16mp: 0, credits_33mp: 0, credits_45mp: 0, trialClaimed: true });

  const {
    scanState: hermesState,
    isScanning: isHermesScanning,
    triggerManualScan
  } = useHermesThreeDayScan();

  const currentUserEmail = user?.email?.toLowerCase() || '';
  const isAdmin = isAdminEmail(currentUserEmail);
  const isVIP = isAdmin || isVIPInDB;
  const canManualSyncHermes = isAdmin;

  const syncedB2bAppsCount = Math.max(
    Number(hermesState?.enrolledB2bAppsCount || 0),
    LIVE_APPS_COUNT,
    30
  );

  const isOnCloudSaas5in1 =
    location.pathname === '/cloud-saas' ||
    location.pathname === '/agency-cloud-os' ||
    location.pathname === '/5in1-cloud-saas';
  const isOnB2bSaasSuite =
    location.pathname === '/b2b-saas-30' ||
    location.pathname.startsWith('/b2b-saas') ||
    location.pathname === '/app2' ||
    location.pathname.startsWith('/app2/');
  const isOnHome = location.pathname === '/';
  const isOnTurnkey =
    location.pathname === '/turnkey-kits' ||
    location.pathname.includes('-kit') ||
    location.pathname === '/abyss-chronograph' ||
    location.pathname === '/ignis-gold-restaurant' ||
    location.pathname === '/solis-sky-penthouses';
  const isOnAiWorkflows = location.pathname === '/ai-workflows';
  const isOnHermesAgents = location.pathname === '/hermes-agents';
  const isOnEnterpriseAgents = location.pathname === '/enterprise-agents';
  const isOnApps =
    (location.pathname === '/apps' && !isOnB2bSaasSuite) ||
    (location.pathname.startsWith('/apps/') && location.pathname !== '/apps/pdf');
  const isOnPdfTranslator = location.pathname === '/pdf-translator' || location.pathname === '/apps/pdf';
  const isOnStock = location.pathname === '/stock' || location.pathname === '/stock-2';
  const isOnVideoAds = location.pathname === '/video-ads' || location.pathname === '/motion-ads';
  const isOnMockups = location.pathname === '/standard-mockup';
  const isOnUiUxShowcases = location.pathname === '/ui-ux/showcases';
  const isOnUiUxDesign = location.pathname.startsWith('/ui-ux') && !isOnUiUxShowcases;
  const uiUxDesignTarget = isAdmin ? '/ui-ux' : '/ui-ux/vault';

  // POČETAK FUNKCIJE: handleManualHermesSync
  const handleManualHermesSync = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (isHermesScanning || typeof triggerManualScan !== 'function') return;
    trackV8Action('hermes_manual_sync_clicked');
    try {
      const result = await triggerManualScan();
      if (result?.record) {
        const b2bCount = result.record.enrolledB2bAppsCount || syncedB2bAppsCount;
        const totalOffers = result.record.totalEnrolledOfferings || result.record.livePackagesCount || b2bCount;
        v8Toast.success(
          `HERMES UPDATED: ${b2bCount} B2B SaaS Studios & ${totalOffers} Live Offerings Synced!`
        );
      } else {
        v8Toast.success('HERMES 72H CATALOG SYNCED!');
      }
    } catch (err) {
      console.error('[HERMES MANUAL SYNC ERROR]:', err);
      v8Toast.error('Hermes sync encountered an issue. Please retry.');
    }
  };
  // KRAJ FUNKCIJE: handleManualHermesSync

  // POČETAK FUNKCIJE: ensureUserProfile
  const ensureUserProfile = async (loggedUser) => {
    if (!loggedUser?.uid) return;
    try {
      const userRef = doc(db, 'v8_users', loggedUser.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        const newUserProfile = {
          email: loggedUser.email,
          displayName: loggedUser.displayName,
          photoURL: loggedUser.photoURL,
          credits_16mp: 0,
          credits_33mp: 0,
          credits_45mp: 0,
          trialClaimed: false,
          role: 'free_trial',
          joinedAt: serverTimestamp()
        };
        await setDoc(userRef, newUserProfile);
        setUserCredits(newUserProfile);
      } else {
        setUserCredits(userSnap.data());
      }
    } catch (profileErr) {
      console.warn('[V8 PROFILE SYNC WARNING]:', profileErr);
    }
  };
  // KRAJ FUNKCIJE: ensureUserProfile

  useEffect(() => {
    let mounted = true;
    consumePendingGoogleRedirect(auth).then(({ user: redirectUser, error }) => {
      if (!mounted) return;
      if (redirectUser) {
        trackV8Action('login_success');
        v8Toast.success('V8 IGNITED!');
        void ensureUserProfile(redirectUser);
      } else if (error) {
        setAuthError(error);
        v8Toast.error(error);
      }
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    let unsubTrial = null;
    const unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (unsubTrial) { unsubTrial(); unsubTrial = null; }
      if (currentUser && !currentUser.isAnonymous) {
        setUser(currentUser);
        setAuthError('');
        const emailLower = (currentUser.email || '').toLowerCase();
        if (!isAdminEmail(emailLower)) {
          try {
            const docSnap = await getDoc(doc(db, 'vip_users', emailLower));
            setIsVIPInDB(docSnap.exists());
            unsubTrial = onSnapshot(
              doc(db, 'v8_users', currentUser.uid),
              (userSnap) => {
                if (userSnap.exists()) setUserCredits(userSnap.data());
              },
              () => {
                // Ignore permission errors during sign-out transitions
              }
            );
          } catch { setIsVIPInDB(false); }
        } else {
          setIsVIPInDB(true);
        }
      } else {
        setUser(null);
        setIsVIPInDB(false);
        setIsAccountMenuOpen(false);
        setIsAccountPinned(false);
        setUserCredits({ credits_16mp: 0, credits_33mp: 0, credits_45mp: 0, trialClaimed: true });
      }
    });

    // POČETAK FUNKCIJE: handleExternalLogout
    const handleExternalLogout = () => {
      setUser(null);
      setIsVIPInDB(false);
      setIsAccountMenuOpen(false);
      setIsAccountPinned(false);
      setUserCredits({ credits_16mp: 0, credits_33mp: 0, credits_45mp: 0, trialClaimed: true });
    };
    // KRAJ FUNKCIJE: handleExternalLogout

    window.addEventListener('v10:auth-logout', handleExternalLogout);
    return () => {
      unsubAuth();
      if (unsubTrial) unsubTrial();
      window.removeEventListener('v10:auth-logout', handleExternalLogout);
    };
  }, []);

  useEffect(() => () => {
    if (accountCloseTimerRef.current) {
      window.clearTimeout(accountCloseTimerRef.current);
    }
    if (stockCloseTimerRef.current) {
      window.clearTimeout(stockCloseTimerRef.current);
    }
  }, []);

  useEffect(() => {
    if (!isStockMenuOpen) return undefined;
    const handleOutsideClick = (event) => {
      if (stockMenuRef.current && !stockMenuRef.current.contains(event.target)) {
        setIsStockMenuOpen(false);
        setIsStockMenuPinned(false);
      }
    };
    const handleEsc = (event) => {
      if (event.key === 'Escape') {
        setIsStockMenuOpen(false);
        setIsStockMenuPinned(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isStockMenuOpen]);

  useEffect(() => {
    if (!isAccountMenuOpen) return undefined;
    const handleOutsideClick = (event) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
        setIsAccountMenuOpen(false);
        setIsAccountPinned(false);
      }
    };
    const handleEsc = (event) => {
      if (event.key === 'Escape') {
        setIsAccountMenuOpen(false);
        setIsAccountPinned(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isAccountMenuOpen]);

  useEffect(() => {
    const handleScroll = () => { setScrolled(window.scrollY > 50); };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const previousHtmlOverflowX = html.style.overflowX;
    const previousBodyOverflowX = body.style.overflowX;
    html.style.overflowX = 'hidden';
    body.style.overflowX = 'hidden';
    return () => { html.style.overflowX = previousHtmlOverflowX; body.style.overflowX = previousBodyOverflowX; };
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const previousHtmlOverflow = html.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    if (isMobileMenuOpen) { html.style.overflow = 'hidden'; body.style.overflow = 'hidden'; }
    return () => { html.style.overflow = previousHtmlOverflow; body.style.overflow = previousBodyOverflow; };
  }, [isMobileMenuOpen]);

  const navKey = `${location.pathname}${location.search}${location.hash}`;
  const [prevNavKey, setPrevNavKey] = useState(navKey);
  if (navKey !== prevNavKey) {
    setPrevNavKey(navKey);
    setIsStockMenuOpen(false);
    setIsStockMenuPinned(false);
    setIsMobileMenuOpen(false);
    setIsMobileStockOpen(false);
  }

  useEffect(() => {
    if (!isMobileMenuOpen) return undefined;
    const handleKeyDown = (event) => { if (event.key === 'Escape') setIsMobileMenuOpen(false); };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen]);

  // POČETAK FUNKCIJE: handleAccountMouseEnter
  const handleAccountMouseEnter = () => {
    if (accountCloseTimerRef.current) {
      window.clearTimeout(accountCloseTimerRef.current);
      accountCloseTimerRef.current = null;
    }
    setIsAccountMenuOpen(true);
  };
  // KRAJ FUNKCIJE: handleAccountMouseEnter

  // POČETAK FUNKCIJE: handleAccountMouseLeave
  const handleAccountMouseLeave = () => {
    if (isAccountPinned) return;
    if (accountCloseTimerRef.current) {
      window.clearTimeout(accountCloseTimerRef.current);
    }
    accountCloseTimerRef.current = window.setTimeout(() => {
      setIsAccountMenuOpen(false);
      accountCloseTimerRef.current = null;
    }, 220);
  };
  // KRAJ FUNKCIJE: handleAccountMouseLeave

  // POČETAK FUNKCIJE: handleAccountToggleClick
  const handleAccountToggleClick = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (accountCloseTimerRef.current) {
      window.clearTimeout(accountCloseTimerRef.current);
      accountCloseTimerRef.current = null;
    }
    if (isAccountPinned && isAccountMenuOpen) {
      setIsAccountPinned(false);
      setIsAccountMenuOpen(false);
    } else {
      setIsAccountPinned(true);
      setIsAccountMenuOpen(true);
    }
  };
  // KRAJ FUNKCIJE: handleAccountToggleClick

  // POČETAK FUNKCIJE: handleStockMouseEnter
  const handleStockMouseEnter = () => {
    if (stockCloseTimerRef.current) {
      window.clearTimeout(stockCloseTimerRef.current);
      stockCloseTimerRef.current = null;
    }
    setIsStockMenuOpen(true);
  };
  // KRAJ FUNKCIJE: handleStockMouseEnter

  // POČETAK FUNKCIJE: handleStockMouseLeave
  const handleStockMouseLeave = () => {
    if (isStockMenuPinned) return;
    if (stockCloseTimerRef.current) {
      window.clearTimeout(stockCloseTimerRef.current);
    }
    stockCloseTimerRef.current = window.setTimeout(() => {
      setIsStockMenuOpen(false);
      stockCloseTimerRef.current = null;
    }, 200);
  };
  // KRAJ FUNKCIJE: handleStockMouseLeave

  // POČETAK FUNKCIJE: handleStockToggleClick
  const handleStockToggleClick = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (stockCloseTimerRef.current) {
      window.clearTimeout(stockCloseTimerRef.current);
      stockCloseTimerRef.current = null;
    }
    if (isStockMenuPinned && isStockMenuOpen) {
      setIsStockMenuPinned(false);
      setIsStockMenuOpen(false);
    } else {
      setIsStockMenuPinned(true);
      setIsStockMenuOpen(true);
    }
  };
  // KRAJ FUNKCIJE: handleStockToggleClick

  // POČETAK FUNKCIJE: handleLogout
  const handleLogout = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (authBusy === 'logout') return;
    if (accountCloseTimerRef.current) {
      window.clearTimeout(accountCloseTimerRef.current);
      accountCloseTimerRef.current = null;
    }
    setAuthBusy('logout');
    setAuthError('');
    setIsAccountPinned(false);
    setIsAccountMenuOpen(false);
    setIsMobileMenuOpen(false);
    setUser(null);
    setIsVIPInDB(false);
    setUserCredits({ credits_16mp: 0, credits_33mp: 0, credits_45mp: 0, trialClaimed: true });
    trackV8Action('user_logout');

    try {
      await signOutCompletely(auth);
      v8Toast.success('Signed out successfully.');
    } catch (err) {
      console.error('[V8 LOGOUT ERROR]:', err);
      const msg = formatFirebaseAuthError(err);
      setAuthError(msg);
      v8Toast.error(msg);
    } finally {
      setAuthBusy('');
    }
  };
  // KRAJ FUNKCIJE: handleLogout

  // POČETAK FUNKCIJE: handleLogin
  const handleLogin = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setAuthError('');
    setIsMobileMenuOpen(false);
    trackV8Action('login_initiated');
    setIsAuthModalOpen(true);
  };
  // KRAJ FUNKCIJE: handleLogin

  // POČETAK FUNKCIJE: handleAuthModalSuccess
  const handleAuthModalSuccess = async (loggedUser) => {
    if (!loggedUser) return;
    setUser(loggedUser);
    setAuthError('');
    setIsAuthModalOpen(false);
    setIsMobileMenuOpen(false);
    trackV8Action('login_success');
    v8Toast.success('V8 IGNITED!');
    await ensureUserProfile(loggedUser);
  };
  // KRAJ FUNKCIJE: handleAuthModalSuccess

  // POČETAK FUNKCIJE: handleClaimTrial
  const handleClaimTrial = async () => {
    if (!user) return;
    try {
      const userRef = doc(db, 'v8_users', user.uid);
      await updateDoc(userRef, { credits_16mp: 5, credits_33mp: 3, credits_45mp: 3, trialClaimed: true });
      trackV8Action('trial_claimed', { email: user.email });
      if (typeof v8Toast !== 'undefined') v8Toast.success('TRIAL UNLOCKED: 11 Premium Credits Added!');
    } catch (error) { console.error('Error claiming trial:', error); }
  };
  // KRAJ FUNKCIJE: handleClaimTrial

  // POČETAK FUNKCIJE: handleMobileLinkClick
  const handleMobileLinkClick = () => {
    setIsMobileMenuOpen(false);
    setIsMobileStockOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  // KRAJ FUNKCIJE: handleMobileLinkClick

  // POČETAK FUNKCIJE: goToVideoAds
  const goToVideoAds = () => {
    setIsMobileMenuOpen(false);
    navigate('/video-ads');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  // KRAJ FUNKCIJE: goToVideoAds

  return (
    <div className="fixed inset-x-0 top-0 z-[1000] w-full max-w-[100vw] pointer-events-auto">
      <nav
        className={`w-full max-w-[100vw] overflow-visible transition-all duration-500 border-b-2 ${
          scrolled
            ? 'bg-black/85 backdrop-blur-xl border-orange-500/60 shadow-[0_12px_44px_rgba(234,88,12,0.32)]'
            : 'bg-black/65 backdrop-blur-md border-white/15 shadow-[0_10px_36px_rgba(0,0,0,0.5)]'
        }`}
        style={{
          backgroundImage: scrolled
            ? `linear-gradient(rgba(5, 5, 5, 0.88), rgba(5, 5, 5, 0.90)), url(${navBg})`
            : `linear-gradient(rgba(5, 5, 5, 0.74), rgba(5, 5, 5, 0.80)), url(${navBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'left center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        {/* =================================================================== */}
        {/* ROW 1 — POVEĆANA VISINA: LOGO | 8 GLAVNIH DUGMIĆA | ACCOUNT         */}
        {/* =================================================================== */}
        <div className={`relative z-[60] mx-auto flex w-full max-w-[1880px] min-w-0 items-center justify-between gap-1.5 sm:gap-2.5 px-2.5 sm:px-4 lg:px-4 2xl:px-6 transition-all duration-300 ${
          scrolled ? 'min-h-[70px] lg:min-h-[78px] py-3 lg:py-3.5' : 'min-h-[78px] lg:min-h-[88px] py-4 lg:py-4.5'
        }`}>
          {/* LOGO */}
          <Link
            to="/"
            onClick={() => { if (typeof handleHomeClick === 'function') handleHomeClick(); setIsMobileMenuOpen(false); }}
            className="relative z-50 group flex min-w-0 max-w-[calc(100%_-_3.75rem)] flex-1 items-center gap-2 overflow-hidden pr-1 sm:max-w-[calc(100%_-_4rem)] sm:gap-2.5 lg:max-w-none lg:flex-none lg:shrink-0"
          >
            <img
              src={data.logoUrl}
              className={`object-contain transition-all duration-500 shrink-0 ${scrolled ? 'h-9 lg:h-10' : 'h-10 lg:h-12'} animate-pulse group-hover:scale-105`}
              alt="logo"
            />
            <div className="flex flex-col justify-center overflow-hidden min-w-0">
              <span className="font-black uppercase tracking-[0.08em] 2xl:tracking-[0.1em] text-blue-500 italic group-hover:text-orange-500 transition-all duration-500 whitespace-nowrap leading-none text-[11px] 2xl:text-[12.5px] mb-1">
                AI TOOLS
              </span>
              <span className="font-black uppercase tracking-[0.08em] 2xl:tracking-[0.1em] text-orange-500 italic group-hover:text-blue-500 transition-all duration-500 whitespace-nowrap leading-none text-[11px] 2xl:text-[12.5px]">
                PRO SMART
              </span>
            </div>
          </Link>

          {/* DESKTOP ROW 1 — 8 DIRECT NAVIGATION BUTTONS (POVEĆANA VISINA I PREGLEDNOST) */}
          <div className="relative z-[60] hidden lg:flex flex-1 max-w-[1460px] mx-auto items-center justify-evenly gap-1.5 xl:gap-2 2xl:gap-2.5 px-1.5 2xl:px-3 min-w-0 font-black uppercase tracking-wide xl:tracking-wider">

            {/* 1) HOME -> / */}
            <Link
              to="/"
              onClick={() => { if (typeof handleHomeClick === 'function') handleHomeClick(); }}
              className={`shrink-0 min-h-[40px] xl:min-h-[44px] flex items-center gap-1.5 px-2.5 xl:px-3.5 2xl:px-4 py-2 xl:py-2.5 rounded-full border-2 text-[9.5px] xl:text-[10.5px] 2xl:text-[11.5px] transition-all cursor-pointer whitespace-nowrap ${
                isOnHome
                  ? 'bg-emerald-700/75 border-emerald-300 text-white shadow-[0_0_22px_rgba(16,185,129,0.5)]'
                  : 'bg-emerald-900/35 border-emerald-500/50 text-emerald-300 hover:text-white hover:bg-emerald-800/60 hover:border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.18)]'
              }`}
            >
              <Globe className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
              <span>HOME</span>
            </Link>

            {/* 2) TURNKEY KITS -> /turnkey-kits */}
            <Link
              to="/turnkey-kits"
              onClick={() => window.scrollTo(0, 0)}
              className={`shrink-0 min-h-[40px] xl:min-h-[44px] flex items-center gap-1.5 px-2.5 xl:px-3.5 2xl:px-4 py-2 xl:py-2.5 rounded-full border-2 text-[9.5px] xl:text-[10.5px] 2xl:text-[11.5px] transition-all duration-150 cursor-pointer whitespace-nowrap ${
                isOnTurnkey
                  ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-400 border-white text-black shadow-[0_0_24px_rgba(251,191,36,0.65)] scale-105'
                  : 'bg-amber-500/15 border-amber-400/80 text-amber-200 hover:bg-amber-400 hover:text-black hover:scale-105 shadow-[0_0_16px_rgba(245,158,11,0.28)]'
              }`}
            >
              <Crown className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
              <span>TURNKEY KITS</span>
            </Link>

            {/* 3) AI WORKFLOWS 29 -> /ai-workflows */}
            <Link
              to="/ai-workflows"
              onClick={() => window.scrollTo(0, 0)}
              className={`shrink-0 min-h-[40px] xl:min-h-[44px] flex items-center gap-1.5 px-2.5 xl:px-3.5 2xl:px-4 py-2 xl:py-2.5 rounded-full border-2 text-[9.5px] xl:text-[10.5px] 2xl:text-[11.5px] transition-all duration-150 cursor-pointer whitespace-nowrap ${
                isOnAiWorkflows
                  ? 'bg-cyan-400 border-cyan-100 text-black shadow-[0_0_24px_rgba(34,211,238,0.7)] scale-105'
                  : 'bg-cyan-950/65 border-cyan-400/80 text-cyan-200 hover:bg-cyan-400 hover:text-black hover:scale-105 shadow-[0_0_16px_rgba(6,182,212,0.3)]'
              }`}
            >
              <Bot className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
              <span>AI WORKFLOWS</span>
              <span
                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[8.5px] xl:text-[9.5px] font-black leading-none ${
                  isOnAiWorkflows ? 'bg-black text-cyan-300' : 'bg-cyan-400 text-black'
                }`}
              >
                29
              </span>
            </Link>

            {/* 4) HERMES AGENTS 15 -> /hermes-agents */}
            <Link
              to="/hermes-agents"
              onClick={() => window.scrollTo(0, 0)}
              className={`shrink-0 min-h-[40px] xl:min-h-[44px] flex items-center gap-1.5 px-2.5 xl:px-3.5 2xl:px-4 py-2 xl:py-2.5 rounded-full border-2 text-[9.5px] xl:text-[10.5px] 2xl:text-[11.5px] transition-all duration-150 cursor-pointer whitespace-nowrap ${
                isOnHermesAgents
                  ? 'bg-amber-300 border-white text-black shadow-[0_0_24px_rgba(251,191,36,0.7)] scale-105'
                  : 'bg-[#1a1306]/85 border-[#D4AF37]/85 text-[#F3E5AB] hover:bg-[#D4AF37] hover:text-black hover:scale-105 shadow-[0_0_16px_rgba(212,175,55,0.28)]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
              <span>HERMES AGENTS</span>
              <span
                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[8.5px] xl:text-[9.5px] font-black leading-none ${
                  isOnHermesAgents ? 'bg-black text-amber-300' : 'bg-[#F3E5AB] text-black'
                }`}
              >
                15
              </span>
            </Link>

            {/* 5) ENTERPRISE AI 14 -> /enterprise-agents */}
            <Link
              to="/enterprise-agents"
              onClick={() => window.scrollTo(0, 0)}
              className={`shrink-0 min-h-[40px] xl:min-h-[44px] flex items-center gap-1.5 px-2.5 xl:px-3.5 2xl:px-4 py-2 xl:py-2.5 rounded-full border-2 text-[9.5px] xl:text-[10.5px] 2xl:text-[11.5px] transition-all duration-150 cursor-pointer whitespace-nowrap ${
                isOnEnterpriseAgents
                  ? 'bg-indigo-400 border-white text-black shadow-[0_0_24px_rgba(129,140,248,0.7)] scale-105'
                  : 'bg-indigo-950/75 border-indigo-400/80 text-indigo-200 hover:bg-indigo-400 hover:text-black hover:scale-105 shadow-[0_0_16px_rgba(99,102,241,0.3)]'
              }`}
            >
              <Layers className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
              <span>ENTERPRISE AI</span>
              <span
                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[8.5px] xl:text-[9.5px] font-black leading-none ${
                  isOnEnterpriseAgents ? 'bg-black text-indigo-300' : 'bg-indigo-400 text-black'
                }`}
              >
                14
              </span>
            </Link>

            {/* 6) APPS -> /apps */}
            <AppsDirectNavLink
              active={isOnApps}
              count={LIVE_APPS_COUNT}
              onNavigate={() => window.scrollTo(0, 0)}
            />

            {/* 7) PDF TRANSLATOR -> /pdf-translator */}
            <Link
              to="/pdf-translator"
              data-v8-pdf-translator-link="desktop"
              onClick={() => window.scrollTo(0, 0)}
              className={`shrink-0 min-w-max min-h-[40px] xl:min-h-[44px] flex items-center gap-1.5 px-2.5 xl:px-3.5 2xl:px-4 py-2 xl:py-2.5 rounded-full border-2 font-black text-[9.5px] xl:text-[10.5px] 2xl:text-[11.5px] transition-all duration-150 whitespace-nowrap cursor-pointer ${
                isOnPdfTranslator
                  ? 'bg-teal-400 border-teal-200 text-black shadow-[0_0_24px_rgba(45,212,191,0.75)] scale-105'
                  : 'bg-teal-600 border-teal-400 text-white hover:bg-teal-500 hover:scale-105 shadow-[0_0_18px_rgba(20,184,166,0.5)] hover:shadow-[0_0_24px_rgba(45,212,191,0.75)]'
              }`}
            >
              <FileText className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0 drop-shadow-[0_0_5px_rgba(255,255,255,0.7)]" />
              <span className="shrink-0 whitespace-nowrap tracking-wide xl:tracking-wider">PDF TRANSLATOR</span>
            </Link>

            {/* 8) PREMIUM STOCK ▾ (EXCLUSIVELY STOCK VAULT I & STOCK VAULT II, z-[9999]) */}
            <div
              ref={stockMenuRef}
              onMouseEnter={handleStockMouseEnter}
              onMouseLeave={handleStockMouseLeave}
              className="relative shrink-0"
            >
              <button
                type="button"
                aria-expanded={isStockMenuOpen}
                aria-haspopup="menu"
                data-testid="v8-navbar-premium-stock-btn"
                onMouseDown={(e) => e.stopPropagation()}
                onClick={handleStockToggleClick}
                className={`shrink-0 min-h-[40px] xl:min-h-[44px] flex items-center gap-1.5 px-2.5 xl:px-3.5 2xl:px-4 py-2 xl:py-2.5 rounded-full border-2 font-black text-[9.5px] xl:text-[10.5px] 2xl:text-[11.5px] transition-all duration-150 cursor-pointer whitespace-nowrap ${
                  isOnStock || isStockMenuOpen
                    ? 'bg-blue-500 border-white text-white shadow-[0_0_24px_rgba(59,130,246,0.75)] scale-105'
                    : 'bg-blue-600 border-blue-400 text-white hover:bg-blue-500 hover:scale-105 shadow-[0_0_18px_rgba(37,99,235,0.55)]'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.8)] shrink-0" />
                <span>PREMIUM STOCK</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-white transition-transform duration-300 shrink-0 ${
                    isStockMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <div
                role="menu"
                onMouseEnter={handleStockMouseEnter}
                onMouseDown={(e) => e.stopPropagation()}
                className={`absolute top-full right-0 pt-3 transition-all duration-200 z-[9999] ${
                  isStockMenuOpen
                    ? 'pointer-events-auto opacity-100 translate-y-0 visible'
                    : 'pointer-events-none opacity-0 translate-y-3 invisible'
                }`}
              >
                <div className="bg-black/95 backdrop-blur-2xl border border-white/15 border-t-2 border-t-blue-500 border-b-emerald-500/40 rounded-2xl p-2.5 w-72 shadow-[0_30px_60px_rgba(0,0,0,0.92)] flex flex-col gap-1.5 relative overflow-hidden">
                  <div className="absolute -top-12 -right-12 w-32 h-32 bg-blue-600/20 rounded-full blur-[40px] pointer-events-none z-0"></div>

                  <Link
                    to="/stock"
                    role="menuitem"
                    onClick={() => {
                      setIsStockMenuOpen(false);
                      setIsStockMenuPinned(false);
                      window.scrollTo(0, 0);
                    }}
                    className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl hover:bg-white/5 text-zinc-300 hover:text-white transition-all group/item relative z-10 border border-transparent hover:border-blue-500/40"
                  >
                    <div className="bg-blue-500/15 p-2 rounded-lg group-hover/item:bg-blue-500/30 transition-colors shrink-0">
                      <Layers className="w-5 h-5 text-blue-400 transition-transform group-hover/item:scale-110" />
                    </div>
                    <div className="flex flex-col text-left overflow-hidden">
                      <span className="text-[11px] font-black uppercase tracking-widest text-white transition-all truncate">
                        STOCK VAULT I
                      </span>
                      <span className="text-[9px] font-bold text-zinc-400 tracking-wider truncate">
                        150MP Luxury, Home Tech &amp; 4K
                      </span>
                    </div>
                  </Link>

                  <Link
                    to="/stock-2"
                    role="menuitem"
                    onClick={() => {
                      setIsStockMenuOpen(false);
                      setIsStockMenuPinned(false);
                      window.scrollTo(0, 0);
                    }}
                    className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl hover:bg-emerald-500/10 text-zinc-300 hover:text-white transition-all group/item relative z-10 border border-transparent hover:border-emerald-500/40"
                  >
                    <div className="bg-emerald-500/15 p-2 rounded-lg group-hover/item:bg-emerald-500/30 transition-colors shrink-0">
                      <Sparkles className="w-5 h-5 text-emerald-400 transition-transform group-hover/item:scale-110" />
                    </div>
                    <div className="flex flex-col text-left overflow-hidden">
                      <span className="text-[11px] font-black uppercase tracking-widest text-emerald-200 group-hover/item:text-white transition-all truncate">
                        STOCK VAULT II
                      </span>
                      <span className="text-[9px] font-bold text-zinc-400 tracking-wider truncate">
                        Cinema, 1:1 Macro &amp; Imperial Relics
                      </span>
                    </div>
                  </Link>

                  <div className="mt-0.5 px-3 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-start gap-2 relative z-10 overflow-hidden w-full">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="text-[7px] font-black uppercase tracking-widest text-emerald-400 leading-relaxed whitespace-normal break-words w-full">
                      INCLUDES FULL COMMERCIAL RIGHTS LICENSE AND 100% IP-SAFE METADATA CLEANUP
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* AUTH SYSTEM (Desktop >= 1024px) */}
          {user ? (
            <div
              ref={accountMenuRef}
              onMouseEnter={handleAccountMouseEnter}
              onMouseLeave={handleAccountMouseLeave}
              className="relative z-[70] hidden lg:flex items-center gap-2 lg:border-l lg:border-white/15 lg:pl-3 shrink-0"
            >
              <button
                type="button"
                aria-expanded={isAccountMenuOpen}
                aria-haspopup="menu"
                data-testid="v8-navbar-account-btn"
                onMouseDown={(e) => e.stopPropagation()}
                onClick={handleAccountToggleClick}
                className="min-h-[42px] flex items-center gap-2 px-3.5 2xl:px-4 py-2 rounded-full bg-[#0b0e15]/95 hover:bg-[#141925] border-2 border-white/20 hover:border-amber-400/60 text-zinc-100 hover:text-white transition-all shadow-[0_4px_14px_rgba(0,0,0,0.5)] cursor-pointer whitespace-nowrap backdrop-blur-md"
              >
                {userCredits?.trialClaimed === false && !isAdmin ? (
                  <>
                    <Gift className="w-4 h-4 text-fuchsia-400 animate-pulse shrink-0" />
                    <span className="font-black text-[10px] 2xl:text-[11px] tracking-widest uppercase">CLAIM TRIAL</span>
                  </>
                ) : (
                  <>
                    {user.photoURL ? (
                      <img src={user.photoURL} alt="User Avatar" className="w-5 h-5 rounded-full object-cover border border-white/25 shrink-0" referrerPolicy="no-referrer" />
                    ) : (
                      <Zap className="w-4 h-4 text-emerald-400 animate-pulse shrink-0" />
                    )}
                    <span className="font-black text-[10px] 2xl:text-[11px] tracking-widest uppercase">{isAdmin ? 'ADMIN' : 'ACCOUNT'}</span>
                  </>
                )}
                <ChevronDown className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 shrink-0 ${isAccountMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              <div
                role="menu"
                onMouseEnter={handleAccountMouseEnter}
                onMouseDown={(e) => e.stopPropagation()}
                className={`absolute top-full right-0 pt-2 transition-all duration-200 z-[9999] ${
                  isAccountMenuOpen
                    ? 'pointer-events-auto opacity-100 translate-y-0 visible'
                    : 'pointer-events-none opacity-0 translate-y-2 invisible'
                }`}
              >
                <div className="bg-black/95 backdrop-blur-2xl border border-white/10 border-t-emerald-500 rounded-2xl p-4 w-64 shadow-2xl flex flex-col gap-2 relative overflow-hidden">
                  <div className="text-left border-b border-white/10 pb-2 mb-0.5">
                    <p className="text-[11px] font-black text-white truncate">{user.displayName || 'V10 Account'}</p>
                    <p className="text-[10px] font-medium text-zinc-400 truncate normal-case">{user.email}</p>
                  </div>

                  <Link
                    to="/my-vault"
                    onClick={() => setIsAccountMenuOpen(false)}
                    className="flex items-center justify-between gap-2 bg-gradient-to-r from-amber-500/20 via-amber-400/15 to-emerald-500/15 hover:from-amber-400 hover:to-amber-300 border border-amber-400/50 px-3 py-2.5 rounded-xl text-amber-200 hover:text-black transition-all shadow-sm"
                  >
                    <span className="font-black text-[10px] uppercase tracking-widest flex items-center gap-2">
                      <FolderOpen className="w-3.5 h-3.5 shrink-0" /> MY VAULT (PURCHASES)
                    </span>
                  </Link>

                  {canManualSyncHermes && (
                    <button
                      type="button"
                      onClick={handleManualHermesSync}
                      disabled={isHermesScanning}
                      className="w-full flex items-center justify-between gap-2 bg-emerald-500/15 hover:bg-emerald-400 border border-emerald-400/60 px-3 py-2.5 rounded-xl text-emerald-200 hover:text-black transition-all cursor-pointer disabled:opacity-60"
                    >
                      <span className="font-black text-[10px] uppercase tracking-wider flex items-center gap-2">
                        <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${isHermesScanning ? 'animate-spin' : ''}`} />
                        {isHermesScanning ? 'HERMES SYNCING...' : 'UPDATE HERMES OFFER'}
                      </span>
                      <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-black/50 text-emerald-300">
                        72H
                      </span>
                    </button>
                  )}

                  {userCredits?.trialClaimed === false && !isAdmin && (
                    <div className="mb-2 border-b border-white/10 pb-3">
                      <p className="text-zinc-400 text-[10px] font-bold mb-2">Unlock the Master Engines for free.</p>
                      <button type="button" onClick={handleClaimTrial} className="w-full bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white font-black uppercase text-[11px] py-3 rounded-xl hover:scale-[1.02] transition-all shadow-[0_0_15px_rgba(168,85,247,0.5)]">
                        CLAIM 11 CREDITS NOW
                      </button>
                    </div>
                  )}

                  <div className="text-left border-b border-white/10 pb-2 mb-1">
                    <h4 className="text-zinc-400 font-bold uppercase tracking-widest text-[10px]">Processing Power</h4>
                  </div>

                  <Link to="/v8-standard-16mp" className="flex items-center justify-between bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 px-3 py-2 rounded-xl transition-all">
                    <span className="text-blue-400 font-black text-[10px] uppercase flex items-center gap-2"><ImageIcon className="w-3.5 h-3.5 shrink-0" /> 16MP Standard</span>
                    <span className="text-white font-black text-[11px] drop-shadow-md">{isAdmin ? '∞' : userCredits.credits_16mp}</span>
                  </Link>

                  <Link to="/master-33mp" className="flex items-center justify-between bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/30 px-3 py-2 rounded-xl transition-all mt-1">
                    <span className="text-yellow-400 font-black text-[10px] uppercase flex items-center gap-2"><Cpu className="w-3.5 h-3.5 shrink-0" /> 33.2MP Master</span>
                    <span className="text-white font-black text-[11px] drop-shadow-md">{isAdmin ? '∞' : userCredits.credits_33mp}</span>
                  </Link>

                  <Link to="/master-45mp" className="flex items-center justify-between bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 px-3 py-2 rounded-xl transition-all mt-1">
                    <span className="text-amber-400 font-black text-[10px] uppercase flex items-center gap-2"><Zap className="w-3.5 h-3.5 shrink-0" /> 45.1MP Extreme</span>
                    <span className="text-white font-black text-[11px] drop-shadow-md">{isAdmin ? '∞' : userCredits.credits_45mp}</span>
                  </Link>

                  <Link to="/master-60mp" className="flex items-center justify-between bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 px-3 py-2 rounded-xl transition-all mt-1">
                    <span className="text-rose-400 font-black text-[10px] uppercase flex items-center gap-2"><Cpu className="w-3.5 h-3.5 shrink-0" /> 60MP Extreme</span>
                    <span className="text-white font-black text-[11px] drop-shadow-md">{isAdmin ? '∞' : '0'}</span>
                  </Link>

                  {(isAdmin || isVIP) && (
                    <>
                      <div className="text-left border-b border-white/10 pb-2 mt-2 mb-1">
                        <h4 className="text-zinc-400 font-bold uppercase tracking-widest text-[10px]">Portal Access</h4>
                      </div>
                      {isAdmin && (
                        <>
                          <Link to="/admin" className="flex items-center gap-3 px-3 py-2 hover:bg-white/5 rounded-xl text-red-400 transition-all">
                            <Settings className="w-3.5 h-3.5 shrink-0" /> <span className="font-black text-[10px] uppercase tracking-widest">CMS DB</span>
                          </Link>
                          <Link to="/dashboard" className="flex items-center gap-3 px-3 py-2 hover:bg-white/5 rounded-xl text-yellow-400 transition-all mt-1">
                            <ShieldAlert className="w-3.5 h-3.5 shrink-0" /> <span className="font-black text-[10px] uppercase tracking-widest">DASHBOARD</span>
                          </Link>
                        </>
                      )}
                      {isVIP && (
                        <Link to="/trezor" className="flex items-center gap-3 px-3 py-2 hover:bg-white/5 rounded-xl text-orange-400 transition-all mt-1">
                          <Lock className="w-3.5 h-3.5 shrink-0" /> <span className="font-black text-[10px] uppercase tracking-widest">VAULT</span>
                        </Link>
                      )}
                    </>
                  )}

                  <div className="mt-2 pt-2 border-t border-white/10">
                    <button
                      type="button"
                      data-testid="v8-navbar-logout-btn"
                      disabled={authBusy === 'logout'}
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={handleLogout}
                      className="w-full flex items-center justify-center gap-2 py-2.5 bg-red-500/15 hover:bg-red-500/30 text-red-400 hover:text-red-200 rounded-xl transition-all cursor-pointer disabled:opacity-60"
                    >
                      {authBusy === 'logout' ? <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" /> : <LogOut className="w-3.5 h-3.5 shrink-0" />}
                      <span className="font-black text-[10px] uppercase tracking-widest">{authBusy === 'logout' ? 'Signing Out...' : 'Sign Out'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative z-[70] hidden lg:block border-l border-white/15 pl-3 shrink-0">
              <button
                type="button"
                data-testid="v8-navbar-login-btn"
                disabled={authBusy === 'login'}
                onClick={handleLogin}
                className="min-h-[42px] flex items-center gap-2 bg-[#0b0e15]/95 px-3.5 2xl:px-4 py-2 rounded-full text-zinc-100 shadow-[0_4px_14px_rgba(0,0,0,0.5)] hover:bg-[#141925] hover:border-amber-400/60 hover:text-white transition-all border-2 border-white/20 backdrop-blur-md cursor-pointer whitespace-nowrap text-[10px] 2xl:text-[11px] font-black uppercase tracking-wider 2xl:tracking-widest shrink-0 disabled:opacity-60"
              >
                {authBusy === 'login' ? (
                  <Loader2 className="w-4 h-4 text-amber-400 animate-spin shrink-0" />
                ) : (
                  <User className="w-4 h-4 text-amber-400/90 shrink-0" />
                )}
                <span>{authBusy === 'login' ? 'CONNECTING...' : 'LOGIN'}</span>
              </button>
            </div>
          )}

          {/* MOBILE FAR-RIGHT COMPACT PILL + HAMBURGER (< 1024px) */}
          <div className="relative z-[1002] ml-auto flex items-center gap-2 lg:hidden shrink-0">
            <Link
              to={CLOUD_SAAS_5IN1_ROUTE}
              data-testid="v8-mobile-top-cloud-saas-5in1-btn"
              onClick={handleMobileLinkClick}
              className={`flex items-center gap-1.5 min-h-[42px] px-2.5 sm:px-3 py-1.5 rounded-xl border-2 font-black text-[10px] sm:text-[11px] uppercase tracking-wide whitespace-nowrap transition-all ${
                isOnCloudSaas5in1
                  ? 'bg-gradient-to-r from-amber-300 to-emerald-300 border-white text-slate-950'
                  : 'bg-[#141108]/95 border-amber-400/90 text-amber-200 shadow-[0_0_16px_rgba(245,158,11,0.35)]'
              }`}
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span>5-in-1 SaaS</span>
              <span className="px-1.5 py-0.5 rounded bg-amber-300 text-slate-950 text-[9px] font-black leading-none">
                $549
              </span>
            </Link>

            <button
              type="button"
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMobileMenuOpen}
              aria-controls="v8-mobile-navigation"
              onClick={() => { setIsMobileMenuOpen((previous) => !previous); if (!isMobileMenuOpen) trackV8Action('mobile_menu_opened'); }}
              className="flex min-h-[46px] min-w-[46px] h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-orange-300/70 bg-orange-600 text-white shadow-[0_0_22px_rgba(249,115,22,0.55)] ring-1 ring-orange-500/30 transition-all hover:bg-orange-500 active:scale-95"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* =================================================================== */}
        {/* ROW 2 — POVEĆAN DOCK: 5-IN-1 CLOUD SAAS, VIDEO ADS & MOCKUPS | UI/UX, 60FPS & 30 APPS */}
        {/* =================================================================== */}
        <div className="relative z-[40] hidden lg:flex w-full justify-center border-t border-white/[0.12] py-2.5 xl:py-3 px-2.5 xl:px-4">
          <div className="mx-auto w-fit max-w-full flex items-center justify-center gap-1.5 xl:gap-2.5 2xl:gap-3.5 px-2.5 xl:px-4 2xl:px-5 py-1.5 xl:py-2 rounded-full bg-black/70 border border-white/15 backdrop-blur-md shadow-[0_8px_28px_rgba(0,0,0,0.55)] font-black uppercase">
            {/* PRVA STAVKA SKROZ LEVO: 5-IN-1 CLOUD SAAS ($549 / NEW) */}
            <Link
              to={CLOUD_SAAS_5IN1_ROUTE}
              data-testid="v8-navbar-cloud-saas-5in1-btn"
              onClick={() => {
                trackV8Action('navbar_row2_cloud_saas_5in1_clicked');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`shrink-0 min-h-[40px] flex items-center gap-1.5 xl:gap-2 px-2.5 xl:px-3.5 2xl:px-4 py-2 rounded-full border-2 font-black text-[9.5px] xl:text-[10.5px] 2xl:text-[11.5px] uppercase tracking-wider whitespace-nowrap transition-all duration-200 cursor-pointer ${
                isOnCloudSaas5in1
                  ? 'bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-300 border-white text-slate-950 shadow-[0_0_28px_rgba(245,158,11,0.85)] scale-[1.03]'
                  : 'bg-gradient-to-r from-[#191408] via-[#0e1b1a] to-[#1a1306] border-amber-400 text-amber-100 hover:from-amber-300 hover:via-yellow-200 hover:to-emerald-300 hover:text-slate-950 hover:border-white hover:scale-105 shadow-[0_0_22px_rgba(245,158,11,0.42)]'
              }`}
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <Cloud className={`w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0 ${isOnCloudSaas5in1 ? 'text-slate-950' : 'text-amber-300'}`} />
              <span>5-in-1 Cloud SaaS</span>
              <span
                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[8.5px] xl:text-[9px] font-black leading-none ${
                  isOnCloudSaas5in1
                    ? 'bg-slate-950 text-amber-300'
                    : 'bg-gradient-to-r from-amber-300 to-emerald-300 text-slate-950'
                }`}
              >
                NEW · $549
              </span>
            </Link>

            {/* LEVA STRANA: VIDEO ADS + SAAS MOCKUPS */}
            <button
              type="button"
              onClick={goToVideoAds}
              className={`shrink-0 min-h-[40px] flex items-center gap-1.5 xl:gap-2 px-2.5 xl:px-3.5 2xl:px-4 py-2 rounded-full border-2 font-black hover:scale-105 active:scale-95 transition-all whitespace-nowrap cursor-pointer text-[9.5px] xl:text-[10.5px] 2xl:text-[11.5px] tracking-wider ${
                isOnVideoAds
                  ? 'bg-gradient-to-r from-fuchsia-400 via-amber-300 to-fuchsia-400 border-white text-black shadow-[0_0_22px_rgba(217,70,239,0.75)]'
                  : 'bg-gradient-to-r from-fuchsia-600 via-purple-600 to-indigo-600 border-fuchsia-300/80 text-white hover:brightness-110 shadow-[0_0_16px_rgba(192,38,211,0.45)]'
              }`}
            >
              <Clapperboard className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
              <span>VIDEO ADS</span>
            </button>

            <Link
              to="/standard-mockup"
              onClick={() => window.scrollTo(0, 0)}
              className={`shrink-0 min-h-[40px] flex items-center gap-1.5 xl:gap-2 px-2.5 xl:px-3.5 2xl:px-4 py-2 rounded-full border-2 font-black hover:scale-105 transition-all whitespace-nowrap cursor-pointer text-[9.5px] xl:text-[10.5px] 2xl:text-[11.5px] tracking-wider ${
                isOnMockups
                  ? 'bg-orange-400 border-white text-black shadow-[0_0_22px_rgba(249,115,22,0.7)]'
                  : 'bg-orange-500 border-orange-300/90 text-white hover:bg-orange-400 shadow-[0_0_16px_rgba(249,115,22,0.45)]'
              }`}
            >
              <MonitorPlay className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
              <span>SAAS MOCKUPS</span>
            </Link>

            {/* CENTRAL SYMMETRY SEPARATOR */}
            <span
              aria-hidden="true"
              className="h-5 w-px bg-gradient-to-b from-transparent via-amber-400/80 to-transparent shrink-0"
            />

            {/* DESNA STRANA: UI/UX DESIGN + 60FPS SHOWCASES + B2B SAAS 30 STRANICA */}
            <Link
              to={uiUxDesignTarget}
              onClick={() => window.scrollTo(0, 0)}
              className={`shrink-0 min-h-[40px] flex items-center gap-1.5 xl:gap-2 px-2.5 xl:px-3.5 2xl:px-4 py-2 rounded-full border-2 font-black hover:scale-105 transition-all whitespace-nowrap cursor-pointer text-[9.5px] xl:text-[10.5px] 2xl:text-[11.5px] tracking-wider ${
                isOnUiUxDesign
                  ? 'bg-orange-500 border-white text-black shadow-[0_0_22px_rgba(249,115,22,0.7)]'
                  : 'bg-black/90 border-orange-500 text-orange-400 hover:bg-orange-500 hover:text-black shadow-[0_0_14px_rgba(249,115,22,0.35)]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
              <span>UI/UX DESIGN</span>
            </Link>

            <Link
              to="/ui-ux/showcases"
              onClick={() => window.scrollTo(0, 0)}
              className={`shrink-0 min-h-[40px] flex items-center gap-1.5 xl:gap-2 px-2.5 xl:px-3.5 2xl:px-4 py-2 rounded-full border-2 font-black hover:scale-105 transition-all whitespace-nowrap cursor-pointer text-[9.5px] xl:text-[10.5px] 2xl:text-[11.5px] tracking-wider ${
                isOnUiUxShowcases
                  ? 'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 border-white text-black shadow-[0_0_24px_rgba(251,191,36,0.75)]'
                  : 'bg-gradient-to-r from-amber-500/20 via-[#151109] to-orange-500/20 border-amber-400/80 text-amber-200 hover:bg-amber-400 hover:text-black shadow-[0_0_16px_rgba(245,158,11,0.3)]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
              <span>60FPS SHOWCASES</span>
              <span
                className={`shrink-0 rounded-full px-1.5 xl:px-2 py-0.5 text-[8.5px] font-black leading-none ${
                  isOnUiUxShowcases ? 'bg-black text-emerald-300' : 'bg-emerald-400 text-black'
                }`}
              >
                LIVE
              </span>
            </Link>

            {/* DUGME ZA POSEBNU STRANICU OVIH 30 WHITE-LABEL B2B SAAS APLIKACIJA (/b2b-saas-30) */}
            <Link
              to={B2B_SAAS_SUITE_ROUTE}
              data-testid="v8-navbar-b2b-saas-btn"
              onClick={() => window.scrollTo(0, 0)}
              className={`shrink-0 min-h-[40px] flex items-center gap-1.5 xl:gap-2 px-2.5 xl:px-3.5 2xl:px-4 py-2 rounded-full border-2 font-black hover:scale-105 transition-all whitespace-nowrap cursor-pointer text-[9.5px] xl:text-[10.5px] 2xl:text-[11.5px] tracking-wider ${
                isOnB2bSaasSuite
                  ? 'bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300 border-white text-black shadow-[0_0_26px_rgba(16,185,129,0.85)] scale-105'
                  : 'bg-gradient-to-r from-emerald-600/90 via-teal-600/90 to-emerald-500/90 border-emerald-200/90 text-white hover:from-emerald-400 hover:to-amber-300 hover:text-black shadow-[0_0_20px_rgba(16,185,129,0.45)]'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
              <span>B2B SAAS APPS</span>
              <span
                className={`shrink-0 rounded-full px-1.5 xl:px-2 py-0.5 text-[8.5px] xl:text-[9.5px] font-black leading-none ${
                  isOnB2bSaasSuite ? 'bg-black text-emerald-300' : 'bg-amber-300 text-black'
                }`}
              >
                {syncedB2bAppsCount} WL
              </span>
            </Link>
          </div>
        </div>
      </nav>

      {/* VISIBLE AUTH ERROR BANNER (NEVER SILENT ON LOGIN/LOGOUT FAILURE) */}
      {authError && (
        <div
          role="alert"
          data-testid="v8-navbar-auth-error"
          className="mx-auto max-w-4xl px-3 pt-2"
        >
          <div className="flex items-start justify-between gap-3 rounded-2xl bg-red-950/95 border border-red-500/70 px-4 py-3 text-red-100 shadow-[0_14px_40px_rgba(0,0,0,0.75)] backdrop-blur-xl">
            <div className="flex items-start gap-2.5 min-w-0">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <p className="text-xs font-semibold leading-relaxed text-left">{authError}</p>
            </div>
            <button
              type="button"
              aria-label="Dismiss auth error"
              onClick={() => setAuthError('')}
              className="p-1 rounded-lg hover:bg-red-500/20 text-red-200 hover:text-white shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* MOBILNI MENI — IDENTICAL ROUTE STRUCTURE (ZERO SHOWROOM) */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            id="v8-mobile-navigation"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed inset-0 z-[99999] flex h-[100dvh] w-[100dvw] max-w-[100dvw] touch-pan-y flex-col overflow-y-auto overflow-x-hidden overscroll-contain bg-[#060911]/98 backdrop-blur-3xl"
          >
            {/* Sticky Drawer Header */}
            <div className="sticky top-0 z-20 flex w-full max-w-full shrink-0 items-center justify-between gap-3 border-b border-amber-400/25 bg-[#060911]/98 px-4 py-4 backdrop-blur-3xl">
              <Link to="/" onClick={handleMobileLinkClick} className="flex items-center gap-2.5 min-w-0">
                <img src={data.logoUrl} className="h-9 object-contain shrink-0" alt="AI Tools Pro Smart" />
                <div className="flex flex-col leading-none min-w-0">
                  <span className="font-black uppercase tracking-[0.1em] text-blue-400 italic text-[12px] truncate">AI TOOLS PRO SMART</span>
                  <span className="font-bold uppercase tracking-[0.14em] text-amber-400 text-[10px] mt-0.5 truncate">V10 NAVIGATION</span>
                </div>
              </Link>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex min-h-[44px] min-w-[44px] h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-amber-400/45 bg-zinc-900 text-amber-300 transition-all hover:bg-zinc-800 hover:text-white active:scale-95"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex w-full max-w-full min-w-0 flex-col gap-3.5 overflow-x-hidden px-4 py-5 pb-[calc(5rem+env(safe-area-inset-bottom))]">

              {/* ROW 1 EQUIVALENT ITEMS */}
              <div className="flex flex-col gap-2.5 w-full min-w-0">
                {/* 0. NEW 5-IN-1 AGENCY CLOUD SAAS SUITE */}
                <Link
                  to={CLOUD_SAAS_5IN1_ROUTE}
                  data-testid="v8-mobile-cloud-saas-5in1-btn"
                  onClick={handleMobileLinkClick}
                  className={`flex items-center justify-between gap-3 min-h-[56px] px-4 py-3.5 rounded-2xl border-2 active:scale-[0.98] transition-all w-full min-w-0 ${
                    isOnCloudSaas5in1
                      ? 'bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-300 border-white text-slate-950 shadow-[0_0_26px_rgba(245,158,11,0.55)]'
                      : 'bg-gradient-to-r from-[#1a1408] via-[#0e1b1a] to-[#1a1306] border-amber-400/90 text-white shadow-[0_0_22px_rgba(245,158,11,0.3)]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className={`p-2 rounded-xl shrink-0 ${isOnCloudSaas5in1 ? 'bg-black/15 text-slate-950' : 'bg-amber-400/20 text-amber-300 border border-amber-400/40'}`}>
                      <Cloud className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col min-w-0 text-left">
                      <span className={`text-[14px] font-black uppercase tracking-wider truncate ${isOnCloudSaas5in1 ? 'text-slate-950' : 'text-white'}`}>
                        5-in-1 Cloud SaaS
                      </span>
                      <span className={`text-[12px] font-medium truncate ${isOnCloudSaas5in1 ? 'text-slate-900' : 'text-emerald-300'}`}>
                        White-Label Agency Cloud OS Suite ($149–$549)
                      </span>
                    </div>
                  </div>
                  <span className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black uppercase ${
                    isOnCloudSaas5in1 ? 'bg-slate-950 text-amber-300' : 'bg-gradient-to-r from-amber-300 to-emerald-300 text-slate-950'
                  }`}>
                    NEW · $549
                  </span>
                </Link>

                {/* 1. HOME */}
                <Link
                  to="/"
                  onClick={() => { if (typeof handleHomeClick === 'function') handleHomeClick(); handleMobileLinkClick(); }}
                  className={`flex items-center gap-3.5 min-h-[52px] px-4 py-3 rounded-2xl border active:scale-[0.98] transition-all w-full min-w-0 ${
                    isOnHome
                      ? 'bg-emerald-900/45 border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.28)]'
                      : 'bg-emerald-950/30 border-emerald-500/45 hover:border-emerald-400'
                  }`}
                >
                  <div className="bg-emerald-500/20 border border-emerald-400/40 p-2 rounded-xl shrink-0">
                    <Globe className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1 text-left">
                    <span className="text-[14px] font-black uppercase tracking-wider text-white truncate">Home</span>
                    <span className="text-[12px] font-medium text-emerald-300/85 truncate">Visionary Factory V10</span>
                  </div>
                </Link>

                {/* 2. TURNKEY KITS */}
                <Link
                  to="/turnkey-kits"
                  onClick={handleMobileLinkClick}
                  className={`flex items-center gap-3.5 min-h-[52px] px-4 py-3 rounded-2xl border-2 active:scale-[0.98] transition-all w-full min-w-0 ${
                    isOnTurnkey
                      ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-400 border-white text-black shadow-[0_0_22px_rgba(251,191,36,0.45)]'
                      : 'bg-amber-950/30 border-amber-400/60 text-white'
                  }`}
                >
                  <div className={`p-2 rounded-xl shrink-0 ${isOnTurnkey ? 'bg-black/15 text-black' : 'bg-amber-500/20 text-amber-300 border border-amber-400/40'}`}>
                    <Crown className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1 text-left">
                    <span className={`text-[14px] font-black uppercase tracking-wider truncate ${isOnTurnkey ? 'text-black' : 'text-white'}`}>
                      Turnkey Kits
                    </span>
                    <span className={`text-[12px] font-medium truncate ${isOnTurnkey ? 'text-black/80' : 'text-amber-200/80'}`}>
                      Enterprise SaaS &amp; 150MP Rebranding Systems
                    </span>
                  </div>
                </Link>

                {/* 3. AI WORKFLOWS 29 */}
                <Link
                  to="/ai-workflows"
                  onClick={handleMobileLinkClick}
                  className={`flex items-center gap-3.5 min-h-[52px] px-4 py-3 rounded-2xl border-2 active:scale-[0.98] transition-all w-full min-w-0 ${
                    isOnAiWorkflows
                      ? 'bg-cyan-400 border-white text-black shadow-[0_0_22px_rgba(34,211,238,0.45)]'
                      : 'bg-cyan-950/40 border-cyan-400/65 text-white'
                  }`}
                >
                  <div className={`p-2 rounded-xl shrink-0 ${isOnAiWorkflows ? 'bg-black/15 text-black' : 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/35'}`}>
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1 text-left">
                    <span className={`text-[14px] font-black uppercase tracking-wider truncate ${isOnAiWorkflows ? 'text-black' : 'text-white'}`}>
                      AI Workflows
                    </span>
                    <span className={`text-[12px] font-medium truncate ${isOnAiWorkflows ? 'text-black/80' : 'text-cyan-200/85'}`}>
                      29 Autonomous n8n Business Workflows
                    </span>
                  </div>
                  <span className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black ${isOnAiWorkflows ? 'bg-black text-cyan-300' : 'bg-cyan-400 text-black'}`}>
                    29
                  </span>
                </Link>

                {/* 4. HERMES AGENTS 15 */}
                <Link
                  to="/hermes-agents"
                  onClick={handleMobileLinkClick}
                  className={`flex items-center gap-3.5 min-h-[52px] px-4 py-3 rounded-2xl border-2 active:scale-[0.98] transition-all w-full min-w-0 ${
                    isOnHermesAgents
                      ? 'bg-amber-300 border-white text-black shadow-[0_0_22px_rgba(251,191,36,0.45)]'
                      : 'bg-[#1a1306]/75 border-[#D4AF37]/70 text-white'
                  }`}
                >
                  <div className={`p-2 rounded-xl shrink-0 ${isOnHermesAgents ? 'bg-black/15 text-black' : 'bg-[#D4AF37]/20 text-[#F3E5AB] border border-[#D4AF37]/40'}`}>
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1 text-left">
                    <span className={`text-[14px] font-black uppercase tracking-wider truncate ${isOnHermesAgents ? 'text-black' : 'text-white'}`}>
                      Hermes Agents
                    </span>
                    <span className={`text-[12px] font-medium truncate ${isOnHermesAgents ? 'text-black/80' : 'text-amber-200/85'}`}>
                      15 White-Label AI Client Agents
                    </span>
                  </div>
                  <span className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black ${isOnHermesAgents ? 'bg-black text-amber-300' : 'bg-[#F3E5AB] text-black'}`}>
                    15
                  </span>
                </Link>

                {/* 5. ENTERPRISE AI 14 */}
                <Link
                  to="/enterprise-agents"
                  onClick={handleMobileLinkClick}
                  className={`flex items-center gap-3.5 min-h-[52px] px-4 py-3 rounded-2xl border-2 active:scale-[0.98] transition-all w-full min-w-0 ${
                    isOnEnterpriseAgents
                      ? 'bg-indigo-400 border-white text-black shadow-[0_0_22px_rgba(129,140,248,0.45)]'
                      : 'bg-indigo-950/50 border-indigo-400/65 text-white'
                  }`}
                >
                  <div className={`p-2 rounded-xl shrink-0 ${isOnEnterpriseAgents ? 'bg-black/15 text-black' : 'bg-indigo-500/20 text-indigo-300 border border-indigo-400/35'}`}>
                    <Layers className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1 text-left">
                    <span className={`text-[14px] font-black uppercase tracking-wider truncate ${isOnEnterpriseAgents ? 'text-black' : 'text-white'}`}>
                      Enterprise AI
                    </span>
                    <span className={`text-[12px] font-medium truncate ${isOnEnterpriseAgents ? 'text-black/80' : 'text-indigo-200/85'}`}>
                      14 Flagship &amp; Multi-Agent Systems
                    </span>
                  </div>
                  <span className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black ${isOnEnterpriseAgents ? 'bg-black text-indigo-300' : 'bg-indigo-400 text-black'}`}>
                    14
                  </span>
                </Link>

                {/* 6. APPS STUDIO HUB */}
                <AppsDirectNavLink
                  mobile
                  active={isOnApps}
                  count={LIVE_APPS_COUNT}
                  onNavigate={handleMobileLinkClick}
                />

                {/* 7. PDF TRANSLATOR */}
                <Link
                  to="/pdf-translator"
                  data-v8-pdf-translator-link="mobile"
                  onClick={handleMobileLinkClick}
                  className={`flex items-center gap-3.5 min-h-[52px] px-4 py-3 rounded-2xl border-2 active:scale-[0.98] transition-all w-full min-w-0 ${
                    isOnPdfTranslator
                      ? 'bg-teal-400 border-teal-200 text-black shadow-[0_0_24px_rgba(45,212,191,0.55)]'
                      : 'bg-teal-600/90 border-teal-400/80 text-white shadow-[0_0_18px_rgba(20,184,166,0.35)]'
                  }`}
                >
                  <div className={`p-2 rounded-xl shrink-0 ${isOnPdfTranslator ? 'bg-black/15 text-black' : 'bg-white/20 text-white'}`}>
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1 text-left">
                    <span className={`text-[14px] font-black uppercase tracking-wider truncate ${isOnPdfTranslator ? 'text-black' : 'text-white'}`}>
                      PDF Translator
                    </span>
                    <span className={`text-[12px] font-medium truncate ${isOnPdfTranslator ? 'text-black/80' : 'text-teal-100'}`}>
                      160+ Languages · Layout-Locked Neural AI
                    </span>
                  </div>
                  <span className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wider ${
                    isOnPdfTranslator ? 'bg-black text-teal-300' : 'bg-teal-300 text-black'
                  }`}>
                    160+ AI
                  </span>
                </Link>

                {/* 8. PREMIUM STOCK ACCORDION (EXCLUSIVELY VAULT I & VAULT II — NO SHOWROOM) */}
                <div className="flex flex-col gap-2 w-full min-w-0">
                  <button
                    type="button"
                    aria-expanded={isMobileStockOpen}
                    onClick={() => setIsMobileStockOpen((prev) => !prev)}
                    className={`flex items-center justify-between gap-3 min-h-[52px] px-4 py-3 rounded-2xl border-2 active:scale-[0.98] transition-all w-full min-w-0 cursor-pointer text-left ${
                      isMobileStockOpen || isOnStock
                        ? 'bg-blue-600 border-blue-300 shadow-[0_0_22px_rgba(37,99,235,0.45)]'
                        : 'bg-blue-600/90 border-blue-400/80 shadow-[0_0_18px_rgba(37,99,235,0.35)]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <div className="bg-white/20 p-2 rounded-xl shrink-0">
                        <ImageIcon className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[14px] font-black uppercase tracking-wider text-white truncate">Premium Stock</span>
                        <span className="text-[12px] font-medium text-blue-100 truncate">Stock Vault I &amp; Stock Vault II</span>
                      </div>
                    </div>
                    <ChevronDown className={`w-5 h-5 text-white shrink-0 transition-transform duration-300 ${isMobileStockOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isMobileStockOpen && (
                    <div className="flex flex-col gap-2 pl-3 border-l-2 border-blue-400/50 ml-2">
                      <Link to="/stock" onClick={handleMobileLinkClick} className="flex items-center gap-3 min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[#111520] border border-blue-400/40 w-full min-w-0">
                        <Layers className="w-4 h-4 text-blue-400 shrink-0" />
                        <div className="flex flex-col min-w-0">
                          <span className="text-[13px] font-black uppercase text-white truncate">Stock Vault I</span>
                          <span className="text-[12px] text-blue-200/80 truncate">150MP Luxury, Home Tech &amp; 4K</span>
                        </div>
                      </Link>
                      <Link to="/stock-2" onClick={handleMobileLinkClick} className="flex items-center gap-3 min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[#111520] border border-emerald-400/35 w-full min-w-0">
                        <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                        <div className="flex flex-col min-w-0">
                          <span className="text-[13px] font-black uppercase text-white truncate">Stock Vault II</span>
                          <span className="text-[12px] text-zinc-400 truncate">Cinema, 1:1 Macro &amp; Imperial Relics</span>
                        </div>
                      </Link>
                    </div>
                  )}
                </div>

                {/* ROW 2 EQUIVALENT ITEMS (CREATIVE & DESIGN DOCK — ZERO SHOWROOM) */}
                <div className="pt-2 mt-1 border-t border-white/10 flex flex-col gap-2.5">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 px-1">
                    Creative, Mockups &amp; Interactive Portals
                  </span>

                  {/* VIDEO ADS */}
                  <button
                    type="button"
                    onClick={goToVideoAds}
                    className={`flex items-center gap-3.5 min-h-[52px] px-4 py-3 rounded-2xl border-2 active:scale-[0.98] transition-all w-full min-w-0 cursor-pointer text-left ${
                      isOnVideoAds
                        ? 'bg-gradient-to-r from-fuchsia-500 via-purple-500 to-indigo-500 border-white shadow-[0_0_24px_rgba(217,70,239,0.5)]'
                        : 'bg-gradient-to-r from-fuchsia-600/90 via-purple-600/90 to-indigo-600/90 border-fuchsia-300/70 shadow-[0_0_20px_rgba(192,38,211,0.35)]'
                    }`}
                  >
                    <div className="bg-white/20 p-2 rounded-xl shrink-0">
                      <Clapperboard className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="text-[14px] font-black uppercase tracking-wider text-white truncate">Video Ads</span>
                      <span className="text-[12px] font-medium text-fuchsia-100 truncate">4K Hooks &amp; Brand Simulator ($79–$1,490)</span>
                    </div>
                  </button>

                  {/* SAAS MOCKUPS */}
                  <Link
                    to="/standard-mockup"
                    onClick={handleMobileLinkClick}
                    className={`flex items-center gap-3.5 min-h-[52px] px-4 py-3 rounded-2xl border-2 active:scale-[0.98] transition-all w-full min-w-0 ${
                      isOnMockups
                        ? 'bg-orange-500 border-orange-200 shadow-[0_0_22px_rgba(249,115,22,0.5)]'
                        : 'bg-orange-500/90 border-orange-400/80 shadow-[0_0_18px_rgba(249,115,22,0.35)]'
                    }`}
                  >
                    <div className="bg-white/20 p-2 rounded-xl shrink-0">
                      <MonitorPlay className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex flex-col min-w-0 flex-1 text-left">
                      <span className="text-[14px] font-black uppercase tracking-wider text-white truncate">SaaS Mockups</span>
                      <span className="text-[12px] font-medium text-orange-100 truncate">150MP Billboards, Walls &amp; Plaques</span>
                    </div>
                  </Link>

                  {/* UI/UX DESIGN */}
                  <Link
                    to={uiUxDesignTarget}
                    onClick={handleMobileLinkClick}
                    className={`flex items-center gap-3.5 min-h-[52px] px-4 py-3 rounded-2xl border-2 active:scale-[0.98] transition-all w-full min-w-0 ${
                      isOnUiUxDesign
                        ? 'bg-orange-500 border-white text-black shadow-[0_0_20px_rgba(249,115,22,0.45)]'
                        : 'bg-black/90 border-orange-500/75 text-orange-400 shadow-[0_0_14px_rgba(249,115,22,0.22)]'
                    }`}
                  >
                    <div className={`p-2 rounded-xl shrink-0 ${isOnUiUxDesign ? 'bg-black/15 text-black' : 'bg-orange-500/15 border border-orange-500/40 text-orange-400'}`}>
                      <LayoutGrid className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col min-w-0 flex-1 text-left">
                      <span className={`text-[14px] font-black uppercase tracking-wider truncate ${isOnUiUxDesign ? 'text-black' : 'text-orange-400'}`}>
                        UI/UX Design
                      </span>
                      <span className={`text-[12px] font-medium truncate ${isOnUiUxDesign ? 'text-black/80' : 'text-zinc-300'}`}>
                        Ultra Design Kits &amp; 150MP Master Vault
                      </span>
                    </div>
                  </Link>

                  {/* 60FPS SHOWCASES */}
                  <Link
                    to="/ui-ux/showcases"
                    onClick={handleMobileLinkClick}
                    className={`flex items-center justify-between gap-3 min-h-[52px] px-4 py-3 rounded-2xl border-2 active:scale-[0.98] transition-all w-full min-w-0 ${
                      isOnUiUxShowcases
                        ? 'bg-gradient-to-r from-amber-300 to-yellow-300 border-white text-black shadow-[0_0_22px_rgba(251,191,36,0.45)]'
                        : 'bg-[#121622] border-amber-400/55 text-amber-200'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <div className={`p-2 rounded-xl shrink-0 ${isOnUiUxShowcases ? 'bg-black/15 text-black' : 'bg-amber-500/20 text-amber-300 border border-amber-400/35'}`}>
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div className="flex flex-col min-w-0 text-left">
                        <span className={`text-[14px] font-black uppercase tracking-wider truncate ${isOnUiUxShowcases ? 'text-black' : 'text-amber-200'}`}>
                          60FPS Showcases
                        </span>
                        <span className={`text-[12px] font-medium truncate ${isOnUiUxShowcases ? 'text-black/80' : 'text-zinc-300'}`}>
                          22 Live Standalone Luxury Portals
                        </span>
                      </div>
                    </div>
                    <span className={`text-[11px] font-black px-2 py-0.5 rounded uppercase shrink-0 ${
                      isOnUiUxShowcases ? 'bg-black text-emerald-300' : 'bg-emerald-400 text-black'
                    }`}>
                      LIVE
                    </span>
                  </Link>

                  {/* B2B SAAS APPS 30 (/b2b-saas-30) */}
                  <Link
                    to={B2B_SAAS_SUITE_ROUTE}
                    data-testid="v8-mobile-b2b-saas-btn"
                    onClick={handleMobileLinkClick}
                    className={`flex items-center justify-between gap-3 min-h-[54px] px-4 py-3.5 rounded-2xl border-2 active:scale-[0.98] transition-all w-full min-w-0 ${
                      isOnB2bSaasSuite
                        ? 'bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300 border-white text-black shadow-[0_0_24px_rgba(16,185,129,0.55)]'
                        : 'bg-gradient-to-r from-emerald-600/90 via-teal-600/90 to-emerald-500/90 border-emerald-200/90 text-white shadow-[0_0_18px_rgba(16,185,129,0.35)]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <div className={`p-2 rounded-xl shrink-0 ${isOnB2bSaasSuite ? 'bg-black/15 text-black' : 'bg-white/20 text-white'}`}>
                        <Briefcase className="w-5 h-5" />
                      </div>
                      <div className="flex flex-col min-w-0 text-left">
                        <span className={`text-[14px] font-black uppercase tracking-wider truncate ${isOnB2bSaasSuite ? 'text-black' : 'text-white'}`}>
                          B2B SaaS Apps
                        </span>
                        <span className={`text-[12px] font-medium truncate ${isOnB2bSaasSuite ? 'text-black/80' : 'text-emerald-50'}`}>
                          {syncedB2bAppsCount} White-Label Agency OS Packages (.ZIP)
                        </span>
                      </div>
                    </div>
                    <span className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black uppercase ${
                      isOnB2bSaasSuite ? 'bg-black text-emerald-300' : 'bg-amber-300 text-black'
                    }`}>
                      {syncedB2bAppsCount} WL
                    </span>
                  </Link>
                </div>
              </div>

              {/* ACCOUNT / LOGIN SECTION */}
              <div className="pt-2 border-t border-white/10">
                {user ? (
                  <div className="bg-zinc-900/70 border border-white/10 rounded-2xl p-4 flex flex-col gap-3 w-full max-w-full">
                    <div className="flex items-center gap-3 pb-3 border-b border-white/10 min-w-0">
                      {user.photoURL ? (
                        <img src={user.photoURL} alt="Avatar" className="w-10 h-10 rounded-full border border-emerald-500/40 object-cover shrink-0" referrerPolicy="no-referrer" />
                      ) : (
                        <User className="w-9 h-9 text-emerald-400 bg-emerald-500/15 p-2 rounded-full shrink-0" />
                      )}
                      <div className="flex flex-col flex-1 min-w-0 text-left">
                        <h3 className="font-black text-white text-[14px] uppercase tracking-wider truncate">{user.displayName || 'V10 Account'}</h3>
                        <p className="text-[12px] text-zinc-400 font-medium truncate">{user.email}</p>
                      </div>
                    </div>

                    <Link
                      to="/my-vault"
                      onClick={handleMobileLinkClick}
                      className="w-full min-h-[48px] bg-gradient-to-r from-amber-400 to-orange-400 hover:brightness-110 text-slate-950 font-black uppercase text-[13px] tracking-wider py-3 rounded-xl shadow-lg px-3 flex items-center justify-center gap-2"
                    >
                      <FolderOpen className="w-4 h-4 shrink-0" /> My Vault (Purchases)
                    </Link>

                    {userCredits?.trialClaimed === false && !isAdmin && (
                      <button type="button" onClick={handleClaimTrial} className="w-full min-h-[48px] flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white font-black uppercase text-[13px] py-3 rounded-xl shadow-lg px-3">
                        <Gift className="w-4 h-4 shrink-0" /> Claim 11 Free Credits
                      </button>
                    )}

                    <div className="grid w-full min-w-0 grid-cols-2 gap-2.5">
                      <div className="bg-black/50 border border-white/10 rounded-xl p-2.5 flex flex-col items-center justify-center min-w-0">
                        <span className="text-[11px] text-zinc-400 font-bold uppercase tracking-wider">16MP</span>
                        <span className="text-lg font-black text-blue-400">{isAdmin ? '∞' : userCredits.credits_16mp}</span>
                      </div>
                      <div className="bg-black/50 border border-white/10 rounded-xl p-2.5 flex flex-col items-center justify-center min-w-0">
                        <span className="text-[11px] text-zinc-400 font-bold uppercase tracking-wider">33MP</span>
                        <span className="text-lg font-black text-yellow-400">{isAdmin ? '∞' : userCredits.credits_33mp}</span>
                      </div>
                      <div className="bg-black/50 border border-white/10 rounded-xl p-2.5 flex flex-col items-center justify-center min-w-0">
                        <span className="text-[11px] text-zinc-400 font-bold uppercase tracking-wider">45MP</span>
                        <span className="text-lg font-black text-amber-500">{isAdmin ? '∞' : userCredits.credits_45mp}</span>
                      </div>
                      <div className="bg-black/50 border border-white/10 rounded-xl p-2.5 flex flex-col items-center justify-center min-w-0">
                        <span className="text-[11px] text-zinc-400 font-bold uppercase tracking-wider">60MP</span>
                        <span className="text-lg font-black text-rose-500">{isAdmin ? '∞' : '0'}</span>
                      </div>
                    </div>

                    {(isAdmin || isVIP) && (
                      <div className="flex flex-col gap-2 w-full">
                        {isAdmin && (
                          <>
                            <Link to="/admin" onClick={handleMobileLinkClick} className="w-full min-h-[48px] bg-red-950/40 text-red-400 border border-red-500/35 rounded-xl py-3 flex items-center justify-center gap-2 font-black text-[13px] uppercase tracking-wider px-3">
                              <Settings className="w-4 h-4 shrink-0" /> CMS Database
                            </Link>
                            <Link to="/dashboard" onClick={handleMobileLinkClick} className="w-full min-h-[48px] bg-yellow-950/40 text-yellow-400 border border-yellow-500/35 rounded-xl py-3 flex items-center justify-center gap-2 font-black text-[13px] uppercase tracking-wider px-3">
                              <ShieldAlert className="w-4 h-4 shrink-0" /> Admin Dashboard
                            </Link>
                            <button
                              type="button"
                              data-testid="v8-mobile-hermes-sync-btn"
                              onClick={handleManualHermesSync}
                              disabled={isHermesScanning}
                              className="w-full min-h-[48px] bg-emerald-950/50 text-emerald-300 border border-emerald-400/45 rounded-xl py-3 flex items-center justify-center gap-2 font-black text-[13px] uppercase tracking-wider px-3 cursor-pointer disabled:opacity-60"
                            >
                              <RefreshCw className={`w-4 h-4 shrink-0 ${isHermesScanning ? 'animate-spin' : ''}`} />
                              <span>{isHermesScanning ? 'Syncing Hermes...' : 'Update Hermes (72h)'}</span>
                            </button>
                          </>
                        )}
                        {isVIP && (
                          <Link to="/trezor" onClick={handleMobileLinkClick} className="w-full min-h-[48px] bg-orange-950/40 text-orange-400 border border-orange-500/35 rounded-xl py-3 flex items-center justify-center gap-2 font-black text-[13px] uppercase tracking-wider px-3">
                            <Lock className="w-4 h-4 shrink-0" /> Client Vault
                          </Link>
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      data-testid="v8-mobile-logout-btn"
                      disabled={authBusy === 'logout'}
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={handleLogout}
                      className="w-full min-h-[48px] bg-red-600 hover:bg-red-500 text-white font-black text-[13px] uppercase py-3 rounded-xl flex items-center justify-center gap-2 px-3 cursor-pointer disabled:opacity-60"
                    >
                      {authBusy === 'logout' ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : <LogOut className="w-4 h-4 shrink-0" />}
                      <span>{authBusy === 'logout' ? 'Signing Out...' : 'Sign Out'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      disabled={authBusy === 'login'}
                      onClick={handleLogin}
                      className="w-full min-h-[48px] bg-gradient-to-r from-[#1c160b] via-[#14110b] to-[#1c160b] hover:from-[#261e0f] hover:to-[#261e0f] text-amber-100 border border-amber-400/65 rounded-2xl py-3.5 px-4 flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(245,158,11,0.18)] cursor-pointer active:scale-[0.98] transition-all disabled:opacity-60"
                    >
                      {authBusy === 'login' ? (
                        <Loader2 className="w-5 h-5 text-amber-300 animate-spin shrink-0" />
                      ) : (
                        <User className="w-5 h-5 text-amber-300 shrink-0" />
                      )}
                      <span className="font-black text-[14px] uppercase tracking-wider">
                        {authBusy === 'login' ? 'Connecting Google...' : 'Login / Account'}
                      </span>
                    </button>
                    {authError && (
                      <div role="alert" className="rounded-xl bg-red-950/90 border border-red-500/60 px-3.5 py-2.5 text-left text-[12px] font-semibold text-red-100 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                        <span>{authError}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* MOBILE DRAWER FOOTER: VISITS COUNTER + B2B DESK */}
              <div className="pt-3 border-t border-white/10 flex flex-col items-center gap-3 text-center">
                <VisitorCounter inline />
                <a
                  href="mailto:info@aitoolsprosmart.com"
                  className="text-[12px] font-bold text-amber-300/90 hover:text-amber-200 tracking-wide"
                >
                  B2B Desk: info@aitoolsprosmart.com
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <LoginRequiredModal
        isOpen={isAuthModalOpen}
        mode="account"
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleAuthModalSuccess}
      />

    </div>
  );
};
// KRAJ KOMPONENTE: V8Navbar

export default V8Navbar;
// KRAJ FAJLA: src/V8Navbar.jsx
