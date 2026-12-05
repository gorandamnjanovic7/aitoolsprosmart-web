// ============================================================================
// FAJL: src/dodatno/V10ColorSpecInspector.jsx
// NAMENA: Automatska ekstrakcija 5 dominantnih HEX boja + CSS/Tailwind kod
//         direktno iz 150MP scene u Lightbox-u (Stock I, Stock II, Mockups)
// ============================================================================
import React, { useState, useEffect } from 'react';
import { Palette, Copy, Check, Code2, Sparkles, Sun } from 'lucide-react';
import { trackV8Action } from '../utils/analytics';

const FALLBACK_PALETTE = [
  { hex: '#0B0E14', role: 'Deep Base', rgb: '11, 14, 20' },
  { hex: '#182234', role: 'Shadow Midtone', rgb: '24, 34, 52' },
  { hex: '#3B4D6B', role: 'Ambient Tone', rgb: '59, 77, 107' },
  { hex: '#C5A059', role: 'Primary Accent', rgb: '197, 160, 89' },
  { hex: '#F3E5AB', role: 'Luminous Highlight', rgb: '243, 229, 171' }
];

const rgbToHex = (r, g, b) =>
  '#' +
  [r, g, b]
    .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();

const colorDistance = (a, b) =>
  Math.sqrt((a.r - b.r) ** 2 + (a.g - b.g) ** 2 + (a.b - b.b) ** 2);

// Brza Canvas kvantizacija u 5 skladnih dizajnerskih uloga (od najtamnije baze do akcenta)
const extractPaletteFromImage = (srcUrl) =>
  new Promise((resolve) => {
    if (!srcUrl || typeof window === 'undefined') {
      resolve({ palette: FALLBACK_PALETTE, avgLuma: 28 });
      return;
    }

    const img = new window.Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const size = 72;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        const buckets = new Map();
        let lumaSum = 0;
        let pixelCount = 0;

        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 180) continue;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          lumaSum += luma;
          pixelCount += 1;

          // Kvantizacija u korake od 24 radi čistih klastera
          const qr = Math.round(r / 24) * 24;
          const qg = Math.round(g / 24) * 24;
          const qb = Math.round(b / 24) * 24;
          const key = `${qr}_${qg}_${qb}`;

          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;

          const existing = buckets.get(key);
          if (existing) {
            existing.count += 1;
            existing.rSum += r;
            existing.gSum += g;
            existing.bSum += b;
          } else {
            buckets.set(key, { count: 1, rSum: r, gSum: g, bSum: b, sat });
          }
        }

        const clusters = Array.from(buckets.values())
          .map((c) => {
            const r = Math.round(c.rSum / c.count);
            const g = Math.round(c.gSum / c.count);
            const b = Math.round(c.bSum / c.count);
            const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            const maxC = Math.max(r, g, b);
            const minC = Math.min(r, g, b);
            const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;
            return { r, g, b, count: c.count, luma, sat };
          })
          .sort((a, b) => b.count * (1 + b.sat * 0.8) - a.count * (1 + a.sat * 0.8));

        const picked = [];
        for (const cand of clusters) {
          if (picked.length >= 5) break;
          if (picked.every((p) => colorDistance(p, cand) > 42)) {
            picked.push(cand);
          }
        }

        // Ako slika ima veoma ujednačene tonove, dopunjujemo manjim pragom razlike
        for (const cand of clusters) {
          if (picked.length >= 5) break;
          if (picked.every((p) => colorDistance(p, cand) > 20)) {
            picked.push(cand);
          }
        }

        if (picked.length < 5) {
          resolve({
            palette: FALLBACK_PALETTE,
            avgLuma: pixelCount > 0 ? Math.round((lumaSum / pixelCount / 255) * 100) : 28
          });
          return;
        }

        // Sortiramo od najtamnijeg ka najsvetlijem da uloge uvek budu logične za UI/CSS
        picked.sort((a, b) => a.luma - b.luma);
        const roles = [
          'Deep Base',
          'Shadow Midtone',
          'Ambient Surface',
          'Primary Accent',
          'Luminous Highlight'
        ];

        const formatted = picked.map((c, idx) => ({
          hex: rgbToHex(c.r, c.g, c.b),
          rgb: `${c.r}, ${c.g}, ${c.b}`,
          luma: Math.round(c.luma),
          role: roles[idx]
        }));

        resolve({
          palette: formatted,
          avgLuma: pixelCount > 0 ? Math.round((lumaSum / pixelCount / 255) * 100) : 32
        });
      } catch {
        resolve({ palette: FALLBACK_PALETTE, avgLuma: 28 });
      }
    };

    img.onerror = () => resolve({ palette: FALLBACK_PALETTE, avgLuma: 28 });
    img.src = srcUrl;
  });

export default function V10ColorSpecInspector({ imageUrl = '', title = '' }) {
  const [palette, setPalette] = useState(FALLBACK_PALETTE);
  const [avgLuma, setAvgLuma] = useState(28);
  const [copiedToken, setCopiedToken] = useState('');

  useEffect(() => {
    let active = true;
    extractPaletteFromImage(imageUrl).then((res) => {
      if (!active) return;
      setPalette(res.palette);
      setAvgLuma(res.avgLuma);
    });
    return () => {
      active = false;
    };
  }, [imageUrl]);

  const cBase = palette[0]?.hex || '#0B0E14';
  const cMid = palette[1]?.hex || '#182234';
  const cSurface = palette[2]?.hex || '#334155';
  const cAccent = palette[3]?.hex || '#C5A059';
  const cHigh = palette[4]?.hex || '#F3E5AB';

  const cssSnippet = `/* V10 Master Palette — ${title || '150MP Commercial Scene'} */
:root {
  --v10-bg-base: ${cBase};
  --v10-bg-mid: ${cMid};
  --v10-surface: ${cSurface};
  --v10-accent: ${cAccent};
  --v10-highlight: ${cHigh};
  --v10-hero-overlay: linear-gradient(90deg, ${cBase}EB 0%, ${cMid}99 48%, transparent 100%);
  --v10-cta-gradient: linear-gradient(135deg, ${cAccent} 0%, ${cHigh} 100%);
}`;

  const tailwindSnippet = `// tailwind.config.js — V10 Scene Palette
colors: {
  v10: {
    base: '${cBase}',
    mid: '${cMid}',
    surface: '${cSurface}',
    accent: '${cAccent}',
    highlight: '${cHigh}',
  }
}`;

  const copyValue = async (val, label) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedToken(label);
      trackV8Action('color_spec_copied', { token: label });
      setTimeout(() => setCopiedToken(''), 2000);
    } catch {
      // ignore
    }
  };

  const lightingMood =
    avgLuma < 26
      ? 'Low-Key Obsidian Mood • Ideal for White/Gold Typography'
      : avgLuma < 52
      ? 'Balanced Architectural Contrast • High Dynamic Range'
      : 'Bright Editorial Key-Light • Ideal for Dark/Obsidian UI';

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="w-full max-w-6xl flex-1 flex flex-col justify-between bg-gradient-to-b from-[#0C1322] via-[#090F1B] to-[#060A12] border-2 border-emerald-400/50 rounded-3xl p-4 sm:p-6 shadow-[0_25px_85px_rgba(0,0,0,0.92)] overflow-hidden min-h-0"
    >
      {/* ZAGLAVLJE */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3.5 border-b border-white/10">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-300">
            <Palette size={13} /> Live Optical Color, Luminance &amp; CSS Token Inspector
          </span>
          <h3 className="text-sm sm:text-xl font-black uppercase tracking-wide text-white mt-0.5">
            Extracted 5-Tone Design System &amp; Matching Web Gradients
          </h3>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0B1424] border border-emerald-400/35 text-xs font-bold text-emerald-200">
          <Sun size={14} className="text-[#F3E5AB] shrink-0" />
          <span>Scene Luminance: {avgLuma}% • {lightingMood}</span>
        </div>
      </div>

      {/* SREDNJI DEO: PREVIEW SLIKE SA UŽIVO PRIMENJENIM GRADIJENTOM + 5 INTERAKTIVNIH HEX KARTICA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 my-3 flex-1 min-h-0 items-stretch">
        {/* Levo: Slika sa živim prikazom izvučenog CTA dugmeta i Hero vinjete */}
        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-white/20 relative bg-black flex flex-col justify-end p-5 min-h-[200px]">
          <img
            src={imageUrl}
            alt="Color Reference Scene"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
          <div
            style={{
              background: `linear-gradient(0deg, ${cBase}F2 0%, ${cMid}99 45%, transparent 100%)`
            }}
            className="pointer-events-none absolute inset-0"
          />
          <div className="relative z-10 text-left">
            <span
              style={{ borderColor: cHigh, color: cHigh, backgroundColor: `${cBase}CC` }}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[9px] font-black uppercase tracking-widest mb-2"
            >
              <Sparkles size={10} /> Live Auto-Harmonized UI Preview
            </span>
            <h4 className="text-base sm:text-lg font-black text-white leading-snug drop-shadow">
              Matched Hero Overlay &amp; Accent Button
            </h4>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span
                style={{
                  background: `linear-gradient(135deg, ${cAccent} 0%, ${cHigh} 100%)`,
                  color: '#090C12'
                }}
                className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg"
              >
                Primary CTA ({cAccent})
              </span>
              <span
                style={{ backgroundColor: `${cBase}D9`, borderColor: `${cHigh}66` }}
                className="px-3 py-2 rounded-xl border text-[10px] font-mono font-bold text-white"
              >
                Base: {cBase}
              </span>
            </div>
          </div>
        </div>

        {/* Desno: 5 velikih uzoraka boja (1 klik kopira HEX) + CSS/Tailwind izvoz */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-3">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {palette.map((sw, idx) => {
              const isCopied = copiedToken === sw.hex;
              return (
                <button
                  key={`${sw.hex}_${idx}`}
                  type="button"
                  onClick={() => copyValue(sw.hex, sw.hex)}
                  className="group rounded-2xl bg-[#0B101B] border border-white/15 hover:border-[#F3E5AB] p-2 text-left transition-all hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between shadow-lg"
                >
                  <div
                    style={{ backgroundColor: sw.hex }}
                    className="w-full h-16 sm:h-20 rounded-xl border border-white/20 shadow-inner mb-2 flex items-end justify-end p-1.5"
                  >
                    <span className="px-1.5 py-0.5 rounded bg-black/70 text-[8px] font-black uppercase text-white flex items-center gap-0.5">
                      {isCopied ? <Check size={9} className="text-emerald-400" /> : <Copy size={9} />}
                      {isCopied ? 'Copied' : 'HEX'}
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-mono font-black text-white">{sw.hex}</div>
                    <div className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400 truncate mt-0.5">
                      {sw.role}
                    </div>
                    <div className="text-[8px] font-mono text-slate-500 mt-0.5">rgb({sw.rgb})</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Prikaz CSS koda + 2 dugmeta za kopiranje (CSS Variables & Tailwind Config) */}
          <div className="rounded-2xl bg-[#070B13] border border-white/15 p-3.5 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#F3E5AB] flex items-center gap-1.5">
                <Code2 size={13} className="text-emerald-400" /> Ready-To-Paste Agency CSS &amp; Tailwind Tokens
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyValue(cssSnippet, 'css')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[10px] uppercase tracking-wider flex items-center gap-1 cursor-pointer shadow"
                >
                  {copiedToken === 'css' ? <Check size={12} /> : <Copy size={12} />}
                  <span>{copiedToken === 'css' ? 'CSS Copied!' : 'Copy CSS Variables'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => copyValue(tailwindSnippet, 'tw')}
                  className="px-3 py-1.5 rounded-lg bg-[#13223B] hover:bg-sky-400 text-sky-200 hover:text-slate-950 border border-sky-400/50 font-black text-[10px] uppercase tracking-wider flex items-center gap-1 cursor-pointer transition"
                >
                  {copiedToken === 'tw' ? <Check size={12} /> : <Code2 size={12} />}
                  <span>{copiedToken === 'tw' ? 'Tailwind Copied!' : 'Copy Tailwind Config'}</span>
                </button>
              </div>
            </div>

            <pre className="text-[10px] sm:text-[11px] font-mono text-emerald-200/90 overflow-x-auto leading-relaxed max-h-28">
              {cssSnippet}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
// KRAJ FAJLA: src/dodatno/V10ColorSpecInspector.jsx