// ============================================================================
// FILE: src/components/V10CloudSaasEdgeTab.jsx
// PURPOSE: Fixed far-right screen edge pill-tab ("5-in-1 Cloud SaaS · NEW $549")
//          Docked flush to the right edge so it never overlaps page content,
//          top navbar, SmartScrollButton, or Aria Concierge at bottom-right.
// ============================================================================
import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Cloud, ChevronRight, ChevronLeft } from 'lucide-react';
import { trackQuickLaunchClick } from '../utils/v10Analytics';

export default function V10CloudSaasEdgeTab() {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const isOnCloudSaas =
    location.pathname === '/cloud-saas' ||
    location.pathname === '/agency-cloud-os' ||
    location.pathname === '/5in1-cloud-saas';

  const handleOpenCloudSaas = () => {
    trackQuickLaunchClick({
      source: 'far_right_edge_pill_tab',
      label: '5-in-1 Cloud SaaS ($549)',
      destination: '/cloud-saas',
      category: 'agency_cloud_5in1_nav',
    });

    if (isOnCloudSaas) {
      const target = document.getElementById('v10-agency-cloud-saas');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    navigate('/cloud-saas');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (collapsed) {
    return (
      <div className="fixed right-0 top-[44%] -translate-y-1/2 z-[9980] pointer-events-auto">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          aria-label="Expand 5-in-1 Cloud SaaS quick tab"
          data-testid="v10-edge-tab-expand"
          className="flex items-center gap-1 pl-2 pr-1.5 py-2.5 rounded-l-2xl bg-[#0A0F1A]/95 backdrop-blur-xl border-2 border-r-0 border-amber-400/80 text-amber-200 hover:bg-amber-400 hover:text-slate-950 shadow-[0_8px_28px_rgba(245,158,11,0.35)] transition-all cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
          </span>
        </button>
      </div>
    );
  }

  return (
    <div
      data-testid="v10-cloud-saas-edge-tab"
      className="fixed right-0 sm:right-2.5 top-[44%] -translate-y-1/2 z-[9980] flex items-center pointer-events-auto"
    >
      <div
        className={`group flex items-center rounded-l-2xl sm:rounded-full border-2 border-r-0 sm:border-r-2 backdrop-blur-2xl transition-all duration-300 shadow-[0_14px_42px_rgba(0,0,0,0.85),0_0_26px_rgba(245,158,11,0.35)] ${
          isOnCloudSaas
            ? 'bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-300 border-white text-slate-950'
            : 'bg-gradient-to-r from-[#111522]/95 via-[#0E1821]/95 to-[#17130A]/95 border-amber-400/85 hover:border-amber-300 text-white'
        }`}
      >
        <button
          type="button"
          onClick={handleOpenCloudSaas}
          className="flex items-center gap-2 pl-3 pr-2.5 py-2.5 cursor-pointer text-left"
        >
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
          </span>

          <Cloud
            className={`w-4 h-4 shrink-0 ${
              isOnCloudSaas ? 'text-slate-950' : 'text-amber-300 group-hover:scale-110 transition-transform'
            }`}
          />

          <div className="flex flex-col leading-none">
            <span
              className={`text-[10.5px] sm:text-[11px] font-black uppercase tracking-wider whitespace-nowrap ${
                isOnCloudSaas ? 'text-slate-950' : 'text-white'
              }`}
            >
              5-in-1 Cloud SaaS
            </span>
            <span
              className={`hidden sm:inline-block text-[9px] font-extrabold uppercase tracking-widest mt-0.5 whitespace-nowrap ${
                isOnCloudSaas ? 'text-slate-800' : 'text-emerald-300'
              }`}
            >
              White-Label OS
            </span>
          </div>

          <span
            className={`ml-0.5 px-2 py-0.5 rounded-full text-[9.5px] font-black uppercase tracking-wider shrink-0 ${
              isOnCloudSaas
                ? 'bg-slate-950 text-amber-300'
                : 'bg-gradient-to-r from-amber-300 to-emerald-300 text-slate-950'
            }`}
          >
            NEW · $549
          </span>
        </button>

        <button
          type="button"
          onClick={() => setCollapsed(true)}
          aria-label="Minimize 5-in-1 Cloud SaaS edge tab"
          title="Minimize tab"
          className={`pr-2 pl-1 py-2.5 border-l transition-colors cursor-pointer ${
            isOnCloudSaas
              ? 'border-slate-950/15 text-slate-800 hover:text-slate-950'
              : 'border-white/10 text-slate-400 hover:text-amber-300'
          }`}
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
