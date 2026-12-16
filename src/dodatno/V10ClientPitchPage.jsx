// ============================================================================
// FAJL: src/dodatno/V10ClientPitchPage.jsx
// RUTA: /pitch/:pitchId
// NAMENA: Brendirana B2B "Client Pitch & Approval" tabla sa svim 150MP alatima,
//         B2B Pro-Forma Quote generatorom za CFO/pravni tim i Checkout odobrenjem
// ============================================================================
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { AnimatePresence } from 'framer-motion';
import {
  Sparkles, ShieldCheck, Crown, Diamond, Layers, Search,
  Copy, CheckCircle2, ArrowLeft, AlertCircle, MessageCircle
} from 'lucide-react';
import { db, auth } from '../firebase';
import { doc, getDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { v8Toast } from '../v8Utils';
import { trackV8Action } from '../utils/analytics';

import V8SecureCheckout from '../V8SecureCheckout';
import LoginRequiredModal from '../LoginRequiredModal';
import { FullScreenLightbox, toFastWebp } from './V10StockSharedUI';
import V10CorporateQuoteGuideModal from './V10CorporateQuoteGuideModal';
import V10IPClearancePreviewModal from './V10IPClearancePreviewModal';
import {
  useV10CustomMixVault,
  MIX_PRICE_STANDARD,
  MIX_PRICE_ENTERPRISE,
  MIX_PRICE_BUYOUT,
  MAX_MIX_SCENES
} from './V10CustomMixVaultDrawer';
import {
  VIP_CROSS_SELL_PRICE,
  resolveSmartCrossSellOffer
} from './V10B2BConversionEngine';

const VENDOR_WHATSAPP_NUMBER = '38164820496';

export default function V10ClientPitchPage() {
  const { pitchId } = useParams();
  const navigate = useNavigate();
  const { replaceCustomMix } = useV10CustomMixVault();

  const [pitchData, setPitchData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const [licenseTier, setLicenseTier] = useState('standard');
  const [crossSellSelected, setCrossSellSelected] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [lightboxState, setLightboxState] = useState({ isOpen: false, currentIndex: 0 });

  const [checkoutData, setCheckoutData] = useState({
    isOpen: false,
    paketId: null,
    name: '',
    price: MIX_PRICE_STANDARD,
    licenseTier: 'standard',
    previewUrl: '/v8-secure-blue.webp'
  });

  const [loginModal, setLoginModal] = useState({
    isOpen: false,
    name: '',
    price: MIX_PRICE_STANDARD
  });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setCurrentUser(u || null));
    return () => unsub();
  }, []);

  useEffect(() => {
    let mounted = true;
    const loadPitch = async () => {
      if (!pitchId) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      try {
        const snap = await getDoc(doc(db, 'v8_client_pitch_decks', pitchId));
        if (!mounted) return;
        if (snap.exists()) {
          const data = snap.data();
          setPitchData(data);
          if (data.recommendedLicense === 'enterprise') {
            setLicenseTier('enterprise');
          }
          trackV8Action('client_pitch_board_viewed', {
            event_category: 'B2B_Pitch_Deck',
            pitch_id: pitchId
          });
        } else {
          setNotFound(true);
        }
      } catch (err) {
        console.error('Error loading pitch deck:', err);
        if (mounted) setNotFound(true);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadPitch();
    return () => { mounted = false; };
  }, [pitchId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#090C12] flex flex-col items-center justify-center p-6 text-white">
        <div className="w-12 h-12 rounded-full border-4 border-[#C5A059]/30 border-t-[#F3E5AB] animate-spin mb-4" />
        <p className="text-xs font-black uppercase tracking-[0.22em] text-[#F3E5AB]">
          Loading 150MP Client Pitch Board...
        </p>
      </div>
    );
  }

  if (notFound || !pitchData) {
    return (
      <div className="min-h-screen bg-[#090C12] flex flex-col items-center justify-center p-6 text-center text-white">
        <AlertCircle className="w-14 h-14 text-[#C5A059] mb-4" />
        <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-wider mb-2">
          Pitch Board Not Found
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-md mb-6 leading-relaxed">
          This client presentation link may have expired or been mistyped. Explore the full V10 150MP Commercial Vault below.
        </p>
        <button
          type="button"
          onClick={() => navigate('/stock')}
          className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#E2C383] to-[#C5A059] text-[#0B0E14] font-black text-xs uppercase tracking-widest cursor-pointer"
        >
          Explore V10 Commercial Vaults
        </button>
      </div>
    );
  }

  const scenes = Array.isArray(pitchData.scenes) ? pitchData.scenes : [];
  const sceneUrls = scenes.map((s) => s.imageUrl).filter(Boolean);
  const priceStd = pitchData.priceStandard || MIX_PRICE_STANDARD;
  const priceEnt = pitchData.priceEnterprise || MIX_PRICE_ENTERPRISE;
  const priceBuyout = pitchData.priceBuyout || MIX_PRICE_BUYOUT;
  const baseActivePrice =
    licenseTier === 'buyout' ? priceBuyout : licenseTier === 'enterprise' ? priceEnt : priceStd;
  const smartCrossSell = resolveSmartCrossSellOffer({
    scenes,
    productName: pitchData.projectTitle || 'Approved Campaign Pitch'
  });
  const activePrice = (
    Number(baseActivePrice) + (crossSellSelected && smartCrossSell ? Number(smartCrossSell.price || VIP_CROSS_SELL_PRICE) : 0)
  ).toFixed(2);
  const licLabel =
    licenseTier === 'buyout'
      ? 'EXCLUSIVE MARKET BUYOUT — RETIRED FROM STORE'
      : licenseTier === 'enterprise'
      ? 'GLOBAL ENTERPRISE LICENSE'
      : 'STANDARD COMMERCIAL LICENSE';

  const fullOrderTitle = `APPROVED PITCH [${pitchData.mixCode || pitchId.toUpperCase()}] — ${pitchData.projectTitle || 'Custom Vault'} (${scenes.length} Scenes) [${licLabel}]`;

  const logPitchApprovalAndOpenCheckout = async (userObj) => {
    try {
      await addDoc(collection(db, 'v8_b2b_sample_leads'), {
        leadType: 'APPROVED_CLIENT_PITCH_DECK',
        pitchId,
        mixCode: pitchData.mixCode || '',
        projectTitle: pitchData.projectTitle || '',
        agencyName: pitchData.agencyName || '',
        approverEmail: (userObj?.email || '').toLowerCase(),
        licenseTier,
        price: activePrice,
        sceneCount: scenes.length,
        scenes,
        createdAt: serverTimestamp()
      });
    } catch (e) {
      console.error('Pitch approval log warning:', e);
    }

    setCheckoutData({
      isOpen: true,
      paketId: `v10_pitch_${pitchId}`,
      name: fullOrderTitle,
      price: baseActivePrice,
      licenseTier,
      previewUrl: scenes[0]?.imageUrl || '/v8-secure-blue.webp',
      preselectedCrossSell: crossSellSelected,
      crossSellOfferOverride: smartCrossSell,
      quoteItems: scenes
    });
  };

  const handleApproveAndLicense = async () => {
    const u = currentUser || auth.currentUser;
    trackV8Action('client_pitch_approved_checkout', {
      pitch_id: pitchId,
      license_tier: licenseTier,
      value: Number(activePrice)
    });
    if (u) {
      await logPitchApprovalAndOpenCheckout(u);
    } else {
      setLoginModal({ isOpen: true, name: fullOrderTitle, price: activePrice });
    }
  };

  const handleLoadIntoMyCart = () => {
    replaceCustomMix(scenes);
    if (typeof v8Toast !== 'undefined') {
      v8Toast.success(`✨ Loaded ${scenes.length} Pitch Scenes into your Custom Vault Cart!`);
    }
    navigate('/stock');
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2400);
    } catch { /* ignore */ }
  };

  const handleWhatsAppApprove = () => {
    const msg = [
      `VISIONARY V10 — CLIENT PITCH APPROVAL [${pitchData.mixCode || pitchId}]`,
      `• Project: ${pitchData.projectTitle || 'Campaign Selection'}`,
      `• Agency: ${pitchData.agencyName || 'Partner Studio'}`,
      `• Scenes Approved: ${scenes.length} / ${MAX_MIX_SCENES} (150MP + 4K + WebP)`,
      `• Selected License: ${licLabel} ($${activePrice})`,
      `• Pitch URL: ${window.location.href}`
    ].join('\n');
    window.open(`https://wa.me/${VENDOR_WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#080B11] via-[#0E1420] to-[#080B11] text-[#EAE6DF] font-sans pt-28 pb-24 px-4 sm:px-6">
      <Helmet>
        <title>{`${pitchData.projectTitle || 'Client Visual Pitch'} — 150MP Moodboard | Visionary Factory V10`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="max-w-6xl mx-auto">
        {/* GORNJA NAVIGACIJA */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <button
            type="button"
            onClick={() => navigate('/stock')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#121928] hover:bg-[#C5A059] text-slate-200 hover:text-[#0B0E14] border border-white/15 text-xs font-black uppercase tracking-wider transition cursor-pointer"
          >
            <ArrowLeft size={15} /> Explore Full V10 Store
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="px-4 py-2.5 rounded-xl bg-[#0B162C] hover:bg-sky-400 text-sky-200 hover:text-slate-950 border border-sky-400/50 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
            >
              <Copy size={14} /> {linkCopied ? 'Pitch URL Copied!' : 'Copy Pitch Link'}
            </button>

            <button
              type="button"
              onClick={handleLoadIntoMyCart}
              className="px-4 py-2.5 rounded-xl bg-[#162032] hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border border-emerald-400/50 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
            >
              <Layers size={14} /> Edit Selection in Mix Cart ({scenes.length}/{MAX_MIX_SCENES})
            </button>
          </div>
        </div>

        {/* ZAGLAVLJE KLIJENTSKE PREZENTACIJE */}
        <div className="rounded-[2.25rem] bg-gradient-to-br from-[#0F1B33] via-[#11192B] to-[#0B101B] border-2 border-[#C5A059]/60 p-7 sm:p-11 mb-10 shadow-[0_25px_70px_rgba(0,0,0,0.7)] relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-sky-400 via-[#F3E5AB] to-[#C5A059]" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="px-3.5 py-1 rounded-full bg-sky-500/20 border border-sky-300/50 text-cyan-200 text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-1.5">
                  <Sparkles size={12} /> B2B Client Visual Pitch &amp; Approval Board
                </span>
                <span className="px-3 py-1 rounded-full bg-[#0B0E14] border border-[#C5A059]/50 text-[#F3E5AB] text-[10px] font-mono font-black uppercase">
                  {pitchData.mixCode || pitchId.toUpperCase()}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white leading-tight">
                {pitchData.projectTitle || 'Executive Campaign Moodboard'}
              </h1>

              <p className="text-xs sm:text-sm text-sky-100/85 mt-2 font-semibold uppercase tracking-wider">
                Curated by <strong className="text-[#F3E5AB]">{pitchData.agencyName || 'Creative Direction Team'}</strong> • {scenes.length} Master Scenes (150MP Print + 4K UHD + WebP)
              </p>

              {pitchData.notes && (
                <div className="mt-4 p-3.5 rounded-xl bg-[#080D18]/90 border border-sky-400/30 text-xs sm:text-sm text-slate-200 max-w-2xl">
                  <strong className="text-cyan-300 uppercase text-[10px] tracking-widest block mb-0.5">Creative Director Note:</strong>
                  {pitchData.notes}
                </div>
              )}
            </div>

            <div className="bg-[#090D16] border border-[#C5A059]/50 rounded-2xl p-5 shrink-0 lg:w-80 text-center">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 block mb-1">
                ● 100% IP-Safe • Zero Logos • Ready to License
              </span>
              <div className="text-3xl sm:text-4xl font-black text-[#F3E5AB] mb-1">${activePrice}</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300 mb-4">
                All {scenes.length} Curated Scenes Included
              </div>
              <button
                type="button"
                onClick={handleApproveAndLicense}
                className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#E2C383] to-[#C5A059] hover:brightness-110 text-[#0B0E14] font-black text-xs uppercase tracking-widest shadow-lg cursor-pointer flex items-center justify-center gap-2"
              >
                <CheckCircle2 size={16} /> Approve &amp; License Now
              </button>
            </div>
          </div>
        </div>

        {/* MREŽA IZABRANIH SCENA SA DISKRETNIM ZAŠTITNIM ŽIGOM + SVI 150MP ALATI */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 className="text-sm sm:text-base font-black uppercase tracking-widest text-[#F3E5AB]">
            Curated Campaign Scenes ({scenes.length})
          </h2>
          <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
            <Search size={13} className="text-[#C5A059]" /> Click any scene for 3x/5x Loupe, Live Web Hero, CSS Palette &amp; 24m Jet Print Scale
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {scenes.map((scene, idx) => (
            <div
              key={scene.uid || idx}
              onClick={() => setLightboxState({ isOpen: true, currentIndex: idx })}
              className="rounded-3xl bg-[#111724] border border-white/15 hover:border-[#C5A059] overflow-hidden shadow-2xl cursor-zoom-in group transition-all flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-[#07090E] overflow-hidden select-none">
                <img
                  src={toFastWebp(scene.imageUrl, 900)}
                  alt={scene.paketTitle}
                  draggable={false}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 pointer-events-none"
                />

                <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-30 group-hover:opacity-15 transition-opacity">
                  <span className="px-3 py-1 rounded border border-white/40 bg-black/40 text-[10px] font-black uppercase tracking-[0.28em] text-white -rotate-12">
                    V10 PITCH PREVIEW
                  </span>
                </div>

                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#0B0E14]/90 border border-[#C5A059]/60 text-[#F3E5AB] text-[10px] font-black uppercase">
                  Scene #{String(idx + 1).padStart(2, '0')} • {scene.slotLabel}
                </span>

                <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-[#0B0E14]/90 border border-white/20 text-white text-[9px] font-extrabold uppercase tracking-wider flex items-center gap-1">
                  <Search size={11} className="text-[#C5A059]" /> 3x/5x Loupe &amp; Tools
                </span>
              </div>

              <div className="p-4 flex items-center justify-between gap-2 bg-[#111724]">
                <div className="min-w-0">
                  <span className="text-[9px] font-black uppercase tracking-widest text-[#C5A059] block truncate">
                    {scene.storeSection || 'V10 ARCHIVE'}
                  </span>
                  <h3 className="text-xs sm:text-sm font-black uppercase text-white truncate mt-0.5">
                    {scene.paketTitle || 'Commercial Master Asset'}
                  </h3>
                </div>
                <span className="text-[9px] font-extrabold uppercase text-emerald-400 shrink-0">
                  150MP + 4K
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* ZAVRŠNI BOKS ZA PRO-FORMA FAKTURU, IZBOR LICENCE I ODOBRENJE */}
        <div className="rounded-[2rem] bg-[#111722] border-2 border-[#C5A059]/60 p-6 sm:p-9 shadow-2xl space-y-6">
          <div>
            <h3 className="text-lg sm:text-2xl font-black uppercase text-white mb-2">
              Finalize License Tier &amp; Unlock Unwatermarked 150MP Master ZIP
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Upon approval, all {scenes.length} scenes are delivered without watermarks in 150MP Master Print JPG, 4K UHD JPG, and Web-Ready WebP with an official V10 Commercial License PDF.
            </p>
          </div>

          <V10CorporateQuoteGuideModal
            scenes={scenes}
            mixCode={pitchData.mixCode || pitchId.toUpperCase()}
            isMix={true}
            defaultEmail={currentUser?.email || pitchData.creatorEmail || ''}
            defaultTier={licenseTier}
            priceStandard={priceStd}
            priceEnterprise={priceEnt}
            priceBuyout={priceBuyout}
            crossSellOffer={smartCrossSell}
            crossSellSelected={crossSellSelected}
            packageTitleOverride={`${pitchData.projectTitle || 'Approved Campaign Pitch'} (${scenes.length} Master 150MP Scenes) [${pitchData.mixCode || pitchId.toUpperCase()}]`}
            buttonLabel="Download Official B2B Quote (PDF)"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-black uppercase tracking-widest text-[#F3E5AB]">
              Select Commercial License Tier:
            </span>
            <V10IPClearancePreviewModal
              productName={pitchData.projectTitle || 'Approved Campaign Pitch'}
              licenseTier={licenseTier}
              assetIds={scenes.map((s) => s.uid || s.paketId).filter(Boolean)}
              compact
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => setLicenseTier('standard')}
              className={`p-5 rounded-2xl border-2 text-left transition cursor-pointer ${
                licenseTier === 'standard'
                  ? 'bg-[#182235] border-[#C5A059] shadow-[0_0_25px_rgba(197,160,89,0.22)]'
                  : 'bg-[#0B0E14] border-white/10 opacity-80 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm font-black uppercase text-white flex items-center gap-1.5">
                  <Diamond size={15} className="text-[#C5A059]" /> Standard Commercial
                </span>
                <span className="text-xl font-black text-[#F3E5AB]">${priceStd}</span>
              </div>
              <p className="text-xs text-slate-300 mt-1.5">
                Single Client / Single Campaign • Web, Digital Ads, Social &amp; Print up to 5,000 copies.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setLicenseTier('enterprise')}
              className={`p-5 rounded-2xl border-2 text-left transition cursor-pointer ${
                licenseTier === 'enterprise'
                  ? 'bg-gradient-to-br from-[#231E15] to-[#171E2E] border-[#F3E5AB] shadow-[0_0_25px_rgba(197,160,89,0.3)]'
                  : 'bg-[#0B0E14] border-white/10 opacity-80 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm font-black uppercase text-[#F3E5AB] flex items-center gap-1.5">
                  <Crown size={15} className="text-[#C5A059]" /> Global Enterprise
                </span>
                <span className="text-xl font-black text-[#F3E5AB]">${priceEnt}</span>
              </div>
              <p className="text-xs text-slate-200 mt-1.5">
                Unlimited Worldwide Print, City OOH Billboards, Packaging, Broadcast TV &amp; Multi-Client Agency Rights.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setLicenseTier('buyout')}
              className={`p-5 rounded-2xl border-2 text-left transition cursor-pointer ${
                licenseTier === 'buyout'
                  ? 'bg-gradient-to-br from-[#3A280A] via-[#261A09] to-[#141008] border-amber-300 shadow-[0_0_30px_rgba(245,158,11,0.38)]'
                  : 'bg-[#120F09] border-amber-500/40 hover:border-amber-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm font-black uppercase text-amber-300 flex items-center gap-1.5">
                  <ShieldCheck size={15} className="text-amber-400" /> Exclusive Buyout
                </span>
                <span className="text-xl font-black text-amber-300">$1,290</span>
              </div>
              <p className="text-xs text-amber-100/90 mt-1.5 font-semibold">
                Full Exclusive Commercial Buyout — Immediately Retires Asset/Bundle From Public Store.
              </p>
            </button>
          </div>

          {smartCrossSell && (
            <label
              className={`block p-4 rounded-2xl border-2 cursor-pointer transition ${
                crossSellSelected
                  ? 'bg-emerald-950/50 border-emerald-400'
                  : 'bg-[#0B0E14] border-dashed border-amber-400/70 hover:border-emerald-400'
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={crossSellSelected}
                  onChange={(e) => setCrossSellSelected(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-emerald-400 cursor-pointer shrink-0"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#F3E5AB]">
                      {smartCrossSell.badge}
                    </span>
                    <span className="text-xs font-black text-emerald-300">
                      +${VIP_CROSS_SELL_PRICE} <span className="line-through text-slate-400 text-[10px]">${smartCrossSell.regularPrice}</span>
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-black text-white mt-0.5">{smartCrossSell.title}</div>
                  <p className="text-[11px] text-slate-300 mt-0.5">{smartCrossSell.description}</p>
                </div>
              </div>
            </label>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 border-t border-white/10">
            <button
              type="button"
              onClick={handleWhatsAppApprove}
              className="w-full sm:w-auto px-5 py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg"
            >
              <MessageCircle size={16} /> Approve via WhatsApp Concierge
            </button>

            <button
              type="button"
              onClick={handleApproveAndLicense}
              className="w-full sm:w-auto px-9 py-4 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#E2C383] to-[#C5A059] hover:brightness-110 text-[#0B0E14] font-black text-xs sm:text-sm uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_35px_rgba(197,160,89,0.4)]"
            >
              <ShieldCheck size={18} />
              <span>Approve &amp; License Selection (${activePrice})</span>
            </button>
          </div>
        </div>
      </div>

      {lightboxState.isOpen && (
        <FullScreenLightbox
          images={sceneUrls}
          currentIndex={lightboxState.currentIndex}
          title={`${pitchData.projectTitle || 'Client Pitch'} — 150MP Inspection`}
          mixItemsMeta={scenes}
          onSelectIndex={(idx) => setLightboxState({ isOpen: true, currentIndex: idx })}
          onClose={() => setLightboxState({ isOpen: false, currentIndex: 0 })}
        />
      )}

      <LoginRequiredModal
        isOpen={loginModal.isOpen}
        onClose={() => setLoginModal({ isOpen: false, name: '', price: activePrice })}
        packageName={loginModal.name}
        price={loginModal.price}
        onLoginSuccess={async (u) => {
          setLoginModal({ isOpen: false, name: '', price: activePrice });
          await logPitchApprovalAndOpenCheckout(u);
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
            preselectedCrossSell={checkoutData.preselectedCrossSell}
            crossSellOfferOverride={checkoutData.crossSellOfferOverride}
            quoteItems={checkoutData.quoteItems}
            onClose={() => setCheckoutData((prev) => ({ ...prev, isOpen: false }))}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
// KRAJ FAJLA: src/dodatno/V10ClientPitchPage.jsx