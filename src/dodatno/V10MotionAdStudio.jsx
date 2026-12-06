// ============================================================================
// FAJL: src/dodatno/V10MotionAdStudio.jsx
// RUTA: /video-ads (i /motion-ads)
// SADRŽI SVE IZ ORIGINALNOG MOTION AD STUDIJA:
//   - 6 Gotovih Motion Vault Paketa + Novi Paketi (1, 2 ili 3 Videa)
//   - Live 9:16 Reels/TikTok & 16:9 Web Hero Ad Simulator
//   - Showcase Reklame + "+" Kartice pored Kitova (Samo Admin vidi)
//   - Bespoke Commercial Configurator ($490 / $1,490 / $2,490) + Pro-Forma PDF
//   - Velika "COMING SOON" slova za kupce (vide sve i skroluju, nema klika)
// + DODATA ADMIN FORMA ZA PRAVLJENJE PAKETA (1 VIDEO, 2 VIDEA, 3 VIDEA, CUSTOM)
// ============================================================================
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence } from 'framer-motion';
import {
  Film, Sparkles, ShieldCheck, Lock, Info, X, Plus, Trash2, Edit,
  Smartphone, Monitor, FileText, ArrowRight, UploadCloud, DownloadCloud,
  Zap, Volume2, VolumeX, Clapperboard, Check, Loader2, Eye, ChevronDown, ChevronUp
} from 'lucide-react';

import { db, auth } from '../firebase';
import {
  collection, query, orderBy, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, limit, where
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import * as data from '../data';
import { v8Toast } from '../v8Utils';

import V8SecureCheckout from '../V8SecureCheckout';
import LoginRequiredModal from '../LoginRequiredModal';

// Prekidač za javni "COMING SOON" režim (sutra kad sve namestimo, samo promenimo u false)
const PUBLIC_COMING_SOON_LOCK = true;

// ============================================================================
// 4 GOTOVA PRESETA ZA TVOJU ADMIN FORMU (KLIKNEŠ DUGME -> SVE CENE SE UPIŠU!)
// ============================================================================
const ADMIN_BUILDER_PRESETS = {
  video_1: {
    id: 'video_1',
    btnTitle: '1. PAKET: 1 VIDEO',
    btnSub: 'Std: $79 • Ent: $149 • Buyout: $490',
    badge: 'SINGLE 4K VIDEO',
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
    btnTitle: '2. PAKET: 2 VIDEA',
    btnSub: 'Std: $139 • Ent: $249 • Buyout: $690',
    badge: 'DUO VIDEO PACK (2x)',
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
    btnTitle: '3. PAKET: 3 VIDEA',
    btnSub: 'Std: $189 • Ent: $349 • Buyout: $890',
    badge: 'TRIO VIDEO PACK (3x)',
    clipsCount: 3,
    extraSlots: 2,
    formatsText: '3x 4K Master MP4 (16:9 / 9:16)',
    priceStandard: '189.00',
    priceEnterprise: '349.00',
    priceBuyout: '890.00',
    isShowcaseOnly: false
  },
  custom_ad: {
    id: 'custom_ad',
    btnTitle: '4. VIDEO PO NARUDŽBINI',
    btnSub: 'Showcase Reklama ($1,490) • Nije za download',
    badge: 'BESPOKE PRODUCT COMMERCIAL',
    clipsCount: 1,
    extraSlots: 0,
    formatsText: 'Custom Engineered In 48–72h (9:16 + 16:9)',
    priceStandard: '1490.00',
    priceEnterprise: '1490.00',
    priceBuyout: '2490.00',
    isShowcaseOnly: true
  }
};

const buildPresetDescription = (presetKey) => {
  if (presetKey === 'custom_ad') {
    return 'Official V10 Bespoke Spec Commercial — Reference production showcase (not sold as stock download). Send us your product photo & logo to commission a custom 4K commercial in 48–72h.';
  }
  const cnt = presetKey === 'video_3' ? 3 : presetKey === 'video_2' ? 2 : 1;
  return `${cnt}x 100% IP-Safe Unbranded 4K UHD MP4 Master Video${cnt > 1 ? 's' : ''} — Zero third-party logos, zero watermarks, ready for Meta/TikTok Paid Social Ads, YouTube & Luxury Website Heroes. Instant ZIP download + Commercial PDF License.`;
};

// ============================================================================
// ZAKLJUČANI CENOVNIK ZA POSTOJEĆE VELIKE VAULT PAKETE I POJEDINAČNE KLIPOVE
// ============================================================================
const LOCKED_PRICES = {
  SINGLE_CLIP: {
    standard: '79.00',
    enterprise: '149.00',
    buyout: '490.00'
  },
  BUNDLE_PACK: {
    standard: '199.00',
    enterprise: '399.00',
    buyout: '1290.00'
  },
  LARGE_MASTER_PACK: {
    standard: '249.00',
    enterprise: '490.00',
    buyout: '1490.00'
  }
};

// ============================================================================
// ORIGINALNIH 6 GOTOVIH MOTION VAULT PAKETA (SVE SAČUVANO!)
// ============================================================================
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
    fallbackPoster: '/v8-secure-blue.webp'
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
    fallbackPoster: '/v8-secure-blue.webp'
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
    fallbackPoster: '/v8-secure-blue.webp'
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
    fallbackPoster: '/v8-secure-blue.webp'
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
    fallbackPoster: '/v8-secure-blue.webp'
  },
  {
    id: 'v10_motion_expedition_nature',
    badge: 'EPIC CINEMA B-ROLL',
    title: 'Extreme Expedition, Storm Peak & Deep Marine Pack',
    clipsCount: 8,
    formats: '16:9 Widescreen 4K UHD MP4',
    desc: 'High-altitude storm cliff gear shots, underwater bioluminescent marine encounters, and Arctic wilderness cinematography for bold performance brands.',
    priceStandard: LOCKED_PRICES.BUNDLE_PACK.standard,
    priceEnterprise: LOCKED_PRICES.BUNDLE_PACK.enterprise,
    priceBuyout: LOCKED_PRICES.BUNDLE_PACK.buyout,
    defaultAdBrand: 'NORDIC PEAK GEAR',
    defaultAdHook: 'Built For Conditions Where Everything Else Fails.',
    defaultAdCta: 'Shop Expedition Series',
    aspect: '16:9',
    previewVideoUrl: '',
    fallbackPoster: '/v8-secure-blue.webp'
  }
];

// ============================================================================
// ORIGINALNA 3 CUSTOM AD PAKETA U DONJEM KONFIGURATORU ($490 / $1,490 / $2,490)
// ============================================================================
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
      '1 Master Commercial Spot (10s–15s)',
      'Delivered in BOTH 9:16 (Reels/TikTok) & 16:9 (Web/YouTube)',
      'Custom typography, logo animation & licensed SFX/Music',
      'Includes Global Commercial Ad Rights (Meta, TikTok, Google)'
    ]
  },
  {
    id: 'custom_ad_bespoke_spot_1490',
    tierCode: 'enterprise',
    popular: true,
    badge: 'MOST POPULAR • BESPOKE PRODUCT AD',
    title: 'Bespoke 15s Product Commercial',
    price: '1490.00',
    delivery: '48–72 Hours SLA',
    summary: '100% custom-engineered commercial built around YOUR physical or digital product (beverage can, serum bottle, watch, villa, or SaaS UI).',
    features: [
      'Built from scratch from your product photo, bottle, can, or UI',
      'Delivered in 9:16 Vertical + 16:9 Widescreen + 1:1 Feed (4K)',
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
      'All aspect ratios (9:16, 16:9, 1:1) + Clean textless masters',
      'Dedicated Creative Direction + Priority WhatsApp/Email Desk',
      '100% Exclusive Market Buyout Certificate (Never resold)'
    ]
  }
];

function printBuiltInProForma({ brand, email, pkgTitle, price, formats }) {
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
            <thead><tr><th>Commercial Production Deliverable</th><th>Formats</th><th>Amount (USD)</th></tr></thead>
            <tbody>
              <tr>
                <td><strong>${pkgTitle}</strong> — Includes Global Commercial Ad License</td>
                <td>${formats}</td>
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
// BRZI "+" MODAL KADA KLIKNEŠ NA "+" KARTICU PORED KITOVA ILI U SHOWCASE ZONI
// ============================================================================
function QuickAdminPlusModal({ isOpen, initialMode = 'showcase_only', onClose }) {
  const [uploadMode, setUploadMode] = useState(initialMode);
  const [title, setTitle] = useState('');
  const [nicheTag, setNicheTag] = useState('BEVERAGE & PRODUCT AD');
  const [aspectFormat, setAspectFormat] = useState('16:9');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    setUploadMode(initialMode);
  }, [initialMode, isOpen]);

  if (!isOpen) return null;

  const handleQuickSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      if (typeof v8Toast !== 'undefined') v8Toast.error('Izaberi .mp4 video sa računara!');
      return;
    }
    setIsUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', selectedFile);
      fd.append('upload_preset', data.CLOUDINARY_UPLOAD_PRESET);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${data.CLOUDINARY_CLOUD_NAME}/video/upload`,
        { method: 'POST', body: fd }
      );
      const resJson = await res.json();
      if (resJson.error) throw new Error(resJson.error.message);

      const finalTitle = title.trim() || selectedFile.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
      const isShowcase = uploadMode === 'showcase_only';

      await addDoc(collection(db, 'v10_motion_studio_items'), {
        itemType: isShowcase ? 'showcase_only' : 'single_clip',
        forSale: !isShowcase,
        title: finalTitle,
        badge: nicheTag.trim().toUpperCase(),
        aspect: aspectFormat,
        clipsCount: 1,
        desc: isShowcase
          ? buildPresetDescription('custom_ad')
          : buildPresetDescription('video_1'),
        previewVideoUrl: resJson.secure_url,
        extraVideoUrls: [],
        downloadZipUrl: '',
        priceStandard: isShowcase ? '0.00' : LOCKED_PRICES.SINGLE_CLIP.standard,
        priceEnterprise: isShowcase ? '0.00' : LOCKED_PRICES.SINGLE_CLIP.enterprise,
        priceBuyout: isShowcase ? '0.00' : LOCKED_PRICES.SINGLE_CLIP.buyout,
        createdAt: serverTimestamp()
      });

      if (typeof v8Toast !== 'undefined') {
        v8Toast.success(
          isShowcase
            ? '🎬 Reklamni Showcase video dodat (NIJE na prodaju — nudi narudžbinu od $1,490)!'
            : '✅ Pojedinačni video dodat ($79 / $149 / $490)!'
        );
      }
      setTitle('');
      setSelectedFile(null);
      onClose();
    } catch (err) {
      if (typeof v8Toast !== 'undefined') v8Toast.error(`Greška: ${err.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999999] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 font-sans text-white"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl bg-[#0B101C] border-2 border-fuchsia-400/70 shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-4 bg-[#070A12] border-b border-white/10 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-fuchsia-300">
              BRZA &ldquo;+&rdquo; KARTICA • SAMO ADMIN
            </span>
            <h3 className="text-lg font-black uppercase text-white mt-0.5">
              Ubaci Reklamni Video sa računara
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-fuchsia-400 text-white hover:text-black cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleQuickSubmit} className="p-6 space-y-4 text-left">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setUploadMode('showcase_only')}
              className={`p-3 rounded-xl border text-left cursor-pointer ${
                uploadMode === 'showcase_only'
                  ? 'bg-fuchsia-500/25 border-fuchsia-300 text-white'
                  : 'bg-[#060911] border-white/10 text-slate-400'
              }`}
            >
              <div className="text-[10px] font-black uppercase text-fuchsia-300">Reklama (Showcase)</div>
              <div className="text-xs font-black mt-0.5">NIJE ZA PRODAJU</div>
            </button>
            <button
              type="button"
              onClick={() => setUploadMode('single_clip')}
              className={`p-3 rounded-xl border text-left cursor-pointer ${
                uploadMode === 'single_clip'
                  ? 'bg-sky-500/25 border-sky-300 text-white'
                  : 'bg-[#060911] border-white/10 text-slate-400'
              }`}
            >
              <div className="text-[10px] font-black uppercase text-sky-300">1 Klip za prodaju</div>
              <div className="text-xs font-black mt-0.5">$79 / $149 / $490</div>
            </button>
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Naziv reklame (opciono — ako ostaviš prazno, uzima ime fajla)"
            className="w-full bg-[#060911] border border-white/20 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white outline-none"
          />

          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={nicheTag}
              onChange={(e) => setNicheTag(e.target.value)}
              placeholder="PRODUCT SPEC AD"
              className="w-full bg-[#060911] border border-white/20 rounded-xl px-3 py-2.5 text-xs font-bold text-white outline-none"
            />
            <select
              value={aspectFormat}
              onChange={(e) => setAspectFormat(e.target.value)}
              className="w-full bg-[#060911] border border-white/20 rounded-xl px-3 py-2.5 text-xs font-bold text-[#F3E5AB] outline-none"
            >
              <option value="16:9">16:9 Horizontal</option>
              <option value="9:16">9:16 Vertical Reels</option>
            </select>
          </div>

          <div className="rounded-2xl border-2 border-dashed border-fuchsia-400/50 bg-fuchsia-950/15 p-5 text-center">
            <UploadCloud className="w-8 h-8 text-fuchsia-300 mx-auto mb-2" />
            <label className="cursor-pointer">
              <span className="px-5 py-2.5 rounded-xl bg-fuchsia-500 hover:bg-fuchsia-400 text-black font-black text-xs uppercase inline-block">
                Izaberi .MP4 sa računara
              </span>
              <input
                type="file"
                accept="video/*"
                onChange={(e) => setSelectedFile(e.target.files && e.target.files[0] ? e.target.files[0] : null)}
                className="hidden"
              />
            </label>
            <p className="text-[11px] text-slate-300 mt-2">
              {selectedFile ? `Izabran fajl: ${selectedFile.name}` : 'Nijedan fajl još nije izabran.'}
            </p>
          </div>

          <button
            type="submit"
            disabled={isUploading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] text-black font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {isUploading ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                <span>Šaljem video na sajt...</span>
              </>
            ) : (
              <>
                <Plus size={15} strokeWidth={3} />
                <span>Objavi Odmah</span>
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
// EDUKATIVNI MODAL ZA KUPCE (SAČUVAN!)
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
              1. 1-Video ($79), 2-Video ($139), 3-Video ($189) &amp; Vault Packs ($199+)
            </h4>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              100% IP-clean unbranded 4K `.mp4` sequences ready for Meta/TikTok ads and luxury website heroes. Available under Standard, Global Enterprise, or Exclusive Market Buyout (permanently retires the pack from public sale).
            </p>
          </div>

          <div className="rounded-2xl bg-[#07101E] border border-fuchsia-400/30 p-4">
            <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-fuchsia-300">
              2. Bespoke Spec Ad Showcase (Not Sold As Raw Stock)
            </h4>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Videos marked <strong className="text-white">PORTFOLIO SHOWCASE</strong> demonstrate our turnkey commercial engineering for beverages, cosmetics, horology &amp; tech. Click <strong className="text-[#F3E5AB]">Commission Ad Like This ($1,490)</strong> to have our studio build an exclusive spot around YOUR product in 48–72h!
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

// ============================================================================
// INTERAKTIVNI TIKTOK / REELS & WEBSITE HERO SIMULATOR (SAČUVAN!)
// ============================================================================
function LiveVideoAdSimulatorModal({ item, onClose, onLicensePack, onOrderBrandInjection }) {
  const [simMode, setSimMode] = useState(item?.aspect === '9:16' ? 'reels' : 'web');
  const [brandName, setBrandName] = useState(item?.defaultAdBrand || 'YOUR BRAND NAME');
  const [hookText, setHookText] = useState(item?.defaultAdHook || item?.title || 'Upgrade Your Visual Standard.');
  const [ctaText, setCtaText] = useState(item?.defaultAdCta || 'Shop Now');
  const [muted, setMuted] = useState(true);

  if (!item) return null;
  const isShowcaseOnly = item.forSale === false || item.itemType === 'showcase_only';

  return createPortal(
    <div
      className="fixed inset-0 z-[9999999] bg-[#04070F]/92 backdrop-blur-2xl flex items-center justify-center p-3 sm:p-6 font-sans text-white"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl rounded-[2rem] bg-[#0B111E] border-2 border-[#C5A059]/65 shadow-2xl overflow-hidden flex flex-col lg:flex-row max-h-[92vh]"
      >
        <div className="lg:w-3/5 bg-[#05070C] p-4 sm:p-6 flex flex-col items-center justify-center relative border-b lg:border-b-0 lg:border-r border-white/10">
          <div className="w-full flex items-center justify-between gap-2 mb-3">
            <div className="inline-flex rounded-xl bg-[#0F172A] border border-white/15 p-1">
              <button
                type="button"
                onClick={() => setSimMode('reels')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition ${
                  simMode === 'reels' ? 'bg-sky-400 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Smartphone size={13} /> 9:16 Reels / TikTok
              </button>
              <button
                type="button"
                onClick={() => setSimMode('web')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition ${
                  simMode === 'web' ? 'bg-[#F3E5AB] text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Monitor size={13} /> 16:9 Web Hero
              </button>
            </div>

            {item.previewVideoUrl && (
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                <span>{muted ? 'Unmute' : 'Sound On'}</span>
              </button>
            )}
          </div>

          <div
            className={`relative overflow-hidden rounded-2xl border-2 border-white/20 bg-black shadow-2xl flex items-center justify-center ${
              simMode === 'reels' ? 'w-[270px] sm:w-[300px] aspect-[9/16]' : 'w-full aspect-video'
            }`}
          >
            {item.previewVideoUrl ? (
              <video src={item.previewVideoUrl} autoPlay loop muted={muted} playsInline className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#13203B] via-[#0B1324] to-[#1E1233] flex flex-col items-center justify-center p-6 text-center">
                <Film className="w-12 h-12 text-[#F3E5AB] mb-2 opacity-80" />
                <span className="text-[11px] font-black uppercase text-white">{item.title}</span>
              </div>
            )}

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/35" />

            {simMode === 'reels' ? (
              <div className="absolute inset-0 p-4 flex flex-col justify-between pointer-events-none text-left">
                <span className="self-start px-2 py-0.5 rounded bg-black/60 border border-white/20 text-[9px] font-black uppercase text-amber-300">
                  {isShowcaseOnly ? 'Bespoke Spec Showcase' : 'Sponsored • Reel Ad'}
                </span>
                <div className="space-y-2.5">
                  <div className="inline-block px-2.5 py-1 rounded-md bg-white/15 backdrop-blur-md text-[10px] font-black uppercase text-[#F3E5AB]">
                    {brandName}
                  </div>
                  <h4 className="text-base font-black text-white leading-snug">{hookText}</h4>
                  <div className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-cyan-300 text-slate-950 font-black text-xs uppercase text-center">
                    {ctaText} →
                  </div>
                </div>
              </div>
            ) : (
              <div className="absolute inset-0 p-5 sm:p-8 flex flex-col justify-between pointer-events-none text-left">
                <div className="flex items-center justify-between border-b border-white/15 pb-2.5">
                  <span className="text-xs font-black uppercase tracking-[0.22em] text-[#F3E5AB]">{brandName}</span>
                  <span className="px-2.5 py-1 rounded bg-[#C5A059] text-slate-950 text-[9px] font-black uppercase">{ctaText}</span>
                </div>
                <div className="max-w-md space-y-2.5">
                  <h4 className="text-lg sm:text-2xl font-black uppercase text-white leading-tight">{hookText}</h4>
                  <div className="inline-block px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] text-slate-950 font-black text-[10px] uppercase">
                    {ctaText}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:w-2/5 p-5 sm:p-7 flex flex-col justify-between overflow-y-auto text-left space-y-5">
          <div className="space-y-3.5">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-lg font-black uppercase text-white">Live Brand Simulator</h3>
              <button type="button" onClick={onClose} className="p-2 rounded-full bg-white/10 hover:bg-[#C5A059] text-white hover:text-slate-950 cursor-pointer">
                <X size={17} />
              </button>
            </div>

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

          <div className="pt-4 border-t border-white/10 space-y-2.5">
            {!isShowcaseOnly && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onLicensePack) onLicensePack(item);
                }}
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
                  onOrderBrandInjection({
                    isShowcaseReference: isShowcaseOnly,
                    referenceClip: item.title,
                    brandName,
                    hookText,
                    ctaText
                  });
                }
              }}
              className="w-full py-3.5 px-4 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-400 text-fuchsia-200 hover:text-slate-950 border border-fuchsia-400/60 font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Sparkles size={14} />
              <span>
                {isShowcaseOnly
                  ? 'Commission Bespoke Ad Like This ($1,490)'
                  : 'Inject My Brand Into This Clip ($490 • 24h)'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

// ============================================================================
// GLAVNA KOMPONENTA STRANICE: V10MotionAdStudio
// ============================================================================
export default function V10MotionAdStudio() {
  const [currentUser, setCurrentUser] = useState(null);
  const [studioItems, setStudioItems] = useState([]);
  const [legacyCmsVideos, setLegacyCmsVideos] = useState([]);
  const [paidPackageIds, setPaidPackageIds] = useState([]);

  const [isBuyerGuideOpen, setIsBuyerGuideOpen] = useState(false);
  const [simulatorItem, setSimulatorItem] = useState(null);
  const [quickPlusModal, setQuickPlusModal] = useState({ isOpen: false, mode: 'showcase_only' });
  const [previewGuestLockAsAdmin, setPreviewGuestLockAsAdmin] = useState(false);
  const [showAdminBuilderForm, setShowAdminBuilderForm] = useState(true);

  const [tierSelectionMap, setTierSelectionMap] = useState({});

  // ==========================================================================
  // STATE ZA TVOJU NOVU FORMU ZA PRAVLJENJE PAKETA (KAO NA STOCK BERZI!)
  // ==========================================================================
  const [editingItemId, setEditingItemId] = useState(null);
  const [builderPreset, setBuilderPreset] = useState('video_1'); // 'video_1' | 'video_2' | 'video_3' | 'custom_ad'
  const [pkgVolBadge, setPkgVolBadge] = useState('SINGLE 4K VIDEO');
  const [pkgTitle, setPkgTitle] = useState('');
  const [pkgCategoryTag, setPkgCategoryTag] = useState('COMMERCIAL 4K MOTION');
  const [pkgAspect, setPkgAspect] = useState('16:9');
  const [pkgStdPrice, setPkgStdPrice] = useState('79.00');
  const [pkgEntPrice, setPkgEntPrice] = useState('149.00');
  const [pkgBuyoutPrice, setPkgBuyoutPrice] = useState('490.00');
  const [pkgDesc, setPkgDesc] = useState(() => buildPresetDescription('video_1'));
  const [pkgMainVideoUrl, setPkgMainVideoUrl] = useState('');
  const [pkgExtraVideoUrls, setPkgExtraVideoUrls] = useState([]);
  const [pkgZipUrl, setPkgZipUrl] = useState('');
  const [isUploadingMainVid, setIsUploadingMainVid] = useState(false);
  const [isUploadingExtraVids, setIsUploadingExtraVids] = useState(false);

  const mainVideoFileRef = useRef(null);
  const extraVideosFileRef = useRef(null);
  const builderFormRef = useRef(null);

  // ==========================================================================
  // STATE ZA DONJI BESPOKE COMMERCIAL CONFIGURATOR ($490 / $1,490 / $2,490)
  // ==========================================================================
  const [selectedCustomPkgId, setSelectedCustomPkgId] = useState('custom_ad_bespoke_spot_1490');
  const [briefBrandName, setBriefBrandName] = useState('');
  const [briefWebsite, setBriefWebsite] = useState('');
  const [briefProductAssetUrl, setBriefProductAssetUrl] = useState('');
  const [briefEmail, setBriefEmail] = useState('');
  const [briefAspectRatios] = useState(['9:16 Reels/TikTok', '16:9 Web/YouTube']);
  const [briefScriptNotes, setBriefScriptNotes] = useState('');
  const [isSubmittingBrief, setIsSubmittingBrief] = useState(false);

  const [checkoutData, setCheckoutData] = useState({
    isOpen: false,
    paketId: null,
    name: '',
    price: '490.00',
    licenseTier: 'enterprise',
    previewUrl: '/v8-secure-blue.webp'
  });

  const [loginModal, setLoginModal] = useState({
    isOpen: false,
    pendingAction: null,
    name: '',
    price: '490.00'
  });

  useEffect(() => {
    document.title = 'Commercial Motion Vaults & Video Ads | AI TOOLS PRO SMART';
    const unsub = onAuthStateChanged(auth, (u) => {
      setCurrentUser(u || null);
      if (u?.email && !briefEmail) setBriefEmail(u.email);
    });
    return () => unsub();
  }, [briefEmail]);

  const isAdmin = useMemo(() => {
    const em = (currentUser?.email || '').toLowerCase();
    return (
      em === 'damnjanovicgoran7@gmail.com' ||
      em === 'aitoolsprosmart@gmail.com' ||
      em === 'info@aitoolsprosmart.com'
    );
  }, [currentUser]);

  const isLockedForVisitor = PUBLIC_COMING_SOON_LOCK && (!isAdmin || previewGuestLockAsAdmin);

  // Učitavanje svih paketa i reklama iz baze
  useEffect(() => {
    const q = query(collection(db, 'v10_motion_studio_items'), orderBy('createdAt', 'desc'), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setStudioItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => console.error('Motion studio items listener:', err)
    );
    return () => unsub();
  }, []);

  // Učitavanje starih videa iz Showroom CMS-a
  useEffect(() => {
    const q = query(collection(db, 'v8_showroom_baza'), orderBy('createdAt', 'desc'), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const vids = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((x) => x.type === 'video' && x.url);
        setLegacyCmsVideos(vids);
      },
      () => {}
    );
    return () => unsub();
  }, []);

  // Praćenje plaćenih porudžbina da kupac odmah dobije Download ZIP dugme
  useEffect(() => {
    if (!currentUser) {
      setPaidPackageIds([]);
      return;
    }
    const lists = { p1: [], p2: [], p3: [] };
    const sync = () => setPaidPackageIds(Array.from(new Set([...lists.p1, ...lists.p2, ...lists.p3])));
    const extract = (snap) => {
      const arr = [];
      snap.forEach((d) => {
        const dt = d.data();
        if (dt.paketId && dt.isPaid === true) {
          arr.push(String(dt.paketId).replace(/_(standard|enterprise|buyout)$/, ''));
        }
      });
      return arr;
    };
    const u1 = onSnapshot(query(collection(db, 'v8_payoneer_requests'), where('uid', '==', currentUser.uid), where('isPaid', '==', true)), (s) => { lists.p1 = extract(s); sync(); });
    const u2 = onSnapshot(query(collection(db, 'v8_crypto_requests'), where('uid', '==', currentUser.uid), where('isPaid', '==', true)), (s) => { lists.p2 = extract(s); sync(); });
    const u3 = onSnapshot(query(collection(db, 'v8_paypal_requests'), where('uid', '==', currentUser.uid), where('isPaid', '==', true)), (s) => { lists.p3 = extract(s); sync(); });
    return () => { u1(); u2(); u3(); };
  }, [currentUser]);

  // ==========================================================================
  // FUNKCIJE ZA TVOJU NOVU ADMIN FORMU ZA PRAVLJENJE PAKETA (1, 2, 3 VIDEA)
  // ==========================================================================
  const handleSelectBuilderPreset = (presetKey) => {
    const pr = ADMIN_BUILDER_PRESETS[presetKey] || ADMIN_BUILDER_PRESETS.video_1;
    setBuilderPreset(pr.id);
    setPkgVolBadge(pr.badge);
    setPkgStdPrice(pr.priceStandard);
    setPkgEntPrice(pr.priceEnterprise);
    setPkgBuyoutPrice(pr.priceBuyout);
    if (!editingItemId) {
      setPkgDesc(buildPresetDescription(pr.id));
    }
  };

  const handleUploadBuilderMainVideo = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setIsUploadingMainVid(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', data.CLOUDINARY_UPLOAD_PRESET);
    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${data.CLOUDINARY_CLOUD_NAME}/video/upload`, {
        method: 'POST',
        body: fd
      });
      const d = await res.json();
      if (d.error) throw new Error(d.error.message);
      setPkgMainVideoUrl(d.secure_url);
      if (!pkgTitle.trim()) {
        setPkgTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
      }
      if (typeof v8Toast !== 'undefined') v8Toast.success('✅ Glavni video učitan!');
    } catch (err) {
      if (typeof v8Toast !== 'undefined') v8Toast.error(`Greška pri uploadu: ${err.message}`);
    } finally {
      setIsUploadingMainVid(false);
      e.target.value = null;
    }
  };

  const handleUploadBuilderExtraVideos = async (e) => {
    const files = Array.from(e.target.files || []);
    const maxExtra = ADMIN_BUILDER_PRESETS[builderPreset]?.extraSlots || 2;
    const free = maxExtra - pkgExtraVideoUrls.length;
    if (files.length === 0 || free <= 0) return;

    setIsUploadingExtraVids(true);
    try {
      const added = [];
      for (const file of files.slice(0, free)) {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('upload_preset', data.CLOUDINARY_UPLOAD_PRESET);
        const res = await fetch(`https://api.cloudinary.com/v1_1/${data.CLOUDINARY_CLOUD_NAME}/video/upload`, {
          method: 'POST',
          body: fd
        });
        const d = await res.json();
        if (d.error) throw new Error(d.error.message);
        added.push(d.secure_url);
      }
      setPkgExtraVideoUrls((prev) => [...prev, ...added]);
      if (typeof v8Toast !== 'undefined') v8Toast.success(`✅ Dodato još ${added.length} videa u paket!`);
    } catch (err) {
      if (typeof v8Toast !== 'undefined') v8Toast.error(`Greška: ${err.message}`);
    } finally {
      setIsUploadingExtraVids(false);
      e.target.value = null;
    }
  };

  const resetBuilderForm = () => {
    setEditingItemId(null);
    handleSelectBuilderPreset('video_1');
    setPkgTitle('');
    setPkgCategoryTag('COMMERCIAL 4K MOTION');
    setPkgMainVideoUrl('');
    setPkgExtraVideoUrls([]);
    setPkgZipUrl('');
  };

  const handlePublishBuilderPackage = async (e) => {
    e.preventDefault();
    const activePr = ADMIN_BUILDER_PRESETS[builderPreset] || ADMIN_BUILDER_PRESETS.video_1;
    const isShowcase = activePr.isShowcaseOnly;

    if (!pkgMainVideoUrl) {
      if (typeof v8Toast !== 'undefined') v8Toast.error('Prvo klikni "Upload Glavni Video (.MP4)"!');
      return;
    }
    if (!isShowcase && !pkgZipUrl.trim()) {
      if (typeof v8Toast !== 'undefined') {
        v8Toast.error('Za paket od 1, 2 ili 3 videa unesi Google Drive ZIP / MP4 link za kupca!');
      }
      return;
    }

    const payload = {
      builderPreset,
      itemType: isShowcase ? 'showcase_only' : 'bundle_pack',
      forSale: !isShowcase,
      badge: `${pkgVolBadge.trim()} • ${pkgCategoryTag.trim()}`.toUpperCase(),
      volBadge: pkgVolBadge.trim(),
      categoryTag: pkgCategoryTag.trim(),
      title: pkgTitle.trim(),
      aspect: pkgAspect,
      clipsCount: activePr.clipsCount,
      formats: `${pkgAspect} (${activePr.formatsText})`,
      desc: pkgDesc.trim(),
      previewVideoUrl: pkgMainVideoUrl,
      extraVideoUrls: isShowcase ? [] : pkgExtraVideoUrls.slice(0, activePr.extraSlots),
      downloadZipUrl: isShowcase ? '' : pkgZipUrl.trim(),
      priceStandard: pkgStdPrice,
      priceEnterprise: pkgEntPrice,
      priceBuyout: pkgBuyoutPrice,
      updatedAt: serverTimestamp()
    };

    try {
      if (editingItemId) {
        await updateDoc(doc(db, 'v10_motion_studio_items', editingItemId), payload);
        if (typeof v8Toast !== 'undefined') v8Toast.success('✅ Video paket sačuvan!');
      } else {
        await addDoc(collection(db, 'v10_motion_studio_items'), {
          ...payload,
          createdAt: serverTimestamp()
        });
        if (typeof v8Toast !== 'undefined') {
          v8Toast.success(
            isShowcase
              ? '🎬 Video po narudžbini objavljen u Showcase!'
              : `🚀 Paket (${activePr.btnTitle}) objavljen pored Kitova!`
          );
        }
      }
      resetBuilderForm();
    } catch (err) {
      if (typeof v8Toast !== 'undefined') v8Toast.error(err.message);
    }
  };

  const handleStartEditStudioItem = (item) => {
    setEditingItemId(item.id);
    setShowAdminBuilderForm(true);
    setBuilderPreset(item.builderPreset || (item.itemType === 'showcase_only' ? 'custom_ad' : 'video_1'));
    setPkgVolBadge(item.volBadge || 'VIDEO PACK');
    setPkgCategoryTag(item.categoryTag || item.badge || 'COMMERCIAL 4K');
    setPkgTitle(item.title || '');
    setPkgAspect(item.aspect || '16:9');
    setPkgStdPrice(item.priceStandard || '79.00');
    setPkgEntPrice(item.priceEnterprise || '149.00');
    setPkgBuyoutPrice(item.priceBuyout || '490.00');
    setPkgDesc(item.desc || '');
    setPkgMainVideoUrl(item.previewVideoUrl || '');
    setPkgExtraVideoUrls(item.extraVideoUrls || []);
    setPkgZipUrl(item.downloadZipUrl || '');
    if (builderFormRef.current) {
      builderFormRef.current.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleDeleteStudioItem = async (docId, itemTitle) => {
    if (!isAdmin) return;
    if (!window.confirm(`Obriši "${itemTitle}" sa stranice?`)) return;
    try {
      await deleteDoc(doc(db, 'v10_motion_studio_items', docId));
      if (typeof v8Toast !== 'undefined') v8Toast.success('Uklonjeno sa stranice.');
    } catch (err) {
      if (typeof v8Toast !== 'undefined') v8Toast.error(err.message);
    }
  };

  // Razvrstavanje stavki po sekcijama
  const showcaseOnlyAds = useMemo(
    () => studioItems.filter((x) => x.itemType === 'showcase_only' || x.forSale === false),
    [studioItems]
  );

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
      priceStandard: LOCKED_PRICES.SINGLE_CLIP.standard,
      priceEnterprise: LOCKED_PRICES.SINGLE_CLIP.enterprise,
      priceBuyout: LOCKED_PRICES.SINGLE_CLIP.buyout
    }));
    return [...fromNew, ...fromLegacy];
  }, [studioItems, legacyCmsVideos]);

  const allBundleVaults = useMemo(() => {
    const customBundles = studioItems
      .filter((x) => x.itemType === 'bundle_pack' && x.forSale !== false)
      .map((b) => ({
        ...b,
        isCustomDbBundle: true,
        formats: b.formats || `${b.aspect || '16:9 & 9:16'} (4K Master MP4)`
      }));
    return [...customBundles, ...DEFAULT_READY_MOTION_VAULTS];
  }, [studioItems]);

  const activeCustomPkg = useMemo(
    () => CUSTOM_AD_PACKAGES.find((p) => p.id === selectedCustomPkgId) || CUSTOM_AD_PACKAGES[1],
    [selectedCustomPkgId]
  );

  const scrollToCustomBuilder = () => {
    const el = document.getElementById('v10-bespoke-ad-builder');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCheckoutForSaleAsset = async (asset, chosenTier = 'standard') => {
    if (isLockedForVisitor) return;
    if (asset.forSale === false || asset.itemType === 'showcase_only') return;

    const price =
      chosenTier === 'buyout'
        ? asset.priceBuyout
        : chosenTier === 'enterprise'
        ? asset.priceEnterprise
        : asset.priceStandard;

    const tierLabel =
      chosenTier === 'buyout'
        ? 'EXCLUSIVE BUYOUT • RETIRE FROM STORE'
        : chosenTier === 'enterprise'
        ? 'GLOBAL ENTERPRISE'
        : 'STANDARD COMMERCIAL';

    const prefix = asset.itemType === 'single_clip' ? 'SINGLE 4K CLIP' : 'MOTION VAULT PACK';
    const fullTitle = `${prefix}: ${asset.title} [${tierLabel}]`;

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
          scenes: [
            {
              order: 1,
              storeSection: prefix,
              paketTitle: asset.title,
              slotLabel: `${asset.clipsCount || 1}x 4K MP4`
            }
          ],
          createdAt: serverTimestamp()
        });
      } catch (e) {
        console.error(e);
      }

      setCheckoutData({
        isOpen: true,
        paketId: `${asset.id}_${chosenTier}`,
        name: fullTitle,
        price,
        licenseTier: chosenTier,
        previewUrl: asset.fallbackPoster || '/v8-secure-blue.webp'
      });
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

    const orderTitle = `CUSTOM COMMERCIAL: ${activeCustomPkg.title} — Brand: ${briefBrandName.trim()} (${briefAspectRatios.join(' + ')})`;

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
          notes: `Website: ${briefWebsite} | Asset Link: ${briefProductAssetUrl} | Formats: ${briefAspectRatios.join(', ')} | Brief: ${briefScriptNotes}`,
          sceneCount: 1,
          scenes: [
            {
              order: 1,
              storeSection: 'BESPOKE AD STUDIO',
              paketTitle: `${activeCustomPkg.title} (${briefBrandName.trim()})`,
              slotLabel: activeCustomPkg.delivery
            }
          ],
          createdAt: serverTimestamp()
        });
      } catch (err) {
        console.error(err);
      } finally {
        setIsSubmittingBrief(false);
      }

      setCheckoutData({
        isOpen: true,
        paketId: activeCustomPkg.id,
        name: orderTitle,
        price: activeCustomPkg.price,
        licenseTier: activeCustomPkg.tierCode,
        previewUrl: '/v8-secure-blue.webp'
      });
    };

    const u = currentUser || auth.currentUser;
    if (u) await executeCustomOrder(u);
    else setLoginModal({ isOpen: true, name: orderTitle, price: activeCustomPkg.price, pendingAction: executeCustomOrder });
  };

  const handlePrintCustomAdProForma = () => {
    if (isLockedForVisitor) return;
    printBuiltInProForma({
      brand: briefBrandName.trim() || 'Corporate Marketing Client',
      email: (briefEmail || currentUser?.email || 'marketing@company.com').trim(),
      pkgTitle: activeCustomPkg.title,
      price: activeCustomPkg.price,
      formats: briefAspectRatios.join(' + ')
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#070A10] via-[#0C1322] to-[#070A10] text-white font-sans pt-28 pb-24 px-4 sm:px-6 relative">
      {/* ================================================================== */}
      {/* VELIKA LEBDEĆA "COMING SOON" SLOVA ZA KUPCE (ZA ADMINA IH NEMA!)   */}
      {/* ================================================================== */}
      {isLockedForVisitor && (
        <div className="fixed inset-x-0 top-24 bottom-0 z-[850] pointer-events-none flex flex-col items-center justify-center px-4 text-center select-none">
          <div className="rounded-[2.5rem] bg-[#050811]/75 backdrop-blur-[3px] border-2 border-[#C5A059]/80 px-7 sm:px-14 py-7 sm:py-10 shadow-[0_25px_90px_rgba(0,0,0,0.92)] max-w-4xl">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-fuchsia-500/20 border border-fuchsia-300/50 text-fuchsia-200 text-[10px] sm:text-xs font-black uppercase tracking-[0.28em] mb-3">
              <Clapperboard size={14} /> V10 Commercial Motion &amp; Ad Division
            </div>

            <div className="text-4xl sm:text-7xl lg:text-8xl font-black uppercase tracking-[0.14em] bg-gradient-to-r from-[#F3E5AB] via-white to-fuchsia-300 bg-clip-text text-transparent drop-shadow-[0_10px_35px_rgba(243,229,171,0.45)] leading-none">
              COMING SOON
            </div>

            <p className="text-xs sm:text-sm text-slate-200 font-bold uppercase tracking-[0.18em] mt-4">
              Finalizing 4K Master Vaults &amp; Bespoke Studio Slots • Scroll Down To Preview Architecture
            </p>

            {isAdmin && previewGuestLockAsAdmin && (
              <button
                type="button"
                onClick={() => setPreviewGuestLockAsAdmin(false)}
                className="pointer-events-auto mt-5 px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-xs uppercase tracking-wider cursor-pointer shadow-lg"
              >
                Vrati se u otključan Admin režim
              </button>
            )}
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* 👑 ADMIN KONTROLNI PANEL + FORMA ZA PRAVLJENJE PAKETA KAO NA       */}
      {/*    STOCK BERZI (1 VIDEO, 2 VIDEA, 3 VIDEA, VIDEO PO NARUDŽBINI)    */}
      {/* ================================================================== */}
      {isAdmin && !previewGuestLockAsAdmin && (
        <div ref={builderFormRef} className="max-w-7xl mx-auto mb-12 space-y-4">
          <div className="rounded-2xl bg-emerald-950/45 border-2 border-emerald-400/75 p-4 flex flex-col lg:flex-row items-center justify-between gap-3 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
            <div className="text-left">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-300 block">
                👑 ADMIN REŽIM AKTIVAN • KUPCIMA JE UKLJUČEN &ldquo;COMING SOON&rdquo; (SAMO SKROL, BEZ KLIKA)
              </span>
              <p className="text-xs text-slate-200 mt-0.5">
                Ispod ti je dodata forma za pravljenje paketa kao na Stock Berzi (1 Video, 2 Videa, 3 Videa, Video po narudžbini), a cela prethodna stranica je sačuvana ispod!
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setPreviewGuestLockAsAdmin(true)}
                className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-black text-[10px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                <Eye size={14} /> Vidi Coming Soon
              </button>
              <button
                type="button"
                onClick={() => setShowAdminBuilderForm((s) => !s)}
                className="px-4 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#F3E5AB] text-black font-black text-[10px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                {showAdminBuilderForm ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                <span>{showAdminBuilderForm ? 'Sakrij Formu Paketa' : 'Otvori Formu Paketa'}</span>
              </button>
            </div>
          </div>

          {showAdminBuilderForm && (
            <form
              onSubmit={handlePublishBuilderPackage}
              className="bg-[#121722] border-2 border-[#C5A059]/55 rounded-[2rem] p-6 md:p-8 shadow-2xl text-left"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4 mb-6">
                <h2 className="text-base sm:text-lg font-black text-[#F7F4EE] uppercase tracking-widest flex items-center gap-2">
                  <Zap className="w-5 h-5 text-[#C5A059]" />
                  {editingItemId ? 'IZMENI VIDEO PAKET' : 'PRAVLJENJE VIDEO PAKETA (KAO NA STOCK BERZI)'}
                </h2>
                {editingItemId && (
                  <button
                    type="button"
                    onClick={resetBuilderForm}
                    className="text-xs font-bold uppercase px-4 py-2 bg-[#1B2232] rounded-lg text-[#F3E5AB] cursor-pointer"
                  >
                    Otkaži izmenu
                  </button>
                )}
              </div>

              {/* 4 DUGMETA ZA AUTOMATSKO POPUNJAVANJE CENA: 1 VIDEO, 2 VIDEA, 3 VIDEA, PO NARUDŽBINI */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6 p-3.5 bg-[#0B0E14] rounded-2xl border border-[#C5A059]/30">
                {Object.values(ADMIN_BUILDER_PRESETS).map((pr) => (
                  <button
                    key={pr.id}
                    type="button"
                    onClick={() => handleSelectBuilderPreset(pr.id)}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer flex flex-col justify-between transition ${
                      builderPreset === pr.id
                        ? 'bg-[#C5A059] text-[#0B0E14] border-[#F3E5AB] shadow-lg'
                        : 'bg-[#121722] text-slate-300 border-white/10 hover:border-[#C5A059]/50'
                    }`}
                  >
                    <div className="text-xs font-black uppercase">{pr.btnTitle}</div>
                    <div className="text-[10px] font-bold opacity-85 mt-1">{pr.btnSub}</div>
                  </button>
                ))}
              </div>

              {/* OSNOVNI PODACI PAKETA */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
                <input
                  type="text"
                  value={pkgVolBadge}
                  onChange={(e) => setPkgVolBadge(e.target.value)}
                  placeholder="VOL. 01 / DUO PACK"
                  className="bg-[#0B0E14] border border-[#C5A059]/50 p-3.5 rounded-xl text-sm font-black uppercase text-[#F3E5AB] outline-none"
                />
                <input
                  type="text"
                  value={pkgTitle}
                  onChange={(e) => setPkgTitle(e.target.value)}
                  placeholder="Naziv paketa na engleskom *"
                  className="bg-[#0B0E14] border border-white/15 p-3.5 rounded-xl text-sm font-bold text-white outline-none"
                  required
                />
                <input
                  type="text"
                  value={pkgCategoryTag}
                  onChange={(e) => setPkgCategoryTag(e.target.value)}
                  placeholder="Kategorija (npr. LUXURY WATCHES)"
                  className="bg-[#0B0E14] border border-white/15 p-3.5 rounded-xl text-sm font-bold text-white outline-none"
                  required
                />
                <select
                  value={pkgAspect}
                  onChange={(e) => setPkgAspect(e.target.value)}
                  className="bg-[#0B0E14] border border-white/15 p-3.5 rounded-xl text-sm font-bold text-[#F3E5AB] outline-none"
                >
                  <option value="16:9">Format: 16:9 Horizontal</option>
                  <option value="9:16">Format: 9:16 Vertical (Reels/TikTok)</option>
                </select>
              </div>

              {/* OPIS I TRI AUTOMATSKE CENE */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
                <textarea
                  value={pkgDesc}
                  onChange={(e) => setPkgDesc(e.target.value)}
                  rows={5}
                  className="bg-[#0B0E14] border border-white/15 p-3.5 rounded-xl text-xs text-slate-200 outline-none resize-none"
                  required
                />
                <div className="md:col-span-2 flex flex-col justify-between gap-4">
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] font-black uppercase text-sky-300 block mb-1">
                        {builderPreset === 'custom_ad' ? 'Cena Izrade ($)' : 'Standard ($)'}
                      </label>
                      <input
                        type="text"
                        value={pkgStdPrice}
                        onChange={(e) => setPkgStdPrice(e.target.value)}
                        className="w-full bg-[#0B0E14] border border-white/15 p-3 rounded-xl text-sm font-black text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase text-[#F3E5AB] block mb-1">
                        Enterprise ($)
                      </label>
                      <input
                        type="text"
                        value={pkgEntPrice}
                        onChange={(e) => setPkgEntPrice(e.target.value)}
                        className="w-full bg-[#0B0E14] border border-[#C5A059]/50 p-3 rounded-xl text-sm font-black text-[#F3E5AB] outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase text-fuchsia-300 block mb-1">
                        Buyout ($)
                      </label>
                      <input
                        type="text"
                        value={pkgBuyoutPrice}
                        onChange={(e) => setPkgBuyoutPrice(e.target.value)}
                        className="w-full bg-[#0B0E14] border border-fuchsia-400/40 p-3 rounded-xl text-sm font-black text-fuchsia-200 outline-none"
                      />
                    </div>
                  </div>

                  {builderPreset !== 'custom_ad' ? (
                    <input
                      type="url"
                      value={pkgZipUrl}
                      onChange={(e) => setPkgZipUrl(e.target.value)}
                      placeholder="Google Drive ZIP / MP4 Link za preuzimanje posle uplate..."
                      className="w-full bg-[#0B0E14] border border-white/15 p-3.5 rounded-xl text-xs font-bold text-white outline-none"
                      required
                    />
                  ) : (
                    <div className="p-3.5 rounded-xl bg-fuchsia-950/30 border border-fuchsia-400/40 text-xs font-bold text-fuchsia-200">
                      🎬 Izabran je <strong>4. VIDEO PO NARUDŽBINI</strong> — ne unosiš ZIP link! Kartica ide direktno u <em>Showcase</em> sekciju i nudi klijentu izradu reklame.
                    </div>
                  )}
                </div>
              </div>

              {/* DUGMIĆI ZA UPLOAD .MP4 SA RAČUNARA + OBJAVI PAKET */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => mainVideoFileRef.current && mainVideoFileRef.current.click()}
                    className="bg-[#182030] text-white border border-[#C5A059]/40 px-5 py-3 rounded-xl font-extrabold text-xs uppercase flex items-center gap-2 cursor-pointer"
                  >
                    <UploadCloud size={16} className="text-[#C5A059]" />
                    {isUploadingMainVid
                      ? 'Šaljem Video...'
                      : pkgMainVideoUrl
                      ? 'Glavni Video Spreman ✓'
                      : 'Upload Glavni Video (.MP4)'}
                  </button>
                  <input
                    type="file"
                    accept="video/*"
                    ref={mainVideoFileRef}
                    onChange={handleUploadBuilderMainVideo}
                    className="hidden"
                  />

                  {(builderPreset === 'video_2' || builderPreset === 'video_3') && (
                    <>
                      <button
                        type="button"
                        onClick={() => extraVideosFileRef.current && extraVideosFileRef.current.click()}
                        className="bg-[#182030] text-white border border-[#C5A059]/40 px-5 py-3 rounded-xl font-extrabold text-xs uppercase flex items-center gap-2 cursor-pointer"
                      >
                        <UploadCloud size={16} className="text-[#C5A059]" />
                        {isUploadingExtraVids
                          ? 'Šaljem...'
                          : `Dodatni Videi (${pkgExtraVideoUrls.length}/${ADMIN_BUILDER_PRESETS[builderPreset].extraSlots})`}
                      </button>
                      <input
                        type="file"
                        accept="video/*"
                        multiple
                        ref={extraVideosFileRef}
                        onChange={handleUploadBuilderExtraVideos}
                        className="hidden"
                      />
                    </>
                  )}
                </div>

                <button
                  type="submit"
                  className="px-8 py-3.5 rounded-xl font-black text-xs uppercase bg-gradient-to-r from-[#C5A059] via-[#E2C383] to-[#C5A059] text-[#0B0E14] flex items-center gap-2 cursor-pointer shadow-lg"
                >
                  <Zap size={15} /> {editingItemId ? 'SAČUVAJ IZMENE' : 'PUBLISH PACKAGE TO STORE'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ================================================================== */}
      {/* KOMPLETNA PRETHODNA STRANICA (SVE ŠTO SMO IMALI JE 100% SAČUVANO!) */}
      {/* ================================================================== */}
      <div
        className={`max-w-7xl mx-auto space-y-16 transition-opacity ${
          isLockedForVisitor ? 'pointer-events-none select-none opacity-65' : ''
        }`}
      >
        {/* HERO SEKCIJA */}
        <div className="rounded-[2.5rem] bg-gradient-to-br from-[#0F1D38] via-[#0D1528] to-[#170F29] border-2 border-[#C5A059]/60 p-7 sm:p-12 shadow-[0_25px_80px_rgba(0,0,0,0.75)] relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-sky-400 via-[#F3E5AB] to-fuchsia-400" />
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-3xl space-y-4 text-left">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-sky-500/20 border border-sky-300/45 text-cyan-200 text-[10px] font-black uppercase tracking-[0.22em]">
                <Clapperboard size={13} /> V10 Motion Stock Berza &amp; Bespoke Commercial Studio
              </span>
              <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white leading-[1.08]">
                Single 4K Hooks, <span className="text-[#F3E5AB]">Motion Vault Bundles</span> &amp; Custom Product Ads
              </h1>
              <p className="text-xs sm:text-base text-slate-300 leading-relaxed">
                License 1-Video (<strong className="text-white">$79</strong>), 2-Video (<strong className="text-white">$139</strong>), 3-Video (<strong className="text-white">$189</strong>) or full Motion Vaults (<strong className="text-[#F3E5AB]">$199–$249</strong>), or commission an exclusive commercial engineered around your product in 48–72 hours (<strong className="text-fuchsia-300">$1,490</strong>).
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={scrollToCustomBuilder}
                  className="px-7 py-4 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] text-[#0B0E14] font-black text-xs uppercase tracking-widest flex items-center gap-2 shadow-lg cursor-pointer"
                >
                  <Sparkles size={16} />
                  <span>Commission Custom Ad ($490 – $2,490)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsBuyerGuideOpen(true)}
                  className="px-5 py-4 rounded-xl bg-[#0B1528] hover:bg-sky-400 text-cyan-200 hover:text-slate-950 border border-sky-400/50 font-black text-xs uppercase tracking-wider flex items-center gap-2 transition cursor-pointer"
                >
                  <Info size={16} />
                  <span>How Licensing &amp; Custom Ads Work</span>
                </button>
              </div>
            </div>

            <div className="lg:w-80 bg-[#080C15]/90 border border-white/15 rounded-2xl p-5 space-y-2.5 shrink-0">
              <div className="text-[10px] font-black uppercase tracking-widest text-[#F3E5AB] border-b border-white/10 pb-2">
                Transparent B2B Price List
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-bold">1 Video (Single 4K)</span>
                <strong className="text-sky-300 font-black">$79 Std / $149 Ent</strong>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-bold">2 Videos (Duo Pack)</span>
                <strong className="text-sky-300 font-black">$139 Std / $249 Ent</strong>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-bold">3 Videos (Trio Pack)</span>
                <strong className="text-[#F3E5AB] font-black">$189 Std / $349 Ent</strong>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-bold">8–10 Clip Motion Vault</span>
                <strong className="text-[#F3E5AB] font-black">$199 Std / $399 Ent</strong>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-bold">Bespoke Product Spot</span>
                <strong className="text-fuchsia-300 font-black">$1,490 Exclusive</strong>
              </div>
            </div>
          </div>
        </div>

        {/* SEKCIJA 1: REKLAMNI SHOWCASE PORTFOLIO + "+" KARTICA */}
        {(showcaseOnlyAds.length > 0 || (isAdmin && !previewGuestLockAsAdmin)) && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-fuchsia-400/25 pb-4 text-left">
              <div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-fuchsia-300">
                  Bespoke Commercial Portfolio • Reference Productions (Not Sold As Raw Stock)
                </span>
                <h2 className="text-2xl sm:text-3xl font-black uppercase text-white mt-1">
                  Custom Product Ad Showcase — Built On Demand
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {showcaseOnlyAds.map((ad) => (
                <div
                  key={ad.id}
                  className="rounded-3xl bg-gradient-to-b from-[#171026] to-[#0B0D18] border-2 border-fuchsia-400/45 overflow-hidden shadow-2xl flex flex-col justify-between relative group"
                >
                  {isAdmin && !previewGuestLockAsAdmin && (
                    <div className="absolute top-3 right-3 z-30 flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleStartEditStudioItem(ad)}
                        className="p-2 rounded-full bg-[#1A2232] hover:bg-[#C5A059] text-white hover:text-black shadow-lg cursor-pointer"
                        title="Izmeni"
                      >
                        <Edit size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteStudioItem(ad.id, ad.title)}
                        className="p-2 rounded-full bg-rose-600 hover:bg-rose-500 text-white shadow-lg cursor-pointer"
                        title="Obriši"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}

                  <div className={`relative bg-black overflow-hidden ${ad.aspect === '9:16' ? 'aspect-[9/13]' : 'aspect-video'}`}>
                    <video
                      src={ad.previewVideoUrl}
                      muted
                      loop
                      playsInline
                      controls={!isLockedForVisitor}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-fuchsia-600/90 border border-fuchsia-200/50 text-white text-[9px] font-black uppercase tracking-wider pointer-events-none">
                      PORTFOLIO SHOWCASE • NOT FOR STOCK SALE
                    </span>
                  </div>

                  <div className="p-5 space-y-3 text-left">
                    <div>
                      <span className="text-[9px] font-black uppercase tracking-widest text-fuchsia-300">
                        {ad.badge || 'BESPOKE PRODUCT COMMERCIAL'}
                      </span>
                      <h3 className="text-base font-black uppercase text-white mt-0.5">{ad.title}</h3>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">{ad.desc}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCustomPkgId('custom_ad_bespoke_spot_1490');
                        setBriefScriptNotes(`Reference Showcase Style: "${ad.title}" — Please engineer a custom commercial like this for our brand/product.`);
                        scrollToCustomBuilder();
                      }}
                      className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-fuchsia-400 via-[#F3E5AB] to-[#C5A059] hover:brightness-110 text-slate-950 font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                    >
                      <Sparkles size={14} />
                      <span>Commission Ad Like This ($1,490)</span>
                    </button>
                  </div>
                </div>
              ))}

              {isAdmin && !previewGuestLockAsAdmin && (
                <button
                  type="button"
                  onClick={() => setQuickPlusModal({ isOpen: true, mode: 'showcase_only' })}
                  className="min-h-[320px] rounded-3xl border-2 border-dashed border-fuchsia-400/70 bg-fuchsia-950/15 hover:bg-fuchsia-900/30 p-6 flex flex-col items-center justify-center text-center gap-3 transition-all cursor-pointer group"
                >
                  <div className="w-16 h-16 rounded-2xl bg-fuchsia-500/20 border-2 border-fuchsia-300 text-fuchsia-300 flex items-center justify-center group-hover:scale-110 transition-transform shadow-[0_0_25px_rgba(217,70,239,0.4)]">
                    <Plus size={34} strokeWidth={3} />
                  </div>
                  <div className="text-sm font-black uppercase tracking-wider text-white">
                    + Dodaj Reklamni Video sa računara (Showcase)
                  </div>
                  <p className="text-xs text-fuchsia-200/80 max-w-xs leading-relaxed">
                    Samo ti kao Admin vidiš ovu karticu! Ubaci Frostbyte, Mangora, Serum... <strong>Niko ne može da ih kupi kao fajl</strong> — služe za narudžbinu od $1,490!
                  </p>
                </button>
              )}
            </div>
          </div>
        )}

        {/* SEKCIJA 2: GRUPNI VIDEO PAKETI / KITOVI (6 GOTOVIH + TVOJI 1, 2, 3 VIDEO PAKETI + "+" KARTICA) */}
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-4 text-left">
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F3E5AB]">
                Commercial Video Packages &amp; Multi-Clip Motion Vaults
              </span>
              <h2 className="text-2xl sm:text-3xl font-black uppercase text-white mt-1">
                Ready-To-License Motion Vaults &amp; Video Packs
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setIsBuyerGuideOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-fuchsia-500/15 border border-fuchsia-400/50 text-fuchsia-200 font-black text-[10px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer self-start md:self-auto"
            >
              <Lock size={12} /> What Is Exclusive Buyout?
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {allBundleVaults.map((vault) => {
              const chosenTier = tierSelectionMap[vault.id] || 'standard';
              const activeVaultPrice =
                chosenTier === 'buyout'
                  ? vault.priceBuyout
                  : chosenTier === 'enterprise'
                  ? vault.priceEnterprise
                  : vault.priceStandard;
              const isOwnedByBuyer = paidPackageIds.includes(vault.id);

              return (
                <div
                  key={vault.id}
                  className="rounded-3xl bg-gradient-to-b from-[#10192D] to-[#0B101D] border border-[#C5A059]/45 p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-2xl relative"
                >
                  {isAdmin && !previewGuestLockAsAdmin && vault.isCustomDbBundle && (
                    <div className="absolute top-4 right-4 z-30 flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleStartEditStudioItem(vault)}
                        className="p-2 rounded-full bg-[#1A2232] hover:bg-[#C5A059] text-white hover:text-black cursor-pointer"
                        title="Izmeni paket"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteStudioItem(vault.id, vault.title)}
                        className="p-2 rounded-full bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
                        title="Obriši paket"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}

                  <div className="space-y-3 text-left">
                    {vault.previewVideoUrl && (
                      <div className="space-y-2 mb-3">
                        <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border border-white/10">
                          <video
                            src={vault.previewVideoUrl}
                            muted
                            loop
                            playsInline
                            controls={!isLockedForVisitor}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        {vault.extraVideoUrls && vault.extraVideoUrls.length > 0 && (
                          <div className="grid grid-cols-2 gap-2">
                            {vault.extraVideoUrls.map((vUrl, idx) => (
                              <div key={idx} className="relative aspect-video rounded-xl overflow-hidden bg-black border border-[#C5A059]/40">
                                <video
                                  src={vUrl}
                                  muted
                                  loop
                                  playsInline
                                  controls={!isLockedForVisitor}
                                  className="w-full h-full object-cover"
                                />
                                <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/80 text-[#F3E5AB] text-[8px] font-black">
                                  VIDEO #{idx + 2}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#C5A059]/20 border border-[#C5A059]/50 text-[#F3E5AB] text-[10px] font-black uppercase tracking-widest">
                        {vault.badge}
                      </span>
                      <span className="text-[11px] font-extrabold text-emerald-300">
                        {vault.clipsCount} Master Video{vault.clipsCount > 1 ? 's' : ''} • {vault.formats}
                      </span>
                    </div>

                    <h3 className="text-xl font-black uppercase text-white">{vault.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{vault.desc}</p>

                    <div className="grid grid-cols-3 gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setTierSelectionMap((p) => ({ ...p, [vault.id]: 'standard' }))}
                        className={`p-2.5 rounded-xl border text-left cursor-pointer transition ${
                          chosenTier === 'standard' ? 'bg-sky-500/20 border-sky-400' : 'bg-[#080C16] border-white/10 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <div className="text-[9px] font-black uppercase text-sky-300">Standard</div>
                        <div className="text-sm font-black text-white">${vault.priceStandard}</div>
                        <div className="text-[9px] text-slate-400">1 Client Project</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setTierSelectionMap((p) => ({ ...p, [vault.id]: 'enterprise' }))}
                        className={`p-2.5 rounded-xl border text-left cursor-pointer transition ${
                          chosenTier === 'enterprise' ? 'bg-amber-500/20 border-[#F3E5AB]' : 'bg-[#080C16] border-white/10 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <div className="text-[9px] font-black uppercase text-[#F3E5AB]">Enterprise</div>
                        <div className="text-sm font-black text-[#F3E5AB]">${vault.priceEnterprise}</div>
                        <div className="text-[9px] text-slate-400">Unlimited Ads/TV</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setTierSelectionMap((p) => ({ ...p, [vault.id]: 'buyout' }))}
                        className={`p-2.5 rounded-xl border text-left cursor-pointer transition ${
                          chosenTier === 'buyout' ? 'bg-fuchsia-500/20 border-fuchsia-300' : 'bg-[#080C16] border-fuchsia-400/25 opacity-80 hover:opacity-100'
                        }`}
                      >
                        <div className="text-[9px] font-black uppercase text-fuchsia-300 flex items-center gap-1">
                          <Lock size={9} /> Buyout
                        </div>
                        <div className="text-sm font-black text-fuchsia-200">${vault.priceBuyout}</div>
                        <div className="text-[9px] text-fuchsia-200/80">Retire Pack</div>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-3 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => setSimulatorItem(vault)}
                      className="px-4 py-3.5 rounded-xl bg-[#0B162C] hover:bg-sky-400 text-sky-200 hover:text-slate-950 border border-sky-400/50 font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Smartphone size={14} /> Test In Ad Simulator
                    </button>

                    {(isAdmin || isOwnedByBuyer) && vault.downloadZipUrl ? (
                      <button
                        type="button"
                        onClick={() => window.open(vault.downloadZipUrl, '_blank')}
                        className="flex-1 py-3.5 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                      >
                        <DownloadCloud size={15} />
                        <span>Download ZIP ({vault.clipsCount}x 4K)</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleCheckoutForSaleAsset(vault, chosenTier)}
                        className="flex-1 py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#E2C383] to-[#C5A059] hover:brightness-110 text-[#0B0E14] font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                      >
                        <ShieldCheck size={15} />
                        <span>License Pack (${activeVaultPrice})</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {/* "+" KARTICA PORED KITOVA (VIDIŠ SAMO TI KAO ADMIN!) */}
            {isAdmin && !previewGuestLockAsAdmin && (
              <div className="rounded-3xl border-2 border-dashed border-emerald-400/75 bg-emerald-950/15 p-7 flex flex-col items-center justify-center text-center gap-4 min-h-[300px]">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border-2 border-emerald-300 text-emerald-300 flex items-center justify-center shadow-[0_0_25px_rgba(16,185,129,0.35)]">
                  <Plus size={36} strokeWidth={3} />
                </div>
                <div>
                  <h3 className="text-lg font-black uppercase text-white">
                    + Admin Kartica Pored Kitova (Samo Ti Vidiš)
                  </h3>
                  <p className="text-xs text-slate-300 max-w-md mt-1 leading-relaxed">
                    Klikni da ubaciš <strong>Reklamni video sa računara koji niko ne kupuje</strong> (Showcase) ili skoči gore na formu za pakete od 1, 2 i 3 videa!
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setQuickPlusModal({ isOpen: true, mode: 'showcase_only' })}
                    className="px-4 py-2.5 rounded-xl bg-fuchsia-500 hover:bg-fuchsia-400 text-black font-black text-[10px] uppercase tracking-wider cursor-pointer"
                  >
                    + Dodaj Reklamni Video (Nije za prodaju)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAdminBuilderForm(true);
                      if (builderFormRef.current) builderFormRef.current.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#F3E5AB] text-black font-black text-[10px] uppercase tracking-wider cursor-pointer"
                  >
                    + Napravi Paket (1, 2 ili 3 Videa)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* SEKCIJA 3: POJEDINAČNI KLIPOVI ZA PRODAJU */}
        {(singleForSaleClips.length > 0 || (isAdmin && !previewGuestLockAsAdmin)) && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-white/10 pb-4 text-left">
              <div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-300">
                  Individual 4K Commercial Clips • Instant Single-File Licensing
                </span>
                <h2 className="text-2xl sm:text-3xl font-black uppercase text-white mt-1">
                  Single Scroll-Stoppers &amp; Cinema Clips ($79 Std / $149 Ent)
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {singleForSaleClips.map((clip) => {
                const chosenTier = tierSelectionMap[clip.id] || 'standard';
                const activeClipPrice =
                  chosenTier === 'buyout'
                    ? clip.priceBuyout
                    : chosenTier === 'enterprise'
                    ? clip.priceEnterprise
                    : clip.priceStandard;

                return (
                  <div
                    key={clip.id}
                    className="rounded-3xl bg-[#0D1424] border border-white/15 hover:border-[#C5A059] overflow-hidden shadow-2xl flex flex-col justify-between relative"
                  >
                    {isAdmin && !previewGuestLockAsAdmin && !clip.isLegacy && (
                      <button
                        type="button"
                        onClick={() => handleDeleteStudioItem(clip.id, clip.title)}
                        className="absolute top-3 right-3 z-30 p-2 rounded-full bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
                        title="Obriši klip"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}

                    <div className="relative aspect-video bg-black overflow-hidden">
                      <video
                        src={clip.previewVideoUrl}
                        muted
                        loop
                        playsInline
                        controls={!isLockedForVisitor}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/80 border border-[#C5A059]/50 text-[#F3E5AB] text-[9px] font-black uppercase pointer-events-none">
                        {clip.aspect || '16:9'} • SINGLE 4K MASTER
                      </span>
                    </div>

                    <div className="p-5 space-y-3 text-left">
                      <div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-[#C5A059]">
                          {clip.badge}
                        </span>
                        <h3 className="text-base font-black uppercase text-white mt-0.5">{clip.title}</h3>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { id: 'standard', label: 'Std', val: clip.priceStandard },
                          { id: 'enterprise', label: 'Ent', val: clip.priceEnterprise },
                          { id: 'buyout', label: 'Buyout', val: clip.priceBuyout }
                        ].map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setTierSelectionMap((p) => ({ ...p, [clip.id]: t.id }))}
                            className={`py-1.5 px-2 rounded-lg border text-center cursor-pointer ${
                              chosenTier === t.id ? 'bg-sky-500/25 border-sky-300 text-white' : 'bg-black/50 border-white/10 text-slate-400'
                            }`}
                          >
                            <div className="text-[8px] font-black uppercase">{t.label}</div>
                            <div className="text-xs font-black">${t.val}</div>
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setSimulatorItem(clip)}
                          className="px-3 py-2.5 rounded-xl bg-[#162238] hover:bg-sky-400 text-sky-200 hover:text-slate-950 border border-sky-400/30 font-black text-[10px] uppercase cursor-pointer"
                        >
                          Ad Sim
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCheckoutForSaleAsset(clip, chosenTier)}
                          className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#E2C383] text-slate-950 font-black text-[10px] uppercase tracking-wider cursor-pointer"
                        >
                          Buy Clip (${activeClipPrice})
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {isAdmin && !previewGuestLockAsAdmin && (
                <button
                  type="button"
                  onClick={() => setQuickPlusModal({ isOpen: true, mode: 'single_clip' })}
                  className="min-h-[280px] rounded-3xl border-2 border-dashed border-sky-400/70 bg-sky-950/15 hover:bg-sky-900/25 p-6 flex flex-col items-center justify-center text-center gap-3 cursor-pointer"
                >
                  <div className="w-14 h-14 rounded-2xl bg-sky-500/20 border-2 border-sky-300 text-sky-300 flex items-center justify-center">
                    <Plus size={30} strokeWidth={3} />
                  </div>
                  <div className="text-sm font-black uppercase text-white">
                    + Brzi Pojedinačni Klip ($79 / $149 / $490)
                  </div>
                  <p className="text-xs text-slate-300">
                    Izaberi čist .mp4 sa računara — cene se same postavljaju!
                  </p>
                </button>
              )}
            </div>
          </div>
        )}

        {/* SEKCIJA 4: REKLAME PO NARUDŽBINI — BESPOKE COMMERCIAL CONFIGURATOR */}
        <div
          id="v10-bespoke-ad-builder"
          className="rounded-[2.5rem] bg-gradient-to-b from-[#0E182C] via-[#0B1220] to-[#080C16] border-2 border-[#C5A059]/70 p-6 sm:p-11 shadow-[0_30px_90px_rgba(0,0,0,0.85)] space-y-8"
        >
          <div className="text-left border-b border-white/10 pb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-[#F3E5AB]/45 text-[#F3E5AB] text-[10px] font-black uppercase tracking-[0.2em]">
              <Zap size={12} /> Turnkey B2B Video Ad Production • 24h–72h Delivery
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase text-white mt-2">
              Commission A Custom Commercial Built For Your Brand
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-left">
            {CUSTOM_AD_PACKAGES.map((pkg) => {
              const isSelected = pkg.id === selectedCustomPkgId;
              return (
                <div
                  key={pkg.id}
                  onClick={() => setSelectedCustomPkgId(pkg.id)}
                  className={`rounded-2xl p-5 border-2 cursor-pointer transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'bg-gradient-to-br from-[#1D2842] to-[#12192B] border-[#F3E5AB] shadow-[0_0_35px_rgba(243,229,171,0.25)]'
                      : 'bg-[#090E1A] border-white/10 hover:border-white/30'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full ${pkg.popular ? 'bg-[#F3E5AB] text-slate-950' : 'bg-sky-500/20 text-sky-300'}`}>
                        {pkg.badge}
                      </span>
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
                          <Check size={13} className="text-emerald-400 shrink-0 mt-0.5" strokeWidth={3} />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl bg-[#070B14] border border-white/15 p-5 sm:p-7 space-y-4 text-left">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                value={briefBrandName}
                onChange={(e) => setBriefBrandName(e.target.value)}
                placeholder="Brand / Company Legal Name *"
                className="w-full bg-[#0D1424] border border-white/15 focus:border-[#F3E5AB] rounded-xl px-4 py-3 text-xs font-bold text-white outline-none"
              />
              <input
                type="email"
                value={briefEmail}
                onChange={(e) => setBriefEmail(e.target.value)}
                placeholder="Producer / Billing Contact Email *"
                className="w-full bg-[#0D1424] border border-white/15 focus:border-[#F3E5AB] rounded-xl px-4 py-3 text-xs font-bold text-white outline-none"
              />
              <input
                type="text"
                value={briefWebsite}
                onChange={(e) => setBriefWebsite(e.target.value)}
                placeholder="Brand Website URL (https://...)"
                className="w-full bg-[#0D1424] border border-white/15 focus:border-[#F3E5AB] rounded-xl px-4 py-3 text-xs font-bold text-white outline-none"
              />
              <input
                type="text"
                value={briefProductAssetUrl}
                onChange={(e) => setBriefProductAssetUrl(e.target.value)}
                placeholder="Link To Product Photo / Logo (Optional)"
                className="w-full bg-[#0D1424] border border-white/15 focus:border-[#F3E5AB] rounded-xl px-4 py-3 text-xs font-bold text-white outline-none"
              />
            </div>

            <textarea
              rows={3}
              value={briefScriptNotes}
              onChange={(e) => setBriefScriptNotes(e.target.value)}
              placeholder="Describe your product, desired commercial style, and main offer headline..."
              className="w-full bg-[#0D1424] border border-white/15 focus:border-[#F3E5AB] rounded-xl px-4 py-3 text-xs font-semibold text-white outline-none"
            />
          </div>

          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            <button
              type="button"
              onClick={handlePrintCustomAdProForma}
              className="px-5 py-4 rounded-xl bg-[#0D1B34] hover:bg-sky-400 text-sky-200 hover:text-slate-950 border border-sky-400/50 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <FileText size={16} />
              <span>Download B2B Pro-Forma Quote PDF (${activeCustomPkg.price})</span>
            </button>

            <button
              type="button"
              disabled={isSubmittingBrief}
              onClick={handleOrderCustomCommercial}
              className="px-9 py-4 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] hover:brightness-110 text-[#0B0E14] font-black text-xs sm:text-sm uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg cursor-pointer"
            >
              <ShieldCheck size={18} />
              <span>
                {isSubmittingBrief ? 'Saving Brief...' : `Commission ${activeCustomPkg.title} ($${activeCustomPkg.price})`}
              </span>
            </button>
          </div>
        </div>
      </div>

      <QuickAdminPlusModal
        isOpen={quickPlusModal.isOpen}
        initialMode={quickPlusModal.mode}
        onClose={() => setQuickPlusModal((p) => ({ ...p, isOpen: false }))}
      />

      <MotionStudioBuyerGuideModal
        isOpen={isBuyerGuideOpen}
        onClose={() => setIsBuyerGuideOpen(false)}
        onJumpToCustom={scrollToCustomBuilder}
      />

      {simulatorItem && (
        <LiveVideoAdSimulatorModal
          item={simulatorItem}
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
            licenseTier={checkoutData.licenseTier}
            projectImage={checkoutData.previewUrl}
            onClose={() => setCheckoutData((prev) => ({ ...prev, isOpen: false }))}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
// KRAJ FAJLA: src/dodatno/V10MotionAdStudio.jsx