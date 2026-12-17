import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2, Crown, Download, Eraser, Eye, EyeOff, Film, FolderOpen, Lock,
  Maximize2, Moon, Package, Pause, Play, Plus, RefreshCw, RotateCcw, Save,
  Sparkles, Sun, Trash2, Upload, Video, X
} from 'lucide-react';
import { buildScrollWebsiteHtml, buildScrollWebsiteZipBlob } from './bundleExporter';
import {
  VIDEO_SAMPLE_CATEGORIES,
  useFiveDayVideoAdsCatalogSync,
} from './useFiveDayVideoAdsCatalogSync';
import { triggerDownload } from '../shared/vectorPdf';

const DEFAULT_BRAND_STATE = {
  brandName: 'AURELIA ATELIER',
  heroSubtitle: '60FPS Scroll-Exploded Flagship Showcase Engine',
  ctaLabel: 'Request Private Access',
  ctaHref: 'mailto:info@aitoolsprosmart.com',
};

const DEFAULT_CHECKPOINTS = [
  {
    id: 'cp-1',
    startPct: 0,
    endPct: 24,
    badge: '01 · ARCHITECTURAL INTRO',
    title: 'Precision Engineered at 60FPS',
    description: 'Every scroll pixel maps directly to deterministic WebP frames with silky Lerp inertia and zero video buffering.',
    specValue: '60 FPS',
    specLabel: 'DETERMINISTIC SCRUB',
    position: 'left',
  },
  {
    id: 'cp-2',
    startPct: 30,
    endPct: 58,
    badge: '02 · MATERIAL TELEMETRY',
    title: 'Zero-Latency Luxury Storytelling',
    description: 'Synchronize technical specifications, editorial callouts, and private booking CTAs at exact scroll percentages.',
    specValue: '0.0 ms',
    specLabel: 'FRAME DECODE LAG',
    position: 'right',
  },
  {
    id: 'cp-3',
    startPct: 66,
    endPct: 96,
    badge: '03 · WHITE-LABEL DEPLOY',
    title: 'Host Anywhere for $0 / Month',
    description: 'Export as a single offline HTML file or a production static ZIP bundle ready for Netlify, Vercel, or custom client domains.',
    specValue: '100%',
    specLabel: 'WHITE-LABEL READY',
    position: 'bottom-left',
  },
];

/**
 * Generates an instant procedural 60-frame luxury kinetic sequence so the studio
 * has a real, buttery 60FPS scrubbable WebP sequence on first load before any video upload.
 */
function generateProceduralFrames(count = 60, theme = 'obsidian') {
  const c = document.createElement('canvas');
  c.width = 960;
  c.height = 540;
  const ctx = c.getContext('2d');
  const out = [];
  const sunlit = theme === 'sunlit';

  for (let i = 0; i < count; i++) {
    const t = i / Math.max(1, count - 1);
    const angle = t * Math.PI * 2;

    const bg = ctx.createLinearGradient(0, 0, c.width, c.height);
    if (sunlit) {
      bg.addColorStop(0, '#f8f5ee');
      bg.addColorStop(1, '#e6dccb');
    } else {
      bg.addColorStop(0, '#07090f');
      bg.addColorStop(1, '#161310');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);

    // Subtle light sweep
    const gx = c.width * (0.25 + 0.5 * t);
    const gy = c.height * (0.5 + Math.sin(angle) * 0.14);
    const glow = ctx.createRadialGradient(gx, gy, 20, gx, gy, 340);
    glow.addColorStop(0, sunlit ? 'rgba(184,138,68,0.28)' : 'rgba(228,189,122,0.34)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, c.width, c.height);

    // Kinetic architectural rings (exploded watch / turbine motif)
    ctx.save();
    ctx.translate(c.width / 2, c.height / 2);

    for (let ring = 0; ring < 5; ring++) {
      const explode = Math.sin(t * Math.PI) * (ring - 2) * 34;
      const rx = 145 - ring * 18;
      const ry = (145 - ring * 18) * (0.58 + 0.25 * Math.cos(angle * 0.5));
      ctx.save();
      ctx.translate(explode * 1.15, explode * 0.28);
      ctx.rotate(angle * (ring % 2 === 0 ? 0.35 : -0.45) + ring * 0.2);

      ctx.strokeStyle = ring === 2 ? (sunlit ? '#9a7133' : '#e4bd7a') : sunlit ? 'rgba(28,25,21,0.28)' : 'rgba(255,255,255,0.22)';
      ctx.lineWidth = ring === 2 ? 4 : 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Tick marks
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        const x1 = Math.cos(a) * (rx - 8);
        const y1 = Math.sin(a) * (ry - 5);
        const x2 = Math.cos(a) * rx;
        const y2 = Math.sin(a) * ry;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Center monolith core
    ctx.fillStyle = sunlit ? '#1c1915' : '#e4bd7a';
    ctx.beginPath();
    ctx.arc(0, 0, 14 + Math.sin(t * Math.PI) * 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Subtle frame telemetry grid
    ctx.fillStyle = sunlit ? 'rgba(28,25,21,0.45)' : 'rgba(228,189,122,0.55)';
    ctx.font = '700 12px monospace';
    ctx.fillText(`V10 KINETIC SEQUENCE · FRAME ${String(i + 1).padStart(3, '0')}/${count}`, 28, c.height - 22);

    out.push({
      index: i,
      dataUrl: c.toDataURL('image/webp', 0.84),
    });
  }
  return out;
}

const SEEK_WATCHDOG_MS = 750;
const METADATA_TIMEOUT_MS = 15000;

export default function ScrollEngineStudio({ isProUnlocked, openLicenseModal }) {
  const videoInputRef = useRef(null);
  const projectInputRef = useRef(null);
  const previewCanvasRef = useRef(null);
  const fullscreenCanvasRef = useRef(null);
  const scrollBoxRef = useRef(null);
  const fullScrollRef = useRef(null);
  const extractAbortRef = useRef(null);
  const extractJobIdRef = useRef(0);
  const imgCacheRef = useRef([]);

  const [config, setConfig] = useState({
    ...DEFAULT_BRAND_STATE,
    theme: 'obsidian', // 'obsidian' | 'sunlit'
    cardStyle: 'frosted', // 'frosted' | 'solid' | 'minimal'
    frameFormat: 'webp', // 'webp' | 'jpeg'
    showOverlayCards: true, // true = Editorial Story Mode | false = Pure Unobstructed Visual
    showBrandingNav: true, // true = Show simulated top nav | false = Clear Demo Branding
    lerp: 0.12,
    checkpoints: DEFAULT_CHECKPOINTS,
  });

  const [sampleCategory, setSampleCategory] = useState('ALL');
  const [frameCountTarget, setFrameCountTarget] = useState(90);
  const [extractWidth, setExtractWidth] = useState(1280);
  const [webpQuality, setWebpQuality] = useState(0.82);

  const [frames, setFrames] = useState([]);
  const [sourceLabel, setSourceLabel] = useState('Built-In V10 Kinetic Sample (60 Frames)');
  const [extracting, setExtracting] = useState(false);
  const [extractingId, setExtractingId] = useState('');
  const [extractProgress, setExtractProgress] = useState({ done: 0, total: 0 });

  const [targetPct, setTargetPct] = useState(0);
  const [displayPct, setDisplayPct] = useState(0);
  const [fpsReadout, setFpsReadout] = useState(60);
  const [autoPlay, setAutoPlay] = useState(false);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [selectedCpId, setSelectedCpId] = useState('cp-1');
  const [toast, setToast] = useState('');

  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const autoPlayRef = useRef(false);
  const lerpRef = useRef(0.12);

  const notify = useCallback((msg) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3600);
  }, []);

  const {
    samples: motionSamples,
    isSyncing: isSyncingCatalog,
    newClipsCount,
    syncNow: syncVideoAdsNow,
  } = useFiveDayVideoAdsCatalogSync({
    onSynced: ({ totalLive, newlyDiscovered, manual }) => {
      if (manual) {
        notify(
          newlyDiscovered > 0
            ? `Synced /video-ads catalog: ${totalLive} live clips (+${newlyDiscovered} new).`
            : `Synced /video-ads catalog: all ${totalLive} Cloudinary clips up to date.`
        );
      }
    },
  });

  const filteredSamples = useMemo(() => {
    if (sampleCategory === 'ALL') return motionSamples;
    return motionSamples.filter((s) => s.category === sampleCategory);
  }, [motionSamples, sampleCategory]);

  const categoryCounts = useMemo(() => {
    const counts = { ALL: motionSamples.length };
    for (const s of motionSamples) {
      counts[s.category] = (counts[s.category] || 0) + 1;
    }
    return counts;
  }, [motionSamples]);

  useEffect(() => {
    lerpRef.current = config.lerp;
  }, [config.lerp]);

  useEffect(() => {
    autoPlayRef.current = autoPlay;
  }, [autoPlay]);

  // Abort any in-flight extraction if component unmounts
  useEffect(() => {
    return () => {
      extractAbortRef.current?.abort();
    };
  }, []);

  // Initialize with instant procedural 60-frame sequence
  useEffect(() => {
    const initial = generateProceduralFrames(60, 'obsidian');
    setFrames(initial);
  }, []);

  // Decode frames into HTMLImageElement cache for zero-jank 60FPS canvas drawing
  useEffect(() => {
    const cache = frames.map((f) => {
      const img = new Image();
      img.src = f.dataUrl;
      return img;
    });
    imgCacheRef.current = cache;
  }, [frames]);

  // 60FPS Lerp-scrubbed animation loop
  useEffect(() => {
    let rafId = 0;
    let frameTicks = 0;
    let lastFpsStamp = performance.now();

    const drawToCanvas = (canvas, img) => {
      if (!canvas || !img || !img.complete || !img.naturalWidth) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(320, Math.floor(rect.width * dpr));
      const ch = Math.max(200, Math.floor(rect.height * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      const ctx = canvas.getContext('2d');
      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    };

    const loop = (now) => {
      if (autoPlayRef.current) {
        targetRef.current = (targetRef.current + 0.0022) % 1;
      }
      currentRef.current += (targetRef.current - currentRef.current) * lerpRef.current;

      const cache = imgCacheRef.current;
      if (cache.length > 0) {
        const idx = Math.min(cache.length - 1, Math.max(0, Math.round(currentRef.current * (cache.length - 1))));
        const img = cache[idx];
        drawToCanvas(previewCanvasRef.current, img);
        if (fullscreenOpen) drawToCanvas(fullscreenCanvasRef.current, img);
      }

      frameTicks++;
      if (now - lastFpsStamp >= 400) {
        const fps = Math.min(60, Math.round((frameTicks * 1000) / (now - lastFpsStamp)));
        setFpsReadout(fps);
        setDisplayPct(Math.round(currentRef.current * 100));
        if (autoPlayRef.current) setTargetPct(Math.round(targetRef.current * 100));
        frameTicks = 0;
        lastFpsStamp = now;
      }

      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [fullscreenOpen]);

  const stopExtraction = useCallback(() => {
    if (extractAbortRef.current) {
      extractAbortRef.current.abort();
      extractAbortRef.current = null;
    }
    setExtracting(false);
    setExtractingId('');
    notify('Video frame extraction stopped.');
  }, [notify]);

  /**
   * Zero-Hang Video → WebP/JPEG Frame Extractor
   * - Cleanly aborts any prior extraction via AbortController + jobId token.
   * - Clamps target timestamps strictly inside [0.001, Math.max(0.001, duration - 0.12)]
   *   so final frames (e.g. 118/120..120/120) never seek past the last decodable keyframe.
   * - Guards every seek with a 750ms watchdog timeout that captures the current decoded
   *   frame and advances cleanly instead of hanging indefinitely.
   */
  const extractFramesFromVideoUrl = useCallback(
    async (videoUrl, label, revokeAfter = false, sampleId = '') => {
      // Abort any previous extraction job cleanly before starting the new one
      if (extractAbortRef.current) {
        extractAbortRef.current.abort();
      }
      const controller = new AbortController();
      const { signal } = controller;
      extractAbortRef.current = controller;
      const jobId = ++extractJobIdRef.current;

      setExtracting(true);
      setExtractingId(sampleId);
      setAutoPlay(false);
      setExtractProgress({ done: 0, total: frameCountTarget });

      const video = document.createElement('video');
      video.crossOrigin = 'anonymous';
      video.muted = true;
      video.playsInline = true;
      video.preload = 'auto';

      try {
        video.src = videoUrl;
        video.load();

        // Wait for metadata + initial decodable frame with timeout & abort safety
        await new Promise((resolve, reject) => {
          if (signal.aborted) {
            reject(new DOMException('Aborted', 'AbortError'));
            return;
          }
          let settled = false;
          const cleanup = () => {
            window.clearTimeout(metaTimer);
            video.removeEventListener('loadeddata', onReady);
            video.removeEventListener('loadedmetadata', onMeta);
            video.removeEventListener('error', onErr);
            signal.removeEventListener('abort', onAbort);
          };
          const done = () => {
            if (settled) return;
            settled = true;
            cleanup();
            resolve();
          };
          const fail = (err) => {
            if (settled) return;
            settled = true;
            cleanup();
            reject(err);
          };
          const onReady = () => done();
          const onMeta = () => {
            // If readyState already has frame data or metadata loaded, allow brief settle then continue
            if (video.readyState >= 2) done();
            else window.setTimeout(done, 250);
          };
          const onErr = () => fail(new Error('Could not decode or fetch video stream in browser.'));
          const onAbort = () => fail(new DOMException('Aborted', 'AbortError'));

          const metaTimer = window.setTimeout(
            () => fail(new Error('Video load timed out — please try another clip or upload locally.')),
            METADATA_TIMEOUT_MS
          );

          video.addEventListener('loadeddata', onReady, { once: true });
          video.addEventListener('loadedmetadata', onMeta, { once: true });
          video.addEventListener('error', onErr, { once: true });
          signal.addEventListener('abort', onAbort, { once: true });
        });

        if (signal.aborted || extractJobIdRef.current !== jobId) return;

        const rawDuration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 4;
        const safeMinTime = 0.001;
        const safeMaxTime = Math.max(safeMinTime, rawDuration - 0.12);

        const aspect = (video.videoHeight || 720) / Math.max(1, video.videoWidth || 1280);
        const outW = extractWidth;
        const outH = Math.max(240, Math.round(outW * aspect));

        const off = document.createElement('canvas');
        off.width = outW;
        off.height = outH;
        const ctx = off.getContext('2d', { colorSpace: 'srgb' });
        const mime = config.frameFormat === 'jpeg' ? 'image/jpeg' : 'image/webp';
        const fmtLabel = config.frameFormat === 'jpeg' ? 'JPEG' : 'WebP';

        const extracted = [];
        const totalSteps = Math.max(2, frameCountTarget);

        for (let i = 0; i < totalSteps; i++) {
          if (signal.aborted || extractJobIdRef.current !== jobId) break;

          const ratio = i / Math.max(1, totalSteps - 1);
          const targetTime = Math.min(
            safeMaxTime,
            Math.max(safeMinTime, safeMinTime + ratio * (safeMaxTime - safeMinTime))
          );

          await new Promise((resolve) => {
            if (signal.aborted) {
              resolve();
              return;
            }
            if (Math.abs((video.currentTime || 0) - targetTime) < 0.0005 && video.readyState >= 2) {
              resolve();
              return;
            }

            let settled = false;
            const finish = () => {
              if (settled) return;
              settled = true;
              window.clearTimeout(watchdog);
              video.removeEventListener('seeked', finish);
              video.removeEventListener('error', finish);
              signal.removeEventListener('abort', finish);
              resolve();
            };

            const watchdog = window.setTimeout(finish, SEEK_WATCHDOG_MS);
            video.addEventListener('seeked', finish, { once: true });
            video.addEventListener('error', finish, { once: true });
            signal.addEventListener('abort', finish, { once: true });

            try {
              video.currentTime = targetTime;
            } catch {
              finish();
            }
          });

          if (signal.aborted || extractJobIdRef.current !== jobId) break;

          ctx.drawImage(video, 0, 0, outW, outH);
          let dataUrl = '';
          try {
            dataUrl = off.toDataURL(mime, webpQuality);
          } catch {
            throw new Error('Cross-origin video stream blocked pixel read. Upload the local .MP4 or pick a /video-ads Cloudinary clip.');
          }
          extracted.push({ index: i, dataUrl });
          setExtractProgress({ done: i + 1, total: totalSteps });

          // Yield to UI thread so progress bar & Stop button stay responsive
          if (i % 3 === 0) {
            await new Promise((r) => window.setTimeout(r, 0));
          }
        }

        if (!signal.aborted && extractJobIdRef.current === jobId && extracted.length > 0) {
          setFrames(extracted);
          setSourceLabel(`${label} (${extracted.length} ${fmtLabel} · ${outW}×${outH})`);
          targetRef.current = 0;
          currentRef.current = 0;
          setTargetPct(0);
          setDisplayPct(0);
          notify(`Extracted ${extracted.length}/${totalSteps} clean ${fmtLabel} frames (${outW}×${outH}).`);
        }
      } catch (err) {
        if (err?.name !== 'AbortError' && extractJobIdRef.current === jobId) {
          notify(err?.message || 'Video extraction failed.');
        }
      } finally {
        try {
          video.pause();
          video.removeAttribute('src');
          video.load();
        } catch {
          // Ignore cleanup errors
        }
        if (revokeAfter) URL.revokeObjectURL(videoUrl);
        if (extractJobIdRef.current === jobId) {
          if (extractAbortRef.current === controller) {
            extractAbortRef.current = null;
          }
          setExtracting(false);
          setExtractingId('');
        }
      }
    },
    [frameCountTarget, extractWidth, webpQuality, config.frameFormat, notify]
  );

  const handleVideoFileUpload = (file) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    extractFramesFromVideoUrl(url, file.name, true, 'local-upload');
  };

  const handleManualScrub = (pct) => {
    setAutoPlay(false);
    setTargetPct(pct);
    targetRef.current = pct / 100;
    if (scrollBoxRef.current) {
      const max = scrollBoxRef.current.scrollHeight - scrollBoxRef.current.clientHeight;
      scrollBoxRef.current.scrollTop = (pct / 100) * max;
    }
  };

  const handlePreviewScroll = (e) => {
    const el = e.currentTarget;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    const ratio = Math.max(0, Math.min(1, el.scrollTop / max));
    targetRef.current = ratio;
    setTargetPct(Math.round(ratio * 100));
  };

  const toggleOverlayCards = () => {
    setConfig((c) => {
      const next = !c.showOverlayCards;
      notify(
        next
          ? 'Editorial Story Mode active — timeline checkpoint cards visible in preview & export.'
          : 'Pure Visual Mode active — all floating overlay cards hidden in preview & export.'
      );
      return { ...c, showOverlayCards: next };
    });
  };

  const toggleDemoBranding = () => {
    setConfig((c) => {
      if (c.showBrandingNav) {
        notify('Demo branding cleared — pure unobstructed 60FPS canvas in preview & export.');
        return {
          ...c,
          showBrandingNav: false,
          brandName: c.brandName === DEFAULT_BRAND_STATE.brandName ? '' : c.brandName,
        };
      }
      notify('Brand header bar restored.');
      return {
        ...c,
        showBrandingNav: true,
        brandName: c.brandName.trim() ? c.brandName : DEFAULT_BRAND_STATE.brandName,
        ctaLabel: c.ctaLabel.trim() ? c.ctaLabel : DEFAULT_BRAND_STATE.ctaLabel,
        ctaHref: c.ctaHref.trim() ? c.ctaHref : DEFAULT_BRAND_STATE.ctaHref,
      };
    });
  };

  const updateCheckpoint = (id, patch) => {
    setConfig((c) => ({
      ...c,
      checkpoints: c.checkpoints.map((cp) => (cp.id === id ? { ...cp, ...patch } : cp)),
    }));
  };

  const addCheckpoint = () => {
    const start = Math.min(82, Math.max(0, displayPct));
    const newCp = {
      id: `cp-${Date.now()}`,
      startPct: start,
      endPct: Math.min(100, start + 18),
      badge: `0${config.checkpoints.length + 1} · NEW CALLOUT`,
      title: 'Signature Engineering Detail',
      description: 'Add your bespoke headline, product spec, or architectural highlight here.',
      specValue: 'V10',
      specLabel: 'STUDIO SPEC',
      position: config.checkpoints.length % 2 === 0 ? 'left' : 'right',
    };
    setConfig((c) => ({ ...c, showOverlayCards: true, checkpoints: [...c.checkpoints, newCp] }));
    setSelectedCpId(newCp.id);
  };

  const removeCheckpoint = (id) => {
    setConfig((c) => ({ ...c, checkpoints: c.checkpoints.filter((cp) => cp.id !== id) }));
  };

  const handleExportZip = () => {
    if (!frames.length) return;
    if (!isProUnlocked) {
      openLicenseModal?.();
      return;
    }
    const blob = buildScrollWebsiteZipBlob(config, frames, { demoFooter: false });
    const slug = (config.brandName || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'v10-scroll';
    triggerDownload(blob, `${slug}-60fps-whitelabel-bundle.zip`);
    notify(`Exported deploy-ready White-Label .ZIP (${frames.length} frames · ${(blob.size / 1024 / 1024).toFixed(2)} MB).`);
  };

  const handleExportHtml = ({ forceDemo = false } = {}) => {
    if (!frames.length) return;
    if (!isProUnlocked && !forceDemo) {
      openLicenseModal?.();
      return;
    }
    const html = buildScrollWebsiteHtml(config, frames, {
      inlineDataUrls: true,
      demoFooter: !isProUnlocked || forceDemo,
    });
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const slug = (config.brandName || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'v10-scroll';
    const suffix = !isProUnlocked || forceDemo ? 'demo-preview' : '60fps-standalone';
    triggerDownload(blob, `${slug}-${suffix}.html`);
    notify(`Exported ${!isProUnlocked || forceDemo ? 'demo' : 'white-label'} 60FPS HTML (${(blob.size / 1024 / 1024).toFixed(2)} MB).`);
  };

  const handleSaveProject = () => {
    const payload = { schema: 'v10-scroll-engine/1.0', savedAt: new Date().toISOString(), config, frameCountTarget, extractWidth, webpQuality };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    triggerDownload(blob, `v10-scroll-timeline-${Date.now()}.json`);
    notify('Saved timeline checkpoints & theme to .JSON.');
  };

  const handleLoadProject = async (file) => {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.schema !== 'v10-scroll-engine/1.0') throw new Error();
      if (data.config) {
        setConfig((prev) => ({
          ...prev,
          ...data.config,
          showOverlayCards: data.config.showOverlayCards !== false,
          showBrandingNav: data.config.showBrandingNav !== false,
        }));
      }
      if (data.frameCountTarget) setFrameCountTarget(data.frameCountTarget);
      if (data.extractWidth) setExtractWidth(data.extractWidth);
      if (data.webpQuality) setWebpQuality(data.webpQuality);
      notify('Loaded timeline project from .JSON.');
    } catch {
      notify('Invalid Scroll Engine .JSON file.');
    }
  };

  const activeCheckpoints = config.showOverlayCards
    ? config.checkpoints.filter((cp) => displayPct >= cp.startPct && displayPct <= cp.endPct)
    : [];
  const selectedCp = config.checkpoints.find((cp) => cp.id === selectedCpId) || config.checkpoints[0];
  const isSunlit = config.theme === 'sunlit';
  const showNavPreview =
    config.showBrandingNav &&
    Boolean((config.brandName || '').trim() || (config.ctaLabel || '').trim());

  const estBundleMb = frames.reduce((sum, f) => sum + (f.dataUrl.length * 0.75), 0) / (1024 * 1024);

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0 max-w-full overflow-x-hidden bg-[#080a0f]">
      {/* Left Rail — Video Extractor & Brand Theme */}
      <aside className="w-full lg:w-[340px] shrink-0 min-w-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0c0f16] p-4 flex flex-col gap-4 overflow-y-auto overflow-x-hidden">
        <div>
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5 mb-2.5">
            <Film className="w-3.5 h-3.5" />
            Video → WebP Extractor
          </div>

          <button
            type="button"
            onClick={() => videoInputRef.current?.click()}
            className="w-full py-2.5 px-3 rounded-xl border border-dashed border-amber-400/50 bg-amber-500/10 hover:bg-amber-500/15 text-amber-200 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Local .MP4 / .WebM Video</span>
          </button>
          <input
            ref={videoInputRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            className="hidden"
            onChange={(e) => {
              handleVideoFileUpload(e.target.files?.[0]);
              e.target.value = '';
            }}
          />

          {/* Upgraded BUILT-IN V10 MOTION SAMPLES with /video-ads Cloudinary Live Sync */}
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between gap-1.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-zinc-300 flex items-center gap-1.5 min-w-0">
                <span className="truncate">Built-In V10 Motion Samples ({motionSamples.length})</span>
                {newClipsCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-emerald-400 text-black text-[8px] font-black shrink-0">
                    +{newClipsCount} NEW
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => syncVideoAdsNow({ manual: true })}
                disabled={isSyncingCatalog}
                title="Live sync published videos from /video-ads (Firestore + Cloudinary). Auto-refreshes every 5 days."
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-emerald-300 text-[9px] font-black uppercase tracking-wider shrink-0 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-2.5 h-2.5 ${isSyncingCatalog ? 'animate-spin' : ''}`} />
                <span>{isSyncingCatalog ? 'Syncing' : 'Sync 5d'}</span>
              </button>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1">
              {VIDEO_SAMPLE_CATEGORIES.map((cat) => {
                const active = sampleCategory === cat.id;
                const cnt = categoryCounts[cat.id] || 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSampleCategory(cat.id)}
                    className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider border transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-400 text-black border-amber-300'
                        : 'bg-white/[0.03] hover:bg-white/[0.08] text-zinc-400 border-white/10'
                    }`}
                  >
                    {cat.label} <span className="opacity-70">({cnt})</span>
                  </button>
                );
              })}
            </div>

            {/* Visual Poster Grid */}
            <div className="grid grid-cols-1 gap-1.5 max-h-64 overflow-y-auto pr-1">
              {filteredSamples.map((s) => {
                const isActiveExtract = extracting && extractingId === s.id;
                return (
                  <div
                    key={s.id}
                    className={`flex items-center gap-2 p-1.5 rounded-xl border transition-colors ${
                      isActiveExtract
                        ? 'bg-amber-500/15 border-amber-400/60'
                        : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/10'
                    }`}
                  >
                    {/* Poster Thumbnail */}
                    <div className="relative w-14 h-10 rounded-lg overflow-hidden bg-gradient-to-br from-zinc-900 via-[#151822] to-amber-950/40 border border-white/10 shrink-0 flex items-center justify-center">
                      {s.posterUrl ? (
                        <img
                          src={s.posterUrl}
                          alt={s.label}
                          loading="lazy"
                          crossOrigin="anonymous"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Video className="w-4 h-4 text-amber-400/80" />
                      )}
                      <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-black/80 text-[7.5px] font-mono font-bold text-amber-300 leading-tight">
                        {s.aspect || '16:9'}
                      </span>
                    </div>

                    {/* Meta */}
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold text-zinc-100 truncate leading-tight">
                        {s.label}
                      </div>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span
                          className={`text-[8px] font-black uppercase px-1.5 py-0.2 rounded ${
                            s.source === 'video-ads'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                              : 'bg-sky-500/15 text-sky-300 border border-sky-400/25'
                          }`}
                        >
                          {s.source === 'video-ads' ? '/video-ads' : '60FPS Local'}
                        </span>
                        {s.isNewOffer && (
                          <span className="text-[8px] font-black uppercase px-1 py-0.2 rounded bg-amber-400 text-black">
                            NEW
                          </span>
                        )}
                      </div>
                    </div>

                    {/* 1-Click Extract 60FPS */}
                    <button
                      type="button"
                      onClick={() => extractFramesFromVideoUrl(s.url, s.label, false, s.id)}
                      className={`px-2 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider shrink-0 transition-colors cursor-pointer ${
                        isActiveExtract
                          ? 'bg-emerald-400 text-black'
                          : 'bg-amber-400/15 hover:bg-amber-400 text-amber-300 hover:text-black border border-amber-400/35'
                      }`}
                    >
                      {isActiveExtract ? 'Running…' : 'Extract 60FPS'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Extraction Settings */}
          <div className="mt-3 p-3 rounded-xl bg-black/40 border border-white/10 space-y-2.5">
            <div className="flex items-center justify-between text-xs gap-1">
              <span className="text-zinc-300 font-semibold shrink-0">Frames</span>
              <div className="flex gap-1">
                {[60, 90, 120, 150, 180].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setFrameCountTarget(n)}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-black cursor-pointer ${
                      frameCountTarget === n ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-400'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-300 font-semibold">Format</span>
              <div className="flex gap-1">
                {['webp', 'jpeg'].map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, frameFormat: fmt }))}
                    className={`px-2 py-0.5 rounded text-[10px] font-black uppercase cursor-pointer ${
                      config.frameFormat === fmt ? 'bg-emerald-400 text-black' : 'bg-white/5 text-zinc-400'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-300 font-semibold">Frame Width</span>
              <div className="flex gap-1">
                {[1280, 1600, 1920].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setExtractWidth(w)}
                    className={`px-2 py-0.5 rounded text-[10px] font-black cursor-pointer ${
                      extractWidth === w ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-400'
                    }`}
                  >
                    {w}p
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-zinc-400">WebP Quality</span>
                <span className="font-mono text-amber-300">{Math.round(webpQuality * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.6}
                max={0.92}
                step={0.02}
                value={webpQuality}
                onChange={(e) => setWebpQuality(parseFloat(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>

            {extracting && (
              <div className="pt-1 space-y-1.5">
                <div className="flex justify-between text-[10px] font-bold text-emerald-300">
                  <span>Extracting frame {extractProgress.done} / {extractProgress.total}</span>
                  <button
                    type="button"
                    onClick={stopExtraction}
                    className="text-red-400 hover:underline font-black uppercase cursor-pointer"
                  >
                    Stop
                  </button>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-150"
                    style={{ width: `${(extractProgress.done / Math.max(1, extractProgress.total)) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Theme & Brand Settings */}
        <div className="border-t border-white/10 pt-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
              Theme &amp; White-Label Brand
            </span>
            <button
              type="button"
              onClick={toggleDemoBranding}
              className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider border cursor-pointer transition-colors ${
                config.showBrandingNav
                  ? 'bg-rose-500/15 border-rose-400/40 text-rose-300 hover:bg-rose-500/25'
                  : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300 hover:bg-emerald-500/25'
              }`}
            >
              {config.showBrandingNav ? 'Clear Demo Branding' : 'Restore Brand Bar'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setConfig((c) => ({ ...c, theme: 'sunlit' }));
                if (sourceLabel.startsWith('Built-In')) setFrames(generateProceduralFrames(60, 'sunlit'));
              }}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-xl border text-xs font-black cursor-pointer ${
                isSunlit
                  ? 'bg-[#F7F4EE] text-[#1C1915] border-amber-500 shadow'
                  : 'bg-white/5 text-zinc-300 border-white/10'
              }`}
            >
              <Sun className="w-3.5 h-3.5" /> Sunlit Luxury
            </button>
            <button
              type="button"
              onClick={() => {
                setConfig((c) => ({ ...c, theme: 'obsidian' }));
                if (sourceLabel.startsWith('Built-In')) setFrames(generateProceduralFrames(60, 'obsidian'));
              }}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-xl border text-xs font-black cursor-pointer ${
                !isSunlit
                  ? 'bg-zinc-900 text-amber-300 border-amber-400/60 shadow'
                  : 'bg-white/5 text-zinc-300 border-white/10'
              }`}
            >
              <Moon className="w-3.5 h-3.5" /> Obsidian
            </button>
          </div>

          <input
            type="text"
            value={config.brandName}
            onChange={(e) => setConfig((c) => ({ ...c, brandName: e.target.value, showBrandingNav: true }))}
            placeholder="Brand Name (blank for pure visual)"
            className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white focus:border-amber-400 outline-none"
          />
          <input
            type="text"
            value={config.heroSubtitle}
            onChange={(e) => setConfig((c) => ({ ...c, heroSubtitle: e.target.value }))}
            placeholder="Tagline / Subtitle"
            className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white focus:border-amber-400 outline-none"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={config.ctaLabel}
              onChange={(e) => setConfig((c) => ({ ...c, ctaLabel: e.target.value }))}
              placeholder="CTA Label"
              className="rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-white outline-none"
            />
            <input
              type="text"
              value={config.ctaHref}
              onChange={(e) => setConfig((c) => ({ ...c, ctaHref: e.target.value }))}
              placeholder="mailto:info@aitoolsprosmart.com"
              className="rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-white outline-none"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-zinc-400">Callout Card Surface</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {[
                { id: 'frosted', label: 'Frosted' },
                { id: 'solid', label: 'Solid' },
                { id: 'minimal', label: 'Minimal' },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setConfig((c) => ({ ...c, cardStyle: st.id }))}
                  className={`py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                    config.cardStyle === st.id ? 'bg-amber-400 text-black border-amber-300' : 'bg-white/5 text-zinc-400 border-white/10'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-zinc-400">Lerp Damping Friction</span>
              <span className="font-mono text-amber-300">{config.lerp.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={0.25}
              step={0.01}
              value={config.lerp}
              onChange={(e) => setConfig((c) => ({ ...c, lerp: parseFloat(e.target.value) }))}
              className="w-full accent-amber-400"
            />
          </div>
        </div>

        {/* Save/Load Timeline */}
        <div className="mt-auto border-t border-white/10 pt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleSaveProject}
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
          <input ref={projectInputRef} type="file" accept=".json" className="hidden" onChange={(e) => handleLoadProject(e.target.files?.[0])} />
        </div>
      </aside>

      {/* Center Live 60FPS Lerp-Scrubbed Preview */}
      <section className="flex-1 flex flex-col min-w-0">
        {/* Live Telemetry & Clean Overlay Controls Bar */}
        <div className="px-4 py-2.5 border-b border-white/10 bg-[#0b0e15] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-black font-black text-[11px] uppercase cursor-pointer"
            >
              {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{autoPlay ? 'Pause' : 'Auto-Scrub'}</span>
            </button>
            <button
              type="button"
              onClick={() => setFullscreenOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 font-bold text-[11px] cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Fullscreen Scroll Test</span>
            </button>

            <button
              type="button"
              data-testid="v10-toggle-overlay-cards"
              onClick={toggleOverlayCards}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border font-black text-[10.5px] uppercase tracking-wider transition-colors cursor-pointer ${
                config.showOverlayCards
                  ? 'bg-rose-500/15 hover:bg-rose-500/25 border-rose-400/45 text-rose-200'
                  : 'bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-400/55 text-emerald-200'
              }`}
            >
              {config.showOverlayCards ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{config.showOverlayCards ? 'Hide Overlay Cards' : 'Pure Visual · Show Cards'}</span>
            </button>

            <button
              type="button"
              data-testid="v10-clear-demo-branding"
              onClick={toggleDemoBranding}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border font-black text-[10.5px] uppercase tracking-wider transition-colors cursor-pointer ${
                config.showBrandingNav
                  ? 'bg-amber-500/15 hover:bg-amber-500/25 border-amber-400/45 text-amber-200'
                  : 'bg-sky-500/20 hover:bg-sky-500/30 border-sky-400/50 text-sky-200'
              }`}
            >
              {config.showBrandingNav ? <Eraser className="w-3.5 h-3.5" /> : <RotateCcw className="w-3.5 h-3.5" />}
              <span>{config.showBrandingNav ? 'Clear Demo Branding' : 'Restore Brand Bar'}</span>
            </button>
          </div>
          <div className="flex items-center gap-3 font-mono text-[11px] text-zinc-400">
            <span className="text-emerald-400 font-bold">{fpsReadout} FPS</span>
            <span>·</span>
            <span>{frames.length} {config.frameFormat.toUpperCase()} ({estBundleMb.toFixed(2)} MB)</span>
            <span>·</span>
            <span className="text-amber-300 font-bold">{displayPct}%</span>
          </div>
        </div>

        {/* Scrollable Stage Container */}
        <div className="flex-1 relative min-h-[420px] overflow-hidden">
          <div
            ref={scrollBoxRef}
            onScroll={handlePreviewScroll}
            className={`absolute inset-0 overflow-y-auto ${isSunlit ? 'bg-[#F7F4EE]' : 'bg-[#07080B]'}`}
          >
            <div style={{ height: '380%' }} className="relative">
              <div className="sticky top-0 h-full max-h-[68vh] w-full flex items-center justify-center overflow-hidden">
                <canvas ref={previewCanvasRef} className="w-full h-full object-cover block" />

                {/* Simulated Site Nav (hidden when Clear Demo Branding is active) */}
                {showNavPreview && (
                  <div
                    className={`absolute top-3 left-4 right-4 px-4 py-2.5 rounded-2xl border backdrop-blur-xl flex items-center justify-between ${
                      isSunlit
                        ? 'bg-[#F7F4EE]/85 border-amber-700/25 text-[#1C1915]'
                        : 'bg-[#0b0d13]/80 border-amber-300/25 text-white'
                    }`}
                  >
                    <span className="text-[11px] font-black tracking-[0.2em] uppercase">{config.brandName}</span>
                    {config.ctaLabel && (
                      <span
                        className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          isSunlit ? 'bg-[#A87B32] text-white' : 'bg-[#E4BD7A] text-black'
                        }`}
                      >
                        {config.ctaLabel}
                      </span>
                    )}
                  </div>
                )}

                {/* Live Active Checkpoints (omitted in Pure Unobstructed Visual Mode) */}
                {activeCheckpoints.map((cp) => {
                  const posClass =
                    cp.position === 'right'
                      ? 'right-5 top-1/2 -translate-y-1/2'
                      : cp.position === 'center'
                      ? 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center'
                      : cp.position === 'bottom-left'
                      ? 'left-5 bottom-12'
                      : cp.position === 'bottom-right'
                      ? 'right-5 bottom-12'
                      : 'left-5 top-1/2 -translate-y-1/2';

                  return (
                    <div
                      key={cp.id}
                      className={`absolute ${posClass} max-w-sm p-5 rounded-2xl border backdrop-blur-xl shadow-2xl transition-all duration-300 ${
                        isSunlit
                          ? 'bg-[#F7F4EE]/90 border-amber-700/30 text-[#1C1915]'
                          : 'bg-[#0b0d13]/85 border-amber-300/30 text-white'
                      }`}
                    >
                      <div
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest mb-2 ${
                          isSunlit ? 'bg-amber-700/15 text-amber-800' : 'bg-amber-400/15 text-amber-300'
                        }`}
                      >
                        {cp.badge}
                      </div>
                      <h3 className="text-lg font-black leading-tight">{cp.title}</h3>
                      <p className={`text-xs mt-1.5 leading-relaxed ${isSunlit ? 'text-stone-600' : 'text-zinc-300'}`}>
                        {cp.description}
                      </p>
                      {cp.specValue && (
                        <div className={`mt-3 pt-2.5 border-t flex items-baseline justify-between ${isSunlit ? 'border-amber-800/20' : 'border-white/10'}`}>
                          <span className={`text-base font-black ${isSunlit ? 'text-amber-800' : 'text-amber-300'}`}>{cp.specValue}</span>
                          <span className="text-[9px] font-bold uppercase tracking-widest opacity-70">{cp.specLabel}</span>
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/70 border border-white/15 text-[10px] font-bold text-zinc-200 backdrop-blur-md">
                  {config.showOverlayCards ? 'Editorial Story Mode' : 'Pure Unobstructed Visual'} · Scroll or scrub · {displayPct}%
                </div>
              </div>
            </div>
          </div>

          {toast && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-xl bg-black/90 border border-emerald-400/50 text-emerald-300 text-xs font-bold flex items-center gap-2 shadow-2xl">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{toast}</span>
            </div>
          )}
        </div>

        {/* Bottom Scrubber & Filmstrip */}
        <div className="border-t border-white/10 bg-[#0b0e15] px-4 py-3 space-y-2">
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span className="truncate font-semibold text-zinc-300">{sourceLabel}</span>
            <span>Frame {Math.min(frames.length, Math.max(1, Math.round((displayPct / 100) * frames.length)))} / {frames.length}</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={targetPct}
            onChange={(e) => handleManualScrub(parseInt(e.target.value, 10))}
            className="w-full accent-amber-400"
          />
          {/* Mini Filmstrip */}
          <div className="flex gap-1 overflow-x-auto pb-1">
            {frames
              .filter((_, i) => i % Math.max(1, Math.floor(frames.length / 14)) === 0)
              .map((f) => {
                const pct = Math.round((f.index / Math.max(1, frames.length - 1)) * 100);
                return (
                  <button
                    key={f.index}
                    type="button"
                    onClick={() => handleManualScrub(pct)}
                    className="relative shrink-0 w-16 h-10 rounded-md overflow-hidden border border-white/15 hover:border-amber-400 cursor-pointer"
                  >
                    <img src={f.dataUrl} alt={`Frame ${f.index}`} className="w-full h-full object-cover" />
                    <span className="absolute bottom-0 right-0 bg-black/75 text-[8px] font-mono text-amber-300 px-1">
                      {pct}%
                    </span>
                  </button>
                );
              })}
          </div>
        </div>
      </section>

      {/* Right Rail — Scroll-Timeline Callouts & White-Label Exports */}
      <aside className="w-full lg:w-80 shrink-0 min-w-0 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#0c0f16] p-4 flex flex-col gap-4 overflow-y-auto overflow-x-hidden">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
              Timeline Checkpoints (0–100%)
            </span>
            <button
              type="button"
              onClick={addCheckpoint}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-black text-[10px] font-black uppercase cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Add
            </button>
          </div>

          {/* Pure Visual vs Editorial Story Mode Switch */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/50 border border-white/10">
            <button
              type="button"
              onClick={() => setConfig((c) => ({ ...c, showOverlayCards: true }))}
              className={`py-1.5 px-2 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                config.showOverlayCards
                  ? 'bg-amber-400 text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Eye className="w-3 h-3" /> Editorial Mode
            </button>
            <button
              type="button"
              onClick={() => setConfig((c) => ({ ...c, showOverlayCards: false }))}
              className={`py-1.5 px-2 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                !config.showOverlayCards
                  ? 'bg-emerald-400 text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <EyeOff className="w-3 h-3" /> Pure Visual
            </button>
          </div>

          {!config.showOverlayCards && (
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/35 px-3 py-2 text-[10.5px] text-emerald-200 leading-snug">
              <strong>Pure Visual Mode Active:</strong> Zero floating text cards will appear over your product in preview, fullscreen, or exported HTML/ZIP bundles.
            </div>
          )}
        </div>

        {/* Checkpoint Pills */}
        <div className={`space-y-1.5 max-h-44 overflow-y-auto pr-1 transition-opacity ${config.showOverlayCards ? 'opacity-100' : 'opacity-45'}`}>
          {config.checkpoints.map((cp) => (
            <div
              key={cp.id}
              onClick={() => {
                setSelectedCpId(cp.id);
                handleManualScrub(Math.round((cp.startPct + cp.endPct) / 2));
              }}
              className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border cursor-pointer transition-colors ${
                selectedCp?.id === cp.id
                  ? 'bg-amber-500/15 border-amber-400/60 text-white'
                  : 'bg-white/[0.02] border-white/10 text-zinc-300 hover:bg-white/[0.06]'
              }`}
            >
              <div className="min-w-0">
                <div className="text-[11px] font-bold truncate">{cp.title}</div>
                <div className="text-[10px] font-mono text-amber-300">
                  {cp.startPct}% – {cp.endPct}% · {cp.position}
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeCheckpoint(cp.id);
                }}
                className="p-1 text-zinc-500 hover:text-red-400 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Active Checkpoint Editor */}
        {selectedCp && (
          <div className={`p-3 rounded-xl bg-black/40 border border-white/10 space-y-2.5 text-xs transition-opacity ${config.showOverlayCards ? 'opacity-100' : 'opacity-50'}`}>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-zinc-400 block mb-0.5">Start %</label>
                <input
                  type="number"
                  min={0}
                  max={99}
                  value={selectedCp.startPct}
                  onChange={(e) => updateCheckpoint(selectedCp.id, { startPct: Math.max(0, Math.min(99, parseInt(e.target.value, 10) || 0)) })}
                  className="w-full rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[10px] text-zinc-400 block mb-0.5">End %</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={selectedCp.endPct}
                  onChange={(e) => updateCheckpoint(selectedCp.id, { endPct: Math.max(1, Math.min(100, parseInt(e.target.value, 10) || 100)) })}
                  className="w-full rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-xs text-white"
                />
              </div>
            </div>

            <input
              type="text"
              value={selectedCp.badge}
              onChange={(e) => updateCheckpoint(selectedCp.id, { badge: e.target.value })}
              placeholder="Spec Badge"
              className="w-full rounded-lg bg-black/60 border border-white/15 px-2.5 py-1.5 text-xs text-amber-300 font-bold"
            />
            <input
              type="text"
              value={selectedCp.title}
              onChange={(e) => updateCheckpoint(selectedCp.id, { title: e.target.value })}
              placeholder="Headline"
              className="w-full rounded-lg bg-black/60 border border-white/15 px-2.5 py-1.5 text-xs text-white font-bold"
            />
            <textarea
              rows={2}
              value={selectedCp.description}
              onChange={(e) => updateCheckpoint(selectedCp.id, { description: e.target.value })}
              placeholder="Description"
              className="w-full rounded-lg bg-black/60 border border-white/15 px-2.5 py-1.5 text-xs text-zinc-200 resize-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={selectedCp.specValue}
                onChange={(e) => updateCheckpoint(selectedCp.id, { specValue: e.target.value })}
                placeholder="Spec Value"
                className="rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-xs text-white"
              />
              <input
                type="text"
                value={selectedCp.specLabel}
                onChange={(e) => updateCheckpoint(selectedCp.id, { specLabel: e.target.value })}
                placeholder="Spec Label"
                className="rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-xs text-white"
              />
            </div>

            <select
              value={selectedCp.position}
              onChange={(e) => updateCheckpoint(selectedCp.id, { position: e.target.value })}
              className="w-full rounded-lg bg-black/60 border border-white/15 px-2.5 py-1.5 text-xs text-white"
            >
              <option value="left">Position: Center Left</option>
              <option value="right">Position: Center Right</option>
              <option value="center">Position: Center Stage</option>
              <option value="bottom-left">Position: Bottom Left</option>
              <option value="bottom-right">Position: Bottom Right</option>
            </select>
          </div>
        )}

        {/* Standalone HTML / ZIP Bundle Exports */}
        <div className="mt-auto border-t border-white/10 pt-4 space-y-2">
          <div
            className={`rounded-xl px-3 py-2 text-[10px] flex items-center gap-2 border ${
              isProUnlocked
                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                : 'bg-amber-500/10 border-amber-400/35 text-amber-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isProUnlocked
                ? 'PRO UNLOCKED: 100% White-Label HTML & Deployable ZIP Bundles'
                : 'BUYER PREVIEW: Upgrade to unlock White-Label .ZIP & clean .HTML exports.'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleExportZip}
            className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {isProUnlocked ? <Package className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            <span>{isProUnlocked ? 'Export White-Label .ZIP Bundle' : 'Export White-Label .ZIP (Pro)'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleExportHtml({ forceDemo: false })}
            className="w-full py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {isProUnlocked ? <Download className="w-4 h-4 text-amber-400" /> : <Lock className="w-4 h-4 text-amber-400" />}
            <span>{isProUnlocked ? 'Export Single-File .HTML' : 'Export White-Label .HTML (Pro)'}</span>
          </button>

          {!isProUnlocked && (
            <>
              <button
                type="button"
                onClick={() => handleExportHtml({ forceDemo: true })}
                className="w-full py-2 px-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-zinc-300 text-[10.5px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-zinc-400" />
                <span>Download Demo .HTML (Watermarked)</span>
              </button>
              <button
                type="button"
                onClick={openLicenseModal}
                className="w-full py-2 rounded-xl border border-amber-400/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5" />
                <span>Unlock Pro / White-Label License</span>
              </button>
            </>
          )}
        </div>
      </aside>

      {/* Fullscreen Live 60FPS Scroll Modal */}
      {fullscreenOpen && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col">
          <div className="h-12 px-4 bg-[#0b0e15] border-b border-white/10 flex items-center justify-between gap-2 text-xs">
            <span className="font-black uppercase tracking-widest text-amber-300 truncate">
              Fullscreen 60FPS Lerp Scroll Preview · {displayPct}% · {fpsReadout} FPS
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleOverlayCards}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-200 font-bold cursor-pointer"
              >
                {config.showOverlayCards ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{config.showOverlayCards ? 'Hide Cards' : 'Show Cards'}</span>
              </button>
              <button
                type="button"
                onClick={() => setFullscreenOpen(false)}
                className="flex items-center gap-1 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold cursor-pointer"
              >
                <X className="w-4 h-4" /> Exit Preview
              </button>
            </div>
          </div>
          <div
            ref={fullScrollRef}
            onScroll={handlePreviewScroll}
            className={`flex-1 overflow-y-auto relative ${isSunlit ? 'bg-[#F7F4EE]' : 'bg-[#07080B]'}`}
          >
            <div style={{ height: '450vh' }} className="relative">
              <div className="sticky top-0 h-[calc(100vh-3rem)] w-full overflow-hidden">
                <canvas ref={fullscreenCanvasRef} className="w-full h-full object-cover block" />
                {activeCheckpoints.map((cp) => (
                  <div
                    key={cp.id}
                    className={`absolute left-10 bottom-14 max-w-md p-6 rounded-2xl border backdrop-blur-xl shadow-2xl ${
                      isSunlit ? 'bg-[#F7F4EE]/92 border-amber-700/30 text-[#1C1915]' : 'bg-[#0b0d13]/85 border-amber-300/35 text-white'
                    }`}
                  >
                    <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 mb-1.5">{cp.badge}</div>
                    <h2 className="text-2xl font-black">{cp.title}</h2>
                    <p className="text-sm opacity-80 mt-2">{cp.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
