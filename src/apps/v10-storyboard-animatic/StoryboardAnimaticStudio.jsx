import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { zipSync, strToU8 } from 'fflate';
import {
  Check, ChevronLeft, ChevronRight, Clapperboard, Copy, Download, FileArchive,
  FileJson, FileText, Film, FolderUp, ImagePlus, Pause, Play, Plus, RotateCcw,
  Save, Sparkles, Upload, Video, Wand2, X
} from 'lucide-react';
import {
  DEFAULT_AGENCY_BRAND,
  WhiteLabelAgencyBar,
  drawAgencyPdfHeader,
} from '../shared/WhiteLabelAgencyBar';
import {
  V10AssetPicker,
  V10_CATEGORIES,
  V10_CLEAN_CAMPAIGN_SCENES,
  buildV10ImageFallbackCandidates,
  isAdCampaignCleanScene,
} from '../shared/V10AssetLibrary';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import {
  AI_VIDEO_MODELS,
  ASPECT_RATIOS,
  CAMERA_MOTIONS,
  DIRECTOR_PRESETS,
  LENS_PRESETS,
  TARGET_RUNTIMES,
  autoFitShotDurations,
  buildPresetStoryboard,
  compileMotionPrompts,
  drawAnimaticFrame,
  formatSmpteTimecode,
  getAspectConfig,
} from './storyboardEngine';

const STORAGE_KEY = 'v10_storyboard_animatic_state_v2';
const MAX_SHOTS = 12;

function getCleanPresetPools() {
  const cleanFromCat = (key) =>
    (V10_CATEGORIES[key] || []).filter(isAdCampaignCleanScene).map((a) => a.src);
  const fallback = V10_CLEAN_CAMPAIGN_SCENES.slice(0, 24).map((a) => a.src);
  return {
    watches: cleanFromCat('watches'),
    aviation: cleanFromCat('yachtsAndJets'),
    architecture: cleanFromCat('architecture'),
    fallback,
  };
}

function getShotStartTime(shotId, shotList) {
  let cursor = 0;
  for (let i = 0; i < shotList.length; i += 1) {
    if (shotList[i].id === shotId) {
      return i === 0 ? 0 : Number((cursor + 0.01).toFixed(3));
    }
    cursor += Math.max(0.5, Number(shotList[i].duration) || 3);
  }
  return 0;
}

function resolveShotAtTime(timeSec, shotList) {
  if (!shotList || shotList.length === 0) {
    return { shot: null, index: 0, localT: 0 };
  }
  let cursor = 0;
  for (let i = 0; i < shotList.length; i += 1) {
    const dur = Math.max(0.5, Number(shotList[i].duration) || 3);
    if (timeSec < cursor + dur || i === shotList.length - 1) {
      const localT = Math.max(0, Math.min(1, (timeSec - cursor) / dur));
      return { shot: shotList[i], index: i, localT };
    }
    cursor += dur;
  }
  return { shot: shotList[0], index: 0, localT: 0 };
}

function loadImageElement(url) {
  return new Promise((resolve, reject) => {
    if (!url || typeof url !== 'string') {
      reject(new Error('Empty image URL'));
      return;
    }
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

async function loadImageWithFallback(src, cacheMap) {
  if (!src || typeof src !== 'string') return null;
  const cached = cacheMap?.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) return cached;

  // Data/blob URLs load directly without extension fallback
  if (src.startsWith('data:') || src.startsWith('blob:')) {
    try {
      const img = await loadImageElement(src);
      cacheMap?.set(src, img);
      return img;
    } catch {
      return null;
    }
  }

  const candidates = buildV10ImageFallbackCandidates({ src });
  for (const candidate of candidates) {
    try {
      const img = await loadImageElement(candidate);
      cacheMap?.set(src, img);
      return img;
    } catch {
      // Try next fallback extension (.webp -> .jpg -> .jpeg -> .png)
    }
  }
  return null;
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Failed to read file'));
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function isSupportedImageFile(file) {
  if (!file) return false;
  if (file.type && file.type.startsWith('image/')) return true;
  return /\.(png|jpe?g|webp|gif|avif|bmp)$/i.test(file.name || '');
}

function cleanFileLabel(filename = 'Client Frame') {
  return String(filename)
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 48) || 'Client Frame';
}

function buildUploadFingerprint(file, dataUrl) {
  if (file && file.name) {
    return `f:${file.name.toLowerCase()}::${file.size || 0}::${file.lastModified || 0}`;
  }
  return `s:${String(dataUrl || '').slice(0, 128)}::${String(dataUrl || '').length}`;
}

function renderAspectCroppedPdfJpeg(img, aspectId) {
  const aspectCfg = getAspectConfig(aspectId);
  // Crisp offscreen frame matching target aspect ratio for PDF embedding
  const outW = aspectId === '9:16' ? 270 : aspectId === '2.39:1' ? 480 : 448;
  const outH = Math.max(120, Math.round(outW / aspectCfg.ratio));
  const c = document.createElement('canvas');
  c.width = outW;
  c.height = outH;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#090D16';
  ctx.fillRect(0, 0, outW, outH);

  if (img && img.complete && img.naturalWidth > 0) {
    const sc = Math.max(outW / img.naturalWidth, outH / img.naturalHeight);
    const dw = img.naturalWidth * sc;
    const dh = img.naturalHeight * sc;
    ctx.drawImage(img, (outW - dw) / 2, (outH - dh) / 2, dw, dh);
  } else {
    ctx.strokeStyle = 'rgba(212,175,55,0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, outW - 16, outH - 16);
    ctx.fillStyle = '#D4AF37';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`EMPTY FRAME (${aspectCfg.id})`, outW / 2, outH / 2);
  }

  const dataUrl = c.toDataURL('image/jpeg', 0.86);
  const bin = atob(dataUrl.split(',')[1]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return { bytes, width: outW, height: outH };
}

function loadInitialStudioState(pools) {
  const fallbackPreset = buildPresetStoryboard('horology', pools);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        ...fallbackPreset,
        brand: DEFAULT_AGENCY_BRAND,
        activeModel: 'runway',
        userUploads: [],
        restoredFromStorage: false,
      };
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.shots) || parsed.shots.length === 0) {
      return {
        ...fallbackPreset,
        brand: DEFAULT_AGENCY_BRAND,
        activeModel: 'runway',
        userUploads: [],
        restoredFromStorage: false,
      };
    }
    const safeShots = parsed.shots.slice(0, MAX_SHOTS).map((sh, idx) => ({
      id: sh.id || `shot-${idx + 1}`,
      title: typeof sh.title === 'string' ? sh.title : `Shot ${String(idx + 1).padStart(2, '0')}`,
      action: typeof sh.action === 'string' ? sh.action : '',
      camera: CAMERA_MOTIONS.includes(sh.camera) ? sh.camera : CAMERA_MOTIONS[0],
      lens: LENS_PRESETS.includes(sh.lens) ? sh.lens : LENS_PRESETS[0],
      duration: Math.max(0.5, Number(sh.duration) || 4),
      vo: typeof sh.vo === 'string' ? sh.vo : '',
      sfx: typeof sh.sfx === 'string' ? sh.sfx : '',
      imageSrc: typeof sh.imageSrc === 'string' ? sh.imageSrc : '',
    }));
    const validAspect = ASPECT_RATIOS.some((a) => a.id === parsed.aspectId)
      ? parsed.aspectId
      : fallbackPreset.aspectId;
    const validTarget = TARGET_RUNTIMES.includes(Number(parsed.targetRuntime))
      ? Number(parsed.targetRuntime)
      : fallbackPreset.targetRuntime;
    const validModel = AI_VIDEO_MODELS.some((m) => m.id === parsed.activeModel)
      ? parsed.activeModel
      : 'runway';

    return {
      presetId: typeof parsed.presetId === 'string' ? parsed.presetId : 'horology',
      projectTitle:
        typeof parsed.projectTitle === 'string' && parsed.projectTitle.trim()
          ? parsed.projectTitle
          : fallbackPreset.projectTitle,
      aspectId: validAspect,
      targetRuntime: validTarget,
      shots: safeShots,
      brand:
        parsed.brand && typeof parsed.brand === 'object'
          ? { ...DEFAULT_AGENCY_BRAND, ...parsed.brand }
          : DEFAULT_AGENCY_BRAND,
      activeModel: validModel,
      userUploads: Array.isArray(parsed.userUploads)
        ? parsed.userUploads.filter((u) => u && u.src)
        : [],
      restoredFromStorage: true,
    };
  } catch {
    return {
      ...fallbackPreset,
      brand: DEFAULT_AGENCY_BRAND,
      activeModel: 'runway',
      userUploads: [],
      restoredFromStorage: false,
    };
  }
}

export default function StoryboardAnimaticStudio({ isProUnlocked, isAdmin, openLicenseModal }) {
  const presetPools = useMemo(() => getCleanPresetPools(), []);
  const initial = useMemo(() => loadInitialStudioState(presetPools), [presetPools]);

  const [brand, setBrand] = useState(initial.brand);
  const [presetId, setPresetId] = useState(initial.presetId);
  const [projectTitle, setProjectTitle] = useState(initial.projectTitle);
  const [aspectId, setAspectId] = useState(initial.aspectId);
  const [targetRuntime, setTargetRuntime] = useState(initial.targetRuntime);
  const [shots, setShots] = useState(initial.shots);
  const [selectedShotId, setSelectedShotId] = useState(initial.shots[0]?.id || 'shot-1');
  const [activeModel, setActiveModel] = useState(initial.activeModel);
  const [userUploads, setUserUploads] = useState(initial.userUploads);

  const [isPlaying, setIsPlaying] = useState(false);
  const [playhead, setPlayhead] = useState(0);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [copiedKey, setCopiedKey] = useState('');
  const [exportStatus, setExportStatus] = useState('');
  const [exportBusy, setExportBusy] = useState('');
  const [autoSaveLabel, setAutoSaveLabel] = useState(
    initial.restoredFromStorage ? 'Draft Restored' : 'Auto-Save Ready'
  );

  // Batch upload queue bar & drag-and-drop highlight states
  const [pendingBatchUploads, setPendingBatchUploads] = useState(null);
  const [monitorDragOver, setMonitorDragOver] = useState(false);
  const [inspectorDragOver, setInspectorDragOver] = useState(false);
  const [dragOverShotId, setDragOverShotId] = useState('');
  const cardUploadTargetRef = useRef('');

  const canvasRef = useRef(null);
  const imageCacheRef = useRef(new Map());
  const [imgTick, setImgTick] = useState(0);

  const inspectorUploadRef = useRef(null);
  const sequenceBatchUploadRef = useRef(null);
  const blankUploadRef = useRef(null);
  const cardSingleUploadRef = useRef(null);
  const importJsonRef = useRef(null);

  const aspectCfg = useMemo(() => getAspectConfig(aspectId), [aspectId]);

  const totalDuration = useMemo(
    () =>
      Number(
        shots.reduce((sum, sh) => sum + Math.max(0.5, Number(sh.duration) || 3), 0).toFixed(1)
      ),
    [shots]
  );

  const selectedShotIndex = useMemo(() => {
    const idx = shots.findIndex((s) => s.id === selectedShotId);
    return idx >= 0 ? idx : 0;
  }, [shots, selectedShotId]);

  const selectedShot = shots[selectedShotIndex] || shots[0];

  // Auto-save to localStorage (quota-safe)
  useEffect(() => {
    const timer = setTimeout(() => {
      const payload = {
        version: 'V10-SB-2.0',
        presetId,
        projectTitle,
        aspectId,
        targetRuntime,
        activeModel,
        shots,
        brand,
        userUploads,
      };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        setAutoSaveLabel('Auto-Saved');
      } catch {
        // Retry without duplicate upload gallery cache if large base64 data approaches quota
        try {
          const compact = { ...payload, userUploads: [] };
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
          setAutoSaveLabel('Auto-Saved (Lite)');
        } catch {
          setAutoSaveLabel('Local Session Only');
        }
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [presetId, projectTitle, aspectId, targetRuntime, activeModel, shots, brand, userUploads]);

  // Preload images for all shots with clean V10 fallback + data:/blob: support
  useEffect(() => {
    let active = true;
    shots.forEach((sh) => {
      if (!sh.imageSrc) return;
      const existing = imageCacheRef.current.get(sh.imageSrc);
      if (existing && existing.complete && existing.naturalWidth > 0) return;
      loadImageWithFallback(sh.imageSrc, imageCacheRef.current).then((loaded) => {
        if (active && loaded) {
          setImgTick((t) => t + 1);
        }
      });
    });
    return () => {
      active = false;
    };
  }, [shots]);

  // Resolve active shot & local normalized time from playhead
  const activePlayback = useMemo(() => resolveShotAtTime(playhead, shots), [playhead, shots]);

  // Sync Inspector & Sequence highlight with Monitor during live playback
  useEffect(() => {
    if (!isPlaying) return;
    if (activePlayback.shot && activePlayback.shot.id !== selectedShotId) {
      setSelectedShotId(activePlayback.shot.id);
    }
  }, [isPlaying, activePlayback.shot, selectedShotId]);

  // 60FPS requestAnimationFrame animatic playback loop
  useEffect(() => {
    if (!isPlaying) return undefined;
    let rafId = 0;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      setPlayhead((prev) => {
        const next = prev + dt;
        return next >= totalDuration ? 0 : next;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, totalDuration]);

  // Render live 60FPS animatic frame
  const activeShot = activePlayback.shot;
  const activeShotIndex = activePlayback.index;
  const activeLocalT = activePlayback.localT;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !activeShot) return;
    const ctx = canvas.getContext('2d');
    const img = activeShot.imageSrc ? imageCacheRef.current.get(activeShot.imageSrc) || null : null;
    drawAnimaticFrame(ctx, canvas.width, canvas.height, {
      shot: activeShot,
      shotIndex: activeShotIndex,
      totalShots: shots.length,
      img,
      t: activeLocalT,
      aspectId,
      currentTime: playhead,
      totalDuration,
      showSubtitles,
      showHud: true,
      showGuides: true,
    });
  }, [
    activeShot,
    activeShotIndex,
    activeLocalT,
    aspectId,
    aspectCfg.canvasW,
    aspectCfg.canvasH,
    playhead,
    totalDuration,
    showSubtitles,
    shots.length,
    imgTick,
  ]);

  const focusShotById = useCallback(
    (shotId, shotList = shots) => {
      if (!shotId) return;
      setIsPlaying(false);
      setSelectedShotId(shotId);
      setPlayhead(getShotStartTime(shotId, shotList));
    },
    [shots]
  );

  const registerUploads = useCallback(async (fileList) => {
    const files = Array.from(fileList || []).filter(isSupportedImageFile);
    if (files.length === 0) return [];

    const readResults = [];
    for (const file of files) {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        const fingerprint = buildUploadFingerprint(file, dataUrl);
        readResults.push({
          id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          label: cleanFileLabel(file.name),
          bundle: 'My Uploads',
          bundleCategory: 'Client Upload',
          category: 'userUploads',
          src: dataUrl,
          thumb: dataUrl,
          fingerprint,
        });
      } catch {
        // Skip unreadable file cleanly
      }
    }

    if (readResults.length === 0) return [];

    setUserUploads((prev) => {
      const seenFp = new Set(prev.map((u) => u.fingerprint || u.src));
      const seenSrc = new Set(prev.map((u) => u.src));
      const next = [...prev];
      for (const item of readResults) {
        if (seenFp.has(item.fingerprint) || seenSrc.has(item.src)) continue;
        seenFp.add(item.fingerprint);
        seenSrc.add(item.src);
        next.unshift(item);
      }
      return next;
    });

    return readResults;
  }, []);

  const assignImageToShot = useCallback(
    (shotId, imageSrc, statusMsg = '') => {
      if (!shotId || !imageSrc) return;
      setIsPlaying(false);
      setShots((prev) => {
        const updated = prev.map((s) => (s.id === shotId ? { ...s, imageSrc } : s));
        setSelectedShotId(shotId);
        setPlayhead(getShotStartTime(shotId, updated));
        return updated;
      });
      if (statusMsg) setExportStatus(statusMsg);
    },
    []
  );

  const updateSelectedShot = (patch) => {
    if (!selectedShot) return;
    setShots((prev) => {
      const updated = prev.map((s) => (s.id === selectedShot.id ? { ...s, ...patch } : s));
      if (Object.prototype.hasOwnProperty.call(patch, 'duration') && !isPlaying) {
        setPlayhead(getShotStartTime(selectedShot.id, updated));
      }
      return updated;
    });
  };

  const handleStepShot = (delta) => {
    if (shots.length <= 1) return;
    const nextIdx = (selectedShotIndex + delta + shots.length) % shots.length;
    const target = shots[nextIdx];
    if (target) focusShotById(target.id);
  };

  const handleReorderShot = (index, delta) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= shots.length) return;
    setIsPlaying(false);
    const next = [...shots];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    setShots(next);
    setSelectedShotId(moved.id);
    setPlayhead(getShotStartTime(moved.id, next));
  };

  const handleAddShot = () => {
    if (shots.length >= MAX_SHOTS) return;
    const nextNum = shots.length + 1;
    const isBlankMode = presetId === 'blank' && shots.every((s) => !s.imageSrc || s.imageSrc.startsWith('data:'));
    const fallbackSrc = isBlankMode
      ? ''
      : V10_CLEAN_CAMPAIGN_SCENES[nextNum % Math.max(1, V10_CLEAN_CAMPAIGN_SCENES.length)]?.src || '';
    const newShot = {
      id: `shot-${Date.now()}`,
      title: `Shot ${String(nextNum).padStart(2, '0')} — ${isBlankMode ? 'Client Scene' : 'Luxury Sequence'}`,
      action: 'Refined editorial lighting gliding over sculpted luxury surfaces with controlled depth of field.',
      camera: CAMERA_MOTIONS[nextNum % CAMERA_MOTIONS.length],
      lens: LENS_PRESETS[nextNum % LENS_PRESETS.length],
      duration: 4.5,
      vo: 'Crafted beyond expectation.',
      sfx: 'Warm atmospheric riser',
      imageSrc: fallbackSrc,
    };
    const nextList = [...shots, newShot];
    setShots(nextList);
    focusShotById(newShot.id, nextList);
  };

  const handleDeleteShot = (id) => {
    if (shots.length <= 1) return;
    setIsPlaying(false);
    const next = shots.filter((s) => s.id !== id);
    setShots(next);
    const nextActiveId = selectedShotId === id ? next[0].id : selectedShotId;
    setSelectedShotId(nextActiveId);
    setPlayhead(getShotStartTime(nextActiveId, next));
  };

  const buildClientStoryboardFromUploads = useCallback(
    (items) => {
      if (!items || items.length === 0) return;
      const sliced = items.slice(0, MAX_SHOTS);
      const rawShots = sliced.map((item, idx) => ({
        id: `shot-client-${Date.now()}-${idx + 1}`,
        title: `Shot ${String(idx + 1).padStart(2, '0')} — ${item.label}`,
        action: `Editorial showcase featuring ${item.label} with smooth commercial motion and calibrated studio contrast.`,
        camera: CAMERA_MOTIONS[idx % CAMERA_MOTIONS.length],
        lens: LENS_PRESETS[idx % LENS_PRESETS.length],
        duration: 5.0,
        vo: idx === sliced.length - 1 ? 'Signature closing frame.' : `Scene ${idx + 1} — ${item.label}.`,
        sfx: idx === 0 ? 'Atmospheric opening swell' : 'Subtle cinema transition cue',
        imageSrc: item.src,
      }));
      const fitted = autoFitShotDurations(rawShots, targetRuntime);
      setPresetId('blank');
      setProjectTitle('CLIENT COMMERCIAL TREATMENT — CUSTOM WORKS');
      setShots(fitted);
      setIsPlaying(false);
      setSelectedShotId(fitted[0].id);
      setPlayhead(0);
      setPendingBatchUploads(null);
      setExportStatus(
        `Built clean ${fitted.length}-shot Client Storyboard from your uploaded works (auto-fitted to ${targetRuntime}.0s).`
      );
    },
    [targetRuntime]
  );

  const appendUploadsAsNewShots = useCallback(
    (items) => {
      if (!items || items.length === 0) return;
      const room = Math.max(0, MAX_SHOTS - shots.length);
      if (room === 0) {
        setExportStatus(`Sequence already has the maximum ${MAX_SHOTS} shots. Use "Fill From Active Shot" or "Create Clean Client Storyboard".`);
        return;
      }
      const toAdd = items.slice(0, room);
      const startNum = shots.length;
      const created = toAdd.map((item, idx) => ({
        id: `shot-up-${Date.now()}-${idx + 1}`,
        title: `Shot ${String(startNum + idx + 1).padStart(2, '0')} — ${item.label}`,
        action: `Client visual "${item.label}" framed with luxury cinema lighting and controlled camera travel.`,
        camera: CAMERA_MOTIONS[(startNum + idx) % CAMERA_MOTIONS.length],
        lens: LENS_PRESETS[(startNum + idx) % LENS_PRESETS.length],
        duration: 4.5,
        vo: `${item.label}.`,
        sfx: 'Smooth transition cue',
        imageSrc: item.src,
      }));
      const nextList = [...shots, ...created];
      setShots(nextList);
      setPendingBatchUploads(null);
      focusShotById(created[0].id, nextList);
      setExportStatus(`Appended ${created.length} uploaded ${created.length === 1 ? 'frame' : 'frames'} as new shots (saved in MY UPLOADS).`);
    },
    [shots, focusShotById]
  );

  const fillSequenceFromActiveShot = useCallback(
    (items) => {
      if (!items || items.length === 0) return;
      const next = [...shots];
      let writeIdx = selectedShotIndex;
      let firstModifiedId = next[writeIdx]?.id || '';

      for (const item of items) {
        if (writeIdx < next.length) {
          next[writeIdx] = {
            ...next[writeIdx],
            imageSrc: item.src,
            title:
              !next[writeIdx].imageSrc || next[writeIdx].title.startsWith('Shot ')
                ? `Shot ${String(writeIdx + 1).padStart(2, '0')} — ${item.label}`
                : next[writeIdx].title,
          };
          if (!firstModifiedId) firstModifiedId = next[writeIdx].id;
        } else if (next.length < MAX_SHOTS) {
          const added = {
            id: `shot-fill-${Date.now()}-${writeIdx}`,
            title: `Shot ${String(next.length + 1).padStart(2, '0')} — ${item.label}`,
            action: `Client visual "${item.label}" framed with controlled cinema motion.`,
            camera: CAMERA_MOTIONS[next.length % CAMERA_MOTIONS.length],
            lens: LENS_PRESETS[next.length % LENS_PRESETS.length],
            duration: 4.5,
            vo: `${item.label}.`,
            sfx: 'Atmospheric transition',
            imageSrc: item.src,
          };
          next.push(added);
          if (!firstModifiedId) firstModifiedId = added.id;
        }
        writeIdx += 1;
      }

      setShots(next);
      setPendingBatchUploads(null);
      focusShotById(firstModifiedId || next[0].id, next);
      setExportStatus(`Assigned ${items.length} uploaded works starting at Shot #${String(selectedShotIndex + 1).padStart(2, '0')}.`);
    },
    [shots, selectedShotIndex, focusShotById]
  );

  const handleBatchUploadFiles = useCallback(
    async (fileList, { forceCleanClientBoard = false, targetShotId = '' } = {}) => {
      const items = await registerUploads(fileList);
      if (items.length === 0) {
        setExportStatus('Please drop or select PNG, JPG, or WebP image files.');
        return;
      }

      if (forceCleanClientBoard) {
        buildClientStoryboardFromUploads(items);
        return;
      }

      if (targetShotId) {
        assignImageToShot(
          targetShotId,
          items[0].src,
          `Uploaded "${items[0].label}" to Shot #${String(
            shots.findIndex((s) => s.id === targetShotId) + 1
          ).padStart(2, '0')} & saved in MY UPLOADS.`
        );
        if (items.length > 1) {
          setPendingBatchUploads(items);
        }
        return;
      }

      if (items.length === 1) {
        // In blank mode with empty frames, fill active shot (or first empty slot if active already has image)
        const emptyTarget =
          selectedShot && !selectedShot.imageSrc
            ? selectedShot
            : shots.find((s) => !s.imageSrc) || selectedShot || shots[0];
        if (emptyTarget) {
          const targetIdx = shots.findIndex((s) => s.id === emptyTarget.id);
          assignImageToShot(
            emptyTarget.id,
            items[0].src,
            `Loaded "${items[0].label}" into Shot #${String(targetIdx + 1).padStart(2, '0')} & saved in MY UPLOADS.`
          );
        }
        return;
      }

      // Multiple images selected -> show instant 3-mode batch bar right above sequence
      setPendingBatchUploads(items);
      setExportStatus(
        `Uploaded ${items.length} images to MY UPLOADS — choose how to place them into your storyboard below.`
      );
    },
    [
      registerUploads,
      buildClientStoryboardFromUploads,
      assignImageToShot,
      shots,
      selectedShot,
    ]
  );

  const handleRemoveUserUpload = useCallback((id) => {
    setUserUploads((prev) => prev.filter((u) => u.id !== id));
    setExportStatus('Removed image from MY UPLOADS.');
  }, []);

  const handleApplyPreset = (nextPresetId) => {
    const built = buildPresetStoryboard(nextPresetId, presetPools);
    setPresetId(built.presetId);
    setProjectTitle(built.projectTitle);
    setAspectId(built.aspectId);
    setTargetRuntime(built.targetRuntime);
    setShots(built.shots);
    setIsPlaying(false);
    setSelectedShotId(built.shots[0]?.id || 'shot-1');
    setPlayhead(0);
    setPendingBatchUploads(null);
    const meta = DIRECTOR_PRESETS.find((p) => p.id === nextPresetId);
    setExportStatus(
      meta?.isBlank
        ? 'Blank Client Storyboard ready — click "Upload Own Works / Frames" or drag & drop images onto any shot.'
        : `Loaded director preset: ${meta?.label || nextPresetId}.`
    );
  };

  const handleResetCurrentPreset = () => {
    handleApplyPreset(presetId || 'horology');
    setExportStatus('Reset current storyboard preset to clean defaults.');
  };

  const handleAutoFitRuntime = () => {
    const fitted = autoFitShotDurations(shots, targetRuntime);
    setShots(fitted);
    setIsPlaying(false);
    if (selectedShot) {
      setPlayhead(getShotStartTime(selectedShot.id, fitted));
    }
    setExportStatus(
      `Auto-fitted all ${fitted.length} shots proportionally to exact ${targetRuntime}.0s broadcast target.`
    );
  };

  const handleSaveProjectJson = () => {
    const payload = {
      version: 'V10-SB-2.0',
      savedAt: new Date().toISOString(),
      presetId,
      projectTitle,
      aspectId,
      targetRuntime,
      activeModel,
      brand,
      shots,
      userUploads,
    };
    const slug = (projectTitle || 'storyboard')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 42);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    triggerDownload(blob, `V10_Storyboard_${slug || 'project'}.json`);
    setExportStatus(`Saved storyboard project JSON (${shots.length} shots, ${aspectId}, ${totalDuration.toFixed(1)}s).`);
  };

  const handleImportProjectJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (Array.isArray(parsed.shots) && parsed.shots.length >= 1) {
          const importedShots = parsed.shots.slice(0, MAX_SHOTS).map((sh, idx) => ({
            id: sh.id || `shot-imp-${idx + 1}`,
            title: sh.title || `Shot ${String(idx + 1).padStart(2, '0')}`,
            action: sh.action || '',
            camera: CAMERA_MOTIONS.includes(sh.camera) ? sh.camera : CAMERA_MOTIONS[0],
            lens: LENS_PRESETS.includes(sh.lens) ? sh.lens : LENS_PRESETS[0],
            duration: Math.max(0.5, Number(sh.duration) || 4),
            vo: sh.vo || '',
            sfx: sh.sfx || '',
            imageSrc: sh.imageSrc || '',
          }));

          setShots(importedShots);
          setIsPlaying(false);
          setSelectedShotId(importedShots[0].id);
          setPlayhead(0);
          if (parsed.projectTitle) setProjectTitle(parsed.projectTitle);
          if (parsed.aspectId && ASPECT_RATIOS.some((a) => a.id === parsed.aspectId)) {
            setAspectId(parsed.aspectId);
          }
          if (parsed.targetRuntime && TARGET_RUNTIMES.includes(Number(parsed.targetRuntime))) {
            setTargetRuntime(Number(parsed.targetRuntime));
          }
          if (parsed.activeModel && AI_VIDEO_MODELS.some((m) => m.id === parsed.activeModel)) {
            setActiveModel(parsed.activeModel);
          }
          if (parsed.presetId) setPresetId(parsed.presetId);
          if (parsed.brand && typeof parsed.brand === 'object') {
            setBrand({ ...DEFAULT_AGENCY_BRAND, ...parsed.brand });
          }

          // Register any embedded uploaded data: images into MY UPLOADS (deduplicated)
          const embeddedUploads = [
            ...(Array.isArray(parsed.userUploads) ? parsed.userUploads : []),
            ...importedShots
              .filter((s) => s.imageSrc && s.imageSrc.startsWith('data:'))
              .map((s, idx) => ({
                id: `imp-up-${Date.now()}-${idx}`,
                label: s.title || `Imported Frame ${idx + 1}`,
                bundle: 'My Uploads',
                category: 'userUploads',
                src: s.imageSrc,
                thumb: s.imageSrc,
                fingerprint: buildUploadFingerprint(null, s.imageSrc),
              })),
          ];
          if (embeddedUploads.length > 0) {
            setUserUploads((prev) => {
              const seen = new Set(prev.map((u) => u.src));
              const next = [...prev];
              for (const u of embeddedUploads) {
                if (!u?.src || seen.has(u.src)) continue;
                seen.add(u.src);
                next.push(u);
              }
              return next;
            });
          }

          setExportStatus(`Re-imported ${importedShots.length} shots from project JSON.`);
        } else {
          setExportStatus('Storyboard JSON contains no valid shots.');
        }
      } catch {
        setExportStatus('Invalid storyboard project JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const copyText = (text, key) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((c) => (c === key ? '' : c)), 1800);
  };

  const compiledPrompts = useMemo(
    () => (selectedShot ? compileMotionPrompts(selectedShot, aspectId) : {}),
    [selectedShot, aspectId]
  );

  const runtimeDelta = Number((totalDuration - targetRuntime).toFixed(1));
  const runtimeExact = Math.abs(runtimeDelta) < 0.05;

  // ── Export 1: 4K Contact Sheet PNG (3840×2160) — Async preloads uploads & V10 + White-Label ──
  const handleExport4KContactSheet = async () => {
    if (!isProUnlocked) return openLicenseModal?.();
    setExportBusy('4k');
    try {
      const [loadedShots, agencyLogoImg] = await Promise.all([
        Promise.all(shots.map((sh) => loadImageWithFallback(sh.imageSrc, imageCacheRef.current))),
        brand.enabled && brand.logoDataUrl
          ? loadImageWithFallback(brand.logoDataUrl, imageCacheRef.current)
          : Promise.resolve(null),
      ]);

      const board = document.createElement('canvas');
      board.width = 3840;
      board.height = 2160;
      const ctx = board.getContext('2d');
      const accent = brand.enabled && brand.accentColor ? brand.accentColor : '#D4AF37';
      const agencyLabel =
        brand.enabled && brand.agencyName ? brand.agencyName : 'V10 DIRECTOR STORYBOARD STUDIO';
      const agencyTag =
        brand.enabled && brand.tagline ? brand.tagline : 'Commercial Treatment & 60FPS Animatic Suite';

      ctx.fillStyle = '#07090F';
      ctx.fillRect(0, 0, 3840, 2160);
      ctx.fillStyle = '#0D121E';
      ctx.fillRect(0, 0, 3840, 204);
      ctx.fillStyle = accent;
      ctx.fillRect(0, 200, 3840, 4);

      let headerTextX = 88;
      if (agencyLogoImg && agencyLogoImg.naturalWidth > 0) {
        const maxLogoW = 140;
        const maxLogoH = 110;
        const sc = Math.min(maxLogoW / agencyLogoImg.naturalWidth, maxLogoH / agencyLogoImg.naturalHeight);
        const lw = agencyLogoImg.naturalWidth * sc;
        const lh = agencyLogoImg.naturalHeight * sc;
        ctx.drawImage(agencyLogoImg, 88, 46 + (maxLogoH - lh) / 2, lw, lh);
        headerTextX = 88 + lw + 34;
      }

      ctx.fillStyle = accent;
      ctx.font = '800 26px Inter, system-ui, sans-serif';
      ctx.fillText(agencyLabel.toUpperCase(), headerTextX, 74);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 48px Inter, system-ui, sans-serif';
      ctx.fillText(projectTitle.toUpperCase().slice(0, 62), headerTextX, 136);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '600 22px Inter, system-ui, sans-serif';
      ctx.fillText(agencyTag.slice(0, 72), headerTextX, 174);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#34D399';
      ctx.font = '800 28px monospace';
      ctx.fillText(
        `${shots.length} SHOTS · ${totalDuration.toFixed(1)}s / ${targetRuntime}.0s TARGET · ${aspectCfg.id}`,
        3752,
        112
      );
      ctx.fillStyle = accent;
      ctx.font = '700 22px monospace';
      ctx.fillText(`FORMAT: ${aspectCfg.label.toUpperCase()}`, 3752, 156);
      ctx.textAlign = 'left';

      const cols = shots.length <= 4 ? 2 : shots.length <= 6 ? 3 : 4;
      const rows = Math.ceil(shots.length / cols);
      const padX = 88;
      const padTop = 248;
      const gapX = 44;
      const gapY = 44;
      const cellW = (3840 - padX * 2 - gapX * (cols - 1)) / cols;
      const cellH = (2160 - padTop - 76 - gapY * (rows - 1)) / rows;

      let cumSec = 0;
      shots.forEach((sh, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = padX + col * (cellW + gapX);
        const y = padTop + row * (cellH + gapY);

        ctx.fillStyle = '#0F1422';
        ctx.fillRect(x, y, cellW, cellH);
        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, cellW, cellH);

        const mediaWellH = Math.round(cellH * 0.65);
        ctx.fillStyle = '#05070C';
        ctx.fillRect(x + 1, y + 1, cellW - 2, mediaWellH);

        // Fit true aspect-ratio frame inside the media well (respects 9:16, 16:9, 2.39:1!)
        const wellPad = 14;
        const availW = cellW - wellPad * 2;
        const availH = mediaWellH - wellPad * 2;
        let fw = availW;
        let fh = availW / aspectCfg.ratio;
        if (fh > availH) {
          fh = availH;
          fw = availH * aspectCfg.ratio;
        }
        const fx = x + (cellW - fw) / 2;
        const fy = y + (mediaWellH - fh) / 2;

        const img = loadedShots[i];
        ctx.save();
        ctx.beginPath();
        ctx.rect(fx, fy, fw, fh);
        ctx.clip();
        if (img && img.complete && img.naturalWidth > 0) {
          const sc = Math.max(fw / img.naturalWidth, fh / img.naturalHeight);
          const dw = img.naturalWidth * sc;
          const dh = img.naturalHeight * sc;
          ctx.drawImage(img, fx + (fw - dw) / 2, fy + (fh - dh) / 2, dw, dh);
        } else {
          ctx.fillStyle = '#111726';
          ctx.fillRect(fx, fy, fw, fh);
          ctx.fillStyle = '#64748B';
          ctx.font = '700 22px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('CLIENT FRAME SLOT', fx + fw / 2, fy + fh / 2);
          ctx.textAlign = 'left';
          ctx.textBaseline = 'alphabetic';
        }
        ctx.restore();

        ctx.strokeStyle = `${accent}88`;
        ctx.lineWidth = 2;
        ctx.strokeRect(fx, fy, fw, fh);

        // Shot badge & TC pill
        ctx.fillStyle = accent;
        ctx.fillRect(x + 18, y + 18, 134, 38);
        ctx.fillStyle = '#07090F';
        ctx.font = '900 22px monospace';
        ctx.fillText(`SHOT ${String(i + 1).padStart(2, '0')}`, x + 32, y + 45);

        ctx.fillStyle = 'rgba(7,9,15,0.88)';
        ctx.fillRect(x + cellW - 224, y + 18, 206, 38);
        ctx.fillStyle = '#34D399';
        ctx.font = '700 20px monospace';
        ctx.fillText(`${formatSmpteTimecode(cumSec)} (${Number(sh.duration).toFixed(1)}s)`, x + cellW - 212, y + 44);
        cumSec += Math.max(0.5, Number(sh.duration) || 3);

        const textTop = y + mediaWellH;
        const maxTextW = cellW - 44;
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 26px Inter, system-ui, sans-serif';
        ctx.fillText(sh.title || `Shot ${i + 1}`, x + 22, textTop + 40, maxTextW);
        ctx.fillStyle = accent;
        ctx.font = '700 20px monospace';
        ctx.fillText(`${sh.camera} · ${sh.lens} · ${aspectCfg.id}`, x + 22, textTop + 74, maxTextW);
        ctx.fillStyle = '#CBD5E1';
        ctx.font = '600 20px Inter, system-ui, sans-serif';
        ctx.fillText(`VO: "${sh.vo || '—'}"`, x + 22, textTop + 112, maxTextW);
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(`SFX: ${sh.sfx || '—'}`, x + 22, textTop + 144, maxTextW);
      });

      const blob = await new Promise((resolve) => board.toBlob(resolve, 'image/png'));
      if (blob) {
        triggerDownload(blob, `V10_4K_Storyboard_ContactSheet_${aspectId.replace(':', 'x')}.png`);
        setExportStatus(`Exported 3840×2160 4K Director Contact Sheet PNG (${aspectCfg.label}).`);
      }
    } finally {
      setExportBusy('');
    }
  };

  // ── Export 2: Director's Treatment & Storyboard Vector PDF (White-Label + Aspect-Exact Frames) ──
  const handleExportTreatmentPdf = async () => {
    if (!isProUnlocked) return openLicenseModal?.();
    setExportBusy('pdf');
    try {
      const pdf = new VectorPdfBuilder({ bgHex: '#ffffff' });
      const [logoJpeg, loadedShots] = await Promise.all([
        brand.enabled && brand.logoDataUrl
          ? imageUrlToPdfJpeg(brand.logoDataUrl, 160, 160)
          : Promise.resolve(null),
        Promise.all(shots.map((sh) => loadImageWithFallback(sh.imageSrc, imageCacheRef.current))),
      ]);

      const addHeader = () =>
        drawAgencyPdfHeader(pdf, brand, {
          title: "DIRECTOR'S TREATMENT & STORYBOARD",
          subtitle: `${aspectCfg.label} · ${shots.length} Shots · ${totalDuration.toFixed(1)}s`,
          docRef: `V10-SB-${Date.now().toString().slice(-6)}`,
          logoJpeg,
          isProUnlocked,
        });

      addHeader();
      pdf.rect(40, 108, 515, 58, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.7 });
      pdf.text('PRODUCTION TITLE', 52, 126, { size: 8, font: 'F2', color: '#64748b' });
      pdf.text(projectTitle, 52, 143, { size: 11.5, font: 'F2', color: '#0f172a' });
      pdf.text(
        `Target Spot: ${targetRuntime}.0s  |  Actual Runtime: ${totalDuration.toFixed(1)}s  |  Format: ${aspectCfg.label} (--ar ${aspectCfg.id})`,
        52,
        158,
        { size: 8.2, font: 'F1', color: '#475569' }
      );

      let y = 182;
      let cumSec = 0;

      for (let i = 0; i < shots.length; i += 1) {
        const sh = shots[i];
        if (y > 610) {
          pdf.addPage('#ffffff');
          addHeader();
          y = 112;
        }

        const frameJpeg = renderAspectCroppedPdfJpeg(loadedShots[i], aspectId);
        const prompts = compileMotionPrompts(sh, aspectId);

        pdf.rect(40, y, 515, 174, { fill: '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.7 });

        // Draw dark cinema frame well + proportional image inside (true 9:16 / 16:9 / 2.39:1!)
        const wellX = 50;
        const wellY = y + 12;
        const wellW = 178;
        const wellH = 110;
        pdf.rect(wellX, wellY, wellW, wellH, { fill: '#090d16', stroke: '#cbd5e1', lineWidth: 0.5 });

        let imgW = wellW - 8;
        let imgH = imgW / aspectCfg.ratio;
        if (imgH > wellH - 8) {
          imgH = wellH - 8;
          imgW = imgH * aspectCfg.ratio;
        }
        const imgX = wellX + (wellW - imgW) / 2;
        const imgY = wellY + (wellH - imgH) / 2;
        pdf.addJpegImage(frameJpeg, imgX, imgY, imgW, imgH);

        pdf.text(`SHOT ${String(i + 1).padStart(2, '0')} - ${sh.title}`, 240, y + 22, {
          size: 10,
          font: 'F2',
          color: '#0f172a',
        });
        pdf.text(
          `TC ${formatSmpteTimecode(cumSec)} | ${Number(sh.duration).toFixed(1)}s | ${sh.camera} | ${sh.lens} | ${aspectCfg.id}`,
          240,
          y + 36,
          { size: 7.8, font: 'F2', color: '#b45309' }
        );
        pdf.paragraph(`Action: ${sh.action || '-'}`, 240, y + 51, {
          size: 7.8,
          leading: 10.5,
          maxChars: 62,
          color: '#334155',
        });
        pdf.text(`VO: "${sh.vo || '-'}"`, 240, y + 95, { size: 7.8, font: 'F2', color: '#0f172a' });
        pdf.text(`SFX: ${sh.sfx || '-'}`, 240, y + 109, { size: 7.4, font: 'F1', color: '#475569' });
        pdf.paragraph(`AI Prompt (${activeModel.toUpperCase()}): ${prompts[activeModel]}`, 50, y + 136, {
          size: 7.0,
          leading: 9.2,
          maxChars: 112,
          color: '#475569',
        });

        cumSec += Math.max(0.5, Number(sh.duration) || 3);
        y += 186;
      }

      triggerDownload(pdf.buildBlob(), `V10_Directors_Storyboard_${aspectId.replace(':', 'x')}.pdf`);
      setExportStatus(`Exported Director's Treatment & Storyboard Vector PDF (${aspectCfg.label}).`);
    } finally {
      setExportBusy('');
    }
  };

  // ── Export 3: Production .ZIP (Native Aspect PNGs + All 4 AI Model Prompts + Re-importable .JSON) ──
  const handleExportProductionZip = async () => {
    if (!isProUnlocked) return openLicenseModal?.();
    setExportBusy('zip');
    try {
      const loadedShots = await Promise.all(
        shots.map((sh) => loadImageWithFallback(sh.imageSrc, imageCacheRef.current))
      );

      const files = {};
      const agencyHeader =
        brand.enabled && brand.agencyName
          ? `${brand.agencyName}${brand.email ? ` | ${brand.email}` : ''}`
          : 'V10 Director Storyboard & Animatic Studio';

      const promptLines = [
        `V10 DIRECTOR'S MOTION-PROMPT PRODUCTION PACK`,
        `Agency: ${agencyHeader}`,
        `Project: ${projectTitle}`,
        `Format: ${aspectCfg.label} (--ar ${aspectCfg.id}) | Export Resolution: ${aspectCfg.exportW}x${aspectCfg.exportH}`,
        `Total Runtime: ${totalDuration.toFixed(1)}s (Target: ${targetRuntime}.0s)`,
        `Generated: ${new Date().toISOString()}`,
        `====================================================================`,
        '',
      ];

      const renderCanvas = document.createElement('canvas');
      renderCanvas.width = aspectCfg.exportW;
      renderCanvas.height = aspectCfg.exportH;
      const rCtx = renderCanvas.getContext('2d');

      let cumSec = 0;
      for (let i = 0; i < shots.length; i += 1) {
        const sh = shots[i];
        const img = loadedShots[i];
        drawAnimaticFrame(rCtx, aspectCfg.exportW, aspectCfg.exportH, {
          shot: sh,
          shotIndex: i,
          totalShots: shots.length,
          img,
          t: 0.5,
          aspectId,
          currentTime: cumSec,
          totalDuration,
          showSubtitles: false,
          showHud: false,
          showGuides: false,
        });
        const dataUrl = renderCanvas.toDataURL('image/png');
        const bin = atob(dataUrl.split(',')[1]);
        const bytes = new Uint8Array(bin.length);
        for (let k = 0; k < bin.length; k += 1) bytes[k] = bin.charCodeAt(k);
        const safeCam = sh.camera.replace(/\W+/g, '_');
        files[`frames/Shot_${String(i + 1).padStart(2, '0')}_${aspectId.replace(':', 'x')}_${safeCam}.png`] = bytes;

        const p = compileMotionPrompts(sh, aspectId);
        promptLines.push(
          `--- SHOT ${String(i + 1).padStart(2, '0')}: ${sh.title} (${Number(sh.duration).toFixed(1)}s | TC ${formatSmpteTimecode(cumSec)} | ${aspectCfg.id}) ---`
        );
        promptLines.push(`Camera: ${sh.camera} | Lens: ${sh.lens}`);
        promptLines.push(`Action: ${sh.action}`);
        promptLines.push(`VO: ${sh.vo}`);
        promptLines.push(`SFX: ${sh.sfx}`);
        promptLines.push(`[Runway Gen-4]: ${p.runway}`);
        promptLines.push(`[Google Veo]:   ${p.veo}`);
        promptLines.push(`[Kling 4.0]:    ${p.kling}`);
        promptLines.push(`[Luma]:         ${p.luma}`);
        promptLines.push('');
        cumSec += Math.max(0.5, Number(sh.duration) || 3);
      }

      files['Motion_Prompts_All_Models.txt'] = strToU8(promptLines.join('\n'));
      files['V10_Storyboard_Project.json'] = strToU8(
        JSON.stringify(
          {
            version: 'V10-SB-2.0',
            presetId,
            projectTitle,
            aspectId,
            targetRuntime,
            activeModel,
            brand,
            shots,
          },
          null,
          2
        )
      );

      const zipped = zipSync(files, { level: 6 });
      triggerDownload(
        new Blob([zipped], { type: 'application/zip' }),
        `V10_Storyboard_Production_Pack_${aspectId.replace(':', 'x')}.zip`
      );
      setExportStatus(
        `Exported Production .ZIP (${shots.length} native ${aspectCfg.exportW}×${aspectCfg.exportH} PNGs + 4-model prompts .txt + .json).`
      );
    } finally {
      setExportBusy('');
    }
  };

  return (
    <div className="flex-1 bg-[#07090f] text-zinc-100 p-4 sm:p-6">
      <div className="max-w-[1640px] mx-auto space-y-4">
        <WhiteLabelAgencyBar
          brand={brand}
          onChange={setBrand}
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
        />

        {/* Hidden File Inputs */}
        <input
          ref={sequenceBatchUploadRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/*"
          multiple
          onChange={(e) => {
            handleBatchUploadFiles(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
        />
        <input
          ref={blankUploadRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/*"
          multiple
          onChange={(e) => {
            handleBatchUploadFiles(e.target.files, { forceCleanClientBoard: true });
            e.target.value = '';
          }}
          className="hidden"
        />
        <input
          ref={inspectorUploadRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/*"
          onChange={(e) => {
            if (selectedShot) {
              handleBatchUploadFiles(e.target.files, { targetShotId: selectedShot.id });
            }
            e.target.value = '';
          }}
          className="hidden"
        />
        <input
          ref={cardSingleUploadRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/*"
          onChange={(e) => {
            const targetId = cardUploadTargetRef.current || selectedShot?.id;
            if (targetId) {
              handleBatchUploadFiles(e.target.files, { targetShotId: targetId });
            }
            e.target.value = '';
          }}
          className="hidden"
        />
        <input
          ref={importJsonRef}
          type="file"
          accept=".json,application/json"
          onChange={handleImportProjectJson}
          className="hidden"
        />

        {/* Director Presets, Blank Client Mode & Project Save/Auto-Save Bar */}
        <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-amber-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Director Presets &amp; Client Mode</span>
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[9.5px] font-bold text-emerald-300 whitespace-nowrap">
                ● {autoSaveLabel}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => blankUploadRef.current?.click()}
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-400 to-teal-300 hover:brightness-110 text-black font-black text-[10px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-sm"
              >
                <FolderUp className="w-3.5 h-3.5 shrink-0" />
                <span>Start Blank Storyboard + Upload</span>
              </button>
              <button
                type="button"
                onClick={handleSaveProjectJson}
                className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-400 hover:text-black border border-amber-400/40 text-[10px] font-black uppercase tracking-wider text-amber-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
              >
                <Save className="w-3.5 h-3.5 shrink-0" />
                <span>Save .JSON</span>
              </button>
              <button
                type="button"
                onClick={() => importJsonRef.current?.click()}
                className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 text-[10px] font-bold uppercase tracking-wider text-zinc-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <FileJson className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span>Import .JSON</span>
              </button>
              <button
                type="button"
                onClick={handleResetCurrentPreset}
                className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 text-[10px] font-bold uppercase tracking-wider text-zinc-300 hover:text-white flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3 shrink-0" />
                <span>Reset Preset</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {DIRECTOR_PRESETS.map((p) => {
              const active = presetId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleApplyPreset(p.id)}
                  className={`text-left px-3 py-2 rounded-xl border transition-all cursor-pointer ${
                    active
                      ? p.isBlank
                        ? 'bg-emerald-500/15 border-emerald-400 ring-1 ring-emerald-400/40'
                        : 'bg-amber-400/15 border-amber-400 ring-1 ring-amber-400/40'
                      : 'bg-black/40 border-white/10 hover:border-white/25 hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-black truncate ${
                        active ? (p.isBlank ? 'text-emerald-300' : 'text-amber-300') : 'text-white'
                      }`}
                    >
                      {p.label}
                    </span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-black/60 text-zinc-300 shrink-0">
                      {p.aspectId}
                    </span>
                  </div>
                  <div className="text-[10px] text-zinc-400 truncate mt-0.5">{p.tagline}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Top Project Title, Aspect Ratio & Broadcast Runtime Bar */}
        <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 flex flex-wrap items-end justify-between gap-3">
          <div className="flex-1 min-w-[240px]">
            <label className="text-[10px] font-black uppercase tracking-widest text-amber-300 block mb-1">
              Commercial Spot / Director Treatment Title
            </label>
            <input
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 focus:border-amber-400 text-sm font-black text-white outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Aspect Ratio Selector */}
            <div className="flex items-center gap-1 bg-black/50 p-1 rounded-xl border border-white/10 shrink-0">
              {ASPECT_RATIOS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  data-v10-aspect-btn={a.id}
                  onClick={() => setAspectId(a.id)}
                  title={a.label}
                  className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black uppercase cursor-pointer whitespace-nowrap transition-colors ${
                    aspectId === a.id
                      ? 'bg-amber-400 text-black shadow-sm'
                      : 'text-zinc-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {a.id}
                </button>
              ))}
            </div>

            {/* Broadcast Spot Target Selector */}
            <div className="flex items-center gap-1 bg-black/50 p-1 rounded-xl border border-white/10 shrink-0">
              {TARGET_RUNTIMES.map((rt) => (
                <button
                  key={rt}
                  type="button"
                  data-v10-runtime-btn={rt}
                  onClick={() => setTargetRuntime(rt)}
                  className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black uppercase cursor-pointer whitespace-nowrap transition-colors ${
                    targetRuntime === rt
                      ? 'bg-emerald-400 text-black shadow-sm'
                      : 'text-zinc-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {rt}s Spot
                </button>
              ))}
            </div>

            {/* Non-Clipped Runtime Status Badge + 1-Click Auto-Fit */}
            <div
              data-v10-runtime-status="true"
              className={`px-3 py-2 rounded-xl border text-[11px] font-mono font-black whitespace-nowrap shrink-0 ${
                runtimeExact
                  ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-300'
                  : 'bg-amber-500/15 border-amber-400/45 text-amber-200'
              }`}
            >
              {totalDuration.toFixed(1)}s / {targetRuntime}.0s Target ·{' '}
              {runtimeExact
                ? '✓ Exact Lock'
                : `${runtimeDelta > 0 ? '+' : ''}${runtimeDelta.toFixed(1)}s`}
            </div>

            <button
              type="button"
              data-v10-autofit-btn="true"
              onClick={handleAutoFitRuntime}
              title={`Proportionally scale all ${shots.length} shots to hit exact ${targetRuntime}.0s`}
              className="px-3 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-400 text-sky-200 hover:text-black border border-sky-400/50 text-[10.5px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <Wand2 className="w-3.5 h-3.5 shrink-0" />
              <span>Auto-Fit to Target</span>
            </button>
          </div>
        </div>

        {/* Main 2-Column Workbench */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left 7 Columns: 60FPS Live Animatic Monitor (Drag & Drop) + Shot Sequence */}
          <div className="xl:col-span-7 space-y-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setMonitorDragOver(true);
              }}
              onDragLeave={() => setMonitorDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setMonitorDragOver(false);
                const files = e.dataTransfer?.files;
                if (files && files.length > 0) {
                  if (files.length === 1 && selectedShot) {
                    handleBatchUploadFiles(files, { targetShotId: selectedShot.id });
                  } else {
                    handleBatchUploadFiles(files);
                  }
                }
              }}
              className={`relative rounded-2xl border bg-[#0d111a] overflow-hidden transition-all ${
                monitorDragOver
                  ? 'border-emerald-400 ring-2 ring-emerald-400/50'
                  : 'border-amber-400/30'
              }`}
            >
              <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 bg-black/35">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-300 flex-wrap">
                  <Clapperboard className="w-4 h-4 shrink-0" />
                  <span>60FPS Live Animatic Monitor</span>
                  <span className="px-2 py-0.5 rounded bg-amber-400/15 border border-amber-400/40 text-[10px] font-mono text-amber-200">
                    {aspectCfg.label}
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setShowSubtitles((v) => !v)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer whitespace-nowrap ${
                      showSubtitles
                        ? 'border-emerald-400/50 text-emerald-300 bg-emerald-500/10'
                        : 'border-white/10 text-zinc-400'
                    }`}
                  >
                    VO Subtitles
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setPlayhead(0);
                      if (shots[0]) setSelectedShotId(shots[0].id);
                    }}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-200 cursor-pointer"
                    title="Restart Animatic"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-400 to-amber-300 text-black font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isPlaying ? 'Pause' : 'Play 60FPS Animatic'}</span>
                  </button>
                </div>
              </div>

              <div className="relative p-3 bg-[#05070b] space-y-2.5">
                <canvas
                  ref={canvasRef}
                  width={aspectCfg.canvasW}
                  height={aspectCfg.canvasH}
                  className="w-full h-auto rounded-xl border border-white/10 block"
                />

                {monitorDragOver && (
                  <div className="pointer-events-none absolute inset-3 rounded-xl bg-emerald-500/20 border-2 border-dashed border-emerald-400 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2 z-20">
                    <Upload className="w-8 h-8 text-emerald-300" />
                    <div className="text-sm font-black uppercase tracking-wider text-white">
                      Drop Client Frame(s) Here
                    </div>
                    <div className="text-xs text-emerald-200 font-semibold">
                      1 image replaces Shot #{String(selectedShotIndex + 1).padStart(2, '0')} · Multiple images open Batch Import
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 px-1">
                  <span className="text-[11px] font-mono font-bold text-emerald-300 w-24 shrink-0">
                    {formatSmpteTimecode(playhead)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(0.5, totalDuration)}
                    step={0.05}
                    value={Math.min(playhead, totalDuration)}
                    onChange={(e) => {
                      const nextTime = Number(e.target.value);
                      setIsPlaying(false);
                      setPlayhead(nextTime);
                      const resolved = resolveShotAtTime(nextTime, shots);
                      if (resolved.shot) setSelectedShotId(resolved.shot.id);
                    }}
                    className="flex-1 accent-amber-400"
                  />
                  <span className="text-[11px] font-mono text-zinc-400 w-24 text-right shrink-0">
                    {formatSmpteTimecode(totalDuration)}
                  </span>
                </div>
                <div className="text-[10px] text-zinc-400 flex items-center justify-between gap-2 px-1 flex-wrap">
                  <span>
                    Tip: Drag &amp; drop PNG/JPG/WebP images directly onto this monitor, any shot card below, or the inspector.
                  </span>
                  <span className="font-mono text-amber-300/90">
                    Active: Shot #{String(activeShotIndex + 1).padStart(2, '0')} / {String(shots.length).padStart(2, '0')}
                  </span>
                </div>
              </div>
            </div>

            {/* Batch Multi-File Placement Confirmation Bar */}
            {pendingBatchUploads && pendingBatchUploads.length > 0 && (
              <div className="rounded-2xl border-2 border-emerald-400/60 bg-emerald-500/[0.08] p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                      <ImagePlus className="w-4 h-4" />
                      <span>
                        {pendingBatchUploads.length} Client {pendingBatchUploads.length === 1 ? 'Work' : 'Works'} Ready in MY UPLOADS — Choose Placement Mode
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-300 mt-0.5">
                      Build a clean client-only storyboard from these frames, append them to your current sequence, or fill starting at Shot #{String(selectedShotIndex + 1).padStart(2, '0')}.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPendingBatchUploads(null)}
                    className="p-1 rounded-lg bg-black/40 hover:bg-white/10 text-zinc-300 cursor-pointer"
                    title="Dismiss (images remain saved in MY UPLOADS)"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {pendingBatchUploads.slice(0, 12).map((u, idx) => (
                    <div
                      key={u.id}
                      className="w-16 shrink-0 rounded-lg overflow-hidden border border-emerald-400/40 bg-black/60"
                    >
                      <img src={u.src} alt={u.label} className="w-16 h-10 object-cover" />
                      <div className="text-[8px] font-mono text-zinc-200 px-1 py-0.5 truncate">
                        #{idx + 1} {u.label}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => buildClientStoryboardFromUploads(pendingBatchUploads)}
                    className="px-3.5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-[10.5px] uppercase tracking-wider cursor-pointer"
                  >
                    Build Clean Client Storyboard ({Math.min(MAX_SHOTS, pendingBatchUploads.length)} Shots)
                  </button>
                  <button
                    type="button"
                    disabled={shots.length >= MAX_SHOTS}
                    onClick={() => appendUploadsAsNewShots(pendingBatchUploads)}
                    className="px-3 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400 text-amber-200 hover:text-black border border-amber-400/50 disabled:opacity-40 font-black text-[10.5px] uppercase tracking-wider cursor-pointer transition-colors"
                  >
                    Append as New Shots (+{Math.min(Math.max(0, MAX_SHOTS - shots.length), pendingBatchUploads.length)})
                  </button>
                  <button
                    type="button"
                    onClick={() => fillSequenceFromActiveShot(pendingBatchUploads)}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-black text-[10.5px] uppercase tracking-wider cursor-pointer"
                  >
                    Fill From Shot #{String(selectedShotIndex + 1).padStart(2, '0')}
                  </button>
                </div>
              </div>
            )}

            {/* Shot Sequence Timeline Grid (1–12 Shots) */}
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-1.5">
                  <Film className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    Shot Sequence ({shots.length} / {MAX_SHOTS} Shots)
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-v10-batch-upload-btn="true"
                    onClick={() => sequenceBatchUploadRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-400 to-yellow-300 hover:brightness-110 text-black font-black text-[10.5px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-sm"
                  >
                    <Upload className="w-3.5 h-3.5 shrink-0" />
                    <span>Upload Own Works / Frames</span>
                  </button>
                  <button
                    type="button"
                    disabled={shots.length >= MAX_SHOTS}
                    onClick={handleAddShot}
                    className="px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 disabled:opacity-40 text-black font-black text-[10.5px] uppercase tracking-wider flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5 shrink-0" />
                    <span>Add Shot</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {shots.map((sh, idx) => {
                  const isSel = selectedShot?.id === sh.id;
                  const isPlayingNow = activePlayback.shot?.id === sh.id;
                  const isDragHover = dragOverShotId === sh.id;
                  return (
                    <div
                      key={sh.id}
                      onClick={() => focusShotById(sh.id)}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverShotId(sh.id);
                      }}
                      onDragLeave={() => {
                        setDragOverShotId((cur) => (cur === sh.id ? '' : cur));
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragOverShotId('');
                        const files = e.dataTransfer?.files;
                        if (files && files.length > 0) {
                          handleBatchUploadFiles(files, { targetShotId: sh.id });
                        }
                      }}
                      className={`rounded-xl border overflow-hidden cursor-pointer transition-all ${
                        isDragHover
                          ? 'border-emerald-400 ring-2 ring-emerald-400/60 bg-emerald-500/10 scale-[1.01]'
                          : isSel
                          ? 'border-amber-400 ring-1 ring-amber-400/60 bg-[#151a28]'
                          : isPlayingNow
                          ? 'border-emerald-400/60 bg-[#111724]'
                          : 'border-white/10 bg-black/40 hover:border-white/25'
                      }`}
                    >
                      <div className="relative aspect-video bg-[#060911] overflow-hidden">
                        {sh.imageSrc ? (
                          <img src={sh.imageSrc} alt={sh.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-1 border-b border-white/5 text-zinc-400 px-2 text-center">
                            <Upload className="w-4 h-4 text-amber-400" />
                            <span className="text-[9.5px] font-bold uppercase tracking-wider text-zinc-300">
                              Drop or Click ⬆
                            </span>
                          </div>
                        )}

                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/85 text-amber-300 font-mono text-[9px] font-black border border-white/10">
                          #{String(idx + 1).padStart(2, '0')} · {Number(sh.duration).toFixed(1)}s
                        </span>

                        {/* Per-Card Action Cluster: Upload, Reorder ←/→, Delete × */}
                        <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              cardUploadTargetRef.current = sh.id;
                              cardSingleUploadRef.current?.click();
                            }}
                            className="p-1 rounded bg-black/85 hover:bg-emerald-400 text-emerald-300 hover:text-black border border-emerald-400/40 cursor-pointer transition-colors"
                            title={`Upload own image to Shot #${String(idx + 1).padStart(2, '0')}`}
                          >
                            <Upload className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleReorderShot(idx, -1);
                            }}
                            className="p-1 rounded bg-black/85 hover:bg-amber-400 disabled:opacity-30 text-zinc-200 hover:text-black border border-white/15 cursor-pointer transition-colors"
                            title="Move Shot Left"
                          >
                            <ChevronLeft className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === shots.length - 1}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleReorderShot(idx, 1);
                            }}
                            className="p-1 rounded bg-black/85 hover:bg-amber-400 disabled:opacity-30 text-zinc-200 hover:text-black border border-white/15 cursor-pointer transition-colors"
                            title="Move Shot Right"
                          >
                            <ChevronRight className="w-3 h-3" />
                          </button>
                          {shots.length > 1 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteShot(sh.id);
                              }}
                              className="p-1 rounded bg-black/85 hover:bg-rose-500 text-zinc-300 hover:text-white border border-white/15 cursor-pointer transition-colors"
                              title="Remove Shot"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="p-2">
                        <div className="text-[11px] font-bold text-white truncate">{sh.title}</div>
                        <div className="text-[9.5px] font-mono text-emerald-300 truncate">
                          {sh.camera} · {sh.lens}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 5 Columns: Shot Director Inspector + Multi-Model AI Prompts + Commercial Exports */}
          <div className="xl:col-span-5 space-y-4">
            {selectedShot && (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setInspectorDragOver(true);
                }}
                onDragLeave={() => setInspectorDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setInspectorDragOver(false);
                  const files = e.dataTransfer?.files;
                  if (files && files.length > 0) {
                    handleBatchUploadFiles(files, { targetShotId: selectedShot.id });
                  }
                }}
                className={`rounded-2xl border bg-[#0d111a] p-4 space-y-3 transition-all ${
                  inspectorDragOver
                    ? 'border-emerald-400 ring-2 ring-emerald-400/50'
                    : 'border-white/10'
                }`}
              >
                {/* Inspector Header with Prominent EDITING SHOT #XX / NN + Prev/Next */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                      Shot Director Inspector
                    </span>
                    <span
                      data-v10-editing-shot-badge="true"
                      className="px-2.5 py-1 rounded-lg bg-amber-400 text-black font-mono text-[10.5px] font-black uppercase tracking-wider whitespace-nowrap"
                    >
                      EDITING SHOT #{String(selectedShotIndex + 1).padStart(2, '0')} /{' '}
                      {String(shots.length).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={shots.length <= 1}
                      onClick={() => handleStepShot(-1)}
                      className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/15 disabled:opacity-40 border border-white/15 text-[10px] font-black text-zinc-200 flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                    >
                      <ChevronLeft className="w-3 h-3" />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      disabled={shots.length <= 1}
                      onClick={() => handleStepShot(1)}
                      className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/15 disabled:opacity-40 border border-white/15 text-[10px] font-black text-zinc-200 flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Active Shot Frame Upload / Drop Box */}
                <div className="rounded-xl border border-dashed border-emerald-400/45 bg-emerald-500/[0.04] p-2.5 flex items-center gap-3">
                  <div className="w-20 h-12 rounded-lg overflow-hidden bg-black/70 border border-white/10 shrink-0 flex items-center justify-center">
                    {selectedShot.imageSrc ? (
                      <img
                        src={selectedShot.imageSrc}
                        alt={selectedShot.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Upload className="w-4 h-4 text-amber-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[10.5px] font-black uppercase tracking-wider text-emerald-300">
                      Shot #{String(selectedShotIndex + 1).padStart(2, '0')} Visual Frame
                    </div>
                    <div className="text-[10px] text-zinc-400">
                      Drag &amp; drop PNG/JPG/WebP here or click Upload to replace this shot &amp; sync MY UPLOADS.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => inspectorUploadRef.current?.click()}
                    className="px-3 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-black text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5 shrink-0" />
                    <span>Upload Frame</span>
                  </button>
                </div>

                <label className="block">
                  <span className="text-[10px] font-bold uppercase text-zinc-400">Shot Title</span>
                  <input
                    type="text"
                    value={selectedShot.title}
                    onChange={(e) => updateSelectedShot({ title: e.target.value })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 focus:border-amber-400 text-xs text-white outline-none"
                  />
                </label>

                <div className="grid grid-cols-3 gap-2">
                  <label className="block">
                    <span className="text-[10px] font-bold uppercase text-zinc-400">Camera Motion</span>
                    <select
                      value={selectedShot.camera}
                      onChange={(e) => updateSelectedShot({ camera: e.target.value })}
                      className="mt-1 w-full px-2 py-1.5 rounded-lg bg-black/60 border border-white/15 text-[11px] font-bold text-white outline-none"
                    >
                      {CAMERA_MOTIONS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-[10px] font-bold uppercase text-zinc-400">Optics / Lens</span>
                    <select
                      value={selectedShot.lens}
                      onChange={(e) => updateSelectedShot({ lens: e.target.value })}
                      className="mt-1 w-full px-2 py-1.5 rounded-lg bg-black/60 border border-white/15 text-[11px] font-bold text-white outline-none"
                    >
                      {LENS_PRESETS.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-[10px] font-bold uppercase text-zinc-400">Duration (sec)</span>
                    <input
                      type="number"
                      min={0.5}
                      max={30}
                      step={0.1}
                      value={selectedShot.duration}
                      onChange={(e) =>
                        updateSelectedShot({
                          duration: Math.max(0.5, Number(Number(e.target.value || 2).toFixed(1))),
                        })
                      }
                      className="mt-1 w-full px-2 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs font-mono font-bold text-white outline-none"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-[10px] font-bold uppercase text-zinc-400">
                    Visual Action &amp; Lighting Direction
                  </span>
                  <textarea
                    rows={2}
                    value={selectedShot.action}
                    onChange={(e) => updateSelectedShot({ action: e.target.value })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 focus:border-amber-400 text-xs text-white outline-none"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <span className="text-[10px] font-bold uppercase text-zinc-400">
                      VO / Subtitle Line
                    </span>
                    <input
                      type="text"
                      value={selectedShot.vo}
                      onChange={(e) => updateSelectedShot({ vo: e.target.value })}
                      className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[10px] font-bold uppercase text-zinc-400">
                      SFX / Score Cue
                    </span>
                    <input
                      type="text"
                      value={selectedShot.sfx}
                      onChange={(e) => updateSelectedShot({ sfx: e.target.value })}
                      className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white outline-none"
                    />
                  </label>
                </div>

                {/* Clean Cinema V10 Library + Always-Visible MY UPLOADS + + Upload Button */}
                <div className="pt-2 border-t border-white/10">
                  <V10AssetPicker
                    title={`Swap Shot #${String(selectedShotIndex + 1).padStart(2, '0')} Frame from V10 Library`}
                    selectedSrc={selectedShot.imageSrc}
                    itemFilter={isAdCampaignCleanScene}
                    userUploads={userUploads}
                    alwaysShowUploadsTab
                    onUploadFiles={(files) => {
                      if (files.length === 1 && selectedShot) {
                        handleBatchUploadFiles(files, { targetShotId: selectedShot.id });
                      } else {
                        handleBatchUploadFiles(files);
                      }
                    }}
                    uploadButtonLabel="+ Upload"
                    onRemoveUserUpload={handleRemoveUserUpload}
                    onSelect={(item) => {
                      const nextSrc = item.resolvedSrc || item.src;
                      assignImageToShot(
                        selectedShot.id,
                        nextSrc,
                        `Updated Shot #${String(selectedShotIndex + 1).padStart(2, '0')} frame to "${item.label}".`
                      );
                    }}
                    pageSize={24}
                    columns={3}
                    compact
                  />
                </div>
              </div>
            )}

            {/* Multi-Model AI Motion-Prompt Compiler */}
            <div className="rounded-2xl border border-emerald-400/30 bg-[#0d111a] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <Video className="w-4 h-4 shrink-0" />
                  <span>
                    AI Motion Prompts · Shot #{String(selectedShotIndex + 1).padStart(2, '0')} ({aspectId})
                  </span>
                </div>
                <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 whitespace-nowrap">
                  Zero-Text / IP-Safe · --ar {aspectId}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {AI_VIDEO_MODELS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveModel(m.id)}
                    className={`py-1.5 rounded-lg text-[10px] font-black uppercase cursor-pointer border transition-colors ${
                      activeModel === m.id
                        ? 'bg-emerald-400 text-black border-emerald-300'
                        : 'bg-black/50 text-zinc-300 border-white/10 hover:border-white/25'
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>

              <div className="rounded-xl bg-black/60 border border-white/10 p-3 text-[11.5px] font-mono text-zinc-200 leading-relaxed break-words">
                {compiledPrompts[activeModel]}
              </div>

              <button
                type="button"
                onClick={() => copyText(compiledPrompts[activeModel], activeModel)}
                className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-black uppercase tracking-wider text-white flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copiedKey === activeModel ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-amber-300" />
                )}
                <span>
                  {copiedKey === activeModel
                    ? 'Motion Prompt Copied!'
                    : `Copy ${AI_VIDEO_MODELS.find((x) => x.id === activeModel)?.name} Prompt`}
                </span>
              </button>
            </div>

            {/* Commercial Exports */}
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-2.5">
              <button
                type="button"
                disabled={Boolean(exportBusy)}
                onClick={handleExportTreatmentPdf}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:brightness-110 disabled:opacity-60 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>
                  {exportBusy === 'pdf'
                    ? 'Building Director Treatment PDF...'
                    : `Export Director's Treatment & Storyboard PDF (${aspectId})`}
                </span>
              </button>
              <button
                type="button"
                disabled={Boolean(exportBusy)}
                onClick={handleExport4KContactSheet}
                className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-60 border border-white/15 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 text-amber-300 shrink-0" />
                <span>
                  {exportBusy === '4k'
                    ? 'Rendering 4K Contact Sheet...'
                    : `Export 4K Contact Sheet PNG (3840×2160 · ${aspectId})`}
                </span>
              </button>
              <button
                type="button"
                disabled={Boolean(exportBusy)}
                onClick={handleExportProductionZip}
                className="w-full py-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-400 disabled:opacity-60 text-emerald-200 hover:text-black border border-emerald-400/50 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <FileArchive className="w-4 h-4 shrink-0" />
                <span>
                  {exportBusy === 'zip'
                    ? 'Packaging Production .ZIP...'
                    : `Export Production .ZIP (${aspectCfg.exportW}×${aspectCfg.exportH} PNGs + Prompts + .JSON)`}
                </span>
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
  );
}
