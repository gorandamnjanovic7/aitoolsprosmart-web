// ============================================================================
// FILE: src/HomeVideoAdsSpotlight.jsx
// PURPOSE: Dedicated "4K Commercial Video Ads & Live Brand Simulator" section
//          directly on HomePage.jsx (brings the #1 4m26s engagement magnet home).
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Clapperboard,
  Film,
  Monitor,
  Play,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Volume2,
  VolumeX
} from 'lucide-react';
import { trackQuickLaunchClick } from './utils/v10Analytics';

const HOME_VIDEO_SHOWCASE_CLIPS = [
  {
    id: 'home_vid_horology',
    title: 'Swiss Skeleton Tourbillon — 4K Macro Commercial',
    category: 'HAUTE HORLOGERIE',
    aspect: '16:9',
    aspectLabel: '16:9 Widescreen',
    videoUrl: '/videos/download-video/watch_1.mp4',
    posterUrl: '/videos/v10-spot-watch-poster.webp',
    defaultHeadline: 'Precision Engineered Beyond Time.',
    defaultCta: 'Explore Calibre',
    singlePrice: '79.00',
    vaultPrice: '199.00'
  },
  {
    id: 'home_vid_pink_diamond',
    title: 'Sapphire Pink Diamond Ring — 9:16 Luxury Reel',
    category: 'HAUTE JOAILLERIE',
    aspect: '9:16',
    aspectLabel: '9:16 Vertical Reel',
    videoUrl: '/videos/download-video/hf_20261210_075140_bde9f2fd-0946-499b-8563-692718caf0c0.mp4',
    posterUrl: '/videos/v10-spot-pinkdiamond-poster.webp',
    defaultHeadline: 'Radiant Brilliance. Built To Stop The Scroll.',
    defaultCta: 'Shop Collection',
    singlePrice: '79.00',
    vaultPrice: '199.00'
  },
  {
    id: 'home_vid_solitaire',
    title: 'Levitating Solitaire Diamond — 4K Studio Master',
    category: 'FINE JEWELRY',
    aspect: '16:9',
    aspectLabel: '16:9 Widescreen',
    videoUrl: '/videos/download-video/jewelry_1.mp4',
    posterUrl: '/videos/v10-spot-jewelry-poster.webp',
    defaultHeadline: 'Zero Gravity Craftsmanship In 4K UHD.',
    defaultCta: 'Book Private Viewing',
    singlePrice: '79.00',
    vaultPrice: '199.00'
  },
  {
    id: 'home_vid_villa',
    title: 'Twilight Monolith Villa — 4K Architectural Spot',
    category: 'PRIME REAL ESTATE',
    aspect: '16:9',
    aspectLabel: '16:9 Widescreen',
    videoUrl: '/videos/download-video/noir_hero.mp4',
    posterUrl: '/videos/v10-spot-villa-poster.webp',
    defaultHeadline: 'Ultra-Prime Architectural Sanctuaries.',
    defaultCta: 'Request Dossier',
    singlePrice: '79.00',
    vaultPrice: '199.00'
  }
];

const QUICK_BRAND_PRESETS = ['APEX GENEVA', 'MAISON AURELIA', 'SOLARIS YACHTS', 'VELOX AGENCY'];

export default function HomeVideoAdsSpotlight({ openCheckout }) {
  const [selectedClipIdx, setSelectedClipIdx] = useState(0);
  const [liveBrandName, setLiveBrandName] = useState('APEX GENEVA');
  const [liveHeadline, setLiveHeadline] = useState(HOME_VIDEO_SHOWCASE_CLIPS[0].defaultHeadline);
  const [overlayMode, setOverlayMode] = useState('web'); // 'web' | 'reels' | 'clean'
  const [isMuted, setIsMuted] = useState(true);
  const stageVideoRef = useRef(null);

  const activeClip = HOME_VIDEO_SHOWCASE_CLIPS[selectedClipIdx] || HOME_VIDEO_SHOWCASE_CLIPS[0];
  const isVerticalClip = activeClip.aspect === '9:16' || overlayMode === 'reels';

  useEffect(() => {
    const v = stageVideoRef.current;
    if (!v) return;
    v.muted = isMuted;
    const p = v.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }, [selectedClipIdx, isMuted]);

  const handleSelectClip = (idx) => {
    setSelectedClipIdx(idx);
    const next = HOME_VIDEO_SHOWCASE_CLIPS[idx];
    if (next) {
      setLiveHeadline(next.defaultHeadline);
      if (next.aspect === '9:16') setOverlayMode('reels');
      else if (overlayMode === 'reels') setOverlayMode('web');
    }
  };

  const handleLicenseSingle = () => {
    trackQuickLaunchClick({
      source: 'home_video_ads_spotlight',
      label: `License Single 4K Clip ($79) - ${activeClip.title}`,
      destination: 'checkout:single_video_79',
      category: 'video_ads_checkout'
    });
    if (typeof openCheckout === 'function') {
      openCheckout({
        paketId: `${activeClip.id}_standard`,
        name: `SINGLE 4K CLIP: ${activeClip.title} [STANDARD COMMERCIAL]`,
        price: activeClip.singlePrice,
        licenseTier: 'standard',
        projectImage: activeClip.posterUrl
      });
    }
  };

  const handleLicenseVault = () => {
    trackQuickLaunchClick({
      source: 'home_video_ads_spotlight',
      label: 'Unlock 8-Clip Motion Vault ($199)',
      destination: 'checkout:motion_vault_199',
      category: 'video_ads_checkout'
    });
    if (typeof openCheckout === 'function') {
      openCheckout({
        paketId: 'v10_motion_8clip_vault_199',
        name: 'MOTION VAULT PACK: 8-Clip 4K Commercial Motion Vault [STANDARD COMMERCIAL]',
        price: activeClip.vaultPrice,
        licenseTier: 'standard',
        projectImage: activeClip.posterUrl
      });
    }
  };

  return (
    <section
      id="v10-video-ads-spotlight"
      className="scroll-mt-24 w-full max-w-7xl 2xl:max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-4 relative z-20"
    >
      <div className="relative rounded-3xl sm:rounded-[2.5rem] bg-gradient-to-b from-[#130f22] via-[#0d1221] to-[#080c16] border-2 border-fuchsia-400/45 shadow-[0_28px_90px_rgba(0,0,0,0.88)] p-4 sm:p-8 lg:p-10 overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-fuchsia-400 to-amber-300" />
        <div className="pointer-events-none absolute -top-24 right-1/4 w-[460px] h-[280px] bg-fuchsia-500/12 rounded-full blur-[130px]" />

        {/* Header */}
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 sm:pb-7 border-b border-white/10 text-left">
          <div className="max-w-3xl">
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-fuchsia-500/15 border border-fuchsia-400/45 text-fuchsia-200 text-[12px] sm:text-[11px] font-black uppercase tracking-[0.14em] sm:tracking-[0.2em] mb-3">
              <Clapperboard className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>#1 MOST ENGAGING ROUTE · 4K VIDEO ADS &amp; LIVE BRAND SIMULATOR</span>
            </div>

            <h2 className="max-[768px]:text-[clamp(1.6rem,5.8vw,2.4rem)] max-[768px]:leading-[1.15] sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-white sm:leading-[1.06]">
              Preview Your Brand{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-300 via-amber-300 to-orange-400">
                Live On 4K Video
              </span>
            </h2>

            <p className="mt-2.5 text-[14px] sm:text-sm text-slate-300 leading-relaxed">
              Type your brand or agency name below to preview an instant 4K commercial spot in <strong className="text-white">16:9 Web Hero</strong> or <strong className="text-sky-300">9:16 Vertical Reels</strong> — then license the clean unbranded MP4 master for <strong className="text-amber-300">$79</strong> or commission a bespoke Kling 4.0 / Seedance 2.5 spot.
            </p>
          </div>

          <Link
            to="/video-ads"
            onClick={() =>
              trackQuickLaunchClick({
                source: 'home_video_ads_spotlight',
                label: 'Explore Full 4K Video Ads Cinema',
                destination: '/video-ads',
                category: 'video_ads_nav'
              })
            }
            className="w-full lg:w-auto min-h-[48px] px-5 sm:px-6 py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-fuchsia-400 via-amber-300 to-orange-400 hover:brightness-110 text-slate-950 font-black text-[14px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.16em] inline-flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(217,70,239,0.3)] shrink-0"
          >
            <Film className="w-4 h-4 shrink-0" />
            <span>Explore Full 4K Video Ads Cinema →</span>
          </Link>
        </div>

        {/* Main Interactive Stage: Left Video Simulator + Right Controls & Clip Selector */}
        <div className="relative z-10 mt-6 sm:mt-7 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          {/* LEFT 7 COLS: LIVE 4K VIDEO STAGE WITH REAL-TIME BRAND OVERLAY */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5">
              <div className="grid grid-cols-2 sm:inline-flex rounded-xl bg-[#080c15] border border-white/15 p-1 gap-1.5 sm:gap-1 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setOverlayMode('web')}
                  className={`min-h-[44px] sm:min-h-0 px-3 py-2 sm:py-1.5 rounded-lg text-[12.5px] sm:text-[10px] font-black uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    overlayMode === 'web' ? 'bg-amber-300 text-slate-950' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5 shrink-0" /> 16:9 Web Hero
                </button>
                <button
                  type="button"
                  onClick={() => setOverlayMode('reels')}
                  className={`min-h-[44px] sm:min-h-0 px-3 py-2 sm:py-1.5 rounded-lg text-[12.5px] sm:text-[10px] font-black uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    overlayMode === 'reels' ? 'bg-sky-400 text-slate-950' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5 shrink-0" /> 9:16 Reels Ad
                </button>
                <button
                  type="button"
                  onClick={() => setOverlayMode('clean')}
                  className={`col-span-2 sm:col-span-1 min-h-[44px] sm:min-h-0 px-3 py-2 sm:py-1.5 rounded-lg text-[12.5px] sm:text-[10px] font-black uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    overlayMode === 'clean' ? 'bg-emerald-400 text-slate-950' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Film className="w-3.5 h-3.5 shrink-0" /> Clean 4K Master
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-3 py-2 sm:py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[13px] sm:text-[10px] font-black uppercase tracking-wider text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-4 h-4 sm:w-3.5 sm:h-3.5" /> : <Volume2 className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-amber-300" />}
                <span>{isMuted ? 'Muted' : 'Sound On'}</span>
              </button>
            </div>

            <div className="relative rounded-2xl sm:rounded-3xl bg-[#05070e] border-2 border-white/15 overflow-hidden shadow-2xl flex items-center justify-center sm:min-h-[390px]">
              <div
                className={`relative overflow-hidden bg-black flex items-center justify-center transition-all duration-300 ${
                  isVerticalClip && overlayMode === 'reels'
                    ? 'w-[225px] sm:w-[250px] aspect-[9/16] my-3 rounded-2xl border-2 border-amber-300/60 shadow-[0_0_40px_rgba(245,158,11,0.25)]'
                    : 'w-full aspect-video'
                }`}
              >
                <video
                  key={activeClip.videoUrl}
                  ref={stageVideoRef}
                  src={`${activeClip.videoUrl}#t=1.5`}
                  poster={activeClip.posterUrl}
                  autoPlay
                  muted={isMuted}
                  loop
                  playsInline
                  preload="metadata"
                  onLoadedMetadata={(e) => {
                    const v = e.currentTarget;
                    if (v.currentTime < 0.2 && v.duration > 2) {
                      v.currentTime = 1.5;
                    }
                    v.play().catch(() => {});
                  }}
                  className="w-full h-full object-cover"
                />

                {overlayMode !== 'clean' && (
                  <div className="pointer-events-none hidden md:block absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/35" />
                )}

                {/* Minimal unobtrusive top-left brand tag on mobile (<=768px) so video stays crystal clear */}
                {overlayMode !== 'clean' && (
                  <div className="pointer-events-none md:hidden absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md border border-amber-300/45 text-[12px] font-black uppercase tracking-wider text-[#F3E5AB]">
                    {liveBrandName.trim() || 'YOUR BRAND NAME'}
                  </div>
                )}

                {/* Full Desktop Overlay (md+ only) */}
                {overlayMode === 'web' && (
                  <div className="pointer-events-none hidden md:flex absolute inset-0 p-4 sm:p-6 flex-col justify-between text-left">
                    <div className="flex items-center justify-between gap-2 border-b border-white/20 pb-2.5">
                      <span className="text-xs sm:text-sm font-black uppercase tracking-[0.26em] text-[#F3E5AB] drop-shadow">
                        {liveBrandName.trim() || 'YOUR BRAND NAME'}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[9px] font-black uppercase tracking-wider">
                        {activeClip.defaultCta}
                      </span>
                    </div>
                    <div className="max-w-md space-y-2">
                      <span className="inline-block px-2 py-0.5 rounded bg-black/65 border border-amber-300/40 text-[9px] font-black uppercase tracking-widest text-amber-200">
                        LIVE COMMERCIAL PREVIEW · {activeClip.aspectLabel}
                      </span>
                      <h3 className="text-lg sm:text-2xl font-black uppercase text-white leading-tight drop-shadow-lg">
                        {liveHeadline.trim() || activeClip.defaultHeadline}
                      </h3>
                      <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] text-slate-950 font-black text-[10px] uppercase tracking-wider shadow">
                        <span>{activeClip.defaultCta}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                )}

                {overlayMode === 'reels' && (
                  <div className="pointer-events-none hidden md:flex absolute inset-0 p-4 flex-col justify-between text-left">
                    <span className="self-start px-2 py-0.5 rounded bg-black/70 border border-white/25 text-[8.5px] font-black uppercase tracking-wider text-amber-300">
                      Sponsored · 9:16 Reel
                    </span>
                    <div className="space-y-2">
                      <div className="inline-block px-2.5 py-1 rounded-md bg-white/15 backdrop-blur-md text-[10px] font-black uppercase tracking-[0.16em] text-[#F3E5AB]">
                        {liveBrandName.trim() || 'YOUR BRAND NAME'}
                      </div>
                      <h3 className="text-sm font-black text-white leading-snug drop-shadow">
                        {liveHeadline.trim() || activeClip.defaultHeadline}
                      </h3>
                      <div className="w-full py-2 rounded-xl bg-gradient-to-r from-sky-400 to-cyan-300 text-slate-950 font-black text-[10.5px] uppercase text-center shadow">
                        {activeClip.defaultCta} →
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Clean Mobile Brand Preview Bar BELOW video (zero overlay crowding on <=768px) */}
            {overlayMode !== 'clean' && (
              <div className="md:hidden rounded-2xl bg-[#0a0f1c] border border-amber-400/35 p-3.5 text-left space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-black uppercase tracking-wider text-[#F3E5AB] truncate">
                    {liveBrandName.trim() || 'YOUR BRAND NAME'}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/40 text-[12px] font-black uppercase text-amber-200 shrink-0">
                    {overlayMode === 'reels' ? '9:16 Reel' : '16:9 Hero'}
                  </span>
                </div>
                <p className="text-[14px] font-extrabold text-white leading-snug">
                  {liveHeadline.trim() || activeClip.defaultHeadline}
                </p>
              </div>
            )}
          </div>

          {/* RIGHT 5 COLS (BELOW VIDEO ON MOBILE): LIVE BRAND INPUT + 4 CLIP PICKER + CHECKOUT CTAS */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4 text-left">
            <div className="rounded-2xl bg-[#080d18] border border-amber-400/35 p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] sm:text-[10px] font-black uppercase tracking-[0.14em] sm:tracking-[0.2em] text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
                  TYPE YOUR BRAND NAME LIVE
                </span>
                <span className="text-[12px] sm:text-[9.5px] font-mono text-emerald-300 font-bold shrink-0">Live Preview</span>
              </div>

              <div>
                <label htmlFor="v10-home-brand-input" className="block text-[13px] sm:text-[10px] font-black uppercase text-slate-300 mb-1.5 sm:mb-1">
                  Brand or Agency Name
                </label>
                <input
                  id="v10-home-brand-input"
                  type="text"
                  value={liveBrandName}
                  onChange={(e) => setLiveBrandName(e.target.value)}
                  placeholder="Type your brand (e.g. APEX GENEVA)..."
                  className="w-full min-h-[48px] sm:min-h-0 bg-[#0d1424] border-2 border-amber-400/50 focus:border-amber-300 rounded-xl px-4 sm:px-3.5 py-3 sm:py-2.5 text-[16px] sm:text-sm font-black uppercase tracking-wider text-white outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-2 sm:gap-1.5">
                {QUICK_BRAND_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setLiveBrandName(preset)}
                    className={`min-h-[40px] sm:min-h-0 px-3 sm:px-2.5 py-1.5 sm:py-1 rounded-lg text-[12.5px] sm:text-[9.5px] font-black uppercase tracking-wider border cursor-pointer transition ${
                      liveBrandName === preset
                        ? 'bg-amber-300 text-slate-950 border-amber-200'
                        : 'bg-white/5 text-slate-300 border-white/10 hover:border-amber-300/50'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <div>
                <label htmlFor="v10-home-headline-input" className="block text-[13px] sm:text-[10px] font-black uppercase text-slate-300 mb-1.5 sm:mb-1">
                  Commercial Tagline / Offer
                </label>
                <input
                  id="v10-home-headline-input"
                  type="text"
                  value={liveHeadline}
                  onChange={(e) => setLiveHeadline(e.target.value)}
                  placeholder="Enter commercial tagline..."
                  className="w-full min-h-[48px] sm:min-h-0 bg-[#0d1424] border border-white/15 focus:border-fuchsia-400 rounded-xl px-4 sm:px-3.5 py-3 sm:py-2 text-[16px] sm:text-xs font-bold text-white outline-none"
                />
              </div>
            </div>

            {/* 4 Clean 4K Clip Selector Cards (1-col on <640px, 2-col on sm+) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-2.5">
              {HOME_VIDEO_SHOWCASE_CLIPS.map((clip, idx) => {
                const active = idx === selectedClipIdx;
                return (
                  <button
                    key={clip.id}
                    type="button"
                    onClick={() => handleSelectClip(idx)}
                    className={`group rounded-xl overflow-hidden border text-left transition-all cursor-pointer flex flex-col w-full ${
                      active
                        ? 'bg-[#171d31] border-amber-300 shadow-[0_0_24px_rgba(245,158,11,0.25)]'
                        : 'bg-[#080d18] border-white/12 hover:border-fuchsia-400/60'
                    }`}
                  >
                    <div className="relative h-28 sm:h-20 w-full bg-black overflow-hidden">
                      <img
                        src={clip.posterUrl}
                        alt={clip.title}
                        loading="lazy"
                        onError={(e) => {
                          if (e.currentTarget.getAttribute('data-fb') !== '1') {
                            e.currentTarget.setAttribute('data-fb', '1');
                            e.currentTarget.src = '/og/og-storyboard-animatic-studio.jpg';
                          }
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <span className="absolute top-2 left-2 sm:top-1.5 sm:left-1.5 px-2 sm:px-1.5 py-0.5 rounded bg-black/80 border border-white/20 text-[12px] sm:text-[8px] font-black uppercase text-amber-200">
                        {clip.aspect}
                      </span>
                      <span className="absolute bottom-2 right-2 sm:bottom-1.5 sm:right-1.5 w-7 h-7 sm:w-5 sm:h-5 rounded-full bg-amber-300 text-slate-950 flex items-center justify-center">
                        <Play className="w-3.5 h-3.5 sm:w-2.5 sm:h-2.5 fill-current" />
                      </span>
                    </div>
                    <div className="p-3 sm:p-2">
                      <div className="text-[12.5px] sm:text-[8.5px] font-black uppercase tracking-wider text-fuchsia-300">
                        {clip.category}
                      </div>
                      <div className="text-[14px] sm:text-[10.5px] font-extrabold text-white leading-snug sm:leading-tight line-clamp-2 sm:line-clamp-1 mt-0.5">
                        {clip.title}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Conversion Action Buttons */}
            <div className="space-y-2.5 sm:space-y-2 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-2">
                <button
                  type="button"
                  onClick={handleLicenseSingle}
                  className="w-full min-h-[48px] sm:min-h-0 py-3 px-4 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] hover:brightness-110 text-slate-950 font-black text-[14px] sm:text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>License Ready Clip ($79)</span>
                </button>
                <button
                  type="button"
                  onClick={handleLicenseVault}
                  className="w-full min-h-[48px] sm:min-h-0 py-3 px-4 rounded-xl bg-emerald-500/20 hover:bg-emerald-400 text-emerald-200 hover:text-slate-950 border border-emerald-400/50 font-black text-[14px] sm:text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>Unlock 8-Clip Vault ($199)</span>
                </button>
              </div>

              <Link
                to="/video-ads#v10-bespoke-ad-builder"
                className="w-full min-h-[48px] sm:min-h-0 py-3 px-4 rounded-xl bg-fuchsia-500/15 hover:bg-fuchsia-400 text-fuchsia-200 hover:text-slate-950 border border-fuchsia-400/50 font-black text-[13.5px] sm:text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 transition-colors text-center"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Commission Custom Ad ($490–$1,490)</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
