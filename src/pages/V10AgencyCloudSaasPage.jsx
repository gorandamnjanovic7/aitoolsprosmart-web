// ============================================================================
// FILE: src/pages/V10AgencyCloudSaasPage.jsx
// ROUTE: /cloud-saas (aliases: /agency-cloud-os, /5in1-cloud-saas)
// PURPOSE: Dedicated storefront page for the V10 5-in-1 Agency Cloud OS Suite
// ============================================================================
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Cloud, ShieldCheck, Sparkles } from 'lucide-react';
import { V10SeoHelmet } from '../seo/V10SeoHelmet';
import V10AgencyCloud5in1Section from '../components/V10AgencyCloud5in1Section';

export default function V10AgencyCloudSaasPage({
  openCheckout,
  handleOpenCheckout,
  onOpenCheckout,
}) {
  const checkoutHandler = openCheckout || handleOpenCheckout || onOpenCheckout;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <div className="min-h-screen bg-[#050505] text-white pb-16 overflow-x-hidden">
      <V10SeoHelmet routeKey="/cloud-saas" />

      {/* Compact Executive Sub-Bar */}
      <div className="max-w-7xl 2xl:max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/15 text-xs font-black uppercase tracking-wider text-slate-200 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-amber-300" />
          <span>Back to Main Storefront</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/45 text-[11px] font-black uppercase tracking-wider text-emerald-300">
            <Cloud className="w-3.5 h-3.5" />
            5 Production Vercel Live Demos
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/45 text-[11px] font-black uppercase tracking-wider text-amber-200">
            <ShieldCheck className="w-3.5 h-3.5" />
            100% White-Label Source Code (.ZIP)
          </span>
          <Link
            to="/apps"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-emerald-400 border border-white/15 text-[11px] font-black uppercase tracking-wider text-slate-200 hover:text-slate-950 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Browser Studios Hub</span>
          </Link>
        </div>
      </div>

      {/* Main 5-in-1 Agency Cloud OS Suite Storefront */}
      <V10AgencyCloud5in1Section
        openCheckout={checkoutHandler}
        handleOpenCheckout={checkoutHandler}
        onOpenCheckout={checkoutHandler}
        isHomePreview={false}
      />
    </div>
  );
}
