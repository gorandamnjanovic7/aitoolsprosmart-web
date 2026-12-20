import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight, CheckCircle2, Code2, Crown, Download, Eye, EyeOff, FileJson,
  FilePlus2, FileText, Flame, FolderOpen, ImagePlus, Info, Layers, Loader2, MapPin,
  Plus, Search, ShieldCheck, Sliders, Sparkles, Stamp, Trash2, Upload, Wand2, X
} from 'lucide-react';
import {
  COMPARISON_PRESETS,
  MASTER_GRADE_FILTER,
  PIN_STATUSES,
  RAW_SIMULATION_FILTER,
  buildStandaloneEmbedHtml,
  computeDiffHeatmapCanvas,
  generateProofVectorPdf,
  getCategoryDefaultPins,
  normalizePinStatus,
  render4KSideBySideProofCanvas,
  renderFilteredToCanvas,
} from './beforeAfterEngine';
import { triggerDownload } from '../shared/vectorPdf';
import { V10AssetPicker, isAdCampaignCleanScene } from '../shared/V10AssetLibrary';

// Clean luxury photography ONLY — strictly zero blank billboards, walls, glass plaques, or device mockups.
// Explicit `id: 'all', keys: null` pulls 100% of verified static + live Firestore clean luxury scenes (1,366+).
const PROOFING_CATALOG_GROUPS = [
  { id: 'all', label: 'ALL', keys: null },
  { id: 'watches', label: 'Watches', keys: ['watches'] },
  { id: 'automotive', label: 'Automotive', keys: ['automotive'] },
  { id: 'architecture', label: 'Architecture', keys: ['architecture'] },
  { id: 'culinary', label: 'Culinary', keys: ['culinary'] },
  { id: 'yachtsAndJets', label: 'Yachts & Jets', keys: ['yachtsAndJets'] },
  { id: 'creativeAndSurreal', label: 'Luxury & Creative', keys: ['creativeAndSurreal'] },
  { id: 'cinemaAndRelics', label: 'Cinema & Relics', keys: ['cinemaAndRelics'] },
  { id: 'nature', label: 'Nature & Macro', keys: ['nature'] },
];

export default function BeforeAfterProofingStudio({ isProUnlocked, openLicenseModal }) {
  const beforeInputRef = useRef(null);
  const afterInputRef = useRef(null);
  const logoInputRef = useRef(null);
  const jsonInputRef = useRef(null);
  const stageRef = useRef(null);
  const beforePreviewCanvasRef = useRef(null);
  const afterPreviewCanvasRef = useRef(null);
  const diffCanvasRef = useRef(null);
  const loupeBeforeRef = useRef(null);
  const loupeAfterRef = useRef(null);
  const pinDragRef = useRef(null);
  const suppressStageClickRef = useRef(false);

  const [presetId, setPresetId] = useState(COMPARISON_PRESETS[0].id);
  const [projectTitle, setProjectTitle] = useState('Aurelia Chronograph — Retouch Proof R3');
  const [agencyName, setAgencyName] = useState('Visionary Factory V10 Studio');
  const [agencyLogoSrc, setAgencyLogoSrc] = useState('');
  const [agencyLogoImg, setAgencyLogoImg] = useState(null);

  const [beforeLabel, setBeforeLabel] = useState(COMPARISON_PRESETS[0].beforeLabel);
  const [afterLabel, setAfterLabel] = useState(COMPARISON_PRESETS[0].afterLabel);
  const [beforeSrc, setBeforeSrc] = useState(COMPARISON_PRESETS[0].beforeSrc);
  const [afterSrc, setAfterSrc] = useState(COMPARISON_PRESETS[0].afterSrc);
  const [beforeFilter, setBeforeFilter] = useState(COMPARISON_PRESETS[0].beforeFilter);
  const [afterFilter, setAfterFilter] = useState(COMPARISON_PRESETS[0].afterFilter);
  const [beforeImg, setBeforeImg] = useState(null);
  const [afterImg, setAfterImg] = useState(null);
  const [stageRenderTick, setStageRenderTick] = useState(0);

  const [autoSimulateRaw, setAutoSimulateRaw] = useState(true);
  const [userUploads, setUserUploads] = useState([]);
  const [dragHoverBox, setDragHoverBox] = useState(''); // '' | 'before' | 'after'
  const [stageDropSide, setStageDropSide] = useState(''); // '' | 'before' | 'after'

  const [compareMode, setCompareMode] = useState('horizontal'); // 'horizontal' | 'vertical' | 'onion'
  const [splitPct, setSplitPct] = useState(50);
  const [onionOpacity, setOnionOpacity] = useState(65);
  const [loupeZoom, setLoupeZoom] = useState(0); // 0 (center preview) | 2 | 4
  const [hoverPos, setHoverPos] = useState({ x: 50, y: 50, inside: false });
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [diffStats, setDiffStats] = useState({ meanDeltaPct: '0.00', changedAreaPct: '0.0' });

  const [pinPlacementMode, setPinPlacementMode] = useState(false);
  const [showPinsOnStage, setShowPinsOnStage] = useState(true);
  const [pins, setPins] = useState(COMPARISON_PRESETS[0].defaultPins);
  const [selectedPinId, setSelectedPinId] = useState(COMPARISON_PRESETS[0].defaultPins[0]?.id || '');
  const [hoveredPinId, setHoveredPinId] = useState('');
  const [draggingPinId, setDraggingPinId] = useState('');

  const [signOff, setSignOff] = useState({
    approved: false,
    clientName: 'Maison Aurelia Geneva',
    approverRole: 'Executive Creative Director',
    timestamp: new Date().toISOString().slice(0, 10),
  });

  const [busyExport, setBusyExport] = useState('');
  const [toast, setToast] = useState('');

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3800);
  }, []);

  // Load Before image
  useEffect(() => {
    if (!beforeSrc) {
      setBeforeImg(null);
      return undefined;
    }
    let active = true;
    const img = new Image();
    if (/^https?:\/\//i.test(beforeSrc)) img.crossOrigin = 'anonymous';
    img.onload = () => { if (active) setBeforeImg(img); };
    img.onerror = () => { if (active) setBeforeImg(null); };
    img.src = beforeSrc;
    return () => { active = false; };
  }, [beforeSrc]);

  // Load After image
  useEffect(() => {
    if (!afterSrc) {
      setAfterImg(null);
      return undefined;
    }
    let active = true;
    const img = new Image();
    if (/^https?:\/\//i.test(afterSrc)) img.crossOrigin = 'anonymous';
    img.onload = () => { if (active) setAfterImg(img); };
    img.onerror = () => { if (active) setAfterImg(null); };
    img.src = afterSrc;
    return () => { active = false; };
  }, [afterSrc]);

  // Load optional Studio Logo image
  useEffect(() => {
    if (!agencyLogoSrc) {
      setAgencyLogoImg(null);
      return undefined;
    }
    let active = true;
    const img = new Image();
    if (/^https?:\/\//i.test(agencyLogoSrc)) img.crossOrigin = 'anonymous';
    img.onload = () => { if (active) setAgencyLogoImg(img); };
    img.onerror = () => { if (active) setAgencyLogoImg(null); };
    img.src = agencyLogoSrc;
    return () => { active = false; };
  }, [agencyLogoSrc]);

  const hasBothImages = Boolean(beforeImg && afterImg);

  // Render Before / After canvases + Diff Heatmap
  useEffect(() => {
    const W = 1280;
    const H = 800;

    if (!beforeImg || !afterImg) {
      [beforePreviewCanvasRef.current, afterPreviewCanvasRef.current, diffCanvasRef.current].forEach((cv) => {
        if (!cv) return;
        cv.width = W;
        cv.height = H;
        const ctx = cv.getContext('2d');
        ctx.fillStyle = '#07090e';
        ctx.fillRect(0, 0, W, H);
      });
      setDiffStats({ meanDeltaPct: '0.00', changedAreaPct: '0.0' });
      setStageRenderTick((t) => t + 1);
      return;
    }

    const bRendered = renderFilteredToCanvas(beforeImg, beforeFilter, W, H);
    const aRendered = renderFilteredToCanvas(afterImg, afterFilter, W, H);

    if (beforePreviewCanvasRef.current) {
      beforePreviewCanvasRef.current.width = W;
      beforePreviewCanvasRef.current.height = H;
      beforePreviewCanvasRef.current.getContext('2d').drawImage(bRendered, 0, 0);
    }
    if (afterPreviewCanvasRef.current) {
      afterPreviewCanvasRef.current.width = W;
      afterPreviewCanvasRef.current.height = H;
      afterPreviewCanvasRef.current.getContext('2d').drawImage(aRendered, 0, 0);
    }

    const diff = computeDiffHeatmapCanvas(bRendered, aRendered);
    setDiffStats({ meanDeltaPct: diff.meanDeltaPct, changedAreaPct: diff.changedAreaPct });
    if (diffCanvasRef.current) {
      diffCanvasRef.current.width = W;
      diffCanvasRef.current.height = H;
      diffCanvasRef.current.getContext('2d').drawImage(diff.canvas, 0, 0);
    }
    setStageRenderTick((t) => t + 1);
  }, [beforeImg, afterImg, beforeFilter, afterFilter]);

  // Always draw Synchronized Dual Precision Loupe (live center 50%,50% preview when OFF, or live cursor tracking when 2x/4x ON)
  useEffect(() => {
    const effectiveZoom = loupeZoom || 2;
    const sampleX = loupeZoom && hoverPos.inside ? hoverPos.x : 50;
    const sampleY = loupeZoom && hoverPos.inside ? hoverPos.y : 50;

    const drawLoupe = (srcCanvas, dstCanvas, label) => {
      if (!dstCanvas) return;
      const size = 156;
      dstCanvas.width = size;
      dstCanvas.height = size;
      const ctx = dstCanvas.getContext('2d');

      if (!hasBothImages || !srcCanvas || !srcCanvas.width) {
        ctx.fillStyle = '#0b1019';
        ctx.fillRect(0, 0, size, size);
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        for (let i = 26; i < size; i += 26) {
          ctx.beginPath();
          ctx.moveTo(i, 0); ctx.lineTo(i, size);
          ctx.moveTo(0, i); ctx.lineTo(size, i);
          ctx.stroke();
        }
        ctx.fillStyle = '#64748b';
        ctx.font = '700 10px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, size / 2, size / 2 + 4);
        ctx.textAlign = 'left';
        return;
      }

      const sw = srcCanvas.width / (effectiveZoom * 3.1);
      const sh = srcCanvas.height / (effectiveZoom * 3.1);
      const cx = (sampleX / 100) * srcCanvas.width;
      const cy = (sampleY / 100) * srcCanvas.height;
      const sx = Math.max(0, Math.min(srcCanvas.width - sw, cx - sw / 2));
      const sy = Math.max(0, Math.min(srcCanvas.height - sh, cy - sh / 2));

      ctx.fillStyle = '#090b10';
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(srcCanvas, sx, sy, sw, sh, 0, 0, size, size);

      // Precision crosshair
      ctx.strokeStyle = 'rgba(212,175,55,0.75)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(size / 2, 0); ctx.lineTo(size / 2, size);
      ctx.moveTo(0, size / 2); ctx.lineTo(size, size / 2);
      ctx.stroke();

      // Center target ring
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, 8, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(212,175,55,0.85)';
      ctx.stroke();
    };

    drawLoupe(beforePreviewCanvasRef.current, loupeBeforeRef.current, 'AWAITING BEFORE');
    drawLoupe(afterPreviewCanvasRef.current, loupeAfterRef.current, 'AWAITING AFTER');
  }, [loupeZoom, hoverPos, stageRenderTick, hasBothImages]);

  // Draggable Revision Callout Pins window pointer listeners
  useEffect(() => {
    if (!draggingPinId) return undefined;

    const handleMove = (e) => {
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect || !pinDragRef.current) return;
      const dx = Math.abs(e.clientX - pinDragRef.current.startX);
      const dy = Math.abs(e.clientY - pinDragRef.current.startY);
      if (dx > 2 || dy > 2) pinDragRef.current.moved = true;

      const xPct = Math.max(3, Math.min(97, ((e.clientX - rect.left) / rect.width) * 100));
      const yPct = Math.max(3, Math.min(97, ((e.clientY - rect.top) / rect.height) * 100));
      setPins((prev) =>
        prev.map((p) =>
          p.id === draggingPinId
            ? { ...p, x: Math.round(xPct * 10) / 10, y: Math.round(yPct * 10) / 10 }
            : p
        )
      );
      setHoverPos({ x: xPct, y: yPct, inside: true });
    };

    const handleUp = () => {
      if (pinDragRef.current?.moved) {
        suppressStageClickRef.current = true;
        setTimeout(() => { suppressStageClickRef.current = false; }, 120);
      }
      pinDragRef.current = null;
      setDraggingPinId('');
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [draggingPinId]);

  const registerUploadItem = useCallback((file, slotTag) => {
    const url = URL.createObjectURL(file);
    const cleanName = (file.name || 'Custom Master')
      .replace(/\.[^.]+$/, '')
      .replace(/[_-]+/g, ' ')
      .trim();
    const item = {
      id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: cleanName || 'Custom Upload',
      bundle: slotTag === 'before' ? 'Uploaded Before' : slotTag === 'after' ? 'Uploaded After' : 'Client Upload',
      category: 'userUploads',
      src: url,
      thumb: url,
    };
    setUserUploads((prev) => [item, ...prev]);
    return item;
  }, []);

  const handleUploadImage = useCallback(
    (which, file) => {
      if (!file || !/^image\//i.test(file.type || 'image/')) {
        notify('Please choose a valid JPG, PNG, or WebP image file.');
        return;
      }
      const item = registerUploadItem(file, which);
      const shortLabel = item.label.toUpperCase().slice(0, 26);
      setPresetId('custom');

      if (which === 'before') {
        setBeforeSrc(item.src);
        setBeforeFilter('none');
        setBeforeLabel(shortLabel || 'BEFORE RAW');
        if (!afterSrc && autoSimulateRaw) {
          setAfterSrc(item.src);
          setAfterFilter(MASTER_GRADE_FILTER);
          setAfterLabel(`${shortLabel || 'MASTER'} · GRADED`.slice(0, 26));
          notify(`Loaded "${item.label}" as BEFORE & auto-simulated graded AFTER pair.`);
        } else {
          notify(`Loaded BEFORE master "${item.label}" & saved to MY UPLOADS.`);
        }
      } else {
        setAfterSrc(item.src);
        setAfterFilter('none');
        setAfterLabel(shortLabel || 'AFTER FINAL');
        if (autoSimulateRaw) {
          setBeforeSrc(item.src);
          setBeforeFilter(RAW_SIMULATION_FILTER);
          setBeforeLabel('RAW SIMULATED BEFORE');
          notify(`Loaded "${item.label}" as AFTER + auto-simulated Raw BEFORE pair.`);
        } else if (!beforeSrc) {
          setBeforeSrc(item.src);
          setBeforeFilter(RAW_SIMULATION_FILTER);
          setBeforeLabel('RAW SIMULATED BEFORE');
          notify(`Loaded "${item.label}" as AFTER (upload your true Before master on the left).`);
        } else {
          notify(`Loaded AFTER master "${item.label}" & saved to MY UPLOADS.`);
        }
      }
    },
    [afterSrc, autoSimulateRaw, beforeSrc, notify, registerUploadItem]
  );

  const handleUploadPair = useCallback(
    (fileA, fileB) => {
      if (!fileA || !fileB) return;
      const itemA = registerUploadItem(fileA, 'before');
      const itemB = registerUploadItem(fileB, 'after');
      setPresetId('custom');
      setBeforeSrc(itemA.src);
      setBeforeFilter('none');
      setBeforeLabel(itemA.label.toUpperCase().slice(0, 26));
      setAfterSrc(itemB.src);
      setAfterFilter('none');
      setAfterLabel(itemB.label.toUpperCase().slice(0, 26));
      notify(`Loaded pair: "${itemA.label}" (BEFORE) & "${itemB.label}" (AFTER).`);
    },
    [notify, registerUploadItem]
  );

  const handleSwapBeforeAfter = () => {
    const prevBSrc = beforeSrc;
    const prevASrc = afterSrc;
    const prevBLabel = beforeLabel;
    const prevALabel = afterLabel;
    const prevBFilter = beforeFilter;
    const prevAFilter = afterFilter;

    setBeforeSrc(prevASrc);
    setAfterSrc(prevBSrc);
    setBeforeLabel(prevALabel);
    setAfterLabel(prevBLabel);
    setBeforeFilter(prevAFilter);
    setAfterFilter(prevBFilter);
    notify('Swapped BEFORE and AFTER masters.');
  };

  const handleSimulateRawFromCurrentAfter = () => {
    if (!afterSrc) {
      notify('Upload an AFTER image first to auto-simulate a Raw Before pair.');
      return;
    }
    setPresetId('custom');
    setBeforeSrc(afterSrc);
    setBeforeFilter(RAW_SIMULATION_FILTER);
    setAfterFilter('none');
    setBeforeLabel('AUTO-SIMULATED RAW');
    notify('Generated simulated Raw "Before" from your current After master.');
  };

  const handleStartBlankProof = () => {
    setPresetId('blank');
    setProjectTitle('Untitled Client Retouch Proof — R1');
    setBeforeLabel('BEFORE (RAW)');
    setAfterLabel('AFTER (FINAL)');
    setBeforeSrc('');
    setAfterSrc('');
    setBeforeFilter('none');
    setAfterFilter('none');
    setPins([]);
    setSelectedPinId('');
    setPinPlacementMode(false);
    setShowHeatmap(false);
    setSignOff((s) => ({
      ...s,
      approved: false,
      clientName: 'Client Brand / Organization',
      approverRole: 'Creative Director / Reviewer',
      timestamp: new Date().toISOString().slice(0, 10),
    }));
    notify('Started Blank Proof — drop or upload BEFORE (Left) & AFTER (Right) masters.');
  };

  const handleUploadLogo = (file) => {
    if (!file || !/^image\//i.test(file.type || 'image/')) {
      notify('Please upload a PNG, SVG, or WebP studio logo.');
      return;
    }
    const url = URL.createObjectURL(file);
    setAgencyLogoSrc(url);
    notify(`Attached Studio Logo "${file.name}" for White-Label HTML, 4K PNG & PDF exports.`);
  };

  const applyPreset = (preset) => {
    setPresetId(preset.id);
    setProjectTitle(`${preset.label} — Proof R1`);
    setBeforeLabel(preset.beforeLabel);
    setAfterLabel(preset.afterLabel);
    setBeforeSrc(preset.beforeSrc);
    setAfterSrc(preset.afterSrc);
    setBeforeFilter(preset.beforeFilter);
    setAfterFilter(preset.afterFilter);
    setPins(preset.defaultPins);
    setSelectedPinId(preset.defaultPins[0]?.id || '');
    notify(`Loaded preset: ${preset.label}.`);
  };

  const handleSelectGalleryAsset = (item) => {
    if (!item?.src) return;
    setPresetId(item.id);
    if (item.category === 'userUploads') {
      setProjectTitle(`${item.label} — Retouch Proof`);
      setBeforeSrc(item.src);
      setAfterSrc(item.src);
      setBeforeLabel('RAW SIMULATED BEFORE');
      setAfterLabel(item.label.toUpperCase().slice(0, 26));
      setBeforeFilter(RAW_SIMULATION_FILTER);
      setAfterFilter('none');
      setPins([]);
      setSelectedPinId('');
      notify(`Loaded "${item.label}" as Before/After pair. Use buttons on card to assign individually.`);
      return;
    }

    const nextPins = getCategoryDefaultPins(item);
    setProjectTitle(`${item.label} — V10 Grade Proof`);
    setBeforeLabel('RAW Unretouched Flat');
    setAfterLabel('V10 150MP Master Grade');
    setBeforeSrc(item.src);
    setAfterSrc(item.src);
    setBeforeFilter(RAW_SIMULATION_FILTER);
    setAfterFilter(MASTER_GRADE_FILTER);
    setPins(nextPins);
    setSelectedPinId(nextPins[0]?.id || '');
    notify(`Loaded "${item.label}" with tailored retouch proofing pins.`);
  };

  const handleAssignUploadSlot = (item, mode) => {
    if (!item?.src) return;
    const shortLabel = item.label.toUpperCase().slice(0, 26);
    setPresetId('custom');
    if (mode === 'before') {
      setBeforeSrc(item.src);
      setBeforeFilter('none');
      setBeforeLabel(shortLabel);
      if (!afterSrc) {
        setAfterSrc(item.src);
        setAfterFilter(MASTER_GRADE_FILTER);
        setAfterLabel(`${shortLabel} · GRADED`.slice(0, 26));
      }
      notify(`Assigned "${item.label}" as BEFORE master.`);
    } else if (mode === 'after') {
      setAfterSrc(item.src);
      setAfterFilter('none');
      setAfterLabel(shortLabel);
      if (!beforeSrc) {
        setBeforeSrc(item.src);
        setBeforeFilter(RAW_SIMULATION_FILTER);
        setBeforeLabel('RAW SIMULATED BEFORE');
      }
      notify(`Assigned "${item.label}" as AFTER master.`);
    } else {
      setProjectTitle(`${item.label} — Retouch Proof`);
      setBeforeSrc(item.src);
      setAfterSrc(item.src);
      setBeforeFilter(RAW_SIMULATION_FILTER);
      setAfterFilter('none');
      setBeforeLabel('RAW SIMULATED BEFORE');
      setAfterLabel(shortLabel);
      notify(`Loaded "${item.label}" as Before (Raw) & After (Final) pair.`);
    }
  };

  const handleStageDragOver = (e) => {
    e.preventDefault();
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const side = e.clientX < rect.left + rect.width / 2 ? 'before' : 'after';
    setStageDropSide(side);
  };

  const handleStageDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer?.files || []).filter((f) => /^image\//i.test(f.type));
    const side = stageDropSide || 'after';
    setStageDropSide('');
    if (!files.length) {
      notify('Drop JPG, PNG, or WebP image files onto the left (Before) or right (After) half.');
      return;
    }
    if (files.length >= 2) {
      handleUploadPair(files[0], files[1]);
    } else {
      handleUploadImage(side, files[0]);
    }
  };

  const handleStagePointer = (e, isClick = false) => {
    if (draggingPinId) return;
    if (isClick && suppressStageClickRef.current) return;
    if (!hasBothImages) return;

    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setHoverPos({ x: xPct, y: yPct, inside: true });

    if (isClick && pinPlacementMode) {
      const id = `pin-${Date.now()}`;
      const next = {
        id,
        x: Math.round(xPct * 10) / 10,
        y: Math.round(yPct * 10) / 10,
        title: `Revision Note #${pins.length + 1}`,
        note: 'Describe retouch adjustment, exposure shift, or color correction.',
        status: 'Pending',
      };
      setPins((prev) => [...prev, next]);
      setSelectedPinId(id);
      setShowPinsOnStage(true);
      setPinPlacementMode(false);
      notify(`Placed Revision Pin #${pins.length + 1} at (${Math.round(xPct)}%, ${Math.round(yPct)}%).`);
      return;
    }

    if (!pinPlacementMode && e.buttons === 1) {
      if (compareMode === 'horizontal') setSplitPct(xPct);
      if (compareMode === 'vertical') setSplitPct(yPct);
    }
  };

  const handlePinPointerDown = (e, pin) => {
    e.stopPropagation();
    setSelectedPinId(pin.id);
    pinDragRef.current = { startX: e.clientX, startY: e.clientY, moved: false };
    setDraggingPinId(pin.id);
  };

  const updatePin = (id, patch) => setPins((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const removePin = (id) => setPins((prev) => prev.filter((p) => p.id !== id));
  const clearAllPins = () => {
    setPins([]);
    setSelectedPinId('');
    notify('Cleared all revision callout pins.');
  };

  const handleExport4KPng = async () => {
    if (!beforeImg || !afterImg) {
      notify('Load both Before and After masters before exporting 4K Proof PNG.');
      return;
    }
    setBusyExport('png');
    try {
      const canvas = render4KSideBySideProofCanvas({
        beforeImg,
        afterImg,
        beforeFilter,
        afterFilter,
        beforeLabel,
        afterLabel,
        projectTitle,
        agencyName,
        agencyLogoImg,
        pins,
        signOff,
        isProUnlocked,
      });
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      triggerDownload(blob, 'v10-before-after-4k-proof.png');
      notify('Exported 4K (3840×2160) Side-by-Side Revision Proof PNG.');
    } finally {
      setBusyExport('');
    }
  };

  const handleExportPdf = async () => {
    if (!beforeImg || !afterImg) {
      notify('Load both Before and After masters before exporting Proof PDF.');
      return;
    }
    setBusyExport('pdf');
    try {
      const blob = await generateProofVectorPdf({
        beforeImg,
        afterImg,
        beforeFilter,
        afterFilter,
        beforeLabel,
        afterLabel,
        projectTitle,
        agencyName,
        agencyLogoSrc,
        pins,
        signOff,
        isProUnlocked,
      });
      triggerDownload(blob, 'v10-revision-proof-certificate.pdf');
      notify('Exported White-Label Vector Revision Proof & Client Sign-Off PDF.');
    } finally {
      setBusyExport('');
    }
  };

  const handleExportEmbedHtml = () => {
    if (!beforeImg || !afterImg) {
      notify('Load both Before and After masters before exporting Standalone HTML.');
      return;
    }
    const html = buildStandaloneEmbedHtml({
      beforeImg,
      afterImg,
      beforeFilter,
      afterFilter,
      beforeLabel,
      afterLabel,
      projectTitle,
      agencyName,
      agencyLogoImg,
      pins,
      signOff,
    });
    triggerDownload(
      new Blob([html], { type: 'text/html;charset=utf-8' }),
      'v10-interactive-before-after-widget.html'
    );
    notify('Exported Standalone Interactive HTML Proof (embedded offline images + pins).');
  };

  const handleSaveJson = () => {
    const data = {
      studio: 'v10-before-after-studio',
      presetId,
      projectTitle,
      agencyName,
      beforeLabel,
      afterLabel,
      compareMode,
      splitPct,
      pins,
      signOff,
    };
    triggerDownload(
      new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
      'v10-proofing-session.json'
    );
    notify('Saved proofing session (.json).');
  };

  const handleLoadJson = async (file) => {
    if (!file) return;
    try {
      const d = JSON.parse(await file.text());
      if (d.projectTitle) setProjectTitle(d.projectTitle);
      if (d.agencyName) setAgencyName(d.agencyName);
      if (d.beforeLabel) setBeforeLabel(d.beforeLabel);
      if (d.afterLabel) setAfterLabel(d.afterLabel);
      if (d.compareMode) setCompareMode(d.compareMode);
      if (typeof d.splitPct === 'number') setSplitPct(d.splitPct);
      if (Array.isArray(d.pins)) {
        setPins(d.pins.map((p) => ({ ...p, status: normalizePinStatus(p.status) })));
      }
      if (d.signOff) setSignOff(d.signOff);
      notify(`Loaded proofing session "${file.name}".`);
    } catch {
      notify('Invalid proofing .json file.');
    }
  };

  const afterClipStyle =
    compareMode === 'horizontal'
      ? { clipPath: `inset(0 0 0 ${splitPct}%)`, opacity: 1 }
      : compareMode === 'vertical'
        ? { clipPath: `inset(${splitPct}% 0 0 0)`, opacity: 1 }
        : { clipPath: 'none', opacity: onionOpacity / 100 };

  const activeModeLegend = showHeatmap
    ? 'Yellow/amber highlights show exact pixels modified between Before and After — dark violet/obsidian pixels are unchanged.'
    : compareMode === 'horizontal'
      ? 'Drag the gold divider line left or right across the image to compare Before vs. After.'
      : compareMode === 'vertical'
        ? 'Drag the gold divider line up or down across the image to compare Before vs. After.'
        : 'Onion-Skin Blend: adjust the After Layer Opacity slider below to smoothly cross-fade Before and After.';

  const loupeDisplayZoom = loupeZoom || 2;
  const loupeCoordX = loupeZoom && hoverPos.inside ? Math.round(hoverPos.x) : 50;
  const loupeCoordY = loupeZoom && hoverPos.inside ? Math.round(hoverPos.y) : 50;

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0 overflow-x-hidden bg-[#07090e]">
      {/* Hidden File Inputs */}
      <input
        ref={beforeInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleUploadImage('before', e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <input
        ref={afterInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleUploadImage('after', e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <input
        ref={logoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleUploadLogo(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* Left Sidebar */}
      <aside className="w-full lg:w-[380px] xl:w-[410px] shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0b0e16] p-4 flex flex-col gap-4 overflow-y-auto min-w-0">
        {/* 1. PROMINENT CUSTOM BEFORE & AFTER UPLOADS AT VERY TOP */}
        <div
          data-testid="custom-before-after-uploads"
          className="rounded-2xl border border-amber-400/35 bg-gradient-to-b from-[#131827] to-[#0d111c] p-3.5 space-y-3 shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="text-[11px] font-black uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5 text-emerald-400" />
              <span>Custom Before &amp; After Uploads</span>
            </div>
            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 uppercase">
              JPG · PNG · WebP
            </span>
          </div>

          {/* Two Large Prominent Drag & Drop + Click Boxes */}
          <div className="grid grid-cols-1 gap-2.5">
            {/* 1. BEFORE BOX (Emerald) */}
            <button
              type="button"
              data-testid="upload-before-box"
              onClick={() => beforeInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragHoverBox('before'); }}
              onDragLeave={() => setDragHoverBox('')}
              onDrop={(e) => {
                e.preventDefault();
                setDragHoverBox('');
                handleUploadImage('before', e.dataTransfer?.files?.[0]);
              }}
              className={`w-full rounded-xl border-2 border-dashed p-2.5 text-left transition-all cursor-pointer flex items-center gap-3 ${
                dragHoverBox === 'before'
                  ? 'border-emerald-300 bg-emerald-500/25 scale-[1.01]'
                  : 'border-emerald-400/60 bg-emerald-500/[0.08] hover:bg-emerald-500/[0.15] hover:border-emerald-300'
              }`}
            >
              <div className="w-14 h-14 rounded-lg overflow-hidden border border-emerald-400/50 bg-[#080c14] shrink-0 relative grid place-items-center">
                {beforeSrc ? (
                  <img
                    src={beforeSrc}
                    alt="Before preview"
                    className="w-full h-full object-cover"
                    style={beforeFilter && beforeFilter !== 'none' ? { filter: beforeFilter } : undefined}
                  />
                ) : (
                  <Upload className="w-6 h-6 text-emerald-300" />
                )}
                <span className="absolute bottom-0 inset-x-0 bg-emerald-500/90 text-black text-[8px] font-black text-center uppercase leading-tight py-0.5">
                  BEFORE
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-black text-emerald-200 leading-snug">
                  1. UPLOAD &ldquo;BEFORE&rdquo; (RAW / ORIGINAL)
                </div>
                <div className="text-[10px] text-zinc-300 mt-0.5">
                  Click or Drag &amp; Drop · JPG, PNG, WebP
                </div>
                <div className="text-[9.5px] font-mono text-emerald-300/90 truncate mt-0.5">
                  Active: {beforeSrc ? beforeLabel : 'No Before master loaded'}
                </div>
              </div>
              <div className="w-8 h-8 rounded-lg bg-emerald-400 text-black grid place-items-center shrink-0 shadow">
                <Upload className="w-4 h-4" />
              </div>
            </button>

            {/* 2. AFTER BOX (Gold/Amber) */}
            <button
              type="button"
              data-testid="upload-after-box"
              onClick={() => afterInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragHoverBox('after'); }}
              onDragLeave={() => setDragHoverBox('')}
              onDrop={(e) => {
                e.preventDefault();
                setDragHoverBox('');
                handleUploadImage('after', e.dataTransfer?.files?.[0]);
              }}
              className={`w-full rounded-xl border-2 border-dashed p-2.5 text-left transition-all cursor-pointer flex items-center gap-3 ${
                dragHoverBox === 'after'
                  ? 'border-amber-300 bg-amber-500/25 scale-[1.01]'
                  : 'border-amber-400/70 bg-amber-500/[0.08] hover:bg-amber-500/[0.15] hover:border-amber-300'
              }`}
            >
              <div className="w-14 h-14 rounded-lg overflow-hidden border border-amber-400/50 bg-[#080c14] shrink-0 relative grid place-items-center">
                {afterSrc ? (
                  <img
                    src={afterSrc}
                    alt="After preview"
                    className="w-full h-full object-cover"
                    style={afterFilter && afterFilter !== 'none' ? { filter: afterFilter } : undefined}
                  />
                ) : (
                  <Upload className="w-6 h-6 text-amber-300" />
                )}
                <span className="absolute bottom-0 inset-x-0 bg-amber-400/95 text-black text-[8px] font-black text-center uppercase leading-tight py-0.5">
                  AFTER
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-black text-amber-200 leading-snug">
                  2. UPLOAD &ldquo;AFTER&rdquo; (RETOUCHED / FINAL)
                </div>
                <div className="text-[10px] text-zinc-300 mt-0.5">
                  Click or Drag &amp; Drop · JPG, PNG, WebP
                </div>
                <div className="text-[9.5px] font-mono text-amber-300/90 truncate mt-0.5">
                  Active: {afterSrc ? afterLabel : 'No After master loaded'}
                </div>
              </div>
              <div className="w-8 h-8 rounded-lg bg-amber-400 text-black grid place-items-center shrink-0 shadow">
                <Upload className="w-4 h-4" />
              </div>
            </button>
          </div>

          {/* Swap + Auto-Simulate Raw Controls */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="swap-before-after-btn"
              onClick={handleSwapBeforeAfter}
              className="py-2 px-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-[10.5px] font-black uppercase tracking-wider text-white flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>⇄ Swap Before / After</span>
            </button>

            <button
              type="button"
              onClick={handleSimulateRawFromCurrentAfter}
              title="Create a simulated flat Raw Before layer from your current After master"
              className="py-2 px-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-[10.5px] font-black uppercase tracking-wider text-emerald-200 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Wand2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>Simulate Raw</span>
            </button>
          </div>

          <label className="flex items-start gap-2 rounded-xl bg-black/40 border border-white/10 px-2.5 py-2 cursor-pointer">
            <input
              type="checkbox"
              checked={autoSimulateRaw}
              onChange={(e) => setAutoSimulateRaw(e.target.checked)}
              className="mt-0.5 accent-emerald-400 shrink-0 cursor-pointer"
            />
            <span className="text-[10.5px] leading-snug text-zinc-300">
              <strong className="text-white">Auto-Simulate Raw &ldquo;Before&rdquo; from Single Upload</strong>
              <span className="block text-[9.5px] text-zinc-400 mt-0.5">
                Have only 1 final photo? Uploading to After auto-builds a flat Raw Before layer (upload your real Raw photo to Box 1 anytime).
              </span>
            </span>
          </label>
        </div>

        {/* 2. V10 Comparison Presets */}
        <div>
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5 mb-2">
            <Sparkles className="w-3.5 h-3.5" /> V10 Comparison Presets
          </div>
          <div className="space-y-1.5">
            {COMPARISON_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className={`w-full px-3 py-2 rounded-xl border text-left cursor-pointer transition-colors ${
                  presetId === p.id
                    ? 'bg-amber-400/15 border-amber-400 text-white'
                    : 'bg-white/[0.03] border-white/10 text-zinc-300 hover:bg-white/[0.06]'
                }`}
              >
                <div className="text-xs font-black truncate">{p.label}</div>
                <div className="text-[10px] text-zinc-400 truncate">
                  {p.beforeLabel} → {p.afterLabel}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 3. Full V10 Clean Luxury Proofing Scenes Picker (1,366+ — ZERO Blank Mockups) */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3">
          <V10AssetPicker
            title="V10 Stock Proofing Scenes"
            groups={PROOFING_CATALOG_GROUPS}
            itemFilter={isAdCampaignCleanScene}
            selectedSrc={afterSrc}
            userUploads={userUploads}
            onRemoveUserUpload={(id) => {
              setUserUploads((prev) => prev.filter((u) => u.id !== id));
            }}
            renderUploadActions={(item) => (
              <div className="grid grid-cols-3 gap-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAssignUploadSlot(item, 'before');
                  }}
                  title="Set as Before (Raw)"
                  className="py-0.5 px-1 rounded bg-emerald-500/20 hover:bg-emerald-400 hover:text-black border border-emerald-400/40 text-[8px] font-black uppercase text-emerald-200 cursor-pointer transition-colors truncate"
                >
                  Before
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAssignUploadSlot(item, 'after');
                  }}
                  title="Set as After (Retouched)"
                  className="py-0.5 px-1 rounded bg-amber-500/20 hover:bg-amber-400 hover:text-black border border-amber-400/40 text-[8px] font-black uppercase text-amber-200 cursor-pointer transition-colors truncate"
                >
                  After
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAssignUploadSlot(item, 'pair');
                  }}
                  title="Load as Before (Raw) & After (Final) Pair"
                  className="py-0.5 px-1 rounded bg-white/10 hover:bg-white hover:text-black border border-white/20 text-[8px] font-black uppercase text-white cursor-pointer transition-colors truncate"
                >
                  Pair
                </button>
              </div>
            )}
            searchPlaceholder="Search 1,366+ clean luxury scenes (Watch, Villa, Yacht, Culinary)..."
            pageSize={24}
            columns={3}
            compact
            onSelect={handleSelectGalleryAsset}
          />
        </div>

        {/* 4. Project, Client & White-Label Studio Branding */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3 space-y-2.5">
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5" /> Project &amp; White-Label Branding
          </div>

          <div className="space-y-1.5">
            <label className="block">
              <span className="text-[9.5px] font-bold uppercase tracking-wider text-zinc-400">Project / Proof Title</span>
              <input
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 focus:border-amber-400 text-xs font-bold text-white outline-none"
                placeholder="Enter custom project or proof title"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="text-[9.5px] font-bold uppercase tracking-wider text-emerald-300">Before Label</span>
                <input
                  type="text"
                  value={beforeLabel}
                  onChange={(e) => setBeforeLabel(e.target.value)}
                  className="mt-0.5 w-full px-2 py-1 rounded-lg bg-black/50 border border-white/10 focus:border-emerald-400 text-[11px] text-white outline-none"
                  placeholder="BEFORE"
                />
              </label>
              <label className="block">
                <span className="text-[9.5px] font-bold uppercase tracking-wider text-amber-300">After Label</span>
                <input
                  type="text"
                  value={afterLabel}
                  onChange={(e) => setAfterLabel(e.target.value)}
                  className="mt-0.5 w-full px-2 py-1 rounded-lg bg-black/50 border border-white/10 focus:border-amber-400 text-[11px] text-white outline-none"
                  placeholder="AFTER"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-[9.5px] font-bold uppercase tracking-wider text-zinc-400">Agency / Studio Name</span>
              <input
                type="text"
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 focus:border-amber-400 text-xs text-white outline-none"
                placeholder="Your Retouching Studio or Agency Name"
              />
            </label>

            {/* Optional Studio Logo Upload */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="flex-1 py-1.5 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-dashed border-amber-400/40 text-[10.5px] font-bold text-amber-200 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5 text-amber-400" />
                <span>{agencyLogoSrc ? 'Change Studio Logo' : 'Upload Studio Logo (HTML/PDF)'}</span>
              </button>
              {agencyLogoSrc && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <img
                    src={agencyLogoSrc}
                    alt="Studio Logo"
                    className="h-7 w-auto max-w-[68px] object-contain rounded bg-black/60 border border-white/15 px-1"
                  />
                  <button
                    type="button"
                    onClick={() => setAgencyLogoSrc('')}
                    title="Remove Studio Logo"
                    className="w-6 h-6 rounded-lg bg-white/5 hover:bg-rose-500/80 text-zinc-300 hover:text-white grid place-items-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 5. Revision Callout Pins */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-1.5 flex-wrap">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-300 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-amber-400" /> Revision Callout Pins ({pins.length})
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPinPlacementMode((v) => !v)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase flex items-center gap-1 cursor-pointer ${
                  pinPlacementMode
                    ? 'bg-emerald-400 text-black'
                    : 'bg-amber-400/15 text-amber-300 border border-amber-400/35 hover:bg-amber-400/25'
                }`}
              >
                <Plus className="w-3 h-3" /> {pinPlacementMode ? 'Click Stage…' : 'Place Pin'}
              </button>
              {pins.length > 0 && (
                <button
                  type="button"
                  onClick={clearAllPins}
                  title="Remove all revision callout pins"
                  className="px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/35 text-rose-200 text-[10px] font-black uppercase cursor-pointer"
                >
                  Clear All Pins
                </button>
              )}
            </div>
          </div>

          <p className="text-[10px] text-zinc-400">
            Drag numbered pins <strong className="text-zinc-200">1, 2, 3…</strong> directly on the image to reposition them, or edit any revision note below.
          </p>

          {pins.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-3 text-center text-[11px] text-zinc-400">
              No revision pins placed. Click <strong className="text-amber-300">+ Place Pin</strong> then click anywhere on the image.
            </div>
          ) : (
            <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
              {pins.map((pin, idx) => {
                const normStatus = normalizePinStatus(pin.status);
                const badgeBg =
                  normStatus === 'Approved'
                    ? 'bg-emerald-400 text-black'
                    : normStatus === 'Needs Revision'
                      ? 'bg-rose-500 text-white'
                      : 'bg-amber-400 text-black';
                return (
                  <div
                    key={pin.id}
                    onClick={() => setSelectedPinId(pin.id)}
                    className={`rounded-xl p-2.5 border transition-colors cursor-pointer space-y-1.5 ${
                      selectedPinId === pin.id ? 'bg-white/[0.06] border-amber-400/60' : 'bg-white/[0.02] border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0 flex-1">
                        <span className={`w-5 h-5 rounded-full text-[10px] font-black grid place-items-center shrink-0 ${badgeBg}`}>
                          {idx + 1}
                        </span>
                        <input
                          type="text"
                          value={pin.title}
                          onChange={(e) => updatePin(pin.id, { title: e.target.value })}
                          className="w-full bg-transparent text-xs font-bold text-white outline-none min-w-0"
                          placeholder="Revision title"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removePin(pin.id);
                        }}
                        aria-label={`Delete pin ${idx + 1}`}
                        className="text-zinc-500 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={pin.note}
                      onChange={(e) => updatePin(pin.id, { note: e.target.value })}
                      className="w-full bg-black/40 rounded-lg px-2 py-1 text-[11px] text-zinc-200 outline-none resize-none border border-white/5 focus:border-amber-400/50"
                      placeholder="Describe revision adjustment..."
                    />
                    <div className="flex items-center gap-1 flex-wrap">
                      {PIN_STATUSES.map((st) => {
                        const active = normStatus === st;
                        const activeClass =
                          st === 'Approved'
                            ? 'bg-emerald-400 text-black'
                            : st === 'Needs Revision'
                              ? 'bg-rose-500 text-white'
                              : 'bg-amber-400 text-black';
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              updatePin(pin.id, { status: st });
                            }}
                            className={`px-2 py-0.5 rounded text-[9px] font-black uppercase cursor-pointer transition-colors ${
                              active ? activeClass : 'bg-white/5 text-zinc-400 hover:text-white'
                            }`}
                          >
                            {st}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 6. Client Sign-Off Stamp */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-300 flex items-center gap-1.5">
              <Stamp className="w-3.5 h-3.5 text-emerald-400" /> Client Sign-Off Stamp
            </span>
            <button
              type="button"
              onClick={() =>
                setSignOff((s) => ({
                  ...s,
                  approved: !s.approved,
                  timestamp: new Date().toISOString().slice(0, 10),
                }))
              }
              className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase cursor-pointer ${
                signOff.approved ? 'bg-emerald-400 text-black' : 'bg-white/10 text-zinc-300 hover:bg-white/15'
              }`}
            >
              {signOff.approved ? 'Approved ✓' : 'Stamp Approval'}
            </button>
          </div>
          <input
            type="text"
            value={signOff.clientName}
            onChange={(e) => setSignOff((s) => ({ ...s, clientName: e.target.value }))}
            className="w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 focus:border-emerald-400 text-xs text-white outline-none"
            placeholder="Client Name / Organization"
          />
          <input
            type="text"
            value={signOff.approverRole}
            onChange={(e) => setSignOff((s) => ({ ...s, approverRole: e.target.value }))}
            className="w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 focus:border-emerald-400 text-xs text-zinc-300 outline-none"
            placeholder="Reviewer Title / Role"
          />
        </div>

        {/* 7. Exports */}
        <div className="pt-2 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={handleExportEmbedHtml}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl cursor-pointer"
          >
            <Code2 className="w-4 h-4" /> Export Standalone HTML Embed
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExport4KPng}
              disabled={Boolean(busyExport)}
              className="py-2 rounded-xl bg-white/10 hover:bg-white/15 text-[11px] font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {busyExport === 'png' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5 text-amber-400" />
              )}
              <span>4K Proof PNG</span>
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={Boolean(busyExport)}
              className="py-2 rounded-xl bg-white/10 hover:bg-white/15 text-[11px] font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {busyExport === 'pdf' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FileText className="w-3.5 h-3.5 text-emerald-400" />
              )}
              <span>Proof PDF</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleSaveJson}
              className="py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-zinc-300 flex items-center justify-center gap-1 cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5 text-amber-400" /> Save .JSON
            </button>
            <button
              type="button"
              onClick={() => jsonInputRef.current?.click()}
              className="py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-zinc-300 flex items-center justify-center gap-1 cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5 text-emerald-400" /> Load .JSON
            </button>
            <input
              ref={jsonInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                handleLoadJson(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </div>

          {!isProUnlocked && (
            <button
              type="button"
              onClick={openLicenseModal}
              className="w-full py-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5" /> Unlock Clean 4K Exports ($349 / $1,290)
            </button>
          )}
        </div>
      </aside>

      {/* Main Comparison Stage */}
      <section className="flex-1 min-w-0 p-4 sm:p-6 overflow-y-auto flex flex-col gap-3.5">
        {/* Stage Top Action Bar: Direct Uploads + Blank Proof + Loupe */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2.5 border-b border-white/10">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="stage-upload-before-btn"
              onClick={() => beforeInputRef.current?.click()}
              className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-400 hover:text-black border border-emerald-400/50 text-emerald-200 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>↑ Upload Before</span>
            </button>

            <button
              type="button"
              data-testid="stage-upload-after-btn"
              onClick={() => afterInputRef.current?.click()}
              className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-400 hover:text-black border border-amber-400/55 text-amber-200 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>↑ Upload After</span>
            </button>

            <button
              type="button"
              data-testid="start-blank-proof-btn"
              onClick={handleStartBlankProof}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-zinc-200 hover:text-white text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <FilePlus2 className="w-3.5 h-3.5 text-sky-400" />
              <span>+ Start Blank Proof</span>
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setShowPinsOnStage((v) => !v)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase flex items-center gap-1 border cursor-pointer ${
                showPinsOnStage
                  ? 'bg-white/10 border-white/20 text-white'
                  : 'bg-white/5 border-white/10 text-zinc-400'
              }`}
            >
              {showPinsOnStage ? <Eye className="w-3 h-3 text-amber-400" /> : <EyeOff className="w-3 h-3" />}
              <span>{showPinsOnStage ? `Pins (${pins.length})` : 'Pins Hidden'}</span>
            </button>

            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase text-zinc-400 flex items-center gap-1">
                <Search className="w-3.5 h-3.5 text-amber-400" /> Loupe:
              </span>
              {[0, 2, 4].map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setLoupeZoom(z)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-black cursor-pointer ${
                    loupeZoom === z ? 'bg-emerald-400 text-black' : 'bg-white/5 text-zinc-300 border border-white/10 hover:text-white'
                  }`}
                >
                  {z === 0 ? 'CENTER' : `${z}x LIVE`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Comparison Mode Switcher + Clear 1-Line Mode Legend */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {[
              ['horizontal', 'Horizontal Curtain'],
              ['vertical', 'Vertical Curtain'],
              ['onion', 'Onion-Skin Blend'],
            ].map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setCompareMode(m);
                  setShowHeatmap(false);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider cursor-pointer transition-colors ${
                  compareMode === m && !showHeatmap
                    ? 'bg-amber-400 text-black shadow'
                    : 'bg-white/5 text-zinc-400 border border-white/10 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setShowHeatmap((v) => !v)}
              className={`px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors ${
                showHeatmap
                  ? 'bg-rose-500 text-white shadow'
                  : 'bg-white/5 text-zinc-300 border border-white/10 hover:text-white'
              }`}
            >
              <Flame className="w-3.5 h-3.5" /> Pixel Diff Heatmap
            </button>
          </div>

          {/* 1-Line Active Mode Explanation Legend */}
          <div
            data-testid="compare-mode-legend"
            className="px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-300"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Info className={`w-3.5 h-3.5 shrink-0 ${showHeatmap ? 'text-rose-400' : 'text-amber-400'}`} />
              <span>{activeModeLegend}</span>
            </div>
            {showHeatmap && (
              <div className="flex items-center gap-2 text-[9.5px] font-bold uppercase tracking-wider text-zinc-400 shrink-0">
                <span>Unchanged</span>
                <span className="w-20 h-2 rounded-full bg-gradient-to-r from-[#0c0e1c] via-[#8b2fc9] via-[#f59e0b] to-[#fef08a] border border-white/15" />
                <span className="text-amber-300">Modified</span>
              </div>
            )}
          </div>
        </div>

        {toast && (
          <div className="px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Interactive Proof Stage (supports Direct Split Drag & Drop + Draggable Pins) */}
        <div
          ref={stageRef}
          onDragOver={handleStageDragOver}
          onDragLeave={() => setStageDropSide('')}
          onDrop={handleStageDrop}
          onPointerMove={(e) => handleStagePointer(e, false)}
          onPointerDown={(e) => handleStagePointer(e, false)}
          onClick={(e) => handleStagePointer(e, true)}
          onPointerLeave={() => setHoverPos((h) => ({ ...h, inside: false }))}
          className={`relative w-full aspect-[16/10] max-h-[64vh] rounded-3xl overflow-hidden border border-white/15 bg-[#05070b] select-none shadow-[0_24px_80px_rgba(0,0,0,0.75)] ${
            !hasBothImages
              ? 'cursor-default'
              : pinPlacementMode
                ? 'cursor-crosshair'
                : compareMode === 'vertical'
                  ? 'cursor-ns-resize'
                  : 'cursor-ew-resize'
          }`}
        >
          {/* Base Before Canvas */}
          <canvas ref={beforePreviewCanvasRef} className="absolute inset-0 w-full h-full object-cover" />

          {/* After Canvas Layer */}
          <canvas
            ref={afterPreviewCanvasRef}
            className="absolute inset-0 w-full h-full object-cover"
            style={showHeatmap ? { opacity: 0 } : afterClipStyle}
          />

          {/* Pixel-Difference Heatmap Overlay */}
          <canvas
            ref={diffCanvasRef}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity ${
              showHeatmap ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          />

          {/* Blank Proof Empty Stage Prompt */}
          {!hasBothImages && (
            <div className="absolute inset-0 z-10 grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-white/10 bg-[#080b12]/95">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  beforeInputRef.current?.click();
                }}
                className="flex flex-col items-center justify-center gap-2.5 p-6 hover:bg-emerald-500/10 transition-colors cursor-pointer"
              >
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border-2 border-dashed border-emerald-400 text-emerald-300 grid place-items-center">
                  <Upload className="w-7 h-7" />
                </div>
                <div className="text-sm font-black uppercase tracking-wider text-emerald-200">
                  Drop or Upload &ldquo;BEFORE&rdquo; (Left)
                </div>
                <div className="text-xs text-zinc-400">
                  {beforeSrc ? `Loaded: ${beforeLabel}` : 'Raw / Unretouched Original · JPG, PNG, WebP'}
                </div>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  afterInputRef.current?.click();
                }}
                className="flex flex-col items-center justify-center gap-2.5 p-6 hover:bg-amber-500/10 transition-colors cursor-pointer"
              >
                <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border-2 border-dashed border-amber-400 text-amber-300 grid place-items-center">
                  <Upload className="w-7 h-7" />
                </div>
                <div className="text-sm font-black uppercase tracking-wider text-amber-200">
                  Drop or Upload &ldquo;AFTER&rdquo; (Right)
                </div>
                <div className="text-xs text-zinc-400">
                  {afterSrc ? `Loaded: ${afterLabel}` : 'Retouched / Final Master · JPG, PNG, WebP'}
                </div>
              </button>
            </div>
          )}

          {/* Live Drag-Over Split Overlay (Left = Before, Right = After) */}
          {stageDropSide && (
            <div className="absolute inset-0 z-30 grid grid-cols-2 pointer-events-none">
              <div
                className={`flex flex-col items-center justify-center gap-2 border-r-2 border-dashed border-white/30 transition-colors ${
                  stageDropSide === 'before' ? 'bg-emerald-500/35 text-white' : 'bg-black/50 text-zinc-400'
                }`}
              >
                <Upload className="w-8 h-8 text-emerald-300" />
                <span className="text-xs font-black uppercase tracking-widest">Drop Here → BEFORE (RAW)</span>
              </div>
              <div
                className={`flex flex-col items-center justify-center gap-2 transition-colors ${
                  stageDropSide === 'after' ? 'bg-amber-500/35 text-white' : 'bg-black/50 text-zinc-400'
                }`}
              >
                <Upload className="w-8 h-8 text-amber-300" />
                <span className="text-xs font-black uppercase tracking-widest">Drop Here → AFTER (FINAL)</span>
              </div>
            </div>
          )}

          {/* Split Divider Handle */}
          {hasBothImages && !showHeatmap && compareMode === 'horizontal' && (
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.9)] pointer-events-none"
              style={{ left: `${splitPct}%` }}
            >
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#090b10] border-2 border-amber-400 text-amber-300 flex items-center justify-center font-black text-xs shadow-xl">
                ⇄
              </div>
            </div>
          )}
          {hasBothImages && !showHeatmap && compareMode === 'vertical' && (
            <div
              className="absolute left-0 right-0 h-0.5 bg-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.9)] pointer-events-none"
              style={{ top: `${splitPct}%` }}
            >
              <div className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#090b10] border-2 border-amber-400 text-amber-300 flex items-center justify-center font-black text-xs shadow-xl">
                ⇅
              </div>
            </div>
          )}

          {/* Top Labels */}
          {hasBothImages && (
            <>
              <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/80 border border-emerald-400/40 text-[10px] font-black uppercase tracking-wider text-emerald-200 pointer-events-none">
                {showHeatmap ? `PIXEL DELTA HEATMAP · ${diffStats.changedAreaPct}% CHANGED` : `BEFORE · ${beforeLabel}`}
              </div>
              {!showHeatmap && (
                <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/80 border border-amber-400/45 text-[10px] font-black uppercase tracking-wider text-amber-300 pointer-events-none">
                  AFTER · {afterLabel}
                </div>
              )}
            </>
          )}

          {/* Client Sign-Off Stamp Overlay */}
          {hasBothImages && signOff.approved && (
            <div className="absolute bottom-4 right-4 px-4 py-2 rounded-2xl bg-emerald-950/90 border-2 border-emerald-400 text-emerald-200 shadow-2xl pointer-events-none">
              <div className="text-[11px] font-black uppercase tracking-widest flex items-center gap-1.5 text-emerald-300">
                <ShieldCheck className="w-4 h-4" /> CLIENT APPROVED · {signOff.timestamp}
              </div>
              <div className="text-[10px] text-emerald-100/90">
                {signOff.clientName} — {signOff.approverRole}
              </div>
            </div>
          )}

          {/* Draggable Numbered Revision Callout Pins with Hover Tooltips */}
          {hasBothImages &&
            showPinsOnStage &&
            pins.map((pin, idx) => {
              const norm = normalizePinStatus(pin.status);
              const colorClass =
                norm === 'Approved'
                  ? 'bg-emerald-400 text-black border-emerald-950'
                  : norm === 'Needs Revision'
                    ? 'bg-rose-500 text-white border-rose-950'
                    : 'bg-amber-400 text-black border-amber-950';
              const isSelected = selectedPinId === pin.id;
              const isHovered = hoveredPinId === pin.id || draggingPinId === pin.id;
              const tooltipBelow = Number(pin.y) < 22;

              return (
                <div
                  key={pin.id}
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
                  onMouseEnter={() => setHoveredPinId(pin.id)}
                  onMouseLeave={() => setHoveredPinId((cur) => (cur === pin.id ? '' : cur))}
                >
                  <button
                    type="button"
                    data-v10-revision-pin={idx + 1}
                    onPointerDown={(e) => handlePinPointerDown(e, pin)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedPinId(pin.id);
                    }}
                    title={`Drag to move · #${idx + 1} ${pin.title} (${norm})`}
                    className={`w-7 h-7 rounded-full border-2 font-black text-xs grid place-items-center shadow-xl transition-transform cursor-grab active:cursor-grabbing ${colorClass} ${
                      isSelected ? 'scale-125 ring-2 ring-white' : 'hover:scale-110'
                    }`}
                  >
                    {idx + 1}
                  </button>

                  {isHovered && (
                    <div
                      className={`pointer-events-none absolute left-1/2 -translate-x-1/2 w-56 rounded-xl bg-[#090c14]/95 border border-amber-400/50 px-2.5 py-2 shadow-2xl text-left ${
                        tooltipBelow ? 'top-9' : 'bottom-9'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[10.5px] font-black text-white truncate">
                          #{idx + 1} {pin.title}
                        </span>
                        <span
                          className={`text-[8.5px] font-black uppercase px-1.5 py-0.5 rounded shrink-0 ${
                            norm === 'Approved'
                              ? 'bg-emerald-400/20 text-emerald-300'
                              : norm === 'Needs Revision'
                                ? 'bg-rose-500/25 text-rose-200'
                                : 'bg-amber-400/20 text-amber-300'
                          }`}
                        >
                          {norm}
                        </span>
                      </div>
                      <div className="text-[10px] text-zinc-300 line-clamp-2 mt-1 leading-snug">{pin.note}</div>
                      <div className="text-[9px] text-zinc-500 mt-1">Drag pin to reposition</div>
                    </div>
                  )}
                </div>
              );
            })}
        </div>

        {/* Bottom Precision Controls + Synchronized Dual Loupe */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4 space-y-3">
            <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" /> Curtain &amp; Blend Telemetry
            </div>
            {compareMode === 'onion' ? (
              <label className="block text-xs text-zinc-300">
                <div className="flex justify-between mb-1">
                  <span>After Layer Opacity</span>
                  <span className="font-mono text-amber-300">{onionOpacity}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={onionOpacity}
                  onChange={(e) => setOnionOpacity(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </label>
            ) : (
              <label className="block text-xs text-zinc-300">
                <div className="flex justify-between mb-1">
                  <span>Curtain Split Position</span>
                  <span className="font-mono text-amber-300">{Math.round(splitPct)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={splitPct}
                  onChange={(e) => setSplitPct(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </label>
            )}
            <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
              <div className="rounded-xl bg-black/40 border border-white/10 p-2.5">
                <div className="text-[9px] uppercase text-zinc-400">Mean Pixel Delta</div>
                <div className="text-sm font-black text-white font-mono">{diffStats.meanDeltaPct}%</div>
              </div>
              <div className="rounded-xl bg-black/40 border border-white/10 p-2.5">
                <div className="text-[9px] uppercase text-zinc-400">Modified Surface</div>
                <div className="text-sm font-black text-emerald-400 font-mono">{diffStats.changedAreaPct}%</div>
              </div>
            </div>
          </div>

          {/* Synchronized Dual Precision Inspection Loupe (Always renders live center 50%,50% — never black squares!) */}
          <div className="xl:col-span-2 rounded-2xl border border-white/10 bg-[#0d1119] p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" /> Synchronized {loupeDisplayZoom}x Precision Loupe
                </div>
                <span
                  className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${
                    loupeZoom
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                      : 'bg-white/5 border-white/15 text-zinc-300'
                  }`}
                >
                  {loupeZoom ? `Tracking Cursor (${loupeCoordX}%, ${loupeCoordY}%)` : 'Live Center Preview (50%, 50%)'}
                </span>
              </div>

              <p className="text-xs text-zinc-400 max-w-md leading-relaxed">
                {loupeZoom
                  ? `Hover anywhere over the stage above to inspect synchronized Before vs. After micro-pixels at ${loupeZoom}x zoom.`
                  : 'Currently locked on live image center (50%, 50%). Click below to track your cursor across every pixel at 2x or 4x zoom.'}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  data-testid="enable-cursor-loupe-btn"
                  onClick={() => setLoupeZoom((z) => (z === 0 ? 2 : z === 2 ? 4 : 0))}
                  className={`px-3 py-1.5 rounded-xl text-[10.5px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors ${
                    loupeZoom
                      ? 'bg-emerald-400 text-black hover:bg-emerald-300'
                      : 'bg-amber-400/20 hover:bg-amber-400 hover:text-black border border-amber-400/50 text-amber-200'
                  }`}
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>
                    {loupeZoom === 0
                      ? 'Enable 2X / 4X Cursor Loupe'
                      : loupeZoom === 2
                        ? 'Switch to 4X Cursor Loupe'
                        : 'Lock Back to Center (2X)'}
                  </span>
                </button>
                <span className="text-[10px] font-mono text-zinc-500">
                  X {loupeCoordX}% · Y {loupeCoordY}%
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="text-center">
                <canvas
                  ref={loupeBeforeRef}
                  width={156}
                  height={156}
                  className="w-28 h-28 rounded-2xl border border-emerald-400/45 bg-[#090b10] shadow-lg"
                />
                <div className="text-[9.5px] font-bold uppercase text-emerald-300 mt-1">
                  Before {loupeDisplayZoom}x
                </div>
              </div>
              <div className="text-center">
                <canvas
                  ref={loupeAfterRef}
                  width={156}
                  height={156}
                  className="w-28 h-28 rounded-2xl border border-amber-400/60 bg-[#090b10] shadow-lg"
                />
                <div className="text-[9.5px] font-bold uppercase text-amber-300 mt-1">
                  After {loupeDisplayZoom}x
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
