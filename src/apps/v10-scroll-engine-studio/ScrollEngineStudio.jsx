import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2, Crown, Download, Film, FolderOpen, Maximize2, Pause, Play,
  Plus, Save, Sparkles, Sun, Moon, Trash2, Upload, Video, X, Package
} from 'lucide-react';
import { buildScrollWebsiteHtml, buildScrollWebsiteZipBlob } from './bundleExporter';
import { triggerDownload } from '../shared/vectorPdf';

const BUILTIN_SAMPLES = [
  { id: 'glass-plaque', label: 'V10 Glass Plaque (WebM)', url: '/videos/v10-glass-plaque.webm' },
  { id: 'culinary', label: 'V10 Culinary Cinema (WebM)', url: '/videos/v10-food-ui.webm' },
  { id: 'coffee', label: 'V10 Espresso Macro (WebM)', url: '/videos/coffe.webm' },
  { id: 'billboard-ui', label: 'V10 OOH Billboard Motion (WebM)', url: '/videos/v10-billboard-ui.webm' },
  { id: 'ai-agents', label: 'V10 Neural Core Showcase (WebM)', url: '/videos/v10-ai-agents.webm' },
  { id: 'smart-watch', label: 'Swiss Chronograph 16:9 (MP4)', url: '/v8_video_16_9/Smart_Watch_16_9.mp4' },
  { id: 'bmw-x7', label: 'Luxury SUV Showroom (MP4)', url: '/v8_video_16_9/v8_BMW_x7.mp4' },
  { id: 'crystal', label: 'Crystal Orchestra Macro (MP4)', url: '/v8_video_16_9/Crystal Orchestra.mp4' },
  { id: 'ice', label: 'Sub-Zero Luxury Ice (MP4)', url: '/v8_video_16_9/v8_ice.mp4' },
  { id: 'kling', label: 'Cinema Motion Reel (MP4)', url: '/kling.mp4' },
  { id: 'obsidian', label: 'Liquid Obsidian Surface (MP4)', url: '/v8-liquid-obsidian.mp4' },
  { id: 'ai-agenti-2', label: 'Autonomous Concierge Flow (WebM)', url: '/videos/ai_agenti_2.webm' },
];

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

export default function ScrollEngineStudio({ isProUnlocked, openLicenseModal }) {
  const videoInputRef = useRef(null);
  const projectInputRef = useRef(null);
  const previewCanvasRef = useRef(null);
  const fullscreenCanvasRef = useRef(null);
  const scrollBoxRef = useRef(null);
  const fullScrollRef = useRef(null);
  const cancelExtractRef = useRef(false);
  const imgCacheRef = useRef([]);

  const [config, setConfig] = useState({
    brandName: 'AURELIA ATELIER',
    heroSubtitle: '60FPS Scroll-Exploded Flagship Showcase Engine',
    ctaLabel: 'Request Private Access',
    ctaHref: 'mailto:info@aitoolsprosmart.com',
    theme: 'obsidian', // 'obsidian' | 'sunlit'
    cardStyle: 'frosted', // 'frosted' | 'solid' | 'minimal'
    frameFormat: 'webp', // 'webp' | 'jpeg'
    lerp: 0.12,
    checkpoints: DEFAULT_CHECKPOINTS,
  });

  const [frameCountTarget, setFrameCountTarget] = useState(90);
  const [extractWidth, setExtractWidth] = useState(1280);
  const [webpQuality, setWebpQuality] = useState(0.82);

  const [frames, setFrames] = useState([]);
  const [sourceLabel, setSourceLabel] = useState('Built-In V10 Kinetic Sample (60 Frames)');
  const [extracting, setExtracting] = useState(false);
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

  useEffect(() => {
    lerpRef.current = config.lerp;
  }, [config.lerp]);

  useEffect(() => {
    autoPlayRef.current = autoPlay;
  }, [autoPlay]);

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3400);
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

  // Extract WebP frame sequence from any video URL or uploaded file
  const extractFramesFromVideoUrl = useCallback(
    async (videoUrl, label, revokeAfter = false) => {
      cancelExtractRef.current = false;
      setExtracting(true);
      setAutoPlay(false);
      setExtractProgress({ done: 0, total: frameCountTarget });

      try {
        const video = document.createElement('video');
        video.crossOrigin = 'anonymous';
        video.muted = true;
        video.playsInline = true;
        video.preload = 'auto';
        video.src = videoUrl;

        await new Promise((resolve, reject) => {
          video.onloadedmetadata = resolve;
          video.onerror = () => reject(new Error('Could not decode video format in browser.'));
        });

        const duration = Math.max(0.2, video.duration || 4);
        const aspect = (video.videoHeight || 720) / (video.videoWidth || 1280);
        const outW = extractWidth;
        const outH = Math.max(240, Math.round(outW * aspect));

        const off = document.createElement('canvas');
        off.width = outW;
        off.height = outH;
        const ctx = off.getContext('2d', { colorSpace: 'srgb' });

        const extracted = [];
        for (let i = 0; i < frameCountTarget; i++) {
          if (cancelExtractRef.current) break;
          const time = Math.min(duration - 0.03, (i / Math.max(1, frameCountTarget - 1)) * (duration - 0.04));

          await new Promise((resolve) => {
            const onSeeked = () => {
              video.removeEventListener('seeked', onSeeked);
              resolve();
            };
            video.addEventListener('seeked', onSeeked);
            video.currentTime = Math.max(0, time);
          });

          ctx.drawImage(video, 0, 0, outW, outH);
          const mime = config.frameFormat === 'jpeg' ? 'image/jpeg' : 'image/webp';
          const dataUrl = off.toDataURL(mime, webpQuality);
          extracted.push({ index: i, dataUrl });
          setExtractProgress({ done: i + 1, total: frameCountTarget });
          // Yield to UI thread so progress bar renders smoothly
          if (i % 3 === 0) await new Promise((r) => setTimeout(r, 0));
        }

        if (extracted.length > 0) {
          setFrames(extracted);
          setSourceLabel(`${label} (${extracted.length} WebP · ${outW}×${outH})`);
          targetRef.current = 0;
          currentRef.current = 0;
          setTargetPct(0);
          setDisplayPct(0);
          notify(`Extracted ${extracted.length} clean WebP frames (${outW}×${outH}).`);
        }
      } catch (err) {
        notify(err?.message || 'Video extraction failed.');
      } finally {
        if (revokeAfter) URL.revokeObjectURL(videoUrl);
        setExtracting(false);
      }
    },
    [frameCountTarget, extractWidth, webpQuality, notify]
  );

  const handleVideoFileUpload = (file) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    extractFramesFromVideoUrl(url, file.name, true);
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
    setConfig((c) => ({ ...c, checkpoints: [...c.checkpoints, newCp] }));
    setSelectedCpId(newCp.id);
  };

  const removeCheckpoint = (id) => {
    setConfig((c) => ({ ...c, checkpoints: c.checkpoints.filter((cp) => cp.id !== id) }));
  };

  const handleExportHtml = () => {
    if (!frames.length) return;
    const html = buildScrollWebsiteHtml(config, frames, { inlineDataUrls: true, demoFooter: !isProUnlocked });
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const slug = config.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'v10-scroll';
    triggerDownload(blob, `${slug}-60fps-standalone.html`);
    notify(`Exported standalone 60FPS HTML (${(blob.size / 1024 / 1024).toFixed(2)} MB).`);
  };

  const handleExportZip = () => {
    if (!frames.length) return;
    const blob = buildScrollWebsiteZipBlob(config, frames, { demoFooter: !isProUnlocked });
    const slug = config.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'v10-scroll';
    triggerDownload(blob, `${slug}-60fps-whitelabel-bundle.zip`);
    notify(`Exported deploy-ready White-Label .ZIP (${frames.length} WebP frames · ${(blob.size / 1024 / 1024).toFixed(2)} MB).`);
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
      if (data.config) setConfig(data.config);
      if (data.frameCountTarget) setFrameCountTarget(data.frameCountTarget);
      if (data.extractWidth) setExtractWidth(data.extractWidth);
      if (data.webpQuality) setWebpQuality(data.webpQuality);
      notify('Loaded timeline project from .JSON.');
    } catch {
      notify('Invalid Scroll Engine .JSON file.');
    }
  };

  const activeCheckpoints = config.checkpoints.filter(
    (cp) => displayPct >= cp.startPct && displayPct <= cp.endPct
  );
  const selectedCp = config.checkpoints.find((cp) => cp.id === selectedCpId) || config.checkpoints[0];
  const isSunlit = config.theme === 'sunlit';

  const estBundleMb = frames.reduce((sum, f) => sum + (f.dataUrl.length * 0.75), 0) / (1024 * 1024);

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0 max-w-full overflow-x-hidden bg-[#080a0f]">
      {/* Left Rail — Video Extractor & Brand Theme */}
      <aside className="w-full lg:w-80 shrink-0 min-w-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0c0f16] p-4 flex flex-col gap-4 overflow-y-auto overflow-x-hidden">
        <div>
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5 mb-2.5">
            <Film className="w-3.5 h-3.5" />
            Video → WebP Extractor
          </div>

          <button
            type="button"
            disabled={extracting}
            onClick={() => videoInputRef.current?.click()}
            className="w-full py-3 px-3 rounded-xl border border-dashed border-amber-400/50 bg-amber-500/10 hover:bg-amber-500/15 text-amber-200 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Upload className="w-4 h-4" />
            <span>Upload .MP4 / .WebM Video</span>
          </button>
          <input
            ref={videoInputRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            className="hidden"
            onChange={(e) => handleVideoFileUpload(e.target.files?.[0])}
          />

          <div className="mt-2.5 space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Built-In V10 Video Samples ({BUILTIN_SAMPLES.length})</div>
            <div className="grid grid-cols-1 gap-1.5 max-h-40 overflow-y-auto pr-1">
              {BUILTIN_SAMPLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  disabled={extracting}
                  onClick={() => extractFramesFromVideoUrl(s.url, s.label, false)}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-left text-[11px] font-semibold text-zinc-200 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Video className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate">{s.label}</span>
                  </span>
                  <span className="text-[9px] text-amber-400 font-black uppercase shrink-0 ml-1">Extract</span>
                </button>
              ))}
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
                    onClick={() => { cancelExtractRef.current = true; }}
                    className="text-red-400 hover:underline cursor-pointer"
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
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">Theme & White-Label Brand</div>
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
            onChange={(e) => setConfig((c) => ({ ...c, brandName: e.target.value }))}
            placeholder="Brand Name"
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
              placeholder="CTA Link / Mailto"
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
        {/* Live Telemetry Bar */}
        <div className="px-4 py-2.5 border-b border-white/10 bg-[#0b0e15] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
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
          </div>
          <div className="flex items-center gap-3 font-mono text-[11px] text-zinc-400">
            <span className="text-emerald-400 font-bold">{fpsReadout} FPS</span>
            <span>·</span>
            <span>{frames.length} WebP ({estBundleMb.toFixed(2)} MB)</span>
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

                {/* Simulated Site Nav */}
                <div
                  className={`absolute top-3 left-4 right-4 px-4 py-2.5 rounded-2xl border backdrop-blur-xl flex items-center justify-between ${
                    isSunlit
                      ? 'bg-[#F7F4EE]/85 border-amber-700/25 text-[#1C1915]'
                      : 'bg-[#0b0d13]/80 border-amber-300/25 text-white'
                  }`}
                >
                  <span className="text-[11px] font-black tracking-[0.2em] uppercase">{config.brandName}</span>
                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      isSunlit ? 'bg-[#A87B32] text-white' : 'bg-[#E4BD7A] text-black'
                    }`}
                  >
                    {config.ctaLabel}
                  </span>
                </div>

                {/* Live Active Checkpoints */}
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
                  Scroll inside preview or scrub timeline below · {displayPct}%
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

        {/* Checkpoint Pills */}
        <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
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
          <div className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-2.5 text-xs">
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
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3 py-2 text-[10px] text-emerald-300 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isProUnlocked
                ? 'PRO UNLOCKED: 100% White-Label HTML & Deployable ZIP Bundles'
                : 'DEMO MODE: Exports full working 60FPS HTML & ZIP with demo footer.'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleExportZip}
            className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Package className="w-4 h-4" />
            <span>Export White-Label .ZIP Bundle</span>
          </button>

          <button
            type="button"
            onClick={handleExportHtml}
            className="w-full py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4 text-amber-400" />
            <span>Export Single-File .HTML</span>
          </button>

          {!isProUnlocked && (
            <button
              type="button"
              onClick={openLicenseModal}
              className="w-full py-2 rounded-xl border border-amber-400/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Remove Footer · Pro / White-Label</span>
            </button>
          )}
        </div>
      </aside>

      {/* Fullscreen Live 60FPS Scroll Modal */}
      {fullscreenOpen && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col">
          <div className="h-12 px-4 bg-[#0b0e15] border-b border-white/10 flex items-center justify-between text-xs">
            <span className="font-black uppercase tracking-widest text-amber-300">
              Fullscreen 60FPS Lerp Scroll Preview · {displayPct}% · {fpsReadout} FPS
            </span>
            <button
              type="button"
              onClick={() => setFullscreenOpen(false)}
              className="flex items-center gap-1 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold cursor-pointer"
            >
              <X className="w-4 h-4" /> Exit Preview
            </button>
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
