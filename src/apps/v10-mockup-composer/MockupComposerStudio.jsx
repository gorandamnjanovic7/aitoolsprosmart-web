import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  Car,
  Check,
  CheckCircle2,
  Code2,
  Crown,
  Download,
  Eye,
  EyeOff,
  FolderOpen,
  Globe,
  Grid,
  Image as ImageIcon,
  Layers,
  Monitor,
  Moon,
  Presentation,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Sliders,
  Smartphone,
  Sparkles,
  Sun,
  Sunset,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  BILLBOARD_DEFAULTS,
  DEMO_ARTWORKS,
  DISTANCE_PRESETS,
  LIGHTING_MODES,
  SURFACE_CATEGORIES,
  SURFACE_PRESETS,
  WEB_HERO_RESOLUTIONS,
  analyzeCreativeLegibility,
  buildWebsiteHeroSnippet,
  createDemoArtworkCanvas,
  estimateWebHeroTelemetry,
  exportWebHeroWebp,
  fileToDataUrl,
  loadImageElement,
  renderClientPitchBoard4K,
  renderMockupComposite,
} from './perspectiveEngine';
import { useFiveDayMockupCatalogSync } from './useFiveDayMockupCatalogSync';
import { triggerDownload } from '../shared/vectorPdf';
import {
  DEFAULT_AGENCY_BRAND,
  WhiteLabelAgencyBar,
} from '../shared/WhiteLabelAgencyBar';
import {
  clearAllStudioBridgeSession,
  loadBridgeImageGracefully,
  readActiveStudioBridge,
} from '../shared/v10StudioBridge';

const BLEND_MODES = [
  { value: 'source-over', label: 'Normal (Direct Print)' },
  { value: 'multiply', label: 'Multiply (Wall / Matte)' },
  { value: 'screen', label: 'Screen (Illuminated LED)' },
  { value: 'overlay', label: 'Overlay (High Contrast)' },
  { value: 'soft-light', label: 'Soft Light (Architectural)' },
];

const CORNER_LABELS = ['TL', 'TR', 'BR', 'BL'];

const DEFAULT_SURFACE = SURFACE_PRESETS[0] || {
  id: 'fallback-billboard',
  name: 'Clean Blank Billboard',
  category: 'BILLBOARDS',
  src: '/bilboard.webp',
  thumb: '/bilboard.webp',
  corners: [
    { x: 0.22, y: 0.22 },
    { x: 0.78, y: 0.22 },
    { x: 0.78, y: 0.64 },
    { x: 0.22, y: 0.64 },
  ],
  defaults: BILLBOARD_DEFAULTS,
};

export default function MockupComposerStudio({ isProUnlocked, isAdmin = false, openLicenseModal }) {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const artworkInputRef = useRef(null);
  const backdropInputRef = useRef(null);
  const projectInputRef = useRef(null);

  const [toast, setToast] = useState('');
  const notify = useCallback((msg) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3600);
  }, []);

  // Dual-Layer 5-Day Auto-Discovery Sync (Live Firestore + Static Clean Catalog)
  const {
    surfaces: syncedSurfaces,
    isSyncing,
    lastCatalogSyncAt,
    nextSyncInDays,
    newOffersCount,
    syncNow,
  } = useFiveDayMockupCatalogSync({
    onSynced: (summary) => {
      if (summary?.manual) {
        notify(
          summary.newlyDiscovered > 0
            ? `Synced ${summary.totalLive} clean blank mockups (+${summary.newlyDiscovered} new offers discovered!)`
            : `Catalog verified: ${summary.totalLive} live /standard-mockup blank surfaces up to date.`
        );
      } else if (summary?.newlyDiscovered > 0) {
        notify(`5-Day Auto-Sync discovered +${summary.newlyDiscovered} new clean mockup surfaces!`);
      }
    },
  });

  const [surfaceCategory, setSurfaceCategory] = useState('ALL CLEAN');
  const [surfaceSearch, setSurfaceSearch] = useState('');
  const [visibleSurfaceCount, setVisibleSurfaceCount] = useState(24);
  const [surfaceId, setSurfaceId] = useState(DEFAULT_SURFACE.id);
  const [customBackdropDataUrl, setCustomBackdropDataUrl] = useState('');
  const [backdropImg, setBackdropImg] = useState(null);
  const [backdropMeta, setBackdropMeta] = useState({
    w: 1600,
    h: 900,
    name: DEFAULT_SURFACE.name,
  });

  const [demoArtId, setDemoArtId] = useState('aurelia');
  const [artworkCleared, setArtworkCleared] = useState(false);
  const [customArtworkDataUrl, setCustomArtworkDataUrl] = useState('');
  const [artworkSource, setArtworkSource] = useState(() => createDemoArtworkCanvas('aurelia'));
  const [artworkName, setArtworkName] = useState('Aurelia Horology (Demo)');

  const [corners, setCorners] = useState(() => DEFAULT_SURFACE.corners.map((c) => ({ ...c })));
  const [settings, setSettings] = useState(() => ({
    ...BILLBOARD_DEFAULTS,
    ...DEFAULT_SURFACE.defaults,
    curve: 0,
    curveV: 0,
    fitMode: 'cover',
    artworkZoom: 1,
    artworkOffsetX: 0,
    artworkOffsetY: 0,
    lightingMode: 'day',
    lightingIntensity: 75,
  }));

  const [viewportMode, setViewportMode] = useState('canvas'); // 'canvas' | 'web-hero'
  const [webHeroDevice, setWebHeroDevice] = useState('desktop'); // 'desktop' | 'mobile'
  const [webHeroResId, setWebHeroResId] = useState('1920x1080'); // '1920x1080' | '2560x1440'
  const [webHeroPreviewUrl, setWebHeroPreviewUrl] = useState('');
  const [webHeroTelemetry, setWebHeroTelemetry] = useState(null);
  const [exportingWebHero, setExportingWebHero] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const [distanceMeters, setDistanceMeters] = useState(0); // 0 | 20 | 50 | 100
  const [driveByMotion, setDriveByMotion] = useState(false);

  const [exportScale, setExportScale] = useState('2x'); // '1x' | '2x' | '4k'
  const [showHandles, setShowHandles] = useState(true);
  const [showMesh, setShowMesh] = useState(false);
  const [draggingCorner, setDraggingCorner] = useState(-1);
  const [exporting, setExporting] = useState(false);
  const [exportingBoard, setExportingBoard] = useState(false);
  const [agencyBrand, setAgencyBrand] = useState(() => ({ ...DEFAULT_AGENCY_BRAND }));
  const [bridgedVideoMeta, setBridgedVideoMeta] = useState(null);
  const [bridgedBundleMeta, setBridgedBundleMeta] = useState(null);

  const activeWebHeroRes = useMemo(
    () => WEB_HERO_RESOLUTIONS.find((r) => r.id === webHeroResId) || WEB_HERO_RESOLUTIONS[0],
    [webHeroResId]
  );

  // Auto-load bridged hero from /video-ads (dataURL) OR /stock & /stock-2 (remote URL + bundle meta)
  useEffect(() => {
    const activeBridge = readActiveStudioBridge();
    if (!activeBridge) return undefined;
    const timer = window.setTimeout(() => {
      if (activeBridge.source === 'stock' && activeBridge.src) {
        setArtworkCleared(false);
        setCustomArtworkDataUrl(activeBridge.src);
        setArtworkName(
          activeBridge.bundleMeta?.title
            ? `${activeBridge.bundleMeta.title} (/stock Preview)`
            : 'V10 /stock 150MP Bundle Preview'
        );
        setBridgedVideoMeta(null);
        setBridgedBundleMeta(activeBridge.bundleMeta);
        notify(
          `Mounted live preview from "${activeBridge.bundleMeta?.title || 'V10 /stock Bundle'}" onto Clean Mockup.`
        );
      } else if (activeBridge.source === 'video' && activeBridge.src) {
        setArtworkCleared(false);
        setCustomArtworkDataUrl(activeBridge.src);
        setArtworkName(
          activeBridge.videoMeta?.title
            ? `${activeBridge.videoMeta.title} (Video Frame)`
            : 'Bridged Video Hero Frame (sRGB)'
        );
        setBridgedBundleMeta(null);
        setBridgedVideoMeta(activeBridge.videoMeta);
        notify(
          `Mounted bridged video frame "${activeBridge.videoMeta?.title || '4K Still'}" onto Clean Mockup.`
        );
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [notify]);

  const activeSurfacePreset = useMemo(
    () => syncedSurfaces.find((s) => s.id === surfaceId) || null,
    [syncedSurfaces, surfaceId]
  );

  // Load backdrop image
  useEffect(() => {
    let active = true;
    const preset = syncedSurfaces.find((s) => s.id === surfaceId);
    const src = surfaceId === 'custom' ? customBackdropDataUrl : preset?.src;
    if (!src) return undefined;

    loadImageElement(src)
      .then((img) => {
        if (!active) return;
        setBackdropImg(img);
        setBackdropMeta({
          w: img.naturalWidth || 1600,
          h: img.naturalHeight || 900,
          name: surfaceId === 'custom' ? 'Custom Backdrop' : preset?.name || 'Clean Mockup Surface',
        });
      })
      .catch(() => {
        if (active) notify('Could not load backdrop image.');
      });
    return () => {
      active = false;
    };
  }, [surfaceId, customBackdropDataUrl, syncedSurfaces, notify]);

  // Load artwork source (or clear completely when artworkCleared is true)
  useEffect(() => {
    let active = true;
    if (artworkCleared) {
      const t = window.setTimeout(() => {
        if (active) setArtworkSource(null);
      }, 0);
      return () => {
        active = false;
        window.clearTimeout(t);
      };
    }
    if (customArtworkDataUrl) {
      loadBridgeImageGracefully(customArtworkDataUrl)
        .then(({ img }) => {
          if (active) setArtworkSource(img);
        })
        .catch(() => {
          if (active) notify('Invalid artwork image.');
        });
      return () => {
        active = false;
      };
    }
    const t = window.setTimeout(() => {
      if (active) setArtworkSource(createDemoArtworkCanvas(demoArtId));
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(t);
    };
  }, [artworkCleared, customArtworkDataUrl, demoArtId, notify]);

  // Main Canvas Compositor + Async Website Hero Preview & KB Telemetry
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !backdropImg) return undefined;

    const maxPreviewW = 1440;
    const scale = Math.min(1, maxPreviewW / (backdropImg.naturalWidth || 1440));
    const cw = Math.max(640, Math.round((backdropImg.naturalWidth || 1440) * scale));
    const ch = Math.max(400, Math.round((backdropImg.naturalHeight || 900) * scale));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }

    const effectiveDistance = viewportMode === 'web-hero' ? 0 : distanceMeters;
    const effectiveMotion = viewportMode === 'web-hero' ? false : driveByMotion;

    renderMockupComposite(canvas, backdropImg, artworkSource, corners, settings, {
      showMesh: artworkCleared ? false : showMesh,
      watermarkDemo: false,
      cols: 24,
      rows: 14,
      distanceMeters: effectiveDistance,
      driveByMotion: effectiveMotion,
    });

    if (viewportMode !== 'web-hero') return undefined;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const previewDataUrl = canvas.toDataURL('image/webp', 0.84);
        if (!cancelled) setWebHeroPreviewUrl(previewDataUrl);
      } catch {
        // Ignore preview serialization errors
      }
      try {
        const stats = await estimateWebHeroTelemetry(
          canvas,
          activeWebHeroRes.width,
          activeWebHeroRes.height
        );
        if (!cancelled && stats) setWebHeroTelemetry(stats);
      } catch {
        // Ignore telemetry error
      }
    }, 60);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    backdropImg,
    artworkSource,
    artworkCleared,
    corners,
    settings,
    showMesh,
    distanceMeters,
    driveByMotion,
    viewportMode,
    activeWebHeroRes,
  ]);

  const {
    brightness: artBrightness,
    contrast: artContrast,
    saturation: artSaturation,
    warmth: artWarmth,
    blur: artBlur,
    lightingMode: artLightingMode,
    lightingIntensity: artLightingIntensity,
  } = settings;

  const legibilityTelemetry = useMemo(
    () =>
      analyzeCreativeLegibility(
        artworkSource,
        {
          brightness: artBrightness,
          contrast: artContrast,
          saturation: artSaturation,
          warmth: artWarmth,
          blur: artBlur,
          lightingMode: artLightingMode,
          lightingIntensity: artLightingIntensity,
        },
        { driveByMotion }
      ),
    [
      artworkSource,
      artBrightness,
      artContrast,
      artSaturation,
      artWarmth,
      artBlur,
      artLightingMode,
      artLightingIntensity,
      driveByMotion,
    ]
  );

  // CRITICAL: Always reset Horizontal Arch Warp & Vertical Cylinder Warp to 0% (or clean default)
  // when switching to a flat surface so artwork never hangs distorted like a curved hammock.
  const handleSelectSurface = (preset) => {
    setSurfaceId(preset.id);
    setCorners(preset.corners.map((c) => ({ ...c })));
    setSettings((prev) => ({
      ...prev,
      ...BILLBOARD_DEFAULTS,
      ...preset.defaults,
      curve: preset.defaults?.curve ?? 0,
      curveV: preset.defaults?.curveV ?? 0,
      artworkZoom: 1,
      artworkOffsetX: 0,
      artworkOffsetY: 0,
    }));
    notify(`Loaded clean surface: ${preset.name} (Warp reset to 0%)`);
  };

  const handleUploadBackdrop = async (file) => {
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    setCustomBackdropDataUrl(dataUrl);
    setSurfaceId('custom');
    setCorners([
      { x: 0.2, y: 0.2 },
      { x: 0.8, y: 0.2 },
      { x: 0.8, y: 0.78 },
      { x: 0.2, y: 0.78 },
    ]);
    setSettings((prev) => ({
      ...prev,
      curve: 0,
      curveV: 0,
      artworkZoom: 1,
      artworkOffsetX: 0,
      artworkOffsetY: 0,
    }));
    notify(`Custom backdrop loaded: ${file.name}`);
  };

  const handleUploadArtwork = async (file) => {
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    setArtworkCleared(false);
    setCustomArtworkDataUrl(dataUrl);
    setArtworkName(file.name);
    notify(`Artwork mounted: ${file.name}`);
  };

  const handleRemoveArtwork = () => {
    clearAllStudioBridgeSession();
    setBridgedBundleMeta(null);
    setBridgedVideoMeta(null);
    setCustomArtworkDataUrl('');
    setArtworkCleared(true);
    setArtworkSource(null);
    setShowMesh(false);
    setArtworkName('None (100% Clean Blank Surface)');
    notify('Overlay removed — inspecting 100% clean unobstructed mockup surface.');
  };

  const handleRestoreAurelia = () => {
    setArtworkCleared(false);
    setCustomArtworkDataUrl('');
    setDemoArtId('aurelia');
    setArtworkName('Aurelia Horology (Demo)');
    notify('Restored Aurelia Horology demo overlay.');
  };

  const updateCornerFromPointer = useCallback((clientX, clientY, idx) => {
    const el = canvasRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = Math.max(0.01, Math.min(0.99, (clientX - rect.left) / rect.width));
    const ny = Math.max(0.01, Math.min(0.99, (clientY - rect.top) / rect.height));
    setCorners((prev) => prev.map((pt, i) => (i === idx ? { x: nx, y: ny } : pt)));
  }, []);

  useEffect(() => {
    if (draggingCorner < 0) return undefined;
    const onMove = (e) => updateCornerFromPointer(e.clientX, e.clientY, draggingCorner);
    const onUp = () => setDraggingCorner(-1);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [draggingCorner, updateCornerFromPointer]);

  const handleResetQuad = () => {
    const preset = syncedSurfaces.find((s) => s.id === surfaceId);
    if (preset) {
      setCorners(preset.corners.map((c) => ({ ...c })));
      setSettings((prev) => ({
        ...prev,
        ...BILLBOARD_DEFAULTS,
        ...preset.defaults,
        curve: 0,
        curveV: 0,
        artworkZoom: 1,
        artworkOffsetX: 0,
        artworkOffsetY: 0,
        lightingMode: 'day',
        lightingIntensity: 75,
      }));
    } else {
      setCorners([
        { x: 0.2, y: 0.2 },
        { x: 0.8, y: 0.2 },
        { x: 0.8, y: 0.78 },
        { x: 0.2, y: 0.78 },
      ]);
      setSettings((prev) => ({
        ...prev,
        curve: 0,
        curveV: 0,
        artworkZoom: 1,
        artworkOffsetX: 0,
        artworkOffsetY: 0,
        lightingMode: 'day',
        lightingIntensity: 75,
      }));
    }
    setViewportMode('canvas');
    setDistanceMeters(0);
    setDriveByMotion(false);
    notify('Perspective quad, warp (0%), optics & lighting reset.');
  };

  const handleExport = async (format = 'png') => {
    if (!backdropImg || exporting) return;
    setExporting(true);
    try {
      const nativeW = backdropImg.naturalWidth || 1920;
      const nativeH = backdropImg.naturalHeight || 1080;
      let targetW = 1280;
      if (isProUnlocked) {
        if (exportScale === '4k') targetW = 3840;
        else if (exportScale === '2x') targetW = Math.min(3840, Math.max(2400, nativeW * 2));
        else targetW = nativeW;
      } else {
        targetW = Math.min(1280, nativeW);
      }
      const scale = targetW / nativeW;
      const outW = Math.round(nativeW * scale);
      const outH = Math.round(nativeH * scale);

      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = outW;
      exportCanvas.height = outH;

      renderMockupComposite(exportCanvas, backdropImg, artworkSource, corners, settings, {
        showMesh: false,
        watermarkDemo: !isProUnlocked,
        cols: 36,
        rows: 20,
      });

      const mime = format === 'webp' ? 'image/webp' : 'image/png';
      const blob = await new Promise((resolve) => exportCanvas.toBlob(resolve, mime, 0.95));
      if (!blob) throw new Error('Export failed');
      const slug = backdropMeta.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const cleanTag = artworkCleared ? '-clean-scene' : '';
      triggerDownload(blob, `V10-Mockup-${slug}${cleanTag}-${outW}x${outH}-sRGB.${format}`);
      notify(
        `Exported clean sRGB ${format.toUpperCase()} (${outW}×${outH} · ${(blob.size / 1024).toFixed(0)} KB)`
      );
    } catch {
      notify('Export failed. Try another image.');
    } finally {
      setExporting(false);
    }
  };

  const handleExportWebHero = async () => {
    if (!backdropImg || exporting || exportingBoard || exportingWebHero) return;
    setExportingWebHero(true);
    try {
      const res = await exportWebHeroWebp({
        backdropImg,
        artworkSource,
        corners,
        settings,
        width: activeWebHeroRes.width,
        height: activeWebHeroRes.height,
        maxBytes: 250 * 1024,
        isProUnlocked,
      });
      const slug = (backdropMeta.name || 'web-hero').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const fileName = `V10-WebHero-${slug}-${res.width}x${res.height}-${res.kb}KB-sRGB.webp`;
      triggerDownload(res.blob, fileName);
      setWebHeroTelemetry({
        kb: res.kb,
        quality: Math.round(res.quality * 100),
        width: res.width,
        height: res.height,
        underBudget: res.underBudget,
        lcpEstimateMs: Math.round(420 + res.kb * 2.1),
      });
      notify(
        `Exported Website Hero WebP (${res.width}×${res.height} · ${res.kb} KB · Q${Math.round(res.quality * 100)} · Core Web Vitals Ready)`
      );
    } catch {
      notify('Website Hero WebP export failed. Try another image.');
    } finally {
      setExportingWebHero(false);
    }
  };

  const handleCopyWebsiteSnippet = async () => {
    const slug = (backdropMeta.name || 'web-hero').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const fileName = `V10-WebHero-${slug}-${activeWebHeroRes.width}x${activeWebHeroRes.height}-sRGB.webp`;
    const snippet = buildWebsiteHeroSnippet({
      fileName,
      width: activeWebHeroRes.width,
      height: activeWebHeroRes.height,
      altText: `${backdropMeta.name}${artworkCleared ? ' Clean Architectural Showcase' : ` featuring ${artworkName}`}`,
      headline: agencyBrand?.enabled && agencyBrand?.agencyName
        ? agencyBrand.agencyName.toUpperCase()
        : artworkCleared
          ? 'ARCHITECTURAL SHOWCASE'
          : artworkName.replace(/\s*\(Demo\)$/i, '').toUpperCase(),
      subheadline:
        agencyBrand?.enabled && agencyBrand?.tagline
          ? agencyBrand.tagline
          : 'Core-Web-Vitals-optimized sRGB hero environment ready for instant production deployment.',
    });
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedSnippet(true);
      notify('Copied responsive Website Hero <picture> + Tailwind/CSS snippet!');
      window.setTimeout(() => setCopiedSnippet(false), 2600);
    } catch {
      const blob = new Blob([snippet], { type: 'text/html' });
      triggerDownload(blob, `v10-website-hero-${slug}.html`);
      notify('Downloaded responsive Website Hero HTML/CSS snippet.');
    }
  };

  const handleExportPitchBoard4K = async () => {
    if (!backdropImg || exporting || exportingBoard) return;
    setExportingBoard(true);
    try {
      const boardCanvas = await renderClientPitchBoard4K({
        backdropImg,
        backdropMeta,
        artworkSource,
        artworkName: artworkCleared ? 'Clean Blank Architectural Surface' : artworkName,
        corners,
        settings,
        driveByMotion,
        agencyBrand,
        isProUnlocked,
      });

      const blob = await new Promise((resolve) => boardCanvas.toBlob(resolve, 'image/png', 0.96));
      if (!blob) throw new Error('Pitch board export failed');
      const slug = (backdropMeta.name || 'ooh-board').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const suffix = isProUnlocked ? '3840x2160-sRGB' : '3840x2160-SPECIMEN';
      triggerDownload(blob, `V10-Client-Pitch-Board-${slug}-${suffix}.png`);
      notify(
        isProUnlocked
          ? `Exported clean 4K Client Pitch Board (3840×2160 · ${(blob.size / 1024).toFixed(0)} KB)`
          : `Exported 4K Pitch Board Specimen (3840×2160 · ${(blob.size / 1024).toFixed(0)} KB). Unlock Pro to remove watermark.`
      );
    } catch {
      notify('4K Client Pitch Board export failed. Try another image.');
    } finally {
      setExportingBoard(false);
    }
  };

  const handleSaveProject = () => {
    const payload = {
      schema: 'v10-mockup-composer/1.0',
      savedAt: new Date().toISOString(),
      surfaceId,
      customBackdropDataUrl: surfaceId === 'custom' ? customBackdropDataUrl : '',
      demoArtId,
      artworkCleared,
      customArtworkDataUrl,
      artworkName,
      corners,
      settings,
      agencyBrand,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    triggerDownload(blob, `v10-mockup-project-${Date.now()}.json`);
    notify('Project saved as .JSON archive.');
  };

  const handleLoadProject = async (file) => {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.schema !== 'v10-mockup-composer/1.0') throw new Error('Unsupported schema');
      setSurfaceId(data.surfaceId || DEFAULT_SURFACE.id);
      setCustomBackdropDataUrl(data.customBackdropDataUrl || '');
      setDemoArtId(data.demoArtId || 'aurelia');
      setArtworkCleared(Boolean(data.artworkCleared));
      setCustomArtworkDataUrl(data.customArtworkDataUrl || '');
      setArtworkName(data.artworkName || 'Restored Artwork');
      if (Array.isArray(data.corners) && data.corners.length === 4) setCorners(data.corners);
      if (data.settings) setSettings((prev) => ({ ...prev, ...data.settings }));
      if (data.agencyBrand) setAgencyBrand((prev) => ({ ...prev, ...data.agencyBrand }));
      notify('Project restored cleanly from .JSON');
    } catch {
      notify('Invalid V10 Mockup Composer .JSON file.');
    }
  };

  const categoryCounts = useMemo(() => {
    const counts = {
      'ALL CLEAN': syncedSurfaces.length,
      BILLBOARDS: 0,
      'WALL MOCKUPS': 0,
      'EXECUTIVE PLAQUES': 0,
      'DEVICE SCREENS': 0,
    };
    for (const s of syncedSurfaces) {
      if (counts[s.category] !== undefined) counts[s.category] += 1;
    }
    return counts;
  }, [syncedSurfaces]);

  const filteredSurfaces = useMemo(() => {
    const byCat =
      surfaceCategory === 'ALL CLEAN'
        ? syncedSurfaces
        : syncedSurfaces.filter((s) => s.category === surfaceCategory);
    const q = surfaceSearch.trim().toLowerCase();
    if (!q) return byCat;
    return byCat.filter((s) =>
      `${s.name} ${s.category} ${s.bundle || ''}`.toLowerCase().includes(q)
    );
  }, [syncedSurfaces, surfaceCategory, surfaceSearch]);

  const visibleSurfaces = filteredSurfaces.slice(0, visibleSurfaceCount);

  const isAureliaActive = !artworkCleared && !customArtworkDataUrl && demoArtId === 'aurelia';
  const removeButtonLabel = isAureliaActive ? 'REMOVE AURELIA' : 'REMOVE ARTWORK';

  const lastSyncFormatted = lastCatalogSyncAt
    ? new Date(lastCatalogSyncAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Synced';

  return (
    <div className="flex-1 flex flex-col min-h-0 min-w-0 max-w-full overflow-x-hidden bg-[#080a0f]">
      {/* White-Label Agency Branding Header + 5-Day Auto-Sync Status */}
      <div className="px-3 sm:px-4 py-2 border-b border-white/10 bg-[#090c13] flex flex-wrap items-center justify-between gap-2">
        <div className="flex-1 min-w-0">
          <WhiteLabelAgencyBar
            brand={agencyBrand}
            onChange={setAgencyBrand}
            isProUnlocked={isProUnlocked}
            isAdmin={isAdmin}
            openLicenseModal={openLicenseModal}
          />
        </div>

        {/* 5-Day Auto-Discovery Sync Status Badge + Manual Refresh */}
        <div
          data-testid="v10-5day-catalog-sync-pill"
          className="flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1.5 shrink-0"
          title={`Last synced: ${lastSyncFormatted} · Next automatic 5-day discovery in ~${nextSyncInDays}d`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300 whitespace-nowrap">
            Auto-Sync: Every 5 Days
          </span>
          {newOffersCount > 0 && (
            <span className="px-1.5 py-0.5 rounded bg-amber-400 text-black text-[9px] font-black uppercase">
              +{newOffersCount} New
            </span>
          )}
          <button
            type="button"
            disabled={isSyncing}
            onClick={() => syncNow({ manual: true })}
            title="Sync New Offers Now (live Firestore clean Billboard, Wall & Glass Plaque discovery)"
            className="ml-0.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/50 hover:bg-emerald-400 text-emerald-200 hover:text-black border border-emerald-400/40 text-[9.5px] font-black uppercase tracking-wide transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync New Offers Now'}</span>
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0 max-w-full overflow-x-hidden">
        {/* Left Rail — Clean Blank /standard-mockup Surfaces & Campaign Artwork */}
        <aside className="w-full lg:w-80 shrink-0 min-w-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0c0f16] p-4 flex flex-col gap-4 overflow-y-auto overflow-x-hidden">
          {bridgedBundleMeta && customArtworkDataUrl && !artworkCleared && (
            <div
              data-testid="v10-bridge-bundle-pill"
              className="rounded-xl border border-[#D4AF37]/60 bg-gradient-to-r from-[#1a150a] via-[#13100a] to-[#0f131b] p-2.5 flex items-start justify-between gap-2 shadow-[0_8px_24px_rgba(212,175,55,0.16)]"
            >
              <Link to={bridgedBundleMeta.returnUrl || '/stock'} className="min-w-0 flex-1 group">
                <div className="text-[9.5px] font-black uppercase tracking-wider text-[#F3E5AB] flex items-center gap-1">
                  <Crown className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                  <span>Live /stock Preview Mounted</span>
                </div>
                <div className="text-[10.5px] font-bold text-white group-hover:text-[#F3E5AB] transition-colors mt-1 leading-snug">
                  Testing Live Preview from &ldquo;{bridgedBundleMeta.title}&rdquo; ·{' '}
                  <span className="text-[#D4AF37] underline underline-offset-2">
                    Unlock Full 150MP Print Master on {bridgedBundleMeta.returnUrl || '/stock'} →
                  </span>
                </div>
              </Link>
              <button
                type="button"
                onClick={handleRemoveArtwork}
                title="Remove artwork overlay"
                className="p-1 rounded-md bg-white/10 hover:bg-rose-500 text-zinc-200 hover:text-white cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {bridgedVideoMeta && customArtworkDataUrl && !artworkCleared && (
            <div
              data-testid="v10-mockup-bridged-banner"
              className="rounded-xl border border-emerald-400/50 bg-emerald-500/10 p-2.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-[9.5px] font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Bridged Video Frame Mounted</span>
                </div>
                <div className="text-[10.5px] font-bold text-white truncate mt-0.5">
                  {bridgedVideoMeta.title || 'Captured 4K Video Still'}
                </div>
              </div>
              <button
                type="button"
                onClick={handleRemoveArtwork}
                className="px-2 py-1 rounded-md bg-white/10 hover:bg-rose-500 text-[9px] font-black uppercase text-zinc-200 hover:text-white cursor-pointer shrink-0"
              >
                Clear
              </button>
            </div>
          )}

          {/* Clean Blank Surfaces Catalog */}
          <div className="min-w-0">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 shrink-0" />
                Clean Blank Surfaces ({filteredSurfaces.length})
              </span>
              <button
                type="button"
                onClick={() => backdropInputRef.current?.click()}
                className="text-[10px] font-bold text-zinc-300 hover:text-amber-300 flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Upload className="w-3 h-3" /> Custom
              </button>
              <input
                ref={backdropInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleUploadBackdrop(e.target.files?.[0])}
              />
            </div>

            {/* Search Clean Surfaces */}
            <div className="relative mb-2">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={surfaceSearch}
                onChange={(e) => {
                  setSurfaceSearch(e.target.value);
                  setVisibleSurfaceCount(24);
                }}
                placeholder="Search blank billboards, walls, plaques, screens..."
                className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-[11px] text-white placeholder:text-zinc-500 focus:border-amber-400 outline-none"
              />
            </div>

            {/* 5 Clean Blank Category Filter Tabs: ALL CLEAN + 4 Exact /standard-mockup Blank Divisions */}
            <div className="grid grid-cols-2 gap-1 mb-2.5">
              {SURFACE_CATEGORIES.map((cat) => {
                const active = surfaceCategory === cat;
                const count = categoryCounts[cat] ?? 0;
                const isAll = cat === 'ALL CLEAN';
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSurfaceCategory(cat);
                      setVisibleSurfaceCount(24);
                    }}
                    className={`${isAll ? 'col-span-2 ' : ''}px-2 py-1.5 rounded-lg text-[9.5px] font-black uppercase tracking-wide transition-colors cursor-pointer truncate border ${
                      active
                        ? 'bg-amber-400 text-black border-amber-300 shadow-sm'
                        : 'bg-white/[0.04] text-zinc-300 border-white/10 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2 max-h-[280px] overflow-y-auto pr-1">
              {visibleSurfaces.map((preset) => {
                const active = surfaceId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectSurface(preset)}
                    title={`${preset.name} — ${preset.bundle || preset.category}`}
                    className={`relative flex flex-col rounded-xl border overflow-hidden text-left transition-all cursor-pointer min-w-0 ${
                      active
                        ? 'bg-amber-500/15 border-amber-400 text-white ring-1 ring-amber-400/50'
                        : 'bg-white/[0.02] border-white/10 hover:border-white/30 text-zinc-300'
                    }`}
                  >
                    {preset.isNewOffer && (
                      <span className="absolute top-1 right-1 z-10 px-1.5 py-0.5 rounded bg-emerald-400 text-black text-[8px] font-black uppercase">
                        NEW
                      </span>
                    )}
                    <img
                      src={preset.thumb || preset.src}
                      alt={preset.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-16 object-cover bg-black"
                    />
                    <div className="p-1.5 min-w-0">
                      <div className="text-[10px] font-bold truncate">{preset.name}</div>
                      <div className="text-[8.5px] text-zinc-500 truncate">
                        {preset.bundle || preset.category}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            {filteredSurfaces.length > visibleSurfaceCount && (
              <div className="mt-2 flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setVisibleSurfaceCount((c) => c + 36)}
                  className="flex-1 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-amber-300 cursor-pointer"
                >
                  +36 More ({filteredSurfaces.length - visibleSurfaceCount} left)
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleSurfaceCount(filteredSurfaces.length)}
                  className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-400 text-amber-200 hover:text-black border border-amber-400/40 text-[10px] font-black uppercase cursor-pointer transition-colors"
                >
                  All ({filteredSurfaces.length})
                </button>
              </div>
            )}

            {/* Direct Bundle Offer Link to /standard-mockup */}
            {activeSurfacePreset && activeSurfacePreset.stockRoute && (
              <Link
                to={activeSurfacePreset.stockRoute}
                className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 hover:bg-amber-400 hover:text-black px-2.5 py-2 text-[10px] font-black uppercase tracking-wider text-amber-200 transition-colors"
              >
                <span className="truncate">
                  150MP Master: {activeSurfacePreset.bundle}
                  {activeSurfacePreset.bundlePrice ? ` ($${activeSurfacePreset.bundlePrice})` : ''}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            )}
          </div>

          {/* Campaign Artwork + Prominent REMOVE AURELIA Control */}
          <div className="border-t border-white/10 pt-3 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5" />
                Campaign Artwork
              </div>
              {artworkCleared && (
                <span className="text-[9px] font-black uppercase tracking-wider text-emerald-300 bg-emerald-500/15 border border-emerald-400/40 px-1.5 py-0.5 rounded">
                  Clean Surface
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => artworkInputRef.current?.click()}
              className="w-full py-2.5 px-3 rounded-xl border border-dashed border-amber-400/45 bg-amber-500/5 hover:bg-amber-500/10 text-amber-200 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4 shrink-0" />
              <span className="truncate">Upload Your Artwork</span>
            </button>
            <input
              ref={artworkInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleUploadArtwork(e.target.files?.[0])}
            />
            <div className="mt-1.5 text-[10px] text-zinc-400 truncate">
              Active: <span className="text-zinc-200 font-semibold">{artworkName}</span>
            </div>

            {/* Dedicated High-Contrast REMOVE AURELIA Button */}
            {!artworkCleared ? (
              <button
                type="button"
                data-testid="v10-remove-aurelia-btn"
                onClick={handleRemoveArtwork}
                className="mt-2 w-full py-2 px-3 rounded-xl bg-rose-500/20 hover:bg-rose-500 border border-rose-400/70 text-rose-200 hover:text-white font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-[0_6px_18px_rgba(244,63,94,0.18)] transition-all cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 shrink-0" />
                <span>{removeButtonLabel}</span>
              </button>
            ) : (
              <button
                type="button"
                data-testid="v10-restore-aurelia-btn"
                onClick={handleRestoreAurelia}
                className="mt-2 w-full py-2 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-400 border border-amber-400/60 text-amber-200 hover:text-black font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Restore Aurelia Demo</span>
              </button>
            )}

            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {DEMO_ARTWORKS.map((demo) => (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => {
                    setArtworkCleared(false);
                    setCustomArtworkDataUrl('');
                    setDemoArtId(demo.id);
                    setArtworkName(`${demo.label} (Demo)`);
                  }}
                  className={`px-2 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer truncate ${
                    !artworkCleared && !customArtworkDataUrl && demoArtId === demo.id
                      ? 'bg-amber-400 text-black border-amber-300'
                      : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
                  }`}
                >
                  {demo.label.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Project Persistence */}
          <div className="border-t border-white/10 pt-3 mt-auto">
            <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">
              Project File (.JSON)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleSaveProject}
                className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-200 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5 text-amber-400" /> Save
              </button>
              <button
                type="button"
                onClick={() => projectInputRef.current?.click()}
                className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-200 cursor-pointer"
              >
                <FolderOpen className="w-3.5 h-3.5 text-emerald-400" /> Open
              </button>
              <input
                ref={projectInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => handleLoadProject(e.target.files?.[0])}
              />
            </div>
          </div>
        </aside>

        {/* Center Interactive Homography Stage & Live Website Hero Viewport */}
        <section className="flex-1 flex flex-col min-w-0 bg-[radial-gradient(circle_at_center,#141925_0%,#080a0f_100%)]">
          {/* Top Canvas Toolbar */}
          <div className="px-4 py-2.5 border-b border-white/10 bg-[#0b0e15]/80 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={artworkCleared || viewportMode === 'web-hero'}
                onClick={() => setShowHandles((v) => !v)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border font-bold text-[11px] cursor-pointer disabled:opacity-40 ${
                  showHandles && !artworkCleared
                    ? 'bg-amber-500/15 border-amber-400/50 text-amber-300'
                    : 'bg-white/5 border-white/10 text-zinc-400'
                }`}
              >
                {showHandles && !artworkCleared ? (
                  <Eye className="w-3.5 h-3.5" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5" />
                )}
                <span>4-Corner Pins</span>
              </button>
              <button
                type="button"
                disabled={artworkCleared || viewportMode === 'web-hero'}
                onClick={() => setShowMesh((v) => !v)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border font-bold text-[11px] cursor-pointer disabled:opacity-40 ${
                  showMesh && !artworkCleared
                    ? 'bg-sky-500/15 border-sky-400/50 text-sky-300'
                    : 'bg-white/5 border-white/10 text-zinc-400'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                <span>Subdivision Mesh</span>
              </button>
              <button
                type="button"
                onClick={handleResetQuad}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 font-bold text-[11px] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Quad</span>
              </button>

              {/* Prominent Top-Toolbar REMOVE AURELIA Button */}
              {!artworkCleared ? (
                <button
                  type="button"
                  data-testid="v10-toolbar-remove-aurelia-btn"
                  onClick={handleRemoveArtwork}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500 border border-rose-400/70 text-rose-200 hover:text-white font-black text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{removeButtonLabel}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => artworkInputRef.current?.click()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-400 border border-emerald-400/60 text-emerald-200 hover:text-black font-black text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 shrink-0" />
                  <span>Clean Scene · Place Artwork</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
              <Link
                to="/standard-mockup"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-amber-400/35 bg-amber-500/10 hover:bg-amber-400 hover:text-black text-amber-300 text-[9.5px] font-black uppercase tracking-wider transition-colors"
              >
                <Crown className="w-3 h-3 shrink-0" />
                <span>150MP /standard-mockup Masters</span>
                <ArrowUpRight className="w-3 h-3 shrink-0" />
              </Link>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">
                Native: {backdropMeta.w}×{backdropMeta.h} · Clean sRGB
              </span>
            </div>
          </div>

          {/* Street-Distance OOH Metrics + WEBSITE HERO Viewport Bar + Live Telemetry */}
          <div
            data-testid="v10-ooh-distance-bar"
            className="px-4 py-2 border-b border-white/10 bg-[#090c13]/95 flex flex-wrap items-center justify-between gap-2 text-[11px]"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[9.5px] font-black uppercase tracking-widest text-zinc-400 mr-1">
                Viewport &amp; Distance
              </span>
              <div className="inline-flex items-center rounded-lg bg-black/50 border border-white/10 p-0.5 gap-0.5">
                {DISTANCE_PRESETS.map((preset) => {
                  const active = viewportMode === 'canvas' && distanceMeters === preset.meters;
                  return (
                    <button
                      key={preset.meters}
                      type="button"
                      title={preset.fullLabel}
                      onClick={() => {
                        setViewportMode('canvas');
                        setDistanceMeters(preset.meters);
                      }}
                      className={`px-2 py-1 rounded-md text-[10.5px] font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-400 text-black shadow-sm'
                          : 'text-zinc-300 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {preset.meters === 0 ? 'On Canvas' : preset.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setViewportMode('canvas');
                  setDriveByMotion((v) => !v);
                }}
                title="Simulate 60 km/h moving vehicle directional glance blur"
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10.5px] font-bold transition-colors cursor-pointer ${
                  viewportMode === 'canvas' && driveByMotion
                    ? 'bg-sky-500/20 border-sky-400/60 text-sky-200 shadow-[0_0_12px_rgba(56,189,248,0.18)]'
                    : 'bg-white/5 border-white/10 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Car className="w-3.5 h-3.5 shrink-0" />
                <span>Drive-By 60 km/h</span>
              </button>

              {/* WEBSITE HERO Live Viewport Toggle */}
              <button
                type="button"
                data-testid="v10-website-hero-mode-btn"
                onClick={() =>
                  setViewportMode((m) => (m === 'web-hero' ? 'canvas' : 'web-hero'))
                }
                title="Preview live inside a responsive 16:9 Desktop & Mobile Luxury Website Hero with WebP KB telemetry"
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10.5px] font-black uppercase tracking-wide transition-all cursor-pointer ${
                  viewportMode === 'web-hero'
                    ? 'bg-cyan-400 text-black border-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.35)]'
                    : 'bg-cyan-500/10 border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/20'
                }`}
              >
                <Globe className="w-3.5 h-3.5 shrink-0" />
                <span>Website Hero</span>
              </button>
            </div>

            {/* Live OOH Legibility Telemetry Pill OR Web Core Vitals KB Telemetry Pill */}
            {viewportMode === 'web-hero' ? (
              <div
                data-testid="v10-web-hero-telemetry"
                className="flex flex-wrap items-center gap-1.5 rounded-xl bg-black/55 border border-cyan-400/35 px-2.5 py-1"
              >
                <Globe className="w-3 h-3 text-cyan-400 shrink-0" />
                <span className="text-[10px] font-bold text-zinc-300">
                  WebP {activeWebHeroRes.width}×{activeWebHeroRes.height}:
                </span>
                <span className="font-mono font-black text-cyan-300">
                  {webHeroTelemetry ? `${webHeroTelemetry.kb} KB` : 'Calculating...'}
                </span>
                {webHeroTelemetry && (
                  <span
                    className={`px-1.5 py-0.5 rounded border text-[9px] font-black uppercase ${
                      webHeroTelemetry.underBudget
                        ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-300'
                        : 'bg-amber-500/15 border-amber-400/45 text-amber-300'
                    }`}
                  >
                    {webHeroTelemetry.underBudget ? '<250KB CWV PASS' : 'COMPRESSING'}
                  </span>
                )}
                {webHeroTelemetry && (
                  <span className="text-[9.5px] font-mono text-zinc-400">
                    ~{webHeroTelemetry.lcpEstimateMs}ms LCP
                  </span>
                )}
              </div>
            ) : (
              legibilityTelemetry && (
                <div
                  data-testid="v10-ooh-legibility-telemetry"
                  className="flex flex-wrap items-center gap-1.5 rounded-xl bg-black/55 border border-white/10 px-2.5 py-1"
                >
                  <span className="flex items-center gap-1 text-[10px] font-bold text-zinc-300">
                    <Activity className="w-3 h-3 text-amber-400 shrink-0" />
                    {legibilityTelemetry.corsProtected ? (
                      <span className="text-zinc-400">Optical Sim Active</span>
                    ) : (
                      <>
                        <span className="text-zinc-400">Contrast</span>
                        <span className="font-mono text-white">
                          {legibilityTelemetry.contrastRatio}:1
                        </span>
                        <span className="text-zinc-600">·</span>
                        <span className="text-zinc-400">Clarity</span>
                        <span className="font-mono text-amber-300">
                          {legibilityTelemetry.edgeClarity}%
                        </span>
                      </>
                    )}
                  </span>

                  {!legibilityTelemetry.corsProtected && (
                    <div className="flex items-center gap-1 ml-0.5">
                      {[
                        { meters: 20, label: '20m', verdict: legibilityTelemetry.d20 },
                        { meters: 50, label: '50m', verdict: legibilityTelemetry.d50 },
                        { meters: 100, label: '100m', verdict: legibilityTelemetry.d100 },
                      ].map(({ meters, label, verdict }) => {
                        const toneCls =
                          verdict.tone === 'emerald'
                            ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                            : verdict.tone === 'amber'
                              ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                              : 'bg-rose-500/15 border-rose-400/45 text-rose-300';
                        const isViewing = distanceMeters === meters;
                        return (
                          <button
                            key={meters}
                            type="button"
                            onClick={() => {
                              setViewportMode('canvas');
                              setDistanceMeters(meters);
                            }}
                            title={`Click to preview at ${meters}m (Score ${verdict.score}/100)`}
                            className={`px-1.5 py-0.5 rounded border text-[9.5px] font-black uppercase tracking-wide cursor-pointer transition-transform hover:scale-105 ${toneCls} ${
                              isViewing ? 'ring-1 ring-white/60' : ''
                            }`}
                          >
                            {label}: {verdict.status}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )
            )}
          </div>

          {/* Center Viewport Area */}
          <div
            ref={stageRef}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files?.[0];
              if (file?.type?.startsWith('image/')) handleUploadArtwork(file);
            }}
            className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 overflow-auto relative min-w-0"
          >
            {/* Interactive 4-Corner Homography Canvas (kept mounted for live Website Hero sync) */}
            <div
              className={
                viewportMode === 'web-hero'
                  ? 'hidden'
                  : 'relative inline-block max-w-full max-h-[70vh] select-none shadow-[0_25px_80px_rgba(0,0,0,0.75)] rounded-xl overflow-hidden border border-white/15'
              }
            >
              <canvas ref={canvasRef} className="block max-w-full max-h-[70vh] w-auto h-auto" />
              {showHandles &&
                !artworkCleared &&
                distanceMeters === 0 &&
                corners.map((pt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Drag corner ${CORNER_LABELS[idx]}`}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      setDraggingCorner(idx);
                    }}
                    style={{ left: `${pt.x * 100}%`, top: `${pt.y * 100}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full border-2 flex items-center justify-center text-[9px] font-black shadow-lg touch-none cursor-grab active:cursor-grabbing transition-transform ${
                      draggingCorner === idx
                        ? 'bg-amber-400 border-white text-black scale-125'
                        : 'bg-black/80 border-amber-400 text-amber-300 hover:scale-110'
                    }`}
                  >
                    {CORNER_LABELS[idx]}
                  </button>
                ))}
            </div>

            {/* WEBSITE HERO Live Responsive Preview Viewport */}
            {viewportMode === 'web-hero' && (
              <div
                data-testid="v10-website-hero-viewport"
                className="w-full max-w-5xl flex flex-col items-center gap-3"
              >
                {/* Device Switcher & Quick Web Actions */}
                <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0b0f18]/90 px-3 py-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setWebHeroDevice('desktop')}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10.5px] font-black uppercase tracking-wide cursor-pointer transition-colors ${
                        webHeroDevice === 'desktop'
                          ? 'bg-cyan-400 text-black'
                          : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      <Monitor className="w-3.5 h-3.5" />
                      <span>16:9 Desktop Web Hero</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setWebHeroDevice('mobile')}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10.5px] font-black uppercase tracking-wide cursor-pointer transition-colors ${
                        webHeroDevice === 'mobile'
                          ? 'bg-cyan-400 text-black'
                          : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Mobile Web Fold</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={exportingWebHero}
                      onClick={handleExportWebHero}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-400 border border-cyan-400/50 text-cyan-200 hover:text-black text-[10px] font-black uppercase tracking-wide transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Download className="w-3 h-3" />
                      <span>
                        {exportingWebHero
                          ? 'Optimizing...'
                          : `Export WebP (${webHeroTelemetry ? `${webHeroTelemetry.kb}KB` : '<250KB'})`}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyWebsiteSnippet}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 text-zinc-200 text-[10px] font-black uppercase tracking-wide transition-colors cursor-pointer"
                    >
                      {copiedSnippet ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Code2 className="w-3 h-3 text-amber-400" />
                      )}
                      <span>{copiedSnippet ? 'Copied HTML/CSS' : 'Copy HTML/CSS'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewportMode('canvas')}
                      className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-amber-400 text-zinc-300 hover:text-black border border-white/10 text-[10px] font-bold cursor-pointer transition-colors"
                    >
                      Back to Canvas
                    </button>
                  </div>
                </div>

                {/* Live Desktop 16:9 OR Mobile Web Fold Mockup Browser Frame */}
                {webHeroDevice === 'desktop' ? (
                  <div className="w-full rounded-2xl overflow-hidden border border-white/15 bg-[#06080e] shadow-[0_28px_80px_rgba(0,0,0,0.85)]">
                    {/* Browser Chrome */}
                    <div className="px-3.5 py-2 bg-[#0d111b] border-b border-white/10 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                      </div>
                      <div className="flex-1 max-w-md px-3 py-0.5 rounded-md bg-black/50 border border-white/10 text-[10px] font-mono text-zinc-400 text-center truncate">
                        https://{agencyBrand?.enabled && agencyBrand?.website ? agencyBrand.website.replace(/^https?:\/\//i, '') : 'flagship-client.com'}/campaign
                      </div>
                      <div className="text-[9.5px] font-mono text-cyan-300 shrink-0">
                        {activeWebHeroRes.width}×{activeWebHeroRes.height} ·{' '}
                        {webHeroTelemetry ? `${webHeroTelemetry.kb} KB` : '<250 KB'}
                      </div>
                    </div>

                    {/* 16:9 Luxury Website Hero Stage */}
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
                      {webHeroPreviewUrl && (
                        <img
                          src={webHeroPreviewUrl}
                          alt="Live Website Hero Preview"
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#06080e]/92 via-[#06080e]/28 to-[#06080e]/45" />

                      {/* Site Navbar Overlay */}
                      <div className="relative z-10 px-6 py-4 flex items-center justify-between">
                        <div className="text-xs font-black uppercase tracking-[0.22em] text-white">
                          {agencyBrand?.enabled && agencyBrand?.agencyName
                            ? agencyBrand.agencyName
                            : 'MAISON ARCHIVE'}
                        </div>
                        <div className="hidden sm:flex items-center gap-5 text-[10px] font-bold uppercase tracking-widest text-zinc-200/85">
                          <span>Collection</span>
                          <span>Campaign</span>
                          <span>Atelier</span>
                          <span className="px-3 py-1 rounded-full border border-amber-400/60 bg-black/40 text-amber-300">
                            Private Viewing
                          </span>
                        </div>
                      </div>

                      {/* Hero Editorial Copy Overlay */}
                      <div className="absolute bottom-0 inset-x-0 z-10 px-6 pb-6 sm:px-8 sm:pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div className="max-w-xl">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full border border-amber-400/45 bg-black/55 text-[9px] font-black uppercase tracking-[0.22em] text-amber-300 backdrop-blur-md">
                            Above-The-Fold Web Hero · sRGB WebP
                          </span>
                          <h2 className="mt-2.5 text-xl sm:text-3xl font-black tracking-tight text-white leading-tight drop-shadow-lg">
                            {artworkCleared
                              ? 'ARCHITECTURAL STAGE · CLEAN EDITION'
                              : artworkName.replace(/\s*\(Demo\)$/i, '').toUpperCase()}
                          </h2>
                          <p className="mt-1.5 text-[11px] sm:text-xs text-zinc-200/90 max-w-md">
                            Live responsive hero composition rendered directly from Studio #5 with
                            Core Web Vitals optimization ({webHeroTelemetry ? `${webHeroTelemetry.kb} KB` : '<250 KB'}).
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="px-4 py-2 rounded-xl bg-amber-400 text-black text-[10px] font-black uppercase tracking-widest shadow-lg">
                            Explore Campaign
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Mobile Web Fold Frame (390px) */
                  <div className="w-[310px] sm:w-[340px] rounded-[2.2rem] p-2.5 bg-[#121622] border-2 border-white/15 shadow-[0_28px_80px_rgba(0,0,0,0.85)]">
                    <div className="rounded-[1.7rem] overflow-hidden bg-[#06080e] border border-white/10">
                      <div className="px-4 py-2 bg-[#0b0f18] flex items-center justify-between text-[9px] font-mono text-zinc-400">
                        <span>9:41</span>
                        <span className="w-16 h-3 rounded-full bg-black border border-white/10" />
                        <span className="text-cyan-300">
                          {webHeroTelemetry ? `${webHeroTelemetry.kb}KB` : '<250KB'}
                        </span>
                      </div>
                      <div className="relative h-[430px] w-full overflow-hidden bg-black">
                        {webHeroPreviewUrl && (
                          <img
                            src={webHeroPreviewUrl}
                            alt="Mobile Web Fold Preview"
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#06080e] via-[#06080e]/30 to-[#06080e]/50" />
                        <div className="relative z-10 p-4 flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">
                            {agencyBrand?.enabled && agencyBrand?.agencyName
                              ? agencyBrand.agencyName
                              : 'MAISON ARCHIVE'}
                          </span>
                          <span className="text-[9px] font-bold uppercase text-amber-300 border border-amber-400/40 px-2 py-0.5 rounded-full bg-black/50">
                            Menu
                          </span>
                        </div>
                        <div className="absolute bottom-0 inset-x-0 z-10 p-4">
                          <span className="inline-block px-2 py-0.5 rounded-full bg-black/60 border border-amber-400/45 text-[8px] font-black uppercase tracking-[0.2em] text-amber-300">
                            Mobile Above-The-Fold
                          </span>
                          <h3 className="mt-2 text-lg font-black text-white leading-tight">
                            {artworkCleared
                              ? 'ARCHITECTURAL EDITION'
                              : artworkName.replace(/\s*\(Demo\)$/i, '').toUpperCase()}
                          </h3>
                          <p className="mt-1 text-[10.5px] text-zinc-300 leading-snug">
                            Crisp responsive crop with sub-second mobile LCP payload.
                          </p>
                          <div className="mt-3 w-full py-2 rounded-xl bg-amber-400 text-black text-center text-[10px] font-black uppercase tracking-widest">
                            Explore Campaign
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {viewportMode === 'canvas' && distanceMeters > 0 && (
              <button
                type="button"
                onClick={() => setDistanceMeters(0)}
                className="absolute top-3 right-4 px-3 py-1.5 rounded-lg bg-black/80 hover:bg-amber-400 hover:text-black border border-amber-400/45 text-amber-300 text-[10.5px] font-bold transition-colors cursor-pointer shadow-lg"
              >
                Viewing {distanceMeters}m Optical Sim · Return to On Canvas
              </button>
            )}

            {toast && (
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-4 py-2 rounded-xl bg-black/90 border border-emerald-400/50 text-emerald-300 text-xs font-bold flex items-center gap-2 shadow-2xl z-30">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{toast}</span>
              </div>
            )}
          </div>
        </section>

        {/* Right Rail — Pro Warp, Surface Optics & Print + Website Outputs */}
        <aside className="w-full lg:w-80 shrink-0 min-w-0 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#0c0f16] p-4 flex flex-col gap-3.5 overflow-y-auto overflow-x-hidden">
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 shrink-0" />
            Pro Warp &amp; Surface Optics
          </div>

          {/* Time-of-Day & Backlight Lighting Engine */}
          <div
            data-testid="v10-ooh-lighting-panel"
            className="rounded-xl border border-white/10 bg-black/35 p-2.5 space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                Time-of-Day &amp; Backlight
              </span>
              <span className="text-[9.5px] font-mono text-zinc-400">
                {settings.lightingMode === 'night'
                  ? 'LED Self-Lit'
                  : settings.lightingMode === 'golden'
                    ? '3400K Sun'
                    : 'Neutral'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1">
              {LIGHTING_MODES.map((mode) => {
                const active = (settings.lightingMode || 'day') === mode.id;
                const Icon = mode.id === 'golden' ? Sunset : mode.id === 'night' ? Moon : Sun;
                const activeCls =
                  mode.id === 'night'
                    ? 'bg-indigo-500/25 border-indigo-400/70 text-indigo-200 shadow-[0_0_12px_rgba(99,102,241,0.22)]'
                    : mode.id === 'golden'
                      ? 'bg-orange-500/25 border-amber-400/70 text-amber-200 shadow-[0_0_12px_rgba(251,146,60,0.22)]'
                      : 'bg-amber-400 text-black border-amber-300';
                return (
                  <button
                    key={mode.id}
                    type="button"
                    title={mode.desc}
                    onClick={() => setSettings((s) => ({ ...s, lightingMode: mode.id }))}
                    className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-lg border text-[9.5px] font-bold transition-all cursor-pointer ${
                      active
                        ? activeCls
                        : 'bg-white/5 border-white/10 text-zinc-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate max-w-full">{mode.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-0.5">
              <div className="flex justify-between text-[11px]">
                <span className="text-zinc-300 font-semibold">Atmosphere / Backlight</span>
                <span
                  className={`font-mono ${
                    settings.lightingMode === 'night'
                      ? 'text-indigo-300'
                      : settings.lightingMode === 'golden'
                        ? 'text-amber-300'
                        : 'text-zinc-500'
                  }`}
                >
                  {settings.lightingIntensity ?? 75}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={settings.lightingIntensity ?? 75}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    lightingIntensity: parseInt(e.target.value, 10),
                  }))
                }
                className={`w-full ${
                  settings.lightingMode === 'night' ? 'accent-indigo-400' : 'accent-amber-400'
                }`}
              />
            </div>
          </div>

          {/* Horizontal + Vertical Bezier Arch/Cylinder Warp (defaults cleanly to 0% on flat surfaces) */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-300 font-semibold">Horizontal Arch Warp</span>
              <span className="font-mono text-amber-300">
                {Math.round((settings.curve || 0) * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={-0.45}
              max={0.45}
              step={0.01}
              value={settings.curve}
              onChange={(e) => setSettings((s) => ({ ...s, curve: parseFloat(e.target.value) }))}
              className="w-full accent-amber-400"
            />

            <div className="flex justify-between text-xs">
              <span className="text-zinc-300 font-semibold">Vertical Cylinder Warp</span>
              <span className="font-mono text-amber-300">
                {Math.round((settings.curveV || 0) * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={-0.35}
              max={0.35}
              step={0.01}
              value={settings.curveV || 0}
              onChange={(e) => setSettings((s) => ({ ...s, curveV: parseFloat(e.target.value) }))}
              className="w-full accent-amber-400"
            />
          </div>

          {/* Blend Mode & Opacity */}
          <div className="space-y-2 border-t border-white/10 pt-3">
            <label className="block text-xs text-zinc-300 font-semibold">Layer Blend Mode</label>
            <select
              value={settings.blendMode}
              onChange={(e) => setSettings((s) => ({ ...s, blendMode: e.target.value }))}
              className="w-full rounded-xl bg-black/60 border border-white/15 px-3 py-2 text-xs text-white focus:border-amber-400 outline-none"
            >
              {BLEND_MODES.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>

            <div className="flex justify-between text-xs pt-1">
              <span className="text-zinc-300 font-semibold">Artwork Opacity</span>
              <span className="font-mono text-amber-300">
                {Math.round(settings.opacity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.15}
              max={1}
              step={0.01}
              value={settings.opacity}
              onChange={(e) => setSettings((s) => ({ ...s, opacity: parseFloat(e.target.value) }))}
              className="w-full accent-amber-400"
            />
          </div>

          {/* Glass Sheen & Ambient Shadow */}
          <div className="space-y-2 border-t border-white/10 pt-3">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-300 font-semibold">Glass Reflection Sheen</span>
              <span className="font-mono text-sky-300">
                {Math.round(settings.glassReflection * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={settings.glassReflection}
              onChange={(e) =>
                setSettings((s) => ({ ...s, glassReflection: parseFloat(e.target.value) }))
              }
              className="w-full accent-sky-400"
            />

            <div className="flex justify-between text-xs">
              <span className="text-zinc-300 font-semibold">Sheen Angle</span>
              <span className="font-mono text-sky-300">{settings.reflectionAngle}°</span>
            </div>
            <input
              type="range"
              min={-75}
              max={75}
              step={1}
              value={settings.reflectionAngle}
              onChange={(e) =>
                setSettings((s) => ({ ...s, reflectionAngle: parseInt(e.target.value, 10) }))
              }
              className="w-full accent-sky-400"
            />

            <div className="flex justify-between text-xs">
              <span className="text-zinc-300 font-semibold">Ambient Shadow &amp; AO</span>
              <span className="font-mono text-amber-300">
                {Math.round(settings.ambientShadow * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={settings.ambientShadow}
              onChange={(e) =>
                setSettings((s) => ({ ...s, ambientShadow: parseFloat(e.target.value) }))
              }
              className="w-full accent-amber-400"
            />
          </div>

          {/* Color Match & Fit Helpers */}
          <div className="space-y-2 border-t border-white/10 pt-3">
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="text-zinc-300 font-semibold shrink-0">Aspect Fit</span>
              <div className="flex gap-1">
                {['cover', 'contain', 'stretch'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSettings((s) => ({ ...s, fitMode: m }))}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase cursor-pointer ${
                      settings.fitMode === m ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-400'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <div className="flex justify-between text-zinc-400 mb-0.5">
                  <span>Exposure</span>
                  <span>{settings.brightness}%</span>
                </div>
                <input
                  type="range"
                  min={60}
                  max={140}
                  value={settings.brightness}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, brightness: parseInt(e.target.value, 10) }))
                  }
                  className="w-full accent-amber-400"
                />
              </div>
              <div>
                <div className="flex justify-between text-zinc-400 mb-0.5">
                  <span>Contrast</span>
                  <span>{settings.contrast}%</span>
                </div>
                <input
                  type="range"
                  min={60}
                  max={140}
                  value={settings.contrast}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, contrast: parseInt(e.target.value, 10) }))
                  }
                  className="w-full accent-amber-400"
                />
              </div>
              <div>
                <div className="flex justify-between text-zinc-400 mb-0.5">
                  <span>Saturation</span>
                  <span>{settings.saturation}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={160}
                  value={settings.saturation}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, saturation: parseInt(e.target.value, 10) }))
                  }
                  className="w-full accent-amber-400"
                />
              </div>
              <div>
                <div className="flex justify-between text-zinc-400 mb-0.5">
                  <span>Warmth</span>
                  <span>{settings.warmth || 0}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={45}
                  value={settings.warmth || 0}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, warmth: parseInt(e.target.value, 10) }))
                  }
                  className="w-full accent-amber-400"
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-zinc-400 mb-0.5">
                <span>Lens Softness / Blur</span>
                <span>{(settings.blur || 0).toFixed(1)}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={4}
                step={0.2}
                value={settings.blur || 0}
                onChange={(e) => setSettings((s) => ({ ...s, blur: parseFloat(e.target.value) }))}
                className="w-full accent-amber-400"
              />
            </div>
          </div>

          {/* Export / Outputs Box — Print Masters + Dedicated WEBSITE OUTPUTS (FOR WEBSITE) */}
          <div className="mt-auto border-t border-white/10 pt-3 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-300 font-semibold">Print / Studio Scale</span>
              <div className="flex gap-1">
                {['1x', '2x', '4k'].map((sc) => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => setExportScale(sc)}
                    className={`px-2 py-0.5 rounded text-[10px] font-black uppercase cursor-pointer ${
                      exportScale === sc ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-400'
                    }`}
                  >
                    {sc === '4k' ? '4K Ultra' : sc}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3 py-2 text-[10px] text-emerald-300 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isProUnlocked
                  ? 'PRO UNLOCKED: Clean Metadata-Stripped sRGB Print & Web Exports Active'
                  : 'DEMO MODE: Exports 1280px preview. Unlock Pro for 4K Print & QHD Web masters.'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={exporting || exportingBoard || exportingWebHero}
                onClick={() => handleExport('png')}
                className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" /> PNG
              </button>
              <button
                type="button"
                disabled={exporting || exportingBoard || exportingWebHero}
                onClick={() => handleExport('webp')}
                className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" /> WebP
              </button>
            </div>

            {/* WEBSITE OUTPUTS (FOR WEBSITE) */}
            <div
              data-testid="v10-website-outputs-panel"
              className="rounded-xl border border-cyan-400/40 bg-gradient-to-b from-cyan-950/35 to-[#090d16] p-2.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 shrink-0" />
                  Website Outputs (For Website)
                </span>
                <span className="text-[9px] font-mono text-emerald-300">&lt;250KB CWV</span>
              </div>

              <div className="grid grid-cols-2 gap-1">
                {WEB_HERO_RESOLUTIONS.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => setWebHeroResId(res.id)}
                    className={`py-1 px-1.5 rounded-lg text-[9.5px] font-black uppercase tracking-wide border transition-colors cursor-pointer ${
                      webHeroResId === res.id
                        ? 'bg-cyan-400 text-black border-cyan-300'
                        : 'bg-black/40 text-zinc-300 border-white/10 hover:border-cyan-400/40'
                    }`}
                  >
                    {res.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                data-testid="v10-export-website-webp-btn"
                disabled={exporting || exportingBoard || exportingWebHero}
                onClick={handleExportWebHero}
                className="w-full py-2.5 px-2.5 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-teal-300 hover:brightness-110 text-slate-950 font-black text-[10.5px] uppercase tracking-wider flex flex-col items-center justify-center gap-0.5 shadow-[0_8px_22px_rgba(34,211,238,0.22)] transition-all cursor-pointer disabled:opacity-50"
              >
                <span className="flex items-center gap-1.5">
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {exportingWebHero ? 'Optimizing Web-Ready WebP...' : 'Export For Website'}
                  </span>
                </span>
                <span className="text-[8.5px] font-extrabold tracking-normal text-slate-900/90 normal-case">
                  Web-Ready sRGB WebP · {activeWebHeroRes.width}×{activeWebHeroRes.height} · Auto
                  Sharpen &lt;250KB
                </span>
              </button>

              <button
                type="button"
                data-testid="v10-copy-website-snippet-btn"
                onClick={handleCopyWebsiteSnippet}
                className="w-full py-2 px-2.5 rounded-xl bg-white/5 hover:bg-white/15 border border-cyan-400/35 text-cyan-100 font-black text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                {copiedSnippet ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="text-emerald-300">Copied HTML / CSS Snippet!</span>
                  </>
                ) : (
                  <>
                    <Code2 className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                    <span>Copy Website HTML / CSS Snippet</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              data-testid="v10-export-4k-pitch-board-btn"
              disabled={exporting || exportingBoard || exportingWebHero}
              onClick={handleExportPitchBoard4K}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#141926] via-[#1c1a12] to-[#111926] hover:from-[#1b2234] hover:via-[#262012] hover:to-[#162233] border border-amber-400/55 text-amber-200 hover:text-amber-100 font-black text-[11px] uppercase tracking-wider flex flex-col items-center justify-center gap-0.5 shadow-[0_8px_24px_rgba(212,175,55,0.14)] transition-all cursor-pointer disabled:opacity-50"
            >
              <span className="flex items-center gap-1.5">
                <Presentation className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>
                  {exportingBoard ? 'Rendering 4K Pitch Board...' : 'Export 4K Client Pitch Board'}
                </span>
              </span>
              <span className="text-[9px] font-semibold tracking-normal text-zinc-400 normal-case">
                3840×2160 Obsidian Board · Hero + 20m/50m/100m + Top 5 Swatches
              </span>
            </button>

            {!isProUnlocked && (
              <button
                type="button"
                onClick={openLicenseModal}
                className="w-full py-2 rounded-xl border border-amber-400/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5" /> Unlock 4K Unwatermarked Pro
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
