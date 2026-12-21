// ============================================================================
// FILE: src/video/V10MotionAdStudio.jsx (PART 1 OF 2)
// ROUTE: /video-ads (and /motion-ads)
// FEATURES:
//   1. 100% ENGLISH B2B INTERFACE (PUBLIC + ADMIN CARDS & MODALS)
//   2. UNLOCKED PUBLIC STORE (COMING SOON DISABLED)
//   3. DEDICATED "WANT A COMMERCIAL LIKE THIS?" SPEC AD PORTFOLIO BOX (16:9 & 9:16)
//      + BUILT-IN TRADEMARK & INDEPENDENT SPEC CONCEPT LEGAL DISCLAIMER
//   4. KLING 4.0 & SEEDANCE 2.5 + ASPECT RATIOS + DURATION (5s, 10s, 15s, 30s)
//   5. V10 ADMIN MEDIA GUARD (BLOCKS PUBLIC VIDEO DOWNLOADS + ADMIN-ONLY SAVE)
// ============================================================================
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  Film, Sparkles, ShieldCheck, Lock, Info, X, Plus, Trash2, Edit,
  Smartphone, Monitor, FileText, ArrowRight, UploadCloud, DownloadCloud,
  Zap, Volume2, VolumeX, Clapperboard, Check, Loader2, ChevronDown,
  ChevronUp, ChevronLeft, ChevronRight, Image as ImageIcon, CheckCircle2, RotateCcw, Clock, Cpu,
  Search, Play, Pause, SkipBack, SkipForward, Camera, AlertTriangle, Maximize2, SlidersHorizontal
} from 'lucide-react';

import { db, auth } from '../firebase';
import {
  collection, query, orderBy, onSnapshot, addDoc, deleteDoc,
  doc, setDoc, serverTimestamp, limit, where
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import * as data from '../data';
import { v8Toast } from '../v8Utils';

import V8SecureCheckout from '../V8SecureCheckout';
import LoginRequiredModal from '../LoginRequiredModal';
import { useV10AntiTheftShield, V10AdminDownloadBtn } from '../dodatno/V10AdminMediaGuard';
import {
  formatVideoItemForB2B,
  formatVideoTimecode,
  canUseAnonymousCors,
  captureCleanFrameFromVideo,
  withBrightPreviewFragment
} from './videoVaultSanitizer';
import V10HeroFrameGrabberBar, { CapturedFrameBridgeActions } from './V10HeroFrameGrabber';
import { V10SeoHelmet } from '../seo/V10SeoHelmet';

// PUBLIC STORE IS 100% UNLOCKED
const PUBLIC_COMING_SOON_LOCK = false;

const BESPOKE_AI_ENGINES = [
  { id: 'KLING 4.0', label: 'KLING 4.0 MASTER', sub: 'Hyper-realistic physics & motion control' },
  { id: 'SEEDANCE 2.5', label: 'SEEDANCE 2.5 PRO', sub: 'Cinematic luxury choreography & lighting' }
];

const BESPOKE_ASPECT_RATIOS = [
  '9:16 Reels / TikTok',
  '16:9 Web / YouTube',
  '1:1 Square Feed',
  '21:9 Ultra-Cinema',
  '4:5 Instagram Ad',
  '4:3 Classic',
  '3:4 Portrait'
];

const BESPOKE_DURATIONS = ['5s', '10s', '15s', '30s'];

// ============================================================================
// DEFAULT FEATURED MARINE SHOWCASE CARDS (100% ENGLISH)
// ============================================================================
const FEATURED_MARINE_SHOWCASE = [
  {
    key: 'shark',
    id: 'featured_showcase_great_white_shark',
    badge: 'SIGNATURE 4K CINEMA • APEX OCEAN',
    title: 'Apex Great White Shark — Crystal Pelagic 4K Motion',
    aspect: '16:9',
    desc: 'Ultra-realistic underwater 4K cinematography of a Great White Shark gliding through sunlit sapphire ocean caustics. Reference production for bold luxury & scroll-stopping campaigns.',
    fallbackPoster: '/web/superyachts/preview.webp'
  },
  {
    key: 'whale',
    id: 'featured_showcase_humpback_whale',
    badge: 'SIGNATURE 4K CINEMA • DEEP MARINE',
    title: 'Colossal Humpback Whale — Sunlit Deep Ocean 4K',
    aspect: '16:9',
    desc: 'Monumental 4K underwater & surface breach cinematography of a Humpback Whale amidst cathedral shafts of cobalt ocean light. Engineered as a flagship commercial hook.',
    fallbackPoster: '/6.webp'
  }
];

const ADMIN_BUILDER_PRESETS = {
  video_1: {
    id: 'video_1',
    btnTitle: '1. PACK: 1 VIDEO',
    btnSub: 'Std: $79 • Ent: $149 • Buyout: $490',
    badge: 'SINGLE 4K VIDEO PACK (1X)',
    clipsCount: 1,
    extraSlots: 0,
    formatsText: '1x 4K Master MP4 (16:9 / 9:16)',
    priceStandard: '79.00',
    priceEnterprise: '149.00',
    priceBuyout: '490.00',
    isShowcaseOnly: false
  },
  video_2: {
    id: 'video_2',
    btnTitle: '2. PACK: 2 VIDEOS',
    btnSub: 'Std: $139 • Ent: $249 • Buyout: $690',
    badge: 'DUO VIDEO PACK (2X)',
    clipsCount: 2,
    extraSlots: 1,
    formatsText: '2x 4K Master MP4 (16:9 / 9:16)',
    priceStandard: '139.00',
    priceEnterprise: '249.00',
    priceBuyout: '690.00',
    isShowcaseOnly: false
  },
  video_3: {
    id: 'video_3',
    btnTitle: '3. PACK: 3 VIDEOS',
    btnSub: 'Std: $189 • Ent: $349 • Buyout: $890',
    badge: 'TRIO VIDEO PACK (3X)',
    clipsCount: 3,
    extraSlots: 2,
    formatsText: '3x 4K Master MP4 (16:9 / 9:16)',
    priceStandard: '189.00',
    priceEnterprise: '349.00',
    priceBuyout: '890.00',
    isShowcaseOnly: false
  },
  video_5: {
    id: 'video_5',
    btnTitle: '4. PACK: 5 VIDEOS',
    btnSub: 'Std: $229 • Ent: $399 • Buyout: $1,090',
    badge: '5-VIDEO REELS VAULT (5X)',
    clipsCount: 5,
    extraSlots: 4,
    formatsText: '5x 4K Master MP4 (9:16 / 16:9)',
    priceStandard: '229.00',
    priceEnterprise: '399.00',
    priceBuyout: '1090.00',
    isShowcaseOnly: false
  },
  video_8: {
    id: 'video_8',
    btnTitle: '5. VAULT: 8 VIDEOS',
    btnSub: 'Std: $279 • Ent: $490 • Buyout: $1,490',
    badge: 'MASTER MOTION VAULT (8X)',
    clipsCount: 8,
    extraSlots: 7,
    formatsText: '8x 4K Master MP4 (16:9 / 9:16)',
    priceStandard: '279.00',
    priceEnterprise: '490.00',
    priceBuyout: '1490.00',
    isShowcaseOnly: false
  }
};

const buildPresetDescription = (presetKey, customCount, aspect = '16:9') => {
  if (presetKey === 'want_ad_showcase') {
    return 'Independent V10 Spec Commercial Concept — Created strictly for directorial & technical motion demonstration (not sold as raw stock download and non-affiliated with any depicted third-party trademarks). Commission a custom 4K commercial for your own brand below in 48–72h.';
  }
  if (presetKey === 'custom_ad') {
    return 'Official V10 Bespoke Spec Commercial — Reference production showcase (not sold as raw stock download). Send us a reference photo of your product/scene & a short creative brief to commission a custom 4K commercial in 48–72h.';
  }
  const cnt = customCount || (presetKey === 'video_8' ? 8 : presetKey === 'video_5' ? 5 : presetKey === 'video_3' ? 3 : presetKey === 'video_2' ? 2 : 1);
  const formatLabel = aspect === '9:16' ? '9:16 Vertical' : '16:9 Widescreen';
  return `${cnt}x 100% IP-Safe Unbranded 4K UHD MP4 Master Video${cnt > 1 ? 's' : ''} (${formatLabel}) — High-energy luxury & commercial motion sequences with zero third-party logos and zero watermarks, engineered for E-Commerce Brands, Paid Social Campaigns & Website Hero Headers. Instant ZIP download + Commercial PDF License.`;
};

const LOCKED_PRICES = {
  SINGLE_CLIP: { standard: '79.00', enterprise: '149.00', buyout: '490.00' },
  BUNDLE_PACK: { standard: '199.00', enterprise: '399.00', buyout: '1290.00' },
  LARGE_MASTER_PACK: { standard: '249.00', enterprise: '490.00', buyout: '1490.00' }
};

const DEFAULT_READY_MOTION_VAULTS = [
  {
    id: 'v10_motion_horology_tech_dining',
    badge: 'FLAGSHIP LUXURY PACK',
    title: 'Horology, Spatial VR Tech & Fine Dining Vault',
    clipsCount: 8,
    formats: '16:9 Cinema + 9:16 Vertical (4K MP4)',
    desc: 'Macro gold chronograph smartwatch, master watchmaker atelier, spatial VR headset commercial transition, and crystal-chandelier champagne gala.',
    priceStandard: LOCKED_PRICES.LARGE_MASTER_PACK.standard,
    priceEnterprise: LOCKED_PRICES.LARGE_MASTER_PACK.enterprise,
    priceBuyout: LOCKED_PRICES.LARGE_MASTER_PACK.buyout,
    defaultAdBrand: 'CHRONOS & CO. GENÈVE',
    defaultAdHook: 'Precision Engineered Beyond Time.',
    defaultAdCta: 'Discover Timepieces',
    aspect: '16:9',
    previewVideoUrl: '',
    downloadZipUrl: 'https://drive.google.com/file/d/1ERBm0OBedjVWpDcxfskT4yriPGSrrlSj/view?usp=sharing',
    fallbackPoster: '/videos/v10-spot-watch-poster.webp'
  },
  {
    id: 'v10_motion_runway_couture',
    badge: 'HAUTE COUTURE & RESORT',
    title: 'Luxury Fashion & Swimwear Runway Vault',
    clipsCount: 10,
    formats: '16:9 Cinema + 9:16 Reels/TikTok (4K MP4)',
    desc: 'Chandelier runway walks, turquoise pleated silk, resort swimwear with pyrotechnic sparks, and Louvre-style glass atrium fashion sequences.',
    priceStandard: LOCKED_PRICES.BUNDLE_PACK.standard,
    priceEnterprise: LOCKED_PRICES.BUNDLE_PACK.enterprise,
    priceBuyout: LOCKED_PRICES.BUNDLE_PACK.buyout,
    defaultAdBrand: 'MAISON AURELIA PARIS',
    defaultAdHook: 'Resort & Couture Collection — Engineered For Spotlight.',
    defaultAdCta: 'Explore Collection',
    aspect: '9:16',
    previewVideoUrl: '',
    downloadZipUrl: 'https://drive.google.com/file/d/1DjPouJfh_WMeXYpvFd2hUMEVvU6Z2RXH/view?usp=sharing',
    fallbackPoster: '/videos/v10-spot-pinkdiamond-poster.webp'
  },
  {
    id: 'v10_motion_symphony_light',
    badge: 'SURREAL SCROLL-STOPPERS',
    title: 'Symphony of Crystal & Luminous Waves Pack',
    clipsCount: 8,
    formats: '16:9 Web Hero + 9:16 Vertical Ad Hooks (4K MP4)',
    desc: 'Frozen crystal orchestras, glowing bioluminescent conductors, golden arcane libraries, and surreal pattern-interrupt hooks that freeze scrolling in 0.8s.',
    priceStandard: LOCKED_PRICES.BUNDLE_PACK.standard,
    priceEnterprise: LOCKED_PRICES.BUNDLE_PACK.enterprise,
    priceBuyout: LOCKED_PRICES.BUNDLE_PACK.buyout,
    defaultAdBrand: 'LUMINA AUDIO LABS',
    defaultAdHook: 'Experience Sound Beyond Human Perception.',
    defaultAdCta: 'Start Free Trial',
    aspect: '16:9',
    previewVideoUrl: '',
    downloadZipUrl: 'https://drive.google.com/file/d/1PO4_19yWpvhe8ixbdJPNgT-_T4ChzquE/view?usp=sharing',
    fallbackPoster: '/videos/v10-spot-jewelry-poster.webp'
  },
  {
    id: 'v10_motion_ugc_asmr_hooks',
    badge: '9:16 PAID SOCIAL HOOKS',
    title: 'UGC, Penthouse Lifestyle & ASMR Studio Vault',
    clipsCount: 10,
    formats: '9:16 Native Vertical (TikTok / IG Reels / Shorts)',
    desc: 'Warm studio ASMR microphone close-ups, penthouse dance lifestyle hooks, night floodlit golf, emerald gallery walks, and candy-world transitions.',
    priceStandard: LOCKED_PRICES.BUNDLE_PACK.standard,
    priceEnterprise: LOCKED_PRICES.BUNDLE_PACK.enterprise,
    priceBuyout: LOCKED_PRICES.BUNDLE_PACK.buyout,
    defaultAdBrand: 'VOXFLOW AI STUDIO',
    defaultAdHook: 'Studio-Grade Content & Voiceovers In 10 Seconds.',
    defaultAdCta: 'Try Free Now',
    aspect: '9:16',
    previewVideoUrl: '',
    downloadZipUrl: 'https://drive.google.com/file/d/1DjPouJfh_WMeXYpvFd2hUMEVvU6Z2RXH/view?usp=sharing',
    fallbackPoster: '/videos/v10-spot-villa-poster.webp'
  },
  {
    id: 'v10_motion_dark_cinema_gaming',
    badge: 'GAMING & TRAILER HOOKS',
    title: 'Dark Cinema, Gothic & Historical Warriors Pack',
    clipsCount: 9,
    formats: '9:16 Vertical + 16:9 Widescreen 4K MP4',
    desc: 'Armored knights, Roman Praetorians & legions, stormy galleon decks, gothic stained-glass libraries, and iron cliffside cages for gaming & entertainment ads.',
    priceStandard: LOCKED_PRICES.BUNDLE_PACK.standard,
    priceEnterprise: LOCKED_PRICES.BUNDLE_PACK.enterprise,
    priceBuyout: LOCKED_PRICES.BUNDLE_PACK.buyout,
    defaultAdBrand: 'IRON THRONE STUDIOS',
    defaultAdHook: 'Forge Your Empire. Play Free On PC & Mobile.',
    defaultAdCta: 'Play Now',
    aspect: '9:16',
    previewVideoUrl: '',
    downloadZipUrl: 'https://drive.google.com/file/d/1ERBm0OBedjVWpDcxfskT4yriPGSrrlSj/view?usp=sharing',
    fallbackPoster: '/v8_roman/roman_1.webp'
  },
  {
    id: 'v10_motion_expedition_nature',
    badge: 'OCEAN APEX & EXPEDITION B-ROLL',
    title: 'Great White Shark, Humpback Whale & Storm Expedition Pack',
    clipsCount: 8,
    formats: '16:9 Widescreen 4K UHD MP4',
    desc: 'Apex Great White Shark underwater caustics, breaching Humpback Whale pelagic sequences, high-altitude storm cliffs, and Arctic wilderness cinematography.',
    priceStandard: LOCKED_PRICES.BUNDLE_PACK.standard,
    priceEnterprise: LOCKED_PRICES.BUNDLE_PACK.enterprise,
    priceBuyout: LOCKED_PRICES.BUNDLE_PACK.buyout,
    defaultAdBrand: 'OCEANIC & NORDIC EXPEDITIONS',
    defaultAdHook: 'Built For Conditions Where Everything Else Fails.',
    defaultAdCta: 'Explore Series',
    aspect: '16:9',
    previewVideoUrl: '',
    downloadZipUrl: 'https://drive.google.com/file/d/1PO4_19yWpvhe8ixbdJPNgT-_T4ChzquE/view?usp=sharing',
    fallbackPoster: '/web/superyachts/preview.webp'
  }
];

const CUSTOM_AD_PACKAGES = [
  {
    id: 'custom_ad_brand_injection_490',
    tierCode: 'standard',
    badge: '24H FAST TURNAROUND',
    title: '24h Brand-Injected Video Ad',
    price: '490.00',
    delivery: '24 Hours SLA',
    summary: 'Pick ANY clean clip from our Motion Vault — we professionally composite your logo, product headline, sound design & end-card.',
    features: [
      '1 Master Commercial Spot (5s, 10s, or 15s)',
      'Delivered in BOTH 9:16 (Reels/TikTok) & 16:9 (Web/YouTube)',
      'Custom typography, logo animation & licensed SFX/Music',
      'Includes Global Commercial Ad Rights (Meta, TikTok, Google)'
    ]
  },
  {
    id: 'custom_ad_bespoke_spot_1490',
    tierCode: 'enterprise',
    popular: true,
    badge: 'MOST POPULAR • FROM YOUR PHOTO',
    title: 'Bespoke 15s Product Commercial',
    price: '1490.00',
    delivery: '48–72 Hours SLA',
    summary: '100% custom-engineered commercial built in Kling 4.0 or Seedance 2.5 directly from YOUR reference photo and short creative brief (beverage, perfume, watch, villa, yacht, or SaaS UI).',
    features: [
      'Animated & directed directly from your reference image + brief',
      'All selected aspect ratios (9:16, 16:9, 1:1, 21:9, 4:5) in 4K UHD',
      'Cinematic SFX, custom color grade & 2 revision rounds included',
      '100% Exclusive Custom Footage + Full Global Enterprise License'
    ]
  },
  {
    id: 'custom_ad_campaign_suite_2490',
    tierCode: 'buyout',
    badge: 'AGENCY A/B PERFORMANCE SUITE',
    title: '30s Flagship Campaign + 3 Ad Hooks',
    price: '2490.00',
    delivery: '4–5 Business Days',
    summary: 'Complete paid-acquisition video arsenal: one 30s flagship commercial PLUS 3 distinct surreal "Scroll-Stopper" opening hooks for Meta/TikTok A/B testing.',
    features: [
      '1x 30s Master Commercial + 3x 15s A/B Hook Variations',
      'All aspect ratios (9:16, 16:9, 1:1, 21:9) + Clean textless masters',
      'Dedicated Creative Direction + Priority WhatsApp/Email Desk',
      '100% Exclusive Market Buyout Certificate (Never resold)'
    ]
  }
];

function printBuiltInProForma({ brand, email, pkgTitle, price, formats, engine, duration }) {
  const win = window.open('', '_blank', 'width=900,height=900');
  if (!win) return;
  const quoteNo = `V10-VID-${Date.now().toString().slice(-6)}`;
  const today = new Date().toISOString().slice(0, 10);
  win.document.write(`
    <html>
      <head>
        <title>B2B Pro-Forma Quote ${quoteNo}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; color: #0f172a; }
          .box { border: 2px solid #0f172a; padding: 32px; border-radius: 12px; }
          h1 { margin: 0 0 8px 0; font-size: 22px; text-transform: uppercase; }
          table { width: 100%; border-collapse: collapse; margin-top: 24px; }
          th, td { border-bottom: 1px solid #cbd5e1; padding: 12px 8px; text-align: left; font-size: 13px; }
          .total { font-size: 20px; font-weight: bold; text-align: right; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="box">
          <h1>AI TOOLS PRO SMART — Visionary Factory V10</h1>
          <p><strong>OFFICIAL B2B PRO-FORMA QUOTE:</strong> ${quoteNo} &nbsp;|&nbsp; <strong>Date:</strong> ${today}</p>
          <p><strong>Client / Brand:</strong> ${brand} (${email})</p>
          <table>
            <thead><tr><th>Commercial Production Deliverable</th><th>Engine / Duration / Formats</th><th>Amount (USD)</th></tr></thead>
            <tbody>
              <tr>
                <td><strong>${pkgTitle}</strong> — Includes Global Commercial Ad License</td>
                <td>${engine || 'Kling 4.0 / Seedance 2.5'} • ${duration || '15s'} • ${formats}</td>
                <td><strong>$${price} USD</strong></td>
              </tr>
            </tbody>
          </table>
          <div class="total">TOTAL DUE: $${price} USD</div>
          <p style="margin-top:24px;font-size:12px;color:#475569;">Contact &amp; Wire Desk: info@aitoolsprosmart.com | https://aitoolsprosmart.com/video-ads</p>
        </div>
        <script>window.onload = () => window.print();</script>
      </body>
    </html>
  `);
  win.document.close();
}

// ============================================================================
// UNIFORM 16:9 & 9:16 VIDEO STAGE COMPONENT (LIGHTWEIGHT METADATA + HOVER PLAY)
// ============================================================================
function UniformShowcaseMediaStage({
  videoUrl,
  posterUrl,
  title,
  aspect = '16:9',
  controls = false,
  isAdmin = false,
  adminBtnClass = 'top-3 right-3',
  onOpenCinema
}) {
  const isVertical = aspect === '9:16' || aspect === '4:5' || aspect === '3:4';
  const targetMediaUrl = videoUrl || posterUrl;
  const previewVideoSrc = withBrightPreviewFragment(videoUrl, 1.5);
  const safePosterFallback = posterUrl || '/og/og-storyboard-animatic-studio.jpg';
  const mainVideoRef = useRef(null);
  const bgVideoRef = useRef(null);
  const [isHoverPlaying, setIsHoverPlaying] = useState(false);

  const seekBrightPreviewFrame = (videoEl) => {
    if (!videoEl || isHoverPlaying) return;
    const dur = videoEl.duration;
    if (Number.isFinite(dur) && dur > 0.6 && videoEl.currentTime < 0.25) {
      try {
        videoEl.currentTime = Math.min(1.5, Math.max(0.5, dur * 0.22));
      } catch {
        // ignore seek restrictions on streaming sources
      }
    }
  };

  const startHoverPlayback = () => {
    if (!videoUrl) return;
    setIsHoverPlaying(true);
    const v = mainVideoRef.current;
    if (v) {
      v.muted = true;
      const p = v.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
    const bg = bgVideoRef.current;
    if (bg) {
      bg.muted = true;
      const bp = bg.play();
      if (bp && typeof bp.catch === 'function') bp.catch(() => {});
    }
  };

  const stopHoverPlayback = () => {
    setIsHoverPlaying(false);
    if (mainVideoRef.current) {
      mainVideoRef.current.pause();
    }
    if (bgVideoRef.current) {
      bgVideoRef.current.pause();
    }
  };

  const handleStageTap = (e) => {
    if (e.target.closest('button') || e.target.closest('a')) return;
    if (onOpenCinema) {
      onOpenCinema();
      return;
    }
    if (videoUrl) {
      if (isHoverPlaying) stopHoverPlayback();
      else startHoverPlayback();
    }
  };

  return (
    <div
      className="relative w-full h-64 sm:h-72 bg-[#05070E] overflow-hidden flex items-center justify-center border-b border-white/10 group/stage cursor-pointer"
      data-v10-protected="true"
      onMouseEnter={startHoverPlayback}
      onMouseLeave={stopHoverPlayback}
      onClick={handleStageTap}
      onContextMenu={(e) => !isAdmin && e.preventDefault()}
    >
      {videoUrl ? (
        <>
          {isVertical && (
            <video
              ref={bgVideoRef}
              src={previewVideoSrc}
              poster={posterUrl || undefined}
              preload="metadata"
              onLoadedMetadata={(e) => seekBrightPreviewFrame(e.currentTarget)}
              muted
              loop
              playsInline
              draggable={false}
              onContextMenu={(e) => !isAdmin && e.preventDefault()}
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover blur-xl opacity-35 scale-110 pointer-events-none select-none"
            />
          )}
          <video
            ref={mainVideoRef}
            src={previewVideoSrc}
            poster={posterUrl || undefined}
            preload="metadata"
            onLoadedMetadata={(e) => seekBrightPreviewFrame(e.currentTarget)}
            muted
            loop
            playsInline
            controls={controls}
            controlsList={isAdmin ? undefined : 'nodownload noplaybackrate'}
            disablePictureInPicture={!isAdmin}
            draggable={isAdmin}
            onContextMenu={(e) => !isAdmin && e.preventDefault()}
            className={`relative z-10 w-full h-full select-none transition-transform duration-500 ${isVertical ? 'object-contain' : 'object-cover group-hover/stage:scale-[1.03]'}`}
          />
        </>
      ) : (
        <img
          src={safePosterFallback}
          alt={title}
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.getAttribute('data-fb') !== '1') {
              e.currentTarget.setAttribute('data-fb', '1');
              e.currentTarget.src = '/og/og-storyboard-animatic-studio.jpg';
            }
          }}
          draggable={isAdmin}
          onContextMenu={(e) => !isAdmin && e.preventDefault()}
          className="w-full h-full object-cover group-hover/stage:scale-105 transition-transform duration-700 select-none"
        />
      )}

      {/* Subtle Cinema Hover / Tap Indicator */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 via-black/30 to-transparent z-20" />
      <div className="absolute bottom-2.5 left-3 right-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/80 border border-white/20 text-[9px] font-black uppercase tracking-wider text-white/95 backdrop-blur-md">
          {isHoverPlaying ? (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Playing Preview</span>
            </>
          ) : (
            <>
              <Play size={10} className="text-[#F3E5AB]" />
              <span>{videoUrl ? 'Hover Preview • Click Cinema' : 'Click Cinema Preview'}</span>
            </>
          )}
        </span>
        {onOpenCinema && (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#C5A059]/90 text-slate-950 text-[9px] font-black uppercase tracking-wider shadow">
            <Maximize2 size={10} /> Cinema + Grab Frame
          </span>
        )}
      </div>

      {isAdmin && targetMediaUrl && (
        <V10AdminDownloadBtn
          isAdmin={isAdmin}
          url={targetMediaUrl}
          filename={`${title || 'V10_Motion_Master'}_4K`}
          className={`absolute ${adminBtnClass} z-30`}
        />
      )}
    </div>
  );
}

// ============================================================================
// QUICK ADMIN "+" UPLOAD MODAL
// ============================================================================
function QuickAdminPlusModal({ isOpen, initialMode = 'showcase_only', onClose }) {
  const [uploadMode, setUploadMode] = useState(initialMode);
  const [title, setTitle] = useState('');
  const [nicheTag, setNicheTag] = useState('UNOFFICIAL SPEC AD • CONCEPT SHOWCASE');
  const [aspectFormat, setAspectFormat] = useState('16:9');
  const [uploadedCloudUrl, setUploadedCloudUrl] = useState('');
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [isSavingDoc, setIsSavingDoc] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setUploadMode(initialMode);
    if (initialMode === 'want_ad_showcase') {
      setNicheTag('UNOFFICIAL SPEC AD • CONCEPT SHOWCASE');
    } else if (initialMode === 'single_clip') {
      setNicheTag('SINGLE 4K CLIP');
    } else {
      setNicheTag('UNOFFICIAL SPEC AD • CONCEPT SHOWCASE');
    }
    if (!isOpen) {
      setUploadedCloudUrl('');
      setTitle('');
      setIsUploadingFile(false);
      setIsSavingDoc(false);
    }
  }, [initialMode, isOpen]);

  if (!isOpen) return null;

  const isWantAdBoxMode = uploadMode === 'want_ad_showcase';

  const handleSelectAndUploadVideo = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
    }

    setIsUploadingFile(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('upload_preset', data.CLOUDINARY_UPLOAD_PRESET);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${data.CLOUDINARY_CLOUD_NAME}/video/upload`,
        { method: 'POST', body: fd }
      );
      const resJson = await res.json();
      if (resJson.error) throw new Error(resJson.error.message);

      if (resJson.width && resJson.height) {
        setAspectFormat(resJson.height > resJson.width ? '9:16' : '16:9');
      }

      setUploadedCloudUrl(resJson.secure_url);
      if (typeof v8Toast !== 'undefined') {
        v8Toast.success('✅ Video uploaded — live preview & aspect ratio ready below!');
      }
    } catch (err) {
      if (typeof v8Toast !== 'undefined') v8Toast.error(`Upload error: ${err.message}`);
    } finally {
      setIsUploadingFile(false);
      e.target.value = null;
    }
  };

  const handleQuickSubmit = async (e) => {
    e.preventDefault();
    if (!uploadedCloudUrl) {
      if (typeof v8Toast !== 'undefined') v8Toast.error('Please select an .mp4 video file first!');
      return;
    }
    setIsSavingDoc(true);
    try {
      const finalTitle = title.trim() || 'V10 Spec Commercial Concept';
      const isNotForRawSale = uploadMode === 'showcase_only' || uploadMode === 'want_ad_showcase';

      await addDoc(collection(db, 'v10_motion_studio_items'), {
        itemType: uploadMode,
        forSale: !isNotForRawSale,
        title: finalTitle,
        badge: nicheTag.trim().toUpperCase(),
        aspect: aspectFormat,
        clipsCount: 1,
        desc: isWantAdBoxMode
          ? buildPresetDescription('want_ad_showcase')
          : isNotForRawSale
          ? buildPresetDescription('custom_ad')
          : buildPresetDescription('video_1'),
        previewVideoUrl: uploadedCloudUrl,
        extraVideoUrls: [],
        downloadZipUrl: '',
        priceStandard: isNotForRawSale ? '0.00' : LOCKED_PRICES.SINGLE_CLIP.standard,
        priceEnterprise: isNotForRawSale ? '0.00' : LOCKED_PRICES.SINGLE_CLIP.enterprise,
        priceBuyout: isNotForRawSale ? '0.00' : LOCKED_PRICES.SINGLE_CLIP.buyout,
        createdAt: serverTimestamp()
      });

      if (typeof v8Toast !== 'undefined') {
        v8Toast.success(
          isWantAdBoxMode
            ? '🎬 Spec Commercial added to "Want A Commercial Like This?" showcase!'
            : isNotForRawSale
            ? '🎬 Showcase commercial published!'
            : '✅ Single 4K clip published ($79 / $149 / $490)!'
        );
      }
      setUploadedCloudUrl('');
      setTitle('');
      onClose();
    } catch (err) {
      if (typeof v8Toast !== 'undefined') v8Toast.error(`Error: ${err.message}`);
    } finally {
      setIsSavingDoc(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999999] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 font-sans text-white"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl bg-[#0B101C] border-2 border-[#C5A059]/80 shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-4 bg-[#070A12] border-b border-white/10 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#F3E5AB]">
              {isWantAdBoxMode
                ? 'SPEC COMMERCIAL PORTFOLIO • ADMIN UPLOAD'
                : 'QUICK VIDEO PUBLISHER • ADMIN ONLY'}
            </span>
            <h3 className="text-lg font-black uppercase text-white mt-0.5">
              {isWantAdBoxMode
                ? 'Upload 16:9 or 9:16 Spec Commercial (.MP4)'
                : 'Upload .MP4 Master From Computer'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-[#C5A059] text-white hover:text-black cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleQuickSubmit} className="p-6 space-y-4 text-left">
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                setUploadMode('want_ad_showcase');
                setNicheTag('UNOFFICIAL SPEC AD • CONCEPT SHOWCASE');
              }}
              className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                uploadMode === 'want_ad_showcase'
                  ? 'bg-amber-500/25 border-[#F3E5AB] text-white'
                  : 'bg-[#060911] border-white/10 text-slate-400'
              }`}
            >
              <div className="text-[9px] font-black uppercase text-[#F3E5AB]">Want Ad Like This?</div>
              <div className="text-[11px] font-black mt-0.5">SPEC AD BOX</div>
            </button>
            <button
              type="button"
              onClick={() => {
                setUploadMode('showcase_only');
                setNicheTag('UNOFFICIAL SPEC AD • CONCEPT SHOWCASE');
              }}
              className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                uploadMode === 'showcase_only'
                  ? 'bg-fuchsia-500/25 border-fuchsia-300 text-white'
                  : 'bg-[#060911] border-white/10 text-slate-400'
              }`}
            >
              <div className="text-[9px] font-black uppercase text-fuchsia-300">Top Showcase</div>
              <div className="text-[11px] font-black mt-0.5">HERO PORTFOLIO</div>
            </button>
            <button
              type="button"
              onClick={() => {
                setUploadMode('single_clip');
                setNicheTag('SINGLE 4K CLIP');
              }}
              className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                uploadMode === 'single_clip'
                  ? 'bg-sky-500/25 border-sky-300 text-white'
                  : 'bg-[#060911] border-white/10 text-slate-400'
              }`}
            >
              <div className="text-[9px] font-black uppercase text-sky-300">Single Clip</div>
              <div className="text-[11px] font-black mt-0.5">$79 FOR SALE</div>
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-wider text-[#F3E5AB] block">
              Select Video Format (Auto-detected on upload, or click to switch):
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setAspectFormat('16:9')}
                className={`py-2.5 px-3 rounded-xl border font-black text-xs uppercase flex items-center justify-center gap-2 cursor-pointer transition ${
                  aspectFormat === '16:9'
                    ? 'bg-[#C5A059] text-slate-950 border-[#F3E5AB]'
                    : 'bg-[#060911] text-slate-300 border-white/15 hover:border-white/35'
                }`}
              >
                <Monitor size={14} />
                <span>16:9 Horizontal</span>
              </button>
              <button
                type="button"
                onClick={() => setAspectFormat('9:16')}
                className={`py-2.5 px-3 rounded-xl border font-black text-xs uppercase flex items-center justify-center gap-2 cursor-pointer transition ${
                  aspectFormat === '9:16'
                    ? 'bg-sky-400 text-slate-950 border-sky-200'
                    : 'bg-[#060911] text-slate-300 border-white/15 hover:border-white/35'
                }`}
              >
                <Smartphone size={14} />
                <span>9:16 Vertical Reels</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Descriptive Title (e.g. Iconic Red Soda Macro Spec Ad)"
              className="w-full bg-[#060911] border border-white/20 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white outline-none"
            />
            <input
              type="text"
              value={nicheTag}
              onChange={(e) => setNicheTag(e.target.value)}
              placeholder="UNOFFICIAL SPEC AD • CONCEPT SHOWCASE"
              className="w-full bg-[#060911] border border-white/20 rounded-xl px-3 py-2.5 text-xs font-bold text-white outline-none"
            />
          </div>

          <div className="rounded-2xl border-2 border-dashed border-[#C5A059]/65 bg-[#060912] p-4 text-center relative overflow-hidden">
            <input
              type="file"
              accept="video/*"
              ref={fileInputRef}
              onChange={handleSelectAndUploadVideo}
              className="hidden"
            />

            {isUploadingFile ? (
              <div className="py-10 flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-10 h-10 text-[#F3E5AB] animate-spin" />
                <span className="text-xs font-black uppercase tracking-wider text-[#F3E5AB]">
                  Uploading {aspectFormat} MP4 Spec Ad — please wait...
                </span>
              </div>
            ) : uploadedCloudUrl ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase text-emerald-400">
                    <CheckCircle2 size={14} /> {aspectFormat} Spec Ad Ready ✓
                  </span>
                  <div className="flex items-center gap-1.5">
                    <V10AdminDownloadBtn
                      isAdmin={true}
                      compact
                      url={uploadedCloudUrl}
                      filename={`${title || 'V10_Quick_Spec_Ad'}_4K`}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current && fileInputRef.current.click()}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-[#C5A059] text-white hover:text-black text-[10px] font-black uppercase cursor-pointer"
                    >
                      Replace Video
                    </button>
                  </div>
                </div>
                <div className="relative w-full h-52 rounded-xl overflow-hidden bg-black border border-emerald-400/60 flex items-center justify-center">
                  <video
                    src={uploadedCloudUrl}
                    controls
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
                className="py-7 flex flex-col items-center justify-center cursor-pointer"
              >
                <UploadCloud className="w-9 h-9 text-[#F3E5AB] mb-2" />
                <span className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#F3E5AB] text-black font-black text-xs uppercase inline-block">
                  Select 16:9 or 9:16 .MP4 From Computer
                </span>
                <p className="text-[11px] text-slate-400 mt-2">
                  Instant live preview appears inside this box before publishing.
                </p>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isUploadingFile || isSavingDoc || !uploadedCloudUrl}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] text-black font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45"
          >
            {isSavingDoc ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                <span>Publishing...</span>
              </>
            ) : (
              <>
                <Plus size={15} strokeWidth={3} />
                <span>Publish Spec Commercial To Page</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>,
    document.body
  );
}

// ============================================================================
// BUYER'S GUIDE MODAL (100% UNTOUCHED)
// ============================================================================
function MotionStudioBuyerGuideModal({ isOpen, onClose, onJumpToCustom }) {
  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999999] bg-[#040710]/90 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 font-sans"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-[2rem] bg-gradient-to-b from-[#0E1B33] via-[#091222] to-[#060B15] border-2 border-[#C5A059]/70 shadow-2xl overflow-hidden text-white"
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-sky-400 via-[#F3E5AB] to-fuchsia-400" />
        <div className="px-6 sm:px-8 pt-6 pb-4 border-b border-white/10 flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-300/40 text-cyan-200 text-[10px] font-black uppercase tracking-[0.2em]">
              <Clapperboard size={12} /> Buyer&apos;s Guide • Video Packs &amp; Custom Commercials
            </span>
            <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white mt-2">
              How Commercial Licensing &amp; Custom Ads Work
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2.5 rounded-full bg-white/10 hover:bg-[#F3E5AB] text-slate-200 hover:text-slate-950 transition cursor-pointer shrink-0"
          >
            <X size={18} strokeWidth={2.6} />
          </button>
        </div>

        <div className="px-6 sm:px-8 py-6 space-y-4 max-h-[68vh] overflow-y-auto text-left">
          <div className="rounded-2xl bg-[#07101E] border border-sky-400/30 p-4">
            <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-cyan-300">
              1. Ready Packs: 1-Video ($79), 2-Video ($139), 3-Video ($189), 5-Video ($229) &amp; Vaults ($199+)
            </h4>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              100% IP-clean unbranded 4K `.mp4` sequences ready for Meta/TikTok ads and luxury website heroes. Available under Standard, Global Enterprise, or Exclusive Market Buyout (permanently retired from public sale).
            </p>
          </div>

          <div className="rounded-2xl bg-[#07101E] border border-fuchsia-400/30 p-4">
            <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-fuchsia-300">
              2. Bespoke Commercials In Kling 4.0 &amp; Seedance 2.5
            </h4>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Upload or link a <strong className="text-[#F3E5AB]">reference photo of your product/scene</strong>, select your engine (Kling 4.0 or Seedance 2.5), aspect ratio, and duration (5s, 10s, 15s, or 30s) — our studio delivers your finished 4K commercial in 48–72h!
            </p>
          </div>

          <div className="rounded-2xl bg-[#07101E] border border-amber-400/30 p-4">
            <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#F3E5AB]">
              3. Portfolio Spec Commercials Disclaimer
            </h4>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Showcase spec commercials are independent directorial concepts created solely for technical motion demonstration and are never sold as downloadable stock files nor affiliated with or endorsed by any depicted third-party trademarks.
            </p>
          </div>
        </div>

        <div className="px-6 sm:px-8 py-4 bg-[#050912] border-t border-white/10 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              if (onJumpToCustom) onJumpToCustom();
            }}
            className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] text-[#0B0E14] font-black text-xs uppercase tracking-widest flex items-center gap-2 cursor-pointer"
          >
            <span>Configure Custom Commercial</span>
            <ArrowRight size={15} strokeWidth={2.8} />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
// === END OF PART 1 OF 2 — PASTE PART 2 IMMEDIATELY BELOW ===
// ============================================================================
// CONTINUATION OF FILE: src/video/V10MotionAdStudio.jsx (PART 2 OF 2)
// ============================================================================
// INTERACTIVE CINEMA PLAYER, BRAND AD SIMULATOR & 1-CLICK HERO FRAME GRABBER
// ============================================================================
function LiveVideoAdSimulatorModal({ item, isAdmin = false, onClose, onLicensePack, onOrderBrandInjection }) {
  const b2b = useMemo(() => formatVideoItemForB2B(item), [item]);
  const [simMode, setSimMode] = useState(b2b?.isVertical ? 'reels' : 'cinema');
  const [brandName, setBrandName] = useState(item?.defaultAdBrand || 'YOUR BRAND NAME');
  const [hookText, setHookText] = useState(item?.defaultAdHook || b2b?.cleanTitle || 'Upgrade Your Visual Standard.');
  const [ctaText, setCtaText] = useState(item?.defaultAdCta || 'Shop Now');
  const [muted, setMuted] = useState(true);
  const [activeClipIdx, setActiveClipIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [corsBlockedUrl, setCorsBlockedUrl] = useState('');
  const [localOverrideUrl, setLocalOverrideUrl] = useState('');
  const [localOverrideName, setLocalOverrideName] = useState('');
  const [capturedFrame, setCapturedFrame] = useState(null);
  const [captureError, setCaptureError] = useState('');

  const simVideoRef = useRef(null);
  const modalLocalFileRef = useRef(null);

  const videoPlaylist = useMemo(() => {
    if (!item) return [];
    return [item.previewVideoUrl, ...(item.extraVideoUrls || [])].filter(Boolean);
  }, [item]);

  const hasMultipleVideos = videoPlaylist.length > 1;
  const activeVideoUrl = localOverrideUrl || videoPlaylist[activeClipIdx] || '';
  const useCors = canUseAnonymousCors(activeVideoUrl) && corsBlockedUrl !== activeVideoUrl;

  useEffect(() => {
    return () => {
      if (localOverrideUrl) URL.revokeObjectURL(localOverrideUrl);
    };
  }, [localOverrideUrl]);

  useEffect(() => {
    const vidEl = simVideoRef.current;
    if (vidEl && activeVideoUrl) {
      vidEl.currentTime = 0;
      const playPromise = vidEl.play();
      if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
    }
  }, [activeClipIdx, activeVideoUrl, useCors]);

  const selectClipIndex = (nextIdx) => {
    setLocalOverrideUrl('');
    setActiveClipIdx(nextIdx);
    setDuration(0);
    setCurrentTime(0);
    setCaptureError('');
  };

  const goPrevClip = () => {
    if (!hasMultipleVideos) return;
    selectClipIndex((activeClipIdx - 1 + videoPlaylist.length) % videoPlaylist.length);
  };

  const goNextClip = () => {
    if (!hasMultipleVideos) return;
    selectClipIndex((activeClipIdx + 1) % videoPlaylist.length);
  };

  const togglePlayPause = () => {
    const v = simVideoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  const stepFrame = (deltaSeconds) => {
    const v = simVideoRef.current;
    if (!v) return;
    v.pause();
    const next = Math.max(0, Math.min(v.duration || 0, (v.currentTime || 0) + deltaSeconds));
    v.currentTime = next;
    setCurrentTime(next);
  };

  const handleCaptureModalFrame = () => {
    const v = simVideoRef.current;
    if (!v) {
      setCaptureError('This vault item uses a static cover poster. Load a local .MP4 / .WEBM clip below to scrub and capture 4K sRGB frames.');
      return;
    }
    v.pause();
    const res = captureCleanFrameFromVideo(v);
    if (!res.ok) {
      setCaptureError(res.message);
      if (typeof v8Toast !== 'undefined') v8Toast.error(res.message);
      return;
    }
    setCaptureError('');
    setCapturedFrame(res);
    if (typeof v8Toast !== 'undefined') {
      v8Toast.success(`Captured clean sRGB frame (${res.width}×${res.height} · 0 EXIF)`);
    }
  };

  const handleModalLocalVideoSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localOverrideUrl) URL.revokeObjectURL(localOverrideUrl);
    const objUrl = URL.createObjectURL(file);
    setLocalOverrideUrl(objUrl);
    setLocalOverrideName(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
    setCapturedFrame(null);
    setCaptureError('');
    e.target.value = '';
  };

  useEffect(() => {
    if (!item || !hasMultipleVideos) return;
    const onKeyDown = (e) => {
      const tag = (e.target?.tagName || '').toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveClipIdx((prev) => (prev - 1 + videoPlaylist.length) % videoPlaylist.length);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveClipIdx((prev) => (prev + 1) % videoPlaylist.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, hasMultipleVideos, videoPlaylist.length]);

  if (!item || !b2b) return null;
  const isShowcaseOnly = b2b.isShowcaseOnly;

  return createPortal(
    <div className="fixed inset-0 z-[9999999] bg-[#04070F]/92 backdrop-blur-2xl flex items-center justify-center p-3 sm:p-5 font-sans text-white" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        data-v10-protected="true"
        data-testid="v10-cinema-modal"
        onContextMenu={(e) => !isAdmin && e.preventDefault()}
        className="w-full max-w-6xl rounded-[2rem] bg-[#0B111E] border-2 border-[#C5A059]/65 shadow-2xl overflow-hidden flex flex-col lg:flex-row max-h-[94vh]"
      >
        <input
          ref={modalLocalFileRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime,video/*"
          onChange={handleModalLocalVideoSelect}
          className="hidden"
        />

        {/* LEFT STAGE: CINEMA PLAYER + FRAME-ACCURATE SCRUBBER + CAPTURE BRIDGE */}
        <div className="lg:w-3/5 bg-[#05070C] p-4 sm:p-5 flex flex-col gap-3 relative border-b lg:border-b-0 lg:border-r border-white/10 overflow-y-auto">
          <div className="w-full flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex flex-wrap rounded-xl bg-[#0F172A] border border-white/15 p-1 gap-1">
              <button type="button" onClick={() => setSimMode('cinema')} className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition ${simMode === 'cinema' ? 'bg-emerald-400 text-slate-950' : 'text-slate-300 hover:text-white'}`}>
                <Film size={13} /> Clean Cinema
              </button>
              <button type="button" onClick={() => setSimMode('reels')} className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition ${simMode === 'reels' ? 'bg-sky-400 text-slate-950' : 'text-slate-300 hover:text-white'}`}>
                <Smartphone size={13} /> 9:16 Reels
              </button>
              <button type="button" onClick={() => setSimMode('web')} className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition ${simMode === 'web' ? 'bg-[#F3E5AB] text-slate-950' : 'text-slate-300 hover:text-white'}`}>
                <Monitor size={13} /> 16:9 Hero
              </button>
            </div>

            <div className="flex items-center gap-2">
              {hasMultipleVideos && !localOverrideUrl && (
                <span className="px-2.5 py-1.5 rounded-lg bg-[#C5A059]/20 border border-[#C5A059]/50 text-[#F3E5AB] text-[10px] font-black uppercase tracking-wider">
                  Clip {activeClipIdx + 1}/{videoPlaylist.length}
                </span>
              )}
              {activeVideoUrl && (
                <button type="button" onClick={() => setMuted((m) => !m)} className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer">
                  {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                  <span>{muted ? 'Muted' : 'Sound'}</span>
                </button>
              )}
              {isAdmin && (activeVideoUrl || item.fallbackPoster) && (
                <V10AdminDownloadBtn
                  isAdmin={isAdmin}
                  url={activeVideoUrl || item.fallbackPoster}
                  filename={`${b2b.cleanTitle || 'V10_Sim_Video'}_Clip_${activeClipIdx + 1}`}
                />
              )}
            </div>
          </div>

          <div className="w-full flex items-center justify-center">
            <div className={`relative overflow-hidden rounded-2xl border-2 border-white/20 bg-black shadow-2xl flex items-center justify-center group ${simMode === 'reels' ? 'w-[240px] sm:w-[270px] aspect-[9/16]' : 'w-full aspect-video'}`}>
              {activeVideoUrl ? (
                <video
                  key={`${activeVideoUrl}_${useCors ? 'cors' : 'nocors'}`}
                  ref={simVideoRef}
                  src={activeVideoUrl}
                  crossOrigin={useCors ? 'anonymous' : undefined}
                  preload="metadata"
                  autoPlay
                  loop={!hasMultipleVideos}
                  onEnded={() => { if (hasMultipleVideos && !localOverrideUrl) goNextClip(); }}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
                  onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
                  onError={() => {
                    if (useCors) setCorsBlockedUrl(activeVideoUrl);
                  }}
                  muted={muted}
                  playsInline
                  controlsList={isAdmin ? undefined : 'nodownload noplaybackrate'}
                  disablePictureInPicture={!isAdmin}
                  draggable={isAdmin}
                  onContextMenu={(e) => !isAdmin && e.preventDefault()}
                  className="w-full h-full object-contain bg-black select-none"
                />
              ) : item.fallbackPoster ? (
                <img
                  src={item.fallbackPoster}
                  alt={b2b.cleanTitle}
                  draggable={isAdmin}
                  onContextMenu={(e) => !isAdmin && e.preventDefault()}
                  className="w-full h-full object-cover select-none"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#13203B] via-[#0B1324] to-[#1E1233] flex flex-col items-center justify-center p-6 text-center">
                  <Film className="w-12 h-12 text-[#F3E5AB] mb-2 opacity-80" />
                  <span className="text-[11px] font-black uppercase text-white">{b2b.cleanTitle}</span>
                </div>
              )}

              {simMode !== 'cinema' && (
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/35" />
              )}

              {videoPlaylist.length > 0 && !localOverrideUrl && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (hasMultipleVideos) goPrevClip();
                      else if (simVideoRef.current) { simVideoRef.current.currentTime = 0; simVideoRef.current.play().catch(() => {}); }
                    }}
                    title={hasMultipleVideos ? 'Previous Clip' : 'Replay Clip'}
                    className={`absolute left-2.5 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-black/70 hover:bg-[#F3E5AB] text-white hover:text-slate-950 border border-[#F3E5AB]/60 flex items-center justify-center shadow-lg transition cursor-pointer ${!hasMultipleVideos ? 'opacity-45 hover:opacity-100' : ''}`}
                  >
                    <ChevronLeft size={20} strokeWidth={2.8} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (hasMultipleVideos) goNextClip();
                      else if (simVideoRef.current) { simVideoRef.current.currentTime = 0; simVideoRef.current.play().catch(() => {}); }
                    }}
                    title={hasMultipleVideos ? 'Next Clip' : 'Replay Clip'}
                    className={`absolute right-2.5 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-black/70 hover:bg-[#F3E5AB] text-white hover:text-slate-950 border border-[#F3E5AB]/60 flex items-center justify-center shadow-lg transition cursor-pointer ${!hasMultipleVideos ? 'opacity-45 hover:opacity-100' : ''}`}
                  >
                    <ChevronRight size={20} strokeWidth={2.8} />
                  </button>
                </>
              )}

              {simMode === 'reels' && (
                <div className="absolute inset-0 p-4 flex flex-col justify-between pointer-events-none text-left">
                  <span className="self-start px-2 py-0.5 rounded bg-black/60 border border-white/20 text-[9px] font-black uppercase text-amber-300">
                    {isShowcaseOnly ? 'Unofficial Spec Concept' : 'Sponsored • Reel Ad'}
                  </span>
                  <div className="space-y-2">
                    <div className="inline-block px-2.5 py-1 rounded-md bg-white/15 backdrop-blur-md text-[10px] font-black uppercase text-[#F3E5AB]">{brandName}</div>
                    <h4 className="text-sm font-black text-white leading-snug">{hookText}</h4>
                    <div className="w-full py-2 rounded-xl bg-gradient-to-r from-sky-400 to-cyan-300 text-slate-950 font-black text-xs uppercase text-center">{ctaText} →</div>
                  </div>
                </div>
              )}

              {simMode === 'web' && (
                <div className="absolute inset-0 p-5 sm:p-7 flex flex-col justify-between pointer-events-none text-left">
                  <div className="flex items-center justify-between border-b border-white/15 pb-2">
                    <span className="text-xs font-black uppercase tracking-[0.22em] text-[#F3E5AB]">{brandName}</span>
                    <span className="px-2.5 py-1 rounded bg-[#C5A059] text-slate-950 text-[9px] font-black uppercase">{ctaText}</span>
                  </div>
                  <div className="max-w-md space-y-2">
                    <h4 className="text-base sm:text-xl font-black uppercase text-white leading-tight">{hookText}</h4>
                    <div className="inline-block px-4 py-2 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] text-slate-950 font-black text-[10px] uppercase">{ctaText}</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* FRAME-ACCURATE SCRUBBER & 1-CLICK HERO FRAME GRABBER BAR */}
          <div className="rounded-2xl bg-[#0A101E] border border-white/15 p-3 space-y-2.5">
            {activeVideoUrl ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlayPause}
                  className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[10px] font-black uppercase flex items-center gap-1 cursor-pointer"
                >
                  {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => stepFrame(-1 / 30)}
                  className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-slate-200 text-[10px] font-black flex items-center gap-0.5 cursor-pointer"
                  title="Previous Frame"
                >
                  <SkipBack size={11} /> -1F
                </button>
                <button
                  type="button"
                  onClick={() => stepFrame(1 / 30)}
                  className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-slate-200 text-[10px] font-black flex items-center gap-0.5 cursor-pointer"
                  title="Next Frame"
                >
                  +1F <SkipForward size={11} />
                </button>
                <div className="flex-1 min-w-[140px] flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={duration || 1}
                    step={0.01}
                    value={Math.min(currentTime, duration || 1)}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      if (simVideoRef.current) {
                        simVideoRef.current.pause();
                        simVideoRef.current.currentTime = next;
                      }
                      setCurrentTime(next);
                    }}
                    aria-label="Cinema modal frame scrubber"
                    className="w-full accent-[#F3E5AB] cursor-pointer"
                  />
                  <span className="font-mono text-[10px] font-bold text-[#F3E5AB] shrink-0">
                    {formatVideoTimecode(currentTime)} / {formatVideoTimecode(duration)}
                  </span>
                </div>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCaptureModalFrame}
                data-testid="v10-modal-capture-frame-btn"
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 hover:brightness-110 text-slate-950 font-black text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
              >
                <Camera size={13} />
                <span>Capture Clean sRGB Frame (0 EXIF)</span>
              </button>

              <button
                type="button"
                onClick={() => modalLocalFileRef.current?.click()}
                className="px-3 py-2.5 rounded-xl bg-white/5 hover:bg-[#C5A059]/25 border border-white/15 hover:border-[#F3E5AB]/50 text-slate-200 hover:text-[#F3E5AB] font-black text-[10px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                <UploadCloud size={13} />
                <span>{localOverrideUrl ? 'Swap Local Video' : 'Load Local .MP4/.WEBM'}</span>
              </button>
            </div>

            {captureError && (
              <div className="rounded-xl bg-amber-500/15 border border-amber-400/50 p-3 flex items-start gap-2 text-[11px] text-amber-100 text-left">
                <AlertTriangle size={14} className="text-amber-300 shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <p>{captureError}</p>
                  <button
                    type="button"
                    onClick={() => modalLocalFileRef.current?.click()}
                    className="px-2.5 py-1 rounded-lg bg-[#F3E5AB] text-slate-950 font-black text-[9px] uppercase cursor-pointer"
                  >
                    Select Local .MP4 / .WEBM (100% Private)
                  </button>
                </div>
              </div>
            )}

            {capturedFrame && (
              <CapturedFrameBridgeActions
                compact
                capturedFrame={capturedFrame}
                sourceTitle={localOverrideName || b2b.cleanTitle}
                onBeforeNavigate={onClose}
              />
            )}
          </div>

          {hasMultipleVideos && !localOverrideUrl && (
            <div className="w-full flex flex-wrap items-center justify-center gap-1.5">
              {videoPlaylist.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveClipIdx(idx)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition cursor-pointer border ${idx === activeClipIdx ? 'bg-[#F3E5AB] text-slate-950 border-[#F3E5AB] shadow-md' : 'bg-[#0F172A] text-slate-300 border-white/15 hover:border-[#F3E5AB]/60 hover:text-white'}`}
                >
                  Clip #{idx + 1}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT PANEL: B2B METADATA + BRAND SIMULATOR + LICENSE ACTIONS */}
        <div className="lg:w-2/5 p-5 sm:p-6 flex flex-col justify-between overflow-y-auto text-left space-y-4">
          <div className="space-y-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  <span className="px-2 py-0.5 rounded bg-[#C5A059]/20 border border-[#C5A059]/50 text-[#F3E5AB] text-[9px] font-black uppercase">
                    {b2b.industryBadge}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-sky-200 text-[9px] font-black uppercase">
                    {b2b.aspectPill}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-black uppercase text-white leading-snug">{b2b.cleanTitle}</h3>
                <p className="text-[10px] font-bold text-emerald-300 mt-0.5">{b2b.resolutionBadge}</p>
              </div>
              <button type="button" onClick={onClose} aria-label="Close cinema modal" className="p-2 rounded-full bg-white/10 hover:bg-[#C5A059] text-white hover:text-slate-950 cursor-pointer shrink-0">
                <X size={17} />
              </button>
            </div>

            <div className="rounded-xl bg-[#070B14] border border-white/10 p-3 text-[11px] text-slate-300 leading-relaxed">
              <strong className="text-[#F3E5AB] uppercase block text-[9px] tracking-wider mb-0.5">Commercial License Summary</strong>
              {b2b.licenseSummary}
            </div>

            <div className="space-y-2.5 pt-1 border-t border-white/10">
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Live Brand Overlay Simulator</div>
              <div>
                <label className="block text-[10px] font-black uppercase text-[#F3E5AB] mb-1">Your Brand Name</label>
                <input type="text" value={brandName} onChange={(e) => setBrandName(e.target.value)} className="w-full bg-[#060A12] border border-white/20 rounded-xl px-3.5 py-2 text-xs font-bold text-white outline-none" />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase text-[#F3E5AB] mb-1">Headline / Offer</label>
                <input type="text" value={hookText} onChange={(e) => setHookText(e.target.value)} className="w-full bg-[#060A12] border border-white/20 rounded-xl px-3.5 py-2 text-xs font-bold text-white outline-none" />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase text-[#F3E5AB] mb-1">CTA Button</label>
                <input type="text" value={ctaText} onChange={(e) => setCtaText(e.target.value)} className="w-full bg-[#060A12] border border-white/20 rounded-xl px-3.5 py-2 text-xs font-bold text-white outline-none" />
              </div>
            </div>

            {isShowcaseOnly && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 p-3 text-[11px] text-slate-300 leading-relaxed">
                <strong className="text-[#F3E5AB] uppercase block text-[10px] mb-0.5">Independent Spec Notice:</strong>
                Displayed strictly as an independent technical demonstration — never sold as raw stock and non-affiliated with depicted third-party trademarks.
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-white/10 space-y-2.5">
            {!isShowcaseOnly && (
              <button
                type="button"
                onClick={() => { onClose(); if (onLicensePack) onLicensePack(item); }}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] text-slate-950 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck size={16} />
                <span>License This Motion Asset (${item.priceStandard || '79.00'})</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onOrderBrandInjection) {
                  onOrderBrandInjection({ isShowcaseReference: isShowcaseOnly, referenceClip: b2b.cleanTitle, brandName, hookText, ctaText });
                }
              }}
              className="w-full py-3.5 px-4 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-400 text-fuchsia-200 hover:text-slate-950 border border-fuchsia-400/60 font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Sparkles size={14} />
              <span>{isShowcaseOnly ? 'Commission Bespoke Ad Like This ($1,490)' : 'Inject My Brand Into This Clip ($490 • 24h)'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

// ============================================================================
// MAIN PAGE COMPONENT: src/video/V10MotionAdStudio.jsx (100% ENGLISH)
// ============================================================================
export default function V10MotionAdStudio() {
  const [currentUser, setCurrentUser] = useState(null);
  const [studioItems, setStudioItems] = useState([]);
  const [legacyCmsVideos, setLegacyCmsVideos] = useState([]);
  const [paidPackageIds, setPaidPackageIds] = useState([]);
  const [hiddenDefaultVaultIds, setHiddenDefaultVaultIds] = useState([]);

  const [marineHeroMedia, setMarineHeroMedia] = useState({
    sharkVideoUrl: '', whaleVideoUrl: '', hideShark: false, hideWhale: false, sharkCustom: null, whaleCustom: null
  });
  const [uploadingMarineKey, setUploadingMarineKey] = useState(null);

  const [isBuyerGuideOpen, setIsBuyerGuideOpen] = useState(false);
  const [simulatorItem, setSimulatorItem] = useState(null);
  const [quickPlusModal, setQuickPlusModal] = useState({ isOpen: false, mode: 'showcase_only' });
  const [showAdminBuilderForm, setShowAdminBuilderForm] = useState(true);
  const [tierSelectionMap, setTierSelectionMap] = useState({});

  // EXECUTIVE B2B VAULT FILTER & SEARCH STATE
  const location = useLocation();
  const [activeCategoryTab, setActiveCategoryTab] = useState('all');
  const [activeAspectFilter, setActiveAspectFilter] = useState('all');
  const [activeIndustryFilter, setActiveIndustryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search || '');
    const ind = (params.get('industry') || '').toLowerCase();
    const vipMap = {
      watches: 'horology_luxury',
      automotive: 'automotive_marine',
      yachts: 'automotive_marine',
      culinary: 'hospitality_dining',
      architecture: 'hospitality_dining',
      agency: 'all',
    };
    if (ind && Object.prototype.hasOwnProperty.call(vipMap, ind)) {
      setActiveIndustryFilter(vipMap[ind]);
    }
  }, [location.search]);

  // ADMIN PANEL PACKAGE BUILDER STATE (DEFAULTS TO 5-VIDEO PACK READY FOR VAULTS)
  const [editingItemId, setEditingItemId] = useState(null);
  const [editingSourceType, setEditingSourceType] = useState(null);
  const [editingOriginalItemType, setEditingOriginalItemType] = useState(null);
  const [builderPreset, setBuilderPreset] = useState('video_5');
  const [pkgClipsCount, setPkgClipsCount] = useState(5);
  const [pkgVolBadge, setPkgVolBadge] = useState('5-VIDEO REELS VAULT (5X)');
  const [pkgTitle, setPkgTitle] = useState('');
  const [pkgCategoryTag, setPkgCategoryTag] = useState('COMMERCIAL 4K MOTION');
  const [pkgAspect, setPkgAspect] = useState('16:9');
  const [pkgStdPrice, setPkgStdPrice] = useState('229.00');
  const [pkgEntPrice, setPkgEntPrice] = useState('399.00');
  const [pkgBuyoutPrice, setPkgBuyoutPrice] = useState('1090.00');
  const [pkgDesc, setPkgDesc] = useState(() => buildPresetDescription('video_5', 5, '16:9'));
  const [pkgMainVideoUrl, setPkgMainVideoUrl] = useState('');
  const [pkgExtraVideoUrls, setPkgExtraVideoUrls] = useState([]);
  const [pkgZipUrl, setPkgZipUrl] = useState('');
  const [isUploadingMainVid, setIsUploadingMainVid] = useState(false);
  const [isUploadingExtraVids, setIsUploadingExtraVids] = useState(false);
  const [uploadingSpecificExtraIdx, setUploadingSpecificExtraIdx] = useState(null);

  const mainVideoFileRef = useRef(null);
  const extraVideosFileRef = useRef(null);
  const builderFormRef = useRef(null);
  const clientReferenceImgRef = useRef(null);

  const [selectedCustomPkgId, setSelectedCustomPkgId] = useState('custom_ad_bespoke_spot_1490');
  const [briefAiEngine, setBriefAiEngine] = useState('KLING 4.0');
  const [briefDuration, setBriefDuration] = useState('15s');
  const [briefAspectRatios, setBriefAspectRatios] = useState(['9:16 Reels / TikTok', '16:9 Web / YouTube']);
  const [briefBrandName, setBriefBrandName] = useState('');
  const [briefWebsite, setBriefWebsite] = useState('');
  const [briefProductAssetUrl, setBriefProductAssetUrl] = useState('');
  const [isUploadingRefPhoto, setIsUploadingRefPhoto] = useState(false);
  const [briefEmail, setBriefEmail] = useState('');
  const [briefScriptNotes, setBriefScriptNotes] = useState('');
  const [isSubmittingBrief, setIsSubmittingBrief] = useState(false);

  const [checkoutData, setCheckoutData] = useState({
    isOpen: false, paketId: null, name: '', price: '490.00', zipLink: '', licenseTier: 'enterprise', previewUrl: '/v8-secure-blue.webp'
  });
  const [loginModal, setLoginModal] = useState({ isOpen: false, pendingAction: null, name: '', price: '490.00' });

  useEffect(() => {
    document.title = 'Commercial 4K Motion Vaults & Bespoke Video Ads | AI TOOLS PRO SMART';
    const unsub = onAuthStateChanged(auth, (u) => {
      setCurrentUser(u || null);
      const uEmail = (u?.email || '').toLowerCase().trim();
      const isInternalAdmin =
        uEmail === 'damnjanovicgoran7@gmail.com' ||
        uEmail === 'aitoolsprosmart@gmail.com';
      if (u?.email && !briefEmail && !isInternalAdmin) setBriefEmail(u.email);
    });
    return () => unsub();
  }, [briefEmail]);

  const isAdmin = useMemo(() => {
    const em = (currentUser?.email || '').toLowerCase();
    return em === 'damnjanovicgoran7@gmail.com' || em === 'aitoolsprosmart@gmail.com' || em === 'info@aitoolsprosmart.com';
  }, [currentUser]);

  // ACTIVATES GLOBAL ANTI-THEFT SHIELD FOR ALL VISITORS (UNLOCKED FOR ADMIN)
  useV10AntiTheftShield(isAdmin);

  const isLockedForVisitor = PUBLIC_COMING_SOON_LOCK && !isAdmin;

  const toggleBriefAspectRatio = (ratioLabel) => {
    setBriefAspectRatios((prev) => {
      if (prev.includes(ratioLabel)) return prev.length > 1 ? prev.filter((r) => r !== ratioLabel) : prev;
      return [...prev, ratioLabel];
    });
  };

  useEffect(() => {
    const q = query(collection(db, 'v10_motion_studio_items'), orderBy('createdAt', 'desc'), limit(100));
    return onSnapshot(q, (snap) => setStudioItems(snap.docs.map((d) => ({ id: d.id, ...d.data() }))), (err) => console.error(err));
  }, []);

  useEffect(() => {
    return onSnapshot(doc(db, 'v8_settings', 'v10_motion_hidden_defaults'), (snap) => {
      setHiddenDefaultVaultIds(snap.exists() && Array.isArray(snap.data().hiddenIds) ? snap.data().hiddenIds : []);
    }, () => {});
  }, []);

  useEffect(() => {
    return onSnapshot(doc(db, 'v8_settings', 'v10_shark_whale_media'), (snap) => {
      if (snap.exists()) setMarineHeroMedia((prev) => ({ ...prev, ...snap.data() }));
    }, () => {});
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'v8_showroom_baza'), orderBy('createdAt', 'desc'), limit(60));
    return onSnapshot(q, (snap) => {
      setLegacyCmsVideos(snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((x) => x.type === 'video' && x.url));
    }, () => {});
  }, []);

  useEffect(() => {
    if (!currentUser) { setPaidPackageIds([]); return; }
    const lists = { p1: [], p2: [], p3: [] };
    const sync = () => setPaidPackageIds(Array.from(new Set([...lists.p1, ...lists.p2, ...lists.p3])));
    const extract = (snap) => {
      const arr = [];
      snap.forEach((d) => {
        const dt = d.data();
        if (dt.paketId && dt.isPaid === true) arr.push(String(dt.paketId).replace(/_(standard|enterprise|buyout)$/, ''));
      });
      return arr;
    };
    const u1 = onSnapshot(query(collection(db, 'v8_payoneer_requests'), where('uid', '==', currentUser.uid), where('isPaid', '==', true)), (s) => { lists.p1 = extract(s); sync(); });
    const u2 = onSnapshot(query(collection(db, 'v8_crypto_requests'), where('uid', '==', currentUser.uid), where('isPaid', '==', true)), (s) => { lists.p2 = extract(s); sync(); });
    const u3 = onSnapshot(query(collection(db, 'v8_paypal_requests'), where('uid', '==', currentUser.uid), where('isPaid', '==', true)), (s) => { lists.p3 = extract(s); sync(); });
    return () => { u1(); u2(); u3(); };
  }, [currentUser]);

  const resolvedMarineShowcaseCards = useMemo(() => {
    const findLegacyMatch = (regex) => legacyCmsVideos.find((v) => regex.test(`${v.title || ''} ${v.category || ''} ${v.desc || ''}`))?.url || '';
    const list = [];
    if (!marineHeroMedia.hideShark) {
      const sharkVid = marineHeroMedia.sharkVideoUrl || findLegacyMatch(/shark|ajkul/i);
      const custom = marineHeroMedia.sharkCustom || {};
      list.push({ ...FEATURED_MARINE_SHOWCASE[0], ...custom, isFeaturedMarine: true, key: 'shark', itemType: 'showcase_only', forSale: false, previewVideoUrl: custom.previewVideoUrl || sharkVid });
    }
    if (!marineHeroMedia.hideWhale) {
      const whaleVid = marineHeroMedia.whaleVideoUrl || findLegacyMatch(/whale|\bkit\b|kita|humpback/i);
      const custom = marineHeroMedia.whaleCustom || {};
      list.push({ ...FEATURED_MARINE_SHOWCASE[1], ...custom, isFeaturedMarine: true, key: 'whale', itemType: 'showcase_only', forSale: false, previewVideoUrl: custom.previewVideoUrl || whaleVid });
    }
    return list;
  }, [marineHeroMedia, legacyCmsVideos]);

  const handleUploadMarineShowcaseVideo = async (marineKey, file) => {
    if (!file || !isAdmin) return;
    setUploadingMarineKey(marineKey);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('upload_preset', data.CLOUDINARY_UPLOAD_PRESET);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${data.CLOUDINARY_CLOUD_NAME}/video/upload`, { method: 'POST', body: fd });
      const d = await res.json();
      if (d.error) throw new Error(d.error.message);
      const fieldName = marineKey === 'shark' ? 'sharkVideoUrl' : 'whaleVideoUrl';
      await setDoc(doc(db, 'v8_settings', 'v10_shark_whale_media'), { [fieldName]: d.secure_url, updatedAt: serverTimestamp() }, { merge: true });
      if (typeof v8Toast !== 'undefined') v8Toast.success(marineKey === 'shark' ? '🦈 Shark 4K video updated!' : '🐋 Whale 4K video updated!');
    } catch (err) {
      if (typeof v8Toast !== 'undefined') v8Toast.error(`Upload error: ${err.message}`);
    } finally {
      setUploadingMarineKey(null);
    }
  };

  const handleClientReferencePhotoUpload = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setIsUploadingRefPhoto(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('upload_preset', data.CLOUDINARY_UPLOAD_PRESET);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${data.CLOUDINARY_CLOUD_NAME}/image/upload`, { method: 'POST', body: fd });
      const d = await res.json();
      if (d.error) throw new Error(d.error.message);
      setBriefProductAssetUrl(d.secure_url);
      if (typeof v8Toast !== 'undefined') v8Toast.success('✅ Reference photo uploaded!');
    } catch (err) {
      if (typeof v8Toast !== 'undefined') v8Toast.error(`Upload error: ${err.message}`);
    } finally {
      setIsUploadingRefPhoto(false);
      e.target.value = null;
    }
  };

  const handleSelectBuilderPreset = (presetKey) => {
    const pr = ADMIN_BUILDER_PRESETS[presetKey] || ADMIN_BUILDER_PRESETS.video_5;
    setBuilderPreset(pr.id);
    setPkgClipsCount(pr.clipsCount);
    setPkgVolBadge(pr.badge);
    setPkgStdPrice(pr.priceStandard);
    setPkgEntPrice(pr.priceEnterprise);
    setPkgBuyoutPrice(pr.priceBuyout);
    const nextAspect = presetKey === 'video_5' ? '9:16' : pkgAspect;
    if (presetKey === 'video_5') setPkgAspect('9:16');
    if (!editingItemId) setPkgDesc(buildPresetDescription(pr.id, pr.clipsCount, nextAspect));
  };

  const handleUploadBuilderMainVideo = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setIsUploadingMainVid(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', data.CLOUDINARY_UPLOAD_PRESET);
    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${data.CLOUDINARY_CLOUD_NAME}/video/upload`, { method: 'POST', body: fd });
      const d = await res.json();
      if (d.error) throw new Error(d.error.message);
      if (d.width && d.height) setPkgAspect(d.height > d.width ? '9:16' : '16:9');
      setPkgMainVideoUrl(d.secure_url);
      if (!pkgTitle.trim()) setPkgTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
      if (typeof v8Toast !== 'undefined') v8Toast.success('✅ Main 4K video uploaded & ready in preview!');
    } catch (err) {
      if (typeof v8Toast !== 'undefined') v8Toast.error(`Upload error: ${err.message}`);
    } finally {
      setIsUploadingMainVid(false);
      e.target.value = null;
    }
  };

  const handleUploadSingleExtraSlot = async (extraIdx, file) => {
    if (!file) return;
    setUploadingSpecificExtraIdx(extraIdx);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', data.CLOUDINARY_UPLOAD_PRESET);
    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${data.CLOUDINARY_CLOUD_NAME}/video/upload`, { method: 'POST', body: fd });
      const d = await res.json();
      if (d.error) throw new Error(d.error.message);
      setPkgExtraVideoUrls((prev) => {
        const next = [...prev];
        while (next.length <= extraIdx) next.push('');
        next[extraIdx] = d.secure_url;
        return next;
      });
      if (typeof v8Toast !== 'undefined') v8Toast.success(`✅ Extra Video #${extraIdx + 2} uploaded!`);
    } catch (err) {
      if (typeof v8Toast !== 'undefined') v8Toast.error(`Upload error: ${err.message}`);
    } finally {
      setUploadingSpecificExtraIdx(null);
    }
  };

  const handleUploadBuilderExtraVideos = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsUploadingExtraVids(true);
    try {
      const added = [];
      for (const file of files.slice(0, 11)) {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('upload_preset', data.CLOUDINARY_UPLOAD_PRESET);
        const res = await fetch(`https://api.cloudinary.com/v1_1/${data.CLOUDINARY_CLOUD_NAME}/video/upload`, { method: 'POST', body: fd });
        const d = await res.json();
        if (d.error) throw new Error(d.error.message);
        added.push(d.secure_url);
      }

      if (!pkgMainVideoUrl && added.length > 0) {
        const [firstVid, ...restVids] = added;
        setPkgMainVideoUrl(firstVid);
        setPkgExtraVideoUrls((prev) => [...prev.filter(Boolean), ...restVids]);
        setPkgClipsCount((c) => Math.max(Number(c) || 1, 1 + restVids.length));
      } else {
        setPkgExtraVideoUrls((prev) => {
          const merged = [...prev.filter(Boolean), ...added];
          setPkgClipsCount((c) => Math.max(Number(c) || 1, (pkgMainVideoUrl ? 1 : 0) + merged.length));
          return merged;
        });
      }
      if (typeof v8Toast !== 'undefined') v8Toast.success(`✅ Uploaded ${added.length} video(s) into pack!`);
    } catch (err) {
      if (typeof v8Toast !== 'undefined') v8Toast.error(`Upload error: ${err.message}`);
    } finally {
      setIsUploadingExtraVids(false);
      e.target.value = null;
    }
  };

  const resetBuilderForm = () => {
    setEditingItemId(null);
    setEditingSourceType(null);
    setEditingOriginalItemType(null);
    handleSelectBuilderPreset('video_5');
    setPkgTitle('');
    setPkgCategoryTag('COMMERCIAL 4K MOTION');
    setPkgMainVideoUrl('');
    setPkgExtraVideoUrls([]);
    setPkgZipUrl('');
  };

  // EVERY NEW PACKAGE BUILT IN TOP ADMIN PANEL GOES DIRECTLY INTO
  // "READY-TO-LICENSE MOTION VAULTS" RIGHT NEXT TO PACKAGE #1 (SL1)!
  const handlePublishBuilderPackage = async (e) => {
    e.preventDefault();
    const activePr = ADMIN_BUILDER_PRESETS[builderPreset] || ADMIN_BUILDER_PRESETS.video_5;
    const isEditingDefaultVault = DEFAULT_READY_MOTION_VAULTS.some((d) => d.id === editingItemId);
    const cleanExtras = pkgExtraVideoUrls.filter(Boolean);

    if (editingSourceType === 'marine') {
      const marineField = editingItemId === 'featured_showcase_great_white_shark' ? 'sharkCustom' : 'whaleCustom';
      const videoField = editingItemId === 'featured_showcase_great_white_shark' ? 'sharkVideoUrl' : 'whaleVideoUrl';
      try {
        await setDoc(doc(db, 'v8_settings', 'v10_shark_whale_media'), {
          ...(pkgMainVideoUrl ? { [videoField]: pkgMainVideoUrl } : {}),
          [marineField]: {
            title: pkgTitle.trim(),
            badge: `${pkgVolBadge.trim()} • ${pkgCategoryTag.trim()}`.toUpperCase(),
            aspect: pkgAspect,
            desc: pkgDesc.trim(),
            ...(pkgMainVideoUrl ? { previewVideoUrl: pkgMainVideoUrl } : {})
          },
          updatedAt: serverTimestamp()
        }, { merge: true });
        if (typeof v8Toast !== 'undefined') v8Toast.success('✅ Showcase card updated!');
        resetBuilderForm();
      } catch (err) {
        if (typeof v8Toast !== 'undefined') v8Toast.error(err.message);
      }
      return;
    }

    const isKeepingExistingShowcase =
      Boolean(editingItemId) &&
      (editingOriginalItemType === 'showcase_only' || editingOriginalItemType === 'want_ad_showcase') &&
      !pkgZipUrl.trim();

    if (!pkgMainVideoUrl && !isEditingDefaultVault) {
      if (typeof v8Toast !== 'undefined') v8Toast.error('Please upload the Main Video (#1 .MP4) first!');
      return;
    }
    if (!isKeepingExistingShowcase && !pkgZipUrl.trim() && !isEditingDefaultVault) {
      if (typeof v8Toast !== 'undefined') v8Toast.error('Please enter the Google Drive ZIP / MP4 download link for buyers!');
      return;
    }

    const loadedTotal = (pkgMainVideoUrl ? 1 : 0) + cleanExtras.length;
    const finalClipsCount = Math.max(Number(pkgClipsCount) || activePr.clipsCount, loadedTotal, 1);
    const finalBadge = pkgCategoryTag.trim() ? `${pkgVolBadge.trim()} • ${pkgCategoryTag.trim()}`.toUpperCase() : pkgVolBadge.trim().toUpperCase();

    const resolvedItemType = isKeepingExistingShowcase
      ? editingOriginalItemType
      : editingSourceType === 'legacy'
      ? 'single_clip'
      : 'bundle_pack';

    const payload = {
      builderPreset,
      itemType: resolvedItemType,
      forSale: !isKeepingExistingShowcase,
      badge: finalBadge,
      volBadge: pkgVolBadge.trim(),
      categoryTag: pkgCategoryTag.trim(),
      title: pkgTitle.trim(),
      aspect: pkgAspect,
      clipsCount: finalClipsCount,
      formats: `${pkgAspect} (${finalClipsCount}x 4K Master MP4 (16:9 / 9:16))`,
      desc: pkgDesc.trim(),
      previewVideoUrl: pkgMainVideoUrl || '',
      extraVideoUrls: isKeepingExistingShowcase ? [] : cleanExtras,
      downloadZipUrl: isKeepingExistingShowcase ? '' : pkgZipUrl.trim(),
      priceStandard: pkgStdPrice,
      priceEnterprise: pkgEntPrice,
      priceBuyout: pkgBuyoutPrice,
      updatedAt: serverTimestamp()
    };

    try {
      if (editingItemId) {
        if (editingSourceType === 'legacy') {
          const rawLegacyId = String(editingItemId).replace(/^legacy_/, '');
          await deleteDoc(doc(db, 'v8_showroom_baza', rawLegacyId)).catch(() => {});
          await addDoc(collection(db, 'v10_motion_studio_items'), { ...payload, createdAt: serverTimestamp() });
        } else {
          await setDoc(doc(db, 'v10_motion_studio_items', editingItemId), { ...payload, ...(isEditingDefaultVault ? { createdAt: serverTimestamp() } : {}) }, { merge: true });
        }
        if (typeof v8Toast !== 'undefined') v8Toast.success('✅ Package changes saved!');
      } else {
        await addDoc(collection(db, 'v10_motion_studio_items'), { ...payload, createdAt: serverTimestamp() });
        if (typeof v8Toast !== 'undefined') v8Toast.success(`🚀 Package (${finalClipsCount}x 4K) published next to your Motion Vaults!`);
      }
      resetBuilderForm();
    } catch (err) {
      if (typeof v8Toast !== 'undefined') v8Toast.error(err.message);
    }
  };

  const handleStartEditAnyItem = (item) => {
    if (!isAdmin) return;
    setEditingItemId(item.id);
    setEditingOriginalItemType(item.itemType || null);
    setShowAdminBuilderForm(true);

    if (item.isFeaturedMarine) {
      setEditingSourceType('marine');
      setBuilderPreset('video_1');
    } else if (item.isLegacy) {
      setEditingSourceType('legacy');
      setBuilderPreset('video_1');
    } else if (DEFAULT_READY_MOTION_VAULTS.some((d) => d.id === item.id) && !item.isCustomDbBundle) {
      setEditingSourceType('default_vault');
      setBuilderPreset('video_8');
    } else {
      setEditingSourceType('db');
      setBuilderPreset(
        ADMIN_BUILDER_PRESETS[item.builderPreset]
          ? item.builderPreset
          : (item.clipsCount || 1) >= 8 ? 'video_8'
          : (item.clipsCount || 1) >= 5 ? 'video_5'
          : (item.clipsCount || 1) >= 3 ? 'video_3'
          : item.clipsCount === 2 ? 'video_2' : 'video_1'
      );
    }

    setPkgClipsCount(item.clipsCount || 1);
    setPkgVolBadge(item.volBadge || item.badge || 'MOTION VAULT');
    setPkgCategoryTag(item.categoryTag || '');
    setPkgTitle(item.title || '');
    setPkgAspect(item.aspect || '16:9');
    setPkgStdPrice(item.priceStandard && item.priceStandard !== '0.00' ? item.priceStandard : '229.00');
    setPkgEntPrice(item.priceEnterprise && item.priceEnterprise !== '0.00' ? item.priceEnterprise : '399.00');
    setPkgBuyoutPrice(item.priceBuyout && item.priceBuyout !== '0.00' ? item.priceBuyout : '1090.00');
    setPkgDesc(item.desc || '');
    setPkgMainVideoUrl(item.previewVideoUrl || '');
    setPkgExtraVideoUrls(item.extraVideoUrls || []);
    setPkgZipUrl(item.downloadZipUrl || '');

    if (builderFormRef.current) builderFormRef.current.scrollIntoView({ behavior: 'smooth' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteAnyItem = async (item) => {
    if (!isAdmin || !item) return;
    if (!window.confirm(`Delete "${item.title}" from this page?`)) return;
    try {
      if (item.isFeaturedMarine) {
        const hideField = item.key === 'shark' ? 'hideShark' : 'hideWhale';
        await setDoc(doc(db, 'v8_settings', 'v10_shark_whale_media'), { [hideField]: true, updatedAt: serverTimestamp() }, { merge: true });
      } else if (item.isLegacy) {
        await deleteDoc(doc(db, 'v8_showroom_baza', String(item.id).replace(/^legacy_/, '')));
      } else {
        if (DEFAULT_READY_MOTION_VAULTS.some((d) => d.id === item.id)) {
          const nextHidden = Array.from(new Set([...hiddenDefaultVaultIds, item.id]));
          await setDoc(doc(db, 'v8_settings', 'v10_motion_hidden_defaults'), { hiddenIds: nextHidden, updatedAt: serverTimestamp() }, { merge: true });
        }
        await deleteDoc(doc(db, 'v10_motion_studio_items', item.id)).catch(() => {});
      }
      if (editingItemId === item.id) resetBuilderForm();
      if (typeof v8Toast !== 'undefined') v8Toast.success('🗑️ Item removed from page.');
    } catch (err) {
      if (typeof v8Toast !== 'undefined') v8Toast.error(err.message);
    }
  };

  const handleRestoreHiddenDefaults = async () => {
    if (!isAdmin) return;
    try {
      await setDoc(doc(db, 'v8_settings', 'v10_motion_hidden_defaults'), { hiddenIds: [], updatedAt: serverTimestamp() }, { merge: true });
      if (typeof v8Toast !== 'undefined') v8Toast.success('✅ Default Motion Vaults restored!');
    } catch (err) {
      if (typeof v8Toast !== 'undefined') v8Toast.error(err.message);
    }
  };

  const showcaseOnlyAds = useMemo(() => {
    const dbShowcase = studioItems.filter((x) => x.itemType !== 'want_ad_showcase' && (x.itemType === 'showcase_only' || x.forSale === false));
    return [...resolvedMarineShowcaseCards, ...dbShowcase];
  }, [resolvedMarineShowcaseCards, studioItems]);

  const wantCommercialLikeThisAds = useMemo(() => {
    return studioItems.filter((x) => x.itemType === 'want_ad_showcase');
  }, [studioItems]);

  const singleForSaleClips = useMemo(() => {
    const fromNew = studioItems.filter((x) => x.itemType === 'single_clip' && x.forSale !== false);
    const fromLegacy = legacyCmsVideos.map((v) => ({
      id: `legacy_${v.id}`,
      isLegacy: true,
      itemType: 'single_clip',
      forSale: true,
      title: v.title,
      badge: v.category || 'V10 MOTION CLIP',
      aspect: v.format || '16:9',
      previewVideoUrl: v.url,
      desc: v.desc || buildPresetDescription('video_1'),
      priceStandard: LOCKED_PRICES.SINGLE_CLIP.standard,
      priceEnterprise: LOCKED_PRICES.SINGLE_CLIP.enterprise,
      priceBuyout: LOCKED_PRICES.SINGLE_CLIP.buyout
    }));
    return [...fromNew, ...fromLegacy];
  }, [studioItems, legacyCmsVideos]);

  // ORDERED CHRONOLOGICALLY SO PACKAGE #1 STAYS LEFT (SL1) AND PACKAGE #2 GOES RIGHT NEXT TO IT!
  const allBundleVaults = useMemo(() => {
    const hiddenSet = new Set(hiddenDefaultVaultIds);
    const customBundles = [...studioItems]
      .reverse()
      .filter((x) => x.itemType === 'bundle_pack' && x.forSale !== false && !hiddenSet.has(x.id))
      .map((b) => ({ ...b, isCustomDbBundle: true, formats: b.formats || `${b.aspect || '16:9 & 9:16'} (4K Master MP4)` }));
    const overriddenIds = new Set(customBundles.map((b) => b.id));
    const activeDefaults = DEFAULT_READY_MOTION_VAULTS.filter((def) => !hiddenSet.has(def.id) && !overriddenIds.has(def.id));
    return [...customBundles, ...activeDefaults];
  }, [studioItems, hiddenDefaultVaultIds]);

  const activeCustomPkg = useMemo(() => CUSTOM_AD_PACKAGES.find((p) => p.id === selectedCustomPkgId) || CUSTOM_AD_PACKAGES[1], [selectedCustomPkgId]);

  const availableIndustries = useMemo(() => {
    const map = new Map();
    [...showcaseOnlyAds, ...allBundleVaults, ...singleForSaleClips, ...wantCommercialLikeThisAds].forEach((item) => {
      const b2b = formatVideoItemForB2B(item);
      if (b2b) map.set(b2b.industryKey, b2b.industryBadge);
    });
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
  }, [showcaseOnlyAds, allBundleVaults, singleForSaleClips, wantCommercialLikeThisAds]);

  const matchesVaultFilters = useCallback((item) => {
    const b2b = formatVideoItemForB2B(item);
    if (!b2b) return false;
    if (activeAspectFilter !== 'all' && b2b.aspectCode !== activeAspectFilter) return false;
    if (activeIndustryFilter !== 'all' && b2b.industryKey !== activeIndustryFilter) return false;
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const blob = [
        b2b.cleanTitle,
        b2b.cleanDesc,
        b2b.industryBadge,
        b2b.aspectPill,
        b2b.licenseSummary,
        item.title,
        item.badge,
        item.formats,
        item.desc
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!blob.includes(q)) return false;
    }
    return true;
  }, [activeAspectFilter, activeIndustryFilter, searchQuery]);

  const filteredShowcaseAds = useMemo(
    () => (activeCategoryTab === 'all' || activeCategoryTab === 'showcase' ? showcaseOnlyAds.filter(matchesVaultFilters) : []),
    [showcaseOnlyAds, activeCategoryTab, matchesVaultFilters]
  );

  const filteredBundleVaults = useMemo(
    () => (activeCategoryTab === 'all' || activeCategoryTab === 'vaults' ? allBundleVaults.filter(matchesVaultFilters) : []),
    [allBundleVaults, activeCategoryTab, matchesVaultFilters]
  );

  const filteredSingleClips = useMemo(
    () => (activeCategoryTab === 'all' || activeCategoryTab === 'single' ? singleForSaleClips.filter(matchesVaultFilters) : []),
    [singleForSaleClips, activeCategoryTab, matchesVaultFilters]
  );

  const filteredWantAds = useMemo(
    () => (activeCategoryTab === 'all' || activeCategoryTab === 'showcase' ? wantCommercialLikeThisAds.filter(matchesVaultFilters) : []),
    [wantCommercialLikeThisAds, activeCategoryTab, matchesVaultFilters]
  );

  const totalCatalogCount =
    showcaseOnlyAds.length + allBundleVaults.length + singleForSaleClips.length + wantCommercialLikeThisAds.length;
  const totalFilteredCount =
    filteredShowcaseAds.length + filteredBundleVaults.length + filteredSingleClips.length + filteredWantAds.length;
  const hasActiveFilter =
    activeCategoryTab !== 'all' || activeAspectFilter !== 'all' || activeIndustryFilter !== 'all' || searchQuery.trim().length > 0;

  const resetAllVaultFilters = () => {
    setActiveCategoryTab('all');
    setActiveAspectFilter('all');
    setActiveIndustryFilter('all');
    setSearchQuery('');
  };

  const scrollToCustomBuilder = () => {
    const el = document.getElementById('v10-bespoke-ad-builder');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCheckoutForSaleAsset = async (asset, chosenTier = 'standard') => {
    if (isLockedForVisitor || asset.forSale === false || asset.itemType === 'showcase_only' || asset.itemType === 'want_ad_showcase') return;
    const b2bAsset = formatVideoItemForB2B(asset);
    const cleanAssetTitle = b2bAsset?.cleanTitle || asset.title;
    const price = chosenTier === 'buyout' ? asset.priceBuyout : chosenTier === 'enterprise' ? asset.priceEnterprise : asset.priceStandard;
    const tierLabel = chosenTier === 'buyout' ? 'EXCLUSIVE BUYOUT • RETIRE FROM STORE' : chosenTier === 'enterprise' ? 'GLOBAL ENTERPRISE' : 'STANDARD COMMERCIAL';
    const prefix = asset.itemType === 'single_clip' ? 'SINGLE 4K CLIP' : 'MOTION VAULT PACK';
    const fullTitle = `${prefix}: ${cleanAssetTitle} [${tierLabel}]`;

    const proceed = async (userObj) => {
      try {
        await addDoc(collection(db, 'v8_b2b_sample_leads'), {
          leadType: chosenTier === 'buyout' ? 'EXCLUSIVE_BUYOUT_MOTION_VAULT' : 'MOTION_VAULT_ORDER',
          dispatchChannel: 'video_studio_checkout',
          email: (userObj?.email || briefEmail || 'video_buyer').toLowerCase(),
          productName: fullTitle,
          licenseTier: chosenTier,
          price,
          sceneCount: asset.clipsCount || 1,
          scenes: [{ order: 1, storeSection: prefix, paketTitle: asset.title, slotLabel: `${asset.clipsCount || 1}x 4K MP4` }],
          createdAt: serverTimestamp()
        });
      } catch (e) { console.error(e); }

      const resolvedAssetZip =
        asset.downloadZipUrl ||
        asset.zipLink ||
        (asset.forSale !== false ? asset.previewVideoUrl : '') ||
        '';
      setCheckoutData({ isOpen: true, paketId: `${asset.id}_${chosenTier}`, name: fullTitle, price, zipLink: resolvedAssetZip, licenseTier: chosenTier, previewUrl: asset.fallbackPoster || '/v8-secure-blue.webp' });
    };

    const u = currentUser || auth.currentUser;
    if (u) await proceed(u);
    else setLoginModal({ isOpen: true, name: fullTitle, price, pendingAction: proceed });
  };

  const handleOrderCustomCommercial = async () => {
    if (isLockedForVisitor) return;
    if (!briefBrandName.trim()) {
      if (typeof v8Toast !== 'undefined') v8Toast.error('Please enter your Brand / Company Name first.');
      return;
    }

    const orderTitle = `CUSTOM COMMERCIAL: ${activeCustomPkg.title} [${briefAiEngine} • ${briefDuration}] — Brand: ${briefBrandName.trim()} (${briefAspectRatios.join(' + ')})`;

    const executeCustomOrder = async (userObj) => {
      setIsSubmittingBrief(true);
      try {
        await addDoc(collection(db, 'v8_b2b_sample_leads'), {
          leadType: 'BESPOKE_VIDEO_COMMERCIAL_ORDER',
          dispatchChannel: 'bespoke_ad_configurator',
          company: briefBrandName.trim(),
          email: (briefEmail || userObj?.email || '').trim().toLowerCase(),
          productName: orderTitle,
          licenseTier: activeCustomPkg.tierCode,
          price: activeCustomPkg.price,
          aiEngine: briefAiEngine,
          videoDuration: briefDuration,
          aspectRatios: briefAspectRatios,
          referenceImageUrl: briefProductAssetUrl || '',
          notes: `Engine: ${briefAiEngine} | Duration: ${briefDuration} | Formats: ${briefAspectRatios.join(', ')} | Website: ${briefWebsite} | Reference Photo: ${briefProductAssetUrl} | Brief: ${briefScriptNotes}`,
          sceneCount: 1,
          scenes: [{ order: 1, storeSection: 'BESPOKE AD STUDIO', paketTitle: `${activeCustomPkg.title} (${briefAiEngine} • ${briefDuration})`, slotLabel: activeCustomPkg.delivery }],
          createdAt: serverTimestamp()
        });
      } catch (err) { console.error(err); } finally { setIsSubmittingBrief(false); }

      setCheckoutData({ isOpen: true, paketId: activeCustomPkg.id, name: orderTitle, price: activeCustomPkg.price, zipLink: '', licenseTier: activeCustomPkg.tierCode, previewUrl: briefProductAssetUrl || '/v8-secure-blue.webp' });
    };

    const u = currentUser || auth.currentUser;
    if (u) await executeCustomOrder(u);
    else setLoginModal({ isOpen: true, name: orderTitle, price: activeCustomPkg.price, pendingAction: executeCustomOrder });
  };

  const handlePrintCustomAdProForma = () => {
    if (isLockedForVisitor) return;
    printBuiltInProForma({
      brand: briefBrandName.trim() || 'Corporate Marketing Client',
      email: (briefEmail || currentUser?.email || 'director@youragency.com').trim(),
      pkgTitle: activeCustomPkg.title,
      price: activeCustomPkg.price,
      formats: briefAspectRatios.join(' + '),
      engine: briefAiEngine,
      duration: briefDuration
    });
  };

  // DYNAMIC EXTRA SLOTS COUNT SO 5 VIDEOS ALWAYS SHOWS #1 MAIN + #2, #3, #4, #5 EXTRA
  const activeExtraSlots = Math.min(
    Math.max(
      (Number(pkgClipsCount) || 1) - 1,
      ADMIN_BUILDER_PRESETS[builderPreset]?.extraSlots || 0,
      pkgExtraVideoUrls.length
    ),
    11
  );

  return (
    <div
      className="min-h-screen bg-gradient-to-b from-[#070A10] via-[#0C1322] to-[#070A10] text-white font-sans pt-28 sm:pt-32 md:pt-36 pb-24 px-4 sm:px-6 relative overflow-x-clip"
      data-v10-protected="true"
    >
      <V10SeoHelmet routeKey="/video-ads" />
      {/* ADMIN CONTROL PANEL + PACKAGE BUILDER FORM */}
      {isAdmin && (
        <div ref={builderFormRef} className="max-w-7xl mx-auto mb-12 space-y-4">
          <div className="rounded-2xl bg-emerald-950/45 border-2 border-emerald-400/75 p-4 flex flex-col lg:flex-row items-center justify-between gap-3 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
            <div className="text-left">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-300 block">
                👑 ADMIN STUDIO ACTIVE • PACKAGES PUBLISHED HERE GO NEXT TO YOUR MOTION VAULTS
              </span>
              <p className="text-xs text-slate-200 mt-0.5">
                Every package built in this panel (1, 2, 3, 5 or 8 videos) is placed right next to your existing Motion Vault pack below. All &ldquo;+&rdquo; cards remain untouched!
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              {hiddenDefaultVaultIds.length > 0 && (
                <button type="button" onClick={handleRestoreHiddenDefaults} className="px-3.5 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-400 text-[#F3E5AB] hover:text-black border border-[#F3E5AB]/50 font-black text-[10px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer">
                  <RotateCcw size={13} /> Restore Hidden Vaults ({hiddenDefaultVaultIds.length})
                </button>
              )}
              {(marineHeroMedia.hideShark || marineHeroMedia.hideWhale) && (
                <button type="button" onClick={() => setDoc(doc(db, 'v8_settings', 'v10_shark_whale_media'), { hideShark: false, hideWhale: false }, { merge: true })} className="px-3.5 py-2.5 rounded-xl bg-sky-500/20 hover:bg-sky-400 text-sky-200 hover:text-black border border-sky-400/50 font-black text-[10px] uppercase tracking-wider cursor-pointer">
                  Restore Shark &amp; Whale
                </button>
              )}
              <button type="button" onClick={() => setShowAdminBuilderForm((s) => !s)} className="px-4 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#F3E5AB] text-black font-black text-[10px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer">
                {showAdminBuilderForm ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                <span>{showAdminBuilderForm ? 'Hide Package Builder' : 'Open Package Builder'}</span>
              </button>
            </div>
          </div>

          {showAdminBuilderForm && (
            <form onSubmit={handlePublishBuilderPackage} className="bg-[#121722] border-2 border-[#C5A059]/55 rounded-[2rem] p-6 md:p-8 shadow-2xl text-left">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4 mb-6">
                <h2 className="text-base sm:text-lg font-black text-[#F7F4EE] uppercase tracking-widest flex items-center gap-2">
                  <Zap className="w-5 h-5 text-[#C5A059]" />
                  {editingItemId ? `EDITING ITEM: ${pkgTitle || editingItemId}` : 'PUBLISH V10 MOTION VAULT PACKAGE (1, 2, 3, 5 OR 8 VIDEOS)'}
                </h2>
                {editingItemId && (
                  <button type="button" onClick={resetBuilderForm} className="text-xs font-bold uppercase px-4 py-2 bg-[#1B2232] hover:bg-rose-600 rounded-lg text-[#F3E5AB] hover:text-white cursor-pointer">
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-6 p-3.5 bg-[#0B0E14] rounded-2xl border border-[#C5A059]/30">
                {Object.values(ADMIN_BUILDER_PRESETS).map((pr) => (
                  <button key={pr.id} type="button" onClick={() => handleSelectBuilderPreset(pr.id)} className={`p-3.5 rounded-xl border text-left cursor-pointer flex flex-col justify-between transition ${builderPreset === pr.id ? 'bg-[#C5A059] text-[#0B0E14] border-[#F3E5AB] shadow-lg' : 'bg-[#121722] text-slate-300 border-white/10 hover:border-[#C5A059]/50'}`}>
                    <div className="text-xs font-black uppercase">{pr.btnTitle}</div>
                    <div className="text-[10px] font-bold opacity-85 mt-1">{pr.btnSub}</div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-5">
                <input type="text" value={pkgVolBadge} onChange={(e) => setPkgVolBadge(e.target.value)} placeholder="5-VIDEO REELS VAULT (5X)" className="bg-[#0B0E14] border border-[#C5A059]/50 p-3.5 rounded-xl text-sm font-black uppercase text-[#F3E5AB] outline-none" />
                <input type="text" value={pkgTitle} onChange={(e) => setPkgTitle(e.target.value)} placeholder="Package Title *" className="lg:col-span-2 bg-[#0B0E14] border border-white/15 p-3.5 rounded-xl text-sm font-bold text-white outline-none" required />
                <input type="text" value={pkgCategoryTag} onChange={(e) => setPkgCategoryTag(e.target.value)} placeholder="Sub-Niche Tag (optional)" className="bg-[#0B0E14] border border-white/15 p-3.5 rounded-xl text-sm font-bold text-white outline-none" />
                <select
                  value={pkgAspect}
                  onChange={(e) => {
                    const nextAsp = e.target.value;
                    setPkgAspect(nextAsp);
                    if (!editingItemId) setPkgDesc(buildPresetDescription(builderPreset, pkgClipsCount, nextAsp));
                  }}
                  className="bg-[#0B0E14] border border-white/15 p-3.5 rounded-xl text-sm font-bold text-[#F3E5AB] outline-none"
                >
                  <option value="16:9">Format: 16:9 Horizontal</option>
                  <option value="9:16">Format: 9:16 Vertical (Reels/TikTok)</option>
                  <option value="1:1">Format: 1:1 Square</option>
                  <option value="21:9">Format: 21:9 Ultra-Cinema</option>
                  <option value="4:5">Format: 4:5 Instagram</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
                <textarea value={pkgDesc} onChange={(e) => setPkgDesc(e.target.value)} rows={5} className="bg-[#0B0E14] border border-white/15 p-3.5 rounded-xl text-xs text-slate-200 outline-none resize-none" required />
                <div className="md:col-span-2 flex flex-col justify-between gap-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="text-[10px] font-black uppercase text-emerald-300 block mb-1">Clips Count (1–12)</label>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={pkgClipsCount}
                        onChange={(e) => {
                          const cnt = Math.min(Math.max(Number(e.target.value) || 1, 1), 12);
                          setPkgClipsCount(cnt);
                          if (!editingItemId) setPkgDesc(buildPresetDescription(builderPreset, cnt, pkgAspect));
                        }}
                        className="w-full bg-[#0B0E14] border border-emerald-400/40 p-3 rounded-xl text-sm font-black text-emerald-300 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase text-sky-300 block mb-1">Standard ($)</label>
                      <input type="text" value={pkgStdPrice} onChange={(e) => setPkgStdPrice(e.target.value)} className="w-full bg-[#0B0E14] border border-white/15 p-3 rounded-xl text-sm font-black text-white outline-none" />
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase text-[#F3E5AB] block mb-1">Enterprise ($)</label>
                      <input type="text" value={pkgEntPrice} onChange={(e) => setPkgEntPrice(e.target.value)} className="w-full bg-[#0B0E14] border border-[#C5A059]/50 p-3 rounded-xl text-sm font-black text-[#F3E5AB] outline-none" />
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase text-fuchsia-300 block mb-1">Buyout ($)</label>
                      <input type="text" value={pkgBuyoutPrice} onChange={(e) => setPkgBuyoutPrice(e.target.value)} className="w-full bg-[#0B0E14] border border-fuchsia-400/40 p-3 rounded-xl text-sm font-black text-fuchsia-200 outline-none" />
                    </div>
                  </div>

                  {/* ALWAYS VISIBLE GOOGLE DRIVE ZIP / MP4 LINK */}
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-wider text-emerald-300 block mb-1">
                      📦 Google Drive ZIP / MP4 Download Link (Unlocked Automatically After Payment) *
                    </label>
                    <input
                      type="url"
                      value={pkgZipUrl}
                      onChange={(e) => setPkgZipUrl(e.target.value)}
                      placeholder="https://drive.google.com/file/d/..."
                      className="w-full bg-[#0B0E14] border-2 border-emerald-400/55 focus:border-[#F3E5AB] p-3.5 rounded-xl text-xs font-bold text-white outline-none"
                      required={!DEFAULT_READY_MOTION_VAULTS.some((d) => d.id === editingItemId) && editingOriginalItemType !== 'showcase_only' && editingOriginalItemType !== 'want_ad_showcase'}
                    />
                  </div>
                </div>
              </div>

              <div className="mb-5 p-4 rounded-2xl bg-[#0B0E14] border border-[#C5A059]/45 space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-[#F3E5AB]">
                    🎬 LIVE VIDEO PREVIEW SLOTS ({(pkgMainVideoUrl ? 1 : 0) + pkgExtraVideoUrls.filter(Boolean).length} / {1 + activeExtraSlots} LOADED)
                  </span>
                  {(pkgMainVideoUrl || pkgExtraVideoUrls.some(Boolean)) && (
                    <button type="button" onClick={() => { setPkgMainVideoUrl(''); setPkgExtraVideoUrls([]); }} className="px-2.5 py-1 rounded-lg bg-rose-950/70 hover:bg-rose-600 text-rose-200 hover:text-white text-[10px] font-black uppercase cursor-pointer">
                      Clear All Loaded Videos
                    </button>
                  )}
                </div>

                <div className={`grid grid-cols-1 ${activeExtraSlots >= 4 ? 'sm:grid-cols-2 lg:grid-cols-5' : activeExtraSlots >= 2 ? 'md:grid-cols-3' : activeExtraSlots === 1 ? 'md:grid-cols-2' : 'md:grid-cols-1 max-w-md'} gap-3.5`}>
                  <div className="rounded-xl border border-[#C5A059]/50 bg-[#06080E] overflow-hidden">
                    <div className="px-3 py-1.5 bg-[#121826] border-b border-white/10 flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase text-[#F3E5AB]">#1 Main Video {pkgMainVideoUrl ? '✓' : ''}</span>
                      {pkgMainVideoUrl && (
                        <div className="flex items-center gap-1">
                          <V10AdminDownloadBtn
                            isAdmin={isAdmin}
                            compact
                            url={pkgMainVideoUrl}
                            filename={`${pkgTitle || 'V10_Motion_Pack'}_Video_1`}
                          />
                          <button type="button" onClick={() => setPkgMainVideoUrl('')} className="w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer">
                            <X size={11} />
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="h-44 flex items-center justify-center relative">
                      {isUploadingMainVid ? (
                        <div className="flex flex-col items-center gap-2 text-amber-300">
                          <Loader2 className="w-7 h-7 animate-spin" />
                          <span className="text-[10px] font-black uppercase">Uploading #1...</span>
                        </div>
                      ) : pkgMainVideoUrl ? (
                        <video src={pkgMainVideoUrl} controls muted loop playsInline className="w-full h-full object-contain bg-black" />
                      ) : (
                        <button type="button" onClick={() => mainVideoFileRef.current && mainVideoFileRef.current.click()} className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-[#F3E5AB] cursor-pointer">
                          <UploadCloud size={26} />
                          <span className="text-[10px] font-black uppercase">Click For Video #1 (.MP4)</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {Array.from({ length: activeExtraSlots }).map((_, idx) => {
                    const extraUrl = pkgExtraVideoUrls[idx] || '';
                    const isThisSlotUploading = uploadingSpecificExtraIdx === idx || (isUploadingExtraVids && !extraUrl);
                    return (
                      <div key={idx} className="rounded-xl border border-white/20 bg-[#06080E] overflow-hidden">
                        <div className="px-3 py-1.5 bg-[#121826] border-b border-white/10 flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase text-sky-300">#{idx + 2} Extra Video {extraUrl ? '✓' : ''}</span>
                          {extraUrl && (
                            <div className="flex items-center gap-1">
                              <V10AdminDownloadBtn
                                isAdmin={isAdmin}
                                compact
                                url={extraUrl}
                                filename={`${pkgTitle || 'V10_Motion_Pack'}_Video_${idx + 2}`}
                              />
                              <button
                                type="button"
                                onClick={() => setPkgExtraVideoUrls((prev) => prev.map((u, i) => (i === idx ? '' : u)))}
                                className="w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                              >
                                <X size={11} />
                              </button>
                            </div>
                          )}
                        </div>
                        <div className="h-44 flex items-center justify-center relative">
                          {isThisSlotUploading ? (
                            <div className="flex flex-col items-center gap-2 text-sky-300">
                              <Loader2 className="w-7 h-7 animate-spin" />
                              <span className="text-[10px] font-black uppercase">Uploading #{idx + 2}...</span>
                            </div>
                          ) : extraUrl ? (
                            <video src={extraUrl} controls muted loop playsInline className="w-full h-full object-contain bg-black" />
                          ) : (
                            <label className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-sky-300 cursor-pointer p-2 text-center">
                              <UploadCloud size={26} />
                              <span className="text-[10px] font-black uppercase">Click For Video #{idx + 2} (.MP4)</span>
                              <input
                                type="file"
                                accept="video/*"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) handleUploadSingleExtraSlot(idx, f);
                                  e.target.value = null;
                                }}
                              />
                            </label>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
                <div className="flex flex-wrap gap-3">
                  <button type="button" onClick={() => mainVideoFileRef.current && mainVideoFileRef.current.click()} className={`px-5 py-3 rounded-xl font-extrabold text-xs uppercase flex items-center gap-2 cursor-pointer border ${pkgMainVideoUrl ? 'bg-emerald-950/60 text-emerald-300 border-emerald-400/60' : 'bg-[#182030] text-white border-[#C5A059]/40'}`}>
                    <UploadCloud size={16} />
                    {isUploadingMainVid ? 'Uploading Video...' : pkgMainVideoUrl ? 'Main Video #1 Ready ✓ (Replace)' : 'Upload Main Video #1 (.MP4)'}
                  </button>
                  <input type="file" accept="video/*" ref={mainVideoFileRef} onChange={handleUploadBuilderMainVideo} className="hidden" />

                  <button type="button" onClick={() => extraVideosFileRef.current && extraVideosFileRef.current.click()} className="bg-[#182030] text-white border border-[#C5A059]/40 px-5 py-3 rounded-xl font-extrabold text-xs uppercase flex items-center gap-2 cursor-pointer">
                    <UploadCloud size={16} className="text-[#C5A059]" />
                    {isUploadingExtraVids ? 'Uploading Batch...' : `Bulk Select Multiple Videos (${pkgExtraVideoUrls.filter(Boolean).length} Extra)`}
                  </button>
                  <input type="file" accept="video/*" multiple ref={extraVideosFileRef} onChange={handleUploadBuilderExtraVideos} className="hidden" />
                </div>

                <button type="submit" className="px-8 py-3.5 rounded-xl font-black text-xs uppercase bg-gradient-to-r from-[#C5A059] via-[#E2C383] to-[#C5A059] text-[#0B0E14] flex items-center gap-2 cursor-pointer shadow-lg">
                  <Zap size={15} /> {editingItemId ? 'SAVE PACKAGE CHANGES' : 'PUBLISH PACKAGE TO MOTION VAULTS'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* MAIN PUBLIC STORE CONTENT */}
      <div className="max-w-7xl mx-auto space-y-12 sm:space-y-14">
        {/* HERO SECTION */}
        <div className="scroll-mt-36 rounded-[2.5rem] bg-gradient-to-br from-[#0F1D38] via-[#0D1528] to-[#170F29] border-2 border-[#C5A059]/60 p-7 sm:p-12 shadow-[0_25px_80px_rgba(0,0,0,0.75)] relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-sky-400 via-[#F3E5AB] to-fuchsia-400" />
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-3xl space-y-4 text-left">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-sky-500/20 border border-sky-300/45 text-cyan-200 text-[10px] font-black uppercase tracking-[0.22em]">
                <Clapperboard size={13} /> V10 Commercial 4K Motion Exchange &amp; Bespoke Ad Studio
              </span>
              <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white leading-[1.08]">
                Single 4K Hooks, <span className="text-[#F3E5AB]">Motion Vault Bundles</span> &amp; Custom Product Ads
              </h1>
              <p className="text-xs sm:text-base text-slate-300 leading-relaxed">
                License 1-Video (<strong className="text-white">$79</strong>), 2-Video (<strong className="text-white">$139</strong>), 3-Video (<strong className="text-white">$189</strong>), 5-Video (<strong className="text-white">$229</strong>) or full Motion Vaults (<strong className="text-[#F3E5AB]">$199–$279</strong>), or commission an exclusive <strong>Kling 4.0</strong> &amp; <strong>Seedance 2.5</strong> commercial from your reference photo in 48–72 hours (<strong className="text-fuchsia-300">$1,490</strong>).
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button type="button" onClick={scrollToCustomBuilder} className="px-7 py-4 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] text-[#0B0E14] font-black text-xs uppercase tracking-widest flex items-center gap-2 shadow-lg cursor-pointer">
                  <Sparkles size={16} /> <span>Commission Custom Ad ($490 – $2,490)</span>
                </button>
                <button type="button" onClick={() => setIsBuyerGuideOpen(true)} className="px-5 py-4 rounded-xl bg-[#0B1528] hover:bg-sky-400 text-cyan-200 hover:text-slate-950 border border-sky-400/50 font-black text-xs uppercase tracking-wider flex items-center gap-2 transition cursor-pointer">
                  <Info size={16} /> <span>How Licensing &amp; Custom Ads Work</span>
                </button>
              </div>
            </div>

            <div className="lg:w-80 bg-[#080C15]/90 border border-white/15 rounded-2xl p-5 space-y-2.5 shrink-0">
              <div className="text-[10px] font-black uppercase tracking-widest text-[#F3E5AB] border-b border-white/10 pb-2">Transparent B2B Price List</div>
              <div className="flex items-center justify-between text-xs"><span className="text-slate-300 font-bold">1 Video (Single 4K)</span><strong className="text-sky-300 font-black">$79 Std / $149 Ent</strong></div>
              <div className="flex items-center justify-between text-xs"><span className="text-slate-300 font-bold">2 Videos (Duo Pack)</span><strong className="text-sky-300 font-black">$139 Std / $249 Ent</strong></div>
              <div className="flex items-center justify-between text-xs"><span className="text-slate-300 font-bold">3 Videos (Trio Pack)</span><strong className="text-[#F3E5AB] font-black">$189 Std / $349 Ent</strong></div>
              <div className="flex items-center justify-between text-xs"><span className="text-slate-300 font-bold">5 Videos (Reels Vault)</span><strong className="text-[#F3E5AB] font-black">$229 Std / $399 Ent</strong></div>
              <div className="flex items-center justify-between text-xs"><span className="text-slate-300 font-bold">8–10 Clip Motion Vault</span><strong className="text-[#F3E5AB] font-black">$199 Std / $399 Ent</strong></div>
              <div className="flex items-center justify-between text-xs"><span className="text-slate-300 font-bold">Bespoke Product Spot</span><strong className="text-fuchsia-300 font-black">$1,490 Exclusive</strong></div>
            </div>
          </div>
        </div>

        {/* COLLAPSIBLE 1-CLICK HERO FRAME GRABBER & V10 STUDIO BRIDGE ($0 SERVER COST) */}
        <V10HeroFrameGrabberBar defaultOpen={false} />

        {/* EXECUTIVE B2B CATEGORY FILTER TABS & SEARCH BAR */}
        <div
          id="v10-video-vault-filters"
          className="scroll-mt-36 rounded-3xl bg-[#0B1221]/95 border border-white/15 p-4 sm:p-5 shadow-xl space-y-4"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Primary Category Tabs */}
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Commercial Video Categories">
              {[
                { id: 'all', label: 'All Vaults', count: totalCatalogCount },
                { id: 'vaults', label: 'Motion Vault Packs', count: allBundleVaults.length },
                { id: 'single', label: 'Single 4K Clips', count: singleForSaleClips.length },
                { id: 'showcase', label: 'Spec Showcases', count: showcaseOnlyAds.length + wantCommercialLikeThisAds.length }
              ].map((tab) => {
                const active = activeCategoryTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-testid={`v10-video-tab-${tab.id}`}
                    onClick={() => setActiveCategoryTab(tab.id)}
                    className={`px-3.5 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider flex items-center gap-2 border transition cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] text-slate-950 border-[#F3E5AB] shadow-md'
                        : 'bg-[#070B14] text-slate-300 border-white/15 hover:border-[#C5A059]/60 hover:text-white'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-black ${active ? 'bg-black/15 text-slate-950' : 'bg-white/10 text-slate-300'}`}>
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Instant Search Bar */}
            <div className="relative w-full lg:w-80">
              <Search size={15} className="text-[#C5A059] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="v10-video-search-input"
                placeholder="Search luxury, 9:16, watch, shark, SaaS..."
                className="w-full bg-[#060912] border border-white/20 focus:border-[#F3E5AB] rounded-xl pl-10 pr-9 py-2.5 text-xs font-semibold text-white placeholder:text-slate-400 outline-none transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-white cursor-pointer"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          {/* Aspect-Ratio & Industry Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-white/10">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1 mr-1">
                <SlidersHorizontal size={12} className="text-[#C5A059]" /> Format:
              </span>
              {[
                { id: 'all', label: 'All Ratios' },
                { id: '16:9', label: '16:9 Widescreen' },
                { id: '9:16', label: '9:16 Vertical Reels/TikTok' },
                { id: '1:1', label: '1:1 Feed' }
              ].map((asp) => (
                <button
                  key={asp.id}
                  type="button"
                  data-testid={`v10-aspect-filter-${asp.id.replace(':', '-')}`}
                  onClick={() => setActiveAspectFilter(asp.id)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border transition cursor-pointer ${
                    activeAspectFilter === asp.id
                      ? 'bg-sky-400 text-slate-950 border-sky-300'
                      : 'bg-white/5 text-slate-300 border-white/10 hover:border-sky-400/50 hover:text-white'
                  }`}
                >
                  {asp.label}
                </button>
              ))}

              {availableIndustries.length > 0 && (
                <>
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 mx-1">|</span>
                  <button
                    type="button"
                    onClick={() => setActiveIndustryFilter('all')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border transition cursor-pointer ${
                      activeIndustryFilter === 'all'
                        ? 'bg-fuchsia-400 text-slate-950 border-fuchsia-300'
                        : 'bg-white/5 text-slate-300 border-white/10 hover:border-fuchsia-400/50 hover:text-white'
                    }`}
                  >
                    All Sectors
                  </button>
                  {availableIndustries.map((ind) => (
                    <button
                      key={ind.key}
                      type="button"
                      onClick={() => setActiveIndustryFilter(ind.key)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border transition cursor-pointer ${
                        activeIndustryFilter === ind.key
                          ? 'bg-fuchsia-400 text-slate-950 border-fuchsia-300'
                          : 'bg-white/5 text-slate-300 border-white/10 hover:border-fuchsia-400/50 hover:text-white'
                      }`}
                    >
                      {ind.label}
                    </button>
                  ))}
                </>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span data-testid="v10-video-results-count" className="text-[11px] font-extrabold text-emerald-300">
                Showing {totalFilteredCount} Commercial Asset{totalFilteredCount === 1 ? '' : 's'}
              </span>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetAllVaultFilters}
                  className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white text-[10px] font-black uppercase cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>
        </div>

        {/* EMPTY SEARCH STATE */}
        {totalFilteredCount === 0 && hasActiveFilter && (
          <div className="rounded-3xl bg-[#0B1221] border border-white/15 p-10 text-center space-y-3">
            <Film className="w-10 h-10 text-[#C5A059] mx-auto opacity-80" />
            <h3 className="text-lg font-black uppercase text-white">No Commercial Videos Match Your Current Filter</h3>
            <p className="text-xs text-slate-300 max-w-md mx-auto">
              Try clearing your search query or switching aspect ratios to view the full V10 4K Commercial Motion Vault.
            </p>
            <button
              type="button"
              onClick={resetAllVaultFilters}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#F3E5AB] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer"
            >
              Show All Commercial Vaults
            </button>
          </div>
        )}

        {/* SECTION 1: FEATURED SHOWCASE & BESPOKE COMMERCIAL PORTFOLIO */}
        {(filteredShowcaseAds.length > 0 || (isAdmin && (activeCategoryTab === 'all' || activeCategoryTab === 'showcase'))) && (
        <div id="v10-section-showcase" className="scroll-mt-36 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-fuchsia-400/25 pb-4 text-left">
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-fuchsia-300">
                Signature 4K Cinema &amp; Bespoke Commercial Portfolio (Not Sold As Raw Stock)
              </span>
              <h2 className="text-2xl sm:text-3xl font-black uppercase text-white mt-1">
                Featured Motion Showcase &amp; Custom Brand Commercials
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filteredShowcaseAds.map((ad, adIdx) => {
              const b2b = formatVideoItemForB2B(ad, adIdx);
              return (
              <div key={ad.id} className="rounded-3xl bg-gradient-to-b from-[#171026] to-[#0B0D18] border-2 border-fuchsia-400/45 hover:border-[#F3E5AB]/80 overflow-hidden shadow-2xl flex flex-col justify-between relative group h-full transition-colors">
                {isAdmin && ad.isFeaturedMarine && (
                  <div className="absolute top-3 right-3 z-30">
                    <label className="px-2.5 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-black text-[9px] uppercase tracking-wider shadow-lg cursor-pointer flex items-center gap-1">
                      <UploadCloud size={12} />
                      <span>{uploadingMarineKey === ad.key ? 'Uploading...' : ad.previewVideoUrl ? 'Replace MP4' : 'Upload MP4'}</span>
                      <input type="file" accept="video/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUploadMarineShowcaseVideo(ad.key, f); e.target.value = null; }} />
                    </label>
                  </div>
                )}

                <div className="relative">
                  <UniformShowcaseMediaStage
                    videoUrl={ad.previewVideoUrl}
                    posterUrl={ad.fallbackPoster}
                    title={b2b.cleanTitle}
                    aspect={b2b.aspectCode}
                    controls={false}
                    isAdmin={isAdmin}
                    adminBtnClass={ad.isFeaturedMarine ? 'top-11 right-3' : 'top-3 right-3'}
                    onOpenCinema={() => setSimulatorItem(ad)}
                  />
                  <span className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-lg bg-fuchsia-600/90 border border-fuchsia-200/50 text-white text-[9px] font-black uppercase tracking-wider pointer-events-none">
                    {b2b.aspectPill}
                  </span>
                </div>

                <div className="p-5 flex flex-col justify-between flex-grow gap-4 text-left">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-fuchsia-500/20 border border-fuchsia-400/40 text-fuchsia-200 text-[9px] font-black uppercase tracking-wider">
                        {b2b.industryBadge}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[9px] font-black uppercase">
                        {b2b.resolutionBadge}
                      </span>
                    </div>
                    <h3 className="text-base font-black uppercase text-white line-clamp-2 min-h-[2.5rem]">{b2b.cleanTitle}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">{b2b.cleanDesc}</p>
                    <p className="text-[10px] font-bold text-[#F3E5AB]/90 pt-1 border-t border-white/10">{b2b.licenseSummary}</p>
                  </div>

                  <div className="space-y-3">
                    <div className="pt-2 border-t border-white/10 flex gap-2">
                      <button type="button" onClick={() => setSimulatorItem(ad)} className="px-3.5 py-3 rounded-xl bg-[#0B162C] hover:bg-sky-400 text-sky-200 hover:text-slate-950 border border-sky-400/45 font-black text-[10px] uppercase tracking-wider cursor-pointer">
                        Cinema &amp; Grab
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCustomPkgId('custom_ad_bespoke_spot_1490');
                          setBriefScriptNotes(`Reference Showcase Style: "${b2b.cleanTitle}" — Please engineer a custom commercial in this visual quality for our brand.`);
                          scrollToCustomBuilder();
                        }}
                        className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-fuchsia-400 via-[#F3E5AB] to-[#C5A059] hover:brightness-110 text-slate-950 font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-1.5 cursor-pointer shadow-lg"
                      >
                        <Sparkles size={14} /> <span>Order Similar ($1,490)</span>
                      </button>
                    </div>

                    {isAdmin && (
                      <div className="pt-3 border-t border-white/10 flex gap-2.5">
                        <button type="button" onClick={() => handleStartEditAnyItem(ad)} className="flex-1 bg-[#1A2232] hover:bg-[#C5A059] text-slate-200 hover:text-[#0B0E14] py-2.5 rounded-xl text-[10px] font-extrabold uppercase flex items-center justify-center gap-1.5 transition cursor-pointer">
                          <Edit size={13} /> Edit
                        </button>
                        <button type="button" onClick={() => handleDeleteAnyItem(ad)} className="flex-1 bg-red-950/50 hover:bg-red-600 text-red-300 hover:text-white py-2.5 rounded-xl text-[10px] font-extrabold uppercase flex items-center justify-center gap-1.5 transition cursor-pointer">
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              );
            })}

            {isAdmin && (
              <button type="button" onClick={() => setQuickPlusModal({ isOpen: true, mode: 'showcase_only' })} className="min-h-[430px] h-full rounded-3xl border-2 border-dashed border-fuchsia-400/80 bg-fuchsia-950/20 hover:bg-fuchsia-900/35 p-7 flex flex-col items-center justify-center text-center gap-4 transition-all cursor-pointer group shadow-[0_15px_45px_rgba(0,0,0,0.6)]">
                <div className="w-24 h-24 rounded-3xl bg-fuchsia-500/25 border-2 border-fuchsia-300 text-fuchsia-200 flex items-center justify-center group-hover:scale-110 transition-transform shadow-[0_0_35px_rgba(217,70,239,0.45)]">
                  <Plus size={52} strokeWidth={3} />
                </div>
                <div className="space-y-1.5">
                  <div className="text-base font-black uppercase tracking-wider text-white">+ Add Showcase Commercial</div>
                  <p className="text-xs text-fuchsia-200/85 max-w-xs leading-relaxed">Select an `.mp4` file from your computer — instant live preview before publishing.</p>
                </div>
              </button>
            )}
          </div>
        </div>
        )}

        {/* SECTION 2: READY-TO-LICENSE MOTION VAULTS & MULTI-CLIP PACKS */}
        {(filteredBundleVaults.length > 0 || (isAdmin && (activeCategoryTab === 'all' || activeCategoryTab === 'vaults'))) && (
        <div id="v10-section-vaults" className="scroll-mt-36 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-4 text-left">
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F3E5AB]">Commercial Video Packages &amp; Multi-Clip Motion Vaults</span>
              <h2 className="text-2xl sm:text-3xl font-black uppercase text-white mt-1">Ready-To-License Motion Vaults &amp; Video Packs</h2>
            </div>
            <button type="button" onClick={() => setIsBuyerGuideOpen(true)} className="px-4 py-2.5 rounded-xl bg-fuchsia-500/15 border border-fuchsia-400/50 text-fuchsia-200 font-black text-[10px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer self-start md:self-auto">
              <Lock size={12} /> What Is Exclusive Buyout?
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {filteredBundleVaults.map((vault, vaultIdx) => {
              const b2b = formatVideoItemForB2B(vault, vaultIdx);
              const chosenTier = tierSelectionMap[vault.id] || 'standard';
              const activeVaultPrice = chosenTier === 'buyout' ? vault.priceBuyout : chosenTier === 'enterprise' ? vault.priceEnterprise : vault.priceStandard;
              const isOwnedByBuyer = paidPackageIds.includes(vault.id);

              return (
                <div key={vault.id} className="rounded-3xl bg-gradient-to-b from-[#10192D] to-[#0B101D] border border-[#C5A059]/45 hover:border-[#F3E5AB]/80 p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-2xl relative h-full transition-colors">
                  <div className="space-y-3 text-left">
                    {vault.previewVideoUrl && (
                      <div className="space-y-2 mb-3">
                        <div className="rounded-2xl overflow-hidden border border-white/10">
                          <UniformShowcaseMediaStage
                            videoUrl={vault.previewVideoUrl}
                            posterUrl={vault.fallbackPoster}
                            title={b2b.cleanTitle}
                            aspect={b2b.aspectCode}
                            controls={false}
                            isAdmin={isAdmin}
                            onOpenCinema={() => setSimulatorItem(vault)}
                          />
                        </div>
                        {vault.extraVideoUrls && vault.extraVideoUrls.length > 0 && (
                          <div className="grid grid-cols-2 gap-2">
                            {vault.extraVideoUrls.map((vUrl, idx) => (
                              <div
                                key={idx}
                                className="relative h-36 rounded-xl overflow-hidden bg-black border border-[#C5A059]/40 cursor-pointer"
                                data-v10-protected="true"
                                onClick={() => setSimulatorItem(vault)}
                                onContextMenu={(e) => !isAdmin && e.preventDefault()}
                              >
                                <video
                                  src={withBrightPreviewFragment(vUrl, 1.5)}
                                  preload="metadata"
                                  onLoadedMetadata={(e) => {
                                    const v = e.currentTarget;
                                    if (Number.isFinite(v.duration) && v.duration > 0.6 && v.currentTime < 0.25) {
                                      try { v.currentTime = Math.min(1.5, Math.max(0.5, v.duration * 0.22)); } catch { /* ignore */ }
                                    }
                                  }}
                                  muted
                                  loop
                                  playsInline
                                  onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                                  onMouseLeave={(e) => e.currentTarget.pause()}
                                  controlsList={isAdmin ? undefined : 'nodownload noplaybackrate'}
                                  disablePictureInPicture={!isAdmin}
                                  draggable={isAdmin}
                                  onContextMenu={(e) => !isAdmin && e.preventDefault()}
                                  className="w-full h-full object-contain bg-black select-none"
                                />
                                <V10AdminDownloadBtn
                                  isAdmin={isAdmin}
                                  compact
                                  url={vUrl}
                                  filename={`${b2b.cleanTitle || 'V10_Vault'}_Video_${idx + 2}`}
                                  className="absolute top-1.5 right-1.5 z-30"
                                />
                                <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/80 text-[#F3E5AB] text-[8px] font-black pointer-events-none">CLIP #{idx + 2}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2.5 py-1 rounded-full bg-[#C5A059]/20 border border-[#C5A059]/50 text-[#F3E5AB] text-[9px] font-black uppercase tracking-wider">{b2b.industryBadge}</span>
                      <span className="px-2.5 py-1 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-200 text-[9px] font-black uppercase">{b2b.aspectPill}</span>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[9px] font-black uppercase">{b2b.resolutionBadge}</span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xl font-black uppercase text-white">{b2b.cleanTitle}</h3>
                      <span className="text-[11px] font-extrabold text-[#F3E5AB]">{vault.clipsCount} Master Video{vault.clipsCount > 1 ? 's' : ''}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{b2b.cleanDesc}</p>
                    <p className="text-[10px] font-bold text-emerald-300/90">{b2b.licenseSummary}</p>

                    <div className="grid grid-cols-3 gap-2 pt-2">
                      <button type="button" onClick={() => setTierSelectionMap((p) => ({ ...p, [vault.id]: 'standard' }))} className={`p-2.5 rounded-xl border text-left cursor-pointer transition ${chosenTier === 'standard' ? 'bg-sky-500/20 border-sky-400' : 'bg-[#080C16] border-white/10 opacity-75 hover:opacity-100'}`}>
                        <div className="text-[9px] font-black uppercase text-sky-300">Standard</div>
                        <div className="text-sm font-black text-white">${vault.priceStandard}</div>
                        <div className="text-[9px] text-slate-400">1 Client Project</div>
                      </button>
                      <button type="button" onClick={() => setTierSelectionMap((p) => ({ ...p, [vault.id]: 'enterprise' }))} className={`p-2.5 rounded-xl border text-left cursor-pointer transition ${chosenTier === 'enterprise' ? 'bg-amber-500/20 border-[#F3E5AB]' : 'bg-[#080C16] border-white/10 opacity-75 hover:opacity-100'}`}>
                        <div className="text-[9px] font-black uppercase text-[#F3E5AB]">Enterprise</div>
                        <div className="text-sm font-black text-[#F3E5AB]">${vault.priceEnterprise}</div>
                        <div className="text-[9px] text-slate-400">Unlimited Ads/TV</div>
                      </button>
                      <button type="button" onClick={() => setTierSelectionMap((p) => ({ ...p, [vault.id]: 'buyout' }))} className={`p-2.5 rounded-xl border text-left cursor-pointer transition ${chosenTier === 'buyout' ? 'bg-fuchsia-500/20 border-fuchsia-300' : 'bg-[#080C16] border-fuchsia-400/25 opacity-80 hover:opacity-100'}`}>
                        <div className="text-[9px] font-black uppercase text-fuchsia-300 flex items-center gap-1"><Lock size={9} /> Buyout</div>
                        <div className="text-sm font-black text-fuchsia-200">${vault.priceBuyout}</div>
                        <div className="text-[9px] text-fuchsia-200/80">Retire Pack</div>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-3 border-t border-white/10">
                      <button type="button" onClick={() => setSimulatorItem(vault)} className="px-4 py-3.5 rounded-xl bg-[#0B162C] hover:bg-sky-400 text-sky-200 hover:text-slate-950 border border-sky-400/50 font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer">
                        <Camera size={14} /> Cinema &amp; Frame Grab
                      </button>

                      {(isAdmin || isOwnedByBuyer) && vault.downloadZipUrl ? (
                        <button type="button" onClick={() => window.open(vault.downloadZipUrl, '_blank')} className="flex-1 py-3.5 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg cursor-pointer">
                          <DownloadCloud size={15} /> <span>Download ZIP ({vault.clipsCount}x 4K)</span>
                        </button>
                      ) : (
                        <button type="button" onClick={() => handleCheckoutForSaleAsset(vault, chosenTier)} className="flex-1 py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#E2C383] to-[#C5A059] hover:brightness-110 text-[#0B0E14] font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg cursor-pointer">
                          <ShieldCheck size={15} /> <span>License Pack (${activeVaultPrice})</span>
                        </button>
                      )}
                    </div>

                    {isAdmin && (
                      <div className="pt-3 border-t border-white/10 flex gap-3">
                        <button type="button" onClick={() => handleStartEditAnyItem(vault)} className="flex-1 bg-[#1A2232] hover:bg-[#C5A059] text-slate-200 hover:text-[#0B0E14] py-2.5 rounded-xl text-[10px] font-extrabold uppercase flex items-center justify-center gap-1.5 transition cursor-pointer">
                          <Edit size={13} /> Edit
                        </button>
                        <button type="button" onClick={() => handleDeleteAnyItem(vault)} className="flex-1 bg-red-950/50 hover:bg-red-600 text-red-300 hover:text-white py-2.5 rounded-xl text-[10px] font-extrabold uppercase flex items-center justify-center gap-1.5 transition cursor-pointer">
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isAdmin && (
              <div className="rounded-3xl border-2 border-dashed border-emerald-400/75 bg-emerald-950/15 p-7 flex flex-col items-center justify-center text-center gap-4 min-h-[340px]">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border-2 border-emerald-300 text-emerald-300 flex items-center justify-center shadow-[0_0_25px_rgba(16,185,129,0.35)]">
                  <Plus size={36} strokeWidth={3} />
                </div>
                <div>
                  <h3 className="text-lg font-black uppercase text-white">+ Admin Quick Publisher</h3>
                  <p className="text-xs text-slate-300 max-w-md mt-1 leading-relaxed">Upload a <strong>Spec Commercial</strong> directly from your computer or jump to the top builder for 1, 2, 3, or 5-Video Packs!</p>
                </div>
                <div className="flex flex-wrap justify-center gap-2.5">
                  <button type="button" onClick={() => setQuickPlusModal({ isOpen: true, mode: 'want_ad_showcase' })} className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-[10px] uppercase tracking-wider cursor-pointer">
                    + Add &ldquo;Want Ad Like This?&rdquo; Video
                  </button>
                  <button type="button" onClick={() => { setShowAdminBuilderForm(true); if (builderFormRef.current) builderFormRef.current.scrollIntoView({ behavior: 'smooth' }); }} className="px-4 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#F3E5AB] text-black font-black text-[10px] uppercase tracking-wider cursor-pointer">
                    + Build Multi-Video Pack (1–5x)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        )}

        {/* SECTION 3: SINGLE SCROLL-STOPPERS & INDIVIDUAL 4K CLIPS */}
        {(filteredSingleClips.length > 0 || (isAdmin && (activeCategoryTab === 'all' || activeCategoryTab === 'single'))) && (
          <div id="v10-section-single-clips" className="scroll-mt-36 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-white/10 pb-4 text-left">
              <div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-300">Individual 4K Commercial Clips • Instant Single-File Licensing</span>
                <h2 className="text-2xl sm:text-3xl font-black uppercase text-white mt-1">Single Scroll-Stoppers &amp; Cinema Clips ($79 Std / $149 Ent)</h2>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {filteredSingleClips.map((clip, clipIdx) => {
                const b2b = formatVideoItemForB2B(clip, clipIdx);
                const chosenTier = tierSelectionMap[clip.id] || 'standard';
                const activeClipPrice = chosenTier === 'buyout' ? clip.priceBuyout : chosenTier === 'enterprise' ? clip.priceEnterprise : clip.priceStandard;

                return (
                  <div key={clip.id} className="rounded-3xl bg-[#0D1424] border border-white/15 hover:border-[#C5A059] overflow-hidden shadow-2xl flex flex-col justify-between relative h-full transition-colors">
                    <div className="relative">
                      <UniformShowcaseMediaStage
                        videoUrl={clip.previewVideoUrl}
                        posterUrl={clip.fallbackPoster}
                        title={b2b.cleanTitle}
                        aspect={b2b.aspectCode}
                        controls={false}
                        isAdmin={isAdmin}
                        onOpenCinema={() => setSimulatorItem(clip)}
                      />
                      <span className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-lg bg-black/80 border border-[#C5A059]/50 text-[#F3E5AB] text-[9px] font-black uppercase pointer-events-none">
                        {b2b.aspectPill}
                      </span>
                    </div>

                    <div className="p-5 space-y-3 text-left flex-grow flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded bg-[#C5A059]/20 border border-[#C5A059]/40 text-[#F3E5AB] text-[9px] font-black uppercase">{b2b.industryBadge}</span>
                          <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[9px] font-black uppercase">{b2b.resolutionBadge}</span>
                        </div>
                        <h3 className="text-base font-black uppercase text-white line-clamp-2">{b2b.cleanTitle}</h3>
                        <p className="text-[10px] font-semibold text-slate-300">{b2b.licenseSummary}</p>
                      </div>

                      <div className="space-y-3">
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { id: 'standard', label: 'Std', val: clip.priceStandard },
                            { id: 'enterprise', label: 'Ent', val: clip.priceEnterprise },
                            { id: 'buyout', label: 'Buyout', val: clip.priceBuyout }
                          ].map((t) => (
                            <button key={t.id} type="button" onClick={() => setTierSelectionMap((p) => ({ ...p, [clip.id]: t.id }))} className={`py-1.5 px-2 rounded-lg border text-center cursor-pointer ${chosenTier === t.id ? 'bg-sky-500/25 border-sky-300 text-white' : 'bg-black/50 border-white/10 text-slate-400'}`}>
                              <div className="text-[8px] font-black uppercase">{t.label}</div>
                              <div className="text-xs font-black">${t.val}</div>
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <button type="button" onClick={() => setSimulatorItem(clip)} className="px-3 py-2.5 rounded-xl bg-[#162238] hover:bg-sky-400 text-sky-200 hover:text-slate-950 border border-sky-400/30 font-black text-[10px] uppercase cursor-pointer">
                            Cinema &amp; Grab
                          </button>
                          <button type="button" onClick={() => handleCheckoutForSaleAsset(clip, chosenTier)} className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#E2C383] text-slate-950 font-black text-[10px] uppercase tracking-wider cursor-pointer">
                            Buy Clip (${activeClipPrice})
                          </button>
                        </div>

                        {isAdmin && (
                          <div className="pt-3 border-t border-white/10 flex gap-2.5">
                            <button type="button" onClick={() => handleStartEditAnyItem(clip)} className="flex-1 bg-[#1A2232] hover:bg-[#C5A059] text-slate-200 hover:text-[#0B0E14] py-2 rounded-xl text-[10px] font-extrabold uppercase flex items-center justify-center gap-1.5 transition cursor-pointer">
                              <Edit size={12} /> Edit
                            </button>
                            <button type="button" onClick={() => handleDeleteAnyItem(clip)} className="flex-1 bg-red-950/50 hover:bg-red-600 text-red-300 hover:text-white py-2 rounded-xl text-[10px] font-extrabold uppercase flex items-center justify-center gap-1.5 transition cursor-pointer">
                              <Trash2 size={12} /> Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {isAdmin && (
                <button type="button" onClick={() => setQuickPlusModal({ isOpen: true, mode: 'single_clip' })} className="min-h-[410px] h-full rounded-3xl border-2 border-dashed border-sky-400/70 bg-sky-950/15 hover:bg-sky-900/25 p-6 flex flex-col items-center justify-center text-center gap-3 cursor-pointer">
                  <div className="w-16 h-16 rounded-2xl bg-sky-500/20 border-2 border-sky-300 text-sky-300 flex items-center justify-center">
                    <Plus size={34} strokeWidth={3} />
                  </div>
                  <div className="text-sm font-black uppercase text-white">+ Quick Single 4K Clip ($79 / $149 / $490)</div>
                  <p className="text-xs text-slate-300">Select a clean .mp4 from your computer — instant live preview before publishing!</p>
                </button>
              )}
            </div>
          </div>
        )}

        {/* DEDICATED SPEC COMMERCIAL BOX: "WANT A COMMERCIAL LIKE THIS?" */}
        {(filteredWantAds.length > 0 || (isAdmin && (activeCategoryTab === 'all' || activeCategoryTab === 'showcase'))) && (
          <div id="v10-section-spec-ads" className="scroll-mt-36 rounded-[2.5rem] bg-gradient-to-br from-[#161029] via-[#0E1528] to-[#0A0E1A] border-2 border-[#C5A059]/75 p-6 sm:p-10 shadow-[0_25px_85px_rgba(0,0,0,0.85)] space-y-6 relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-fuchsia-400" />

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/10 pb-5 text-left">
              <div className="space-y-2 max-w-3xl">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-fuchsia-500/20 border border-fuchsia-300/45 text-fuchsia-200 text-[10px] font-black uppercase tracking-[0.2em]">
                  <Clapperboard size={12} /> Directorial Spec Concepts • 16:9 Widescreen &amp; 9:16 Vertical Reels
                </span>
                <h2 className="text-2xl sm:text-4xl font-black uppercase text-white tracking-tight">
                  Want A Commercial Like This?
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Explore our <strong className="text-[#F3E5AB]">16:9 Horizontal</strong> and <strong className="text-sky-300">9:16 Vertical</strong> concept commercials below. Click any example to commission a bespoke 4K spot tailored exclusively to your own product, reference photo, and brand identity right below.
                </p>
              </div>

              <button type="button" onClick={scrollToCustomBuilder} className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] hover:brightness-110 text-[#0B0E14] font-black text-xs uppercase tracking-widest flex items-center gap-2 shrink-0 shadow-lg cursor-pointer self-start lg:self-auto">
                <Sparkles size={15} /> <span>Order Yours Below ($490 – $2,490)</span>
              </button>
            </div>

            <div className="rounded-2xl bg-[#080C17]/90 border border-[#C5A059]/35 px-4 py-3 flex items-start gap-3 text-left">
              <ShieldCheck size={17} className="text-[#F3E5AB] shrink-0 mt-0.5" />
              <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                <strong className="text-[#F3E5AB] uppercase tracking-wider">Independent Spec Concept Disclaimer:</strong>{' '}
                Concept commercials showcased in this section are independent speculative (&ldquo;Spec Ad&rdquo;) directorial studies created strictly for technical 4K motion, lighting, and compositing demonstration. These showcase works are never sold as downloadable stock files and are non-affiliated with, nor endorsed or sponsored by, any depicted third-party brands or trademark owners.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {filteredWantAds.map((ad, wantIdx) => {
                const b2b = formatVideoItemForB2B(ad, wantIdx);
                return (
                <div key={ad.id} className="rounded-3xl bg-gradient-to-b from-[#17122A] to-[#0B0E19] border-2 border-[#C5A059]/50 hover:border-[#F3E5AB] overflow-hidden shadow-2xl flex flex-col justify-between relative group h-full transition-all">
                  <div className="relative">
                    <UniformShowcaseMediaStage
                      videoUrl={ad.previewVideoUrl}
                      posterUrl={ad.fallbackPoster}
                      title={b2b.cleanTitle}
                      aspect={b2b.aspectCode}
                      controls={false}
                      isAdmin={isAdmin}
                      onOpenCinema={() => setSimulatorItem(ad)}
                    />
                    <span className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-lg bg-black/85 border border-[#F3E5AB]/55 text-[#F3E5AB] text-[9px] font-black uppercase tracking-wider pointer-events-none">
                      {b2b.aspectPill}
                    </span>
                  </div>

                  <div className="p-5 flex flex-col justify-between flex-grow gap-4 text-left">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-fuchsia-500/20 border border-fuchsia-400/40 text-fuchsia-200 text-[9px] font-black uppercase">
                          {b2b.industryBadge}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[9px] font-black uppercase">
                          {b2b.resolutionBadge}
                        </span>
                      </div>
                      <h3 className="text-base font-black uppercase text-white line-clamp-2 min-h-[2.5rem]">{b2b.cleanTitle}</h3>
                      <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">{b2b.cleanDesc}</p>
                      <p className="text-[10px] font-bold text-[#F3E5AB]/90 pt-1 border-t border-white/10">{b2b.licenseSummary}</p>
                    </div>

                    <div className="space-y-3">
                      <div className="pt-2 border-t border-white/10 flex gap-2">
                        <button type="button" onClick={() => setSimulatorItem(ad)} className="px-3.5 py-3 rounded-xl bg-[#0B162C] hover:bg-sky-400 text-sky-200 hover:text-slate-950 border border-sky-400/45 font-black text-[10px] uppercase tracking-wider cursor-pointer">
                          Cinema &amp; Grab
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCustomPkgId('custom_ad_bespoke_spot_1490');
                            setBriefAspectRatios(b2b.aspectCode === '9:16' ? ['9:16 Reels / TikTok'] : ['16:9 Web / YouTube']);
                            setBriefScriptNotes(`Reference Spec Style: "${b2b.cleanTitle}" (${b2b.aspectCode}) — Please engineer an original custom commercial in this visual quality & pacing for our own brand.`);
                            scrollToCustomBuilder();
                          }}
                          className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] hover:brightness-110 text-slate-950 font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-1.5 cursor-pointer shadow-lg"
                        >
                          <Sparkles size={14} /> <span>Want Ad Like This ($1,490)</span>
                        </button>
                      </div>

                      {isAdmin && (
                        <div className="pt-3 border-t border-white/10 flex gap-2.5">
                          <button type="button" onClick={() => handleStartEditAnyItem(ad)} className="flex-1 bg-[#1A2232] hover:bg-[#C5A059] text-slate-200 hover:text-[#0B0E14] py-2.5 rounded-xl text-[10px] font-extrabold uppercase flex items-center justify-center gap-1.5 transition cursor-pointer">
                            <Edit size={13} /> Edit
                          </button>
                          <button type="button" onClick={() => handleDeleteAnyItem(ad)} className="flex-1 bg-red-950/50 hover:bg-red-600 text-red-300 hover:text-white py-2.5 rounded-xl text-[10px] font-extrabold uppercase flex items-center justify-center gap-1.5 transition cursor-pointer">
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                );
              })}

              {isAdmin && (
                <button type="button" onClick={() => setQuickPlusModal({ isOpen: true, mode: 'want_ad_showcase' })} className="min-h-[410px] h-full rounded-3xl border-2 border-dashed border-[#F3E5AB]/80 bg-amber-950/15 hover:bg-amber-900/25 p-7 flex flex-col items-center justify-center text-center gap-4 transition-all cursor-pointer group shadow-[0_15px_45px_rgba(0,0,0,0.6)]">
                  <div className="w-20 h-20 rounded-3xl bg-[#C5A059]/25 border-2 border-[#F3E5AB] text-[#F3E5AB] flex items-center justify-center group-hover:scale-110 transition-transform shadow-[0_0_35px_rgba(243,229,171,0.35)]">
                    <Plus size={46} strokeWidth={3} />
                  </div>
                  <div className="space-y-1.5">
                    <div className="text-sm sm:text-base font-black uppercase tracking-wider text-white">+ Upload Spec Commercial (16:9 or 9:16)</div>
                    <p className="text-xs text-slate-300 max-w-xs leading-relaxed">Upload your 16:9 Widescreen or 9:16 Vertical Reels Spec Ads directly into this protected portfolio box!</p>
                  </div>
                </button>
              )}
            </div>
          </div>
        )}

        {/* SECTION 4: BESPOKE AD CONFIGURATOR (KLING 4.0 & SEEDANCE 2.5 + RATIOS + 5s/10s/15s/30s) */}
        <div id="v10-bespoke-ad-builder" className="scroll-mt-36 rounded-[2.5rem] bg-gradient-to-b from-[#0E182C] via-[#0B1220] to-[#080C16] border-2 border-[#C5A059]/70 p-6 sm:p-11 shadow-[0_30px_90px_rgba(0,0,0,0.85)] space-y-8">
          <div className="text-left border-b border-white/10 pb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-[#F3E5AB]/45 text-[#F3E5AB] text-[10px] font-black uppercase tracking-[0.2em]">
              <Zap size={12} /> Turnkey B2B Video Ad Production • Kling 4.0 &amp; Seedance 2.5 • 5s / 10s / 15s / 30s
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase text-white mt-2">Commission A Custom Commercial Built For Your Brand</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed">
              Select your production package below, choose your motion engine (<strong className="text-cyan-300">Kling 4.0</strong> or <strong className="text-fuchsia-300">Seedance 2.5</strong>), target <strong className="text-[#F3E5AB]">Aspect Ratio</strong>, and <strong className="text-[#F3E5AB]">Duration (5s, 10s, 15s, 30s)</strong>, attach a reference photo, and write a short creative brief.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-left">
            {CUSTOM_AD_PACKAGES.map((pkg) => {
              const isSelected = pkg.id === selectedCustomPkgId;
              return (
                <div key={pkg.id} onClick={() => setSelectedCustomPkgId(pkg.id)} className={`rounded-2xl p-5 border-2 cursor-pointer transition-all flex flex-col justify-between ${isSelected ? 'bg-gradient-to-br from-[#1D2842] to-[#12192B] border-[#F3E5AB] shadow-[0_0_35px_rgba(243,229,171,0.25)]' : 'bg-[#090E1A] border-white/10 hover:border-white/30'}`}>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full ${pkg.popular ? 'bg-[#F3E5AB] text-slate-950' : 'bg-sky-500/20 text-sky-300'}`}>{pkg.badge}</span>
                      <span className="text-[10px] font-bold text-emerald-300">{pkg.delivery}</span>
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-base sm:text-lg font-black uppercase text-white">{pkg.title}</h3>
                      <span className="text-2xl font-black text-[#F3E5AB]">${pkg.price}</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{pkg.summary}</p>
                    <ul className="space-y-1.5 pt-2 border-t border-white/10">
                      {pkg.features.map((f, i) => (
                        <li key={i} className="text-[11px] text-slate-200 flex items-start gap-2">
                          <Check size={13} className="text-emerald-400 shrink-0 mt-0.5" strokeWidth={3} /> <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl bg-[#070B14] border border-[#C5A059]/40 p-5 sm:p-7 space-y-6 text-left">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 border-b border-white/10 pb-6">
              <div className="lg:col-span-5 space-y-2.5">
                <label className="text-[11px] font-black uppercase tracking-wider text-[#F3E5AB] flex items-center gap-1.5">
                  <Cpu size={14} className="text-cyan-300" /> <span>1. Production Motion Engine</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {BESPOKE_AI_ENGINES.map((eng) => {
                    const active = briefAiEngine === eng.id;
                    return (
                      <button key={eng.id} type="button" onClick={() => setBriefAiEngine(eng.id)} className={`p-3.5 rounded-xl border-2 text-left transition cursor-pointer ${active ? 'bg-gradient-to-br from-cyan-500/20 to-fuchsia-500/20 border-[#F3E5AB] text-white shadow-[0_0_20px_rgba(243,229,171,0.2)]' : 'bg-[#0D1424] border-white/10 hover:border-white/30 text-slate-300'}`}>
                        <div className="text-xs font-black uppercase text-[#F3E5AB]">{eng.label}</div>
                        <div className="text-[10px] text-slate-300 mt-0.5">{eng.sub}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-7 space-y-2.5">
                <label className="text-[11px] font-black uppercase tracking-wider text-[#F3E5AB] flex items-center gap-1.5">
                  <Clock size={14} className="text-emerald-300" /> <span>2. Commercial Duration</span>
                </label>
                <div className="grid grid-cols-4 gap-2.5">
                  {BESPOKE_DURATIONS.map((dur) => {
                    const active = briefDuration === dur;
                    return (
                      <button key={dur} type="button" onClick={() => setBriefDuration(dur)} className={`py-3.5 px-3 rounded-xl border-2 font-black text-xs sm:text-sm uppercase tracking-wider transition cursor-pointer flex flex-col items-center justify-center ${active ? 'bg-[#C5A059] text-[#0B0E14] border-[#F3E5AB] shadow-lg' : 'bg-[#0D1424] text-slate-200 border-white/15 hover:border-[#C5A059]/60'}`}>
                        <span>{dur}</span>
                        <span className={`text-[9px] font-bold mt-0.5 ${active ? 'text-slate-900' : 'text-slate-400'}`}>
                          {dur === '5s' ? 'Fast Hook' : dur === '10s' ? 'Reels Spot' : dur === '15s' ? 'Standard' : 'Flagship TV'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-2.5 border-b border-white/10 pb-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-[11px] font-black uppercase tracking-wider text-[#F3E5AB] flex items-center gap-1.5">
                  <Monitor size={14} className="text-fuchsia-300" /> <span>3. Target Aspect Ratio for {briefAiEngine} (Select One Or Multiple Formats)</span>
                </label>
                <span className="text-[10px] font-bold text-emerald-300">Selected: {briefAspectRatios.join(' • ')}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                {BESPOKE_ASPECT_RATIOS.map((ratioLabel) => {
                  const isPicked = briefAspectRatios.includes(ratioLabel);
                  return (
                    <button key={ratioLabel} type="button" onClick={() => toggleBriefAspectRatio(ratioLabel)} className={`py-2.5 px-2.5 rounded-xl border text-[11px] font-black uppercase tracking-wider transition cursor-pointer text-center ${isPicked ? 'bg-sky-400/20 border-sky-300 text-white shadow-[0_0_15px_rgba(56,189,248,0.25)]' : 'bg-[#0D1424] border-white/10 hover:border-white/30 text-slate-400 hover:text-white'}`}>
                      {isPicked ? `✓ ${ratioLabel}` : ratioLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" value={briefBrandName} onChange={(e) => setBriefBrandName(e.target.value)} placeholder="Brand / Company Legal Name *" className="w-full bg-[#0D1424] border border-white/15 focus:border-[#F3E5AB] rounded-xl px-4 py-3 text-xs font-bold text-white outline-none" />
              <input type="email" value={briefEmail} onChange={(e) => setBriefEmail(e.target.value)} placeholder="director@youragency.com" className="w-full bg-[#0D1424] border border-white/15 focus:border-[#F3E5AB] rounded-xl px-4 py-3 text-xs font-bold text-white outline-none" />
              <input type="text" value={briefWebsite} onChange={(e) => setBriefWebsite(e.target.value)} placeholder="Brand Website URL (https://...)" className="w-full bg-[#0D1424] border border-white/15 focus:border-[#F3E5AB] rounded-xl px-4 py-3 text-xs font-bold text-white outline-none" />

              <div className="flex items-center gap-2">
                <input type="text" value={briefProductAssetUrl} onChange={(e) => setBriefProductAssetUrl(e.target.value)} placeholder="Reference Photo Link (Recommended) or Upload →" className="flex-1 bg-[#0D1424] border border-white/15 focus:border-[#F3E5AB] rounded-xl px-4 py-3 text-xs font-bold text-white outline-none" />
                <button type="button" disabled={isUploadingRefPhoto} onClick={() => clientReferenceImgRef.current && clientReferenceImgRef.current.click()} className="px-4 py-3 rounded-xl bg-[#18243D] hover:bg-[#C5A059] text-[#F3E5AB] hover:text-black border border-[#C5A059]/60 font-black text-[10px] uppercase tracking-wider flex items-center gap-1.5 shrink-0 cursor-pointer transition">
                  <UploadCloud size={14} /> <span>{isUploadingRefPhoto ? 'Uploading...' : briefProductAssetUrl ? 'Photo Ready ✓' : 'Upload Photo'}</span>
                </button>
                <input type="file" accept="image/*" ref={clientReferenceImgRef} onChange={handleClientReferencePhotoUpload} className="hidden" />
              </div>
            </div>

            {briefProductAssetUrl && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#0D1424] border border-emerald-400/50">
                <img
                  src={briefProductAssetUrl}
                  alt="Reference Preview"
                  draggable={isAdmin}
                  onContextMenu={(e) => !isAdmin && e.preventDefault()}
                  className="w-16 h-16 object-cover rounded-lg border border-white/20 select-none"
                />
                <div className="flex-1 text-xs font-bold text-emerald-300">✓ Reference photo attached and ready for {briefAiEngine} production ({briefDuration})</div>
                <V10AdminDownloadBtn
                  isAdmin={isAdmin}
                  compact
                  url={briefProductAssetUrl}
                  filename={`${briefBrandName || 'Client'}_Reference_Photo`}
                />
                <button type="button" onClick={() => setBriefProductAssetUrl('')} className="p-1.5 rounded-lg bg-rose-600/80 text-white cursor-pointer"><X size={13} /></button>
              </div>
            )}

            <textarea rows={3} value={briefScriptNotes} onChange={(e) => setBriefScriptNotes(e.target.value)} placeholder="Short description of what you want: describe your product/scene, desired camera motion, mood, and main headline..." className="w-full bg-[#0D1424] border border-white/15 focus:border-[#F3E5AB] rounded-xl px-4 py-3 text-xs font-semibold text-white outline-none" />
          </div>

          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            <button type="button" onClick={handlePrintCustomAdProForma} className="px-5 py-4 rounded-xl bg-[#0D1B34] hover:bg-sky-400 text-sky-200 hover:text-slate-950 border border-sky-400/50 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer">
              <FileText size={16} /> <span>Download B2B Pro-Forma Quote PDF (${activeCustomPkg.price})</span>
            </button>

            <button type="button" disabled={isSubmittingBrief} onClick={handleOrderCustomCommercial} className="px-9 py-4 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] hover:brightness-110 text-[#0B0E14] font-black text-xs sm:text-sm uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg cursor-pointer">
              <ShieldCheck size={18} />
              <span>{isSubmittingBrief ? 'Saving Brief...' : `Commission ${activeCustomPkg.title} • ${briefAiEngine} • ${briefDuration} ($${activeCustomPkg.price})`}</span>
            </button>
          </div>
        </div>
      </div>

      <QuickAdminPlusModal isOpen={quickPlusModal.isOpen} initialMode={quickPlusModal.mode} onClose={() => setQuickPlusModal((p) => ({ ...p, isOpen: false }))} />
      <MotionStudioBuyerGuideModal isOpen={isBuyerGuideOpen} onClose={() => setIsBuyerGuideOpen(false)} onJumpToCustom={scrollToCustomBuilder} />

      {simulatorItem && (
        <LiveVideoAdSimulatorModal
          key={simulatorItem.id || simulatorItem.title}
          item={simulatorItem}
          isAdmin={isAdmin}
          onClose={() => setSimulatorItem(null)}
          onLicensePack={(v) => handleCheckoutForSaleAsset(v, 'standard')}
          onOrderBrandInjection={({ isShowcaseReference, referenceClip, brandName, hookText, ctaText }) => {
            setSelectedCustomPkgId(isShowcaseReference ? 'custom_ad_bespoke_spot_1490' : 'custom_ad_brand_injection_490');
            if (brandName && brandName !== 'YOUR BRAND NAME') setBriefBrandName(brandName);
            setBriefScriptNotes(`Reference Video: "${referenceClip}" | Headline: "${hookText}" | CTA: "${ctaText}"`);
            scrollToCustomBuilder();
          }}
        />
      )}

      <LoginRequiredModal
        isOpen={loginModal.isOpen}
        onClose={() => setLoginModal({ isOpen: false, pendingAction: null, name: '', price: '490.00' })}
        packageName={loginModal.name}
        price={loginModal.price}
        onLoginSuccess={async (u) => {
          const fn = loginModal.pendingAction;
          setLoginModal({ isOpen: false, pendingAction: null, name: '', price: '490.00' });
          if (fn) await fn(u);
        }}
      />

      <AnimatePresence>
        {checkoutData.isOpen && (
          <V8SecureCheckout
            isOpen={checkoutData.isOpen}
            paketId={checkoutData.paketId}
            productName={checkoutData.name}
            price={checkoutData.price}
            zipLink={checkoutData.zipLink || ''}
            licenseTier={checkoutData.licenseTier}
            projectImage={checkoutData.previewUrl}
            onClose={() => setCheckoutData((prev) => ({ ...prev, isOpen: false }))}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
// END OF FILE: src/video/V10MotionAdStudio.jsx (PART 2 OF 2)