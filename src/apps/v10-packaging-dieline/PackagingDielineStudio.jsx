import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download, FileCode2, FileJson, FileText, FolderOpen, Image as ImageIcon,
  Layers, Pause, Play, RotateCcw, Ruler, Sparkles, Upload, X
} from 'lucide-react';
import {
  DEFAULT_AGENCY_BRAND,
  WhiteLabelAgencyBar,
  drawAgencyPdfHeader,
} from '../shared/WhiteLabelAgencyBar';
import {
  ALL_V10_ASSETS,
  V10AssetPicker,
  buildV10ImageFallbackCandidates,
} from '../shared/V10AssetLibrary';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import {
  FOIL_PRESETS,
  PACKAGING_TEMPLATES,
  buildDielineGeometry,
  buildPrepressSvg,
  clampTemplateDims,
  drawDielineCanvas,
  drawFoilSweepCanvas,
  getPackagingTemplate,
} from './dielineEngine';

const STORAGE_KEY = 'v10_packaging_dieline_state_v2';

const CALIPER_OPTIONS = [
  { label: '0.18mm Label Film / Cotton', value: 0.18 },
  { label: '0.35mm 250gsm Art Paper', value: 0.35 },
  { label: '0.45mm 350gsm Luxury SBS', value: 0.45 },
  { label: '1.50mm Rigid Horology Core', value: 1.5 },
  { label: '2.00mm 1200gsm Greyboard', value: 2.0 },
];

const DEFAULT_CUSTOM_FIELDS = {
  brandTitle: false,
  brandSub: false,
  monogram: false,
  brandOrigin: false,
};

function loadSingleImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:\/\//i.test(url)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      if (img.naturalWidth > 0) resolve(img);
      else reject(new Error('Image loaded with 0 width'));
    };
    img.onerror = reject;
    img.src = url;
  });
}

async function loadImageWithV10Fallback(itemOrSrc) {
  if (!itemOrSrc) return null;
  const item = typeof itemOrSrc === 'string' ? { src: itemOrSrc } : itemOrSrc;
  const candidates = buildV10ImageFallbackCandidates(item);
  for (const candidate of candidates) {
    try {
      const img = await loadSingleImage(candidate);
      return { img, resolvedSrc: candidate };
    } catch {
      // Try next fallback extension (.webp -> .jpg -> .jpeg -> .png)
    }
  }
  return null;
}

function imageToCleanDataUrl(img, maxDim = 1400) {
  if (!img || !img.complete || img.naturalWidth <= 0) return '';
  try {
    const ratio = Math.min(maxDim / img.naturalWidth, maxDim / img.naturalHeight, 1);
    const w = Math.max(16, Math.round(img.naturalWidth * ratio));
    const h = Math.max(16, Math.round(img.naturalHeight * ratio));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    return c.toDataURL('image/jpeg', 0.88);
  } catch {
    return '';
  }
}

function sanitizeStudioState(raw) {
  const defaultTpl = PACKAGING_TEMPLATES[0];
  const src = raw && typeof raw === 'object' ? raw : {};
  const tpl = getPackagingTemplate(src.templateId || defaultTpl.id);
  const foil = FOIL_PRESETS.find((f) => f.id === src.foilId) || FOIL_PRESETS[0];
  const dims = clampTemplateDims(tpl.id, src.dims || tpl.defaults);

  const brandTitle =
    typeof src.brandTitle === 'string' ? src.brandTitle : tpl.brandingDefaults.brandTitle;
  const brandSub =
    typeof src.brandSub === 'string' ? src.brandSub : tpl.brandingDefaults.brandSub;
  const monogram =
    typeof src.monogram === 'string' ? src.monogram.slice(0, 3) : tpl.brandingDefaults.monogram;
  const brandOrigin =
    typeof src.brandOrigin === 'string' ? src.brandOrigin : tpl.brandingDefaults.brandOrigin;

  const rawCustom = src.customFields && typeof src.customFields === 'object' ? src.customFields : null;
  const customFields = {
    brandTitle: rawCustom ? Boolean(rawCustom.brandTitle) : brandTitle !== tpl.brandingDefaults.brandTitle,
    brandSub: rawCustom ? Boolean(rawCustom.brandSub) : brandSub !== tpl.brandingDefaults.brandSub,
    monogram: rawCustom ? Boolean(rawCustom.monogram) : monogram !== tpl.brandingDefaults.monogram,
    brandOrigin: rawCustom ? Boolean(rawCustom.brandOrigin) : brandOrigin !== tpl.brandingDefaults.brandOrigin,
  };

  const lightAngle = Number.isFinite(Number(src.lightAngle))
    ? Math.max(0, Math.min(100, Math.round(Number(src.lightAngle))))
    : 42;
  const artworkOpacity = Number.isFinite(Number(src.artworkOpacity))
    ? Math.max(0.15, Math.min(1, Number(src.artworkOpacity)))
    : 0.75;

  return {
    brand:
      src.brand && typeof src.brand === 'object'
        ? { ...DEFAULT_AGENCY_BRAND, ...src.brand }
        : { ...DEFAULT_AGENCY_BRAND },
    templateId: tpl.id,
    dims,
    foilId: foil.id,
    brandTitle,
    brandSub,
    monogram,
    brandOrigin,
    customFields,
    lightAngle,
    autoSweep: typeof src.autoSweep === 'boolean' ? src.autoSweep : true,
    artworkOpacity,
    showBleed: typeof src.showBleed === 'boolean' ? src.showBleed : true,
    showDimensions: typeof src.showDimensions === 'boolean' ? src.showDimensions : true,
    showLabels: typeof src.showLabels === 'boolean' ? src.showLabels : true,
    artworkSrc:
      typeof src.artworkSrc === 'string'
        ? src.artworkSrc
        : ALL_V10_ASSETS[0]?.src || '',
  };
}

function loadInitialStudioState() {
  const fallback = sanitizeStudioState({});
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return sanitizeStudioState(parsed);
  } catch {
    return fallback;
  }
}

export default function PackagingDielineStudio({ isProUnlocked, isAdmin, openLicenseModal }) {
  const initialState = useMemo(() => loadInitialStudioState(), []);

  const [brand, setBrand] = useState(initialState.brand);
  const [templateId, setTemplateId] = useState(initialState.templateId);
  const [dims, setDims] = useState(initialState.dims);
  const [dimDrafts, setDimDrafts] = useState({
    w: String(initialState.dims.w),
    h: String(initialState.dims.h),
    d: String(initialState.dims.d),
  });
  const [foilId, setFoilId] = useState(initialState.foilId);
  const [brandTitle, setBrandTitle] = useState(initialState.brandTitle);
  const [brandSub, setBrandSub] = useState(initialState.brandSub);
  const [monogram, setMonogram] = useState(initialState.monogram);
  const [brandOrigin, setBrandOrigin] = useState(initialState.brandOrigin);
  const [customFields, setCustomFields] = useState(initialState.customFields);

  const [lightAngle, setLightAngle] = useState(initialState.lightAngle);
  const [autoSweep, setAutoSweep] = useState(initialState.autoSweep);
  const [artworkOpacity, setArtworkOpacity] = useState(initialState.artworkOpacity);
  const [showBleed, setShowBleed] = useState(initialState.showBleed);
  const [showDimensions, setShowDimensions] = useState(initialState.showDimensions);
  const [showLabels, setShowLabels] = useState(initialState.showLabels);
  const [artworkSrc, setArtworkSrc] = useState(initialState.artworkSrc);
  const [artworkThumb, setArtworkThumb] = useState('');
  const [userUploads, setUserUploads] = useState([]);
  const [loadedArtwork, setLoadedArtwork] = useState({ src: '', img: null });
  const [exportStatus, setExportStatus] = useState('');

  const dielineCanvasRef = useRef(null);
  const foilCanvasRef = useRef(null);
  const uploadInputRef = useRef(null);
  const jsonInputRef = useRef(null);

  const artworkImg = artworkSrc && loadedArtwork.src === artworkSrc ? loadedArtwork.img : null;

  const activeTemplate = useMemo(
    () => getPackagingTemplate(templateId),
    [templateId]
  );

  const activeFoil = useMemo(
    () => FOIL_PRESETS.find((f) => f.id === foilId) || FOIL_PRESETS[0],
    [foilId]
  );

  const geo = useMemo(() => buildDielineGeometry(templateId, dims), [templateId, dims]);

  const notifyStatus = useCallback((msg) => {
    setExportStatus(msg);
  }, []);

  // Auto-save studio state to localStorage (excludes 60fps lightAngle ticks to avoid storage thrashing)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const payload = {
      schema: 'v10-packaging-dieline-v2',
      savedAt: new Date().toISOString(),
      brand,
      templateId,
      dims,
      foilId,
      brandTitle,
      brandSub,
      monogram,
      brandOrigin,
      customFields,
      autoSweep,
      artworkOpacity,
      showBleed,
      showDimensions,
      showLabels,
      artworkSrc,
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Fallback if large uploaded base64 exceeds localStorage quota
      try {
        const lean = {
          ...payload,
          artworkSrc: artworkSrc.startsWith('data:') ? '' : artworkSrc,
          brand: {
            ...brand,
            logoDataUrl: brand.logoDataUrl?.length > 120000 ? '' : brand.logoDataUrl,
          },
        };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lean));
      } catch {
        // Ignore storage errors
      }
    }
  }, [
    brand,
    templateId,
    dims,
    foilId,
    brandTitle,
    brandSub,
    monogram,
    brandOrigin,
    customFields,
    autoSweep,
    artworkOpacity,
    showBleed,
    showDimensions,
    showLabels,
    artworkSrc,
  ]);

  // Load selected artwork image using buildV10ImageFallbackCandidates
  useEffect(() => {
    if (!artworkSrc) return undefined;
    let active = true;
    loadImageWithV10Fallback({ src: artworkSrc, thumb: artworkThumb }).then((result) => {
      if (!active) return;
      if (result?.img) {
        setLoadedArtwork({ src: artworkSrc, img: result.img });
      } else {
        setLoadedArtwork({ src: artworkSrc, img: null });
      }
    });
    return () => {
      active = false;
    };
  }, [artworkSrc, artworkThumb]);

  // Smooth 60fps Foil & Spot-UV light sweep animation
  useEffect(() => {
    if (!autoSweep) return undefined;
    let rafId = 0;
    const start = performance.now();
    const tick = (now) => {
      const elapsed = (now - start) / 1000;
      const wave = 50 + Math.sin(elapsed * 1.15) * 44;
      setLightAngle(Math.round(wave));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoSweep]);

  // Render 2D Pre-Press Vector Canvas
  useEffect(() => {
    const canvas = dielineCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    drawDielineCanvas(ctx, canvas.width, canvas.height, geo, {
      artworkImg,
      artworkOpacity,
      showBleed,
      showDimensions,
      showLabels,
      foilPreset: activeFoil,
      brandTitle,
      brandSub,
      brandOrigin,
    });
  }, [
    geo,
    artworkImg,
    artworkOpacity,
    showBleed,
    showDimensions,
    showLabels,
    activeFoil,
    brandTitle,
    brandSub,
    brandOrigin,
  ]);

  // Render Proportional Foil & Spot-UV Simulator Canvas
  useEffect(() => {
    const canvas = foilCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    drawFoilSweepCanvas(ctx, canvas.width, canvas.height, {
      artworkImg,
      foilPreset: activeFoil,
      lightAngle,
      brandTitle,
      brandSub,
      monogram,
      brandOrigin,
      frontW: geo.frontFace.w,
      frontH: geo.frontFace.h,
    });
  }, [
    artworkImg,
    activeFoil,
    lightAngle,
    brandTitle,
    brandSub,
    monogram,
    brandOrigin,
    geo.frontFace.w,
    geo.frontFace.h,
  ]);

  // Smart template switch: updates defaults for untouched branding fields while preserving user-edited fields
  const handleTemplateSelect = (tpl) => {
    const nextDims = clampTemplateDims(tpl.id, tpl.defaults);
    setTemplateId(tpl.id);
    setDims(nextDims);
    setDimDrafts({
      w: String(nextDims.w),
      h: String(nextDims.h),
      d: String(nextDims.d),
    });

    const nextDef = tpl.brandingDefaults;
    if (!customFields.brandTitle) setBrandTitle(nextDef.brandTitle);
    if (!customFields.brandSub) setBrandSub(nextDef.brandSub);
    if (!customFields.monogram) setMonogram(nextDef.monogram);
    if (!customFields.brandOrigin) setBrandOrigin(nextDef.brandOrigin);
  };

  const handleDimChange = (key, rawVal) => {
    setDimDrafts((prev) => ({ ...prev, [key]: rawVal }));
    if (rawVal === '' || rawVal === '-' || rawVal === '.') return;
    const parsed = Number(rawVal);
    if (!Number.isFinite(parsed)) return;
    setDims((prev) => clampTemplateDims(templateId, { ...prev, [key]: parsed }));
  };

  const handleDimBlur = (key) => {
    const raw = dimDrafts[key];
    const parsed = Number(raw);
    const nextDims = clampTemplateDims(templateId, {
      ...dims,
      [key]: Number.isFinite(parsed) && raw !== '' ? parsed : activeTemplate.defaults[key],
    });
    setDims(nextDims);
    setDimDrafts({
      w: String(nextDims.w),
      h: String(nextDims.h),
      d: String(nextDims.d),
    });
  };

  const handleResetPreset = () => {
    const defDims = clampTemplateDims(activeTemplate.id, activeTemplate.defaults);
    setDims(defDims);
    setDimDrafts({
      w: String(defDims.w),
      h: String(defDims.h),
      d: String(defDims.d),
    });
    setFoilId(FOIL_PRESETS[0].id);
    setBrandTitle(activeTemplate.brandingDefaults.brandTitle);
    setBrandSub(activeTemplate.brandingDefaults.brandSub);
    setMonogram(activeTemplate.brandingDefaults.monogram);
    setBrandOrigin(activeTemplate.brandingDefaults.brandOrigin);
    setCustomFields({ ...DEFAULT_CUSTOM_FIELDS });
    setArtworkOpacity(0.75);
    setShowBleed(true);
    setShowDimensions(true);
    setShowLabels(true);
    notifyStatus(`Reset "${activeTemplate.name}" to factory parametric & luxury branding defaults.`);
  };

  const handleSaveJson = () => {
    const project = {
      schema: 'v10-packaging-dieline-v2',
      savedAt: new Date().toISOString(),
      brand,
      templateId,
      dims: clampTemplateDims(templateId, dims),
      foilId,
      brandTitle,
      brandSub,
      monogram,
      brandOrigin,
      customFields,
      lightAngle,
      autoSweep,
      artworkOpacity,
      showBleed,
      showDimensions,
      showLabels,
      artworkSrc,
    };
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json;charset=utf-8' });
    triggerDownload(
      blob,
      `V10_Packaging_Project_${activeTemplate.id}_${geo.inputW}x${geo.inputH}x${geo.inputD}mm.json`
    );
    notifyStatus('Saved complete Packaging Die-Line project archive (.JSON).');
  };

  const handleLoadJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const restored = sanitizeStudioState(parsed);
        setBrand(restored.brand);
        setTemplateId(restored.templateId);
        setDims(restored.dims);
        setDimDrafts({
          w: String(restored.dims.w),
          h: String(restored.dims.h),
          d: String(restored.dims.d),
        });
        setFoilId(restored.foilId);
        setBrandTitle(restored.brandTitle);
        setBrandSub(restored.brandSub);
        setMonogram(restored.monogram);
        setBrandOrigin(restored.brandOrigin);
        setCustomFields(restored.customFields);
        setLightAngle(restored.lightAngle);
        setAutoSweep(restored.autoSweep);
        setArtworkOpacity(restored.artworkOpacity);
        setShowBleed(restored.showBleed);
        setShowDimensions(restored.showDimensions);
        setShowLabels(restored.showLabels);
        setArtworkSrc(restored.artworkSrc);
        setArtworkThumb('');
        notifyStatus(`Loaded project "${file.name}" (${getPackagingTemplate(restored.templateId).name}).`);
      } catch {
        notifyStatus('Could not parse .JSON file — please select a valid V10 Packaging project JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleUploadArtwork = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const dataUrl = reader.result;
        setArtworkSrc(dataUrl);
        setArtworkThumb('');
        setUserUploads((prev) => [
          {
            id: `upload-${Date.now()}`,
            src: dataUrl,
            thumb: dataUrl,
            label: file.name.replace(/\.[^.]+$/, ''),
            category: 'userUploads',
          },
          ...prev.slice(0, 11),
        ]);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleExportSvg = () => {
    if (!isProUnlocked) return openLicenseModal?.();
    const artworkDataUrl = artworkImg ? imageToCleanDataUrl(artworkImg, 1200) : '';
    const svg = buildPrepressSvg(geo, {
      templateName: activeTemplate.name,
      boardSpec: activeTemplate.boardSpec,
      brandTitle,
      brandSub,
      monogram,
      brandOrigin,
      foilLabel: activeFoil.name,
      foilAccent: activeFoil.accent,
      agencyBrand: brand,
      artworkDataUrl,
      artworkOpacity,
    });
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    triggerDownload(
      blob,
      `V10_PrePress_Dieline_${activeTemplate.id}_${geo.inputW}x${geo.inputH}x${geo.inputD}mm.svg`
    );
    notifyStatus(
      'Exported separated Pre-Press .SVG (Metadata / Artwork / Bleed / Glue / Fold / Cut / Foil-SpotUV / Dimensions).'
    );
  };

  const handleExport4KBoard = async () => {
    if (!isProUnlocked) return openLicenseModal?.();
    const board = document.createElement('canvas');
    board.width = 3840;
    board.height = 2160;
    const ctx = board.getContext('2d');

    ctx.fillStyle = '#07090F';
    ctx.fillRect(0, 0, 3840, 2160);

    // Top White-Label Header Band (with optional Agency Logo)
    const accent = brand.enabled && brand.accentColor ? brand.accentColor : '#D4AF37';
    ctx.fillStyle = '#0C101B';
    ctx.fillRect(0, 0, 3840, 220);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 216, 3840, 4);

    let headerTextX = 96;
    if (brand.enabled && brand.logoDataUrl) {
      try {
        const logoImg = await loadSingleImage(brand.logoDataUrl);
        const maxLogoW = 150;
        const maxLogoH = 128;
        const ratio = Math.min(maxLogoW / logoImg.naturalWidth, maxLogoH / logoImg.naturalHeight);
        const lw = Math.max(36, Math.round(logoImg.naturalWidth * ratio));
        const lh = Math.max(36, Math.round(logoImg.naturalHeight * ratio));
        ctx.drawImage(logoImg, 96, Math.round((216 - lh) / 2), lw, lh);
        headerTextX = 96 + lw + 36;
      } catch {
        // Ignore broken logo data URL
      }
    }

    const agencyHeading =
      brand.enabled && brand.agencyName
        ? brand.agencyName.toUpperCase()
        : 'V10 PACKAGING PRE-PRESS STUDIO';
    const agencyContact =
      brand.enabled && (brand.tagline || brand.email)
        ? [brand.tagline, brand.email].filter(Boolean).join('  ·  ')
        : '';

    ctx.fillStyle = accent;
    ctx.font = '800 30px Inter, system-ui, sans-serif';
    ctx.fillText(agencyHeading, headerTextX, 74, 2150);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 50px Inter, system-ui, sans-serif';
    ctx.fillText(
      `${activeTemplate.name.toUpperCase()} — ${(brandTitle || 'UNTITLED').toUpperCase()}`,
      headerTextX,
      138,
      2150
    );

    if (agencyContact) {
      ctx.fillStyle = '#94A3B8';
      ctx.font = '600 22px Inter, system-ui, sans-serif';
      ctx.fillText(agencyContact, headerTextX, 184, 2150);
    }

    ctx.textAlign = 'right';
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '700 26px monospace';
    ctx.fillText(
      `FLAT: ${geo.flatWidthMm}×${geo.flatHeightMm}mm  |  WITH BLEED: ${geo.withBleedWidthMm}×${geo.withBleedHeightMm}mm`,
      3744,
      86
    );
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 24px monospace';
    ctx.fillText(
      `BLEED: ${geo.bleedMm}mm  |  CALIPER: ${geo.caliperMm}mm  |  FRONT: ${geo.frontFace.w}×${geo.frontFace.h}mm`,
      3744,
      132
    );
    ctx.fillStyle = accent;
    ctx.font = '800 26px monospace';
    ctx.fillText(`FINISH: ${activeFoil.name.toUpperCase()}`, 3744, 180);
    ctx.textAlign = 'left';

    // Left panel: Hi-res 2D Die-line schematic
    const leftCanvas = document.createElement('canvas');
    leftCanvas.width = 2320;
    leftCanvas.height = 1520;
    drawDielineCanvas(leftCanvas.getContext('2d'), 2320, 1520, geo, {
      artworkImg,
      artworkOpacity,
      showBleed,
      showDimensions,
      showLabels,
      foilPreset: activeFoil,
      brandTitle,
      brandSub,
      brandOrigin,
    });
    ctx.drawImage(leftCanvas, 96, 276);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 3;
    ctx.strokeRect(96, 276, 2320, 1520);

    // Right panel: Proportional Foil / Spot-UV finish hero proof
    const rightCanvas = document.createElement('canvas');
    rightCanvas.width = 1240;
    rightCanvas.height = 1520;
    drawFoilSweepCanvas(rightCanvas.getContext('2d'), 1240, 1520, {
      artworkImg,
      foilPreset: activeFoil,
      lightAngle: autoSweep ? 48 : lightAngle,
      brandTitle,
      brandSub,
      monogram,
      brandOrigin,
      frontW: geo.frontFace.w,
      frontH: geo.frontFace.h,
    });
    ctx.drawImage(rightCanvas, 2504, 276);
    ctx.strokeRect(2504, 276, 1240, 1520);

    // Bottom Spec Legend Strip
    ctx.fillStyle = '#0D121F';
    ctx.fillRect(96, 1846, 3648, 224);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.strokeRect(96, 1846, 3648, 224);

    const dimSummary =
      templateId === 'cosmetic-label'
        ? `${geo.inputW} × ${geo.inputH} mm (+${geo.inputD}mm Overlap)`
        : `${geo.inputW} × ${geo.inputH} × ${geo.inputD} mm`;

    const legendItems = [
      { color: '#F43F5E', label: 'CUT LINE (SOLID)', val: dimSummary },
      { color: '#38BDF8', label: 'FOLD / CREASE (DASHED)', val: `Board Caliper ${geo.caliperMm} mm` },
      {
        color: '#10B981',
        label: 'OUTER BLEED',
        val: `${geo.bleedMm}mm · ${geo.withBleedWidthMm}×${geo.withBleedHeightMm}mm`,
      },
      { color: '#F59E0B', label: 'GLUE / STOCK SPEC', val: activeTemplate.boardSpec },
      { color: accent, label: 'METALLIC FOIL / UV', val: activeFoil.name },
    ];
    legendItems.forEach((item, idx) => {
      const lx = 140 + idx * 715;
      ctx.fillStyle = item.color;
      ctx.fillRect(lx, 1902, 26, 26);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '800 22px Inter, system-ui, sans-serif';
      ctx.fillText(item.label, lx + 42, 1924, 620);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 26px Inter, system-ui, sans-serif';
      ctx.fillText(item.val, lx, 1990, 675);
    });

    board.toBlob((blob) => {
      if (blob) {
        triggerDownload(
          blob,
          `V10_4K_Packaging_Board_${activeTemplate.id}_${geo.inputW}x${geo.inputH}mm.png`
        );
        notifyStatus('Exported 3840×2160 4K Packaging Presentation Board PNG.');
      }
    }, 'image/png');
  };

  const handleExportPdf = async () => {
    if (!isProUnlocked) return openLicenseModal?.();
    const pdf = new VectorPdfBuilder({ bgHex: '#ffffff' });
    const logoJpeg =
      brand.enabled && brand.logoDataUrl
        ? await imageUrlToPdfJpeg(brand.logoDataUrl, 160, 160)
        : null;

    // Render crisp high-resolution offscreen canvases so PDF preserves exact proportions & Unicode
    const pdfDielineCanvas = document.createElement('canvas');
    pdfDielineCanvas.width = 1600;
    pdfDielineCanvas.height = 860;
    drawDielineCanvas(pdfDielineCanvas.getContext('2d'), 1600, 860, geo, {
      artworkImg,
      artworkOpacity,
      showBleed,
      showDimensions,
      showLabels,
      foilPreset: activeFoil,
      brandTitle,
      brandSub,
      brandOrigin,
    });

    const pdfFoilCanvas = document.createElement('canvas');
    pdfFoilCanvas.width = 960;
    pdfFoilCanvas.height = 680;
    drawFoilSweepCanvas(pdfFoilCanvas.getContext('2d'), 960, 680, {
      artworkImg,
      foilPreset: activeFoil,
      lightAngle: autoSweep ? 48 : lightAngle,
      brandTitle,
      brandSub,
      monogram,
      brandOrigin,
      frontW: geo.frontFace.w,
      frontH: geo.frontFace.h,
    });

    const dielineJpeg = await imageUrlToPdfJpeg(
      pdfDielineCanvas.toDataURL('image/jpeg', 0.93),
      1200,
      645
    );
    const foilJpeg = await imageUrlToPdfJpeg(
      pdfFoilCanvas.toDataURL('image/jpeg', 0.93),
      720,
      510
    );

    drawAgencyPdfHeader(pdf, brand, {
      title: 'PACKAGING DIE-LINE & FOIL PRE-PRESS SPEC',
      subtitle: `${activeTemplate.name} · ${activeFoil.short}`,
      docRef: `V10-DIE-${Date.now().toString().slice(-6)}`,
      logoJpeg,
      isProUnlocked,
    });

    // Engineering summary cards
    pdf.rect(40, 108, 515, 76, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.7 });
    pdf.text('STRUCTURAL TEMPLATE', 52, 125, { size: 7.5, font: 'F2', color: '#64748b' });
    pdf.text(activeTemplate.name, 52, 140, { size: 10.5, font: 'F2', color: '#0f172a' });
    pdf.text(`Stock: ${activeTemplate.boardSpec}`, 52, 156, { size: 8, font: 'F1', color: '#475569' });
    pdf.text(`Finish: ${activeFoil.name}`, 52, 170, { size: 8, font: 'F2', color: '#b45309' });

    const dimTitle =
      templateId === 'cosmetic-label' ? 'WRAP W x H + OVERLAP' : 'DIMENSIONS (W x H x D)';
    const dimValue =
      templateId === 'cosmetic-label'
        ? `${geo.inputW} x ${geo.inputH} + ${geo.inputD} mm`
        : `${geo.inputW} x ${geo.inputH} x ${geo.inputD} mm`;

    pdf.text(dimTitle, 254, 125, { size: 7.5, font: 'F2', color: '#64748b' });
    pdf.text(dimValue, 254, 140, { size: 10.5, font: 'F2', color: '#0f172a' });
    pdf.text(`Bleed: ${geo.bleedMm}mm | Caliper: ${geo.caliperMm}mm`, 254, 156, {
      size: 8,
      font: 'F1',
      color: '#475569',
    });
    pdf.text(`Front Ratio: ${(geo.frontFace.w / geo.frontFace.h).toFixed(2)}:1`, 254, 170, {
      size: 8,
      font: 'F1',
      color: '#475569',
    });

    pdf.text('FLAT SHEET / WITH BLEED', 422, 125, { size: 7.5, font: 'F2', color: '#64748b' });
    pdf.text(`${geo.flatWidthMm} x ${geo.flatHeightMm} mm`, 422, 140, {
      size: 10.5,
      font: 'F2',
      color: '#0f172a',
    });
    pdf.text(`With Bleed: ${geo.withBleedWidthMm} x ${geo.withBleedHeightMm} mm`, 422, 156, {
      size: 7.8,
      font: 'F2',
      color: '#047857',
    });
    pdf.text(`Caliper Comp: +${geo.calComp} mm`, 422, 170, {
      size: 7.8,
      font: 'F1',
      color: '#475569',
    });

    if (dielineJpeg) {
      pdf.text('1. PARAMETRIC 2D PRE-PRESS VECTOR DIE-LINE (CUT / FOLD / BLEED / GLUE)', 40, 204, {
        size: 9.2,
        font: 'F2',
        color: '#0f172a',
      });
      // Exact 1600:860 aspect ratio -> 515 x 277 pt (zero stretching)
      pdf.addJpegImage(dielineJpeg, 40, 214, 515, 277);
    }

    // Section 2: Proportional Foil Proof (exact 960:680 aspect ratio inside framed box)
    pdf.text('2. PROPORTIONAL METALLIC FOIL / SPOT-UV PROOF & PRESS LEGEND', 40, 512, {
      size: 9.2,
      font: 'F2',
      color: '#0f172a',
    });
    pdf.rect(40, 522, 226, 240, { fill: '#090b10', stroke: '#cbd5e1', lineWidth: 0.7 });
    if (foilJpeg) {
      pdf.addJpegImage(foilJpeg, 44, 534, 218, 154);
    }
    pdf.text(`FRONT FACE: ${geo.frontFace.w} x ${geo.frontFace.h} mm`, 52, 712, {
      size: 8,
      font: 'F2',
      color: '#f8fafc',
    });
    pdf.text(`FINISH: ${activeFoil.name}`, 52, 726, {
      size: 7.5,
      font: 'F1',
      color: '#fbbf24',
    });
    pdf.text(
      `MONOGRAM: ${(monogram || 'NONE').toUpperCase()} | ORIGIN: ${brandOrigin.trim() || 'OMITTED'}`,
      52,
      740,
      {
        size: 7,
        font: 'F1',
        color: '#cbd5e1',
      }
    );

    // Press Production Notes right of foil proof
    const rx = 278;
    pdf.rect(rx, 522, 277, 240, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.7 });
    pdf.text('PRE-PRESS PRODUCTION CHECKLIST', rx + 14, 542, {
      size: 9.2,
      font: 'F2',
      color: '#0f172a',
    });
    const rows = [
      ['Cut Lines (Red #F43F5E)', '1pt overprint spot stroke — Die-Cut Blade'],
      ['Crease / Fold (Cyan #38BDF8)', `Dashed crease rule (${geo.caliperMm}mm caliper comp)`],
      [
        'Outer Bleed (Green #10B981)',
        `${geo.bleedMm}mm uniform bleed (${geo.withBleedWidthMm} x ${geo.withBleedHeightMm} mm)`,
      ],
      [
        templateId === 'cosmetic-label'
          ? 'Overlap Seam (Amber #F59E0B)'
          : 'Glue Flap (Amber #F59E0B)',
        'Keep varnish & metallic foil 100% free of adhesive zone',
      ],
      ['Foil / Spot-UV Spot Plate', `${activeFoil.name} — separate vector spot plate`],
      ['Brand Foil Title & Subtitle', `${brandTitle || '-'} / ${brandSub || '-'}`],
      ['Origin / Footer Line', brandOrigin.trim() || 'None (Omitted by operator)'],
    ];
    let ry = 562;
    rows.forEach(([k, v]) => {
      pdf.text(k, rx + 14, ry, { size: 7.6, font: 'F2', color: '#1e293b' });
      pdf.text(v, rx + 14, ry + 10, { size: 7.2, font: 'F1', color: '#475569' });
      ry += 28;
    });

    triggerDownload(
      pdf.buildBlob(),
      `V10_Packaging_Dieline_Spec_${activeTemplate.id}_${geo.inputW}x${geo.inputH}mm.pdf`
    );
    notifyStatus('Exported Vector Packaging Die-Line & Foil Pre-Press PDF.');
  };

  const frontAspectDisplay = (geo.frontFace.w / Math.max(1, geo.frontFace.h)).toFixed(2);

  return (
    <div className="flex-1 bg-[#07090f] text-zinc-100 p-4 sm:p-6">
      <div className="max-w-[1640px] mx-auto space-y-5">
        <WhiteLabelAgencyBar
          brand={brand}
          onChange={setBrand}
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
        />

        {/* Project Persistence Control Strip (Auto-Save + Save/Load .JSON + Reset Preset) */}
        <div className="rounded-2xl border border-white/10 bg-[#0d111a] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-[11px]">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-black uppercase tracking-wider text-[10px]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Auto-Saved Locally</span>
            </span>
            <span className="text-zinc-400 hidden sm:inline">
              Active Template: <strong className="text-white">{activeTemplate.name}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={jsonInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleLoadJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleSaveJson}
              className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-400 text-amber-200 hover:text-black border border-amber-400/40 text-[10.5px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5" />
              <span>Save .JSON</span>
            </button>
            <button
              type="button"
              onClick={() => jsonInputRef.current?.click()}
              className="px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-400 text-sky-200 hover:text-black border border-sky-400/40 text-[10.5px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              <span>Load .JSON</span>
            </button>
            <button
              type="button"
              onClick={handleResetPreset}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-zinc-200 hover:text-white border border-white/15 text-[10.5px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Preset</span>
            </button>
          </div>
        </div>

        {/* Template Selector Strip */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5">
          {PACKAGING_TEMPLATES.map((tpl) => {
            const active = tpl.id === templateId;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleTemplateSelect(tpl)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-br from-amber-500/20 to-emerald-500/10 border-amber-400 text-white shadow-lg'
                    : 'bg-[#0d111a] border-white/10 text-zinc-300 hover:border-white/25'
                }`}
              >
                <div className="text-[9px] font-black uppercase tracking-widest text-amber-300">
                  {tpl.category}
                </div>
                <div className="text-xs font-black mt-1 leading-snug">{tpl.name}</div>
                <div className="text-[10px] text-zinc-400 mt-1 font-mono">
                  {tpl.id === 'cosmetic-label'
                    ? `${tpl.defaults.w}×${tpl.defaults.h}mm (+${tpl.defaults.d}mm)`
                    : `${tpl.defaults.w}×${tpl.defaults.h}×${tpl.defaults.d}mm`}
                </div>
              </button>
            );
          })}
        </div>

        {/* Main 3-Column Studio Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left Column: Parametric Controls + Artwork Picker */}
          <div className="xl:col-span-4 space-y-4">
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-300">
                  <Ruler className="w-4 h-4 shrink-0" />
                  <span>Parametric Millimeter Specs</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-300 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-400/30 shrink-0">
                  Flat {geo.flatWidthMm}×{geo.flatHeightMm}mm
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {(['w', 'h', 'd']).map((key) => {
                  const f = activeTemplate.dimFields[key];
                  return (
                    <label key={key} className="block min-w-0">
                      <span
                        title={`${f.label} — Valid range: ${f.min}–${f.max} mm`}
                        className="text-[9.5px] font-bold uppercase text-zinc-400 block truncate"
                      >
                        {f.label}
                      </span>
                      <input
                        type="number"
                        min={f.min}
                        max={f.max}
                        step={1}
                        value={dimDrafts[key]}
                        onChange={(e) => handleDimChange(key, e.target.value)}
                        onBlur={() => handleDimBlur(key)}
                        className="mt-1 w-full px-2.5 py-2 rounded-xl bg-black/60 border border-white/15 focus:border-amber-400 text-xs font-mono font-bold text-white outline-none"
                      />
                      <span className="text-[9px] text-zinc-500 font-mono mt-0.5 block">
                        {f.min}–{f.max}mm
                      </span>
                    </label>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase text-zinc-400 block mb-1.5">Outer Bleed</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[3, 5].map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setDims((prev) => clampTemplateDims(templateId, { ...prev, bleed: b }))}
                        className={`py-2 rounded-xl text-xs font-black border cursor-pointer ${
                          dims.bleed === b
                            ? 'bg-emerald-400 text-black border-emerald-300'
                            : 'bg-black/50 text-zinc-300 border-white/10'
                        }`}
                      >
                        {b}mm Bleed
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block">
                  <span className="text-[10px] font-bold uppercase text-zinc-400">Board Caliper</span>
                  <select
                    value={dims.caliper}
                    onChange={(e) =>
                      setDims((prev) =>
                        clampTemplateDims(templateId, { ...prev, caliper: Number(e.target.value) })
                      )
                    }
                    className="mt-1.5 w-full px-2.5 py-2 rounded-xl bg-black/60 border border-white/15 text-xs font-bold text-white outline-none"
                  >
                    {CALIPER_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Foil & Emboss Identity (4 editable fields) */}
              <div className="pt-3 border-t border-white/10 space-y-2.5">
                <div className="text-[10px] font-black uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Metallic Foil &amp; Spot-UV Finish</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {FOIL_PRESETS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFoilId(f.id)}
                      className={`px-2.5 py-2 rounded-xl border text-[11px] font-bold flex items-center gap-2 cursor-pointer ${
                        foilId === f.id
                          ? 'bg-white/15 border-amber-400 text-white'
                          : 'bg-black/40 border-white/10 text-zinc-300 hover:bg-white/5'
                      }`}
                    >
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: f.accent }} />
                      <span className="truncate">{f.short}</span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <label className="col-span-2 block">
                    <span className="text-[10px] font-bold uppercase text-zinc-400">Brand Foil Title</span>
                    <input
                      type="text"
                      value={brandTitle}
                      onChange={(e) => {
                        setBrandTitle(e.target.value);
                        setCustomFields((prev) => ({ ...prev, brandTitle: true }));
                      }}
                      placeholder="MAISON AURELIA"
                      className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 focus:border-amber-400 text-xs text-white outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[10px] font-bold uppercase text-zinc-400">Monogram</span>
                    <input
                      type="text"
                      maxLength={3}
                      value={monogram}
                      onChange={(e) => {
                        setMonogram(e.target.value);
                        setCustomFields((prev) => ({ ...prev, monogram: true }));
                      }}
                      placeholder="MA"
                      className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 focus:border-amber-400 text-xs font-bold uppercase text-white outline-none"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-[10px] font-bold uppercase text-zinc-400">Subtitle / Net Volume</span>
                  <input
                    type="text"
                    value={brandSub}
                    onChange={(e) => {
                      setBrandSub(e.target.value);
                      setCustomFields((prev) => ({ ...prev, brandSub: true }));
                    }}
                    placeholder={activeTemplate.brandingDefaults.brandSub}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 focus:border-amber-400 text-xs text-white outline-none"
                  />
                </label>

                <label className="block">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase text-zinc-400">
                      Origin / Footer Cities (Optional)
                    </span>
                    {brandOrigin && (
                      <button
                        type="button"
                        onClick={() => {
                          setBrandOrigin('');
                          setCustomFields((prev) => ({ ...prev, brandOrigin: true }));
                        }}
                        className="text-[9.5px] font-bold text-zinc-400 hover:text-amber-300 cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={brandOrigin}
                    onChange={(e) => {
                      setBrandOrigin(e.target.value);
                      setCustomFields((prev) => ({ ...prev, brandOrigin: true }));
                    }}
                    placeholder="Leave blank to hide footer line (e.g. PARIS · GENÈVE · MILAN)"
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 focus:border-amber-400 text-xs text-white placeholder:text-zinc-500 outline-none"
                  />
                </label>
              </div>
            </div>

            {/* Artwork Drop-In & V10 Asset Library */}
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-zinc-200 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-emerald-400" />
                  <span>Hero Panel Artwork</span>
                </span>
                <div className="flex items-center gap-1.5">
                  {artworkSrc && (
                    <button
                      type="button"
                      onClick={() => {
                        setArtworkSrc('');
                        setArtworkThumb('');
                      }}
                      title="Remove panel artwork (pure obsidian board)"
                      className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-zinc-300 hover:text-red-200 border border-white/10 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                      <span>Clear</span>
                    </button>
                  )}
                  <input
                    ref={uploadInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleUploadArtwork}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => uploadInputRef.current?.click()}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-400 text-emerald-200 hover:text-black border border-emerald-400/40 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                  >
                    <Upload className="w-3 h-3" />
                    <span>Upload Art</span>
                  </button>
                </div>
              </div>

              <label className="block">
                <div className="flex justify-between text-[10px] text-zinc-400 font-bold uppercase">
                  <span>Artwork Opacity on Substrate</span>
                  <span>{Math.round(artworkOpacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.15}
                  max={1}
                  step={0.05}
                  value={artworkOpacity}
                  onChange={(e) => setArtworkOpacity(Number(e.target.value))}
                  className="w-full accent-amber-400 mt-1"
                />
              </label>

              <V10AssetPicker
                title="Drop-In V10 Luxury Surfaces"
                selectedSrc={artworkSrc}
                userUploads={userUploads}
                onRemoveUserUpload={(item) =>
                  setUserUploads((prev) => prev.filter((u) => u.id !== item.id))
                }
                onSelect={(item) => {
                  setArtworkSrc(item.src);
                  setArtworkThumb(item.thumb || '');
                }}
                pageSize={24}
                columns={3}
                compact
              />
            </div>
          </div>

          {/* Right 8 Columns: 2D Vector Die-Line Canvas + Proportional Foil Light Sweep Simulator + Exports */}
          <div className="xl:col-span-8 space-y-5">
            {/* 2D Vector Die-Line Canvas */}
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] overflow-hidden">
              <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 bg-black/30">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-rose-400" />
                  <span className="text-xs font-black uppercase tracking-wider text-white">
                    2D Pre-Press Vector Die-Line Schematic
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold">
                  <span className="inline-flex items-center gap-1 text-rose-300">
                    <span className="w-2.5 h-0.5 bg-rose-500 inline-block" /> Cut
                  </span>
                  <span className="inline-flex items-center gap-1 text-sky-300">
                    <span className="w-2.5 h-0.5 bg-sky-400 inline-block" /> Fold/Crease
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <span className="w-2.5 h-0.5 bg-emerald-400 inline-block" /> {geo.bleedMm}mm Bleed
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-300">
                    <span className="w-2.5 h-2.5 bg-amber-500/40 border border-amber-400 inline-block" />{' '}
                    {templateId === 'cosmetic-label' ? 'Overlap' : 'Glue'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowBleed((v) => !v)}
                    className={`px-2 py-0.5 rounded border cursor-pointer ${
                      showBleed ? 'border-emerald-400/50 text-emerald-300' : 'border-white/10 text-zinc-500'
                    }`}
                  >
                    Bleed
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDimensions((v) => !v)}
                    className={`px-2 py-0.5 rounded border cursor-pointer ${
                      showDimensions ? 'border-sky-400/50 text-sky-300' : 'border-white/10 text-zinc-500'
                    }`}
                  >
                    mm Specs
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowLabels((v) => !v)}
                    className={`px-2 py-0.5 rounded border cursor-pointer ${
                      showLabels ? 'border-amber-400/50 text-amber-300' : 'border-white/10 text-zinc-500'
                    }`}
                  >
                    Labels
                  </button>
                </div>
              </div>
              <div className="p-3 bg-[#06080e]">
                <canvas
                  ref={dielineCanvasRef}
                  width={1160}
                  height={620}
                  className="w-full h-auto rounded-xl border border-white/10"
                />
              </div>
            </div>

            {/* Bottom Split: Proportional Foil Light Sweep Simulator + Commercial Exports */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 rounded-2xl border border-amber-400/30 bg-[#0d111a] overflow-hidden">
                <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 bg-black/30">
                  <div className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5 min-w-0">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span className="truncate">{activeFoil.name} &amp; Spot-UV Sweep</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      title="Live front-face aspect ratio synced to parametric W × H"
                      className="text-[10px] font-mono text-zinc-300 px-2 py-0.5 rounded bg-white/5 border border-white/10"
                    >
                      {geo.frontFace.w}×{geo.frontFace.h}mm ({frontAspectDisplay}:1)
                    </span>
                    <button
                      type="button"
                      onClick={() => setAutoSweep((v) => !v)}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[10px] font-black uppercase text-white flex items-center gap-1 cursor-pointer"
                    >
                      {autoSweep ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                      <span>{autoSweep ? 'Pause Light' : 'Sweep Light'}</span>
                    </button>
                  </div>
                </div>
                <div className="p-3 bg-[#06080e] space-y-2.5">
                  <canvas
                    ref={foilCanvasRef}
                    width={640}
                    height={460}
                    className="w-full h-auto rounded-xl border border-white/10"
                  />
                  <div className="flex items-center gap-3 px-1">
                    <span className="text-[10px] font-bold uppercase text-zinc-400 shrink-0">
                      Specular Angle
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={lightAngle}
                      onChange={(e) => {
                        setAutoSweep(false);
                        setLightAngle(Number(e.target.value));
                      }}
                      className="flex-1 accent-amber-400"
                    />
                    <span className="text-[10px] font-mono text-amber-300 w-9 text-right">
                      {lightAngle}°
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#0d111a] p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="text-xs font-black uppercase tracking-wider text-emerald-300">
                    Press-Ready Commercial Exports
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Export print-house separated vector die-lines, multi-layer pre-press spec sheets, or 4K client presentation boards — 100% locally in your browser.
                  </p>

                  <div className="rounded-xl bg-black/40 border border-white/10 p-3 space-y-1.5 text-[11px]">
                    <div className="flex justify-between gap-2">
                      <span className="text-zinc-400 shrink-0">Stock Spec:</span>
                      <span className="font-bold text-white text-right">{activeTemplate.boardSpec}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-zinc-400 shrink-0">
                        {templateId === 'cosmetic-label' ? 'Wrap + Overlap:' : 'Dimensions:'}
                      </span>
                      <span className="font-mono font-bold text-sky-300 text-right">
                        {templateId === 'cosmetic-label'
                          ? `${geo.inputW} × ${geo.inputH} mm (+${geo.inputD}mm)`
                          : `${geo.inputW} × ${geo.inputH} × ${geo.inputD} mm`}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-zinc-400 shrink-0">Flat Sheet:</span>
                      <span className="font-mono font-bold text-emerald-300">
                        {geo.flatWidthMm} × {geo.flatHeightMm} mm
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-zinc-400 shrink-0">With Bleed ({geo.bleedMm}mm):</span>
                      <span className="font-mono font-bold text-amber-300">
                        {geo.withBleedWidthMm} × {geo.withBleedHeightMm} mm
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={handleExportPdf}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Export Vector Die-Line PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportSvg}
                    className="w-full py-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-400 text-emerald-200 hover:text-black border border-emerald-400/50 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <FileCode2 className="w-4 h-4" />
                    <span>Export Separated Pre-Press .SVG</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExport4KBoard}
                    className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-amber-300" />
                    <span>Export 4K Presentation Board (3840×2160)</span>
                  </button>

                  {exportStatus && (
                    <div className="text-[11px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 rounded-xl px-3 py-2">
                      {exportStatus}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
