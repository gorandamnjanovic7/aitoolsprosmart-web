// ============================================================================
// FAJL: src/hide/UniqueKeywords.jsx
// RUTA / NAMENA: /goran-unique (4. Skriveni Trezor — #121722 Antigravity + Dvostruki Okvir 3x1 Grid)
// ============================================================================
import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Copy,
  Check,
  Search,
  Maximize2,
  X,
  Sparkles,
  Layers,
  Zap,
  Flame
} from 'lucide-react';
import { useHiddenNativeCursor } from './useHiddenNativeCursor';

export const HIDDEN_UNIQUE_VAULT_ROUTE = '/goran-unique';

// ============================================================================
// BAZA BOKSOVA (SLIKE IZ public/unique + TEKST IZNAD SLIKE ZA 1-KLIK KOPIRANJE)
// ============================================================================
// eslint-disable-next-line react-refresh/only-export-components
export const UNIQUE_KEYWORD_ITEMS = [
  {
    id: 1,
    code: 'UNIQUE #001',
    text: 'uncompressed RAW 16bit ACEScg image',
    image: '/unique/unique_1.webp',
    fallbackJpg: '/unique/unique_1.jpg'
  },
  {
    id: 2,
    code: 'UNIQUE #002',
    text: 'hyper-detailed IMAX film still',
    image: '/unique/unique_2.webp',
    fallbackJpg: '/unique/unique_2.jpg'
  },
  {
    id: 3,
    code: 'UNIQUE #003',
    text: 'lost film archive still, ultra-photoreal',
    image: '/unique/unique_3.webp',
    fallbackJpg: '/unique/unique_3.png'
    }
];

const FALLBACK_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
    <rect width="800" height="500" fill="#121722"/>
    <rect x="24" y="24" width="752" height="452" rx="18" fill="none" stroke="#f59e0b" stroke-opacity="0.35" stroke-width="1.5" stroke-dasharray="10 8"/>
    <text x="400" y="242" text-anchor="middle" fill="#cbd5e1" font-family="monospace" font-size="18">DODAJ SLIKU U public/unique/</text>
    <text x="400" y="274" text-anchor="middle" fill="#fbbf24" font-family="monospace" font-size="13">unique_1.webp</text>
  </svg>`
)}`;

// ============================================================================
// ZERO-G ANTIGRAVITY POLJE ČESTICA (REAGUJE NA KURSOR MIŠA)
// ============================================================================
function AntigravityCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const mouse = { x: -9999, y: -9999 };
    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);

    const count = Math.min(80, Math.floor(window.innerWidth / 18));
    const particles = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: -0.22 - Math.random() * 0.55,
      r: 1.1 + Math.random() * 2.1,
      isGold: i % 2 === 0,
      alpha: 0.3 + Math.random() * 0.5
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 145 && dist > 0.1) {
          const force = (145 - dist) / 145;
          p.vx += (dx / dist) * force * 0.38;
          p.vy += (dy / dist) * force * 0.38;
        }

        p.vx *= 0.96;
        p.vy = p.vy * 0.96 + -0.34 * 0.04;
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -12) {
          p.y = canvas.height + 12;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -12) p.x = canvas.width + 12;
        if (p.x > canvas.width + 12) p.x = -12;

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const ldx = p.x - p2.x;
          const ldy = p.y - p2.y;
          const ldist = Math.sqrt(ldx * ldx + ldy * ldy);
          if (ldist < 110) {
            ctx.beginPath();
            ctx.strokeStyle = p.isGold
              ? `rgba(245, 158, 11, ${(1 - ldist / 110) * 0.14})`
              : `rgba(56, 189, 248, ${(1 - ldist / 110) * 0.14})`;
            ctx.lineWidth = 0.75;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.isGold
          ? `rgba(251, 191, 36, ${p.alpha})`
          : `rgba(56, 189, 248, ${p.alpha})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 opacity-85" />;
}

export default function UniqueKeywords() {
  useHiddenNativeCursor();
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [lightboxItem, setLightboxItem] = useState(null);

  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return UNIQUE_KEYWORD_ITEMS;
    return UNIQUE_KEYWORD_ITEMS.filter(
      (item) =>
        item.text.toLowerCase().includes(q) ||
        (item.code && item.code.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const handleCopy = (text, id) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text);
    } else {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1650);
  };

  return (
    <div className="min-h-screen bg-[#080b11] text-slate-100 relative overflow-hidden selection:bg-amber-400/30 selection:text-amber-200">
      <style>{`
        @keyframes uqFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }
        @keyframes uqSpinCW {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes uqSpinCCW {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        .uq-levitate {
          animation: uqFloat 4.6s ease-in-out infinite;
        }
        .uq-spin-cw {
          animation: uqSpinCW 14s linear infinite;
        }
        .uq-spin-ccw {
          animation: uqSpinCCW 9s linear infinite;
        }
      `}</style>

      {/* ANTIGRAVITY POZADINSKE ČESTICE + AMBIJENTALNI SJAJ */}
      <AntigravityCanvas />
      <div className="pointer-events-none fixed -top-36 left-1/4 w-[520px] h-[520px] rounded-full bg-amber-500/10 blur-[145px]" />
      <div className="pointer-events-none fixed bottom-0 right-1/5 w-[500px] h-[500px] rounded-full bg-cyan-500/10 blur-[145px]" />

      {/* GLAVNI #121722 OKVIR STRANICE SA DVOSTRUKOM IVICOM */}
      <div className="relative z-10 max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-10 py-8 md:py-12">
        <div className="rounded-[30px] p-[5px] bg-[#0b0f17]/90 border border-amber-400/30 shadow-[0_30px_100px_rgba(0,0,0,0.85)]">
          <div className="rounded-[25px] bg-[#121722]/95 backdrop-blur-xl border border-slate-700/75 p-6 sm:p-8 md:p-10 space-y-9">
            {/* =============================================================== */}
            {/* HEADER + LEBDEĆI ANTIGRAVITY REAKTOR + NAVIGACIJA               */}
            {/* =============================================================== */}
            <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 pb-8 border-b border-slate-800/90">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#182030] border border-amber-400/45 text-amber-300 text-[11px] font-extrabold tracking-[0.18em] uppercase">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                    VAULT #4 • {HIDDEN_UNIQUE_VAULT_ROUTE}
                  </span>

                  <a
                    href="/goran"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0c1018] hover:bg-slate-800 border border-cyan-500/35 text-cyan-300 text-[11px] font-bold uppercase tracking-wider transition"
                  >
                    <Layers className="w-3 h-3" />
                    /GORAN
                  </a>
                  <a
                    href="/goran-exif"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0c1018] hover:bg-slate-800 border border-amber-400/40 text-amber-300 text-[11px] font-bold uppercase tracking-wider transition"
                  >
                    <Zap className="w-3 h-3" />
                    /GORAN-EXIF
                  </a>
                  <a
                    href="/goran-meta"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0c1018] hover:bg-slate-800 border border-orange-400/45 text-orange-300 text-[11px] font-bold uppercase tracking-wider transition"
                  >
                    <Flame className="w-3 h-3" />
                    /GORAN-META
                  </a>
                  <a
                    href="/goran-loader"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 hover:bg-cyan-400 hover:text-slate-950 border border-cyan-400/55 text-cyan-200 text-[11px] font-bold uppercase tracking-wider transition"
                  >
                    <Sparkles className="w-3 h-3" />
                    /GORAN-LOADER (350)
                  </a>
                </div>

                <h1 className="text-2xl sm:text-4xl md:text-[40px] font-black uppercase tracking-tight text-white leading-tight">
                  UNIQUE KEYWORDS{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-400 to-cyan-300">
                    ANTIGRAVITY VAULT
                  </span>
                </h1>

                <p className="text-xs sm:text-sm text-slate-300/85 max-w-2xl">
                  Klikni bilo gde na tekst iznad slike ili na dugme{' '}
                  <strong className="text-amber-300">KOPIRAJ</strong> za instant kopiranje okidača, a
                  klikom na sliku otvaraš puni pregled.
                </p>
              </div>

              {/* DESNO: LEBDEĆI ZERO-G ORB + PRETRAGA */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <div className="uq-levitate flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-[#0c1018] border border-amber-400/35 shadow-[0_12px_35px_rgba(245,158,11,0.14)] shrink-0">
                  <div className="relative w-11 h-11 flex items-center justify-center shrink-0">
                    <div className="absolute inset-0 rounded-full border-2 border-dashed border-amber-400/70 uq-spin-cw" />
                    <div className="absolute inset-1.5 rounded-full border border-cyan-400/70 uq-spin-ccw" />
                    <Sparkles className="w-4 h-4 text-amber-300" />
                  </div>
                  <div className="text-xs">
                    <div className="text-[10px] font-mono uppercase tracking-widest text-amber-300 font-bold">
                      ZERO-G GRID 3×1
                    </div>
                    <div className="text-white font-extrabold">
                      {UNIQUE_KEYWORD_ITEMS.length} Aktivnih Boksova
                    </div>
                  </div>
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Pretraži ključne reči..."
                    className="w-full rounded-2xl bg-[#0b0f17] border border-slate-700/90 focus:border-amber-400 focus:outline-none pl-10 pr-9 py-3.5 text-xs sm:text-sm text-white placeholder:text-slate-500"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </header>

            {/* =============================================================== */}
            {/* GLAVNI 3x1 GRID — BOKSOVI SA DVOSTRUKIM OKVIROM (#121722)       */}
            {/* =============================================================== */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredItems.map((item, idx) => {
                const isCopied = copiedId === item.id;
                return (
                  /* SPOLJAŠNJI OKVIR #1 (ZLATNO-CIJAN DVOSTRUKA ŠKOLJKA + ANTIGRAVITY HOVER) */
                  <article
                    key={item.id}
                    className="group relative rounded-[24px] p-[5px] bg-gradient-to-br from-amber-400/45 via-slate-700/45 to-cyan-400/45 shadow-[0_18px_50px_rgba(0,0,0,0.65)] hover:shadow-[0_22px_60px_rgba(245,158,11,0.22)] hover:-translate-y-1.5 transition-all duration-300"
                  >
                    {/* UNUTRAŠNJI OKVIR #2 (#121722 POVRŠINA SA SOPSTVENIM UNUTRAŠNJIM RUBOM) */}
                    <div className="h-full flex flex-col justify-between rounded-[19px] bg-[#121722] border border-amber-200/20 overflow-hidden">
                      {/* GORNJA ZONA: KLIKABILNI TEKST IZNAD SLIKE */}
                      <div className="p-5 flex flex-col gap-3.5 border-b border-slate-800/90">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-[#192131] border border-amber-400/40 font-mono text-[11px] font-black tracking-wider text-amber-300 uppercase">
                            {item.code || `#${String(idx + 1).padStart(3, '0')}`}
                          </span>

                          <button
                            type="button"
                            onClick={() => handleCopy(item.text, item.id)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                              isCopied
                                ? 'bg-emerald-400 text-slate-950 border-emerald-200 shadow-[0_0_20px_rgba(52,211,153,0.55)]'
                                : 'bg-gradient-to-r from-amber-400 to-amber-500 hover:brightness-110 text-slate-950 border-amber-300 shadow-[0_0_18px_rgba(245,158,11,0.25)]'
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                                <span>KOPIRANO ✓</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 stroke-[2.4]" />
                                <span>KOPIRAJ</span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* DVOSTRUKO UOKVIRENO POLJE SA TEKSTOM (1-KLIK KOPIRANJE) */}
                        <button
                          type="button"
                          onClick={() => handleCopy(item.text, item.id)}
                          title="Klikni za instant kopiranje teksta"
                          className={`w-full text-left rounded-xl p-[3px] transition-all cursor-pointer ${
                            isCopied
                              ? 'bg-emerald-400/60'
                              : 'bg-slate-800/90 hover:bg-amber-400/50'
                          }`}
                        >
                          <div className="rounded-[9px] bg-[#0b0f17] border border-slate-700/80 px-4 py-3.5 font-mono text-[13px] sm:text-sm font-bold leading-relaxed text-amber-100 select-all">
                            {isCopied ? '✓ KOPIRANO U CLIPBOARD!' : item.text}
                          </div>
                        </button>
                      </div>

                      {/* DONJA ZONA: SLIKA IZ public/unique SA UNUTRAŠNJIM OKVIROM */}
                      <div className="p-3 bg-[#0d111a]">
                        <div
                          onClick={() => setLightboxItem(item)}
                          className="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-slate-700/80 group-hover:border-amber-400/50 bg-[#070a0f] cursor-zoom-in transition-colors"
                        >
                          <img
                            src={item.image}
                            alt={item.text}
                            loading="lazy"
                            onError={(e) => {
                              if (
                                item.fallbackJpg &&
                                !e.currentTarget.src.endsWith(item.fallbackJpg)
                              ) {
                                e.currentTarget.src = item.fallbackJpg;
                              } else {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = FALLBACK_SVG;
                              }
                            }}
                            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                          />

                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080b11]/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#121722]/90 border border-amber-400/40 text-[10px] font-mono font-bold uppercase tracking-wider text-amber-200 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Maximize2 className="w-3.5 h-3.5" />
                            Uvećaj
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* FULLSCREEN LIGHTBOX MODAL ZA UVEĆANJE SLIKE I BRZO KOPIRANJE        */}
      {/* =================================================================== */}
      {lightboxItem && (
        <div
          onClick={() => setLightboxItem(null)}
          className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-xl p-4 sm:p-8 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl w-full rounded-[24px] p-[4px] bg-gradient-to-r from-amber-400/60 via-slate-700 to-cyan-400/60 shadow-2xl"
          >
            <div className="rounded-[20px] bg-[#121722] border border-slate-700 overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs sm:text-sm font-mono font-bold text-amber-200 select-all">
                  {lightboxItem.text}
                </p>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(lightboxItem.text, lightboxItem.id)}
                    className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black uppercase tracking-wider cursor-pointer"
                  >
                    {copiedId === lightboxItem.id ? 'KOPIRANO ✓' : 'KOPIRAJ TEKST'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxItem(null)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="bg-[#070a0f] max-h-[78vh] flex items-center justify-center p-2">
                <img
                  src={lightboxItem.image}
                  alt={lightboxItem.text}
                  onError={(e) => {
                    if (
                      lightboxItem.fallbackJpg &&
                      !e.currentTarget.src.endsWith(lightboxItem.fallbackJpg)
                    ) {
                      e.currentTarget.src = lightboxItem.fallbackJpg;
                    } else {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = FALLBACK_SVG;
                    }
                  }}
                  className="max-h-[75vh] w-auto object-contain rounded-lg"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}