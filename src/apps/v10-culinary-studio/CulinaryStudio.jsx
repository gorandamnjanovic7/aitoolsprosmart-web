import React, { useCallback, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowDown, ArrowUp, CheckCircle2, Crown, Download, FileText, FolderOpen,
  Globe, Image as ImageIcon, Palette, Plus, Printer, QrCode, Save, Smartphone,
  Trash2, Upload, Utensils, Wine
} from 'lucide-react';
import {
  ALLERGENS,
  BUILTIN_DISH_PHOTOS,
  CULINARY_PALETTES,
  LANGUAGES,
  UI_STRINGS,
  VENUE_PRESETS,
} from './menuPresets';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import { V10AssetPicker, V10StockMasterBadge } from '../shared/V10AssetLibrary';

const CULINARY_CATALOG_GROUPS = [
  { id: 'culinary', label: 'Michelin Culinary', keys: ['culinary'] },
  { id: 'hospitalityWalls', label: 'Hospitality', keys: ['hospitalityWalls'] },
  { id: 'yachtsAndJets', label: 'Yachts & Jets', keys: ['yachtsAndJets'] },
  { id: 'architecture', label: 'Estates & Venues', keys: ['architecture'] },
];

export default function CulinaryStudio({ isProUnlocked, openLicenseModal }) {
  const projectInputRef = useRef(null);
  const dishPhotoInputRef = useRef(null);
  const crestInputRef = useRef(null);
  const qrWrapperRef = useRef(null);

  const [menu, setMenu] = useState(() => structuredClone(VENUE_PRESETS.michelin));
  const [lang, setLang] = useState('en');
  const [viewMode, setViewMode] = useState('print'); // 'print' | 'mobile'
  const [selectedCourseId, setSelectedCourseId] = useState('c-1');
  const [exportingPdf, setExportingPdf] = useState(false);
  const [toast, setToast] = useState('');

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3400);
  }, []);

  const palette = CULINARY_PALETTES[menu.palette] || CULINARY_PALETTES.ivory;
  const strings = UI_STRINGS[lang] || UI_STRINGS.en;
  const selectedCourse = menu.courses.find((c) => c.id === selectedCourseId) || menu.courses[0];

  const getCourseCopy = (course, l = lang) => {
    return course.i18n?.[l] || course.i18n?.en || { title: '', desc: '' };
  };

  const updateCourse = (id, patch) => {
    setMenu((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const updateCourseLangField = (id, field, value) => {
    setMenu((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => {
        if (c.id !== id) return c;
        const curLangObj = c.i18n?.[lang] || { title: '', desc: '' };
        return {
          ...c,
          i18n: {
            ...c.i18n,
            [lang]: { ...curLangObj, [field]: value },
          },
        };
      }),
    }));
  };

  const toggleAllergen = (id, code) => {
    setMenu((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => {
        if (c.id !== id) return c;
        const exists = c.allergens.includes(code);
        return {
          ...c,
          allergens: exists ? c.allergens.filter((a) => a !== code) : [...c.allergens, code],
        };
      }),
    }));
  };

  const addCourse = () => {
    const num = menu.courses.length + 1;
    const newCourse = {
      id: `c-${Date.now()}`,
      courseTag: `${num} · SIGNATURE COURSE`,
      photo: BUILTIN_DISH_PHOTOS[(num - 1) % BUILTIN_DISH_PHOTOS.length].url,
      wine: 'Sommelier Reserve Vintage Pairing',
      allergens: ['GF'],
      i18n: {
        en: { title: 'New Seasonal Tasting Creation', desc: 'Describe key artisanal ingredients, provenance, and culinary finish.' },
        fr: { title: 'Nouvelle Création de Saison', desc: 'Décrivez les ingrédients d’exception et la finition du Chef.' },
        it: { title: 'Nuova Creazione Stagionale', desc: 'Descrivi gli ingredienti artigianali e il tocco dello Chef.' },
        de: { title: 'Neue Saisonale Kreation', desc: 'Beschreiben Sie erlesene Zutaten und die Handschrift des Küchenchefs.' },
        es: { title: 'Nueva Creación de Temporada', desc: 'Describe los ingredientes artesanales y el acabado del Chef.' },
        sr: { title: 'Nova Sezonska Kreacija', desc: 'Opišite vrhunske sastojke, poreklo i završnicu šefa kuhinje.' },
      },
    };
    setMenu((prev) => ({ ...prev, courses: [...prev.courses, newCourse] }));
    setSelectedCourseId(newCourse.id);
  };

  const moveCourse = (index, dir) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= menu.courses.length) return;
    const copy = [...menu.courses];
    [copy[index], copy[nextIdx]] = [copy[nextIdx], copy[index]];
    setMenu((prev) => ({ ...prev, courses: copy }));
  };

  const deleteCourse = (id) => {
    setMenu((prev) => ({ ...prev, courses: prev.courses.filter((c) => c.id !== id) }));
  };

  const handleUploadDishPhoto = (file) => {
    if (!file || !selectedCourse) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateCourse(selectedCourse.id, { photo: String(reader.result || '') });
      notify(`Uploaded dish photo for ${getCourseCopy(selectedCourse).title}`);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadCrest = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setMenu((m) => ({ ...m, coverCrest: String(reader.result || '') }));
      notify('Custom venue crest / logo uploaded.');
    };
    reader.readAsDataURL(file);
  };

  const handleExportVectorPdf = async () => {
    if (exportingPdf) return;
    setExportingPdf(true);
    try {
      const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: palette.bg });
      const titleFont = menu.typography === 'sans' ? 'F2' : 'F4';

      const drawFrame = () => {
        pdf.rect(24, 24, 547.28, 793.89, { stroke: palette.accent, lineWidth: 1.2 });
        pdf.rect(30, 30, 535.28, 781.89, { stroke: palette.border, lineWidth: 0.6 });
      };
      drawFrame();

      pdf.text(menu.stars, 297.6, 58, { size: 8.5, font: 'F2', color: palette.accent, align: 'center' });
      pdf.text(menu.venueName, 297.6, 86, { size: 24, font: titleFont, color: palette.ink, align: 'center' });
      pdf.text(menu.subtitle, 297.6, 104, { size: 10, font: 'F3', color: palette.muted, align: 'center' });
      pdf.line(180, 118, 415, 118, { stroke: palette.accent, lineWidth: 1 });
      pdf.text(
        `${strings.tastingMenu.toUpperCase()}  |  ${menu.currency}${menu.menuPrice} ${strings.perGuest}  |  ${strings.pairingAddOn}: +${menu.currency}${menu.pairingPrice}`,
        297.6,
        136,
        { size: 8.5, font: 'F2', color: palette.accent, align: 'center' }
      );

      let y = 166;
      const cardStep = menu.density === 'compact' ? 114 : menu.density === 'spacious' ? 142 : 128;
      for (const course of menu.courses) {
        if (y > 680) {
          pdf.addPage(palette.bg);
          drawFrame();
          y = 66;
        }
        const copy = getCourseCopy(course, lang);
        const jpeg = course.photo ? await imageUrlToPdfJpeg(course.photo, 440, 320, 0.85) : null;

        pdf.rect(48, y - 10, 499, cardStep - 12, { fill: palette.card, stroke: palette.border, lineWidth: 0.7 });

        let textX = 64;
        if (jpeg) {
          pdf.addJpegImage(jpeg, 58, y - 2, 108, cardStep - 28);
          textX = 180;
        }

        pdf.text(course.courseTag, textX, y + 10, { size: 8, font: 'F2', color: palette.accent });
        pdf.text(copy.title, textX, y + 27, { size: 12, font: titleFont, color: palette.ink });
        pdf.paragraph(copy.desc, textX, y + 43, { size: 9, leading: 12, maxChars: jpeg ? 54 : 74, font: 'F1', color: palette.muted });

        if (course.wine) {
          pdf.text(`${strings.sommelierPairing}: ${course.wine}`, textX, y + cardStep - 44, { size: 8.2, font: 'F3', color: palette.accent });
        }
        if (course.allergens?.length) {
          pdf.text(`Badges: [${course.allergens.join(' · ')}]`, textX, y + cardStep - 30, { size: 7.5, font: 'F2', color: palette.muted });
        }
        y += cardStep;
      }

      pdf.line(48, 768, 547, 768, { stroke: palette.border, lineWidth: 0.7 });
      pdf.text(
        `${strings.executiveChef}: ${menu.chefName}   •   ${strings.headSommelier}: ${menu.sommelierName}`,
        297.6,
        784,
        { size: 8.5, font: 'F2', color: palette.ink, align: 'center' }
      );
      pdf.text(strings.serviceNote, 297.6, 798, { size: 7.2, font: 'F1', color: palette.muted, align: 'center' });
      if (!isProUnlocked) {
        pdf.text('V10 CULINARY STUDIO · DEMO PREVIEW', 297.6, 811, { size: 7, font: 'F2', color: palette.accent, align: 'center' });
      }

      const blob = pdf.buildBlob();
      const slug = menu.venueName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'tasting-menu';
      triggerDownload(blob, `${slug}-${lang.toUpperCase()}-print-vector.pdf`);
      notify(`Exported print-ready vector PDF (${lang.toUpperCase()} · ${palette.name}).`);
    } catch {
      notify('Could not build PDF.');
    } finally {
      setExportingPdf(false);
    }
  };

  const handleDownloadQrSvg = () => {
    const svg = qrWrapperRef.current?.querySelector('svg');
    if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    triggerDownload(new Blob([xml], { type: 'image/svg+xml' }), `${menu.venueName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-qr.svg`);
    notify('Downloaded vector QR code (.SVG).');
  };

  const handleSaveJson = () => {
    const blob = new Blob([JSON.stringify({ schema: 'v10-culinary-studio/1.0', menu, lang }, null, 2)], { type: 'application/json' });
    triggerDownload(blob, `v10-culinary-menu-${Date.now()}.json`);
    notify('Menu saved as .JSON archive.');
  };

  const handleLoadJson = async (file) => {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.schema !== 'v10-culinary-studio/1.0') throw new Error();
      if (data.menu) {
        setMenu(data.menu);
        setSelectedCourseId(data.menu.courses?.[0]?.id || '');
      }
      if (data.lang) setLang(data.lang);
      notify('Menu project restored from .JSON.');
    } catch {
      notify('Invalid Culinary Studio .JSON file.');
    }
  };

  const densityPad = menu.density === 'compact' ? 'p-3 gap-3' : menu.density === 'spacious' ? 'p-6 gap-5' : 'p-4 gap-4';
  const headingFont = menu.typography === 'sans' ? 'font-sans tracking-tight' : 'font-serif';

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0 max-w-full overflow-x-hidden bg-[#080a0f]">
      {/* Left Rail — 5 Hospitality Templates, Venue, Palette, Courses */}
      <aside className="w-full lg:w-72 xl:w-80 shrink-0 min-w-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0c0f16] p-4 flex flex-col gap-3.5 overflow-y-auto overflow-x-hidden print:hidden">
        <div className="min-w-0">
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5 mb-2">
            <Utensils className="w-3.5 h-3.5 shrink-0" />
            5 Hospitality Templates
          </div>
          <select
            value={Object.keys(VENUE_PRESETS).find((k) => VENUE_PRESETS[k].venueName === menu.venueName) || 'michelin'}
            onChange={(e) => {
              const p = structuredClone(VENUE_PRESETS[e.target.value]);
              if (!p) return;
              setMenu(p);
              setSelectedCourseId(p.courses[0]?.id || '');
              notify(`Loaded template: ${p.label}`);
            }}
            className="w-full rounded-xl bg-black/60 border border-white/15 px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-400"
          >
            {Object.entries(VENUE_PRESETS).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </div>

        {/* Venue Details & Multi-Currency */}
        <div className="space-y-2 border-t border-white/10 pt-3 text-xs min-w-0">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={menu.venueName}
              onChange={(e) => setMenu((m) => ({ ...m, venueName: e.target.value }))}
              placeholder="Venue Name"
              className="flex-1 min-w-0 rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-xs font-bold text-white"
            />
            <button
              type="button"
              onClick={() => crestInputRef.current?.click()}
              title="Upload Custom Venue Crest / Logo"
              className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-[10px] font-bold text-amber-300 shrink-0 cursor-pointer"
            >
              Crest
            </button>
            <input ref={crestInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadCrest(e.target.files?.[0])} />
          </div>
          <input
            type="text"
            value={menu.subtitle}
            onChange={(e) => setMenu((m) => ({ ...m, subtitle: e.target.value }))}
            placeholder="Location & Subtitle"
            className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-xs text-zinc-200"
          />
          <div className="grid grid-cols-3 gap-1.5">
            <select
              value={menu.currency}
              onChange={(e) => setMenu((m) => ({ ...m, currency: e.target.value }))}
              className="rounded-lg bg-black/60 border border-white/15 px-1.5 py-1.5 text-xs text-white"
            >
              <option value="€">€ EUR</option>
              <option value="$">$ USD</option>
              <option value="£">£ GBP</option>
              <option value="CHF ">CHF</option>
              <option value="AED ">AED</option>
            </select>
            <input type="number" value={menu.menuPrice} onChange={(e) => setMenu((m) => ({ ...m, menuPrice: parseInt(e.target.value, 10) || 0 }))} title="Tasting Menu Price" className="rounded-lg bg-black/60 border border-white/15 px-2 py-1.5 text-xs text-white min-w-0" />
            <input type="number" value={menu.pairingPrice} onChange={(e) => setMenu((m) => ({ ...m, pairingPrice: parseInt(e.target.value, 10) || 0 }))} title="Wine Pairing Add-on" className="rounded-lg bg-black/60 border border-white/15 px-2 py-1.5 text-xs text-amber-300 min-w-0" />
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <input type="text" value={menu.chefName} onChange={(e) => setMenu((m) => ({ ...m, chefName: e.target.value }))} placeholder="Executive Chef" className="rounded-lg bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-zinc-200 min-w-0" />
            <input type="text" value={menu.sommelierName} onChange={(e) => setMenu((m) => ({ ...m, sommelierName: e.target.value }))} placeholder="Head Sommelier" className="rounded-lg bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-zinc-200 min-w-0" />
          </div>
        </div>

        {/* 3 Luxury Palettes + Density & Typography */}
        <div className="border-t border-white/10 pt-3 space-y-2.5 min-w-0">
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 shrink-0" />
            Palette, Density & Typography
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {Object.values(CULINARY_PALETTES).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setMenu((m) => ({ ...m, palette: p.id }))}
                className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                  menu.palette === p.id ? 'border-amber-400 ring-1 ring-amber-400' : 'border-white/10 opacity-80 hover:opacity-100'
                }`}
                style={{ backgroundColor: p.bg, color: p.ink }}
              >
                <span className="block w-3 h-3 rounded-full mx-auto mb-1" style={{ backgroundColor: p.accent }} />
                <span className="text-[9px] font-black block leading-tight truncate">{p.name}</span>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[10px]">
            <select value={menu.density || 'editorial'} onChange={(e) => setMenu((m) => ({ ...m, density: e.target.value }))} className="rounded-lg bg-black/60 border border-white/15 px-2 py-1.5 text-white">
              <option value="spacious">Density: Spacious</option>
              <option value="editorial">Density: Editorial</option>
              <option value="compact">Density: Compact</option>
            </select>
            <select value={menu.typography || 'serif'} onChange={(e) => setMenu((m) => ({ ...m, typography: e.target.value }))} className="rounded-lg bg-black/60 border border-white/15 px-2 py-1.5 text-white">
              <option value="serif">Type: Classic Serif</option>
              <option value="sans">Type: Modern Sans</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-[11px] text-zinc-300 cursor-pointer">
            <input type="checkbox" checked={menu.showQrTent !== false} onChange={(e) => setMenu((m) => ({ ...m, showQrTent: e.target.checked }))} className="accent-amber-400" />
            <span>Show Tabletop QR Tent on Menu</span>
          </label>
        </div>

        {/* Courses List */}
        <div className="border-t border-white/10 pt-3 flex-1 flex flex-col min-h-0 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
              Courses ({menu.courses.length})
            </span>
            <button type="button" onClick={addCourse} className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-black text-[10px] font-black uppercase cursor-pointer">
              <Plus className="w-3 h-3" /> Add
            </button>
          </div>

          <div className="space-y-1.5 overflow-y-auto pr-1 min-h-[120px]">
            {menu.courses.map((course, idx) => (
              <div
                key={course.id}
                onClick={() => setSelectedCourseId(course.id)}
                className={`flex items-center gap-2 p-2 rounded-xl border cursor-pointer transition-all min-w-0 ${
                  selectedCourse?.id === course.id
                    ? 'bg-amber-500/15 border-amber-400/60 text-white'
                    : 'bg-white/[0.02] border-white/10 text-zinc-300 hover:bg-white/[0.05]'
                }`}
              >
                <img src={course.photo} alt="" className="w-9 h-9 rounded-lg object-cover shrink-0 border border-white/10" />
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-black text-amber-300 truncate">{course.courseTag}</div>
                  <div className="text-[11px] font-bold truncate">{getCourseCopy(course).title}</div>
                </div>
                <div className="flex flex-col gap-0.5 shrink-0">
                  <button type="button" onClick={(e) => { e.stopPropagation(); moveCourse(idx, -1); }} className="text-zinc-500 hover:text-white cursor-pointer"><ArrowUp className="w-3 h-3" /></button>
                  <button type="button" onClick={(e) => { e.stopPropagation(); moveCourse(idx, 1); }} className="text-zinc-500 hover:text-white cursor-pointer"><ArrowDown className="w-3 h-3" /></button>
                </div>
                <button type="button" onClick={(e) => { e.stopPropagation(); deleteCourse(course.id); }} className="text-zinc-500 hover:text-red-400 p-1 cursor-pointer shrink-0">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-white/10 pt-3 grid grid-cols-2 gap-2">
          <button type="button" onClick={handleSaveJson} className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer">
            <Save className="w-3.5 h-3.5 text-amber-400" /> Save .JSON
          </button>
          <button type="button" onClick={() => projectInputRef.current?.click()} className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer">
            <FolderOpen className="w-3.5 h-3.5 text-emerald-400" /> Open .JSON
          </button>
          <input ref={projectInputRef} type="file" accept=".json" className="hidden" onChange={(e) => handleLoadJson(e.target.files?.[0])} />
        </div>
      </aside>

      {/* Center Live Editorial Print / QR Mobile Preview */}
      <section className="flex-1 flex flex-col min-w-0 bg-[#0b0e14]">
        <div className="px-4 py-2.5 border-b border-white/10 bg-[#0d1018] flex flex-wrap items-center justify-between gap-2 print:hidden">
          <div className="flex flex-wrap items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-amber-400 mr-0.5 shrink-0" />
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLang(l.code)}
                className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer transition-colors ${
                  lang === l.code ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-400 hover:text-white'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => setViewMode('print')} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${viewMode === 'print' ? 'bg-white/15 text-white border border-white/20' : 'bg-white/5 text-zinc-400'}`}>
              <FileText className="w-3.5 h-3.5 text-amber-400" /> Print Editorial
            </button>
            <button type="button" onClick={() => setViewMode('mobile')} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${viewMode === 'mobile' ? 'bg-white/15 text-white border border-white/20' : 'bg-white/5 text-zinc-400'}`}>
              <Smartphone className="w-3.5 h-3.5 text-emerald-400" /> QR Mobile Preview
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex justify-center items-start relative min-w-0">
          {viewMode === 'print' ? (
            <article
              style={{ backgroundColor: palette.bg, color: palette.ink, borderColor: palette.border }}
              className="w-full max-w-[740px] rounded-2xl border shadow-[0_30px_90px_rgba(0,0,0,0.65)] p-5 sm:p-8 transition-colors duration-300"
            >
              <div className="border p-5 sm:p-7 rounded-xl" style={{ borderColor: palette.accent }}>
                <div className="text-center pb-5 border-b" style={{ borderColor: palette.border }}>
                  {menu.coverCrest && (
                    <img src={menu.coverCrest} alt="Venue Crest" className="h-12 w-auto mx-auto mb-3 object-contain" />
                  )}
                  <div className="text-[10px] font-black tracking-[0.28em] uppercase mb-2" style={{ color: palette.accent }}>
                    {menu.stars}
                  </div>
                  <h1 className={`text-2xl sm:text-4xl ${headingFont} font-bold tracking-wide`}>{menu.venueName}</h1>
                  <p className="text-xs sm:text-sm mt-1.5 italic" style={{ color: palette.muted }}>{menu.subtitle}</p>
                  <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2.5 px-4 py-1.5 rounded-full text-[10.5px] font-bold uppercase tracking-widest" style={{ backgroundColor: palette.badgeBg, color: palette.accent }}>
                    <span>{strings.tastingMenu}</span>
                    <span>•</span>
                    <span>{menu.currency}{menu.menuPrice} {strings.perGuest}</span>
                    <span>•</span>
                    <span>{strings.pairingAddOn}: +{menu.currency}{menu.pairingPrice}</span>
                  </div>
                </div>

                <div className="py-5 space-y-4">
                  {menu.courses.map((course) => {
                    const copy = getCourseCopy(course, lang);
                    return (
                      <div
                        key={course.id}
                        onClick={() => setSelectedCourseId(course.id)}
                        style={{ backgroundColor: palette.card, borderColor: selectedCourse?.id === course.id ? palette.accent : palette.border }}
                        className={`${densityPad} rounded-xl border flex flex-col sm:flex-row cursor-pointer transition-all`}
                      >
                        {course.photo && (
                          <img src={course.photo} alt={copy.title} className="w-full sm:w-28 h-36 sm:h-28 rounded-lg object-cover shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-[10px] font-black uppercase tracking-[0.2em]" style={{ color: palette.accent }}>
                              {course.courseTag}
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {course.allergens.map((a) => (
                                <span
                                  key={a}
                                  style={{ backgroundColor: palette.badgeBg, color: palette.accent, borderColor: palette.border }}
                                  className="px-1.5 py-0.5 rounded border text-[9px] font-black"
                                >
                                  {a}
                                </span>
                              ))}
                            </div>
                          </div>
                          <h3 className={`text-base sm:text-lg ${headingFont} font-bold mt-1`}>{copy.title}</h3>
                          <p className="text-xs leading-relaxed mt-1" style={{ color: palette.muted }}>{copy.desc}</p>
                          {course.wine && (
                            <div className="mt-2 pt-2 border-t flex items-center gap-1.5 text-[11px] italic" style={{ borderColor: palette.border, color: palette.accent }}>
                              <Wine className="w-3.5 h-3.5 shrink-0" />
                              <span className="min-w-0 break-words"><strong>{strings.sommelierPairing}:</strong> {course.wine}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-5 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left" style={{ borderColor: palette.border }}>
                  <div className="text-[11px] space-y-1 min-w-0">
                    <div className="font-bold">
                      {strings.executiveChef}: {menu.chefName} · {strings.headSommelier}: {menu.sommelierName}
                    </div>
                    <div className="text-[10px]" style={{ color: palette.muted }}>{strings.serviceNote}</div>
                  </div>
                  {menu.showQrTent !== false && (
                    <div ref={qrWrapperRef} className="p-2 rounded-xl bg-white shrink-0 shadow">
                      <QRCodeSVG value={menu.qrUrl || 'https://aitoolsprosmart.com/apps/culinary-studio'} size={64} fgColor="#111419" bgColor="#ffffff" />
                    </div>
                  )}
                </div>
              </div>
            </article>
          ) : (
            <div className="flex flex-col md:flex-row items-center gap-6 my-auto max-w-full">
              <div className="w-[320px] h-[640px] rounded-[42px] border-[10px] border-zinc-800 shadow-[0_30px_90px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col shrink-0" style={{ backgroundColor: palette.bg, color: palette.ink }}>
                <div className="h-7 flex items-center justify-center shrink-0">
                  <div className="w-24 h-4 rounded-full bg-black/80" />
                </div>
                <div className="flex-1 overflow-y-auto px-4 pb-6">
                  <div className="text-center py-4 border-b" style={{ borderColor: palette.border }}>
                    <div className="text-[9px] font-black tracking-[0.22em] uppercase" style={{ color: palette.accent }}>{menu.stars}</div>
                    <div className={`text-xl ${headingFont} font-bold mt-1`}>{menu.venueName}</div>
                    <div className="mt-2 flex justify-center gap-1 flex-wrap">
                      {LANGUAGES.map((l) => (
                        <button key={l.code} type="button" onClick={() => setLang(l.code)} style={{ backgroundColor: lang === l.code ? palette.accent : palette.badgeBg, color: lang === l.code ? '#000' : palette.ink }} className="px-2 py-0.5 rounded-full text-[9px] font-black cursor-pointer">
                          {l.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="py-4 space-y-3">
                    {menu.courses.map((course) => {
                      const copy = getCourseCopy(course, lang);
                      return (
                        <div key={course.id} style={{ backgroundColor: palette.card, borderColor: palette.border }} className="rounded-xl border overflow-hidden">
                          {course.photo && <img src={course.photo} alt={copy.title} className="w-full h-32 object-cover" />}
                          <div className="p-3">
                            <div className="text-[9px] font-black uppercase tracking-widest" style={{ color: palette.accent }}>{course.courseTag}</div>
                            <div className={`text-sm ${headingFont} font-bold mt-0.5`}>{copy.title}</div>
                            <div className="text-[11px] mt-1 leading-snug" style={{ color: palette.muted }}>{copy.desc}</div>
                            <div className="mt-2 text-[10px] italic" style={{ color: palette.accent }}>🍷 {course.wine}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="max-w-xs p-5 rounded-2xl bg-[#10141d] border border-white/10 text-center space-y-4">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-amber-400">
                  <QrCode className="w-4 h-4" /> Table Stand QR Code
                </div>
                <div ref={qrWrapperRef} className="p-4 rounded-2xl bg-white inline-block shadow-xl">
                  <QRCodeSVG value={menu.qrUrl || 'https://aitoolsprosmart.com/apps/culinary-studio'} size={164} fgColor="#111419" bgColor="#ffffff" />
                </div>
                <div className="text-xs text-zinc-300 font-semibold">{strings.scanMobile}</div>
                <input type="text" value={menu.qrUrl} onChange={(e) => setMenu((m) => ({ ...m, qrUrl: e.target.value }))} placeholder="https://your-restaurant.com/menu" className="w-full rounded-xl bg-black/60 border border-white/15 px-3 py-2 text-xs text-white" />
                <button type="button" onClick={handleDownloadQrSvg} className="w-full py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-xs uppercase tracking-wider cursor-pointer">
                  Download Vector QR (.SVG)
                </button>
              </div>
            </div>
          )}

          {toast && (
            <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-xl bg-black/90 border border-emerald-400/50 text-emerald-300 text-xs font-bold flex items-center gap-2 shadow-2xl">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{toast}</span>
            </div>
          )}
        </div>
      </section>

      {/* Right Rail — Strictly Bounded w-72/w-80 with Zero Horizontal Clipping */}
      <aside className="w-full lg:w-72 xl:w-80 shrink-0 min-w-0 max-w-full border-t lg:border-t-0 lg:border-l border-white/10 bg-[#0c0f16] p-4 flex flex-col gap-3.5 overflow-y-auto overflow-x-hidden print:hidden">
        {selectedCourse && (
          <>
            <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">
              Course Editor ({lang.toUpperCase()})
            </div>

            <div className="space-y-2 text-xs min-w-0">
              <input type="text" value={selectedCourse.courseTag} onChange={(e) => updateCourse(selectedCourse.id, { courseTag: e.target.value })} placeholder="Course Label" className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-xs font-bold text-amber-300" />
              <input type="text" value={getCourseCopy(selectedCourse).title} onChange={(e) => updateCourseLangField(selectedCourse.id, 'title', e.target.value)} placeholder="Dish Title" className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-xs font-bold text-white" />
              <textarea rows={3} value={getCourseCopy(selectedCourse).desc} onChange={(e) => updateCourseLangField(selectedCourse.id, 'desc', e.target.value)} placeholder="Culinary description" className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-xs text-zinc-200 resize-none" />
              <input type="text" value={selectedCourse.wine} onChange={(e) => updateCourse(selectedCourse.id, { wine: e.target.value })} placeholder="Sommelier Wine Pairing" className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-xs text-emerald-300" />
            </div>

            {/* Dish & Hospitality Media Picker (Full V10 Culinary & Hospitality Archive) */}
            <div className="border-t border-white/10 pt-3 space-y-2.5 min-w-0 max-w-full">
              <div className="flex items-center justify-between gap-2 text-[10px] font-black uppercase tracking-wider text-zinc-400">
                <span className="flex items-center gap-1 truncate"><ImageIcon className="w-3.5 h-3.5 shrink-0" /> Quick Picks ({BUILTIN_DISH_PHOTOS.length})</span>
                <button type="button" onClick={() => dishPhotoInputRef.current?.click()} className="text-amber-300 hover:underline flex items-center gap-1 cursor-pointer shrink-0">
                  <Upload className="w-3 h-3" /> Upload
                </button>
                <input ref={dishPhotoInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadDishPhoto(e.target.files?.[0])} />
              </div>
              <div className="grid grid-cols-5 gap-1.5 max-h-24 overflow-y-auto pr-0.5 max-w-full">
                {BUILTIN_DISH_PHOTOS.slice(0, 10).map((d) => (
                  <button
                    key={d.url}
                    type="button"
                    title={`${d.label} (${d.group})`}
                    onClick={() => updateCourse(selectedCourse.id, { photo: d.url })}
                    className={`aspect-square w-full rounded-lg overflow-hidden border cursor-pointer ${
                      selectedCourse.photo === d.url ? 'border-amber-400 ring-1 ring-amber-400' : 'border-white/10 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={d.url} alt={d.label} loading="lazy" className="w-full h-full object-cover block" />
                  </button>
                ))}
              </div>
              <V10AssetPicker
                title="Culinary & Hospitality Strips"
                groups={CULINARY_CATALOG_GROUPS}
                selectedSrc={selectedCourse.photo}
                pageSize={9}
                columns={3}
                compact
                onSelect={(item) => {
                  updateCourse(selectedCourse.id, { photo: item.src });
                  notify(`Assigned "${item.label}" to course.`);
                }}
              />
            </div>

            {/* Allergen Badges — Strictly Wrapped & Unclipped */}
            <div className="border-t border-white/10 pt-3 space-y-2 min-w-0 max-w-full">
              <div className="text-[10px] font-black uppercase tracking-wider text-zinc-300">Allergen &amp; Dietary Badges</div>
              <div className="flex flex-wrap gap-1.5 max-w-full">
                {ALLERGENS.map((a) => {
                  const active = selectedCourse.allergens.includes(a.code);
                  return (
                    <button
                      key={a.code}
                      type="button"
                      onClick={() => toggleAllergen(selectedCourse.id, a.code)}
                      className={`px-2 py-1 rounded-lg border text-[10px] font-bold cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-amber-400 text-black border-amber-300'
                          : 'bg-white/5 text-zinc-300 border-white/10 hover:text-white'
                      }`}
                    >
                      {a.code} · {a.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        <div className="mt-auto border-t border-white/10 pt-3 space-y-2">
          <button type="button" disabled={exportingPdf} onClick={handleExportVectorPdf} className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50">
            <Download className="w-4 h-4 shrink-0" />
            <span className="truncate">{exportingPdf ? 'Rendering Vector PDF…' : 'Export Print-Ready Vector PDF'}</span>
          </button>

          <button type="button" onClick={() => window.print()} className="w-full py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer">
            <Printer className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="truncate">Print / Save Styled PDF</span>
          </button>

          {!isProUnlocked && (
            <button type="button" onClick={openLicenseModal} className="w-full py-2 rounded-xl border border-amber-400/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer">
              <Crown className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Unlock Hospitality Pro</span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
