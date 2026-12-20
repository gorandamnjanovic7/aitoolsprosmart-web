// POČETAK FAJLA: V8Navbar.jsx
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Globe, ChevronDown, Layers, Image as ImageIcon, Zap, Settings,
  ShieldAlert, Lock, LogOut, User, MonitorPlay, Grid3X3, ShieldCheck,
  LayoutGrid, Cpu, Gift, Menu, X, Briefcase, Sparkles, Bot, Clapperboard,
  Crown, Diamond, ShoppingBag, Plane, Anchor, Watch, Glasses, Droplets, Utensils, Building2,
  FileText, Gem, Wand2
} from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';

import { auth, provider, db } from './firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { v8Toast } from './v8Utils';
import * as data from './data';
import navBg from './navbar-bg.webp';

import { trackV8Action } from './utils/analytics';
import { APPS_REGISTRY } from './apps/appsRegistry';
import VisitorCounter from './VisitorCounter';

// ============================================================================
// 10 RAZDVOJENIH HIGH-TICKET TURNKEY BRAND PAKETA (6 LIVE + 4 SOON VAULTS)
// ============================================================================
const TURNKEY_KITS_MENU = [
  {
    title: '10 Luxury 60FPS Restaurants + Hub',
    subtitle: '10 Sunlit Portals • 6 Drone 60FPS + 4 Sliders • Michelin Menus',
    price: '$490 Single / $1,490 10-in-1',
    path: '/web/restaurants/index.html',
    external: true,
    badge: 'LIVE • 10-IN-1',
    icon: Utensils,
    status: 'LIVE'
  },
  {
    title: 'Private Aviation 60FPS Fleet (4 Portals)',
    subtitle: '603 WebP 60FPS Frames • 63 Sunlit Visuals • 3 Jets + Hub',
    price: '$490 Source / $990 Turnkey',
    path: '/web/aviation/index.html',
    external: true,
    badge: 'LIVE • 60FPS',
    icon: Plane,
    status: 'LIVE'
  },
  {
    title: 'Private Aviation Kit',
    subtitle: 'Aero Privé React UI + 60 Jet Files + 3 PSD',
    price: '$349 / $1,490',
    path: '/aviation-charter-kit',
    icon: Plane,
    status: 'LIVE'
  },
  {
    title: 'Superyachts 60FPS Fleet (5 Portals)',
    subtitle: '1,205 WebP 60FPS Frames • 67 Visuals • 5 Yachts',
    price: '$490 Source / $990 Turnkey',
    path: '/web/superyachts/index.html',
    external: true,
    badge: 'LIVE • 60FPS',
    icon: Anchor,
    status: 'LIVE'
  },
  {
    title: 'Superyacht Charter Kit',
    subtitle: 'Mare Privé React UI + 60 Yacht Files + 3 PSD',
    price: '$349 / $1,490',
    path: '/superyacht-charter-kit',
    icon: Anchor,
    status: 'LIVE'
  },
  {
    title: 'Luxury Watches Kit',
    subtitle: 'Zero-G Antigravity UI + 52× 150MP Horology',
    price: '$349 / $1,490',
    path: '/abyss-chronograph',
    icon: Watch,
    status: 'LIVE'
  },
  {
    title: 'Fine Dining & Restaurant',
    subtitle: 'Ignis & Gold Torchlight UI + Menu & Booking',
    price: '$349 / $1,490',
    path: '/ignis-gold-restaurant',
    icon: Utensils,
    status: 'LIVE'
  },
  {
    title: 'Diamonds & High Jewelry',
    subtitle: 'Zero-G Antigravity UI + 50× 150MP + 3 PSD',
    price: '$349 / $1,490',
    path: '/diamonds-kit',
    icon: Diamond,
    status: 'LIVE'
  },
  {
    title: 'Real Estate & Penthouses',
    subtitle: '5 Connected Villa & Penthouse React Portals + 150MP',
    price: '$349 / $1,490',
    path: '/solis-sky-penthouses',
    icon: Building2,
    status: 'LIVE'
  },
  {
    title: 'Couture Handbags Kit',
    subtitle: 'Maison Leather UI + 50× 150MP + 3 PSD',
    price: '$349 / $1,490',
    path: '#',
    icon: ShoppingBag,
    status: 'SOON'
  },
  {
    title: 'Designer Eyewear Kit',
    subtitle: 'Optical Flagship UI + 50× 150MP + 3 PSD',
    price: '$349 / $1,490',
    path: '#',
    icon: Glasses,
    status: 'SOON'
  },
  {
    title: 'Clinical Skincare Kit',
    subtitle: 'Cellular Lab UI + 50× 150MP + 3 PSD',
    price: '$349 / $1,490',
    path: '#',
    icon: Droplets,
    status: 'SOON'
  },
  {
    title: 'Haute Perfumery & Beauty',
    subtitle: 'Extrait de Parfum UI + 50× 150MP + 3 PSD',
    price: '$349 / $1,490',
    path: '#',
    icon: Sparkles,
    status: 'SOON'
  }
];

const LIVE_KITS_COUNT = TURNKEY_KITS_MENU.filter((k) => k.status === 'LIVE').length;
const SOON_KITS_COUNT = TURNKEY_KITS_MENU.filter((k) => k.status !== 'LIVE').length;

const LIVE_APPS_COUNT = APPS_REGISTRY.length;

const AppsDirectNavLink = ({ mobile = false, active = false, onNavigate }) => {
  if (mobile) {
    return (
      <Link
        to="/apps"
        data-v8-apps-link="mobile"
        onClick={onNavigate}
        className={`flex items-center gap-3.5 min-h-[48px] px-4 py-3 rounded-2xl active:scale-[0.98] transition-all w-full min-w-0 cursor-pointer border ${
          active
            ? 'bg-[#1c160b] border-amber-300/85 text-amber-100 shadow-[0_0_22px_rgba(245,158,11,0.28)]'
            : 'bg-[#0d1018] border-amber-400/40 text-amber-100 hover:bg-[#16130c] hover:border-amber-300/80 shadow-[0_4px_18px_rgba(0,0,0,0.55)]'
        }`}
      >
        <span className={`p-2 rounded-xl shrink-0 border ${active ? 'bg-amber-400 text-black border-amber-200' : 'bg-amber-400/15 text-amber-300 border-amber-400/35'}`}>
          <Grid3X3 className="w-5 h-5" />
        </span>
        <span className="flex flex-col text-left min-w-0 flex-1">
          <span className="text-[14px] font-black uppercase tracking-wider truncate text-white">
            APPS STUDIO HUB
          </span>
          <span className="text-[12px] font-semibold truncate text-amber-200/80">
            {LIVE_APPS_COUNT} Zero-Server B2B Studios
          </span>
        </span>
        <span
          data-v8-apps-count={LIVE_APPS_COUNT}
          className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-400 text-black"
        >
          {LIVE_APPS_COUNT}
        </span>
      </Link>
    );
  }

  return (
    <Link
      to="/apps"
      data-v8-apps-link="desktop"
      onClick={onNavigate}
      className={`shrink-0 min-w-max flex items-center gap-1 xl:gap-1.5 px-2 xl:px-2.5 2xl:px-3 py-1.5 2xl:py-2 rounded-full border font-black text-[8.5px] xl:text-[9px] 2xl:text-[10px] backdrop-blur-md transition-all duration-200 whitespace-nowrap cursor-pointer ${
        active
          ? 'bg-[#1a140b]/95 border-amber-300/80 text-amber-200 shadow-[0_0_18px_rgba(245,158,11,0.22)]'
          : 'bg-[#12100c]/90 border-amber-400/40 text-amber-100 hover:bg-[#1c170f]/95 hover:border-amber-300/75 hover:text-white shadow-[0_2px_14px_rgba(0,0,0,0.45)]'
      }`}
    >
      <Grid3X3 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
      <span className="shrink-0 whitespace-nowrap tracking-wider 2xl:tracking-widest">APPS</span>
      <span
        data-v8-apps-count={LIVE_APPS_COUNT}
        className={`shrink-0 rounded-full px-1.5 py-0.5 text-[8px] font-black leading-none ${
          active ? 'bg-amber-300 text-black' : 'bg-amber-400/90 text-black'
        }`}
      >
        {LIVE_APPS_COUNT}
      </span>
    </Link>
  );
};

const V8Navbar = ({ handleHomeClick }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  
  const [user, setUser] = useState(null);
  const [isVIPInDB, setIsVIPInDB] = useState(false);
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileHomeOpen, setIsMobileHomeOpen] = useState(false);
  const [isMobileTurnkeyOpen, setIsMobileTurnkeyOpen] = useState(false);
  const [isMobileStockOpen, setIsMobileStockOpen] = useState(false);
  const [isMobileUiUxOpen, setIsMobileUiUxOpen] = useState(false);
  const [userCredits, setUserCredits] = useState({ credits_16mp: 0, credits_33mp: 0, credits_45mp: 0, trialClaimed: true });

  const currentUserEmail = user?.email?.toLowerCase() || "";
  const isAdmin =
    currentUserEmail === "damnjanovicgoran7@gmail.com" ||
    currentUserEmail === "aitoolsprosmart@gmail.com" ||
    currentUserEmail === "info@aitoolsprosmart.com";
  const isVIP = isAdmin || isVIPInDB;
  const isOnHome = location.pathname === '/';
  const isOnTurnkey =
    location.pathname.includes('-kit') ||
    location.pathname === '/abyss-chronograph' ||
    location.pathname === '/ignis-gold-restaurant' ||
    location.pathname === '/solis-sky-penthouses';
  const isOnVideoAds = location.pathname === '/video-ads' || location.pathname === '/motion-ads';
  const isOnAiAgents = location.pathname === '/ai-agents';
  const isOnStock =
    location.pathname === '/stock' ||
    location.pathname === '/stock-2' ||
    location.pathname === '/showroom';
  const isOnMockups = location.pathname === '/standard-mockup';
  const isOnUiUx =
    location.pathname.startsWith('/ui-ux') || location.pathname === '/obsidian-gold';
  const isOnApps = location.pathname === '/apps' || location.pathname.startsWith('/apps/');

  const desktopPillBase =
    'shrink-0 flex items-center gap-1 xl:gap-1.5 px-2 xl:px-2.5 2xl:px-3 py-1.5 2xl:py-2 rounded-full border font-black text-[8.5px] xl:text-[9px] 2xl:text-[10px] uppercase tracking-wide xl:tracking-wider 2xl:tracking-widest backdrop-blur-md transition-all duration-200 whitespace-nowrap cursor-pointer';
  const desktopPillIdle =
    'bg-[#0b0e15]/85 border-white/12 text-zinc-200 hover:bg-[#141925]/95 hover:border-amber-400/50 hover:text-white shadow-[0_2px_12px_rgba(0,0,0,0.45)]';
  const desktopPillActive =
    'bg-[#1a140b]/95 border-amber-400/70 text-amber-200 shadow-[0_0_18px_rgba(245,158,11,0.18)]';

  useEffect(() => {
    let unsubTrial = null;
    const unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (unsubTrial) { unsubTrial(); unsubTrial = null; }
      if (currentUser) {
        setUser(currentUser);
        if (!isAdmin) {
          try {
            const docSnap = await getDoc(doc(db, "vip_users", currentUser.email.toLowerCase()));
            setIsVIPInDB(docSnap.exists());
            unsubTrial = onSnapshot(doc(db, "v8_users", currentUser.uid), (userSnap) => {
              if (userSnap.exists()) setUserCredits(userSnap.data());
            });
          } catch { setIsVIPInDB(false); }
        }
      } else {
        setUser(null); setIsVIPInDB(false); setUserCredits({ credits_16mp: 0, credits_33mp: 0, credits_45mp: 0, trialClaimed: true });
      }
    });
    return () => { unsubAuth(); if (unsubTrial) unsubTrial(); };
  }, [isAdmin]);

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

  const navKey = `${location.pathname}${location.hash}`;
  const [prevNavKey, setPrevNavKey] = useState(navKey);
  if (navKey !== prevNavKey) {
    setPrevNavKey(navKey);
    setIsMobileMenuOpen(false);
    setIsMobileHomeOpen(false);
    setIsMobileTurnkeyOpen(false);
    setIsMobileStockOpen(false);
    setIsMobileUiUxOpen(false);
  }

  useEffect(() => {
    if (!isMobileMenuOpen) return undefined;
    const handleKeyDown = (event) => { if (event.key === 'Escape') setIsMobileMenuOpen(false); };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen]);

  const handleLogout = async () => {
    trackV8Action("user_logout");
    await signOut(auth);
    if(typeof v8Toast !== 'undefined') v8Toast.success("V8 Disconnected.");
    setIsMobileMenuOpen(false); 
    window.location.reload(); 
  };

  const handleLogin = async () => {
    trackV8Action("login_initiated");
    try {
      const result = await signInWithPopup(auth, provider);
      const loggedUser = result.user;
      trackV8Action("login_success");
      if(typeof v8Toast !== 'undefined') v8Toast.success("V8 IGNITED!");
      setIsMobileMenuOpen(false); 

      const userRef = doc(db, "v8_users", loggedUser.uid);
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
          role: "free_trial",
          joinedAt: serverTimestamp()
        };
        await setDoc(userRef, newUserProfile);
        setUserCredits(newUserProfile);
      } else {
        setUserCredits(userSnap.data());
      }
    } catch (err) { console.error("[V8 AUTH ERROR]:", err); }
  };

  const handleClaimTrial = async () => {
    if (!user) return;
    try {
      const userRef = doc(db, "v8_users", user.uid);
      await updateDoc(userRef, { credits_16mp: 5, credits_33mp: 3, credits_45mp: 3, trialClaimed: true });
      trackV8Action("trial_claimed", { email: user.email });
      if(typeof v8Toast !== 'undefined') v8Toast.success("TRIAL UNLOCKED: 11 Premium Credits Added!");
    } catch (error) { console.error("Error claiming trial:", error); }
  };

  const handleMobileLinkClick = () => {
    setIsMobileMenuOpen(false);
    setIsMobileHomeOpen(false);
    setIsMobileTurnkeyOpen(false);
    setIsMobileStockOpen(false);
    setIsMobileUiUxOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLockedKitClick = (title) => {
    if (typeof v8Toast !== 'undefined') {
      v8Toast.success(`${title}: Vault in final 150MP production — coming soon.`);
    }
  };

  const goToVideoAds = () => {
    setIsMobileMenuOpen(false);
    navigate('/video-ads');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="fixed inset-x-0 top-0 z-[1000] w-full max-w-[100vw] pointer-events-auto">
      <nav 
        className={`w-full max-w-[100vw] transition-all duration-500 border-b ${
          scrolled 
          ? 'py-3 md:py-3.5 bg-[#05060a]/85 backdrop-blur-xl border-amber-500/25 shadow-[0_12px_36px_rgba(0,0,0,0.75)]' 
          : 'py-4 md:py-6 bg-black/30 backdrop-blur-md border-white/[0.06] shadow-none'
        }`}
        style={{
          backgroundImage: scrolled 
            ? `linear-gradient(rgba(5, 6, 10, 0.88), rgba(5, 6, 10, 0.88)), url(${navBg})`
            : `linear-gradient(rgba(5, 6, 10, 0.62), rgba(5, 6, 10, 0.48)), url(${navBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'left center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="mx-auto flex w-full max-w-[1640px] min-w-0 items-center justify-between gap-2 px-3 sm:gap-3 sm:px-4 lg:px-4 2xl:px-6">
          
          {/* LOGO */}
          <Link to="/" onClick={() => { if (typeof handleHomeClick === 'function') handleHomeClick(); setIsMobileMenuOpen(false); }} className="relative z-50 group flex min-w-0 max-w-[calc(100%_-_3.5rem)] flex-1 items-center gap-1.5 overflow-hidden pr-1 sm:max-w-[calc(100%_-_3.75rem)] sm:gap-2 lg:max-w-none lg:flex-none lg:shrink-0">
            <img src={data.logoUrl} className={`object-contain transition-all duration-500 shrink-0 ${scrolled ? 'h-8 md:h-9' : 'h-8 md:h-9 2xl:h-10'} animate-pulse group-hover:scale-105`} alt="logo" />
            <div className="flex flex-col justify-center overflow-hidden min-w-0">
              <span className={`font-black uppercase tracking-[0.08em] 2xl:tracking-[0.1em] text-blue-500 italic group-hover:text-orange-500 transition-all duration-500 whitespace-nowrap leading-none ${scrolled ? 'text-[10px] 2xl:text-[11px]' : 'text-[11px] 2xl:text-[12px]'} mb-0.5`}>AI TOOLS</span>
              <span className={`font-black uppercase tracking-[0.08em] 2xl:tracking-[0.1em] text-orange-500 italic group-hover:text-blue-500 transition-all duration-500 whitespace-nowrap leading-none ${scrolled ? 'text-[10px] 2xl:text-[11px]' : 'text-[11px] 2xl:text-[12px]'}`}>PRO SMART</span>
            </div>
          </Link>

          {/* Desktop navigacija — 100% HIDDEN on < 1024px (hidden lg:flex), uniform dark obsidian-gold on >= 1024px */}
          <div className="relative z-50 hidden lg:flex flex-1 max-w-[1160px] mx-auto items-center justify-evenly gap-1 xl:gap-1.5 2xl:gap-2 px-1 2xl:px-3 min-w-0">
            
            {/* HOME DUGME */}
            <div className="relative group shrink-0">
              <Link
                to="/"
                onClick={() => { if (typeof handleHomeClick === 'function') handleHomeClick(); }}
                className={`${desktopPillBase} ${isOnHome ? desktopPillActive : desktopPillIdle}`}
              >
                <Globe className="w-3.5 h-3.5 text-amber-400/90 shrink-0" /> 
                <span>HOME</span>
                <ChevronDown className="w-3 h-3 text-zinc-400 group-hover:text-amber-300 group-hover:rotate-180 transition-transform duration-300 shrink-0" />
              </Link>
              <div className="pointer-events-none group-hover:pointer-events-auto absolute top-full left-0 pt-4 opacity-0 translate-y-4 invisible group-hover:opacity-100 group-hover:translate-y-0 group-hover:visible transition-all duration-300 z-[9999]">
                <div className="bg-black/90 backdrop-blur-2xl border border-white/10 border-t-emerald-500 border-b-emerald-500/30 rounded-2xl p-2 w-64 shadow-[0_30px_60px_rgba(0,0,0,0.9)] flex flex-col gap-1 relative overflow-hidden">
                  <div className="absolute -top-12 -left-12 w-32 h-32 bg-emerald-600/20 rounded-full blur-[40px] pointer-events-none z-0"></div>
                  <Link to="/pdf-translator" className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl hover:bg-white/5 text-zinc-300 hover:text-white transition-all group/item relative z-10 border border-transparent hover:border-sky-500/30">
                    <div className="bg-sky-500/20 p-2 rounded-lg group-hover/item:bg-sky-500/40 transition-colors shrink-0">
                      <FileText className="w-4 h-4 text-sky-400 transition-transform group-hover/item:scale-110" />
                    </div>
                    <div className="flex flex-col text-left overflow-hidden">
                      <span className="text-[11px] font-black uppercase tracking-widest text-white group-hover/item:text-sky-400 transition-all truncate">PDF TRANSLATOR</span>
                      <span className="text-[9px] font-bold text-zinc-500 tracking-wider truncate">160+ Languages · 3p Free</span>
                    </div>
                  </Link>
                  <Link to="/prompt-factory" className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl hover:bg-white/5 text-zinc-300 hover:text-white transition-all group/item relative z-10 border border-transparent hover:border-amber-500/30">
                    <div className="bg-amber-500/20 p-2 rounded-lg group-hover/item:bg-amber-500/40 transition-colors shrink-0">
                      <Wand2 className="w-4 h-4 text-amber-400 transition-transform group-hover/item:scale-110" />
                    </div>
                    <div className="flex flex-col text-left overflow-hidden">
                      <span className="text-[11px] font-black uppercase tracking-widest text-white group-hover/item:text-amber-400 transition-all truncate">PROMPT ENGINES</span>
                      <span className="text-[9px] font-bold text-zinc-500 tracking-wider truncate">Neural Forge &amp; 10X Enhancer</span>
                    </div>
                  </Link>
                  <Link to="/portfolio" className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl hover:bg-white/5 text-zinc-300 hover:text-white transition-all group/item relative z-10 border border-transparent hover:border-emerald-500/30">
                    <div className="bg-emerald-500/20 p-2 rounded-lg group-hover/item:bg-emerald-500/40 transition-colors shadow-[0_0_10px_rgba(16,185,129,0.3)] shrink-0">
                      <Briefcase className="w-4 h-4 text-emerald-400 transition-transform group-hover/item:scale-110" />
                    </div>
                    <div className="flex flex-col text-left overflow-hidden">
                      <span className="text-[11px] font-black uppercase tracking-widest text-white group-hover/item:text-emerald-400 transition-all drop-shadow-md truncate">PORTFOLIO</span>
                      <span className="text-[9px] font-bold text-zinc-500 tracking-wider truncate">V10 Master Gallery</span>
                    </div>
                  </Link>
                </div>
              </div>
            </div>

            {/* TURNKEY KITS */}
            <div className="relative group shrink-0">
              <Link
                to="/aviation-charter-kit"
                onClick={() => window.scrollTo(0, 0)}
                className={`${desktopPillBase} ${
                  isOnTurnkey
                    ? desktopPillActive
                    : 'bg-[#14110b]/90 border-amber-400/45 text-amber-100 hover:bg-[#1e180e]/95 hover:border-amber-300/80 hover:text-white shadow-[0_2px_16px_rgba(0,0,0,0.5)]'
                }`}
              >
                <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>TURNKEY KITS</span>
                <span className="hidden xl:inline-flex bg-amber-400/90 text-black text-[8px] font-black px-1.5 py-0.5 rounded-full uppercase leading-none">
                  {LIVE_KITS_COUNT} LIVE
                </span>
                <ChevronDown className="w-3 h-3 text-amber-300/80 group-hover:text-amber-200 group-hover:rotate-180 transition-transform duration-300 shrink-0" />
              </Link>

              <div className="pointer-events-none group-hover:pointer-events-auto absolute top-full left-0 pt-4 opacity-0 translate-y-4 invisible group-hover:opacity-100 group-hover:translate-y-0 group-hover:visible transition-all duration-300 z-[9999]">
                <div className="bg-[#0b0c10]/95 backdrop-blur-2xl border-2 border-amber-400/70 rounded-2xl p-3 w-[680px] max-h-[82vh] overflow-y-auto shadow-[0_30px_70px_rgba(251,191,36,0.25)] flex flex-col gap-2 relative">
                  <div className="absolute -top-12 -right-12 w-48 h-48 bg-amber-400/20 rounded-full blur-[60px] pointer-events-none z-0"></div>

                  <div className="px-3 py-2 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center justify-between relative z-10">
                    <span className="text-[9px] font-black uppercase tracking-[0.2em] text-amber-300">
                      ✨ {LIVE_KITS_COUNT} Live Flagship Kits + {SOON_KITS_COUNT} Upcoming 150MP Vaults ✨
                    </span>
                    <span className="text-[8px] font-black text-white bg-amber-500 px-2 py-0.5 rounded uppercase shadow">$349 Agency / $1,490 Buyout</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 relative z-10">
                    {TURNKEY_KITS_MENU.map((kit, idx) => {
                      const Icon = kit.icon;
                      const isLive = kit.status === 'LIVE';

                      if (!isLive) {
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleLockedKitClick(kit.title)}
                            className="flex items-start gap-3 px-3.5 py-3 rounded-xl bg-white/[0.02] border border-white/5 opacity-65 hover:opacity-85 transition-all text-left cursor-not-allowed"
                          >
                            <div className="bg-zinc-800 text-zinc-400 p-2.5 rounded-xl shrink-0 mt-0.5 border border-white/10">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="flex flex-col text-left min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="text-[10px] font-black uppercase tracking-wider text-zinc-300 truncate">
                                  {kit.title}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[7px] font-black px-1.5 py-0.5 rounded uppercase shrink-0 bg-amber-500/20 text-amber-300 border border-amber-400/30">
                                  <Lock className="w-2.5 h-2.5" />
                                  {kit.status}
                                </span>
                              </div>
                              <span className="text-[9px] font-medium text-zinc-500 normal-case tracking-normal leading-snug mt-0.5 truncate">
                                {kit.subtitle}
                              </span>
                              <span className="text-[9px] font-black text-zinc-400 mt-1 tracking-wider">
                                {kit.price}
                              </span>
                            </div>
                          </button>
                        );
                      }

                      if (kit.external) {
                        return (
                          <a
                            key={idx}
                            href={kit.path}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-start gap-3 px-3.5 py-3 rounded-xl bg-gradient-to-r from-sky-500/15 via-amber-500/10 to-white/[0.04] hover:from-sky-500/25 hover:via-amber-500/20 border border-sky-400/50 hover:border-amber-400 transition-all group/kit shadow-sm"
                          >
                            <div className="bg-gradient-to-br from-amber-400 to-yellow-500 text-black p-2.5 rounded-xl shrink-0 mt-0.5 shadow-[0_0_12px_rgba(251,191,36,0.4)] group-hover/kit:scale-110 transition-transform">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="flex flex-col text-left min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="text-[10px] font-black uppercase tracking-wider text-amber-200 group-hover/kit:text-white truncate">
                                  {kit.title}
                                </span>
                                <span className="text-[7px] font-black px-1.5 py-0.5 rounded uppercase shrink-0 bg-emerald-400 text-black font-extrabold shadow-[0_0_8px_rgba(52,211,153,0.5)]">
                                  {kit.badge || kit.status}
                                </span>
                              </div>
                              <span className="text-[9px] font-medium text-zinc-300 normal-case tracking-normal leading-snug mt-0.5 truncate">
                                {kit.subtitle}
                              </span>
                              <span className="text-[9px] font-black text-amber-400 mt-1 tracking-wider drop-shadow-[0_0_5px_rgba(251,191,36,0.3)]">
                                {kit.price}
                              </span>
                            </div>
                          </a>
                        );
                      }

                      return (
                        <Link
                          key={idx}
                          to={kit.path}
                          onClick={() => window.scrollTo(0, 0)}
                          className="flex items-start gap-3 px-3.5 py-3 rounded-xl bg-white/[0.04] hover:bg-amber-500/15 border border-white/10 hover:border-amber-400/70 transition-all group/kit shadow-sm"
                        >
                          <div className="bg-gradient-to-br from-amber-400 to-yellow-500 text-black p-2.5 rounded-xl shrink-0 mt-0.5 shadow-[0_0_12px_rgba(251,191,36,0.4)] group-hover/kit:scale-110 transition-transform">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex flex-col text-left min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="text-[10px] font-black uppercase tracking-wider text-amber-200 group-hover/kit:text-white truncate">
                                {kit.title}
                              </span>
                              <span className="text-[7px] font-black px-1.5 py-0.5 rounded uppercase shrink-0 bg-emerald-400 text-black font-extrabold shadow-[0_0_8px_rgba(52,211,153,0.5)]">
                                {kit.badge || kit.status}
                              </span>
                            </div>
                            <span className="text-[9px] font-medium text-zinc-300 normal-case tracking-normal leading-snug mt-0.5 truncate">
                              {kit.subtitle}
                            </span>
                            <span className="text-[9px] font-black text-amber-400 mt-1 tracking-wider drop-shadow-[0_0_5px_rgba(251,191,36,0.3)]">
                              {kit.price}
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* 🔥 VIDEO ADS DUGME — DIREKTAN KLIK SA Z-[80] I NAVIGATE 🔥 */}
            <button
              type="button"
              onClick={goToVideoAds}
              className={`relative z-[80] pointer-events-auto ${desktopPillBase} active:scale-95 ${
                isOnVideoAds ? desktopPillActive : desktopPillIdle
              }`}
            >
              <Clapperboard className="w-3.5 h-3.5 text-amber-400/90 shrink-0" />
              <span>VIDEO ADS</span>
            </button>

            {/* AI AGENTS DUGME */}
            <Link
              to="/ai-agents"
              onClick={() => window.scrollTo(0, 0)}
              className={`${desktopPillBase} ${isOnAiAgents ? desktopPillActive : desktopPillIdle}`}
            >
              <Bot className="w-3.5 h-3.5 text-amber-400/90 shrink-0" />
              <span>AI AGENTS</span>
            </Link>

            {/* PREMIUM STOCK */}
            <div className="relative group shrink-0">
              <button
                type="button"
                className={`${desktopPillBase} ${isOnStock ? desktopPillActive : desktopPillIdle}`}
              >
                <ImageIcon className="w-3.5 h-3.5 text-amber-400/90 shrink-0" /> 
                <span>PREMIUM STOCK</span>
                <ChevronDown className="w-3 h-3 text-zinc-400 group-hover:text-amber-300 group-hover:rotate-180 transition-transform duration-300 shrink-0" />
              </button>
              <div className="pointer-events-none group-hover:pointer-events-auto absolute top-full left-1/2 -translate-x-1/2 pt-4 opacity-0 translate-y-4 invisible group-hover:opacity-100 group-hover:translate-y-0 group-hover:visible transition-all duration-300 z-[9999]">
                <div className="bg-black/85 backdrop-blur-2xl border border-white/10 border-t-blue-500/60 border-b-purple-500/30 rounded-2xl p-2 w-72 shadow-[0_30px_60px_rgba(0,0,0,0.8)] flex flex-col gap-1 relative overflow-hidden">
                  <div className="absolute -top-12 -right-12 w-32 h-32 bg-blue-600/20 rounded-full blur-[40px] pointer-events-none z-0"></div>
                  
                  <Link to="/stock" className="flex items-center gap-4 px-4 py-3.5 rounded-xl hover:bg-white/5 text-zinc-400 hover:text-white transition-all group/item relative z-10 border border-transparent hover:border-blue-500/30">
                    <div className="bg-blue-500/10 p-2 rounded-lg group-hover/item:bg-blue-500/20 transition-colors shrink-0">
                      <Layers className="w-5 h-5 text-blue-400 transition-transform group-hover/item:scale-110" />
                    </div>
                    <div className="flex flex-col text-left overflow-hidden">
                      <span className="text-[11px] font-black uppercase tracking-widest text-white group-hover/item:drop-shadow-[0_0_8px_rgba(59,130,246,0.5)] transition-all truncate">STOCK VAULT I</span>
                      <span className="text-[9px] font-bold text-zinc-500 tracking-wider truncate">150MP Luxury, Home Tech &amp; 4K</span>
                    </div>
                  </Link>

                  <Link to="/stock-2" className="flex items-center gap-4 px-4 py-3.5 rounded-xl hover:bg-emerald-500/10 text-zinc-400 hover:text-white transition-all group/item relative z-10 border border-transparent hover:border-emerald-500/40 mt-0.5">
                    <div className="bg-emerald-500/15 p-2 rounded-lg group-hover/item:bg-emerald-500/30 transition-colors shrink-0">
                      <Sparkles className="w-5 h-5 text-emerald-400 transition-transform group-hover/item:scale-110" />
                    </div>
                    <div className="flex flex-col text-left overflow-hidden">
                      <span className="text-[11px] font-black uppercase tracking-widest text-emerald-200 group-hover/item:text-white transition-all truncate">STOCK VAULT II</span>
                      <span className="text-[9px] font-bold text-zinc-400 tracking-wider truncate">Cinema, 1:1 Macro &amp; Imperial Relics</span>
                    </div>
                  </Link>

                  <button type="button" onClick={goToVideoAds} className="w-full flex items-center gap-4 px-4 py-3.5 rounded-xl hover:bg-fuchsia-500/10 text-zinc-400 hover:text-white transition-all group/item relative z-10 border border-transparent hover:border-fuchsia-500/40 mt-0.5 cursor-pointer text-left">
                    <div className="bg-fuchsia-500/15 p-2 rounded-lg group-hover/item:bg-fuchsia-500/30 transition-colors shrink-0">
                      <Clapperboard className="w-5 h-5 text-fuchsia-400 transition-transform group-hover/item:scale-110" />
                    </div>
                    <div className="flex flex-col text-left overflow-hidden">
                      <span className="text-[11px] font-black uppercase tracking-widest text-fuchsia-200 group-hover/item:text-white transition-all truncate">MOTION &amp; VIDEO ADS</span>
                      <span className="text-[9px] font-bold text-zinc-400 tracking-wider truncate">$199 Vaults • $490 Custom Ad</span>
                    </div>
                  </button>
                  
                  <Link to="/showroom" className="flex items-center gap-4 px-4 py-3.5 rounded-xl hover:bg-white/5 text-zinc-400 hover:text-white transition-all group/item relative z-10 border border-transparent hover:border-purple-500/30 mt-0.5">
                    <div className="bg-purple-500/10 p-2 rounded-lg group-hover/item:bg-purple-500/20 transition-colors shrink-0">
                      <ImageIcon className="w-5 h-5 text-purple-400 transition-transform group-hover/item:scale-110" />
                    </div>
                    <div className="flex flex-col text-left overflow-hidden">
                      <span className="text-[11px] font-black uppercase tracking-widest text-white group-hover/item:drop-shadow-[0_0_8px_rgba(168,85,247,0.5)] transition-all truncate">Showroom</span>
                      <span className="text-[9px] font-bold text-zinc-500 tracking-wider truncate">Visual Gallery</span>
                    </div>
                  </Link>

                  <div className="mt-1 px-3 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-start gap-2 relative z-10 overflow-hidden w-full">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="text-[7px] font-black uppercase tracking-widest text-emerald-400 leading-relaxed whitespace-normal break-words w-full">
                      INCLUDES FULL COMMERCIAL RIGHTS LICENSE AND 100% IP-SAFE METADATA CLEANUP
                    </span>
                  </div>
                </div>
              </div>
            </div>
            {/* B2B SERVISI — u istom objedinjenom redu radi ravnomernog rasporeda */}
            <Link
              to="/standard-mockup"
              onClick={() => window.scrollTo(0, 0)}
              className={`${desktopPillBase} ${isOnMockups ? desktopPillActive : desktopPillIdle}`}
            >
              <MonitorPlay className="w-3.5 h-3.5 text-amber-400/90 shrink-0" />
              <span>SaaS MOCKUPS</span>
            </Link>

            {/* UI/UX DUGME SA PADAJUĆIM MENIJEM */}
            <div className="relative group shrink-0">
              <Link 
                to={isAdmin ? "/ui-ux" : "/ui-ux/vault"} 
                onClick={() => window.scrollTo(0,0)} 
                className={`${desktopPillBase} ${isOnUiUx ? desktopPillActive : desktopPillIdle}`}
              >
                <LayoutGrid className="w-3.5 h-3.5 text-amber-400/90 shrink-0" />
                <span>UI/UX</span>
                <ChevronDown className="w-3 h-3 text-zinc-400 group-hover:text-amber-300 shrink-0 group-hover:rotate-180 transition-transform duration-300" />
              </Link>

              <div className="pointer-events-none group-hover:pointer-events-auto absolute top-full right-0 pt-4 opacity-0 translate-y-4 invisible group-hover:opacity-100 group-hover:translate-y-0 group-hover:visible transition-all duration-300 z-[9999]">
                <div className="bg-black/95 backdrop-blur-2xl border border-white/10 border-t-2 border-t-orange-500 border-b-amber-500/40 rounded-2xl p-2.5 w-72 shadow-[0_30px_60px_rgba(0,0,0,0.9)] flex flex-col gap-1.5 relative overflow-hidden">
                  <div className="absolute -top-12 -right-12 w-32 h-32 bg-orange-500/20 rounded-full blur-[40px] pointer-events-none z-0"></div>

                  <Link
                    to={isAdmin ? "/ui-ux" : "/ui-ux/vault"}
                    onClick={() => window.scrollTo(0, 0)}
                    className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl hover:bg-white/5 text-zinc-300 hover:text-white transition-all group/item relative z-10 border border-transparent hover:border-orange-500/40"
                  >
                    <div className="bg-orange-500/15 p-2 rounded-lg group-hover/item:bg-orange-500/30 transition-colors shrink-0">
                      <LayoutGrid className="w-5 h-5 text-orange-400 transition-transform group-hover/item:scale-110" />
                    </div>
                    <div className="flex flex-col text-left overflow-hidden">
                      <span className="text-[11px] font-black uppercase tracking-widest text-white group-hover/item:text-orange-400 transition-all truncate">
                        UI/UX DESIGN KITS
                      </span>
                      <span className="text-[9px] font-bold text-zinc-500 tracking-wider truncate">
                        Storytelling &amp; Web Systems
                      </span>
                    </div>
                  </Link>

                  <Link
                    to="/ui-ux/showcases"
                    onClick={() => window.scrollTo(0, 0)}
                    className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-transparent hover:from-amber-500/25 hover:via-orange-500/20 text-zinc-200 hover:text-white transition-all group/item relative z-10 border border-amber-500/30 hover:border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.12)]"
                  >
                    <div className="bg-gradient-to-br from-amber-400 to-orange-500 p-2 rounded-lg text-black shadow-[0_0_12px_rgba(251,191,36,0.45)] shrink-0">
                      <Sparkles className="w-5 h-5 transition-transform group-hover/item:scale-110" />
                    </div>
                    <div className="flex flex-col text-left overflow-hidden flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[11px] font-black uppercase tracking-widest text-amber-200 group-hover/item:text-white transition-all truncate">
                          60FPS SHOWCASES
                        </span>
                        <span className="text-[7px] font-black px-1.5 py-0.5 rounded uppercase bg-emerald-400 text-black shrink-0">
                          LIVE
                        </span>
                      </div>
                      <span className="text-[9px] font-bold text-zinc-400 tracking-wider truncate">
                        10 Restaurants, Jets, Yachts, Watches &amp; Villas
                      </span>
                    </div>
                  </Link>

                  <Link
                    to="/obsidian-gold"
                    onClick={() => window.scrollTo(0, 0)}
                    className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37]/15 via-amber-500/10 to-transparent hover:from-[#D4AF37]/25 hover:via-amber-500/20 text-zinc-200 hover:text-white transition-all group/item relative z-10 border border-[#D4AF37]/40 hover:border-[#F3E5AB]"
                  >
                    <div className="bg-gradient-to-br from-[#F3E5AB] to-[#D4AF37] p-2 rounded-lg text-black shadow-[0_0_12px_rgba(212,175,55,0.4)] shrink-0">
                      <Gem className="w-5 h-5 transition-transform group-hover/item:scale-110" />
                    </div>
                    <div className="flex flex-col text-left overflow-hidden flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[11px] font-black uppercase tracking-widest text-[#F3E5AB] group-hover/item:text-white transition-all truncate">
                          OBSIDIAN GOLD VAULT
                        </span>
                        <span className="text-[7px] font-black px-1.5 py-0.5 rounded uppercase bg-[#D4AF37] text-black shrink-0">
                          7,200
                        </span>
                      </div>
                      <span className="text-[9px] font-bold text-zinc-400 tracking-wider truncate">
                        24K Gold Dark-Mode Prompt Vault
                      </span>
                    </div>
                  </Link>
                </div>
              </div>
            </div>

            <AppsDirectNavLink active={isOnApps} onNavigate={() => window.scrollTo(0, 0)} />
          </div>

          {/* AUTH SYSTEM (Desktop >= 1024px only; inside mobile drawer on < 1024px) */}
          {user ? (
             <div className="relative z-50 hidden lg:flex items-center gap-2 lg:border-l lg:border-white/10 lg:pl-2.5 group shrink-0">
                 <button type="button" className="flex items-center gap-1.5 px-2.5 2xl:px-3 py-1.5 2xl:py-2 rounded-full bg-[#0b0e15]/90 hover:bg-[#141925] border border-white/15 hover:border-amber-400/50 text-zinc-200 hover:text-white transition-all shadow-[0_2px_12px_rgba(0,0,0,0.45)] cursor-pointer whitespace-nowrap backdrop-blur-md">
                   {userCredits?.trialClaimed === false && !isAdmin ? (
                     <>
                        <Gift className="w-3.5 h-3.5 text-fuchsia-400 animate-pulse shrink-0" /> 
                        <span className="font-black text-[9px] 2xl:text-[10px] tracking-widest uppercase">CLAIM TRIAL</span>
                     </>
                   ) : (
                     <>
                        {user.photoURL ? (
                           <img src={user.photoURL} alt="User Avatar" className="w-4 h-4 rounded-full object-cover border border-white/20 shrink-0" referrerPolicy="no-referrer" />
                        ) : (
                           <Zap className="w-3.5 h-3.5 text-emerald-400 animate-pulse shrink-0" />
                        )}
                        <span className="font-black text-[9px] 2xl:text-[10px] tracking-widest uppercase">{isAdmin ? 'ADMIN' : 'ACCOUNT'}</span>
                     </>
                   )}
                   <ChevronDown className="w-3 h-3 text-zinc-400 group-hover:rotate-180 transition-transform duration-300 shrink-0" />
                 </button>

                 <div className="pointer-events-none group-hover:pointer-events-auto absolute top-full right-0 pt-4 opacity-0 translate-y-4 invisible group-hover:opacity-100 group-hover:translate-y-0 group-hover:visible transition-all duration-300 z-[9999]">
                   <div className="bg-black/95 backdrop-blur-2xl border border-white/10 border-t-emerald-500 rounded-2xl p-4 w-64 shadow-2xl flex flex-col gap-2 relative overflow-hidden">
                     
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
                        <span className="text-blue-400 font-black text-[10px] uppercase flex items-center gap-2"><ImageIcon className="w-3.5 h-3.5 shrink-0"/> 16MP Standard</span>
                        <span className="text-white font-black text-[11px] drop-shadow-md">{isAdmin ? '∞' : userCredits.credits_16mp}</span>
                     </Link>
                     
                     <Link to="/master-33mp" className="flex items-center justify-between bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/30 px-3 py-2 rounded-xl transition-all mt-1">
                        <span className="text-yellow-400 font-black text-[10px] uppercase flex items-center gap-2"><Cpu className="w-3.5 h-3.5 shrink-0"/> 33.2MP Master</span>
                        <span className="text-white font-black text-[11px] drop-shadow-md">{isAdmin ? '∞' : userCredits.credits_33mp}</span>
                     </Link>

                     <Link to="/master-45mp" className="flex items-center justify-between bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 px-3 py-2 rounded-xl transition-all mt-1">
                        <span className="text-amber-400 font-black text-[10px] uppercase flex items-center gap-2"><Zap className="w-3.5 h-3.5 shrink-0"/> 45.1MP Extreme</span>
                        <span className="text-white font-black text-[11px] drop-shadow-md">{isAdmin ? '∞' : userCredits.credits_45mp}</span>
                     </Link>
                     
                     <Link to="/master-60mp" className="flex items-center justify-between bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 px-3 py-2 rounded-xl transition-all mt-1">
                        <span className="text-rose-400 font-black text-[10px] uppercase flex items-center gap-2"><Cpu className="w-3.5 h-3.5 shrink-0"/> 60MP Extreme</span>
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
                        <button type="button" onClick={handleLogout} className="w-full flex items-center justify-center gap-2 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl transition-all cursor-pointer">
                           <LogOut className="w-3.5 h-3.5 shrink-0" />
                           <span className="font-black text-[10px] uppercase tracking-widest">Sign Out</span>
                        </button>
                     </div>

                   </div>
                 </div>
               </div>
          ) : (
             <div className="relative z-50 hidden lg:block border-l border-white/10 pl-2.5 shrink-0">
               <button type="button" onClick={handleLogin} className="flex items-center gap-1.5 bg-[#0b0e15]/90 px-2.5 2xl:px-3 py-1.5 2xl:py-2 rounded-full text-zinc-200 shadow-[0_2px_12px_rgba(0,0,0,0.45)] hover:bg-[#141925] hover:border-amber-400/50 hover:text-white transition-all border border-white/15 backdrop-blur-md cursor-pointer whitespace-nowrap text-[9px] 2xl:text-[10px] font-black uppercase tracking-wider 2xl:tracking-widest shrink-0">
                 <User className="w-3.5 h-3.5 text-amber-400/90 shrink-0" />
                 <span>LOGIN</span>
               </button>
             </div>
          )}

          {/* HAMBURGER DUGME (strict < 1024px: lg:hidden, min 44x44px tap target, dark obsidian-gold) */}
          <button
            type="button"
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="v8-mobile-navigation"
            onClick={() => { setIsMobileMenuOpen((previous) => !previous); if (!isMobileMenuOpen) trackV8Action("mobile_menu_opened"); }}
            className="relative z-[1002] ml-auto flex min-h-[44px] min-w-[44px] h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/65 bg-[#0d1017]/95 text-amber-300 shadow-[0_4px_20px_rgba(0,0,0,0.65)] transition-all hover:bg-[#171c28] hover:border-amber-300 active:scale-95 sm:h-12 sm:w-12 lg:hidden"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>

        </div>
      </nav>

      {/* MOBILNI MENI — Clean Full-Screen Dark Glassmorphic Drawer */}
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
            <div className="sticky top-0 z-20 flex w-full max-w-full shrink-0 items-center justify-between gap-3 border-b border-amber-400/25 bg-[#060911]/98 px-4 py-3.5 backdrop-blur-3xl">
              <Link to="/" onClick={handleMobileLinkClick} className="flex items-center gap-2.5 min-w-0">
                <img src={data.logoUrl} className="h-8 object-contain shrink-0" alt="AI Tools Pro Smart" />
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

              {/* ALL 8 CATEGORIES AS FULL-WIDTH DARK-GOLD BUTTONS (w-full min-h-[48px]) */}
              <div className="flex flex-col gap-2.5 w-full min-w-0">
                {/* 1. HOME + SUB-LINKS ACCORDION */}
                <div className="flex flex-col gap-2 w-full min-w-0">
                  <button
                    type="button"
                    aria-expanded={isMobileHomeOpen}
                    onClick={() => setIsMobileHomeOpen((prev) => !prev)}
                    className={`flex items-center justify-between gap-3 min-h-[48px] px-4 py-3 rounded-2xl border active:scale-[0.98] transition-all w-full min-w-0 cursor-pointer text-left ${
                      isMobileHomeOpen || isOnHome
                        ? 'bg-[#1c160b] border-amber-300/80 shadow-[0_0_20px_rgba(245,158,11,0.18)]'
                        : 'bg-[#0d1018] border-amber-400/35 hover:border-amber-300/75'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <div className="bg-amber-400/15 border border-amber-400/35 p-2 rounded-xl shrink-0">
                        <Globe className="w-5 h-5 text-amber-300" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[14px] font-black uppercase tracking-wider text-white truncate">Home</span>
                        <span className="text-[12px] font-medium text-amber-200/75 truncate">Overview · PDF · Prompts · Portfolio</span>
                      </div>
                    </div>
                    <ChevronDown className={`w-5 h-5 text-amber-300 shrink-0 transition-transform duration-300 ${isMobileHomeOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isMobileHomeOpen && (
                    <div className="flex flex-col gap-2 pl-3 border-l-2 border-amber-400/45 ml-2">
                      <Link to="/" onClick={() => { if (typeof handleHomeClick === 'function') handleHomeClick(); handleMobileLinkClick(); }} className="flex items-center gap-3 min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[#111520] border border-amber-400/35 w-full min-w-0">
                        <Globe className="w-4 h-4 text-amber-300 shrink-0" />
                        <div className="flex flex-col min-w-0">
                          <span className="text-[13px] font-black uppercase text-white truncate">Home Overview</span>
                          <span className="text-[12px] text-amber-200/75 truncate">Visionary Factory V10</span>
                        </div>
                      </Link>
                      <Link to="/pdf-translator" onClick={handleMobileLinkClick} className="flex items-center gap-3 min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[#111520] border border-amber-400/25 w-full min-w-0">
                        <FileText className="w-4 h-4 text-amber-300 shrink-0" />
                        <div className="flex flex-col min-w-0">
                          <span className="text-[13px] font-black uppercase text-white truncate">Neural PDF Translator</span>
                          <span className="text-[12px] text-zinc-400 truncate">160+ Languages · 3 Pages Free</span>
                        </div>
                      </Link>
                      <Link to="/prompt-factory" onClick={handleMobileLinkClick} className="flex items-center gap-3 min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[#111520] border border-amber-400/25 w-full min-w-0">
                        <Wand2 className="w-4 h-4 text-amber-300 shrink-0" />
                        <div className="flex flex-col min-w-0">
                          <span className="text-[13px] font-black uppercase text-white truncate">Prompt Engines &amp; 10X</span>
                          <span className="text-[12px] text-zinc-400 truncate">Neural Forge &amp; Enhancer</span>
                        </div>
                      </Link>
                      <Link to="/portfolio" onClick={handleMobileLinkClick} className="flex items-center gap-3 min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[#111520] border border-amber-400/25 w-full min-w-0">
                        <Briefcase className="w-4 h-4 text-amber-300 shrink-0" />
                        <div className="flex flex-col min-w-0">
                          <span className="text-[13px] font-black uppercase text-white truncate">V10 Master Portfolio</span>
                          <span className="text-[12px] text-zinc-400 truncate">Commercial Gallery</span>
                        </div>
                      </Link>
                    </div>
                  )}
                </div>

                {/* 2. TURNKEY KITS ACCORDION */}
                <div className="flex flex-col gap-2 w-full min-w-0">
                  <button
                    type="button"
                    aria-expanded={isMobileTurnkeyOpen}
                    onClick={() => setIsMobileTurnkeyOpen((prev) => !prev)}
                    className={`flex items-center justify-between gap-3 min-h-[48px] px-4 py-3 rounded-2xl border active:scale-[0.98] transition-all w-full min-w-0 cursor-pointer text-left ${
                      isMobileTurnkeyOpen || isOnTurnkey
                        ? 'bg-[#1c160b] border-amber-300/80 shadow-[0_0_20px_rgba(245,158,11,0.18)]'
                        : 'bg-[#0d1018] border-amber-400/35 hover:border-amber-300/75'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <div className="bg-amber-400/15 border border-amber-400/35 p-2 rounded-xl shrink-0">
                        <Crown className="w-5 h-5 text-amber-300" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[14px] font-black uppercase tracking-wider text-white truncate">Turnkey Kits</span>
                          <span className="px-2 py-0.5 rounded-full bg-amber-400 text-black text-[11px] font-black uppercase shrink-0">
                            {LIVE_KITS_COUNT} LIVE
                          </span>
                        </div>
                        <span className="text-[12px] font-medium text-amber-200/75 truncate">60FPS Portals &amp; React Kits</span>
                      </div>
                    </div>
                    <ChevronDown className={`w-5 h-5 text-amber-300 shrink-0 transition-transform duration-300 ${isMobileTurnkeyOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isMobileTurnkeyOpen && (
                    <div className="flex flex-col gap-2 pl-3 border-l-2 border-amber-400/45 ml-2">
                      {TURNKEY_KITS_MENU.map((kit, idx) => {
                        const Icon = kit.icon;
                        const isLive = kit.status === 'LIVE';

                        if (!isLive) {
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleLockedKitClick(kit.title)}
                              className="flex items-center gap-3 min-h-[48px] px-3.5 py-2.5 rounded-xl w-full min-w-0 border bg-zinc-900/50 border-white/10 opacity-70 text-left"
                            >
                              <Icon className="w-4 h-4 text-zinc-400 shrink-0" />
                              <div className="flex flex-col min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[13px] font-bold text-zinc-300 truncate">{kit.title}</span>
                                  <span className="inline-flex items-center gap-1 text-[11px] font-black px-2 py-0.5 rounded uppercase shrink-0 bg-amber-500/15 text-amber-300">
                                    <Lock className="w-3 h-3" /> {kit.status}
                                  </span>
                                </div>
                                <span className="text-[12px] text-zinc-400 truncate">{kit.price}</span>
                              </div>
                            </button>
                          );
                        }

                        if (kit.external) {
                          return (
                            <a
                              key={idx}
                              href={kit.path}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={handleMobileLinkClick}
                              className="flex items-center gap-3 min-h-[48px] px-3.5 py-2.5 rounded-xl w-full min-w-0 border bg-[#121622] border-amber-400/40 text-left active:scale-[0.98] transition-transform"
                            >
                              <Icon className="w-4 h-4 text-amber-300 shrink-0" />
                              <div className="flex flex-col min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[13px] font-black text-white truncate">{kit.title}</span>
                                  <span className="text-[11px] font-black px-2 py-0.5 rounded uppercase shrink-0 bg-amber-400 text-black">
                                    {kit.badge || kit.status}
                                  </span>
                                </div>
                                <span className="text-[12px] text-amber-300 font-bold truncate">{kit.price}</span>
                              </div>
                            </a>
                          );
                        }

                        return (
                          <Link
                            key={idx}
                            to={kit.path}
                            onClick={handleMobileLinkClick}
                            className="flex items-center gap-3 min-h-[48px] px-3.5 py-2.5 rounded-xl w-full min-w-0 border bg-[#121622] border-amber-400/35 text-left active:scale-[0.98] transition-transform"
                          >
                            <Icon className="w-4 h-4 text-amber-400 shrink-0" />
                            <div className="flex flex-col min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[13px] font-black text-white truncate">{kit.title}</span>
                                <span className="text-[11px] font-black px-2 py-0.5 rounded uppercase shrink-0 bg-amber-400/20 text-amber-300">
                                  {kit.badge || kit.status}
                                </span>
                              </div>
                              <span className="text-[12px] text-amber-300 font-bold truncate">{kit.price}</span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 3. VIDEO ADS STUDIO */}
                <button
                  type="button"
                  onClick={goToVideoAds}
                  className={`flex items-center gap-3.5 min-h-[48px] px-4 py-3 rounded-2xl border active:scale-[0.98] transition-all w-full min-w-0 cursor-pointer text-left ${
                    isOnVideoAds
                      ? 'bg-[#1c160b] border-amber-300/80 shadow-[0_0_20px_rgba(245,158,11,0.2)]'
                      : 'bg-[#0d1018] border-amber-400/35 hover:border-amber-300/75'
                  }`}
                >
                  <div className="bg-amber-400/15 border border-amber-400/35 p-2 rounded-xl shrink-0">
                    <Clapperboard className="w-5 h-5 text-amber-300" />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-[14px] font-black uppercase tracking-wider text-white truncate">Video Ads</span>
                    <span className="text-[12px] font-medium text-amber-200/75 truncate">4K Hooks &amp; Brand Simulator ($79–$1,490)</span>
                  </div>
                </button>

                {/* 4. AI AGENTS */}
                <Link
                  to="/ai-agents"
                  onClick={handleMobileLinkClick}
                  className={`flex items-center gap-3.5 min-h-[48px] px-4 py-3 rounded-2xl border active:scale-[0.98] transition-all w-full min-w-0 ${
                    isOnAiAgents
                      ? 'bg-[#1c160b] border-amber-300/80 shadow-[0_0_20px_rgba(245,158,11,0.2)]'
                      : 'bg-[#0d1018] border-amber-400/35 hover:border-amber-300/75'
                  }`}
                >
                  <div className="bg-amber-400/15 border border-amber-400/35 p-2 rounded-xl shrink-0">
                    <Bot className="w-5 h-5 text-amber-300" />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1 text-left">
                    <span className="text-[14px] font-black uppercase tracking-wider text-white truncate">AI Agents</span>
                    <span className="text-[12px] font-medium text-amber-200/75 truncate">White-Label Sales &amp; Hermes OS</span>
                  </div>
                </Link>

                {/* 5. PREMIUM STOCK ACCORDION */}
                <div className="flex flex-col gap-2 w-full min-w-0">
                  <button
                    type="button"
                    aria-expanded={isMobileStockOpen}
                    onClick={() => setIsMobileStockOpen((prev) => !prev)}
                    className={`flex items-center justify-between gap-3 min-h-[48px] px-4 py-3 rounded-2xl border active:scale-[0.98] transition-all w-full min-w-0 cursor-pointer text-left ${
                      isMobileStockOpen || isOnStock
                        ? 'bg-[#1c160b] border-amber-300/80 shadow-[0_0_20px_rgba(245,158,11,0.2)]'
                        : 'bg-[#0d1018] border-amber-400/35 hover:border-amber-300/75'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <div className="bg-amber-400/15 border border-amber-400/35 p-2 rounded-xl shrink-0">
                        <ImageIcon className="w-5 h-5 text-amber-300" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[14px] font-black uppercase tracking-wider text-white truncate">Premium Stock</span>
                        <span className="text-[12px] font-medium text-amber-200/75 truncate">Vault I, Vault II &amp; Showroom</span>
                      </div>
                    </div>
                    <ChevronDown className={`w-5 h-5 text-amber-300 shrink-0 transition-transform duration-300 ${isMobileStockOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isMobileStockOpen && (
                    <div className="flex flex-col gap-2 pl-3 border-l-2 border-amber-400/45 ml-2">
                      <Link to="/stock" onClick={handleMobileLinkClick} className="flex items-center gap-3 min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[#111520] border border-amber-400/35 w-full min-w-0">
                        <Layers className="w-4 h-4 text-amber-300 shrink-0" />
                        <div className="flex flex-col min-w-0">
                          <span className="text-[13px] font-black uppercase text-white truncate">Stock Vault I</span>
                          <span className="text-[12px] text-amber-200/75 truncate">150MP Luxury, Home Tech &amp; 4K</span>
                        </div>
                      </Link>
                      <Link to="/stock-2" onClick={handleMobileLinkClick} className="flex items-center gap-3 min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[#111520] border border-amber-400/25 w-full min-w-0">
                        <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                        <div className="flex flex-col min-w-0">
                          <span className="text-[13px] font-black uppercase text-white truncate">Stock Vault II</span>
                          <span className="text-[12px] text-zinc-400 truncate">Cinema, 1:1 Macro &amp; Imperial Relics</span>
                        </div>
                      </Link>
                      <Link to="/showroom" onClick={handleMobileLinkClick} className="flex items-center gap-3 min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[#111520] border border-amber-400/25 w-full min-w-0">
                        <ImageIcon className="w-4 h-4 text-amber-300 shrink-0" />
                        <div className="flex flex-col min-w-0">
                          <span className="text-[13px] font-black uppercase text-white truncate">V8 Visual Showroom</span>
                          <span className="text-[12px] text-zinc-400 truncate">Visual Gallery</span>
                        </div>
                      </Link>
                    </div>
                  )}
                </div>

                {/* 6. SaaS MOCKUPS */}
                <Link
                  to="/standard-mockup"
                  onClick={handleMobileLinkClick}
                  className={`flex items-center gap-3.5 min-h-[48px] px-4 py-3 rounded-2xl border active:scale-[0.98] transition-all w-full min-w-0 ${
                    isOnMockups
                      ? 'bg-[#1c160b] border-amber-300/80 shadow-[0_0_20px_rgba(245,158,11,0.2)]'
                      : 'bg-[#0d1018] border-amber-400/35 hover:border-amber-300/75'
                  }`}
                >
                  <div className="bg-amber-400/15 border border-amber-400/35 p-2 rounded-xl shrink-0">
                    <MonitorPlay className="w-5 h-5 text-amber-300" />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1 text-left">
                    <span className="text-[14px] font-black uppercase tracking-wider text-white truncate">SaaS Mockups</span>
                    <span className="text-[12px] font-medium text-amber-200/75 truncate">150MP Billboards, Walls &amp; Plaques</span>
                  </div>
                </Link>

                {/* 7. UI/UX ENGINEERING ACCORDION */}
                <div className="flex flex-col gap-2 w-full min-w-0">
                  <button
                    type="button"
                    aria-expanded={isMobileUiUxOpen}
                    onClick={() => setIsMobileUiUxOpen((prev) => !prev)}
                    className={`flex items-center justify-between gap-3 min-h-[48px] px-4 py-3 rounded-2xl border active:scale-[0.98] transition-all w-full min-w-0 cursor-pointer text-left ${
                      isMobileUiUxOpen || isOnUiUx
                        ? 'bg-[#1c160b] border-amber-300/80 shadow-[0_0_20px_rgba(245,158,11,0.2)]'
                        : 'bg-[#0d1018] border-amber-400/35 hover:border-amber-300/75'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <div className="bg-amber-400/15 border border-amber-400/35 p-2 rounded-xl shrink-0">
                        <LayoutGrid className="w-5 h-5 text-amber-300" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[14px] font-black uppercase tracking-wider text-white truncate">UI/UX</span>
                        <span className="text-[12px] font-medium text-amber-200/75 truncate">Design Kits, 60FPS &amp; Obsidian Gold</span>
                      </div>
                    </div>
                    <ChevronDown className={`w-5 h-5 text-amber-300 shrink-0 transition-transform duration-300 ${isMobileUiUxOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isMobileUiUxOpen && (
                    <div className="flex flex-col gap-2 pl-3 border-l-2 border-amber-400/45 ml-2">
                      <Link
                        to={isAdmin ? "/ui-ux" : "/ui-ux/vault"}
                        onClick={handleMobileLinkClick}
                        className="flex items-center gap-3 min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[#111520] border border-amber-400/25 w-full min-w-0"
                      >
                        <LayoutGrid className="w-4 h-4 text-amber-300 shrink-0" />
                        <div className="flex flex-col min-w-0">
                          <span className="text-[13px] font-black uppercase text-white truncate">UI/UX Design Kits</span>
                          <span className="text-[12px] text-zinc-400 truncate">Premium Web Systems</span>
                        </div>
                      </Link>
                      <Link
                        to="/ui-ux/showcases"
                        onClick={handleMobileLinkClick}
                        className="flex items-center justify-between gap-3 min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[#121622] border border-amber-400/45 w-full min-w-0"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                          <div className="flex flex-col min-w-0">
                            <span className="text-[13px] font-black uppercase text-amber-200 truncate">60FPS Luxury Showcases</span>
                            <span className="text-[12px] text-zinc-300 truncate">22 Live Standalone Portals</span>
                          </div>
                        </div>
                        <span className="text-[11px] font-black px-2 py-0.5 rounded uppercase bg-amber-400 text-black shrink-0">LIVE</span>
                      </Link>
                      <Link
                        to="/obsidian-gold"
                        onClick={handleMobileLinkClick}
                        className="flex items-center justify-between gap-3 min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[#1a150b] border border-[#D4AF37]/55 w-full min-w-0"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Gem className="w-4 h-4 text-[#F3E5AB] shrink-0" />
                          <div className="flex flex-col min-w-0">
                            <span className="text-[13px] font-black uppercase text-[#F3E5AB] truncate">Obsidian &amp; 24K Gold Vault</span>
                            <span className="text-[12px] text-zinc-300 truncate">7,200 Luxury Dark Prompts</span>
                          </div>
                        </div>
                        <span className="text-[11px] font-black px-2 py-0.5 rounded uppercase bg-[#D4AF37] text-black shrink-0">7.2K</span>
                      </Link>
                    </div>
                  )}
                </div>

                {/* 8. APPS STUDIO HUB */}
                <AppsDirectNavLink mobile active={isOnApps} onNavigate={handleMobileLinkClick} />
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
                        <h3 className="font-black text-white text-[14px] uppercase tracking-wider truncate">{user.displayName || "V10 Account"}</h3>
                        <p className="text-[12px] text-zinc-400 font-medium truncate">{user.email}</p>
                      </div>
                    </div>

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
                          </>
                        )}
                        {isVIP && (
                          <Link to="/trezor" onClick={handleMobileLinkClick} className="w-full min-h-[48px] bg-orange-950/40 text-orange-400 border border-orange-500/35 rounded-xl py-3 flex items-center justify-center gap-2 font-black text-[13px] uppercase tracking-wider px-3">
                            <Lock className="w-4 h-4 shrink-0" /> Client Vault
                          </Link>
                        )}
                      </div>
                    )}

                    <button type="button" onClick={handleLogout} className="w-full min-h-[48px] bg-red-600 hover:bg-red-500 text-white font-black text-[13px] uppercase py-3 rounded-xl flex items-center justify-center gap-2 px-3 cursor-pointer">
                      <LogOut className="w-4 h-4 shrink-0" /> Sign Out
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleLogin}
                    className="w-full min-h-[48px] bg-gradient-to-r from-[#1c160b] via-[#14110b] to-[#1c160b] hover:from-[#261e0f] hover:to-[#261e0f] text-amber-100 border border-amber-400/65 rounded-2xl py-3.5 px-4 flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(245,158,11,0.18)] cursor-pointer active:scale-[0.98] transition-all"
                  >
                    <User className="w-5 h-5 text-amber-300 shrink-0" />
                    <span className="font-black text-[14px] uppercase tracking-wider">Login / Account</span>
                  </button>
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

    </div>
  );
};

export default V8Navbar;
// KRAJ FAJLA: V8Navbar.jsx
