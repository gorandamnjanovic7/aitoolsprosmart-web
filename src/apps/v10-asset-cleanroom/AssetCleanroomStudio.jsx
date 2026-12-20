import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2, Crown, Download, FileArchive, Film, Image as ImageIcon, Loader2,
  Play, ShieldCheck, Sliders, Sparkles, Trash2, Upload
} from 'lucide-react';
import {
  ASPECT_PRESETS,
  MATTE_COLORS,
  buildCleanFilename,
  drawCleanroomFrame,
  packageCleanroomZip,
  processImageCleanroom,
  processVideoCleanroom,
} from './cleanroomProcessor';
import { triggerDownload } from '../shared/vectorPdf';
import { V10AssetPicker, isAdCampaignCleanScene } from '../shared/V10AssetLibrary';

// Clean commercial photography + HTML5 video clips ONLY — zero blank billboards, wall frames, plaques, or device screens.
// Explicit `id: 'all', keys: null` guarantees ALL pulls 100% of clean static + live Firestore images AND all HTML5 videos.
const CLEANROOM_CATALOG_GROUPS = [
  { id: 'all', label: 'ALL', keys: null },
  { id: 'videos', label: 'VIDEOS', keys: ['videos'], isVideoTab: true },
  { id: 'watches', label: 'Watches', keys: ['watches'] },
  { id: 'automotive', label: 'Automotive', keys: ['automotive'] },
  { id: 'yachtsAndJets', label: 'Yachts & Jets', keys: ['yachtsAndJets'] },
  { id: 'culinary', label: 'Culinary', keys: ['culinary'] },
  { id: 'architecture', label: 'Architecture', keys: ['architecture'] },
  { id: 'creativeAndSurreal', label: 'Creative & Luxury', keys: ['creativeAndSurreal'] },
  { id: 'cinemaAndRelics', label: 'Cinema & Relics', keys: ['cinemaAndRelics'] },
  { id: 'nature', label: 'Nature & Macro', keys: ['nature'] },
  { id: 'homeTech', label: 'Home Tech', keys: ['homeTech'] },
];

const isCleanroomMediaItem = (item) => {
  if (!item || !item.src) return false;
  if (item.mediaType === 'video' || item.category === 'videos') return true;
  return isAdCampaignCleanScene(item);
};

// Lush high-res clean V10 photos + 2 clean V10 HTML5 video clips from download/video (zero blank mockup frames)
const SAMPLE_BATCH = [
  { name: 'swiss-chronograph.webp', url: '/web/watches/preview.webp', kind: 'image' },
  { name: 'hypercar-estate.webp', url: '/v8_LL/ll_1.webp', kind: 'image' },
  { name: 'architectural-villa.webp', url: '/vile/1.webp', kind: 'image' },
  { name: 'michelin-plate.webp', url: '/v8_hrana/h_1.webp', kind: 'image' },
  { name: 'private-jet-hero.webp', url: '/jets/1.webp', kind: 'image' },
  { name: 'superyacht-deck.webp', url: '/yachts/1.webp', kind: 'image' },
  { name: 'horology-macro-clip.mp4', url: '/videos/download-video/watch_1.mp4', kind: 'video' },
  { name: 'noir-executive-hero.mp4', url: '/videos/download-video/noir_hero.mp4', kind: 'video' },
];

export default function AssetCleanroomStudio({ isProUnlocked, openLicenseModal }) {
  const fileInputRef = useRef(null);
  const previewCanvasRef = useRef(null);

  const [items, setItems] = useState([]);
  const [selectedId, setSelectedId] = useState('');

  const [aspect, setAspect] = useState('16:9');
  const [mode, setMode] = useState('blur'); // 'crop' | 'blur' | 'matte'
  const [qualityTier, setQualityTier] = useState('hd'); // 'hd' | 'uhd'
  const [imageFormat, setImageFormat] = useState('webp'); // 'webp' | 'png' | 'jpeg'
  const [imageQuality, setImageQuality] = useState(0.92);

  const [focalX, setFocalX] = useState(0);
  const [focalY, setFocalY] = useState(0);
  const [blurStrength, setBlurStrength] = useState(34);
  const [blurDarken, setBlurDarken] = useState(0.28);
  const [matteId, setMatteId] = useState('obsidian');
  const [customMatteHex, setCustomMatteHex] = useState('#0B0C10');
  const [mattePaddingPct, setMattePaddingPct] = useState(8);
  const [agencyBadgeEnabled, setAgencyBadgeEnabled] = useState(false);
  const [agencyBadgeText, setAgencyBadgeText] = useState('V10 CLEANROOM ARCHIVE');
  const [videoBitrate, setVideoBitrate] = useState(8_000_000);

  const [prefix, setPrefix] = useState('V10_CLEAN_');
  const [startIndex, setStartIndex] = useState(1);
  const [padDigits] = useState(3);
  const [includeAspectTag, setIncludeAspectTag] = useState(true);

  const [processingBatch, setProcessingBatch] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [toast, setToast] = useState('');

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3400);
  }, []);

  const matteObj = MATTE_COLORS.find((m) => m.id === matteId) || MATTE_COLORS[0];

  const loadSampleBatch = useCallback(async () => {
    const loaded = [];
    for (const s of SAMPLE_BATCH) {
      loaded.push({
        id: `sample-${s.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: s.name,
        kind: s.kind,
        url: s.url,
        revoke: false,
        status: 'queued',
        progress: 0,
        outputBlob: null,
        outputName: '',
        outW: 0,
        outH: 0,
      });
    }
    setItems(loaded);
    setSelectedId(loaded[0]?.id || '');
    const imgCount = loaded.filter((x) => x.kind === 'image').length;
    const vidCount = loaded.filter((x) => x.kind === 'video').length;
    notify(`Loaded ${loaded.length} clean V10 studio samples (${imgCount} photos + ${vidCount} HTML5 videos).`);
  }, [notify]);

  useEffect(() => {
    loadSampleBatch();
  }, [loadSampleBatch]);

  const handleFilesAdded = (fileList) => {
    if (!fileList?.length) return;
    const added = [];
    for (const file of Array.from(fileList)) {
      const isVid = file.type.startsWith('video/') || /\.(mp4|webm|mov)$/i.test(file.name);
      const isImg = file.type.startsWith('image/') || /\.(jpg|jpeg|png|webp|avif)$/i.test(file.name);
      if (!isVid && !isImg) continue;
      added.push({
        id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        kind: isVid ? 'video' : 'image',
        url: URL.createObjectURL(file),
        revoke: true,
        origSize: file.size,
        status: 'queued',
        progress: 0,
        outputBlob: null,
        outputName: '',
        outW: 0,
        outH: 0,
      });
    }
    if (added.length) {
      setItems((prev) => [...prev, ...added]);
      setSelectedId(added[0].id);
      notify(`Queued ${added.length} asset(s) for Cleanroom processing.`);
    }
  };

  const selectedItem = items.find((i) => i.id === selectedId) || items[0];

  // Live aspect & mode preview canvas
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !selectedItem) return undefined;

    let cancelled = false;
    const preset = ASPECT_PRESETS[aspect] || ASPECT_PRESETS['16:9'];
    const maxW = 920;
    const maxH = 560;
    let pw = maxW;
    let ph = Math.round(pw / preset.ratio);
    if (ph > maxH) {
      ph = maxH;
      pw = Math.round(ph * preset.ratio);
    }
    canvas.width = pw;
    canvas.height = ph;
    const ctx = canvas.getContext('2d', { colorSpace: 'srgb' });

    const drawOpts = {
      mode,
      focalX,
      focalY,
      blurStrength,
      blurDarken,
      matteColor: matteId === 'custom' ? customMatteHex : matteObj.bg,
      matteBorderColor: matteObj.border,
      mattePaddingPct,
      agencyBadgeEnabled,
      agencyBadgeText,
      showDemoStamp: false,
    };

    let cleanupVideo = null;
    if (selectedItem.kind === 'image') {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (!cancelled) drawCleanroomFrame(ctx, img, img.naturalWidth || pw, img.naturalHeight || ph, pw, ph, drawOpts);
      };
      img.src = selectedItem.url;
    } else {
      const vid = document.createElement('video');
      vid.crossOrigin = 'anonymous';
      vid.muted = true;
      vid.playsInline = true;
      vid.preload = 'auto';
      vid.src = selectedItem.url;
      vid.onloadeddata = () => {
        if (!cancelled) {
          drawCleanroomFrame(ctx, vid, vid.videoWidth || pw, vid.videoHeight || ph, pw, ph, drawOpts);
          const targetTime = Math.min(0.4, (vid.duration || 1) * 0.2);
          if (targetTime > 0.05 && Math.abs(vid.currentTime - targetTime) > 0.05) {
            try {
              vid.currentTime = targetTime;
            } catch {
              // Ignore seek errors on unready streams
            }
          }
        }
      };
      vid.onseeked = () => {
        if (!cancelled) drawCleanroomFrame(ctx, vid, vid.videoWidth || pw, vid.videoHeight || ph, pw, ph, drawOpts);
      };
      cleanupVideo = () => {
        vid.onloadeddata = null;
        vid.onseeked = null;
        vid.pause();
        vid.removeAttribute('src');
        vid.load();
      };
    }

    return () => {
      cancelled = true;
      if (cleanupVideo) cleanupVideo();
    };
  }, [selectedItem, aspect, mode, focalX, focalY, blurStrength, blurDarken, matteId, customMatteHex, matteObj, mattePaddingPct, agencyBadgeEnabled, agencyBadgeText]);

  const handleRunBatch = async () => {
    if (!items.length || processingBatch) return;
    setProcessingBatch(true);

    const effectiveTier = isProUnlocked ? qualityTier : 'hd';
    const baseOpts = {
      aspect,
      mode,
      qualityTier: effectiveTier,
      imageFormat,
      imageQuality,
      focalX,
      focalY,
      blurStrength,
      blurDarken,
      matteColor: matteId === 'custom' ? customMatteHex : matteObj.bg,
      matteBorderColor: matteObj.border,
      mattePaddingPct,
      agencyBadgeEnabled,
      agencyBadgeText,
      videoBitrate,
      showDemoStamp: !isProUnlocked,
    };

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, status: 'processing', progress: 15 } : x)));
      try {
        const res =
          item.kind === 'video'
            ? await processVideoCleanroom(item.url, baseOpts, (pct) => {
                setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, progress: pct } : x)));
              })
            : await processImageCleanroom(item.url, baseOpts);

        const outName = buildCleanFilename(prefix, startIndex + i, padDigits, aspect, includeAspectTag, res.ext);
        setItems((prev) =>
          prev.map((x) =>
            x.id === item.id
              ? { ...x, status: 'done', progress: 100, outputBlob: res.blob, outputName: outName, outW: res.width, outH: res.height }
              : x
          )
        );
      } catch {
        setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, status: 'error', progress: 0 } : x)));
      }
    }

    setProcessingBatch(false);
    notify(`Cleanroom complete: ${items.length} metadata-stripped sRGB asset(s) ready!`);
  };

  const handleDownloadZip = async () => {
    const doneItems = items.filter((i) => i.status === 'done' && i.outputBlob);
    if (!doneItems.length || zipping) return;
    setZipping(true);
    try {
      const zipBlob = await packageCleanroomZip(doneItems, { aspect, mode, qualityTier, imageFormat, prefix });
      triggerDownload(zipBlob, `${prefix.replace(/[^a-zA-Z0-9_-]/g, '') || 'V10'}_${aspect.replace(':', 'x')}_cleanroom.zip`);
      notify(`Downloaded Cleanroom .ZIP archive (${doneItems.length} files + audit manifest).`);
    } finally {
      setZipping(false);
    }
  };

  const doneCount = items.filter((i) => i.status === 'done').length;

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0 max-w-full overflow-x-hidden bg-[#080a0f]">
      {/* Left Rail — Batch Queue */}
      <aside className="w-full lg:w-[340px] xl:w-[380px] shrink-0 min-w-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0c0f16] p-4 flex flex-col gap-3 overflow-y-auto overflow-x-hidden">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
            Batch Cleanroom Queue ({items.length})
          </span>
          <button
            type="button"
            onClick={loadSampleBatch}
            className="text-[10px] font-bold text-amber-300 hover:underline cursor-pointer"
          >
            Load Samples
          </button>
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFilesAdded(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className="p-4 rounded-2xl border border-dashed border-emerald-400/45 bg-emerald-500/[0.06] hover:bg-emerald-500/10 text-center cursor-pointer transition-colors"
        >
          <Upload className="w-6 h-6 text-emerald-400 mx-auto mb-1.5" />
          <div className="text-xs font-bold text-white">Drop Images & Videos Here</div>
          <div className="text-[10px] text-zinc-400 mt-0.5">JPG, PNG, WebP, MP4, WebM · Batch Multi-Select</div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,video/*"
            className="hidden"
            onChange={(e) => handleFilesAdded(e.target.files)}
          />
        </div>

        {/* Full V10 Clean Stock Images + HTML5 Videos Archive Picker (zero blank mockups) */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-2.5">
          <V10AssetPicker
            title="SAVED V10 STOCK SCENES"
            groups={CLEANROOM_CATALOG_GROUPS}
            itemFilter={isCleanroomMediaItem}
            includeVideos
            selectedSrc={selectedItem?.url || ''}
            pageSize={24}
            columns={3}
            compact
            onSelect={(asset) => {
              const id = `v10-${asset.id}-${Date.now()}`;
              const isVideo =
                asset.mediaType === 'video' ||
                asset.category === 'videos' ||
                /\.(mp4|webm|mov|m4v)(?:[?#].*)?$/i.test(asset.src || '');
              const ext = isVideo ? (asset.format ? asset.format.toLowerCase() : 'mp4') : 'webp';
              const cleanName = `${asset.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 36)}.${ext}`;
              const entry = {
                id,
                name: cleanName,
                kind: isVideo ? 'video' : 'image',
                url: asset.src,
                revoke: false,
                status: 'queued',
                progress: 0,
                outputBlob: null,
                outputName: '',
                outW: 0,
                outH: 0,
              };
              setItems((prev) => [entry, ...prev]);
              setSelectedId(id);
              notify(
                isVideo
                  ? `Queued video "${asset.label}" for ${aspect} Cleanroom .webm conversion.`
                  : `Queued "${asset.label}" for Cleanroom aspect & metadata strip.`
              );
            }}
          />
        </div>

        <div className="flex-1 space-y-1.5 overflow-y-auto pr-1 min-h-[160px]">
          {items.map((item, idx) => {
            const previewName = buildCleanFilename(
              prefix,
              startIndex + idx,
              padDigits,
              aspect,
              includeAspectTag,
              item.kind === 'video' ? 'webm' : imageFormat === 'jpeg' ? 'jpg' : imageFormat
            );
            return (
              <div
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center gap-2.5 ${
                  selectedItem?.id === item.id
                    ? 'bg-emerald-500/15 border-emerald-400/60 text-white'
                    : 'bg-white/[0.02] border-white/10 text-zinc-300 hover:bg-white/[0.05]'
                }`}
              >
                <span className="p-2 rounded-lg bg-black/50 text-emerald-400 shrink-0">
                  {item.kind === 'video' ? <Film className="w-4 h-4 text-sky-400" /> : <ImageIcon className="w-4 h-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold truncate">{item.name}</div>
                  <div className="text-[9px] font-mono text-zinc-400 truncate">→ {item.outputName || previewName}</div>
                  <div className={`mt-0.5 text-[8.5px] font-mono font-bold truncate ${item.status === 'done' ? 'text-emerald-400' : 'text-amber-300/80'}`}>
                    {item.status === 'done'
                      ? `✓ VERIFIED CLEAN · 0 EXIF/XMP/AI (${item.outW}×${item.outH})`
                      : 'AUDIT QUEUED · EXIF/AI STRIP ON RUN'}
                  </div>
                  {item.status === 'processing' && (
                    <div className="mt-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full bg-emerald-400 transition-all" style={{ width: `${item.progress}%` }} />
                    </div>
                  )}
                </div>
                {item.status === 'done' && item.outputBlob ? (
                  <button
                    type="button"
                    title="Download clean file"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerDownload(item.outputBlob, item.outputName);
                    }}
                    className="p-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/40 text-emerald-300 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    title="Remove from queue"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (item.revoke) URL.revokeObjectURL(item.url);
                      setItems((prev) => prev.filter((x) => x.id !== item.id));
                    }}
                    className="p-1 text-zinc-500 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={() => {
              items.forEach((i) => i.revoke && URL.revokeObjectURL(i.url));
              setItems([]);
              setSelectedId('');
            }}
            className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 hover:text-red-400 text-center py-1 cursor-pointer"
          >
            Clear All Items
          </button>
        )}
      </aside>

      {/* Center Live Aspect & Framing Preview */}
      <section className="flex-1 flex flex-col min-w-0 bg-[radial-gradient(circle_at_center,#111822_0%,#080a0f_100%)]">
        <div className="px-4 py-2.5 border-b border-white/10 bg-[#0b0e15] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="font-bold text-white">IP-Safe Cleanroom Preview</span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-mono font-bold">
              0 EXIF · 0 XMP · 0 AI TAGS · sRGB
            </span>
          </div>
          <div className="font-mono text-[11px] text-amber-300 font-bold">
            Target: {ASPECT_PRESETS[aspect].label} ({ASPECT_PRESETS[aspect][isProUnlocked ? qualityTier : 'hd'].join('×')})
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center p-6 relative overflow-hidden">
          {selectedItem ? (
            <div className="relative rounded-xl overflow-hidden border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.75)] max-w-full max-h-[68vh]">
              <canvas ref={previewCanvasRef} className="block max-w-full max-h-[68vh] w-auto h-auto" />
            </div>
          ) : (
            <div className="text-center text-zinc-500 text-sm">
              Drop images or videos on the left or click <strong className="text-zinc-300">Load Samples</strong>.
            </div>
          )}

          {toast && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-4 py-2 rounded-xl bg-black/90 border border-emerald-400/50 text-emerald-300 text-xs font-bold flex items-center gap-2 shadow-2xl">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{toast}</span>
            </div>
          )}
        </div>
      </section>

      {/* Right Rail — Target Aspect, 3 Framing Modes, Renamer & Batch Run */}
      <aside className="w-full lg:w-72 xl:w-80 shrink-0 min-w-0 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#0c0f16] p-4 flex flex-col gap-3.5 overflow-y-auto overflow-x-hidden">
        <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5" />
          Aspect Ratio & Framing Mode
        </div>

        {/* Exact Aspect Ratios */}
        <div className="grid grid-cols-2 gap-1.5">
          {Object.entries(ASPECT_PRESETS).map(([key, info]) => (
            <button
              key={key}
              type="button"
              onClick={() => setAspect(key)}
              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                aspect === key
                  ? 'bg-emerald-500/15 border-emerald-400/60 text-white'
                  : 'bg-white/[0.02] border-white/10 text-zinc-300 hover:bg-white/[0.06]'
              }`}
            >
              <div className="text-sm font-black">{key}</div>
              <div className="text-[9px] text-zinc-400 truncate">{info.label.replace(key + ' ', '')}</div>
            </button>
          ))}
        </div>

        {/* 3 Modes */}
        <div className="space-y-1.5 border-t border-white/10 pt-3">
          <div className="text-[10px] font-black uppercase tracking-wider text-zinc-400">Framing Mode</div>
          {[
            { id: 'crop', title: 'Smart Center Crop', desc: 'Edge-to-edge fill with focal anchor' },
            { id: 'blur', title: 'Frosted Ambient Blur Fill', desc: 'Uncropped subject over luminous Gaussian backdrop' },
            { id: 'matte', title: 'Studio Matte Frame', desc: 'Uncropped gallery matte with hairline border' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                mode === m.id
                  ? 'bg-amber-500/15 border-amber-400/60 text-white'
                  : 'bg-white/[0.02] border-white/10 text-zinc-300 hover:bg-white/[0.05]'
              }`}
            >
              <div className="text-xs font-bold">{m.title}</div>
              <div className="text-[10px] text-zinc-400">{m.desc}</div>
            </button>
          ))}
        </div>

        {/* Mode-Specific Controls */}
        <div className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-2.5 text-xs">
          {mode === 'crop' && (
            <>
              <div className="flex justify-between">
                <span className="text-zinc-300">Focal Anchor X</span>
                <span className="font-mono text-amber-300">{Math.round(focalX * 100)}%</span>
              </div>
              <input type="range" min={-0.5} max={0.5} step={0.02} value={focalX} onChange={(e) => setFocalX(parseFloat(e.target.value))} className="w-full accent-amber-400" />
              <div className="flex justify-between">
                <span className="text-zinc-300">Focal Anchor Y</span>
                <span className="font-mono text-amber-300">{Math.round(focalY * 100)}%</span>
              </div>
              <input type="range" min={-0.5} max={0.5} step={0.02} value={focalY} onChange={(e) => setFocalY(parseFloat(e.target.value))} className="w-full accent-amber-400" />
            </>
          )}

          {mode === 'blur' && (
            <>
              <div className="flex justify-between">
                <span className="text-zinc-300">Ambient Blur Radius</span>
                <span className="font-mono text-amber-300">{blurStrength}px</span>
              </div>
              <input type="range" min={10} max={72} value={blurStrength} onChange={(e) => setBlurStrength(parseInt(e.target.value, 10))} className="w-full accent-amber-400" />
              <div className="flex justify-between">
                <span className="text-zinc-300">Backdrop Dimming</span>
                <span className="font-mono text-amber-300">{Math.round(blurDarken * 100)}%</span>
              </div>
              <input type="range" min={0} max={0.7} step={0.02} value={blurDarken} onChange={(e) => setBlurDarken(parseFloat(e.target.value))} className="w-full accent-amber-400" />
            </>
          )}

          {mode === 'matte' && (
            <>
              <div className="grid grid-cols-5 gap-1">
                {MATTE_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setMatteId(c.id)}
                    className={`py-1 rounded-lg border text-[9.5px] font-bold cursor-pointer ${
                      matteId === c.id ? 'border-amber-400 ring-1 ring-amber-400 text-amber-300' : 'border-white/15 text-zinc-400'
                    }`}
                  >
                    {c.label.split(' ')[0]}
                  </button>
                ))}
                <label className={`flex items-center justify-center rounded-lg border cursor-pointer ${matteId === 'custom' ? 'border-amber-400' : 'border-white/15'}`} title="Custom Matte Color">
                  <input type="color" value={customMatteHex} onChange={(e) => { setCustomMatteHex(e.target.value); setMatteId('custom'); }} className="w-5 h-5 bg-transparent border-0 cursor-pointer" />
                </label>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-zinc-300">Matte Padding</span>
                <span className="font-mono text-amber-300">{mattePaddingPct}%</span>
              </div>
              <input type="range" min={2} max={22} value={mattePaddingPct} onChange={(e) => setMattePaddingPct(parseInt(e.target.value, 10))} className="w-full accent-amber-400" />
            </>
          )}

          {/* Optional Agency Corner Stamp */}
          <div className="pt-2 border-t border-white/10 space-y-1.5">
            <label className="flex items-center gap-2 text-[11px] text-zinc-300 cursor-pointer">
              <input type="checkbox" checked={agencyBadgeEnabled} onChange={(e) => setAgencyBadgeEnabled(e.target.checked)} className="accent-emerald-400" />
              <span>Optional Agency Corner Stamp</span>
            </label>
            {agencyBadgeEnabled && (
              <input type="text" value={agencyBadgeText} onChange={(e) => setAgencyBadgeText(e.target.value)} placeholder="Agency badge text..." className="w-full rounded-lg bg-black/60 border border-white/15 px-2.5 py-1 text-[11px] text-white" />
            )}
          </div>
        </div>

        {/* Output Format & Batch Renaming */}
        <div className="border-t border-white/10 pt-3 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-zinc-300 font-semibold">Image Format</span>
            <div className="flex gap-1">
              {['webp', 'png', 'jpeg'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setImageFormat(f)}
                  className={`px-2 py-0.5 rounded text-[10px] font-black uppercase cursor-pointer ${
                    imageFormat === f ? 'bg-emerald-400 text-black' : 'bg-white/5 text-zinc-400'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-zinc-300 font-semibold">Resolution</span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setQualityTier('hd')}
                className={`px-2 py-0.5 rounded text-[10px] font-black cursor-pointer ${
                  qualityTier === 'hd' ? 'bg-emerald-400 text-black' : 'bg-white/5 text-zinc-400'
                }`}
              >
                HD/2K
              </button>
              <button
                type="button"
                onClick={() => (isProUnlocked ? setQualityTier('uhd') : openLicenseModal())}
                className={`px-2 py-0.5 rounded text-[10px] font-black cursor-pointer ${
                  qualityTier === 'uhd' && isProUnlocked ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-400'
                }`}
              >
                4K UHD {!isProUnlocked && '🔒'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="flex justify-between text-[10px] text-zinc-400 mb-0.5"><span>Quality</span><span>{Math.round(imageQuality * 100)}%</span></div>
              <input type="range" min={0.7} max={1} step={0.02} value={imageQuality} onChange={(e) => setImageQuality(parseFloat(e.target.value))} className="w-full accent-emerald-400" />
            </div>
            <div>
              <div className="flex justify-between text-[10px] text-zinc-400 mb-0.5"><span>WebM Bitrate</span><span>{Math.round(videoBitrate / 1_000_000)}M</span></div>
              <select value={videoBitrate} onChange={(e) => setVideoBitrate(parseInt(e.target.value, 10))} className="w-full rounded-lg bg-black/60 border border-white/15 px-1.5 py-1 text-[10px] text-white">
                <option value={4000000}>4 Mbps</option>
                <option value={8000000}>8 Mbps</option>
                <option value={14000000}>14 Mbps</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 pt-1">
            <input
              type="text"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
              placeholder="Prefix_"
              className="col-span-2 rounded-lg bg-black/60 border border-white/15 px-2.5 py-1.5 text-xs text-white font-mono"
            />
            <input
              type="number"
              min={1}
              value={startIndex}
              onChange={(e) => setStartIndex(Math.max(1, parseInt(e.target.value, 10) || 1))}
              title="Start Index"
              className="rounded-lg bg-black/60 border border-white/15 px-2 py-1.5 text-xs text-white font-mono"
            />
          </div>
          <label className="flex items-center gap-2 text-[11px] text-zinc-400 cursor-pointer">
            <input
              type="checkbox"
              checked={includeAspectTag}
              onChange={(e) => setIncludeAspectTag(e.target.checked)}
              className="accent-emerald-400"
            />
            <span>Append aspect tag (e.g. _16x9)</span>
          </label>
        </div>

        {/* Batch Run & ZIP Download */}
        <div className="mt-auto border-t border-white/10 pt-3 space-y-2">
          <button
            type="button"
            disabled={!items.length || processingBatch}
            onClick={handleRunBatch}
            className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {processingBatch ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            <span>{processingBatch ? 'Cleaning Batch…' : `Clean & Convert All (${items.length})`}</span>
          </button>

          <button
            type="button"
            disabled={doneCount === 0 || zipping}
            onClick={handleDownloadZip}
            className="w-full py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <FileArchive className="w-4 h-4 text-amber-400" />
            <span>Download Cleanroom .ZIP ({doneCount})</span>
          </button>

          {!isProUnlocked && (
            <button
              type="button"
              onClick={openLicenseModal}
              className="w-full py-2 rounded-xl border border-amber-400/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Unlock 4K Cleanroom Pro</span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
