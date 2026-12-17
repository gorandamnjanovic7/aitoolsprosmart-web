import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity, AlertTriangle, ArrowUpRight, Check, CheckCircle2, ClipboardPaste,
  Copy, Crosshair, Crown, Download, Eye, EyeOff, FileText, Flame, FolderArchive,
  Grid, Heart, Image as ImageIcon, Layers, Lock, Maximize2, MessageCircle, Monitor,
  MoveHorizontal, Palette, Printer, RotateCcw, ScanEye, Send, Share2, ShieldAlert,
  ShieldCheck, Sliders, Sparkles, Target, ThumbsUp, Upload, Bookmark, X
} from 'lucide-react';
import {
  BUILTIN_SAMPLE_CREATIVES,
  DEFAULT_ROIS,
  PREFLIGHT_CHANNELS,
  analyzeCreativeImage,
  autoSnapRoisToHotspots,
  computePrintSpecs,
  computeRoiAttention,
  disposeSaliencyWorker,
  evaluateChannelCollisions,
  exportExecutiveAuditPdf,
  exportMultiChannelCampaignZip,
  loadImageCorsSafe,
  render4KDiagnosticBoardCanvas,
  renderVisualScanCanvas,
} from './saliencyEngine';
import { triggerDownload } from '../shared/vectorPdf';
import { V10AssetPicker, V10StockMasterBadge, V10_TOTAL_IMAGES } from '../shared/V10AssetLibrary';
import { DEFAULT_AGENCY_BRAND, WhiteLabelAgencyBar } from '../shared/WhiteLabelAgencyBar';

// ============================================================================
// CHANNEL LIVE UI CHROME OVERLAYS (6 PLATFORMS)
// ============================================================================
function ChannelUiChromeOverlay({ channelId, showDeadZones, audit }) {
  const dzOverlay = showDeadZones ? (
    <div className="pointer-events-none absolute inset-0 z-10">
      {(PREFLIGHT_CHANNELS.find((c) => c.id === channelId)?.deadZones || []).map((dz) => (
        <div
          key={dz.id}
          style={{
            left: `${dz.x * 100}%`,
            top: `${dz.y * 100}%`,
            width: `${dz.w * 100}%`,
            height: `${dz.h * 100}%`,
          }}
          className="absolute bg-rose-500/20 border border-dashed border-rose-400/70"
        />
      ))}
    </div>
  ) : null;

  const collisionPins = (audit?.collidingPeaks || []).map((cp) => (
    <div
      key={`cp-${cp.rank}`}
      style={{ left: `${cp.x * 100}%`, top: `${cp.y * 100}%` }}
      className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-black shadow-lg border border-white/60 animate-pulse"
    >
      <AlertTriangle className="w-2.5 h-2.5" />
      <span>#{cp.rank}</span>
    </div>
  ));

  return (
    <>
      {dzOverlay}
      {collisionPins}

      {channelId === 'reels' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-2.5 text-white select-none">
          {/* Top bar */}
          <div className="flex items-center justify-between text-[9px] font-black tracking-wider drop-shadow">
            <span className="px-1.5 py-0.5 rounded bg-black/45 backdrop-blur-sm">REELS · SPONSORED</span>
            <span className="text-white/80">Following | <strong className="text-white">For You</strong></span>
          </div>
          {/* Right rail icons */}
          <div className="absolute right-2 bottom-[25%] flex flex-col items-center gap-2.5 text-white drop-shadow">
            <div className="flex flex-col items-center">
              <div className="w-7 h-7 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center border border-white/15">
                <Heart className="w-3.5 h-3.5 text-rose-400" />
              </div>
              <span className="text-[8px] font-bold mt-0.5">48.2K</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-7 h-7 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center border border-white/15">
                <MessageCircle className="w-3.5 h-3.5" />
              </div>
              <span className="text-[8px] font-bold mt-0.5">1.4K</span>
            </div>
            <div className="w-7 h-7 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center border border-white/15">
              <Bookmark className="w-3.5 h-3.5" />
            </div>
            <div className="w-7 h-7 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center border border-white/15">
              <Share2 className="w-3.5 h-3.5" />
            </div>
          </div>
          {/* Bottom handle, caption & CTA bar */}
          <div className="bg-gradient-to-t from-black/85 via-black/55 to-transparent -mx-2.5 -mb-2.5 px-2.5 pt-5 pb-2.5 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-gradient-to-br from-amber-300 to-amber-600 border border-white/50 shrink-0" />
              <span className="text-[10px] font-black">@brand_flagship</span>
              <span className="text-[8px] px-1.5 py-0.5 rounded bg-white/15 font-bold">Sponsored</span>
            </div>
            <p className="text-[9px] text-white/85 leading-tight pr-10 truncate">
              Limited private edition release · Discover the new collection…
            </p>
            <div className="w-full py-1.5 px-2.5 rounded-lg bg-amber-400 text-black text-[9px] font-black uppercase tracking-wider flex items-center justify-between">
              <span>Shop Now</span>
              <span>›</span>
            </div>
          </div>
        </div>
      )}

      {channelId === 'linkedin' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between select-none">
          <div className="bg-[#0e1420]/90 backdrop-blur-sm border-b border-white/10 px-2.5 py-1.5 flex items-center justify-between text-white">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-6 h-6 rounded bg-sky-500/20 border border-sky-400/50 text-sky-300 text-[9px] font-black flex items-center justify-center shrink-0">in</span>
              <div className="min-w-0">
                <div className="text-[9.5px] font-black truncate">Enterprise Advisory Group</div>
                <div className="text-[8px] text-zinc-400">Promoted · Global B2B</div>
              </div>
            </div>
            <span className="text-[8px] font-black text-sky-400">+ Follow</span>
          </div>
          <div className="bg-[#0e1420]/92 backdrop-blur-sm border-t border-white/10 px-2.5 py-2 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[9px] font-bold text-white truncate">Request Executive Briefing</span>
              <span className="px-2 py-0.5 rounded-full border border-sky-400 text-sky-300 text-[8.5px] font-black shrink-0">Learn More</span>
            </div>
            <div className="flex items-center justify-between text-[8px] text-zinc-400 border-t border-white/10 pt-1">
              <span className="flex items-center gap-1"><ThumbsUp className="w-2.5 h-2.5" /> Like</span>
              <span className="flex items-center gap-1"><MessageCircle className="w-2.5 h-2.5" /> Comment</span>
              <span className="flex items-center gap-1"><Send className="w-2.5 h-2.5" /> Share</span>
            </div>
          </div>
        </div>
      )}

      {channelId === 'youtube' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-2.5 select-none">
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded bg-amber-400 text-black text-[8px] font-black uppercase">Ad</span>
            <span className="px-2 py-0.5 rounded bg-black/65 backdrop-blur-sm text-white text-[9px] font-bold border border-white/15">
              brand-official.com · 0:15
            </span>
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-end">
              <span className="px-3 py-1 rounded bg-black/80 border border-white/30 text-white text-[9.5px] font-black tracking-wide">
                Skip Ad ▸|
              </span>
            </div>
            <div className="space-y-1 bg-black/60 -mx-2.5 -mb-2.5 px-2.5 py-1.5">
              <div className="h-1 w-full bg-white/25 rounded-full overflow-hidden">
                <div className="h-full w-[38%] bg-amber-400" />
              </div>
              <div className="flex items-center justify-between text-[8px] text-white/80 font-mono">
                <span>▶  0:06 / 0:15</span>
                <span>HD · CC · ⛶</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {channelId === 'saas_hero' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between select-none">
          <div className="bg-[#0b0f18]/92 backdrop-blur-sm border-b border-white/15">
            <div className="px-2.5 py-1 flex items-center gap-1.5 border-b border-white/10">
              <span className="w-2 h-2 rounded-full bg-rose-500/80" />
              <span className="w-2 h-2 rounded-full bg-amber-400/80" />
              <span className="w-2 h-2 rounded-full bg-emerald-400/80" />
              <span className="ml-2 px-2 py-0.5 rounded bg-black/50 text-[8px] text-zinc-400 font-mono">
                https://flagship-brand.com
              </span>
            </div>
            <div className="px-3 py-1.5 flex items-center justify-between text-[8.5px] text-zinc-300 font-bold">
              <span className="text-white font-black tracking-widest">BRAND</span>
              <div className="flex items-center gap-3">
                <span>Platform</span>
                <span>Solutions</span>
                <span className="px-2 py-0.5 rounded bg-amber-400 text-black font-black">Get Demo</span>
              </div>
            </div>
          </div>
          <div className="relative pb-2">
            <div className="border-t-2 border-dashed border-cyan-400/90 flex justify-end px-2">
              <span className="-mt-2.5 px-2 py-0.5 rounded bg-cyan-500 text-black text-[8px] font-black uppercase tracking-wider shadow">
                Above-the-Fold Cutoff (1440×900)
              </span>
            </div>
          </div>
        </div>
      )}

      {channelId === 'dooh_billboard' && (
        <div className="pointer-events-none absolute inset-0 z-20 select-none">
          <div className="absolute inset-0 border-[10px] border-[#11151f] shadow-[inset_0_0_24px_rgba(0,0,0,0.9)]" />
          <div className="absolute inset-[10px] border border-white/15" />
          <div className="absolute top-2.5 right-3.5 px-2 py-0.5 rounded bg-black/75 border border-amber-400/40 text-[8px] font-black uppercase tracking-widest text-amber-300">
            CITY DOOH LED BEZEL
          </div>
        </div>
      )}

      {channelId === 'meta_feed' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between select-none">
          <div className="bg-[#0b0e16]/88 backdrop-blur-sm border-b border-white/10 px-2.5 py-1.5 flex items-center justify-between text-white">
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-gradient-to-tr from-amber-400 to-rose-500 border border-white/40" />
              <div>
                <div className="text-[9px] font-black leading-none">maison_official</div>
                <div className="text-[7.5px] text-zinc-400">Sponsored</div>
              </div>
            </div>
            <span className="text-xs font-black text-zinc-400">•••</span>
          </div>
          <div className="bg-[#0b0e16]/92 backdrop-blur-sm border-t border-white/10 px-2.5 py-1.5 flex items-center justify-between text-white">
            <span className="text-[9px] font-black text-amber-300">Explore Collection</span>
            <span className="px-2 py-0.5 rounded bg-sky-500 text-white text-[8.5px] font-black">Shop Now ›</span>
          </div>
        </div>
      )}
    </>
  );
}

// ============================================================================
// CHANNEL PREVIEW CARD (USED IN BOTH 6-UP GRID & DETAIL VIEW)
// ============================================================================
function ChannelSimulatorCard({
  channel,
  imageSource,
  analysis,
  audit,
  showHeatmap,
  showDeadZones,
  autoCenterFocal,
  onPanChange,
  onResetPan,
  isSelected,
  onSelect,
  large = false,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageSource || !audit?.crop) return;
    const maxPreview = large ? 760 : 380;
    const scale = maxPreview / Math.max(channel.w, channel.h);
    const pw = Math.max(120, Math.round(channel.w * scale));
    const ph = Math.max(100, Math.round(channel.h * scale));

    if (showHeatmap && analysis) {
      renderVisualScanCanvas(canvas, imageSource, analysis, {
        mode: 'thermal',
        opacity: 0.72,
        showFixationMarkers: true,
        crop: audit.crop,
        targetW: pw,
        targetH: ph,
      });
    } else {
      canvas.width = pw;
      canvas.height = ph;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#07090F';
      ctx.fillRect(0, 0, pw, ph);
      ctx.drawImage(imageSource, audit.crop.sx, audit.crop.sy, audit.crop.sw, audit.crop.sh, 0, 0, pw, ph);
    }
  }, [channel, imageSource, analysis, audit, showHeatmap, large]);

  const isClear = audit?.status === 'CLEAR';

  return (
    <div
      onClick={() => onSelect?.(channel.id)}
      className={`rounded-2xl border transition-all overflow-hidden flex flex-col bg-[#0c1019] ${
        isSelected
          ? 'border-cyan-400/70 ring-1 ring-cyan-400/40'
          : 'border-white/10 hover:border-amber-400/50'
      } ${onSelect ? 'cursor-pointer' : ''}`}
    >
      <div className="px-3 py-2 border-b border-white/10 flex items-center justify-between gap-2 bg-white/[0.02]">
        <div className="min-w-0">
          <div className="text-[11px] font-black text-white truncate">{channel.shortName}</div>
          <div className="text-[9.5px] text-zinc-400 font-mono">
            {channel.w}×{channel.h} · {channel.aspectLabel}
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider shrink-0 border ${
            isClear
              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
              : 'bg-rose-500/15 border-rose-400/50 text-rose-300'
          }`}
        >
          {isClear ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
          <span>{isClear ? 'SAFE CLEAR' : `COLLISION (${audit?.warnings?.length || 1})`}</span>
        </span>
      </div>

      <div className={`p-3 flex-1 flex items-center justify-center bg-[#06080d] ${large ? 'min-h-[380px]' : 'min-h-[220px]'}`}>
        <div
          className="relative overflow-hidden rounded-xl border border-white/15 shadow-2xl bg-black"
          style={{
            aspectRatio: `${channel.w} / ${channel.h}`,
            maxHeight: large ? '460px' : '250px',
            maxWidth: '100%',
            width: channel.w >= channel.h ? '100%' : 'auto',
            height: channel.w >= channel.h ? 'auto' : large ? '440px' : '240px',
          }}
        >
          <canvas ref={canvasRef} className="w-full h-full block object-cover" />
          <ChannelUiChromeOverlay channelId={channel.id} showDeadZones={showDeadZones} audit={audit} />
        </div>
      </div>

      {/* Focal-Crop Pan Control Bar */}
      {audit?.cropMeta && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="px-3 py-1.5 border-t border-white/10 bg-[#090d16] flex items-center gap-2 text-[9.5px]"
        >
          {audit.cropMeta.axis !== 'none' ? (
            <>
              <span className="inline-flex items-center gap-1 font-black uppercase tracking-wider text-zinc-400 shrink-0">
                <MoveHorizontal className="w-3 h-3 text-cyan-400" />
                <span>{audit.cropMeta.axis === 'x' ? 'Pan X' : 'Pan Y'}</span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round((audit.cropMeta.panRatio ?? 0.5) * 100)}
                onChange={(e) => onPanChange?.(channel.id, Number(e.target.value) / 100)}
                aria-label={`${channel.shortName} focal crop pan`}
                className="flex-1 min-w-[60px] accent-cyan-400 cursor-pointer h-1.5"
              />
              <span
                className={`font-mono font-bold shrink-0 ${
                  audit.cropMeta.isManual
                    ? 'text-amber-300'
                    : autoCenterFocal
                    ? 'text-cyan-300'
                    : 'text-zinc-400'
                }`}
              >
                {audit.cropMeta.isManual
                  ? `${Math.round(audit.cropMeta.panRatio * 100)}%`
                  : autoCenterFocal
                  ? 'Auto #1'
                  : 'Center'}
              </span>
              {audit.cropMeta.isManual && (
                <button
                  type="button"
                  onClick={() => onResetPan?.(channel.id)}
                  title="Return to auto-centered focal point"
                  className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-cyan-400 hover:text-black text-[8.5px] font-black uppercase text-cyan-200 transition-colors cursor-pointer shrink-0"
                >
                  Auto
                </button>
              )}
            </>
          ) : (
            <span className="text-zinc-500 font-bold uppercase tracking-wider">
              Exact Aspect Fit · Full Frame
            </span>
          )}
        </div>
      )}

      {/* Warning details footer */}
      <div className="px-3 py-2 border-t border-white/10 bg-black/35 text-[10px]">
        {isClear ? (
          <div className="text-emerald-300/90 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Hotspots &amp; ROIs clear native platform UI chrome.</span>
          </div>
        ) : (
          <div className="space-y-1">
            {(audit?.warnings || []).slice(0, large ? 4 : 2).map((w, i) => (
              <div key={i} className="text-rose-300 flex items-start gap-1.5 leading-snug">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-400" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// MAIN STUDIO COMPONENT
// ============================================================================
export default function AdPreflightHeatmapStudio({
  isProUnlocked = false,
  isAdmin = false,
  isSimulatingBuyer = false,
  openLicenseModal,
}) {
  const stageCanvasRef = useRef(null);
  const stageBoxRef = useRef(null);
  const fileInputRef = useRef(null);

  const initialSample = BUILTIN_SAMPLE_CREATIVES[0];
  const [agencyBrand, setAgencyBrand] = useState(() => ({ ...DEFAULT_AGENCY_BRAND }));
  const [activeSampleId, setActiveSampleId] = useState(initialSample.id);
  const [creativeSource, setCreativeSource] = useState(null);
  const [creativeSrcUrl, setCreativeSrcUrl] = useState(initialSample.src);
  const [creativeName, setCreativeName] = useState(initialSample.label);

  const [analysis, setAnalysis] = useState(null);
  const [scanning, setScanning] = useState(true);

  // Scanner controls
  const [viewMode, setViewMode] = useState('thermal'); // 'thermal' | 'spotlight' | 'fixation'
  const [overlayOpacity, setOverlayOpacity] = useState(78);
  const [showFixationMarkers, setShowFixationMarkers] = useState(true);
  const [showRoiOverlay, setShowRoiOverlay] = useState(true);
  const [rois, setRois] = useState(() => DEFAULT_ROIS.map((r) => ({ ...r })));
  const [dragState, setDragState] = useState(null); // { id, type: 'move' | 'resize', startX, startY, orig }

  // 6-Channel Simulator controls
  const [channelLayout, setChannelLayout] = useState('grid'); // 'grid' | 'single'
  const [selectedChannelId, setSelectedChannelId] = useState('reels');
  const [channelHeatmapOn, setChannelHeatmapOn] = useState(true);
  const [channelDeadZonesOn, setChannelDeadZonesOn] = useState(true);
  const [autoCenterFocal, setAutoCenterFocal] = useState(true);
  const [panOverrides, setPanOverrides] = useState({});

  // UI Helpers
  const [assetDrawerOpen, setAssetDrawerOpen] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');
  const [exportStatus, setExportStatus] = useState('');
  const [toast, setToast] = useState('');

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3200);
  }, []);

  // Load real, clean, unbranded V10 luxury horology photograph on initial mount
  useEffect(() => {
    let cancelled = false;
    loadImageCorsSafe(initialSample.src)
      .then((img) => {
        if (!cancelled) {
          setCreativeSource(img);
          setCreativeSrcUrl(initialSample.src);
          setCreativeName(initialSample.label);
        }
      })
      .catch(() => {
        if (!cancelled) setScanning(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialSample.src, initialSample.label]);

  // Cleanup shared saliency worker on unmount
  useEffect(() => () => disposeSaliencyWorker(), []);

  // Run Web Worker Perceptual Saliency Scan whenever creative changes
  useEffect(() => {
    if (!creativeSource) return undefined;
    let cancelled = false;
    analyzeCreativeImage(creativeSource, 220)
      .then((res) => {
        if (!cancelled) {
          setAnalysis(res);
          setScanning(false);
        }
      })
      .catch(() => {
        if (!cancelled) setScanning(false);
      });
    return () => {
      cancelled = true;
    };
  }, [creativeSource]);

  // Render interactive main stage canvas whenever creative/analysis/viewMode/opacity changes
  useEffect(() => {
    const canvas = stageCanvasRef.current;
    if (!canvas || !creativeSource) return;
    const srcW = creativeSource.naturalWidth || creativeSource.width || 1600;
    const srcH = creativeSource.naturalHeight || creativeSource.height || 1000;
    const maxW = 1280;
    const scale = Math.min(1, maxW / Math.max(srcW, srcH));
    renderVisualScanCanvas(canvas, creativeSource, analysis, {
      mode: viewMode,
      opacity: overlayOpacity / 100,
      showFixationMarkers,
      targetW: Math.round(srcW * scale),
      targetH: Math.round(srcH * scale),
    });
  }, [creativeSource, analysis, viewMode, overlayOpacity, showFixationMarkers]);

  // Derived ROI Attention metrics, Print DPI specs, and 6-Channel collision audits
  const roiMetrics = useMemo(() => computeRoiAttention(analysis, rois), [analysis, rois]);

  const printSpecs = useMemo(() => {
    const w = creativeSource?.naturalWidth || creativeSource?.width || 1600;
    const h = creativeSource?.naturalHeight || creativeSource?.height || 1000;
    return computePrintSpecs(w, h);
  }, [creativeSource]);

  const cropOptions = useMemo(
    () => ({ autoCenterFocal, panOverrides }),
    [autoCenterFocal, panOverrides]
  );

  const channelAudits = useMemo(
    () => PREFLIGHT_CHANNELS.map((ch) => evaluateChannelCollisions(analysis, rois, ch, cropOptions)),
    [analysis, rois, cropOptions]
  );

  const handleChannelPanChange = useCallback((channelId, ratio) => {
    setPanOverrides((prev) => ({ ...prev, [channelId]: ratio }));
  }, []);

  const handleChannelPanReset = useCallback((channelId) => {
    setPanOverrides((prev) => {
      const next = { ...prev };
      delete next[channelId];
      return next;
    });
  }, []);

  const clearChannelCount = useMemo(
    () => channelAudits.filter((c) => c.status === 'CLEAR').length,
    [channelAudits]
  );

  // Loaders (File Upload, Clipboard Paste, Preset URL, Asset Library)
  const loadFromFile = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) {
      notify('Please drop or paste a valid PNG, JPG, or WebP image.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        setScanning(true);
        const img = await loadImageCorsSafe(reader.result);
        setCreativeSource(img);
        setCreativeSrcUrl('');
        setCreativeName(file.name || 'Uploaded Ad Creative');
        setActiveSampleId('custom');
        setPanOverrides({});
        notify(`Scanned "${file.name || 'Creative'}" in real time.`);
      } catch {
        setScanning(false);
        notify('Could not decode uploaded image.');
      }
    };
    reader.readAsDataURL(file);
  }, [notify]);

  const loadSampleCreative = useCallback(async (sample) => {
    setActiveSampleId(sample.id);
    try {
      setScanning(true);
      const img = await loadImageCorsSafe(sample.src);
      setCreativeSource(img);
      setCreativeSrcUrl(sample.src);
      setCreativeName(sample.label);
      setPanOverrides({});
    } catch {
      setScanning(false);
      notify('Could not load sample image.');
    }
  }, [notify]);

  const handleSelectAssetItem = useCallback(async (item) => {
    if (!item?.src) return;
    try {
      setScanning(true);
      const img = await loadImageCorsSafe(item.src);
      setCreativeSource(img);
      setCreativeSrcUrl(item.src);
      setCreativeName(item.label || item.bundle || 'V10 Archive Scene');
      setActiveSampleId('v10-asset');
      setPanOverrides({});
      setAssetDrawerOpen(false);
      notify(`Loaded "${item.label}" into Eye-Tracking Scanner.`);
    } catch {
      setScanning(false);
      notify('Image failed CORS readback. Try another local or Cloudinary scene.');
    }
  }, [notify]);

  // Global Clipboard Paste (Ctrl+V) support
  useEffect(() => {
    const onPaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            e.preventDefault();
            loadFromFile(blob);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [loadFromFile]);

  // Pointer-based Drag & Resize for Interactive ROI Boxes
  const startRoiDrag = (e, roi, type) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = stageBoxRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    setDragState({
      id: roi.id,
      type,
      startX: e.clientX,
      startY: e.clientY,
      boxW: rect.width,
      boxH: rect.height,
      orig: { x: roi.x, y: roi.y, w: roi.w, h: roi.h },
    });
  };

  useEffect(() => {
    if (!dragState) return undefined;
    const onMove = (e) => {
      const dx = (e.clientX - dragState.startX) / dragState.boxW;
      const dy = (e.clientY - dragState.startY) / dragState.boxH;
      setRois((prev) =>
        prev.map((r) => {
          if (r.id !== dragState.id) return r;
          if (dragState.type === 'move') {
            const nx = Math.max(0.01, Math.min(0.99 - dragState.orig.w, dragState.orig.x + dx));
            const ny = Math.max(0.01, Math.min(0.99 - dragState.orig.h, dragState.orig.y + dy));
            return { ...r, x: Number(nx.toFixed(3)), y: Number(ny.toFixed(3)) };
          }
          const nw = Math.max(0.08, Math.min(0.99 - dragState.orig.x, dragState.orig.w + dx));
          const nh = Math.max(0.06, Math.min(0.99 - dragState.orig.y, dragState.orig.h + dy));
          return { ...r, w: Number(nw.toFixed(3)), h: Number(nh.toFixed(3)) };
        })
      );
    };
    const onUp = () => setDragState(null);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [dragState]);

  const handleAutoSnapRois = () => {
    if (!analysis) return;
    const snapped = autoSnapRoisToHotspots(analysis, rois, cropOptions);
    setRois(snapped);
    setShowRoiOverlay(true);
    const snappedClear = PREFLIGHT_CHANNELS.filter(
      (ch) => evaluateChannelCollisions(analysis, snapped, ch, cropOptions).status === 'CLEAR'
    ).length;
    notify(`Smart-snapped all 4 ROI boxes into non-colliding safe zones (${snappedClear}/6 channels clear).`);
  };

  const handleResetRois = () => {
    setRois(DEFAULT_ROIS.map((r) => ({ ...r })));
    setShowRoiOverlay(true);
    notify('Reset all 4 ROI boxes to default layout.');
  };

  const toggleRoiEnabled = (id) => {
    setRois((prev) => prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  };

  const copyValue = (key, value) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((cur) => (cur === key ? '' : cur)), 1600);
  };

  // Export Handlers (Pro-gated when in Buyer / Test Buyer View so paywall modal triggers in 1 click)
  const handleExport4KBoard = async () => {
    if (!isProUnlocked) {
      openLicenseModal?.();
      return;
    }
    if (!analysis || !creativeSource) return;
    setExportStatus('Rendering 4K Diagnostic Board (3840×2160)…');
    try {
      const boardCanvas = await render4KDiagnosticBoardCanvas({
        imageSource: creativeSource,
        analysis,
        roiMetrics,
        channelAudits,
        printSpecs,
        agencyBrand,
        creativeName,
        isProUnlocked,
      });
      const blob = await new Promise((resolve) => boardCanvas.toBlob(resolve, 'image/png', 0.95));
      const slug = creativeName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'creative';
      triggerDownload(blob, `V10_PreFlight_4K_Board_${slug}.png`);
      notify('Exported 4K Pre-Flight Diagnostic Board (3840×2160 PNG).');
    } catch {
      notify('4K Board export failed.');
    } finally {
      setExportStatus('');
    }
  };

  const handleExportAuditPdf = async () => {
    if (!isProUnlocked) {
      openLicenseModal?.();
      return;
    }
    if (!analysis || !creativeSource) return;
    setExportStatus('Building Executive Pre-Flight Audit PDF…');
    try {
      const blob = await exportExecutiveAuditPdf({
        imageSource: creativeSource,
        analysis,
        roiMetrics,
        channelAudits,
        printSpecs,
        agencyBrand,
        creativeName,
        isProUnlocked,
      });
      const slug = creativeName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'creative';
      triggerDownload(blob, `V10_Executive_PreFlight_Audit_${slug}.pdf`);
      notify('Exported Executive Pre-Flight Audit Vector PDF.');
    } catch {
      notify('PDF export failed.');
    } finally {
      setExportStatus('');
    }
  };

  const handleExportCampaignZip = async () => {
    if (!isProUnlocked) {
      openLicenseModal?.();
      return;
    }
    if (!analysis || !creativeSource) return;
    setExportStatus('Packaging 6-Channel Campaign ZIP…');
    try {
      const blob = await exportMultiChannelCampaignZip({
        imageSource: creativeSource,
        analysis,
        roiMetrics,
        channelAudits,
        printSpecs,
        agencyBrand,
        creativeName,
        isProUnlocked,
        cropOptions,
        onProgress: (step, total, label) => setExportStatus(`[${step}/${total}] ${label}`),
      });
      const slug = creativeName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'creative';
      triggerDownload(blob, `V10_MultiChannel_PreFlight_Pack_${slug}.zip`);
      notify('Exported 6-Channel Campaign ZIP + 4K Heatmap + Technical Report.');
    } catch {
      notify('ZIP export failed.');
    } finally {
      setExportStatus('');
    }
  };

  const selectedChannel = PREFLIGHT_CHANNELS.find((c) => c.id === selectedChannelId) || PREFLIGHT_CHANNELS[0];
  const selectedChannelAudit = channelAudits.find((a) => a.channelId === selectedChannel.id) || channelAudits[0];
  const tacWarningCount = (analysis?.palette || []).filter((s) => s.tacWarning).length;

  const clutterBadgeClass =
    analysis?.clutterIndex === 'Focused'
      ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-300'
      : analysis?.clutterIndex === 'Balanced'
      ? 'bg-amber-500/15 border-amber-400/45 text-amber-300'
      : 'bg-rose-500/15 border-rose-400/45 text-rose-300';

  return (
    <div className="w-full max-w-[1620px] mx-auto px-3 sm:px-5 py-4 space-y-5">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[120] px-4 py-2.5 rounded-xl bg-[#0e1524] border border-cyan-400/50 text-xs font-bold text-cyan-100 shadow-2xl flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* White-Label Agency Header Bar */}
      <WhiteLabelAgencyBar
        brand={agencyBrand}
        onChange={setAgencyBrand}
        isProUnlocked={isProUnlocked}
        isAdmin={isAdmin}
        openLicenseModal={openLicenseModal}
      />

      {/* Top Creative Input & Export Toolbar */}
      <section className="rounded-2xl border border-white/10 bg-[#0d111b]/95 p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) loadFromFile(f);
                e.target.value = '';
              }}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-lg"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Ad Creative</span>
            </button>

            <button
              type="button"
              onClick={() => setAssetDrawerOpen((v) => !v)}
              className={`px-3 py-2 rounded-xl border text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors ${
                assetDrawerOpen
                  ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                  : 'bg-white/5 hover:bg-white/10 border-white/15 text-zinc-200'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
              <span>V10 Asset Library</span>
            </button>

            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.03] border border-white/10 text-[10.5px] text-zinc-400">
              <ClipboardPaste className="w-3.5 h-3.5 text-amber-400" />
              <span>Drag &amp; Drop or <strong className="text-zinc-200">Ctrl+V</strong> paste screenshot</span>
            </div>

            {creativeSrcUrl && <V10StockMasterBadge src={creativeSrcUrl} compact />}
          </div>

          {/* Primary 3 Exporters */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="preflight-export-4k-btn"
              disabled={(isProUnlocked && !analysis) || Boolean(exportStatus)}
              onClick={handleExport4KBoard}
              title={isProUnlocked ? 'Export 3840×2160 4K Pre-Flight Diagnostic Board PNG' : 'Unlock Studio Pro / White-Label to export 4K Board PNG'}
              className="px-3 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-400 hover:text-black border border-cyan-400/45 text-cyan-200 text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              {isProUnlocked ? <Download className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              <span>4K Board PNG</span>
            </button>

            <button
              type="button"
              data-testid="preflight-export-pdf-btn"
              disabled={(isProUnlocked && !analysis) || Boolean(exportStatus)}
              onClick={handleExportAuditPdf}
              title={isProUnlocked ? 'Export Executive Pre-Flight Audit Vector PDF' : 'Unlock Studio Pro / White-Label to export Audit PDF'}
              className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-400 hover:text-black border border-amber-400/45 text-amber-200 text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              {isProUnlocked ? <FileText className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              <span>Audit PDF</span>
            </button>

            <button
              type="button"
              data-testid="preflight-export-zip-btn"
              disabled={(isProUnlocked && !analysis) || Boolean(exportStatus)}
              onClick={handleExportCampaignZip}
              title={isProUnlocked ? 'Export 6-Channel Campaign ZIP + 4K Heatmap + Report' : 'Unlock Studio Pro / White-Label to export 6-Channel ZIP'}
              className="px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-400 hover:text-black border border-emerald-400/45 text-emerald-200 text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              {isProUnlocked ? <FolderArchive className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              <span>6-Channel ZIP</span>
            </button>
          </div>
        </div>

        {exportStatus && (
          <div className="px-3 py-2 rounded-xl bg-cyan-500/10 border border-cyan-400/35 text-xs font-bold text-cyan-200 flex items-center gap-2">
            <Activity className="w-4 h-4 animate-spin text-cyan-400" />
            <span>{exportStatus}</span>
          </div>
        )}

        {/* Instant Sample Switcher Strip */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/10">
          <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mr-1">
            Instant Test Creatives:
          </span>
          {BUILTIN_SAMPLE_CREATIVES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => loadSampleCreative(sample)}
              className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold border transition-colors cursor-pointer ${
                activeSampleId === sample.id
                  ? 'bg-amber-400 text-black border-amber-300'
                  : 'bg-white/[0.04] hover:bg-white/10 text-zinc-300 border-white/10'
              }`}
            >
              {sample.label}
            </button>
          ))}
        </div>

        {/* Collapsible V10 Asset Library Picker */}
        {assetDrawerOpen && (
          <div className="pt-3 border-t border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-black uppercase tracking-wider text-cyan-300">
                Select any verified V10 /stock or Vault scene for instant Eye-Tracking Pre-Flight
              </span>
              <button
                type="button"
                onClick={() => setAssetDrawerOpen(false)}
                className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <V10AssetPicker
              title={`V10 Asset Archive (${V10_TOTAL_IMAGES.toLocaleString()}+ Verified Scenes)`}
              selectedSrc={creativeSrcUrl}
              onSelect={handleSelectAssetItem}
              columns={6}
              pageSize={24}
              compact
            />
          </div>
        )}
      </section>

      {/* ==================================================================== */}
      {/* SECTION 1: WEB WORKER 3-SECOND VISUAL ATTENTION & EYE-TRACKING LAB   */}
      {/* ==================================================================== */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left 8 Cols: Interactive Eye-Tracking Stage */}
        <div className="xl:col-span-8 rounded-2xl border border-white/10 bg-[#0c1019] overflow-hidden flex flex-col">
          {/* Stage Controls Header */}
          <div className="p-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-white/[0.02]">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setViewMode('thermal')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 border cursor-pointer transition-colors ${
                  viewMode === 'thermal'
                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-black border-amber-300'
                    : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Thermal Heatmap</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('spotlight')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 border cursor-pointer transition-colors ${
                  viewMode === 'spotlight'
                    ? 'bg-gradient-to-r from-cyan-400 to-sky-500 text-black border-cyan-300'
                    : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
                }`}
              >
                <ScanEye className="w-3.5 h-3.5" />
                <span>3s Gaze Spotlight</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('fixation')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 border cursor-pointer transition-colors ${
                  viewMode === 'fixation'
                    ? 'bg-gradient-to-r from-violet-400 to-fuchsia-500 text-black border-violet-300'
                    : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
                }`}
              >
                <Target className="w-3.5 h-3.5" />
                <span>Fixation Path (#1→#4)</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-[10.5px] font-bold text-zinc-300">
                <Sliders className="w-3.5 h-3.5 text-amber-400" />
                <span>Opacity</span>
                <input
                  type="range"
                  min={15}
                  max={100}
                  value={overlayOpacity}
                  onChange={(e) => setOverlayOpacity(Number(e.target.value))}
                  className="w-24 accent-amber-400 cursor-pointer"
                />
                <span className="font-mono text-amber-300 w-8">{overlayOpacity}%</span>
              </label>

              <button
                type="button"
                onClick={() => setShowFixationMarkers((v) => !v)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase border cursor-pointer ${
                  showFixationMarkers
                    ? 'bg-amber-400/15 border-amber-400/45 text-amber-200'
                    : 'bg-white/5 border-white/10 text-zinc-400'
                }`}
              >
                #1–#4 Pins {showFixationMarkers ? 'ON' : 'OFF'}
              </button>

              <button
                type="button"
                onClick={() => setShowRoiOverlay((v) => !v)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase border cursor-pointer ${
                  showRoiOverlay
                    ? 'bg-cyan-400/15 border-cyan-400/45 text-cyan-200'
                    : 'bg-white/5 border-white/10 text-zinc-400'
                }`}
              >
                ROI Boxes {showRoiOverlay ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          {/* Interactive Dropzone + Canvas + Draggable/Resizable ROI Boxes */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              const file = e.dataTransfer.files?.[0];
              if (file) loadFromFile(file);
            }}
            className={`relative p-4 sm:p-5 bg-[#06080d] flex items-center justify-center min-h-[380px] sm:min-h-[480px] transition-colors ${
              isDragOver ? 'ring-2 ring-inset ring-cyan-400 bg-cyan-950/20' : ''
            }`}
          >
            {scanning && (
              <div className="absolute top-3 left-3 z-30 px-3 py-1.5 rounded-full bg-black/85 border border-cyan-400/50 text-[10px] font-black uppercase tracking-wider text-cyan-300 flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 animate-spin" />
                <span>Scanning perceptual saliency in Web Worker…</span>
              </div>
            )}

            <div
              ref={stageBoxRef}
              className="relative inline-block max-w-full shadow-[0_25px_70px_rgba(0,0,0,0.85)] rounded-xl overflow-hidden border border-white/15 select-none"
            >
              <canvas
                ref={stageCanvasRef}
                className="block max-w-full max-h-[560px] w-auto h-auto"
              />

              {/* Interactive ROI Boxes */}
              {showRoiOverlay &&
                roiMetrics
                  .filter((r) => r.enabled)
                  .map((roi) => (
                    <div
                      key={roi.id}
                      onPointerDown={(e) => startRoiDrag(e, roi, 'move')}
                      style={{
                        left: `${roi.x * 100}%`,
                        top: `${roi.y * 100}%`,
                        width: `${roi.w * 100}%`,
                        height: `${roi.h * 100}%`,
                        borderColor: roi.color,
                        backgroundColor: `${roi.color}18`,
                      }}
                      className="absolute z-20 border-2 border-dashed rounded-lg cursor-move group transition-shadow hover:shadow-[0_0_20px_rgba(255,255,255,0.18)]"
                    >
                      <div
                        style={{ backgroundColor: '#070a11ee', borderColor: roi.color, color: roi.color }}
                        className="absolute -top-6 left-0 px-2 py-0.5 rounded-md border text-[9.5px] font-black uppercase tracking-wider whitespace-nowrap flex items-center gap-1.5 shadow-lg"
                      >
                        <span>{roi.label}</span>
                        <span className="text-white">{roi.sharePct}%</span>
                        <span
                          className={`px-1 rounded text-[8px] ${
                            roi.status === 'PASS' ? 'bg-emerald-500/25 text-emerald-300' : 'bg-rose-500/25 text-rose-300'
                          }`}
                        >
                          {roi.status}
                        </span>
                      </div>

                      {/* Bottom-right resize handle */}
                      <div
                        onPointerDown={(e) => startRoiDrag(e, roi, 'resize')}
                        title={`Resize ${roi.label} ROI`}
                        style={{ backgroundColor: roi.color }}
                        className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 rounded-sm border border-black cursor-nwse-resize shadow-md"
                      />
                    </div>
                  ))}
            </div>
          </div>

          {/* Bottom Telemetry Strip: Saccade Sequence & Thermal Legend */}
          <div className="px-4 py-3 border-t border-white/10 bg-[#0a0e17] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                3s Gaze Order:
              </span>
              {(analysis?.peaks || []).map((peak) => (
                <span
                  key={peak.rank}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-[10.5px] font-bold text-zinc-200"
                >
                  <span className="text-amber-400 font-black">#{peak.rank}</span>
                  <span className="font-mono text-[10px] text-zinc-400">
                    ({Math.round(peak.x * 100)}%, {Math.round(peak.y * 100)}%)
                  </span>
                  <span className="text-cyan-300 font-mono">{peak.intensity}</span>
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-400">
              <span>Low</span>
              <span className="w-28 h-2.5 rounded-full bg-gradient-to-r from-indigo-900 via-cyan-400 via-emerald-400 via-yellow-400 to-red-500 border border-white/15" />
              <span className="text-rose-300">Peak Gaze</span>
              {analysis && (
                <span className="ml-2 px-2 py-0.5 rounded bg-white/5 border border-white/10 font-mono text-[9.5px] text-cyan-300">
                  {analysis.engineMode} · {analysis.elapsedMs}ms
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Focus Score, Clutter Index & ROI Attention Inspector */}
        <div className="xl:col-span-4 space-y-4">
          {/* KPI Scorecards */}
          <div className="rounded-2xl border border-white/10 bg-[#0c1019] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                  3-Second Attention Telemetry
                </div>
                <div className="text-xs text-zinc-400 mt-0.5 truncate max-w-[260px]">{creativeName}</div>
              </div>
              {analysis && (
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${clutterBadgeClass}`}>
                  {analysis.clutterIndex}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-black/40 border border-white/10 p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Visual Focus Score</div>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-3xl font-black text-white">{analysis?.focusScore ?? '—'}</span>
                  <span className="text-xs font-bold text-zinc-500">/ 100</span>
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 via-cyan-400 to-emerald-400 transition-all duration-500"
                    style={{ width: `${analysis?.focusScore || 0}%` }}
                  />
                </div>
              </div>

              <div className="rounded-xl bg-black/40 border border-white/10 p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Safe-Zone Readiness</div>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className={`text-3xl font-black ${clearChannelCount === 6 ? 'text-emerald-400' : 'text-amber-300'}`}>
                    {clearChannelCount}
                  </span>
                  <span className="text-xs font-bold text-zinc-500">/ 6 Channels</span>
                </div>
                <div className="mt-2 text-[10px] text-zinc-400">
                  {clearChannelCount === 6
                    ? 'Zero UI dead-zone collisions'
                    : `${6 - clearChannelCount} channel(s) need crop adjustment`}
                </div>
              </div>
            </div>
          </div>

          {/* Interactive ROI Attention Boxes Panel */}
          <div className="rounded-2xl border border-white/10 bg-[#0c1019] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-white flex items-center gap-1.5">
                  <Crosshair className="w-4 h-4 text-cyan-400" />
                  <span>ROI Attention Boxes</span>
                </div>
                <div className="text-[10px] text-zinc-400">Drag boxes on canvas or auto-snap to hotspots</div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleAutoSnapRois}
                  className="px-2.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-400 hover:text-black border border-cyan-400/45 text-cyan-200 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Auto-Snap</span>
                </button>
                <button
                  type="button"
                  title="Reset ROI boxes to default layout"
                  onClick={handleResetRois}
                  className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset Boxes</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {roiMetrics.map((roi) => {
                const isPass = roi.status === 'PASS';
                return (
                  <div
                    key={roi.id}
                    className={`rounded-xl border p-2.5 transition-opacity ${
                      roi.enabled
                        ? 'bg-white/[0.03] border-white/10'
                        : 'bg-black/25 border-white/5 opacity-55'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <button
                          type="button"
                          onClick={() => toggleRoiEnabled(roi.id)}
                          title={roi.enabled ? 'Hide ROI box' : 'Show ROI box'}
                          className="p-1 rounded-md bg-white/5 hover:bg-white/10 text-zinc-300 cursor-pointer shrink-0"
                        >
                          {roi.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-zinc-500" />}
                        </button>
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: roi.color }} />
                        <span className="text-xs font-black text-white truncate">{roi.label}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-sm font-black font-mono text-white">{roi.sharePct}%</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border ${
                            isPass
                              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                              : 'bg-rose-500/15 border-rose-400/45 text-rose-300'
                          }`}
                        >
                          {roi.status}
                        </span>
                      </div>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] text-zinc-400">
                      <span className="truncate">{roi.tip}</span>
                      <span className="font-mono text-zinc-500 shrink-0">Peak {roi.peakScore}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SECTION 2: 6-CHANNEL LIVE UI SAFE-ZONE & COLLISION SIMULATOR         */}
      {/* ==================================================================== */}
      <section className="rounded-2xl border border-white/10 bg-[#0c1019] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
          <div>
            <div className="text-[10px] font-black uppercase tracking-[0.18em] text-cyan-400 flex items-center gap-1.5">
              <Monitor className="w-3.5 h-3.5" />
              <span>6-Channel Live UI Safe-Zone &amp; Dead-Zone Collision Simulator</span>
            </div>
            <h2 className="text-base sm:text-lg font-black text-white mt-0.5">
              Verify Hotspots &amp; ROIs Against Real Platform Chrome Before Spending Ad Budget
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-black/50 border border-white/10 p-1">
              <button
                type="button"
                onClick={() => setChannelLayout('grid')}
                className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black uppercase flex items-center gap-1 cursor-pointer ${
                  channelLayout === 'grid' ? 'bg-amber-400 text-black' : 'text-zinc-300 hover:text-white'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                <span>6-Up Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setChannelLayout('single')}
                className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black uppercase flex items-center gap-1 cursor-pointer ${
                  channelLayout === 'single' ? 'bg-amber-400 text-black' : 'text-zinc-300 hover:text-white'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Detail Mode</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setAutoCenterFocal((v) => !v);
                setPanOverrides({});
              }}
              title="Automatically center 9:16, 4:5, 1:1, and 21:9 channel crops on Hotspot #1"
              className={`px-3 py-1.5 rounded-xl text-[10.5px] font-black uppercase border flex items-center gap-1.5 cursor-pointer transition-colors ${
                autoCenterFocal
                  ? 'bg-cyan-500/20 border-cyan-400/55 text-cyan-200'
                  : 'bg-white/5 border-white/10 text-zinc-400'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              <span>Auto-Center Focal Point {autoCenterFocal ? 'ON' : 'OFF'}</span>
            </button>

            {Object.keys(panOverrides).length > 0 && (
              <button
                type="button"
                onClick={() => setPanOverrides({})}
                className="px-2.5 py-1.5 rounded-xl text-[10px] font-black uppercase bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Pans</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setChannelHeatmapOn((v) => !v)}
              className={`px-3 py-1.5 rounded-xl text-[10.5px] font-black uppercase border cursor-pointer ${
                channelHeatmapOn
                  ? 'bg-orange-500/20 border-orange-400/50 text-orange-200'
                  : 'bg-white/5 border-white/10 text-zinc-400'
              }`}
            >
              Heatmap {channelHeatmapOn ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={() => setChannelDeadZonesOn((v) => !v)}
              className={`px-3 py-1.5 rounded-xl text-[10.5px] font-black uppercase border cursor-pointer ${
                channelDeadZonesOn
                  ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                  : 'bg-white/5 border-white/10 text-zinc-400'
              }`}
            >
              Dead-Zones {channelDeadZonesOn ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {channelLayout === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {PREFLIGHT_CHANNELS.map((ch) => {
              const audit = channelAudits.find((a) => a.channelId === ch.id);
              return (
                <ChannelSimulatorCard
                  key={ch.id}
                  channel={ch}
                  imageSource={creativeSource}
                  analysis={analysis}
                  audit={audit}
                  showHeatmap={channelHeatmapOn}
                  showDeadZones={channelDeadZonesOn}
                  autoCenterFocal={autoCenterFocal}
                  onPanChange={handleChannelPanChange}
                  onResetPan={handleChannelPanReset}
                  isSelected={selectedChannelId === ch.id}
                  onSelect={(id) => {
                    setSelectedChannelId(id);
                    setChannelLayout('single');
                  }}
                />
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-4 space-y-2">
              {PREFLIGHT_CHANNELS.map((ch) => {
                const audit = channelAudits.find((a) => a.channelId === ch.id);
                const clear = audit?.status === 'CLEAR';
                const active = ch.id === selectedChannel.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedChannelId(ch.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      active
                        ? 'bg-cyan-500/15 border-cyan-400/60 text-white'
                        : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/10 text-zinc-300'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-black truncate">{ch.name}</div>
                      <div className="text-[10px] text-zinc-400 font-mono">
                        {ch.w}×{ch.h} · {ch.aspectLabel} · {ch.platform}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase shrink-0 ${
                        clear ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {clear ? 'CLEAR' : `${audit?.warnings?.length || 1} WARN`}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-8">
              <ChannelSimulatorCard
                channel={selectedChannel}
                imageSource={creativeSource}
                analysis={analysis}
                audit={selectedChannelAudit}
                showHeatmap={channelHeatmapOn}
                showDeadZones={channelDeadZonesOn}
                autoCenterFocal={autoCenterFocal}
                onPanChange={handleChannelPanChange}
                onResetPan={handleChannelPanReset}
                isSelected
                large
              />
            </div>
          </div>
        )}
      </section>

      {/* ==================================================================== */}
      {/* SECTION 3: PRODUCTION PRE-FLIGHT SPECS (PRINT DPI + BRAND SWATCHES)  */}
      {/* ==================================================================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 5 Cols: Print DPI Telemetry */}
        <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#0c1019] p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-300">
                  <Printer className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-white">
                    Production Print DPI Telemetry
                  </h3>
                  <p className="text-[10.5px] text-zinc-400">
                    Exact physical print limits before sending to press
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-black text-amber-300">
                {printSpecs.mp} MP
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-black/40 border border-white/10 p-3">
                <div className="text-[9.5px] font-bold uppercase tracking-wider text-zinc-500">Pixel Dimensions</div>
                <div className="text-sm font-black text-white font-mono mt-0.5">
                  {printSpecs.width} × {printSpecs.height} px
                </div>
              </div>
              <div className="rounded-xl bg-black/40 border border-white/10 p-3">
                <div className="text-[9.5px] font-bold uppercase tracking-wider text-zinc-500">Aspect Ratio</div>
                <div className="text-sm font-black text-cyan-300 font-mono mt-0.5">
                  {printSpecs.aspectRatio}
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="rounded-xl bg-gradient-to-r from-amber-500/10 to-transparent border border-amber-400/30 p-3.5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                    Max Physical Print @ 300 DPI (Magazine / Fine Art)
                  </div>
                  <div className="text-base font-black text-white mt-0.5">{printSpecs.dpi300.cm}</div>
                </div>
                <div className="text-right font-mono text-xs font-bold text-zinc-300">
                  {printSpecs.dpi300.inches}
                </div>
              </div>

              <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3.5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-wider text-cyan-300">
                    Max Physical Print @ 150 DPI (Posters / OOH Signage)
                  </div>
                  <div className="text-base font-black text-white mt-0.5">{printSpecs.dpi150.cm}</div>
                </div>
                <div className="text-right font-mono text-xs font-bold text-zinc-300">
                  {printSpecs.dpi150.inches}
                </div>
              </div>
            </div>
          </div>

          {/* Clean Upsell to 150MP Ultra Print Vaults */}
          <div className="rounded-xl border border-amber-400/35 bg-gradient-to-r from-[#18130a] to-[#0f141e] p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5" />
                <span>{printSpecs.needsUltraMaster ? 'Need Large-Format Billboard Print Scale?' : '150MP Commercial Print Vaults'}</span>
              </div>
              <p className="text-[10.5px] text-zinc-300 mt-0.5 leading-snug">
                {printSpecs.needsUltraMaster
                  ? `At 300 DPI this asset prints up to ${printSpecs.dpi300.cm}. License true 150MP masters (120+ cm @ 300 DPI) in Stock Vault I.`
                  : 'Explore 100% IP-safe unbranded 150MP Master Print JPG + 4K UHD + WebP campaign vaults.'}
              </p>
            </div>
            <a
              href="/stock"
              target="_blank"
              rel="noopener noreferrer"
              title="Open 150MP Stock Vault I in a new tab without losing your active Pre-Flight scan"
              className="px-3 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-black text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shrink-0 transition-colors"
            >
              <span>150MP Vault →</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Right 7 Cols: Top 6 Extracted Brand Swatches (HEX / RGB / CMYK / TAC) */}
        <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0c1019] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-cyan-300">
                <Palette className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-white">
                  Brand HEX / RGB / CMYK &amp; Ink TAC Inspector
                </h3>
                <p className="text-[10.5px] text-zinc-400">
                  Top 6 extracted dominant swatches · Click any value to copy
                </p>
              </div>
            </div>

            {tacWarningCount > 0 ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/15 border border-rose-400/50 text-rose-300 text-[10px] font-black uppercase tracking-wider">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{tacWarningCount} Swatch &gt;300% CMYK TAC Warning</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-black uppercase tracking-wider">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>All Swatches Press-Safe (≤300% TAC)</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {(analysis?.palette || []).map((sw, idx) => (
              <div
                key={`${sw.hex}-${idx}`}
                className={`rounded-xl border p-3 bg-black/35 flex flex-col gap-2 ${
                  sw.tacWarning ? 'border-rose-500/60' : 'border-white/10'
                }`}
              >
                <div
                  className="h-12 w-full rounded-lg border border-white/15 relative overflow-hidden"
                  style={{ backgroundColor: sw.hex }}
                >
                  <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/75 text-white text-[9.5px] font-black font-mono">
                    {sw.sharePct}%
                  </span>
                </div>

                <div className="space-y-1 text-[10.5px]">
                  <button
                    type="button"
                    onClick={() => copyValue(`hex-${idx}`, sw.hex)}
                    className="w-full flex items-center justify-between px-2 py-1 rounded-md bg-white/[0.04] hover:bg-white/10 text-white font-mono font-black cursor-pointer transition-colors"
                  >
                    <span>HEX {sw.hex}</span>
                    {copiedKey === `hex-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-zinc-400" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => copyValue(`rgb-${idx}`, sw.rgbText)}
                    className="w-full flex items-center justify-between px-2 py-1 rounded-md bg-white/[0.03] hover:bg-white/10 text-zinc-300 font-mono text-[10px] cursor-pointer transition-colors"
                  >
                    <span>RGB {sw.rgb.r}, {sw.rgb.g}, {sw.rgb.b}</span>
                    {copiedKey === `rgb-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-zinc-500" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => copyValue(`cmyk-${idx}`, `cmyk(${sw.cmyk.c}%, ${sw.cmyk.m}%, ${sw.cmyk.y}%, ${sw.cmyk.k}%)`)}
                    className="w-full flex items-center justify-between px-2 py-1 rounded-md bg-white/[0.03] hover:bg-white/10 text-zinc-300 font-mono text-[10px] cursor-pointer transition-colors"
                  >
                    <span>CMYK {sw.cmykText}</span>
                    {copiedKey === `cmyk-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-zinc-500" />}
                  </button>
                </div>

                <div className="flex items-center justify-between text-[9.5px] font-black pt-0.5">
                  <span className="text-zinc-500">INK TAC</span>
                  <span className={sw.tacWarning ? 'text-rose-400 flex items-center gap-1' : 'text-emerald-400'}>
                    {sw.tacWarning && <AlertTriangle className="w-3 h-3" />}
                    {sw.tac}% {sw.tacWarning ? 'OVER 300%' : 'SAFE'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom White-Label / Specimen Status Bar */}
      <footer className="rounded-2xl border border-white/10 bg-[#0c1019] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-zinc-300">
          <Layers className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            {isProUnlocked
              ? 'White-Label Pro Active — All 4K Diagnostic Boards, Audit PDFs, and 6-Channel ZIPs export clean & unwatermarked.'
              : isSimulatingBuyer
              ? 'Test Buyer View Active — Clicking 4K Board PNG, Audit PDF, or 6-Channel ZIP opens the Buyer License & Checkout Paywall Modal.'
              : 'Interactive Preview Mode — Unlock Studio Pro / White-Label to export clean 4K Boards, Audit PDFs, and 6-Channel Campaign ZIPs.'}
          </span>
        </div>
        {!isProUnlocked && (
          <button
            type="button"
            onClick={openLicenseModal}
            className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-400 to-cyan-400 text-black font-black text-[11px] uppercase tracking-wider cursor-pointer hover:brightness-110"
          >
            Unlock Clean White-Label Exports
          </button>
        )}
      </footer>
    </div>
  );
}
