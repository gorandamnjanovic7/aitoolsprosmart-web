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
        className={`flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-2xl active:scale-95 transition-all w-full min-w-0 cursor-pointer border-2 ${
          active
            ? 'bg-emerald-500 border-emerald-200 text-black shadow-[0_0_24px_rgba(16,185,129,0.55)]'
            : 'bg-emerald-950/35 border-emerald-500/70 text-emerald-300 hover:bg-emerald-500 hover:text-black shadow-[0_0_18px_rgba(16,185,129,0.28)]'
        }`}
      >
        <span className={`p-2.5 sm:p-3 rounded-xl shrink-0 ${active ? 'bg-black/15 text-black' : 'bg-emerald-500/20 text-emerald-400'}`}>
          <Grid3X3 className="w-5 h-5 sm:w-6 sm:h-6" />
        </span>
        <span className="flex flex-col text-left min-w-0 flex-1">
          <span className={`text-[12px] sm:text-[14px] font-black uppercase tracking-widest truncate ${active ? 'text-black' : 'text-white'}`}>
            APPS STUDIO HUB
          </span>
          <span className={`text-[9px] sm:text-[10px] font-bold uppercase truncate ${active ? 'text-black/75' : 'text-emerald-300/90'}`}>
            {LIVE_APPS_COUNT} Live Zero-Server B2B Studios
          </span>
        </span>
        <span
          data-v8-apps-count={LIVE_APPS_COUNT}
          className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
            active ? 'bg-black text-emerald-300' : 'bg-emerald-400 text-black'
          }`}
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
      className={`shrink-0 min-w-max flex items-center gap-1.5 px-2 2xl:px-2.5 py-1.5 2xl:py-2 rounded-full border-2 font-black text-[9px] 2xl:text-[10px] transition-all duration-150 whitespace-nowrap cursor-pointer ${
        active
          ? 'bg-emerald-400 border-emerald-200 text-black shadow-[0_0_24px_rgba(16,185,129,0.7)] scale-105'
          : 'bg-emerald-950/60 border-emerald-500 text-emerald-300 hover:bg-emerald-500 hover:text-black hover:scale-105 shadow-[0_0_15px_rgba(16,185,129,0.32)] hover:shadow-[0_0_25px_rgba(16,185,129,0.65)]'
      }`}
    >
      <Grid3X3 className="w-3.5 h-3.5 shrink-0" />
      <span className="shrink-0 whitespace-nowrap tracking-wider 2xl:tracking-widest">APPS</span>
      <span
        data-v8-apps-count={LIVE_APPS_COUNT}
        className={`shrink-0 rounded-full px-1.5 py-0.5 text-[8px] font-black leading-none ${
          active ? 'bg-black text-emerald-300' : 'bg-emerald-400 text-black'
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
  const [isMobileUiUxOpen, setIsMobileUiUxOpen] = useState(false);
  const [userCredits, setUserCredits] = useState({ credits_16mp: 0, credits_33mp: 0, credits_45mp: 0, trialClaimed: true });

  const currentUserEmail = user?.email?.toLowerCase() || "";
  const isAdmin =
    currentUserEmail === "damnjanovicgoran7@gmail.com" ||
    currentUserEmail === "aitoolsprosmart@gmail.com" ||
    currentUserEmail === "info@aitoolsprosmart.com";
  const isVIP = isAdmin || isVIPInDB;
  const isOnVideoAds = location.pathname === '/video-ads' || location.pathname === '/motion-ads';
  const isOnApps = location.pathname === '/apps' || location.pathname.startsWith('/apps/');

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
        className={`w-full max-w-[100vw] transition-all duration-500 border-b-2 ${
          scrolled 
          ? 'py-3 md:py-4 bg-black/60 backdrop-blur-xl border-orange-500/60 shadow-[0_10px_40px_rgba(234,88,12,0.3)]' 
          : 'py-4 md:py-7 bg-transparent border-transparent shadow-none'
        }`}
        style={{
          backgroundImage: scrolled 
            ? `linear-gradient(rgba(5, 5, 5, 0.8), rgba(5, 5, 5, 0.8)), url(${navBg})`
            : `url(${navBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'left center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="mx-auto flex w-full max-w-[1640px] min-w-0 items-center justify-between gap-1 px-2.5 sm:gap-1.5 sm:px-3.5 xl:px-3 2xl:px-5">
          
          {/* LOGO */}
          <Link to="/" onClick={() => { if (typeof handleHomeClick === 'function') handleHomeClick(); setIsMobileMenuOpen(false); }} className="relative z-50 group flex min-w-0 max-w-[calc(100%_-_3.25rem)] flex-1 items-center gap-1.5 overflow-hidden pr-1 sm:max-w-[calc(100%_-_3.75rem)] sm:gap-2 xl:max-w-none xl:flex-none xl:shrink-0">
            <img src={data.logoUrl} className={`object-contain transition-all duration-500 shrink-0 ${scrolled ? 'h-8 md:h-9' : 'h-8 md:h-9 2xl:h-10'} animate-pulse group-hover:scale-105`} alt="logo" />
            <div className="flex flex-col justify-center overflow-hidden min-w-0">
              <span className={`font-black uppercase tracking-[0.08em] 2xl:tracking-[0.1em] text-blue-500 italic group-hover:text-orange-500 transition-all duration-500 whitespace-nowrap leading-none ${scrolled ? 'text-[10px] 2xl:text-[11px]' : 'text-[11px] 2xl:text-[12px]'} mb-0.5`}>AI TOOLS</span>
              <span className={`font-black uppercase tracking-[0.08em] 2xl:tracking-[0.1em] text-orange-500 italic group-hover:text-blue-500 transition-all duration-500 whitespace-nowrap leading-none ${scrolled ? 'text-[10px] 2xl:text-[11px]' : 'text-[11px] 2xl:text-[12px]'}`}>PRO SMART</span>
            </div>
          </Link>

          {/* Desktop navigacija — sada ima relative z-50 da ništa ne može da je preklopi */}
          <div className="relative z-50 hidden xl:flex items-center justify-end gap-1 2xl:gap-1.5 font-black uppercase tracking-wider 2xl:tracking-widest shrink-0">
            
            {/* HOME DUGME */}
            <div className="relative group shrink-0">
              <Link to="/" onClick={() => { if (typeof handleHomeClick === 'function') handleHomeClick(); }} className="flex items-center gap-1 px-1.5 2xl:px-2.5 py-1.5 2xl:py-2 rounded-full bg-emerald-900/30 border border-emerald-500/40 text-emerald-400 text-[9px] 2xl:text-[10px] hover:text-white hover:bg-emerald-800/50 hover:border-emerald-400 transition-all shadow-[0_0_15px_rgba(16,185,129,0.15)] cursor-pointer whitespace-nowrap shrink-0">
                <Globe className="w-3.5 h-3.5 shrink-0" /> 
                <span>HOME</span>
                <ChevronDown className="w-3 h-3 group-hover:rotate-180 transition-transform duration-300 shrink-0" />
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
                className="flex items-center gap-1 px-2 2xl:px-3 py-1.5 2xl:py-2 rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-black font-black text-[9px] 2xl:text-[10px] hover:scale-105 transition-all shadow-[0_0_25px_rgba(251,191,36,0.7)] border border-amber-200 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Crown className="w-3.5 h-3.5 text-black shrink-0" />
                <span>TURNKEY KITS</span>
                <span className="bg-black text-amber-300 text-[8px] font-black px-1.5 py-0.5 rounded uppercase leading-none shadow-sm">
                  {LIVE_KITS_COUNT} LIVE
                </span>
                <ChevronDown className="w-3 h-3 text-black group-hover:rotate-180 transition-transform duration-300 shrink-0" />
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
              className={`relative z-[80] pointer-events-auto shrink-0 flex items-center gap-1 px-2 2xl:px-3 py-1.5 2xl:py-2 rounded-full border-2 font-black hover:scale-105 active:scale-95 transition-all whitespace-nowrap cursor-pointer ${
                isOnVideoAds
                  ? 'bg-gradient-to-r from-fuchsia-400 via-amber-300 to-fuchsia-400 border-white text-black shadow-[0_0_28px_rgba(217,70,239,0.75)]'
                  : 'bg-gradient-to-r from-fuchsia-600 via-purple-600 to-indigo-600 border-fuchsia-300/80 text-white hover:brightness-110 shadow-[0_0_22px_rgba(192,38,211,0.55)]'
              }`}
            >
              <Clapperboard className="w-3.5 h-3.5 shrink-0 drop-shadow-[0_0_5px_rgba(255,255,255,0.8)]" />
              <span className="text-[9px] 2xl:text-[10px] uppercase tracking-wider 2xl:tracking-widest">VIDEO ADS</span>
            </button>

            {/* AI AGENTS DUGME */}
            <Link to="/ai-agents" onClick={() => window.scrollTo(0,0)} className="shrink-0 flex items-center gap-1 px-2 2xl:px-2.5 py-1.5 2xl:py-2 rounded-full bg-cyan-600 border-2 border-cyan-400 text-white font-black hover:bg-cyan-500 hover:scale-105 transition-all shadow-[0_0_20px_rgba(8,145,178,0.6)] whitespace-nowrap cursor-pointer">
              <Bot className="w-3.5 h-3.5 shrink-0 drop-shadow-[0_0_5px_rgba(255,255,255,0.8)]" />
              <span className="text-[9px] 2xl:text-[10px] uppercase tracking-wider 2xl:tracking-widest">AI AGENTS</span>
            </Link>

            {/* PREMIUM STOCK */}
            <div className="relative group shrink-0">
              <button type="button" className="shrink-0 flex items-center gap-1 px-2 2xl:px-2.5 py-1.5 2xl:py-2 rounded-full bg-blue-600 border-2 border-blue-400 text-white font-black text-[9px] 2xl:text-[10px] hover:bg-blue-500 hover:scale-105 transition-all shadow-[0_0_20px_rgba(37,99,235,0.6)] cursor-pointer whitespace-nowrap">
                <ImageIcon className="w-3.5 h-3.5 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.8)] shrink-0" /> 
                <span>PREMIUM STOCK</span>
                <ChevronDown className="w-3 h-3 text-white group-hover:rotate-180 transition-transform duration-300 shrink-0" />
              </button>
              <div className="pointer-events-none group-hover:pointer-events-auto absolute top-full right-0 pt-4 opacity-0 translate-y-4 invisible group-hover:opacity-100 group-hover:translate-y-0 group-hover:visible transition-all duration-300 z-[9999]">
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
          </div>

          {/* B2B SERVISI */}
          <div className="relative z-50 hidden xl:flex items-center gap-1 2xl:gap-1.5 ml-0.5 2xl:ml-1 border-l border-white/10 pl-1.5 2xl:pl-2 shrink-0">
            <Link to="/standard-mockup" onClick={() => window.scrollTo(0,0)} className="shrink-0 flex items-center gap-1 px-1.5 2xl:px-2.5 py-1.5 2xl:py-2 rounded-full bg-orange-500 border-2 border-orange-400 text-white font-black hover:bg-orange-400 hover:scale-105 transition-all shadow-[0_0_20px_rgba(249,115,22,0.6)] whitespace-nowrap cursor-pointer">
              <MonitorPlay className="w-3.5 h-3.5 shrink-0 drop-shadow-[0_0_5px_rgba(255,255,255,0.8)]" />
              <span className="text-[9px] 2xl:text-[10px] uppercase tracking-wider 2xl:tracking-widest">SaaS MOCKUPS</span>
            </Link>

            {/* UI/UX DUGME SA PADAJUĆIM MENIJEM */}
            <div className="relative group shrink-0">
              <Link 
                to={isAdmin ? "/ui-ux" : "/ui-ux/vault"} 
                onClick={() => window.scrollTo(0,0)} 
                className="shrink-0 flex items-center gap-1 px-1.5 2xl:px-2.5 py-1.5 2xl:py-2 rounded-full bg-black border-2 border-orange-500 text-orange-500 font-black hover:bg-orange-500 hover:text-black transition-colors duration-150 shadow-[0_0_15px_rgba(249,115,22,0.4)] hover:shadow-[0_0_25px_rgba(249,115,22,0.8)] whitespace-nowrap cursor-pointer"
              >
                <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                <span className="text-[9px] 2xl:text-[10px] uppercase tracking-wider 2xl:tracking-widest">UI/UX</span>
                <ChevronDown className="w-3 h-3 shrink-0 group-hover:rotate-180 transition-transform duration-300" />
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

          {/* AUTH SYSTEM */}
          {user ? (
             <div className="relative z-50 flex items-center gap-2 ml-1 lg:border-l lg:border-white/10 lg:pl-2 group shrink-0">
                 <button type="button" className="flex items-center gap-1.5 px-2 2xl:px-2.5 py-2 rounded-full bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700/50 text-white transition-all shadow-md cursor-pointer whitespace-nowrap">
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
             <div className="relative z-50 ml-1 border-l border-white/10 pl-2 shrink-0">
               <button type="button" onClick={handleLogin} className="bg-zinc-800 px-2.5 py-2 rounded-full text-zinc-400 shadow-xl hover:bg-zinc-700 hover:text-white transition-all border border-white/5 cursor-pointer whitespace-nowrap text-[9px] 2xl:text-[10px] shrink-0">
                 <User className="w-3.5 h-3.5 inline mr-1 shrink-0" /> LOGIN
               </button>
             </div>
          )}

          {/* HAMBURGER DUGME */}
          <button
            type="button"
            onClick={() => { setIsMobileMenuOpen((previous) => !previous); if (!isMobileMenuOpen) trackV8Action("mobile_menu_opened"); }}
            className="relative z-[1002] ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orange-300/70 bg-orange-600 text-white shadow-[0_0_22px_rgba(249,115,22,0.55)] ring-1 ring-orange-500/30 transition-all hover:bg-orange-500 active:scale-95 sm:h-12 sm:w-12 xl:hidden"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>

        </div>
      </nav>

      {/* MOBILNI MENI */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            id="v8-mobile-navigation"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ type: "spring", damping: 28, stiffness: 260 }}
            className="fixed inset-0 z-[99999] flex h-[100dvh] w-[100dvw] max-w-[100dvw] touch-pan-y flex-col overflow-y-auto overflow-x-hidden overscroll-contain bg-[#050505]/95 backdrop-blur-3xl"
          >
            <div className="sticky top-0 z-20 flex w-full max-w-full shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-[#050505]/95 px-3 py-4 backdrop-blur-3xl sm:p-5">
              <div className="flex items-center gap-3 min-w-0">
                <img src={data.logoUrl} className="h-8 object-contain shrink-0" alt="logo" />
                <span className="font-black uppercase tracking-[0.1em] text-orange-500 italic text-[12px] truncate w-full">V8 NAV SYSTEM</span>
              </div>
              <button type="button" onClick={() => setIsMobileMenuOpen(false)} className="ml-2 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-zinc-900 text-zinc-300 transition-all hover:bg-zinc-800 hover:text-white active:scale-95">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex w-full max-w-full min-w-0 flex-col gap-6 overflow-x-hidden px-3 py-4 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:p-6 sm:pb-24">
              
              {user ? (
                <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-5 flex flex-col gap-4 w-full max-w-full">
                  <div className="flex items-center gap-3 pb-4 border-b border-white/10 min-w-0">
                    {user.photoURL ? (
                       <img src={user.photoURL} alt="Avatar" className="w-10 h-10 rounded-full border border-emerald-500/30 object-cover shrink-0" referrerPolicy="no-referrer" />
                    ) : (
                       <User className="w-8 h-8 text-emerald-500 bg-emerald-500/10 p-1.5 rounded-full shrink-0" />
                    )}
                    <div className="flex flex-col flex-1 min-w-0">
                      <h3 className="font-black text-white text-[14px] uppercase tracking-widest truncate w-full">{user.displayName || "V8 KLIJENT"}</h3>
                      <p className="text-[10px] text-zinc-500 uppercase font-bold truncate w-full">{user.email}</p>
                    </div>
                  </div>

                  {userCredits?.trialClaimed === false && !isAdmin && (
                    <button type="button" onClick={handleClaimTrial} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white font-black uppercase text-[12px] py-4 rounded-2xl shadow-[0_0_20px_rgba(168,85,247,0.4)] whitespace-normal break-words px-2 text-center">
                      <Gift className="w-5 h-5 shrink-0" /> CLAIM 11 FREE CREDITS
                    </button>
                  )}

                  <div className="grid w-full min-w-0 grid-cols-2 gap-3">
                    <div className="bg-black/50 border border-white/5 rounded-xl p-3 flex flex-col items-center justify-center min-w-0">
                      <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1 truncate w-full text-center">16MP</span>
                      <span className="text-xl font-black text-blue-400 truncate w-full text-center">{isAdmin ? '∞' : userCredits.credits_16mp}</span>
                    </div>
                    <div className="bg-black/50 border border-white/5 rounded-xl p-3 flex flex-col items-center justify-center min-w-0">
                      <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1 truncate w-full text-center">33MP</span>
                      <span className="text-xl font-black text-yellow-400 truncate w-full text-center">{isAdmin ? '∞' : userCredits.credits_33mp}</span>
                    </div>
                    <div className="bg-black/50 border border-white/5 rounded-xl p-3 flex flex-col items-center justify-center min-w-0">
                      <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1 truncate w-full text-center">45MP</span>
                      <span className="text-xl font-black text-amber-500 truncate w-full text-center">{isAdmin ? '∞' : userCredits.credits_45mp}</span>
                    </div>
                    <div className="bg-black/50 border border-white/5 rounded-xl p-3 flex flex-col items-center justify-center min-w-0">
                      <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1 truncate w-full text-center">60MP</span>
                      <span className="text-xl font-black text-rose-500 truncate w-full text-center">{isAdmin ? '∞' : '0'}</span>
                    </div>
                  </div>

                  {(isAdmin || isVIP) && (
                    <div className="flex flex-col gap-2 mt-2 w-full">
                      {isAdmin && (
                        <>
                          <Link to="/admin" onClick={handleMobileLinkClick} className="w-full bg-red-950/30 text-red-500 border border-red-500/30 rounded-xl py-3 flex items-center justify-center gap-2 font-black text-[11px] uppercase tracking-widest truncate px-2">
                            <Settings className="w-4 h-4 shrink-0" /> CMS Baza
                          </Link>
                          <Link to="/dashboard" onClick={handleMobileLinkClick} className="w-full bg-yellow-950/30 text-yellow-500 border border-yellow-500/30 rounded-xl py-3 flex items-center justify-center gap-2 font-black text-[11px] uppercase tracking-widest truncate px-2">
                            <ShieldAlert className="w-4 h-4 shrink-0" /> Dashboard
                          </Link>
                        </>
                      )}
                      {isVIP && (
                        <Link to="/trezor" onClick={handleMobileLinkClick} className="w-full bg-orange-950/30 text-orange-500 border border-orange-500/30 rounded-xl py-3 flex items-center justify-center gap-2 font-black text-[11px] uppercase tracking-widest truncate px-2">
                          <Lock className="w-4 h-4 shrink-0" /> Vault Trezor
                        </Link>
                      )}
                    </div>
                  )}

                  <button type="button" onClick={handleLogout} className="mt-4 w-full bg-red-600 hover:bg-red-500 text-white font-black text-[12px] uppercase py-4 rounded-xl flex items-center justify-center gap-2 truncate px-2 cursor-pointer">
                    <LogOut className="w-5 h-5 shrink-0" /> Sign Out
                  </button>
                </div>
              ) : (
                <button type="button" onClick={handleLogin} className="w-full bg-zinc-800 text-white border border-zinc-600 rounded-3xl py-6 flex flex-col items-center justify-center gap-3 shadow-xl mx-auto px-4 cursor-pointer">
                  <User className="w-8 h-8 text-zinc-400 shrink-0" />
                  <span className="font-black text-[16px] uppercase tracking-widest text-center whitespace-normal break-words">LOGIN TO V8</span>
                  <span className="text-[10px] text-zinc-500 font-bold uppercase text-center whitespace-normal break-words">Pristupi Premium Alatima</span>
                </button>
              )}

              <div className="flex flex-col gap-6 w-full min-w-0">

                <div className="flex flex-col gap-2.5 w-full">
                  <h4 className="text-[10px] text-amber-400 font-black uppercase tracking-[0.2em] border-b border-amber-500/20 pb-2 truncate w-full flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 shrink-0" /> Turnkey Brand Kits ({LIVE_KITS_COUNT} Live • $349 / $1,490)
                  </h4>

                  {TURNKEY_KITS_MENU.map((kit, idx) => {
                    const Icon = kit.icon;
                    const isLive = kit.status === 'LIVE';

                    if (!isLive) {
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleLockedKitClick(kit.title)}
                          className="flex items-center justify-between p-3.5 rounded-2xl w-full min-w-0 border bg-zinc-900/40 border-white/10 opacity-65 text-left"
                        >
                          <div className="flex items-center gap-3 min-w-0 w-full">
                            <div className="bg-zinc-800 p-2.5 rounded-xl shrink-0">
                              <Icon className="w-5 h-5 text-zinc-400" />
                            </div>
                            <div className="flex flex-col min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[12px] sm:text-[13px] font-black uppercase tracking-wider text-zinc-300 truncate">
                                  {kit.title}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[8px] font-black px-1.5 py-0.5 rounded uppercase shrink-0 bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                  <Lock className="w-2.5 h-2.5" /> {kit.status}
                                </span>
                              </div>
                              <span className="text-[9px] text-zinc-500 font-bold truncate w-full mt-0.5">
                                {kit.subtitle}
                              </span>
                              <span className="text-[9px] text-zinc-400 font-black uppercase mt-0.5">
                                {kit.price}
                              </span>
                            </div>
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
                          className="flex items-center justify-between p-3.5 rounded-2xl active:scale-95 transition-transform w-full min-w-0 border bg-gradient-to-r from-sky-500/15 to-amber-500/10 border-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.2)]"
                        >
                          <div className="flex items-center gap-3 min-w-0 w-full">
                            <div className="bg-amber-500/20 p-2.5 rounded-xl shrink-0">
                              <Icon className="w-5 h-5 text-amber-400" />
                            </div>
                            <div className="flex flex-col min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[12px] sm:text-[13px] font-black uppercase tracking-wider text-white truncate">
                                  {kit.title}
                                </span>
                                <span className="text-[8px] font-black px-1.5 py-0.5 rounded uppercase shrink-0 bg-emerald-400 text-black">
                                  {kit.badge || kit.status}
                                </span>
                              </div>
                              <span className="text-[9px] text-zinc-300 font-bold truncate w-full mt-0.5">
                                {kit.subtitle}
                              </span>
                              <span className="text-[9px] text-amber-400 font-black uppercase mt-0.5">
                                {kit.price}
                              </span>
                            </div>
                          </div>
                        </a>
                      );
                    }

                    return (
                      <Link
                        key={idx}
                        to={kit.path}
                        onClick={handleMobileLinkClick}
                        className="flex items-center justify-between p-3.5 rounded-2xl active:scale-95 transition-transform w-full min-w-0 border bg-amber-500/10 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.2)]"
                      >
                        <div className="flex items-center gap-3 min-w-0 w-full">
                          <div className="bg-amber-500/20 p-2.5 rounded-xl shrink-0">
                            <Icon className="w-5 h-5 text-amber-400" />
                          </div>
                          <div className="flex flex-col min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[12px] sm:text-[13px] font-black uppercase tracking-wider text-white truncate">
                                {kit.title}
                              </span>
                              <span className="text-[8px] font-black px-1.5 py-0.5 rounded uppercase shrink-0 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                                {kit.badge || kit.status}
                              </span>
                            </div>
                            <span className="text-[9px] text-zinc-400 font-bold truncate w-full mt-0.5">
                              {kit.subtitle}
                            </span>
                            <span className="text-[9px] text-amber-400 font-black uppercase mt-0.5">
                              {kit.price}
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
                
                {/* Glavni Meni */}
                <div className="flex flex-col gap-3 w-full">
                  <h4 className="text-[10px] text-zinc-600 font-black uppercase tracking-[0.2em] border-b border-white/5 pb-2 truncate w-full">Glavni Meni</h4>
                  
                  <Link to="/" onClick={handleMobileLinkClick} className="flex items-center gap-3 sm:gap-4 bg-black border border-white/5 p-4 rounded-2xl active:scale-95 transition-transform w-full min-w-0">
                    <div className="bg-emerald-500/10 p-3 rounded-xl shrink-0"><Globe className="w-6 h-6 text-emerald-500" /></div>
                    <span className="text-[13px] sm:text-[14px] font-black uppercase tracking-widest text-white truncate w-full">Početna Strana</span>
                  </Link>

                  <Link to="/portfolio" onClick={handleMobileLinkClick} className="flex items-center gap-3 sm:gap-4 bg-black border border-white/5 p-4 rounded-2xl active:scale-95 transition-transform w-full min-w-0">
                    <div className="bg-emerald-500/10 p-3 rounded-xl shrink-0"><Briefcase className="w-6 h-6 text-emerald-500" /></div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[13px] sm:text-[14px] font-black uppercase tracking-widest text-white truncate w-full">Portfolio</span>
                      <span className="text-[9px] sm:text-[10px] text-zinc-500 font-bold uppercase truncate w-full">V8 Master Gallery</span>
                    </div>
                  </Link>

                  {/* MOBILNO VIP DUGME: VIDEO ADS STUDIO */}
                  <button type="button" onClick={goToVideoAds} className="flex items-center gap-3 sm:gap-4 bg-gradient-to-r from-fuchsia-600 via-purple-600 to-indigo-600 border border-fuchsia-300/70 p-4 rounded-2xl active:scale-95 transition-transform w-full min-w-0 shadow-[0_0_25px_rgba(192,38,211,0.45)] cursor-pointer text-left">
                    <div className="bg-white/20 p-3 rounded-xl shrink-0"><Clapperboard className="w-6 h-6 text-white" /></div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[13px] sm:text-[14px] font-black uppercase tracking-widest text-white truncate w-full">VIDEO ADS STUDIO</span>
                      <span className="text-[9px] sm:text-[10px] text-fuchsia-100 font-bold uppercase truncate w-full">4K Hooks &amp; Custom Commercials ($199–$1,490)</span>
                    </div>
                  </button>

                  <Link to="/ai-agents" onClick={handleMobileLinkClick} className="flex items-center gap-3 sm:gap-4 bg-cyan-600 border border-cyan-500 p-4 rounded-2xl active:scale-95 transition-transform w-full min-w-0 shadow-[0_0_20px_rgba(8,145,178,0.4)]">
                    <div className="bg-white/20 p-3 rounded-xl shrink-0"><Bot className="w-6 h-6 text-white" /></div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[13px] sm:text-[14px] font-black uppercase tracking-widest text-white truncate w-full">AI AGENTS</span>
                      <span className="text-[9px] sm:text-[10px] text-cyan-200 font-bold uppercase truncate w-full">Sales &amp; Support</span>
                    </div>
                  </Link>

                  <Link to="/standard-mockup" onClick={handleMobileLinkClick} className="flex items-center justify-between bg-black border border-white/5 p-3 sm:p-4 rounded-2xl active:scale-95 transition-transform w-full min-w-0">
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0 w-full">
                      <div className="bg-orange-500/10 p-2.5 sm:p-3 rounded-xl shrink-0"><MonitorPlay className="w-5 h-5 sm:w-6 sm:h-6 text-orange-500" /></div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[12px] sm:text-[14px] font-black uppercase tracking-widest text-white truncate w-full">SaaS Mockups</span>
                        <span className="text-[9px] sm:text-[10px] text-zinc-500 font-bold uppercase truncate w-full">B2B Visual Protocol</span>
                      </div>
                    </div>
                  </Link>

                  {/* MOBILNI UI/UX PADAJUĆI MENI */}
                  <div className="flex flex-col gap-2 w-full min-w-0">
                    <button
                      type="button"
                      onClick={() => setIsMobileUiUxOpen((prev) => !prev)}
                      className="flex items-center justify-between bg-black border border-orange-500/40 p-3 sm:p-4 rounded-2xl active:scale-95 transition-all w-full min-w-0 cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                        <div className="bg-orange-500/15 p-2.5 sm:p-3 rounded-xl shrink-0">
                          <LayoutGrid className="w-5 h-5 sm:w-6 sm:h-6 text-orange-500" />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-[12px] sm:text-[14px] font-black uppercase tracking-widest text-white truncate w-full">
                            UI/UX Inženjering
                          </span>
                          <span className="text-[9px] sm:text-[10px] text-zinc-400 font-bold uppercase truncate w-full">
                            Design Kits &amp; 60fps Showcases
                          </span>
                        </div>
                      </div>
                      <ChevronDown className={`w-5 h-5 text-orange-400 shrink-0 ml-2 transition-transform duration-300 ${isMobileUiUxOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isMobileUiUxOpen && (
                      <div className="flex flex-col gap-2 pl-3 border-l-2 border-orange-500/40 ml-2">
                        <Link
                          to={isAdmin ? "/ui-ux" : "/ui-ux/vault"}
                          onClick={handleMobileLinkClick}
                          className="flex items-center gap-3 bg-zinc-900/70 border border-white/10 p-3 rounded-xl active:scale-95 transition-transform w-full min-w-0"
                        >
                          <LayoutGrid className="w-4 h-4 text-orange-400 shrink-0" />
                          <div className="flex flex-col min-w-0">
                            <span className="text-[11px] sm:text-[12px] font-black uppercase tracking-wider text-white truncate">
                              UI/UX Design Kits
                            </span>
                            <span className="text-[9px] text-zinc-500 font-bold uppercase truncate">
                              Premium Web Systems
                            </span>
                          </div>
                        </Link>

                        <Link
                          to="/ui-ux/showcases"
                          onClick={handleMobileLinkClick}
                          className="flex items-center justify-between gap-3 bg-gradient-to-r from-amber-500/15 to-orange-500/10 border border-amber-400/50 p-3 rounded-xl active:scale-95 transition-transform w-full min-w-0"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                            <div className="flex flex-col min-w-0">
                              <span className="text-[11px] sm:text-[12px] font-black uppercase tracking-wider text-amber-200 truncate">
                                60FPS Luxury Showcases
                              </span>
                              <span className="text-[9px] text-zinc-400 font-bold uppercase truncate">
                                Exploded 3D Standalone Portals
                              </span>
                            </div>
                          </div>
                          <span className="text-[8px] font-black px-1.5 py-0.5 rounded uppercase bg-emerald-400 text-black shrink-0">
                            LIVE
                          </span>
                        </Link>

                        <Link
                          to="/obsidian-gold"
                          onClick={handleMobileLinkClick}
                          className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#D4AF37]/15 to-amber-500/10 border border-[#D4AF37]/50 p-3 rounded-xl active:scale-95 transition-transform w-full min-w-0"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Gem className="w-4 h-4 text-[#F3E5AB] shrink-0" />
                            <div className="flex flex-col min-w-0">
                              <span className="text-[11px] sm:text-[12px] font-black uppercase tracking-wider text-[#F3E5AB] truncate">
                                Obsidian &amp; 24K Gold Vault
                              </span>
                              <span className="text-[9px] text-zinc-400 font-bold uppercase truncate">
                                7,200 Luxury Dark-Mode Prompts
                              </span>
                            </div>
                          </div>
                          <span className="text-[8px] font-black px-1.5 py-0.5 rounded uppercase bg-[#D4AF37] text-black shrink-0">
                            7.2K
                          </span>
                        </Link>
                      </div>
                    )}
                  </div>

                  <AppsDirectNavLink mobile active={isOnApps} onNavigate={handleMobileLinkClick} />

                  <Link to="/pdf-translator" onClick={handleMobileLinkClick} className="flex items-center gap-3 sm:gap-4 bg-black border border-sky-500/35 p-3 sm:p-4 rounded-2xl active:scale-95 transition-transform w-full min-w-0">
                    <div className="bg-sky-500/15 p-2.5 sm:p-3 rounded-xl shrink-0"><FileText className="w-5 h-5 sm:w-6 sm:h-6 text-sky-400" /></div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[12px] sm:text-[14px] font-black uppercase tracking-widest text-white truncate w-full">Neural PDF Translator</span>
                      <span className="text-[9px] sm:text-[10px] text-sky-300 font-bold uppercase truncate w-full">160+ Languages · 3 Pages Free</span>
                    </div>
                  </Link>

                  <Link to="/prompt-factory" onClick={handleMobileLinkClick} className="flex items-center gap-3 sm:gap-4 bg-black border border-amber-500/30 p-3 sm:p-4 rounded-2xl active:scale-95 transition-transform w-full min-w-0">
                    <div className="bg-amber-500/15 p-2.5 sm:p-3 rounded-xl shrink-0"><Wand2 className="w-5 h-5 sm:w-6 sm:h-6 text-amber-400" /></div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[12px] sm:text-[14px] font-black uppercase tracking-widest text-white truncate w-full">Prompt Engines &amp; 10X</span>
                      <span className="text-[9px] sm:text-[10px] text-zinc-400 font-bold uppercase truncate w-full">Neural Forge, Enhancer &amp; Motion</span>
                    </div>
                  </Link>
                  
                </div>

                <div className="flex flex-col gap-3 w-full">
                  <h4 className="text-[10px] text-zinc-600 font-black uppercase tracking-[0.2em] border-b border-white/5 pb-2 truncate w-full">Premium Visuals</h4>
                  
                  <Link to="/stock" onClick={handleMobileLinkClick} className="flex items-center justify-between bg-blue-600 border-2 border-blue-500 p-3 sm:p-4 rounded-2xl active:scale-95 transition-transform w-full min-w-0 shadow-[0_0_20px_rgba(37,99,235,0.4)]">
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0 w-full">
                      <div className="bg-white/20 p-2.5 sm:p-3 rounded-xl shrink-0"><Layers className="w-5 h-5 sm:w-6 sm:h-6 text-white" /></div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[12px] sm:text-[14px] font-black uppercase tracking-widest text-white truncate w-full drop-shadow-md">Stock Vault I</span>
                        <span className="text-[9px] sm:text-[10px] text-blue-200 font-bold uppercase truncate w-full">150MP Master Bundles &amp; Home Tech</span>
                      </div>
                    </div>
                  </Link>

                  <Link to="/stock-2" onClick={handleMobileLinkClick} className="flex items-center justify-between bg-emerald-950/60 border-2 border-emerald-500/70 p-3 sm:p-4 rounded-2xl active:scale-95 transition-transform w-full min-w-0 shadow-[0_0_18px_rgba(16,185,129,0.28)]">
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0 w-full">
                      <div className="bg-emerald-500/20 p-2.5 sm:p-3 rounded-xl shrink-0"><Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-300" /></div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[12px] sm:text-[14px] font-black uppercase tracking-widest text-white truncate w-full">Stock Vault II</span>
                        <span className="text-[9px] sm:text-[10px] text-emerald-300 font-bold uppercase truncate w-full">Cinema, 1:1 Macro &amp; Imperial Relics</span>
                      </div>
                    </div>
                  </Link>
                  
                  <Link to="/showroom" onClick={handleMobileLinkClick} className="flex items-center gap-3 sm:gap-4 bg-black border border-white/5 p-3 sm:p-4 rounded-2xl active:scale-95 transition-transform w-full min-w-0">
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0 w-full">
                      <div className="bg-purple-500/10 p-2.5 sm:p-3 rounded-xl shrink-0"><ImageIcon className="w-5 h-5 sm:w-6 sm:h-6 text-purple-500" /></div>
                      <span className="text-[11px] sm:text-[13px] font-black uppercase tracking-widest text-white truncate w-full">V8 Showroom</span>
                    </div>
                  </Link>
                </div>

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
