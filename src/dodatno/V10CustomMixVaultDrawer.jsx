// ============================================================================
// FAJL: src/dodatno/V10CustomMixVaultDrawer.jsx
// NAMENA: "Build Your Custom 20-Scene Vault ($349 / $590 / $1,290 Exclusive Buyout)"
//         + B2B Pro-Forma Quote PDF (V10-MIX-XXXX) + Smart +$99 VIP Cross-Sell
//         + Pre-Purchase Specimen IP-Safe Certificate + B2B Client Pitch Link
// ============================================================================
import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Plus, Check, Layers, X, Trash2, Crown, Diamond, MessageCircle,
  Mail, Copy, ChevronUp, Sparkles, ShieldCheck, Share2, ExternalLink, Lock
} from 'lucide-react';
import { db } from '../firebase';
import { collection, addDoc, setDoc, doc, serverTimestamp } from 'firebase/firestore';
import { v8Toast } from '../v8Utils';
import { trackV8Action } from '../utils/analytics';
import V10CorporateQuoteGuideModal from './V10CorporateQuoteGuideModal';
import V10IPClearancePreviewModal from './V10IPClearancePreviewModal';
import {
  EXCLUSIVE_BUYOUT_PRICE,
  VIP_CROSS_SELL_PRICE,
  resolveSmartCrossSellOffer
} from './V10B2BConversionEngine';

export const MAX_MIX_SCENES = 20;
export const MIX_PRICE_STANDARD = '349.00';
export const MIX_PRICE_ENTERPRISE = '590.00';
export const MIX_PRICE_BUYOUT = EXCLUSIVE_BUYOUT_PRICE;

const STORAGE_KEY = 'v10_custom_20_mix_vault_v1';
const SYNC_EVENT = 'v10_custom_mix_vault_sync';
const VENDOR_WHATSAPP_NUMBER = '38164820496';
const VENDOR_EMAIL = 'info@aitoolsprosmart.com';

const readStoredMixItems = () => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeStoredMixItems = (items) => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(SYNC_EVENT));
  } catch (err) {
    console.error('Greška pri čuvanju Custom Mix korpe:', err);
  }
};

export function useV10CustomMixVault() {
  const [mixItems, setMixItems] = useState(() => readStoredMixItems());
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    const handleSync = () => {
      setMixItems(readStoredMixItems());
    };
    window.addEventListener(SYNC_EVENT, handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(SYNC_EVENT, handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const isSceneInMix = (uid) => mixItems.some((item) => item.uid === uid);

  const toggleSceneInMix = (sceneObj) => {
    if (!sceneObj || !sceneObj.uid) return;
    const current = readStoredMixItems();
    const exists = current.some((x) => x.uid === sceneObj.uid);

    if (exists) {
      const filtered = current.filter((x) => x.uid !== sceneObj.uid);
      writeStoredMixItems(filtered);
      if (typeof v8Toast !== 'undefined') {
        v8Toast.success(`Removed from Custom Vault (${filtered.length}/${MAX_MIX_SCENES})`);
      }
      return;
    }

    if (current.length >= MAX_MIX_SCENES) {
      setIsDrawerOpen(true);
      if (typeof v8Toast !== 'undefined') {
        v8Toast.error(`Your Custom 20-Scene Vault is full (${MAX_MIX_SCENES}/${MAX_MIX_SCENES})! Ready for checkout.`);
      }
      return;
    }

    const updated = [...current, { ...sceneObj, addedAt: Date.now() }];
    writeStoredMixItems(updated);

    trackV8Action('custom_mix_scene_added', {
      event_category: 'Custom_20_Mix_Vault',
      store_section: sceneObj.storeSection || 'V10',
      paket_title: sceneObj.paketTitle || '',
      slot_label: sceneObj.slotLabel || '',
      current_count: updated.length
    });

    if (typeof v8Toast !== 'undefined') {
      v8Toast.success(`✨ Added to Custom Vault (${updated.length}/${MAX_MIX_SCENES})`);
    }

    if (updated.length === MAX_MIX_SCENES) {
      setIsDrawerOpen(true);
    }
  };

  const removeSceneFromMix = (uid) => {
    const current = readStoredMixItems();
    writeStoredMixItems(current.filter((x) => x.uid !== uid));
  };

  const clearCustomMix = () => {
    writeStoredMixItems([]);
  };

  const replaceCustomMix = (newScenesArray = []) => {
    const valid = (Array.isArray(newScenesArray) ? newScenesArray : [])
      .filter((x) => x && (x.uid || x.imageUrl))
      .slice(0, MAX_MIX_SCENES)
      .map((x, idx) => ({
        uid: x.uid || `pitch_scene_${idx + 1}_${Date.now()}`,
        storeSection: x.storeSection || 'V10 VAULT',
        paketId: x.paketId || '',
        paketTitle: x.paketTitle || 'Selected Scene',
        volTitle: x.volTitle || '',
        slotLabel: x.slotLabel || `#${idx + 1}`,
        imageUrl: x.imageUrl || '',
        addedAt: Date.now()
      }));
    writeStoredMixItems(valid);
  };

  return {
    mixItems,
    isDrawerOpen,
    setIsDrawerOpen,
    isSceneInMix,
    toggleSceneInMix,
    removeSceneFromMix,
    clearCustomMix,
    replaceCustomMix
  };
}

export function V10ScenePickButton({
  selected = false,
  onToggle,
  compact = false,
  disabled = false,
  className = ''
}) {
  if (disabled) return null;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        if (onToggle) onToggle();
      }}
      title={selected ? 'Remove scene from Custom 20-Scene Vault' : 'Add scene to Custom 20-Scene Vault ($349)'}
      className={`z-30 inline-flex items-center justify-center gap-1 rounded-lg font-black uppercase tracking-wider transition-all cursor-pointer shadow-lg border ${
        compact ? 'px-1.5 py-1 text-[8px]' : 'px-2.5 py-1.5 text-[10px]'
      } ${
        selected
          ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-200 scale-105'
          : 'bg-[#0B0E14]/90 hover:bg-[#C5A059] text-[#F3E5AB] hover:text-[#0B0E14] border-[#C5A059]/60'
      } ${className}`}
    >
      {selected ? (
        <>
          <Check size={compact ? 10 : 12} strokeWidth={3} />
          <span>{compact ? 'Picked' : 'In Mix'}</span>
        </>
      ) : (
        <>
          <Plus size={compact ? 10 : 12} strokeWidth={3} />
          <span>{compact ? 'Mix' : '+ Mix'}</span>
        </>
      )}
    </button>
  );
}

export function V10CustomMixPromoStrip({ mixCount = 0, onOpenDrawer }) {
  return (
    <div className="w-full max-w-[1200px] mx-auto mb-10 rounded-2xl bg-gradient-to-r from-[#0f1726] via-[#172338] to-[#0f1726] border border-[#C5A059]/50 p-4 sm:p-5 shadow-[0_15px_40px_rgba(0,0,0,0.5)] flex flex-col md:flex-row items-center justify-between gap-4">
      <div className="flex items-start sm:items-center gap-3.5 text-center sm:text-left">
        <div className="hidden sm:flex w-11 h-11 rounded-xl bg-[#C5A059]/20 border border-[#C5A059]/50 items-center justify-center shrink-0">
          <Layers className="w-5 h-5 text-[#F3E5AB]" />
        </div>
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-[#F3E5AB]">
            <Sparkles size={12} className="text-[#C5A059]" /> B2B Mix &amp; Match • $1,290 Exclusive Buyout • Official Pro-Forma PDF Quotes
          </div>
          <h3 className="text-sm sm:text-base font-black uppercase tracking-wide text-white mt-0.5">
            Build a Custom 20-Scene 150MP Vault (${MIX_PRICE_STANDARD}), Retire Exclusively ($1,290), or Download a B2B Quote PDF
          </h3>
          <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5">
            Click <strong className="text-[#F3E5AB]">+ Mix</strong> on any cover or thumbnail to pick up to {MAX_MIX_SCENES} scenes, save a 14-day Pro-Forma Quote (<code className="text-cyan-300">V10-MIX-XXXX</code>), or share a live Pitch Link.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenDrawer}
        className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#E2C383] to-[#C5A059] hover:brightness-110 text-[#0B0E14] font-black text-xs uppercase tracking-widest shrink-0 flex items-center gap-2 shadow-lg cursor-pointer"
      >
        <Layers size={15} />
        <span>Open Custom Vault ({mixCount}/{MAX_MIX_SCENES})</span>
      </button>
    </div>
  );
}

export default function V10CustomMixVaultDrawer({
  mixItems = [],
  isOpen = false,
  onOpen,
  onClose,
  onRemoveItem,
  onClearAll,
  currentUserEmail = '',
  onCheckoutCustomMix
}) {
  const [licenseTier, setLicenseTier] = useState('standard');
  const [crossSellSelected, setCrossSellSelected] = useState(false);
  const [clientEmail, setClientEmail] = useState(currentUserEmail || '');
  const [clientNotes, setClientNotes] = useState('');
  const [copied, setCopied] = useState(false);
  const [isSavingOrder, setIsSavingOrder] = useState(false);

  const [showPitchPanel, setShowPitchPanel] = useState(false);
  const [pitchProjectName, setPitchProjectName] = useState('');
  const [pitchAgencyName, setPitchAgencyName] = useState('');
  const [isGeneratingPitch, setIsGeneratingPitch] = useState(false);
  const [generatedPitchUrl, setGeneratedPitchUrl] = useState('');
  const [pitchCopied, setPitchCopied] = useState(false);

  useEffect(() => {
    if (currentUserEmail && !clientEmail) {
      setClientEmail(currentUserEmail);
    }
  }, [currentUserEmail, clientEmail]);

  const count = mixItems.length;
  const basePrice =
    licenseTier === 'buyout'
      ? MIX_PRICE_BUYOUT
      : licenseTier === 'enterprise'
      ? MIX_PRICE_ENTERPRISE
      : MIX_PRICE_STANDARD;

  const smartCrossSell = useMemo(
    () =>
      resolveSmartCrossSellOffer({
        scenes: mixItems,
        productName: `Custom ${count}-Scene 150MP Mix Vault`
      }),
    [mixItems, count]
  );

  const activeTotalNum =
    Number(basePrice) + (crossSellSelected && smartCrossSell ? Number(smartCrossSell.price || VIP_CROSS_SELL_PRICE) : 0);
  const activePrice = activeTotalNum.toFixed(2);
  const progressPct = Math.min(100, Math.round((count / MAX_MIX_SCENES) * 100));

  const mixCode = useMemo(() => {
    if (count === 0) return 'V10-MIX-0000';
    const raw = mixItems.map((i) => i.uid).join('|') + `|${licenseTier}`;
    let hash = 0;
    for (let i = 0; i < raw.length; i += 1) {
      hash = (hash << 5) - hash + raw.charCodeAt(i);
      hash |= 0;
    }
    const hex = Math.abs(hash).toString(16).toUpperCase().slice(0, 4).padStart(4, '0');
    return `V10-MIX-${hex}`;
  }, [mixItems, count, licenseTier]);

  const buildMixManifestText = () => {
    const licName =
      licenseTier === 'buyout'
        ? `EXCLUSIVE MARKET BUYOUT — RETIRED FROM STORE ($${MIX_PRICE_BUYOUT})`
        : licenseTier === 'enterprise'
        ? `GLOBAL ENTERPRISE LICENSE ($${MIX_PRICE_ENTERPRISE})`
        : `STANDARD COMMERCIAL LICENSE ($${MIX_PRICE_STANDARD})`;

    const lines = [
      `VISIONARY V10 — CUSTOM ${MAX_MIX_SCENES}-SCENE MIX VAULT [${mixCode}]`,
      `====================================================`,
      `• Selected Scenes: ${count} / ${MAX_MIX_SCENES} (150MP Master + 4K UHD + WebP)`,
      `• License Tier: ${licName}`,
      crossSellSelected && smartCrossSell
        ? `• VIP Bundle Add-On (+$${VIP_CROSS_SELL_PRICE}): ${smartCrossSell.title}`
        : null,
      `• Total USD: $${activePrice}`,
      clientEmail.trim() ? `• Client Email: ${clientEmail.trim()}` : null,
      clientNotes.trim() ? `• Agency Notes: ${clientNotes.trim()}` : null,
      `----------------------------------------------------`,
      `SELECTED SCENES MANIFEST:`
    ].filter(Boolean);

    mixItems.forEach((item, idx) => {
      lines.push(
        `${String(idx + 1).padStart(2, '0')}. [${item.storeSection || 'V10'}] ${item.paketTitle || 'Package'}${
          item.volTitle ? ` (${item.volTitle})` : ''
        } — Slot: ${item.slotLabel || 'COVER'}`
      );
    });

    return lines.join('\n');
  };

  const recordMixManifestInFirestore = async (channel = 'checkout') => {
    try {
      await addDoc(collection(db, 'v8_b2b_sample_leads'), {
        leadType: 'CUSTOM_20_SCENE_MIX_VAULT',
        dispatchChannel: channel,
        mixCode,
        email: (clientEmail || currentUserEmail || 'pending_checkout_client').trim().toLowerCase(),
        notes: clientNotes.trim(),
        licenseTier,
        basePrice,
        crossSellOffer: crossSellSelected && smartCrossSell ? smartCrossSell : null,
        price: activePrice,
        sceneCount: count,
        scenes: mixItems.map((item, idx) => ({
          order: idx + 1,
          uid: item.uid || '',
          storeSection: item.storeSection || 'V10',
          paketId: item.paketId || '',
          paketTitle: item.paketTitle || '',
          volTitle: item.volTitle || '',
          slotLabel: item.slotLabel || 'COVER',
          imageUrl: item.imageUrl || ''
        })),
        manifestText: buildMixManifestText(),
        createdAt: serverTimestamp()
      });
    } catch (err) {
      console.error('Firestore mix log warning:', err);
    }
  };

  const handleGenerateClientPitchLink = async () => {
    if (count === 0) return;
    setIsGeneratingPitch(true);
    try {
      const randSlug = Math.random().toString(36).substring(2, 7);
      const pitchId = `v10-${mixCode.split('-').pop().toLowerCase()}-${randSlug}`;
      const projectTitle = pitchProjectName.trim() || 'Executive Campaign Moodboard';
      const agencyLabel = pitchAgencyName.trim() || 'Creative Direction Team';

      await setDoc(doc(db, 'v8_client_pitch_decks', pitchId), {
        pitchId,
        mixCode,
        projectTitle,
        agencyName: agencyLabel,
        creatorEmail: (clientEmail || currentUserEmail || '').trim().toLowerCase(),
        notes: clientNotes.trim(),
        recommendedLicense: licenseTier,
        priceStandard: MIX_PRICE_STANDARD,
        priceEnterprise: MIX_PRICE_ENTERPRISE,
        priceBuyout: MIX_PRICE_BUYOUT,
        sceneCount: count,
        scenes: mixItems.map((item, idx) => ({
          order: idx + 1,
          uid: item.uid || `scene_${idx + 1}`,
          storeSection: item.storeSection || 'V10 VAULT',
          paketId: item.paketId || '',
          paketTitle: item.paketTitle || 'Commercial Scene',
          volTitle: item.volTitle || '',
          slotLabel: item.slotLabel || `#${idx + 1}`,
          imageUrl: item.imageUrl || ''
        })),
        createdAt: serverTimestamp()
      });

      const origin = typeof window !== 'undefined' ? window.location.origin : 'https://aitoolsprosmart.com';
      const url = `${origin}/pitch/${pitchId}`;
      setGeneratedPitchUrl(url);

      try {
        await navigator.clipboard.writeText(url);
        setPitchCopied(true);
        setTimeout(() => setPitchCopied(false), 2600);
      } catch { /* ignore */ }

      trackV8Action('client_pitch_link_generated', {
        event_category: 'B2B_Pitch_Deck',
        pitch_id: pitchId,
        scene_count: count
      });

      if (typeof v8Toast !== 'undefined') {
        v8Toast.success('🔗 Client Pitch Link generated & copied to clipboard!');
      }
    } catch (err) {
      console.error('Pitch Deck save error:', err);
      if (typeof v8Toast !== 'undefined') {
        v8Toast.error('Could not save Pitch Link — check Firebase rules for v8_client_pitch_decks.');
      }
    } finally {
      setIsGeneratingPitch(false);
    }
  };

  const handleProceedToCheckout = async () => {
    if (count === 0) {
      if (typeof v8Toast !== 'undefined') {
        v8Toast.error('Select at least 1 scene using the "+ Mix" button on any card first!');
      }
      return;
    }

    setIsSavingOrder(true);
    await recordMixManifestInFirestore('checkout');
    setIsSavingOrder(false);

    const compactSceneSummary = mixItems
      .slice(0, 6)
      .map((x) => `${x.paketTitle?.slice(0, 18) || 'Pkg'}[${x.slotLabel}]`)
      .join(', ');

    const buyoutSuffix = licenseTier === 'buyout' ? ' — [EXCLUSIVE MARKET BUYOUT — RETIRED]' : '';
    const customPaketPayload = {
      id: `v10_custom_mix_${mixCode.toLowerCase()}`,
      nazivEn: `CUSTOM ${count}-SCENE 150MP MIX VAULT [${mixCode}]${buyoutSuffix}`,
      volume: `${count}/${MAX_MIX_SCENES} HAND-PICKED SCENES (${compactSceneSummary}${count > 6 ? '...' : ''})`,
      cena: basePrice,
      cenaEnterprise: MIX_PRICE_ENTERPRISE,
      cenaBuyout: MIX_PRICE_BUYOUT,
      previewUrl: mixItems[0]?.imageUrl || '/v8-secure-blue.webp',
      isFree: false,
      mixCode,
      scenes: mixItems,
      preselectedCrossSell: crossSellSelected,
      crossSellOfferOverride: smartCrossSell
    };

    if (onClose) onClose();
    if (onCheckoutCustomMix) {
      // Pass basePrice so V8SecureCheckout cleanly applies the preselected +$99 cross-sell without double-counting
      onCheckoutCustomMix(customPaketPayload, licenseTier, basePrice);
    }
  };

  const handleSendWhatsApp = async () => {
    if (count === 0) return;
    await recordMixManifestInFirestore('whatsapp');
    const text = buildMixManifestText();
    window.open(`https://wa.me/${VENDOR_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleSendEmail = async () => {
    if (count === 0) return;
    await recordMixManifestInFirestore('email');
    const subject = `[${mixCode}] Custom ${count}-Scene 150MP Vault Order ($${activePrice})`;
    const body = buildMixManifestText();
    window.location.href = `mailto:${VENDOR_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleCopyManifest = async () => {
    if (count === 0) return;
    try {
      await navigator.clipboard.writeText(buildMixManifestText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch { /* ignore */ }
  };

  return (
    <>
      {count > 0 && !isOpen && createPortal(
        <div className="fixed bottom-4 inset-x-0 z-[99990] px-3 sm:px-6 pointer-events-none flex justify-center">
          <div className="pointer-events-auto w-full max-w-4xl rounded-2xl bg-[#0B0E14]/95 backdrop-blur-2xl border-2 border-[#C5A059] shadow-[0_20px_60px_rgba(0,0,0,0.9),0_0_30px_rgba(197,160,89,0.28)] p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 text-white">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex -space-x-2 overflow-hidden shrink-0">
                {mixItems.slice(-4).map((it) => (
                  <img key={it.uid} src={it.imageUrl} alt={it.slotLabel} className="w-10 h-10 rounded-lg object-cover border-2 border-[#C5A059] bg-black" />
                ))}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#F3E5AB]">
                    Custom Vault: {count} / {MAX_MIX_SCENES} Scenes
                  </span>
                  <span className="hidden sm:inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                    {mixCode}
                  </span>
                </div>
                <div className="w-40 sm:w-56 h-1.5 bg-white/10 rounded-full overflow-hidden mt-1.5">
                  <div style={{ width: `${progressPct}%` }} className="h-full bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-emerald-400 transition-all duration-300" />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => { setShowPitchPanel(true); if (onOpen) onOpen(); }}
                className="px-3.5 py-2.5 rounded-xl bg-[#0B162C] hover:bg-sky-400 text-sky-200 hover:text-slate-950 border border-sky-400/60 font-black text-[10px] sm:text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition"
              >
                <Share2 size={14} />
                <span className="hidden sm:inline">Share Client Pitch</span>
              </button>

              <button
                type="button"
                onClick={onOpen}
                className="px-4 sm:px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#E2C383] to-[#C5A059] hover:brightness-110 text-[#0B0E14] font-black text-[11px] sm:text-xs uppercase tracking-widest flex items-center gap-1.5 cursor-pointer shadow-lg"
              >
                <ChevronUp size={15} strokeWidth={2.8} />
                <span>Review &amp; Checkout (${activePrice})</span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {isOpen && createPortal(
        <div className="fixed inset-0 z-[999999] bg-[#06090f]/92 backdrop-blur-xl flex items-center justify-center p-3 sm:p-6 font-sans text-white" onClick={onClose}>
          <div className="w-full max-w-5xl bg-[#111722] border-2 border-[#C5A059]/60 rounded-3xl shadow-[0_25px_90px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col max-h-[92vh]" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 sm:px-7 py-4 bg-[#0b0f17] border-b border-white/10 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-3 py-1 rounded-full bg-gradient-to-r from-[#C5A059] to-[#E2C383] text-[#0B0E14] text-[10px] font-black uppercase tracking-widest">
                    Mix &amp; Match Vault
                  </span>
                  <span className="text-xs font-mono font-bold text-cyan-300 bg-cyan-500/10 border border-cyan-400/30 px-2.5 py-0.5 rounded">
                    {mixCode}
                  </span>
                </div>
                <h3 className="text-base sm:text-xl font-black uppercase tracking-tight text-white mt-1">
                  Your Custom 150MP + 4K Selection ({count} / {MAX_MIX_SCENES} Scenes)
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {count > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowPitchPanel((p) => !p)}
                    className={`px-3.5 py-2 rounded-xl border text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition ${
                      showPitchPanel
                        ? 'bg-sky-400 text-slate-950 border-sky-200 shadow-[0_0_20px_rgba(56,189,248,0.4)]'
                        : 'bg-[#0B162C] hover:bg-sky-500 text-sky-200 hover:text-slate-950 border-sky-400/50'
                    }`}
                  >
                    <Share2 size={13} /> Client Pitch Link
                  </button>
                )}
                {count > 0 && (
                  <button type="button" onClick={onClearAll} className="px-3 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer transition">
                    <Trash2 size={13} /> Clear All
                  </button>
                )}
                <button type="button" onClick={onClose} className="p-2.5 rounded-full bg-slate-800 hover:bg-[#C5A059] text-slate-300 hover:text-[#0B0E14] transition cursor-pointer">
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-5">
              {count === 0 ? (
                <div className="text-center py-14 bg-[#0b0f17] rounded-2xl border border-dashed border-white/15 p-6">
                  <Layers className="w-12 h-12 text-[#C5A059] mx-auto mb-3" />
                  <h4 className="text-base sm:text-lg font-black uppercase tracking-wider text-white">
                    Your Custom 20-Scene Vault Is Currently Empty
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto mt-2 leading-relaxed">
                    Close this window and click <strong className="text-[#F3E5AB]">+ Mix</strong> on any Mockup or Stock thumbnail across Stock Vault I &amp; II to build your own {MAX_MIX_SCENES}-scene bundle for <strong className="text-[#F3E5AB]">${MIX_PRICE_STANDARD}</strong> — or share a live Client Pitch Link for approval!
                  </p>
                  <button type="button" onClick={onClose} className="mt-5 px-6 py-3 rounded-xl bg-[#C5A059] hover:bg-[#D4AF37] text-[#0B0E14] font-black text-xs uppercase tracking-widest cursor-pointer">
                    Start Picking Scenes
                  </button>
                </div>
              ) : (
                <>
                  {/* CLIENT PITCH DECK / MOODBOARD LINK */}
                  <div className="rounded-2xl bg-gradient-to-r from-[#0C1B36] via-[#0F2447] to-[#0C1B36] border-2 border-sky-400/55 p-4 sm:p-5 shadow-[0_12px_35px_rgba(0,0,0,0.5)]">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-cyan-300">
                          <Share2 size={12} /> Agency Pitch &amp; Client Approval Tool (Free)
                        </span>
                        <h4 className="text-sm sm:text-base font-black uppercase tracking-wide text-white mt-0.5">
                          Need Client Sign-Off Before Buying? Generate a Branded Pitch Deck Link
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowPitchPanel((prev) => !prev)}
                        className="px-4 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-black text-[11px] uppercase tracking-wider cursor-pointer shrink-0"
                      >
                        {showPitchPanel ? 'Hide Pitch Builder' : 'Create Client Link →'}
                      </button>
                    </div>

                    {showPitchPanel && (
                      <div className="mt-4 pt-4 border-t border-sky-400/25 space-y-3.5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-[10px] font-black uppercase tracking-widest text-sky-200 block mb-1">
                              Client / Campaign Title
                            </label>
                            <input
                              type="text"
                              value={pitchProjectName}
                              onChange={(e) => setPitchProjectName(e.target.value)}
                              placeholder="E.g. Solis Penthouses Q4 Brand Launch"
                              className="w-full bg-[#071122] border border-sky-400/40 focus:border-cyan-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-white outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-black uppercase tracking-widest text-sky-200 block mb-1">
                              Prepared By (Your Studio / Agency Name)
                            </label>
                            <input
                              type="text"
                              value={pitchAgencyName}
                              onChange={(e) => setPitchAgencyName(e.target.value)}
                              placeholder="E.g. Apex Creative Studio London"
                              className="w-full bg-[#071122] border border-sky-400/40 focus:border-cyan-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-white outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            disabled={isGeneratingPitch}
                            onClick={handleGenerateClientPitchLink}
                            className="px-5 py-3 rounded-xl bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-400 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-widest flex items-center gap-2 cursor-pointer shadow-lg"
                          >
                            <Share2 size={14} />
                            <span>{isGeneratingPitch ? 'Creating Pitch Link...' : `Generate Live Link (${count} Scenes)`}</span>
                          </button>
                          <span className="text-[11px] text-sky-100/80">
                            Client sees a presentation board with 3x/5x 150MP Loupe &amp; one-click license approval.
                          </span>
                        </div>

                        {generatedPitchUrl && (
                          <div className="p-3.5 rounded-xl bg-[#060E1C] border border-emerald-400/50 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                            <input
                              type="text"
                              readOnly
                              value={generatedPitchUrl}
                              className="flex-1 bg-transparent text-xs font-mono font-bold text-emerald-300 outline-none truncate"
                            />
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={async () => {
                                  await navigator.clipboard.writeText(generatedPitchUrl);
                                  setPitchCopied(true);
                                  setTimeout(() => setPitchCopied(false), 2200);
                                }}
                                className="px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[10px] uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                              >
                                <Copy size={12} /> {pitchCopied ? 'Copied!' : 'Copy Link'}
                              </button>
                              <a
                                href={generatedPitchUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-2 rounded-lg bg-sky-500/20 hover:bg-sky-400 text-sky-200 hover:text-slate-950 border border-sky-400/40 font-black text-[10px] uppercase tracking-wider flex items-center gap-1 transition"
                              >
                                <ExternalLink size={12} /> Open Board
                              </a>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 20-SCENE GRID */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                    {Array.from({ length: MAX_MIX_SCENES }).map((_, idx) => {
                      const item = mixItems[idx];
                      if (!item) {
                        return (
                          <div key={`empty_${idx}`} onClick={onClose} className="aspect-[16/11] rounded-xl border border-dashed border-white/15 bg-[#0b0f17]/60 hover:border-[#C5A059]/50 flex flex-col items-center justify-center p-2 text-center cursor-pointer transition">
                            <Plus size={16} className="text-slate-500 mb-1" />
                            <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">Slot {idx + 1} Open</span>
                          </div>
                        );
                      }
                      return (
                        <div key={item.uid} className="rounded-xl overflow-hidden bg-[#0b0f17] border border-[#C5A059]/50 flex flex-col relative group shadow-md">
                          <div className="relative aspect-[16/10] bg-black overflow-hidden">
                            <img src={item.imageUrl} alt={item.paketTitle} className="w-full h-full object-cover" />
                            <span className="absolute top-1.5 left-1.5 bg-black/85 text-[#F3E5AB] border border-[#C5A059]/40 text-[8px] font-black uppercase px-1.5 py-0.5 rounded">{item.slotLabel}</span>
                            <button type="button" onClick={() => onRemoveItem && onRemoveItem(item.uid)} className="absolute top-1.5 right-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-full p-1 cursor-pointer shadow" title="Remove scene">
                              <X size={11} strokeWidth={3} />
                            </button>
                          </div>
                          <div className="p-2 flex-1 flex flex-col justify-between">
                            <span className="text-[8px] font-black uppercase tracking-widest text-[#C5A059] truncate">{item.storeSection || 'V10 VAULT'}</span>
                            <span title={item.paketTitle} className="text-[10px] font-bold text-white truncate mt-0.5">{item.paketTitle}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* AUTOMATED B2B PRO-FORMA QUOTE GENERATOR (PDF + SAVED CART CODE V10-MIX-XXXX) */}
                  <V10CorporateQuoteGuideModal
                    scenes={mixItems}
                    mixCode={mixCode}
                    isMix={true}
                    defaultEmail={clientEmail || currentUserEmail}
                    defaultTier={licenseTier}
                    priceStandard={MIX_PRICE_STANDARD}
                    priceEnterprise={MIX_PRICE_ENTERPRISE}
                    priceBuyout={MIX_PRICE_BUYOUT}
                    crossSellOffer={smartCrossSell}
                    crossSellSelected={crossSellSelected}
                    previewUrl={mixItems[0]?.imageUrl || '/v8-secure-blue.webp'}
                    buttonLabel="Download Official B2B Quote (PDF)"
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#0b0f17] border border-white/10 rounded-2xl p-4">
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#F3E5AB] block mb-1.5">Delivery Work Email (For Custom ZIP Link)</label>
                      <input type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} placeholder="director@agency.com" className="w-full bg-[#111722] border border-white/15 focus:border-[#C5A059] rounded-xl px-3.5 py-2.5 text-xs font-semibold text-white outline-none" />
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-300 block mb-1.5">Optional Project / Aspect Ratio Note</label>
                      <input type="text" value={clientNotes} onChange={(e) => setClientNotes(e.target.value)} placeholder="E.g. Priority delivery for OOH presentation..." className="w-full bg-[#111722] border border-white/15 focus:border-[#C5A059] rounded-xl px-3.5 py-2.5 text-xs font-semibold text-white outline-none" />
                    </div>
                  </div>

                  {/* 3-TIER LICENSE SELECTOR + IP-SAFE CERTIFICATE SPECIMEN PREVIEW */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-black uppercase tracking-widest text-[#F3E5AB]">
                        Select Commercial License Tier (3 Tiers):
                      </span>
                      <V10IPClearancePreviewModal
                        productName={`Custom ${count}-Scene 150MP Mix Vault [${mixCode}]`}
                        licenseTier={licenseTier}
                        assetIds={mixItems.map((x) => x.uid)}
                        compact
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <button type="button" onClick={() => setLicenseTier('standard')} className={`p-4 rounded-2xl border-2 text-left transition cursor-pointer ${licenseTier === 'standard' ? 'bg-[#182235] border-[#C5A059] shadow-[0_0_20px_rgba(197,160,89,0.2)]' : 'bg-[#0b0f17] border-white/10 opacity-80 hover:opacity-100'}`}>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-1.5"><Diamond size={14} className="text-[#C5A059]" /> Standard Mix</span>
                          <span className="text-lg font-black text-[#F3E5AB]">${MIX_PRICE_STANDARD}</span>
                        </div>
                        <p className="text-[11px] text-slate-300 mt-1.5">Up to {MAX_MIX_SCENES} scenes in 150MP + 4K + WebP • 1 Client / 1 Project (Print ≤5K)</p>
                      </button>

                      <button type="button" onClick={() => setLicenseTier('enterprise')} className={`p-4 rounded-2xl border-2 text-left transition cursor-pointer ${licenseTier === 'enterprise' ? 'bg-gradient-to-br from-[#231E15] to-[#171E2E] border-[#F3E5AB] shadow-[0_0_25px_rgba(197,160,89,0.28)]' : 'bg-[#0b0f17] border-white/10 opacity-80 hover:opacity-100'}`}>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black uppercase tracking-wider text-[#F3E5AB] flex items-center gap-1.5"><Crown size={14} className="text-[#C5A059]" /> Global Enterprise</span>
                          <span className="text-lg font-black text-[#F3E5AB]">${MIX_PRICE_ENTERPRISE}</span>
                        </div>
                        <p className="text-[11px] text-slate-200 mt-1.5">Unlimited Multi-Client Agency Rights • OOH Billboards, Packaging &amp; Broadcast TV</p>
                      </button>

                      <button type="button" onClick={() => setLicenseTier('buyout')} className={`p-4 rounded-2xl border-2 text-left transition cursor-pointer relative overflow-hidden ${licenseTier === 'buyout' ? 'bg-gradient-to-br from-[#3A280A] via-[#261A09] to-[#141008] border-amber-300 shadow-[0_0_30px_rgba(245,158,11,0.38)]' : 'bg-[#120F09] border-amber-500/40 hover:border-amber-300'}`}>
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5"><Lock size={13} className="text-amber-400" /> Exclusive Buyout</span>
                          <span className="text-lg font-black text-amber-300">$1,290</span>
                        </div>
                        <p className="text-[11px] text-amber-100/90 mt-1.5 font-semibold">Full Exclusive Commercial Buyout — Immediately Retires Asset/Bundle From Public Store</p>
                      </button>
                    </div>
                  </div>

                  {/* SMART ONE-CLICK VIP CROSS-SELL ("ORDER BUMP" +$99) DIRECTLY ABOVE CHECKOUT CTA */}
                  {smartCrossSell && (
                    <label
                      className={`block p-4 rounded-2xl border-2 transition cursor-pointer select-none ${
                        crossSellSelected
                          ? 'bg-gradient-to-r from-emerald-950/70 via-[#0F2420] to-emerald-950/70 border-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.28)]'
                          : 'bg-[#0C1524] border-dashed border-amber-400/75 hover:border-emerald-400/80'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={crossSellSelected}
                          onChange={(e) => setCrossSellSelected(e.target.checked)}
                          className="mt-1 w-4 h-4 accent-emerald-400 rounded cursor-pointer shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#F3E5AB]">
                              <Sparkles size={13} className="text-amber-400 shrink-0" />
                              {smartCrossSell.badge}
                            </span>
                            <span className="text-xs font-black text-emerald-300">
                              +${VIP_CROSS_SELL_PRICE} <span className="line-through text-slate-400 font-semibold text-[10px]">${smartCrossSell.regularPrice}</span>
                            </span>
                          </div>
                          <div className="text-xs sm:text-sm font-black text-white mt-0.5">
                            {smartCrossSell.title}
                          </div>
                          <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                            {smartCrossSell.description} Both Google Drive .ZIP packages unlock together on settlement.
                          </p>
                        </div>
                      </div>
                    </label>
                  )}
                </>
              )}
            </div>

            {count > 0 && (
              <div className="px-5 sm:px-7 py-4 bg-[#0b0f17] border-t border-white/10 flex flex-col lg:flex-row items-center justify-between gap-3">
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                  <button type="button" onClick={handleSendWhatsApp} className="px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[10px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow">
                    <MessageCircle size={14} /> WhatsApp
                  </button>
                  <button type="button" onClick={handleSendEmail} className="px-3.5 py-2.5 rounded-xl bg-[#182234] hover:bg-cyan-400 text-cyan-300 hover:text-slate-950 border border-cyan-400/40 font-black text-[10px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition">
                    <Mail size={14} /> Email
                  </button>
                  <button type="button" onClick={handleCopyManifest} className="px-3 py-2.5 rounded-xl bg-[#151c28] hover:bg-slate-700 text-slate-200 border border-white/10 font-bold text-[10px] uppercase tracking-wider flex items-center gap-1 cursor-pointer transition">
                    <Copy size={13} className="text-[#C5A059]" /> {copied ? 'Copied!' : 'Copy List'}
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isSavingOrder}
                  onClick={handleProceedToCheckout}
                  className="w-full lg:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#E2C383] to-[#C5A059] hover:brightness-110 text-[#0B0E14] font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(197,160,89,0.35)] cursor-pointer"
                >
                  <ShieldCheck size={16} />
                  <span>{isSavingOrder ? 'Preparing Vault...' : `Checkout Custom ${count}-Scene Vault ($${activePrice})`}</span>
                </button>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
// KRAJ FAJLA: src/dodatno/V10CustomMixVaultDrawer.jsx
