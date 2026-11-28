// ============================================================================
// FAJL: src/V10AgencyPassSection.jsx
// NAMENA: B2B Agency Vault Pass (2 Paketa Članarine + Firebase Mesečni Limit Kredita)
// ============================================================================
import React from 'react';
import { Crown, Rocket, CheckCircle2, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

export const AGENCY_PASS_PLANS = [
  {
    id: 'v10_agency_monthly_299',
    badge: 'DESIGN STUDIOS & BOUTIQUE AGENCIES',
    name: 'STUDIO MONTHLY VAULT PASS',
    price: '299.00',
    period: '/ month',
    monthlyLimit: 4,
    isVip: false,
    // Ako u PayPal Business nalogu napraviš automatski Subscription Plan, ovde upiši njegov 'P-...' ID i stavi isMonthly: true.
    // Dok je isMonthly: false, radi ODMAH preko standardnog PayPal/Card checkout-a, Kripta i Payoneer B2B fakture bez dodatnog podešavanja!
    isMonthly: false,
    planId: null,
    valueTag: '$1,200+ Monthly Enterprise Value',
    features: [
      'Unlock any 4 Complete 150MP + 4K + WebP Vaults every month',
      'Valid across both Stock Vault I (/stock) & Vault II (/stock-2)',
      'Full Global Enterprise License included on every download (TV, OOH & Multi-Client)',
      'Priority commercial support & instant private vault access'
    ]
  },
  {
    id: 'v10_agency_quarterly_1290',
    badge: 'MOST POPULAR • CREATIVE DEPARTMENTS & ENTERPRISE',
    name: 'EXECUTIVE QUARTERLY VAULT PASS',
    price: '1290.00',
    period: '/ quarter (3 mos)',
    monthlyLimit: 5,
    isVip: true,
    isMonthly: false,
    planId: null,
    valueTag: '$5,400+ Total Production Value • Save 75%',
    features: [
      'Unlock 5 Complete 150MP + 4K + WebP Vaults per month (15 Enterprise Vaults / quarter)',
      'INCLUDES 1 Bespoke 30-Scene Custom 150MP Vault ($950 value) built to your brief',
      'Full Global Enterprise & Exclusive Buyout Rights for client campaigns',
      'Single corporate card charge, Crypto or Payoneer B2B Quarterly Invoice'
    ]
  }
];

export const getCurrentYearMonthKey = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

// Proverava da li je uplaćena stavka u Firebase-u zapravo jedan od 2 Agency Pass paketa
export const detectAgencyPassFromPaidRecord = (data) => {
  if (!data || data.isPaid !== true) return null;
  const pid = String(data.paketId || '').toLowerCase();
  const pname = String(data.productName || data.zeliPaket || '').toUpperCase();

  if (pid === 'v10_agency_quarterly_1290' || pname.includes('QUARTERLY VAULT PASS')) {
    return { tier: 'quarterly', limit: 5, validDays: 93, label: 'Executive Quarterly Pass' };
  }
  if (pid === 'v10_agency_monthly_299' || pname.includes('MONTHLY VAULT PASS')) {
    return { tier: 'monthly', limit: 4, validDays: 32, label: 'Studio Monthly Pass' };
  }
  return null;
};

// Beleži 1 iskorišćen kredit u Firebase-u za tekući mesec (ako je taj isti paket već skinuo ovog meseca, ne skida mu dupli kredit)
export const consumeAgencyPassCredit = async (uid, paketId, currentPassState) => {
  if (!uid || !paketId || !currentPassState?.active) {
    return { ok: false, reason: 'No active Agency Pass.' };
  }

  const ym = getCurrentYearMonthKey();
  const alreadyDownloadedIds = currentPassState.downloadedIds || [];

  // Ako je već otključao baš ovaj paket u ovom mesecu, puštamo download bez trošenja novog kredita
  if (alreadyDownloadedIds.includes(paketId)) {
    return { ok: true, alreadyUnlocked: true };
  }

  if (alreadyDownloadedIds.length >= currentPassState.limit) {
    return {
      ok: false,
      reason: `Monthly limit reached (${currentPassState.limit}/${currentPassState.limit} vaults used for ${ym}).`
    };
  }

  const updatedList = [...alreadyDownloadedIds, paketId];
  await setDoc(
    doc(db, 'v8_agency_pass_usage', `${uid}_${ym}`),
    {
      uid,
      yearMonth: ym,
      tier: currentPassState.tier,
      limit: currentPassState.limit,
      downloadedIds: updatedList,
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );

  return { ok: true, remaining: currentPassState.limit - updatedList.length };
};

export default function V10AgencyPassSection({ onSelectPass, activePassState = null }) {
  const usedCount = activePassState?.downloadedIds?.length || 0;
  const totalLimit = activePassState?.limit || 0;

  return (
    <div className="w-full max-w-[1400px] mx-auto mb-12 rounded-[2.25rem] bg-gradient-to-b from-[#131926] via-[#0E131D] to-[#121722] border-2 border-[#C5A059]/55 p-6 sm:p-9 shadow-[0_25px_70px_rgba(0,0,0,0.65)] relative overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#F3E5AB] to-transparent" />

      {/* GORNJI NASLOV + STATUS AKO KORISNIK VEĆ IMA AKTIVAN PASS */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-4 mb-8 text-center lg:text-left">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/50 text-[#F3E5AB] text-[10px] font-black uppercase tracking-[0.22em] mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" /> B2B Agency Retainer Membership • Global Enterprise Rights
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase tracking-tight text-[#F7F4EE]">
            Agency All-Access <span className="text-[#F3E5AB]">150MP Vault Pass</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl font-medium">
            Built for design studios, creative directors &amp; marketing teams: replace single-pack approvals with predictable monthly or quarterly Enterprise access across Vault I &amp; Vault II.
          </p>
        </div>

        {activePassState?.active && (
          <div className="px-5 py-3.5 rounded-2xl bg-emerald-950/60 border border-emerald-400/50 text-left shrink-0 shadow-lg">
            <div className="text-[10px] font-black uppercase tracking-widest text-emerald-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> ACTIVE: {activePassState.label}
            </div>
            <div className="text-sm font-black text-white mt-1">
              Monthly Credits Used: <span className="text-[#F3E5AB]">{usedCount} / {totalLimit}</span> Vaults
            </div>
            <div className="text-[10px] text-slate-300 mt-0.5">
              Click &quot;Unlock via Pass&quot; on any package below to download instantly.
            </div>
          </div>
        )}
      </div>

      {/* 2 KARTICE ČLANARINE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {AGENCY_PASS_PLANS.map((plan) => {
          const isVip = plan.isVip;
          return (
            <div
              key={plan.id}
              className={`rounded-3xl p-6 sm:p-8 flex flex-col justify-between relative transition-all duration-300 border ${
                isVip
                  ? 'bg-gradient-to-br from-[#1D1912] via-[#141A28] to-[#0E131E] border-2 border-[#F3E5AB] shadow-[0_18px_50px_rgba(197,160,89,0.22)]'
                  : 'bg-[#0B0E14]/90 border-white/15 hover:border-[#C5A059]/60'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 ${
                      isVip
                        ? 'bg-gradient-to-r from-[#C5A059] to-[#F3E5AB] text-[#0B0E14]'
                        : 'bg-[#182132] text-[#F3E5AB] border border-[#C5A059]/40'
                    }`}
                  >
                    {isVip ? <Crown className="w-3.5 h-3.5" /> : <Rocket className="w-3.5 h-3.5 text-[#C5A059]" />}
                    {plan.badge}
                  </span>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">
                    {plan.valueTag}
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-black uppercase tracking-wide text-[#F7F4EE] mb-2">
                  {plan.name}
                </h3>

                <div className="flex items-baseline gap-2 mb-6 pb-5 border-b border-white/10">
                  <span className="text-4xl sm:text-5xl font-black text-[#F3E5AB]">
                    ${Math.round(parseFloat(plan.price)).toLocaleString('en-US')}
                  </span>
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-400">
                    {plan.period}
                  </span>
                </div>

                <ul className="space-y-3 mb-7">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-[13px] text-slate-200 font-medium leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectPass && onSelectPass(plan)}
                className={`w-full py-4 px-6 rounded-xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg ${
                  isVip
                    ? 'bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] hover:brightness-110 text-[#0B0E14]'
                    : 'bg-[#1A2334] hover:bg-[#C5A059] text-[#F3E5AB] hover:text-[#0B0E14] border border-[#C5A059]/60'
                }`}
              >
                <Zap className="w-4 h-4" />
                {isVip ? 'Activate Quarterly VIP Pass ($1,290)' : 'Activate Studio Monthly Pass ($299)'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}