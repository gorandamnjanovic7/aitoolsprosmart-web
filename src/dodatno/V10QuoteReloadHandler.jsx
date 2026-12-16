// ============================================================================
// FAJL: src/dodatno/V10QuoteReloadHandler.jsx
// NAMENA: Globalni handler za ?quote=V10-MIX-XXXX / ?quote=V10-QT-XXXX linkove
//         Učitava tačnu korpu, licencu, +$99 add-on i cenu iz Firestore `v10_b2b_quotes`
// ============================================================================
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  FileText, CheckCircle2, ShieldCheck, X, Download, Sparkles, Clock, AlertTriangle, Crown
} from 'lucide-react';
import {
  loadB2BQuoteByCode,
  generateB2BProFormaQuotePdf,
  getLicenseTierDisplayName
} from './V10B2BConversionEngine';
import { useV10CustomMixVault } from './V10CustomMixVaultDrawer';
import { v8Toast } from '../v8Utils';

export default function V10QuoteReloadHandler({ onOpenCheckout }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { replaceCustomMix } = useV10CustomMixVault();

  const [loading, setLoading] = useState(false);
  const [quote, setQuote] = useState(null);
  const [expired, setExpired] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const code = params.get('quote');
    if (!code) return;

    let active = true;
    setLoading(true);
    setErrorMsg('');

    loadB2BQuoteByCode(code).then((res) => {
      if (!active) return;
      setLoading(false);
      if (!res.ok) {
        setErrorMsg(res.error);
        setQuote(null);
        return;
      }
      setQuote(res.quote);
      setExpired(Boolean(res.expired));
      if (res.quote.quoteType === 'CUSTOM_MIX' && Array.isArray(res.quote.items) && res.quote.items.length > 0) {
        replaceCustomMix(res.quote.items);
      }
    });

    return () => {
      active = false;
    };
  }, [location.search]);

  const handleClose = () => {
    setQuote(null);
    setErrorMsg('');
    const params = new URLSearchParams(location.search);
    if (params.has('quote')) {
      params.delete('quote');
      const nextSearch = params.toString();
      navigate(`${location.pathname}${nextSearch ? `?${nextSearch}` : ''}`, { replace: true });
    }
  };

  const handleProceedCheckout = () => {
    if (!quote) return;
    if (typeof onOpenCheckout === 'function') {
      onOpenCheckout({
        name: quote.productName,
        price: quote.basePrice || quote.totalPrice,
        zipLink: '',
        paketId: quote.paketId || quote.quoteCode,
        licenseTier: quote.licenseTier || 'enterprise',
        preselectedCrossSell: Boolean(quote.crossSellOffer),
        crossSellOfferOverride: quote.crossSellOffer || null,
        quoteCode: quote.quoteCode,
        buyerCompany: quote.buyerCompany || '',
        quoteItems: quote.items || [],
        projectImage: quote.previewUrl || '/v8-secure-blue.webp'
      });
      if (typeof v8Toast !== 'undefined') {
        v8Toast.success(`Loaded Quote ${quote.quoteCode} into Secure Checkout!`);
      }
    }
    handleClose();
  };

  if (!loading && !quote && !errorMsg) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[10000002] bg-[#040812]/88 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 font-sans text-white"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-[2rem] bg-gradient-to-b from-[#0E182B] via-[#0A1220] to-[#070C16] border-2 border-[#C5A059] shadow-[0_30px_100px_rgba(0,0,0,0.95)] overflow-hidden"
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-emerald-400" />

        {loading ? (
          <div className="p-10 text-center">
            <div className="w-10 h-10 border-4 border-[#C5A059]/30 border-t-[#F3E5AB] rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-black uppercase tracking-widest text-[#F3E5AB]">
              Retrieving Saved B2B Pro-Forma Quote...
            </p>
          </div>
        ) : errorMsg ? (
          <div className="p-8 text-center space-y-4">
            <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto" />
            <h3 className="text-lg font-black uppercase tracking-wider">Quote Not Found</h3>
            <p className="text-xs text-slate-300">{errorMsg}</p>
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-3 rounded-xl bg-[#C5A059] text-[#0B111E] font-black text-xs uppercase tracking-widest cursor-pointer"
            >
              Close
            </button>
          </div>
        ) : (
          <div className="p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
                    <CheckCircle2 size={12} /> Saved B2B Quote Restored
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#162238] border border-[#C5A059]/50 text-[#F3E5AB] font-mono text-xs font-black">
                    {quote.quoteCode}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white mt-2">
                  {quote.productName}
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Prepared for <strong className="text-white">{quote.buyerCompany}</strong>
                  {quote.vatId ? ` • VAT/Tax ID: ${quote.vatId}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="p-2 rounded-full bg-white/10 hover:bg-[#C5A059] text-slate-200 hover:text-black cursor-pointer transition"
              >
                <X size={18} />
              </button>
            </div>

            {expired && (
              <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-400/50 text-amber-200 text-xs font-semibold flex items-center gap-2">
                <Clock size={15} className="shrink-0" />
                This quote passed its 14-day validity window, but you may still checkout at current rates or re-issue a fresh PDF quote.
              </div>
            )}

            <div className="rounded-2xl bg-[#070D19] border border-white/10 p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">License Tier</span>
                <span className="font-black text-[#F3E5AB] flex items-center gap-1">
                  <Crown size={13} /> {getLicenseTierDisplayName(quote.licenseTier)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">Included Items</span>
                <span className="font-bold text-white">{quote.itemCount || 1} Verified 150MP + 4K Commercial Asset(s)</span>
              </div>
              {quote.crossSellOffer && (
                <div className="flex items-center justify-between text-emerald-300">
                  <span className="font-bold uppercase text-[10px] tracking-wider flex items-center gap-1">
                    <Sparkles size={12} /> VIP +$99 Add-On Included
                  </span>
                  <span className="font-black">{quote.crossSellOffer.shortTitle || quote.crossSellOffer.title} (+${quote.crossSellOffer.price})</span>
                </div>
              )}
              <div className="pt-2.5 border-t border-white/10 flex items-center justify-between">
                <span className="text-slate-300 font-black uppercase tracking-wider">Total Quote Amount</span>
                <span className="text-2xl font-black text-[#F3E5AB]">${Number(quote.totalPrice || 0).toFixed(2)} USD</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => generateB2BProFormaQuotePdf(quote)}
                className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-[#132038] hover:bg-[#1c3054] text-sky-200 border border-sky-400/40 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download size={15} /> Re-Download Quote PDF
              </button>
              <button
                type="button"
                onClick={handleProceedCheckout}
                className="w-full sm:flex-1 px-6 py-4 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] hover:brightness-110 text-[#0B111E] font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer shadow-lg"
              >
                <ShieldCheck size={16} /> Proceed to Instant Checkout (${Number(quote.totalPrice || 0).toFixed(2)})
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
