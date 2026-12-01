// ============================================================================
// FAJL: src/pages/kits/kuce/estateLinks.jsx
// FLOATING 5-PAGE REAL ESTATE SWITCHER (Diamonds <-> Real Estate 01..05)
// ============================================================================
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Building2, ChevronUp } from 'lucide-react';

export const ESTATE_KIT_PAGES = [
  {
    id: 1,
    code: '01',
    name: 'Solis Sky Penthouses',
    subtitle: 'Spatial HUD & Expanding Accordion',
    path: '/solis-sky-penthouses',
    aliases: ['/solis-sky-penthouses', '/real-estate-kit', '/estate-page-1'],
    dot: 'bg-cyan-400',
  },
  {
    id: 2,
    code: '02',
    name: 'Coastal Cliff Estates',
    subtitle: 'Horizontal Smooth-Scroll Showcase',
    path: '/coastal-cliff-estates',
    aliases: ['/coastal-cliff-estates', '/estate-page-2'],
    dot: 'bg-emerald-400',
  },
  {
    id: 3,
    code: '03',
    name: 'Monolith Desert Villas',
    subtitle: 'Split-Screen Clip-Path Studio',
    path: '/monolith-desert-villas',
    aliases: ['/monolith-desert-villas', '/estate-page-3'],
    dot: 'bg-amber-400',
  },
  {
    id: 4,
    code: '04',
    name: 'Nordic Alpine Sanctuaries',
    subtitle: '150MP Material & Zoom Inspector',
    path: '/nordic-alpine-sanctuaries',
    aliases: ['/nordic-alpine-sanctuaries', '/estate-page-4'],
    dot: 'bg-sky-400',
  },
  {
    id: 5,
    code: '05',
    name: 'Sovereign Island Mandates',
    subtitle: 'Ultra-Prime Off-Market Vault',
    path: '/sovereign-island-mandates',
    aliases: ['/sovereign-island-mandates', '/estate-page-5'],
    dot: 'bg-violet-400',
  },
];

export function EstateFloatingNav() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const foundIdx = ESTATE_KIT_PAGES.findIndex((p) =>
    p.aliases.includes(location.pathname)
  );
  const activeIdx = foundIdx >= 0 ? foundIdx : 0;
  const activePage = ESTATE_KIT_PAGES[activeIdx];

  const isFirst = activeIdx === 0;
  const isLast = activeIdx === ESTATE_KIT_PAGES.length - 1;

  const prevRoute = isFirst
    ? '/obsidian-crown-sovereign'
    : ESTATE_KIT_PAGES[activeIdx - 1].path;
  const prevLabel = isFirst
    ? 'Prev Niche: High Jewelry'
    : `Prev: ${ESTATE_KIT_PAGES[activeIdx - 1].name}`;

  const nextRoute = isLast
    ? '/aviation-charter-kit'
    : ESTATE_KIT_PAGES[activeIdx + 1].path;
  const nextLabel = isLast
    ? 'Next Niche: Private Jets'
    : `Next: ${ESTATE_KIT_PAGES[activeIdx + 1].name}`;

  return (
    <>
      <div className="fixed bottom-6 left-6 z-50 hidden sm:block font-['Plus_Jakarta_Sans','Inter',sans-serif]">
        <button
          type="button"
          onClick={() => navigate(prevRoute)}
          className="group flex items-center gap-2.5 rounded-2xl border border-white/15 bg-[#090D16]/85 px-5 py-3 text-xs font-semibold text-white backdrop-blur-2xl shadow-2xl hover:border-cyan-400/50 transition cursor-pointer"
        >
          <ArrowLeft size={14} className="transition group-hover:-translate-x-0.5" />
          <span>{prevLabel}</span>
        </button>
      </div>

      <div className="fixed bottom-6 right-24 z-50 flex flex-col items-end gap-2.5 font-['Plus_Jakarta_Sans','Inter',sans-serif]">
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="w-80 rounded-3xl border border-white/15 bg-[#090D16]/95 p-2.5 backdrop-blur-3xl shadow-2xl"
            >
              <div className="px-3 py-2 flex items-center justify-between text-[11px] font-medium text-white/50">
                <Link
                  to="/obsidian-crown-sovereign"
                  onClick={() => setOpen(false)}
                  className="text-white/75 hover:text-white"
                >
                  ← Diamonds
                </Link>
                <span className="text-cyan-300 font-semibold">Real Estate Vaults</span>
              </div>

              <div className="space-y-1">
                {ESTATE_KIT_PAGES.map((item) => {
                  const isCurrent = item.id === activePage.id;
                  return (
                    <Link
                      key={item.id}
                      to={item.path}
                      onClick={() => setOpen(false)}
                      className={`flex items-center justify-between rounded-2xl px-3.5 py-2.5 transition ${
                        isCurrent
                          ? 'bg-white text-slate-950'
                          : 'text-white/80 hover:bg-white/[0.07]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={`h-2 w-2 rounded-full shrink-0 ${item.dot}`} />
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">{item.name}</div>
                          <div
                            className={`text-[10px] truncate ${
                              isCurrent ? 'text-slate-600' : 'text-white/45'
                            }`}
                          >
                            {item.subtitle}
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold opacity-65 shrink-0">
                        $349
                      </span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-2 rounded-2xl border border-white/15 bg-[#090D16]/85 px-4 py-3 text-xs font-semibold text-white backdrop-blur-2xl hover:border-cyan-400/50 transition cursor-pointer"
          >
            <Building2 size={14} className="text-cyan-400" />
            <span>Estate {activePage.code} / 05</span>
            <ChevronUp size={14} className={`transition ${open ? 'rotate-180' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => navigate(nextRoute)}
            className="group flex items-center gap-2.5 rounded-2xl bg-white px-5 py-3 text-xs font-bold text-slate-950 shadow-[0_0_30px_rgba(56,189,248,0.28)] hover:bg-cyan-300 transition cursor-pointer"
          >
            <span className="hidden sm:inline">{nextLabel}</span>
            <span className="sm:hidden">Next</span>
            <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </>
  );
}