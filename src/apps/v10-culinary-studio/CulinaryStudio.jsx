import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Copy,
  Crown,
  Download,
  FilePlus2,
  FileText,
  FolderOpen,
  Globe,
  Image as ImageIcon,
  ImageOff,
  Palette,
  Pencil,
  Plus,
  Printer,
  QrCode,
  Save,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  Utensils,
  Wine,
  X,
} from 'lucide-react';
import {
  ALLERGENS,
  BUILTIN_DISH_PHOTOS,
  CULINARY_PALETTES,
  CURRENCY_OPTIONS,
  LANGUAGES,
  UI_STRINGS,
  VENUE_PRESETS,
  createBlankCustomMenu,
  createNewCourse,
  getAllergenLabel,
} from './menuPresets';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import { V10AssetPicker, isAdCampaignCleanScene } from '../shared/V10AssetLibrary';

const VALID_LANG_CODES = LANGUAGES.map((l) => l.code);

const CULINARY_CATALOG_GROUPS = [
  { id: 'culinary', label: 'Michelin Culinary', keys: ['culinary'] },
  { id: 'architecture', label: 'Architecture & Dining Spaces', keys: ['architecture'] },
  { id: 'yachtsAndJets', label: 'Yachts & Private Dining', keys: ['yachtsAndJets'] },
  { id: 'nature', label: 'Botanical & Macro', keys: ['nature'] },
];

const CULINARY_ALLOWED_CATEGORIES = new Set(['culinary', 'architecture', 'yachtsAndJets', 'nature']);

const COURSE_TAG_PRESETS = ['Starter', 'Antipasti', 'Main Course', 'Dessert', 'Signature Cocktail'];

function isCulinaryCleanAsset(item) {
  if (!item || !item.src) return false;
  if (!CULINARY_ALLOWED_CATEGORIES.has(item.category)) return false;
  return isAdCampaignCleanScene(item);
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

function InlineEditableText({
  value,
  onChange,
  onFocusSelect,
  placeholder = '',
  className = '',
  style = undefined,
  tag = 'div',
  multiline = false,
}) {
  const elRef = useRef(null);
  const Tag = tag;

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    if (document.activeElement !== el && el.innerText !== (value || '')) {
      el.innerText = value || '';
    }
  }, [value]);

  return (
    <Tag
      ref={elRef}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      role="textbox"
      aria-label={placeholder || 'Editable menu text'}
      title="Click to edit text inline"
      data-placeholder={placeholder}
      style={style}
      onClick={(e) => {
        e.stopPropagation();
        onFocusSelect?.();
      }}
      onFocus={() => {
        onFocusSelect?.();
      }}
      onKeyDown={(e) => {
        if (!multiline && e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      onBlur={(e) => {
        const next = e.currentTarget.innerText.replace(/\r/g, '').trim();
        if (next !== (value || '')) {
          onChange(next);
        }
      }}
      className={`outline-none rounded transition-shadow hover:ring-1 hover:ring-dashed hover:ring-amber-500/50 focus:ring-2 focus:ring-amber-400/80 cursor-text print:ring-0 ${className}`}
    >
      {value || ''}
    </Tag>
  );
}

export default function CulinaryStudio({ isProUnlocked, openLicenseModal }) {
  const projectInputRef = useRef(null);
  const dishPhotoInputRef = useRef(null);
  const inlinePhotoInputRef = useRef(null);
  const inlinePhotoCourseIdRef = useRef(null);
  const crestInputRef = useRef(null);
  const qrWrapperRef = useRef(null);
  const pdfQrHiddenRef = useRef(null);

  const [menu, setMenu] = useState(() => structuredClone(VENUE_PRESETS.michelin));
  const [lang, setLang] = useState('en');
  const [viewMode, setViewMode] = useState('print'); // 'print' | 'mobile'
  const [selectedCourseId, setSelectedCourseId] = useState('c-1');
  const [syncLanguages, setSyncLanguages] = useState(true);
  const [userUploads, setUserUploads] = useState([]);
  const [customAllergenInput, setCustomAllergenInput] = useState('');
  const [dragOverZone, setDragOverZone] = useState(''); // '' | 'editor' | 'crest' | course.id
  const [exportingPdf, setExportingPdf] = useState(false);
  const [toast, setToast] = useState('');

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3400);
  }, []);

  const palette = CULINARY_PALETTES[menu.palette] || CULINARY_PALETTES.ivory;
  const strings = UI_STRINGS[lang] || UI_STRINGS.en;
  const selectedCourse = menu.courses.find((c) => c.id === selectedCourseId) || menu.courses[0] || null;
  const selectedCourseIndex = selectedCourse
    ? menu.courses.findIndex((c) => c.id === selectedCourse.id)
    : -1;

  const getHeaderField = useCallback(
    (field, defaultValue, l = lang) => {
      const explicit = menu.headerI18n?.[l]?.[field];
      if (explicit !== undefined) return explicit;
      const enVal = menu.headerI18n?.en?.[field];
      if (enVal !== undefined && menu.headerEditedLangs?.[field]?.length) return enVal;
      return defaultValue;
    },
    [menu.headerI18n, menu.headerEditedLangs, lang]
  );

  const updateHeaderLangField = useCallback(
    (field, value) => {
      setMenu((prev) => {
        const nextHeader = { ...(prev.headerI18n || {}) };
        const prevEditedMap = { ...(prev.headerEditedLangs || {}) };
        const editedSet = new Set(prevEditedMap[field] || []);

        nextHeader[lang] = { ...(nextHeader[lang] || {}), [field]: value };
        if (syncLanguages) {
          for (const code of VALID_LANG_CODES) {
            if (code === lang) continue;
            if (!editedSet.has(code)) {
              nextHeader[code] = { ...(nextHeader[code] || {}), [field]: value };
            }
          }
        }
        editedSet.add(lang);
        prevEditedMap[field] = [...editedSet];

        return {
          ...prev,
          headerI18n: nextHeader,
          headerEditedLangs: prevEditedMap,
        };
      });
    },
    [lang, syncLanguages]
  );

  const getCourseCopy = useCallback(
    (course, l = lang) => {
      if (!course) return { title: '', desc: '' };
      const cur = course.i18n?.[l];
      const fallbackEn = course.i18n?.en;
      const firstPopulated =
        VALID_LANG_CODES.map((c) => course.i18n?.[c]).find((obj) => obj && (obj.title || obj.desc)) ||
        { title: '', desc: '' };

      const title =
        cur && cur.title !== undefined
          ? cur.title
          : fallbackEn && fallbackEn.title !== undefined
          ? fallbackEn.title
          : firstPopulated.title || '';

      const desc =
        cur && cur.desc !== undefined
          ? cur.desc
          : fallbackEn && fallbackEn.desc !== undefined
          ? fallbackEn.desc
          : firstPopulated.desc || '';

      return { title, desc };
    },
    [lang]
  );

  const updateCourse = useCallback((id, patch) => {
    setMenu((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }, []);

  const updateCourseLangField = useCallback(
    (id, field, value) => {
      setMenu((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => {
          if (c.id !== id) return c;
          const nextI18n = { ...(c.i18n || {}) };
          const prevEditedMap = { ...(c.editedLangs || {}) };
          const editedSet = new Set(prevEditedMap[field] || []);

          nextI18n[lang] = { ...(nextI18n[lang] || { title: '', desc: '' }), [field]: value };

          if (syncLanguages) {
            for (const code of VALID_LANG_CODES) {
              if (code === lang) continue;
              if (!editedSet.has(code)) {
                nextI18n[code] = { ...(nextI18n[code] || { title: '', desc: '' }), [field]: value };
              }
            }
          }

          editedSet.add(lang);
          prevEditedMap[field] = [...editedSet];

          return {
            ...c,
            i18n: nextI18n,
            editedLangs: prevEditedMap,
          };
        }),
      }));
    },
    [lang, syncLanguages]
  );

  const toggleAllergen = useCallback((id, code) => {
    setMenu((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => {
        if (c.id !== id) return c;
        const list = Array.isArray(c.allergens) ? c.allergens : [];
        const exists = list.includes(code);
        return {
          ...c,
          allergens: exists ? list.filter((a) => a !== code) : [...list, code],
        };
      }),
    }));
  }, []);

  const addCustomAllergen = useCallback(
    (id, rawTag) => {
      const clean = String(rawTag || '').trim().slice(0, 18);
      if (!clean) return;
      setMenu((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => {
          if (c.id !== id) return c;
          const list = Array.isArray(c.allergens) ? c.allergens : [];
          if (list.some((a) => a.toLowerCase() === clean.toLowerCase())) return c;
          return { ...c, allergens: [...list, clean] };
        }),
      }));
      setCustomAllergenInput('');
    },
    []
  );

  const addCourse = useCallback(() => {
    const num = menu.courses.length + 1;
    const isCustomMode = menu.label === 'Custom Blank Menu';
    const newCourse = createNewCourse(num, { blank: isCustomMode });
    setMenu((prev) => ({ ...prev, courses: [...prev.courses, newCourse] }));
    setSelectedCourseId(newCourse.id);
    notify(`Added Dish #${num}.`);
  }, [menu.courses.length, menu.label, notify]);

  const duplicateCourse = useCallback(
    (id) => {
      const idx = menu.courses.findIndex((c) => c.id === id);
      if (idx === -1) return;
      const original = menu.courses[idx];
      const cloned = {
        ...structuredClone(original),
        id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      const nextCourses = [...menu.courses];
      nextCourses.splice(idx + 1, 0, cloned);
      setMenu((prev) => ({ ...prev, courses: nextCourses }));
      setSelectedCourseId(cloned.id);
      notify('Duplicated course.');
    },
    [menu.courses, notify]
  );

  const moveCourse = useCallback((index, dir) => {
    setMenu((prev) => {
      const nextIdx = index + dir;
      if (nextIdx < 0 || nextIdx >= prev.courses.length) return prev;
      const copy = [...prev.courses];
      [copy[index], copy[nextIdx]] = [copy[nextIdx], copy[index]];
      return { ...prev, courses: copy };
    });
  }, []);

  const deleteCourse = useCallback(
    (id) => {
      setMenu((prev) => {
        const nextCourses = prev.courses.filter((c) => c.id !== id);
        if (selectedCourseId === id) {
          setSelectedCourseId(nextCourses[0]?.id || '');
        }
        return { ...prev, courses: nextCourses };
      });
    },
    [selectedCourseId]
  );

  const handleStartCustomMenu = useCallback(() => {
    const custom = createBlankCustomMenu();
    setMenu(custom);
    setSelectedCourseId(custom.courses[0]?.id || '');
    setSyncLanguages(true);
    notify('Started fresh Custom Menu — ready for your own text & dish photos.');
  }, [notify]);

  const ingestDishPhotoFiles = useCallback(
    async (fileList, targetCourseId = null) => {
      const files = Array.from(fileList || []).filter((f) => f && f.type.startsWith('image/'));
      if (!files.length) return;

      const added = [];
      for (const file of files) {
        try {
          const dataUrl = await readFileAsDataUrl(file);
          if (!dataUrl) continue;
          const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 32) || 'Uploaded Dish';
          added.push({
            id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            label: cleanName,
            bundle: 'My Uploads',
            category: 'userUploads',
            src: dataUrl,
            thumb: dataUrl,
            isUserUpload: true,
          });
        } catch {
          // Ignore unreadable file
        }
      }

      if (!added.length) return;

      setUserUploads((prev) => [...added, ...prev]);

      const resolvedTargetId = targetCourseId || selectedCourse?.id;
      if (resolvedTargetId) {
        updateCourse(resolvedTargetId, { photo: added[0].src });
        setSelectedCourseId(resolvedTargetId);
      }

      notify(
        added.length === 1
          ? `Uploaded "${added[0].label}" & assigned to active dish.`
          : `Uploaded ${added.length} dish photos to MY UPLOADS — assigned "${added[0].label}" to active dish.`
      );
    },
    [selectedCourse?.id, updateCourse, notify]
  );

  const handleRemoveUserUpload = useCallback(
    (uploadId) => {
      setUserUploads((prev) => prev.filter((u) => u.id !== uploadId));
      notify('Removed image from My Uploads.');
    },
    [notify]
  );

  const handleUploadCrest = useCallback(
    async (file) => {
      if (!file) return;
      try {
        const dataUrl = await readFileAsDataUrl(file);
        if (!dataUrl) return;
        setMenu((m) => ({ ...m, coverCrest: dataUrl }));
        notify('Restaurant logo / crest uploaded.');
      } catch {
        notify('Could not read logo file.');
      }
    },
    [notify]
  );

  const activeMenuTitle = getHeaderField('menuTitle', strings.tastingMenu, lang);
  const activeIntroText = getHeaderField('introText', '', lang);
  const activeChefTitle = getHeaderField('chefTitle', strings.executiveChef, lang);
  const activeSommelierTitle = getHeaderField('sommelierTitle', strings.headSommelier, lang);
  const activeFooterNote = getHeaderField('footerNote', strings.serviceNote, lang);
  const qrTargetUrl = (menu.qrUrl || '').trim() || 'https://maisonsolis.com/menu';

  const usedAllergenCodes = useMemo(() => {
    const set = new Set();
    for (const c of menu.courses) {
      for (const a of c.allergens || []) set.add(a);
    }
    return [...set];
  }, [menu.courses]);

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

      let headerY = 52;
      if (menu.coverCrest) {
        const crestJpeg = await imageUrlToPdfJpeg(menu.coverCrest, 320, 140, 0.9, palette.bg);
        if (crestJpeg) {
          const maxLogoW = 96;
          const maxLogoH = 42;
          const scale = Math.min(maxLogoW / crestJpeg.width, maxLogoH / crestJpeg.height);
          const drawW = crestJpeg.width * scale;
          const drawH = crestJpeg.height * scale;
          pdf.addJpegImage(crestJpeg, 297.64 - drawW / 2, 38, drawW, drawH);
          headerY = 38 + drawH + 16;
        }
      }

      if (menu.stars) {
        pdf.text(menu.stars, 297.6, headerY, { size: 8.5, font: 'F2', color: palette.accent, align: 'center' });
        headerY += 24;
      }
      pdf.text(menu.venueName || 'MENU', 297.6, headerY, { size: 22, font: titleFont, color: palette.ink, align: 'center' });
      headerY += 18;
      if (menu.subtitle) {
        pdf.text(menu.subtitle, 297.6, headerY, { size: 9.5, font: 'F3', color: palette.muted, align: 'center' });
        headerY += 14;
      }
      pdf.line(180, headerY, 415, headerY, { stroke: palette.accent, lineWidth: 1 });
      headerY += 16;

      const pricingParts = [activeMenuTitle ? activeMenuTitle.toUpperCase() : ''];
      if (menu.showMenuPricing !== false && Number(menu.menuPrice) > 0) {
        pricingParts.push(`${menu.currency}${menu.menuPrice} ${strings.perGuest}`);
      }
      if (menu.showMenuPricing !== false && Number(menu.pairingPrice) > 0) {
        pricingParts.push(`${strings.pairingAddOn}: +${menu.currency}${menu.pairingPrice}`);
      }
      const bannerLine = pricingParts.filter(Boolean).join('  |  ');
      if (bannerLine) {
        pdf.text(bannerLine, 297.6, headerY, { size: 8.5, font: 'F2', color: palette.accent, align: 'center' });
        headerY += 14;
      }
      if (activeIntroText) {
        headerY = pdf.paragraph(activeIntroText, 78, headerY + 2, {
          size: 8.5,
          leading: 11,
          maxChars: 86,
          font: 'F3',
          color: palette.muted,
        });
        headerY += 6;
      }

      let y = Math.max(headerY + 12, 162);
      const cardStep = menu.density === 'compact' ? 112 : menu.density === 'spacious' ? 138 : 124;

      for (const course of menu.courses) {
        if (y > 662) {
          pdf.addPage(palette.bg);
          drawFrame();
          y = 66;
        }
        const copy = getCourseCopy(course, lang);
        const jpeg = course.photo ? await imageUrlToPdfJpeg(course.photo, 440, 320, 0.85, palette.card) : null;

        pdf.rect(48, y - 10, 499, cardStep - 12, { fill: palette.card, stroke: palette.border, lineWidth: 0.7 });

        let textX = 64;
        if (jpeg) {
          pdf.addJpegImage(jpeg, 58, y - 2, 108, cardStep - 28);
          textX = 180;
        }

        if (course.courseTag) {
          pdf.text(course.courseTag, textX, y + 10, { size: 8, font: 'F2', color: palette.accent });
        }
        if (course.price) {
          pdf.text(course.price, 535, y + 10, { size: 9.5, font: 'F2', color: palette.accent, align: 'right' });
        }
        pdf.text(copy.title || '', textX, y + 26, { size: 11.5, font: titleFont, color: palette.ink });
        pdf.paragraph(copy.desc || '', textX, y + 41, {
          size: 8.8,
          leading: 11.5,
          maxChars: jpeg ? 54 : 74,
          font: 'F1',
          color: palette.muted,
        });

        if (course.showWine !== false && course.wine) {
          pdf.text(`${strings.sommelierPairing}: ${course.wine}`, textX, y + cardStep - 42, {
            size: 8,
            font: 'F3',
            color: palette.accent,
          });
        }
        if (course.allergens?.length) {
          pdf.text(`[${course.allergens.join(' · ')}]`, textX, y + cardStep - 28, {
            size: 7.4,
            font: 'F2',
            color: palette.muted,
          });
        }
        y += cardStep;
      }

      // Allergen legend + Footer + Embedded Live QR Code
      const footerTop = 746;
      pdf.line(48, footerTop, 547, footerTop, { stroke: palette.border, lineWidth: 0.7 });

      let footerTextY = footerTop + 14;
      if (menu.showAllergenLegend !== false && usedAllergenCodes.length > 0) {
        const legendText = `${strings.allergenKey}: ${usedAllergenCodes
          .map((code) => `${code} = ${getAllergenLabel(code, lang)}`)
          .join(' · ')}`;
        pdf.text(legendText.slice(0, 96), 54, footerTextY, { size: 7, font: 'F1', color: palette.muted });
        footerTextY += 13;
      }

      if (menu.showSignatures !== false && (menu.chefName || menu.sommelierName)) {
        const sigParts = [];
        if (menu.chefName) sigParts.push(`${activeChefTitle}: ${menu.chefName}`);
        if (menu.sommelierName) sigParts.push(`${activeSommelierTitle}: ${menu.sommelierName}`);
        pdf.text(sigParts.join('   •   '), 54, footerTextY, { size: 8.4, font: 'F2', color: palette.ink });
        footerTextY += 13;
      }

      if (activeFooterNote) {
        pdf.paragraph(activeFooterNote, 54, footerTextY, {
          size: 7.2,
          leading: 9.5,
          maxChars: menu.showQrTent !== false ? 76 : 92,
          font: 'F1',
          color: palette.muted,
        });
      }

      if (menu.showQrTent !== false) {
        const qrSvgEl = pdfQrHiddenRef.current?.querySelector('svg') || qrWrapperRef.current?.querySelector('svg');
        if (qrSvgEl) {
          const svgXml = new XMLSerializer().serializeToString(qrSvgEl);
          const qrDataUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgXml)}`;
          const qrJpeg = await imageUrlToPdfJpeg(qrDataUri, 180, 180, 0.95, '#ffffff');
          if (qrJpeg) {
            pdf.rect(492, footerTop + 6, 52, 52, { fill: '#ffffff', stroke: palette.border, lineWidth: 0.5 });
            pdf.addJpegImage(qrJpeg, 495, footerTop + 9, 46, 46);
          }
        }
      }

      if (!isProUnlocked) {
        pdf.text('V10 CULINARY STUDIO · DEMO PREVIEW', 297.6, 811, {
          size: 7,
          font: 'F2',
          color: palette.accent,
          align: 'center',
        });
      }

      const blob = pdf.buildBlob();
      const slug = (menu.venueName || 'tasting-menu').toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'tasting-menu';
      triggerDownload(blob, `${slug}-${lang.toUpperCase()}-print-vector.pdf`);
      notify(`Exported print-ready vector PDF (${lang.toUpperCase()} · ${palette.name}).`);
    } catch {
      notify('Could not build PDF.');
    } finally {
      setExportingPdf(false);
    }
  };

  const handleDownloadQrSvg = () => {
    const svg = qrWrapperRef.current?.querySelector('svg') || pdfQrHiddenRef.current?.querySelector('svg');
    if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const slug = (menu.venueName || 'menu').toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'menu';
    triggerDownload(new Blob([xml], { type: 'image/svg+xml' }), `${slug}-qr.svg`);
    notify('Downloaded vector QR code (.SVG).');
  };

  const handleSaveJson = () => {
    const payload = {
      schema: 'v10-culinary-studio/1.0',
      menu,
      lang,
      userUploads,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    triggerDownload(blob, `v10-culinary-menu-${Date.now()}.json`);
    notify('Menu & uploaded photos saved as .JSON archive.');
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
      if (data.lang && VALID_LANG_CODES.includes(data.lang)) {
        setLang(data.lang);
      } else {
        setLang('en');
      }
      if (Array.isArray(data.userUploads)) {
        setUserUploads(data.userUploads);
      }
      notify('Menu project restored from .JSON.');
    } catch {
      notify('Invalid Culinary Studio .JSON file.');
    }
  };

  const densityPad = menu.density === 'compact' ? 'p-3 gap-3' : menu.density === 'spacious' ? 'p-6 gap-5' : 'p-4 gap-4';
  const headingFont = menu.typography === 'sans' ? 'font-sans tracking-tight' : 'font-serif';

  const activeTemplateKey =
    Object.keys(VENUE_PRESETS).find((k) => VENUE_PRESETS[k].venueName === menu.venueName) || 'custom';

  const standardAllergenCodes = useMemo(() => new Set(ALLERGENS.map((a) => a.code)), []);
  const selectedCustomAllergens = useMemo(
    () => (selectedCourse?.allergens || []).filter((a) => !standardAllergenCodes.has(a)),
    [selectedCourse?.allergens, standardAllergenCodes]
  );

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0 max-w-full overflow-x-hidden bg-[#080a0f]">
      {/* Hidden persistent Vector QR SVG for guaranteed PDF embedding in either viewMode */}
      <div ref={pdfQrHiddenRef} className="hidden" aria-hidden="true">
        <QRCodeSVG value={qrTargetUrl} size={180} fgColor="#111419" bgColor="#ffffff" />
      </div>

      {/* Hidden inline dish photo picker triggered by clicking any dish photo on Print Editorial */}
      <input
        ref={inlinePhotoInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/*"
        className="hidden"
        onChange={(e) => {
          ingestDishPhotoFiles(e.target.files, inlinePhotoCourseIdRef.current);
          e.target.value = '';
        }}
      />

      {/* Left Rail — Templates, Custom Blank Start, Venue & Logo, Editable Header/Footer, Palette, Courses */}
      <aside className="w-full lg:w-72 xl:w-80 shrink-0 min-w-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0c0f16] p-4 flex flex-col gap-3.5 overflow-y-auto overflow-x-hidden print:hidden">
        <div className="min-w-0 space-y-2">
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
            <Utensils className="w-3.5 h-3.5 shrink-0" />
            5 Hospitality Templates
          </div>
          <select
            value={activeTemplateKey}
            onChange={(e) => {
              if (e.target.value === 'custom') {
                handleStartCustomMenu();
                return;
              }
              const p = structuredClone(VENUE_PRESETS[e.target.value]);
              if (!p) return;
              setMenu(p);
              setSelectedCourseId(p.courses[0]?.id || '');
              notify(`Loaded template: ${p.label}`);
            }}
            className="w-full rounded-xl bg-black/60 border border-white/15 px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-400"
          >
            {Object.entries(VENUE_PRESETS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
            {activeTemplateKey === 'custom' && <option value="custom">✦ Custom Blank Menu</option>}
          </select>

          <button
            type="button"
            onClick={handleStartCustomMenu}
            data-testid="start-custom-menu-btn"
            className="w-full py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-400 hover:text-black border border-emerald-400/40 text-emerald-300 text-[10.5px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <FilePlus2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">+ Start Custom / Clear Sample Dishes</span>
          </button>
        </div>

        {/* Venue Brand, Logo Upload & Header / Footer Text */}
        <div className="space-y-2 border-t border-white/10 pt-3 text-xs min-w-0">
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">
            Venue, Logo &amp; Header ({lang.toUpperCase()})
          </div>

          <input
            type="text"
            value={menu.venueName}
            onChange={(e) => setMenu((m) => ({ ...m, venueName: e.target.value }))}
            placeholder="Restaurant / Brand Name"
            className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-xs font-bold text-white focus:border-amber-400 outline-none"
          />

          {/* Prominent Restaurant Logo / Crest Uploader */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverZone('crest');
            }}
            onDragLeave={() => setDragOverZone((cur) => (cur === 'crest' ? '' : cur))}
            onDrop={(e) => {
              e.preventDefault();
              setDragOverZone('');
              handleUploadCrest(e.dataTransfer.files?.[0]);
            }}
            className={`rounded-xl border border-dashed p-2 transition-colors ${
              dragOverZone === 'crest'
                ? 'border-amber-400 bg-amber-500/15'
                : 'border-amber-400/35 bg-amber-500/[0.06]'
            }`}
          >
            <input
              ref={crestInputRef}
              type="file"
              accept="image/png,image/svg+xml,image/webp,image/jpeg,image/*"
              className="hidden"
              onChange={(e) => {
                handleUploadCrest(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            {menu.coverCrest ? (
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center overflow-hidden shrink-0 p-1">
                  <img src={menu.coverCrest} alt="Venue Crest" className="max-w-full max-h-full object-contain" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-[10px] font-black text-emerald-300 uppercase tracking-wider">Logo Active</div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => crestInputRef.current?.click()}
                      className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold text-white cursor-pointer"
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenu((m) => ({ ...m, coverCrest: '' }));
                        notify('Removed restaurant logo.');
                      }}
                      className="px-2 py-0.5 rounded bg-red-500/15 hover:bg-red-500/30 border border-red-400/30 text-[10px] font-bold text-red-300 cursor-pointer"
                    >
                      Remove Logo
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => crestInputRef.current?.click()}
                className="w-full py-1.5 px-2 rounded-lg text-center text-[10px] font-black uppercase tracking-wider text-amber-300 hover:text-amber-200 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 shrink-0" />
                <span>Upload Restaurant Logo / Crest (PNG/SVG/WebP)</span>
              </button>
            )}
          </div>

          <input
            type="text"
            value={menu.stars}
            onChange={(e) => setMenu((m) => ({ ...m, stars: e.target.value }))}
            placeholder="Eyebrow / Distinction (e.g. ★★★ MICHELIN · EST. 2026)"
            className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-[11px] text-amber-200 focus:border-amber-400 outline-none"
          />

          <input
            type="text"
            value={menu.subtitle}
            onChange={(e) => setMenu((m) => ({ ...m, subtitle: e.target.value }))}
            placeholder="Subtitle / City (e.g. PARIS · MONACO)"
            className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-xs text-zinc-200 focus:border-amber-400 outline-none"
          />

          <input
            type="text"
            value={activeMenuTitle}
            onChange={(e) => updateHeaderLangField('menuTitle', e.target.value)}
            placeholder="Main Menu Title (e.g. Autumn Tasting Menu)"
            className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-xs font-semibold text-white focus:border-amber-400 outline-none"
          />

          <textarea
            rows={2}
            value={activeIntroText}
            onChange={(e) => updateHeaderLangField('introText', e.target.value)}
            placeholder="Optional intro message / menu philosophy..."
            className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-[11px] text-zinc-200 resize-none focus:border-amber-400 outline-none"
          />

          {/* Fixed Tasting Menu Pricing (optional for à la carte venues) */}
          <label className="flex items-center gap-2 text-[11px] text-zinc-300 cursor-pointer pt-0.5">
            <input
              type="checkbox"
              checked={menu.showMenuPricing !== false}
              onChange={(e) => setMenu((m) => ({ ...m, showMenuPricing: e.target.checked }))}
              className="accent-amber-400"
            />
            <span>Show Fixed Tasting Menu Pricing</span>
          </label>

          {menu.showMenuPricing !== false && (
            <div className="grid grid-cols-3 gap-1.5">
              <select
                value={menu.currency}
                onChange={(e) => setMenu((m) => ({ ...m, currency: e.target.value }))}
                className="rounded-lg bg-black/60 border border-white/15 px-1.5 py-1.5 text-xs text-white"
              >
                {CURRENCY_OPTIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
              <input
                type="number"
                value={menu.menuPrice}
                onChange={(e) => setMenu((m) => ({ ...m, menuPrice: parseInt(e.target.value, 10) || 0 }))}
                title="Fixed Tasting Menu Price"
                placeholder="Menu"
                className="rounded-lg bg-black/60 border border-white/15 px-2 py-1.5 text-xs text-white min-w-0"
              />
              <input
                type="number"
                value={menu.pairingPrice}
                onChange={(e) => setMenu((m) => ({ ...m, pairingPrice: parseInt(e.target.value, 10) || 0 }))}
                title="Wine Pairing Add-on Price"
                placeholder="Pairing"
                className="rounded-lg bg-black/60 border border-white/15 px-2 py-1.5 text-xs text-amber-300 min-w-0"
              />
            </div>
          )}

          {/* Optional Editable Chef / Sommelier Titles & Names */}
          <div className="pt-1 space-y-1.5">
            <label className="flex items-center gap-2 text-[11px] text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={menu.showSignatures !== false}
                onChange={(e) => setMenu((m) => ({ ...m, showSignatures: e.target.checked }))}
                className="accent-amber-400"
              />
              <span>Show Chef &amp; Sommelier Credits</span>
            </label>
            {menu.showSignatures !== false && (
              <div className="space-y-1.5">
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    value={activeChefTitle}
                    onChange={(e) => updateHeaderLangField('chefTitle', e.target.value)}
                    placeholder="Chef Role Title"
                    className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-amber-200 min-w-0"
                  />
                  <input
                    type="text"
                    value={menu.chefName}
                    onChange={(e) => setMenu((m) => ({ ...m, chefName: e.target.value }))}
                    placeholder="Chef Name"
                    className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-zinc-200 min-w-0"
                  />
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    value={activeSommelierTitle}
                    onChange={(e) => updateHeaderLangField('sommelierTitle', e.target.value)}
                    placeholder="Sommelier Title"
                    className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-amber-200 min-w-0"
                  />
                  <input
                    type="text"
                    value={menu.sommelierName}
                    onChange={(e) => setMenu((m) => ({ ...m, sommelierName: e.target.value }))}
                    placeholder="Sommelier Name"
                    className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-zinc-200 min-w-0"
                  />
                </div>
              </div>
            )}
          </div>

          <textarea
            rows={2}
            value={activeFooterNote}
            onChange={(e) => updateHeaderLangField('footerNote', e.target.value)}
            placeholder="Footer note (VAT, service charge, hours, reservations...)"
            className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-[11px] text-zinc-300 resize-none focus:border-amber-400 outline-none"
          />

          <label className="flex items-center gap-2 text-[10.5px] text-emerald-300/90 cursor-pointer pt-0.5">
            <input
              type="checkbox"
              checked={syncLanguages}
              onChange={(e) => setSyncLanguages(e.target.checked)}
              className="accent-emerald-400"
            />
            <span>Sync custom edits to untranslated languages</span>
          </label>
        </div>

        {/* 3 Luxury Palettes + Density, Typography & QR Target */}
        <div className="border-t border-white/10 pt-3 space-y-2.5 min-w-0">
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 shrink-0" />
            Palette, Density &amp; QR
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
            <select
              value={menu.density || 'editorial'}
              onChange={(e) => setMenu((m) => ({ ...m, density: e.target.value }))}
              className="rounded-lg bg-black/60 border border-white/15 px-2 py-1.5 text-white"
            >
              <option value="spacious">Density: Spacious</option>
              <option value="editorial">Density: Editorial</option>
              <option value="compact">Density: Compact</option>
            </select>
            <select
              value={menu.typography || 'serif'}
              onChange={(e) => setMenu((m) => ({ ...m, typography: e.target.value }))}
              className="rounded-lg bg-black/60 border border-white/15 px-2 py-1.5 text-white"
            >
              <option value="serif">Type: Classic Serif</option>
              <option value="sans">Type: Modern Sans</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-[11px] text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={menu.showAllergenLegend !== false}
                onChange={(e) => setMenu((m) => ({ ...m, showAllergenLegend: e.target.checked }))}
                className="accent-amber-400"
              />
              <span>Show Allergen Legend on Menu</span>
            </label>
            <label className="flex items-center gap-2 text-[11px] text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={menu.showQrTent !== false}
                onChange={(e) => setMenu((m) => ({ ...m, showQrTent: e.target.checked }))}
                className="accent-amber-400"
              />
              <span>Show Tabletop QR Code on Menu</span>
            </label>
            {menu.showQrTent !== false && (
              <input
                type="url"
                value={menu.qrUrl || ''}
                onChange={(e) => setMenu((m) => ({ ...m, qrUrl: e.target.value }))}
                placeholder="https://maisonsolis.com/menu"
                title="Live Digital Menu URL (QR Target)"
                className="w-full rounded-lg bg-black/60 border border-white/15 px-2.5 py-1.5 text-[11px] text-emerald-300 placeholder:text-zinc-500 outline-none focus:border-emerald-400"
              />
            )}
          </div>
        </div>

        {/* Courses List */}
        <div className="border-t border-white/10 pt-3 flex-1 flex flex-col min-h-0 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
              Courses ({menu.courses.length})
            </span>
            <button
              type="button"
              onClick={addCourse}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-black text-[10px] font-black uppercase cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Add New Dish
            </button>
          </div>

          <div className="space-y-1.5 overflow-y-auto pr-1 min-h-[120px]">
            {menu.courses.map((course, idx) => {
              const copy = getCourseCopy(course);
              return (
                <div
                  key={course.id}
                  onClick={() => setSelectedCourseId(course.id)}
                  className={`flex items-center gap-2 p-2 rounded-xl border cursor-pointer transition-all min-w-0 ${
                    selectedCourse?.id === course.id
                      ? 'bg-amber-500/15 border-amber-400/60 text-white'
                      : 'bg-white/[0.02] border-white/10 text-zinc-300 hover:bg-white/[0.05]'
                  }`}
                >
                  {course.photo ? (
                    <img
                      src={course.photo}
                      alt=""
                      className="w-9 h-9 rounded-lg object-cover shrink-0 border border-white/10"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0 text-zinc-500">
                      <FileText className="w-4 h-4" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[9.5px] font-black text-amber-300 truncate">{course.courseTag || `COURSE ${idx + 1}`}</span>
                      {course.price && (
                        <span className="text-[9.5px] font-bold text-emerald-300 shrink-0">{course.price}</span>
                      )}
                    </div>
                    <div className="text-[11px] font-bold truncate">{copy.title || 'Untitled Dish'}</div>
                  </div>
                  <div className="flex flex-col gap-0.5 shrink-0">
                    <button
                      type="button"
                      title="Move Up"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveCourse(idx, -1);
                      }}
                      className="text-zinc-500 hover:text-white cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      title="Move Down"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveCourse(idx, 1);
                      }}
                      className="text-zinc-500 hover:text-white cursor-pointer"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                  </div>
                  <button
                    type="button"
                    title="Duplicate Course"
                    onClick={(e) => {
                      e.stopPropagation();
                      duplicateCourse(course.id);
                    }}
                    className="text-zinc-500 hover:text-amber-300 p-1 cursor-pointer shrink-0"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    title="Delete Course"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteCourse(course.id);
                    }}
                    className="text-zinc-500 hover:text-red-400 p-1 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="border-t border-white/10 pt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleSaveJson}
            className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-amber-400" /> Save .JSON
          </button>
          <button
            type="button"
            onClick={() => projectInputRef.current?.click()}
            className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <FolderOpen className="w-3.5 h-3.5 text-emerald-400" /> Open .JSON
          </button>
          <input
            ref={projectInputRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={(e) => {
              handleLoadJson(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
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
                data-lang-btn={l.code}
                title={l.full}
                onClick={() => setLang(l.code)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer transition-colors ${
                  lang === l.code ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-400 hover:text-white'
                }`}
              >
                {l.label}
              </button>
            ))}
            <span className="hidden xl:inline-flex items-center gap-1 ml-2 px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-zinc-400">
              <Pencil className="w-2.5 h-2.5 text-amber-400" />
              Click any text or photo on menu to edit inline
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setViewMode('print')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                viewMode === 'print' ? 'bg-white/15 text-white border border-white/20' : 'bg-white/5 text-zinc-400'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-amber-400" /> Print Editorial
            </button>
            <button
              type="button"
              onClick={() => setViewMode('mobile')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                viewMode === 'mobile' ? 'bg-white/15 text-white border border-white/20' : 'bg-white/5 text-zinc-400'
              }`}
            >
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
                    <img
                      src={menu.coverCrest}
                      alt="Venue Crest"
                      className="h-14 w-auto max-w-[180px] mx-auto mb-3 object-contain"
                    />
                  )}
                  {menu.stars && (
                    <InlineEditableText
                      tag="div"
                      value={menu.stars}
                      placeholder="DISTINCTION / EST."
                      onChange={(val) => setMenu((m) => ({ ...m, stars: val }))}
                      className="text-[10px] font-black tracking-[0.28em] uppercase mb-2 inline-block min-w-[60px]"
                      style={{ color: palette.accent }}
                    />
                  )}
                  <InlineEditableText
                    tag="h1"
                    value={menu.venueName}
                    placeholder="RESTAURANT NAME"
                    onChange={(val) => setMenu((m) => ({ ...m, venueName: val }))}
                    className={`text-2xl sm:text-4xl ${headingFont} font-bold tracking-wide`}
                  />
                  <InlineEditableText
                    tag="p"
                    value={menu.subtitle}
                    placeholder="City · Culinary Style"
                    onChange={(val) => setMenu((m) => ({ ...m, subtitle: val }))}
                    className="text-xs sm:text-sm mt-1.5 italic"
                    style={{ color: palette.muted }}
                  />

                  <div
                    className="mt-4 inline-flex flex-wrap items-center justify-center gap-2.5 px-4 py-1.5 rounded-full text-[10.5px] font-bold uppercase tracking-widest"
                    style={{ backgroundColor: palette.badgeBg, color: palette.accent }}
                  >
                    <InlineEditableText
                      tag="span"
                      value={activeMenuTitle}
                      placeholder={strings.tastingMenu}
                      onChange={(val) => updateHeaderLangField('menuTitle', val)}
                      className="inline-block"
                    />
                    {menu.showMenuPricing !== false && Number(menu.menuPrice) > 0 && (
                      <>
                        <span>•</span>
                        <span>
                          {menu.currency}
                          {menu.menuPrice} {strings.perGuest}
                        </span>
                      </>
                    )}
                    {menu.showMenuPricing !== false && Number(menu.pairingPrice) > 0 && (
                      <>
                        <span>•</span>
                        <span>
                          {strings.pairingAddOn}: +{menu.currency}
                          {menu.pairingPrice}
                        </span>
                      </>
                    )}
                  </div>

                  {activeIntroText && (
                    <InlineEditableText
                      tag="p"
                      multiline
                      value={activeIntroText}
                      placeholder="Menu introduction..."
                      onChange={(val) => updateHeaderLangField('introText', val)}
                      className="text-xs leading-relaxed mt-3 max-w-xl mx-auto italic"
                      style={{ color: palette.muted }}
                    />
                  )}
                </div>

                <div className="py-5 space-y-4">
                  {menu.courses.length === 0 ? (
                    <div
                      className="py-10 text-center rounded-xl border border-dashed text-xs"
                      style={{ borderColor: palette.border, color: palette.muted }}
                    >
                      No dishes yet. Click <strong>+ Add New Dish</strong> to start building your menu.
                    </div>
                  ) : (
                    menu.courses.map((course) => {
                      const copy = getCourseCopy(course, lang);
                      const isSelected = selectedCourse?.id === course.id;
                      const isDragOver = dragOverZone === course.id;
                      return (
                        <div
                          key={course.id}
                          onClick={() => setSelectedCourseId(course.id)}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDragOverZone(course.id);
                          }}
                          onDragLeave={() => setDragOverZone((cur) => (cur === course.id ? '' : cur))}
                          onDrop={(e) => {
                            e.preventDefault();
                            setDragOverZone('');
                            ingestDishPhotoFiles(e.dataTransfer.files, course.id);
                          }}
                          style={{
                            backgroundColor: palette.card,
                            borderColor: isDragOver || isSelected ? palette.accent : palette.border,
                          }}
                          className={`${densityPad} rounded-xl border relative flex flex-col sm:flex-row cursor-pointer transition-all ${
                            isSelected ? 'ring-2 ring-amber-400/50 print:ring-0' : ''
                          } ${isDragOver ? 'scale-[1.01] ring-2 ring-emerald-400' : ''}`}
                        >
                          {isSelected && (
                            <span className="print:hidden absolute -top-2.5 right-3 px-2 py-0.5 rounded-full bg-amber-400 text-black text-[9px] font-black uppercase tracking-wider shadow">
                              Editing
                            </span>
                          )}

                          {course.photo ? (
                            <div
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedCourseId(course.id);
                                inlinePhotoCourseIdRef.current = course.id;
                                inlinePhotoInputRef.current?.click();
                              }}
                              title="Click or drop a photo to replace"
                              className="group relative w-full sm:w-28 h-36 sm:h-28 rounded-lg overflow-hidden shrink-0"
                            >
                              <img
                                src={course.photo}
                                alt={copy.title}
                                className="w-full h-full object-cover block"
                              />
                              <div className="print:hidden absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-center text-white">
                                <Upload className="w-4 h-4 text-amber-400 mb-1" />
                                <span className="text-[9.5px] font-black uppercase tracking-wider leading-tight">
                                  Click or Drop Photo to Replace
                                </span>
                              </div>
                            </div>
                          ) : (
                            isDragOver && (
                              <div className="print:hidden w-full sm:w-28 h-28 rounded-lg border-2 border-dashed border-emerald-400 bg-emerald-500/15 flex flex-col items-center justify-center text-center p-2 shrink-0 text-emerald-300">
                                <Upload className="w-4 h-4 mb-1" />
                                <span className="text-[9px] font-black uppercase">Drop Dish Photo</span>
                              </div>
                            )
                          )}

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <InlineEditableText
                                tag="span"
                                value={course.courseTag}
                                placeholder="COURSE TAG"
                                onFocusSelect={() => setSelectedCourseId(course.id)}
                                onChange={(val) => updateCourse(course.id, { courseTag: val })}
                                className="text-[10px] font-black uppercase tracking-[0.2em]"
                                style={{ color: palette.accent }}
                              />
                              <div className="flex items-center flex-wrap gap-1.5">
                                {course.price && (
                                  <InlineEditableText
                                    tag="span"
                                    value={course.price}
                                    placeholder="Price"
                                    onFocusSelect={() => setSelectedCourseId(course.id)}
                                    onChange={(val) => updateCourse(course.id, { price: val })}
                                    className="text-xs font-black tracking-wide"
                                    style={{ color: palette.accent }}
                                  />
                                )}
                                {(course.allergens || []).map((a) => (
                                  <span
                                    key={a}
                                    title={getAllergenLabel(a, lang)}
                                    style={{
                                      backgroundColor: palette.badgeBg,
                                      color: palette.accent,
                                      borderColor: palette.border,
                                    }}
                                    className="px-1.5 py-0.5 rounded border text-[9px] font-black"
                                  >
                                    {a}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <InlineEditableText
                              tag="h3"
                              value={copy.title}
                              placeholder="Click to write dish title..."
                              onFocusSelect={() => setSelectedCourseId(course.id)}
                              onChange={(val) => updateCourseLangField(course.id, 'title', val)}
                              className={`text-base sm:text-lg ${headingFont} font-bold mt-1`}
                            />

                            <InlineEditableText
                              tag="p"
                              multiline
                              value={copy.desc}
                              placeholder="Click to write dish description..."
                              onFocusSelect={() => setSelectedCourseId(course.id)}
                              onChange={(val) => updateCourseLangField(course.id, 'desc', val)}
                              className="text-xs leading-relaxed mt-1"
                              style={{ color: palette.muted }}
                            />

                            {course.showWine !== false && course.wine && (
                              <div
                                className="mt-2 pt-2 border-t flex items-center gap-1.5 text-[11px] italic"
                                style={{ borderColor: palette.border, color: palette.accent }}
                              >
                                <Wine className="w-3.5 h-3.5 shrink-0" />
                                <span className="min-w-0 break-words">
                                  <strong>{strings.sommelierPairing}:</strong> {course.wine}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Localized Allergen Legend */}
                {menu.showAllergenLegend !== false && usedAllergenCodes.length > 0 && (
                  <div
                    className="py-3 border-t text-[10px] flex flex-wrap items-center justify-center gap-x-3 gap-y-1"
                    style={{ borderColor: palette.border, color: palette.muted }}
                  >
                    <span className="font-black uppercase tracking-wider" style={{ color: palette.accent }}>
                      {strings.allergenKey}:
                    </span>
                    {usedAllergenCodes.map((code) => (
                      <span key={code}>
                        <strong style={{ color: palette.ink }}>{code}</strong> · {getAllergenLabel(code, lang)}
                      </span>
                    ))}
                  </div>
                )}

                <div
                  className="pt-5 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left"
                  style={{ borderColor: palette.border }}
                >
                  <div className="text-[11px] space-y-1 min-w-0 flex-1">
                    {menu.showSignatures !== false && (menu.chefName || menu.sommelierName) && (
                      <div className="font-bold">
                        {[
                          menu.chefName ? `${activeChefTitle}: ${menu.chefName}` : '',
                          menu.sommelierName ? `${activeSommelierTitle}: ${menu.sommelierName}` : '',
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </div>
                    )}
                    <InlineEditableText
                      tag="div"
                      multiline
                      value={activeFooterNote}
                      placeholder="Footer note (VAT, service charge, allergies...)"
                      onChange={(val) => updateHeaderLangField('footerNote', val)}
                      className="text-[10px]"
                      style={{ color: palette.muted }}
                    />
                  </div>
                  {menu.showQrTent !== false && (
                    <div ref={qrWrapperRef} className="p-2 rounded-xl bg-white shrink-0 shadow text-center">
                      <QRCodeSVG value={qrTargetUrl} size={64} fgColor="#111419" bgColor="#ffffff" />
                    </div>
                  )}
                </div>
              </div>
            </article>
          ) : (
            <div className="flex flex-col md:flex-row items-center gap-6 my-auto max-w-full">
              <div
                className="w-[320px] h-[640px] rounded-[42px] border-[10px] border-zinc-800 shadow-[0_30px_90px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col shrink-0"
                style={{ backgroundColor: palette.bg, color: palette.ink }}
              >
                <div className="h-7 flex items-center justify-center shrink-0">
                  <div className="w-24 h-4 rounded-full bg-black/80" />
                </div>
                <div className="flex-1 overflow-y-auto px-4 pb-6">
                  <div className="text-center py-4 border-b" style={{ borderColor: palette.border }}>
                    {menu.coverCrest && (
                      <img
                        src={menu.coverCrest}
                        alt="Venue Crest"
                        className="h-10 w-auto max-w-[140px] mx-auto mb-2 object-contain"
                      />
                    )}
                    {menu.stars && (
                      <div
                        className="text-[9px] font-black tracking-[0.22em] uppercase"
                        style={{ color: palette.accent }}
                      >
                        {menu.stars}
                      </div>
                    )}
                    <div className={`text-xl ${headingFont} font-bold mt-1`}>{menu.venueName}</div>
                    {menu.subtitle && (
                      <div className="text-[10px] italic mt-0.5" style={{ color: palette.muted }}>
                        {menu.subtitle}
                      </div>
                    )}
                    <div
                      className="mt-1.5 text-[9.5px] font-bold uppercase tracking-wider"
                      style={{ color: palette.accent }}
                    >
                      {activeMenuTitle}
                    </div>
                    <div className="mt-2.5 flex justify-center gap-1 flex-wrap" data-mobile-lang-switcher="true">
                      {LANGUAGES.map((l) => (
                        <button
                          key={l.code}
                          type="button"
                          data-mobile-lang-btn={l.code}
                          onClick={() => setLang(l.code)}
                          style={{
                            backgroundColor: lang === l.code ? palette.accent : palette.badgeBg,
                            color: lang === l.code ? '#000' : palette.ink,
                          }}
                          className="px-2 py-0.5 rounded-full text-[9px] font-black cursor-pointer"
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="py-4 space-y-3">
                    {menu.courses.map((course) => {
                      const copy = getCourseCopy(course, lang);
                      return (
                        <div
                          key={course.id}
                          style={{ backgroundColor: palette.card, borderColor: palette.border }}
                          className="rounded-xl border overflow-hidden"
                        >
                          {course.photo && (
                            <img src={course.photo} alt={copy.title} className="w-full h-32 object-cover" />
                          )}
                          <div className="p-3">
                            <div className="flex items-center justify-between gap-2">
                              <div
                                className="text-[9px] font-black uppercase tracking-widest truncate"
                                style={{ color: palette.accent }}
                              >
                                {course.courseTag}
                              </div>
                              {course.price && (
                                <div className="text-[10px] font-black shrink-0" style={{ color: palette.accent }}>
                                  {course.price}
                                </div>
                              )}
                            </div>
                            <div className={`text-sm ${headingFont} font-bold mt-0.5`}>{copy.title}</div>
                            <div className="text-[11px] mt-1 leading-snug" style={{ color: palette.muted }}>
                              {copy.desc}
                            </div>
                            {course.showWine !== false && course.wine && (
                              <div className="mt-2 text-[10px] italic" style={{ color: palette.accent }}>
                                🍷 {strings.sommelierPairing}: {course.wine}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {menu.showSignatures !== false && (menu.chefName || menu.sommelierName) && (
                    <div className="pt-3 border-t text-center text-[9.5px] font-bold" style={{ borderColor: palette.border }}>
                      {[
                        menu.chefName ? `${activeChefTitle}: ${menu.chefName}` : '',
                        menu.sommelierName ? `${activeSommelierTitle}: ${menu.sommelierName}` : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                  )}
                </div>
              </div>

              <div className="w-full max-w-xs p-5 rounded-2xl bg-[#10141d] border border-white/10 text-center space-y-3.5">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-amber-400">
                  <QrCode className="w-4 h-4" /> Table Stand QR Code
                </div>
                <div ref={qrWrapperRef} className="p-4 rounded-2xl bg-white inline-block shadow-xl">
                  <QRCodeSVG value={qrTargetUrl} size={164} fgColor="#111419" bgColor="#ffffff" />
                </div>
                <div className="text-xs text-zinc-300 font-semibold">{strings.scanMobile}</div>
                <div className="text-left space-y-1">
                  <label
                    htmlFor="v10-qr-target-url"
                    className="block text-[10px] font-black uppercase tracking-wider text-amber-300"
                  >
                    Live Digital Menu URL (QR Target)
                  </label>
                  <input
                    id="v10-qr-target-url"
                    type="url"
                    value={menu.qrUrl || ''}
                    onChange={(e) => setMenu((m) => ({ ...m, qrUrl: e.target.value }))}
                    placeholder="https://maisonsolis.com/menu"
                    className="w-full rounded-xl bg-black/60 border border-white/15 px-3 py-2 text-xs text-white focus:border-emerald-400 outline-none"
                  />
                  <div className="text-[10px] text-zinc-500 truncate">
                    Synced to table stand SVG, print footer &amp; Vector PDF
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadQrSvg}
                  className="w-full py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-xs uppercase tracking-wider cursor-pointer"
                >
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

      {/* Right Rail — Course Editor, Prominent Client Upload Zone & Clean Culinary Gallery */}
      <aside className="w-full lg:w-72 xl:w-80 shrink-0 min-w-0 max-w-full border-t lg:border-t-0 lg:border-l border-white/10 bg-[#0c0f16] p-4 flex flex-col gap-3.5 overflow-y-auto overflow-x-hidden print:hidden">
        {selectedCourse ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 truncate">
                Course Editor ({lang.toUpperCase()})
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  title="Move Dish Up"
                  onClick={() => moveCourse(selectedCourseIndex, -1)}
                  className="p-1 rounded bg-white/5 hover:bg-white/15 text-zinc-300 cursor-pointer"
                >
                  <ArrowUp className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  title="Move Dish Down"
                  onClick={() => moveCourse(selectedCourseIndex, 1)}
                  className="p-1 rounded bg-white/5 hover:bg-white/15 text-zinc-300 cursor-pointer"
                >
                  <ArrowDown className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  title="Duplicate Dish"
                  onClick={() => duplicateCourse(selectedCourse.id)}
                  className="p-1 rounded bg-white/5 hover:bg-amber-400/20 text-amber-300 cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  title="Delete Dish"
                  onClick={() => deleteCourse(selectedCourse.id)}
                  className="p-1 rounded bg-white/5 hover:bg-red-500/25 text-red-300 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="space-y-2 text-xs min-w-0">
              {/* 1. Section / Course Tag */}
              <div className="space-y-1">
                <input
                  type="text"
                  value={selectedCourse.courseTag}
                  onChange={(e) => updateCourse(selectedCourse.id, { courseTag: e.target.value })}
                  placeholder="Section / Course Tag (e.g. Starter, Antipasti, Main)"
                  className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-xs font-bold text-amber-300 outline-none focus:border-amber-400"
                />
                <div className="flex flex-wrap gap-1">
                  {COURSE_TAG_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => updateCourse(selectedCourse.id, { courseTag: preset.toUpperCase() })}
                      className="px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/15 border border-white/10 text-[9px] font-bold text-zinc-400 hover:text-amber-300 cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Dish Title with Clear button */}
              <div className="relative">
                <input
                  type="text"
                  data-testid="course-title-input"
                  value={getCourseCopy(selectedCourse).title}
                  onChange={(e) => updateCourseLangField(selectedCourse.id, 'title', e.target.value)}
                  placeholder="Dish Title (free text)"
                  className="w-full rounded-xl bg-black/50 border border-white/15 pl-3 pr-12 py-1.5 text-xs font-bold text-white outline-none focus:border-amber-400"
                />
                {getCourseCopy(selectedCourse).title && (
                  <button
                    type="button"
                    onClick={() => updateCourseLangField(selectedCourse.id, 'title', '')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[9px] font-bold text-zinc-300 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* 3. Dish Description / Ingredients */}
              <textarea
                rows={3}
                data-testid="course-desc-input"
                value={getCourseCopy(selectedCourse).desc}
                onChange={(e) => updateCourseLangField(selectedCourse.id, 'desc', e.target.value)}
                placeholder="Dish description, ingredients & provenance..."
                className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-xs text-zinc-200 resize-y outline-none focus:border-amber-400"
              />

              {/* 4. Dish Price + Free Currency / Format */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    data-testid="course-price-input"
                    value={selectedCourse.price || ''}
                    onChange={(e) => updateCourse(selectedCourse.id, { price: e.target.value })}
                    placeholder="Dish Price (e.g. €34, Included, or blank)"
                    className="flex-1 min-w-0 rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-xs font-bold text-emerald-300 outline-none focus:border-emerald-400"
                  />
                  {selectedCourse.price && (
                    <button
                      type="button"
                      onClick={() => updateCourse(selectedCourse.id, { price: '' })}
                      className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-[10px] font-bold text-zinc-400 cursor-pointer shrink-0"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1">
                  {['€', '$', '£', 'CHF ', 'RSD '].map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => {
                        const raw = String(selectedCourse.price || '').replace(/^(?:€|\$|£|CHF\s*|RSD\s*|AED\s*)/i, '').trim();
                        updateCourse(selectedCourse.id, { price: `${sym}${raw || '28'}` });
                      }}
                      className="px-1.5 py-0.5 rounded bg-white/5 hover:bg-emerald-500/20 border border-white/10 text-[9px] font-bold text-zinc-300 hover:text-emerald-300 cursor-pointer"
                    >
                      {sym.trim()}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => updateCourse(selectedCourse.id, { price: 'Included' })}
                    className="px-1.5 py-0.5 rounded bg-white/5 hover:bg-amber-500/20 border border-white/10 text-[9px] font-bold text-zinc-300 hover:text-amber-300 cursor-pointer"
                  >
                    Included
                  </button>
                </div>
              </div>

              {/* 5. Sommelier / Wine or Drink Pairing with toggle */}
              <div className="space-y-1 pt-0.5">
                <label className="flex items-center gap-2 text-[10.5px] text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedCourse.showWine !== false}
                    onChange={(e) => updateCourse(selectedCourse.id, { showWine: e.target.checked })}
                    className="accent-emerald-400"
                  />
                  <span>Show Sommelier / Drink Pairing</span>
                </label>
                {selectedCourse.showWine !== false && (
                  <input
                    type="text"
                    value={selectedCourse.wine || ''}
                    onChange={(e) => updateCourse(selectedCourse.id, { wine: e.target.value })}
                    placeholder="Wine / Cocktail / Tea Pairing"
                    className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-xs text-emerald-300 outline-none focus:border-emerald-400"
                  />
                )}
              </div>
            </div>

            {/* PROMINENT CLIENT UPLOAD ZONE (Batch Multi-Upload + Drag & Drop + Classic Text-Only Option) */}
            <div className="border-t border-white/10 pt-3 space-y-2 min-w-0">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverZone('editor');
                }}
                onDragLeave={() => setDragOverZone((cur) => (cur === 'editor' ? '' : cur))}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverZone('');
                  ingestDishPhotoFiles(e.dataTransfer.files, selectedCourse.id);
                }}
                className={`rounded-xl border-2 border-dashed p-3 text-center transition-all ${
                  dragOverZone === 'editor'
                    ? 'border-emerald-400 bg-emerald-500/20'
                    : 'border-amber-400/50 bg-amber-500/[0.08] hover:border-amber-400'
                }`}
              >
                <input
                  ref={dishPhotoInputRef}
                  data-testid="dish-photo-upload-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    ingestDishPhotoFiles(e.target.files, selectedCourse.id);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => dishPhotoInputRef.current?.click()}
                  className="w-full flex flex-col items-center justify-center gap-1 cursor-pointer"
                >
                  <Upload className="w-5 h-5 text-amber-400" />
                  <span className="text-[10.5px] font-black uppercase tracking-wider text-amber-300 leading-tight">
                    Upload Your Dish Photo(s) (JPG / PNG / WebP)
                  </span>
                  <span className="text-[9.5px] text-zinc-400">
                    Drag &amp; drop or batch-select multiple photos → saved in MY UPLOADS
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  updateCourse(selectedCourse.id, { photo: '' });
                  notify('Switched dish to Classic Text-Only (No Photo).');
                }}
                className={`w-full py-1.5 px-2.5 rounded-lg border text-[10px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  !selectedCourse.photo
                    ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                    : 'bg-white/5 hover:bg-white/10 border-white/10 text-zinc-300'
                }`}
              >
                <ImageOff className="w-3.5 h-3.5 shrink-0" />
                <span>No Photo (Classic Text-Only Course)</span>
              </button>
            </div>

            {/* Clean Culinary & Hospitality Media Gallery (MY UPLOADS first + Clean Catalog Only) */}
            <div className="border-t border-white/10 pt-3 space-y-2.5 min-w-0 max-w-full">
              <div className="flex items-center justify-between gap-2 text-[10px] font-black uppercase tracking-wider text-zinc-400">
                <span className="flex items-center gap-1 truncate">
                  <ImageIcon className="w-3.5 h-3.5 shrink-0 text-amber-400" /> Quick Dish Picks ({BUILTIN_DISH_PHOTOS.length})
                </span>
                {userUploads.length > 0 && (
                  <span className="text-emerald-300 font-black shrink-0">
                    {userUploads.length} Uploaded
                  </span>
                )}
              </div>
              <div className="grid grid-cols-5 gap-1.5 max-h-24 overflow-y-auto pr-0.5 max-w-full">
                {BUILTIN_DISH_PHOTOS.slice(0, 10).map((d) => (
                  <button
                    key={d.url}
                    type="button"
                    title={`${d.label} (${d.group})`}
                    onClick={() => updateCourse(selectedCourse.id, { photo: d.url })}
                    className={`aspect-square w-full rounded-lg overflow-hidden border cursor-pointer ${
                      selectedCourse.photo === d.url
                        ? 'border-amber-400 ring-1 ring-amber-400'
                        : 'border-white/10 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={d.url} alt={d.label} loading="lazy" className="w-full h-full object-cover block" />
                  </button>
                ))}
              </div>

              <V10AssetPicker
                title="Clean Culinary & Dining Archive"
                groups={CULINARY_CATALOG_GROUPS}
                itemFilter={isCulinaryCleanAsset}
                userUploads={userUploads}
                onRemoveUserUpload={handleRemoveUserUpload}
                searchPlaceholder="Search dishes, desserts, dining spaces, yachts, botanicals..."
                selectedSrc={selectedCourse.photo}
                pageSize={24}
                columns={3}
                compact
                onSelect={(item) => {
                  updateCourse(selectedCourse.id, { photo: item.src });
                  notify(`Assigned "${item.label}" to course.`);
                }}
              />
            </div>

            {/* 6. Allergens & Custom Dietary Badges */}
            <div className="border-t border-white/10 pt-3 space-y-2 min-w-0 max-w-full">
              <div className="text-[10px] font-black uppercase tracking-wider text-zinc-300">
                Allergens &amp; Dietary Tags
              </div>
              <div className="flex flex-wrap gap-1.5 max-w-full">
                {ALLERGENS.map((a) => {
                  const active = (selectedCourse.allergens || []).includes(a.code);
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
                      {a.code} · {getAllergenLabel(a.code, lang)}
                    </button>
                  );
                })}
                {selectedCustomAllergens.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleAllergen(selectedCourse.id, tag)}
                    title="Click to remove custom tag"
                    className="px-2 py-1 rounded-lg border bg-emerald-400 text-black border-emerald-300 text-[10px] font-black cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>{tag}</span>
                    <X className="w-2.5 h-2.5" />
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={customAllergenInput}
                  onChange={(e) => setCustomAllergenInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomAllergen(selectedCourse.id, customAllergenInput);
                    }
                  }}
                  placeholder="Custom tag (e.g. Spicy, Halal, Organic)"
                  className="flex-1 min-w-0 rounded-lg bg-black/50 border border-white/15 px-2.5 py-1 text-[10.5px] text-white outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={() => addCustomAllergen(selectedCourse.id, customAllergenInput)}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-amber-400 hover:text-black text-[10px] font-black text-zinc-200 cursor-pointer shrink-0"
                >
                  + Tag
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="py-8 text-center space-y-3">
            <Sparkles className="w-6 h-6 text-amber-400 mx-auto" />
            <div className="text-xs text-zinc-300 font-semibold">Select a course or add a new dish to edit.</div>
            <button
              type="button"
              onClick={addCourse}
              className="px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-black uppercase cursor-pointer"
            >
              + Add New Dish
            </button>
          </div>
        )}

        <div className="mt-auto border-t border-white/10 pt-3 space-y-2">
          <button
            type="button"
            disabled={exportingPdf}
            onClick={handleExportVectorPdf}
            className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span className="truncate">{exportingPdf ? 'Rendering Vector PDF…' : 'Export Print-Ready Vector PDF'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="w-full py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="truncate">Print / Save Styled PDF</span>
          </button>

          {!isProUnlocked && (
            <button
              type="button"
              onClick={openLicenseModal}
              className="w-full py-2 rounded-xl border border-amber-400/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Unlock Hospitality Pro ($349)</span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
