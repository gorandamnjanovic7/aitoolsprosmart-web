// ============================================================================
// FILE: src/video/V10HeroFrameGrabber.jsx
// 1-Click Hero Frame Grabber & V10 Studio Bridge ($0 Server Cost, 100% Client)
// Modes:
//   1. Collapsible Drop-Your-Own-Video Bar on /video-ads
//   2. Embedded Cinema Modal Bridge Panel (uses modal's active <video> ref)
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera, ChevronDown, ChevronUp, Download, Film, Layers, LayoutGrid,
  Monitor, Pause, Play, ShieldCheck, SkipBack, SkipForward, Sparkles,
  UploadCloud, AlertTriangle, CheckCircle2, Clapperboard, Trash2
} from 'lucide-react';
import { v8Toast } from '../v8Utils';
import {
  captureCleanFrameFromVideo,
  exportCanvasCleanStill,
  formatVideoTimecode,
  saveBridgedHeroToSession,
} from './videoVaultSanitizer';

const BUILTIN_CORS_SAMPLES = [
  { label: 'Swiss Chronograph 4K', url: '/v8_video_16_9/Smart_Watch_16_9.mp4' },
  { label: 'Glass Plaque Motion', url: '/videos/v10-glass-plaque.webm' },
  { label: 'Culinary Cinema', url: '/videos/v10-food-ui.webm' },
];

export function CapturedFrameBridgeActions({
  capturedFrame,
  sourceTitle = 'V10 Video Hero',
  onBeforeNavigate,
  compact = false,
}) {
  const navigate = useNavigate();
  const [exportFormat, setExportFormat] = useState('png');
  const [isExporting, setIsExporting] = useState(false);

  if (!capturedFrame) return null;

  const handleDownloadStill = async (fmt = exportFormat) => {
    setIsExporting(true);
    try {
      const res = await exportCanvasCleanStill(capturedFrame.canvas, fmt, sourceTitle);
      v8Toast?.success?.(`Clean sRGB ${fmt.toUpperCase()} saved (${res.filename})`);
    } catch (err) {
      v8Toast?.error?.(err?.message || 'Unable to export frame.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleBridgeNavigate = (targetRoute, studioLabel) => {
    const saved = saveBridgedHeroToSession(capturedFrame, {
      title: sourceTitle,
      source: '/video-ads',
    });
    if (!saved) {
      v8Toast?.error?.('Browser storage is full. Please clear session tabs and retry.');
      return;
    }
    v8Toast?.success?.(`Bridged clean sRGB frame → ${studioLabel}`);
    if (onBeforeNavigate) onBeforeNavigate();
    window.scrollTo(0, 0);
    navigate(targetRoute);
  };

  return (
    <div
      data-testid="v10-captured-frame-panel"
      className={`rounded-2xl bg-[#070C17] border border-emerald-400/45 shadow-[0_12px_40px_rgba(16,185,129,0.14)] ${
        compact ? 'p-3.5 space-y-3' : 'p-4 sm:p-5 space-y-4'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative w-full sm:w-44 aspect-video rounded-xl overflow-hidden bg-black border border-emerald-400/50 shrink-0">
          <img
            src={capturedFrame.previewDataUrl}
            alt={`Captured frame at ${capturedFrame.timecode}`}
            className="w-full h-full object-contain bg-black"
          />
          <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded bg-black/85 border border-emerald-400/50 text-emerald-300 text-[9px] font-black uppercase">
            {capturedFrame.timecode}
          </span>
        </div>

        <div className="flex-1 min-w-0 text-left space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[9px] font-black uppercase tracking-wider">
              <CheckCircle2 size={11} /> Clean sRGB • 0 EXIF
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/10 text-slate-200 text-[9px] font-mono font-bold">
              {capturedFrame.width}×{capturedFrame.height}px
            </span>
          </div>
          <p className="text-xs font-black text-white truncate">{sourceTitle}</p>
          <p className="text-[11px] text-slate-300 leading-snug">
            100% client-side canvas capture ($0 server cost). Export clean still or launch directly into V10 Enterprise Studios:
          </p>
        </div>
      </div>

      {/* 4 Instant Action Buttons */}
      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4'} gap-2`}>
        {/* 1. Download Clean PNG/WebP Still (0 EXIF) */}
        <div className="flex items-stretch rounded-xl overflow-hidden border border-emerald-400/60 bg-emerald-500/15">
          <button
            type="button"
            disabled={isExporting}
            onClick={() => handleDownloadStill(exportFormat)}
            data-testid="v10-bridge-download-still"
            className="flex-1 px-3 py-2.5 text-left sm:text-center hover:bg-emerald-400 text-emerald-200 hover:text-slate-950 font-black text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Download size={13} />
            <span>Download Clean {exportFormat.toUpperCase()} Still (0 EXIF)</span>
          </button>
          <button
            type="button"
            onClick={() => setExportFormat((f) => (f === 'png' ? 'webp' : 'png'))}
            title="Switch download format between PNG and WebP"
            className="px-2.5 border-l border-emerald-400/40 bg-black/40 hover:bg-emerald-400/30 text-emerald-300 text-[9px] font-black uppercase cursor-pointer"
          >
            {exportFormat === 'png' ? 'PNG⇄WebP' : 'WebP⇄PNG'}
          </button>
        </div>

        {/* 2. Send to 20-Format Ad Engine -> */}
        <button
          type="button"
          onClick={() => handleBridgeNavigate('/apps/ad-campaign-engine', '20-Format Ad Engine')}
          data-testid="v10-bridge-ad-engine"
          className="px-3 py-2.5 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] hover:brightness-110 text-slate-950 font-black text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md transition cursor-pointer"
        >
          <LayoutGrid size={13} />
          <span>Send to 20-Format Ad Engine →</span>
        </button>

        {/* 3. Place on 3D Billboard Mockup -> */}
        <button
          type="button"
          onClick={() => handleBridgeNavigate('/apps/mockup-composer', '3D Billboard Mockup Composer')}
          data-testid="v10-bridge-mockup-composer"
          className="px-3 py-2.5 rounded-xl bg-sky-500/20 hover:bg-sky-400 text-sky-200 hover:text-slate-950 border border-sky-400/60 font-black text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          <Layers size={13} />
          <span>Place on 3D Billboard Mockup →</span>
        </button>

        {/* 4. Open 60FPS Scroll-Website Studio -> */}
        <button
          type="button"
          onClick={() => handleBridgeNavigate('/apps/scroll-engine-studio', '60FPS Scroll-Website Studio')}
          data-testid="v10-bridge-scroll-studio"
          className="px-3 py-2.5 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-400 text-fuchsia-200 hover:text-slate-950 border border-fuchsia-400/60 font-black text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          <Sparkles size={13} />
          <span>Open 60FPS Scroll-Website Studio →</span>
        </button>
      </div>
    </div>
  );
}

/**
 * Collapsible Zero-Server Local Video Drop & Frame Grabber Bar for /video-ads
 */
export default function V10HeroFrameGrabberBar({ defaultOpen = false }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [videoSrc, setVideoSrc] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [isLocalBlob, setIsLocalBlob] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [nativeRes, setNativeRes] = useState('');
  const [capturedFrame, setCapturedFrame] = useState(null);
  const [captureError, setCaptureError] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const videoRef = useRef(null);
  const fileInputRef = useRef(null);
  const activeObjectUrlRef = useRef('');

  useEffect(() => {
    return () => {
      if (activeObjectUrlRef.current) {
        URL.revokeObjectURL(activeObjectUrlRef.current);
      }
    };
  }, []);

  const loadLocalFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('video/') && !/\.(mp4|webm|mov|m4v)$/i.test(file.name)) {
      v8Toast?.error?.('Please select an .MP4, .WEBM, or .MOV video file.');
      return;
    }
    if (activeObjectUrlRef.current) {
      URL.revokeObjectURL(activeObjectUrlRef.current);
    }
    const objUrl = URL.createObjectURL(file);
    activeObjectUrlRef.current = objUrl;
    setVideoSrc(objUrl);
    setVideoTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
    setIsLocalBlob(true);
    setCapturedFrame(null);
    setCaptureError('');
    setCurrentTime(0);
    setDuration(0);
    setIsOpen(true);
  };

  const loadSampleVideo = (sample) => {
    if (activeObjectUrlRef.current) {
      URL.revokeObjectURL(activeObjectUrlRef.current);
      activeObjectUrlRef.current = '';
    }
    setVideoSrc(sample.url);
    setVideoTitle(sample.label);
    setIsLocalBlob(false);
    setCapturedFrame(null);
    setCaptureError('');
    setCurrentTime(0);
    setDuration(0);
    setIsOpen(true);
  };

  const clearVideo = () => {
    if (activeObjectUrlRef.current) {
      URL.revokeObjectURL(activeObjectUrlRef.current);
      activeObjectUrlRef.current = '';
    }
    setVideoSrc('');
    setVideoTitle('');
    setIsLocalBlob(false);
    setCapturedFrame(null);
    setCaptureError('');
    setDuration(0);
    setCurrentTime(0);
    setNativeRes('');
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  };

  const stepFrame = (deltaSeconds) => {
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    const next = Math.max(0, Math.min(v.duration || 0, (v.currentTime || 0) + deltaSeconds));
    v.currentTime = next;
    setCurrentTime(next);
  };

  const handleCapture = () => {
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    const res = captureCleanFrameFromVideo(v);
    if (!res.ok) {
      setCaptureError(res.message);
      v8Toast?.error?.(res.message);
      return;
    }
    setCaptureError('');
    setCapturedFrame(res);
    v8Toast?.success?.(`Captured clean sRGB frame (${res.width}×${res.height} · 0 EXIF)`);
  };

  return (
    <div
      id="v10-hero-frame-grabber-bar"
      className="scroll-mt-36 rounded-3xl bg-gradient-to-r from-[#0C1529] via-[#101B32] to-[#17112B] border-2 border-[#C5A059]/60 shadow-[0_18px_55px_rgba(0,0,0,0.65)] overflow-hidden"
    >
      {/* Collapsible Header Toggle */}
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        data-testid="v10-frame-grabber-toggle"
        className="w-full px-5 sm:px-7 py-4 sm:py-5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition cursor-pointer"
      >
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#C5A059] via-[#F3E5AB] to-[#C5A059] text-slate-950 flex items-center justify-center shrink-0 shadow-[0_0_24px_rgba(243,229,171,0.35)]">
            <Camera size={21} strokeWidth={2.5} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[9px] font-black uppercase tracking-widest">
                1-Click Studio Bridge • $0 Client-Side
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-[#F3E5AB] text-[9px] font-black uppercase tracking-wider">
                Clean sRGB • 0 EXIF
              </span>
            </div>
            <h2 className="text-sm sm:text-base font-black uppercase tracking-wide text-white mt-1 leading-snug">
              Drop Your Own Commercial Video (.MP4 / .WEBM) → Extract 4K Still &amp; Launch 18 Ad Formats
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-start md:self-center">
          <span className="px-3.5 py-2 rounded-xl bg-[#C5A059]/20 border border-[#F3E5AB]/50 text-[#F3E5AB] text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5">
            {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            <span>{isOpen ? 'Collapse Bridge' : 'Open Frame Grabber'}</span>
          </span>
        </div>
      </button>

      {/* Collapsible Workspace Body */}
      {isOpen && (
        <div className="px-5 sm:px-7 pb-6 pt-2 border-t border-white/10 space-y-5 text-left">
          <input
            ref={fileInputRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime,video/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) loadLocalFile(f);
              e.target.value = '';
            }}
            className="hidden"
          />

          {!videoSrc ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                const f = e.dataTransfer?.files?.[0];
                if (f) loadLocalFile(f);
              }}
              className={`rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-all ${
                dragActive
                  ? 'border-emerald-400 bg-emerald-500/15'
                  : 'border-[#C5A059]/55 bg-[#070B14]/90 hover:border-[#F3E5AB]'
              }`}
            >
              <div className="max-w-2xl mx-auto space-y-4">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[#C5A059]/15 border border-[#F3E5AB]/45 text-[#F3E5AB] flex items-center justify-center">
                  <UploadCloud size={28} />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base sm:text-lg font-black uppercase text-white">
                    Drop Any Local .MP4 / .WEBM Commercial Here (Zero Upload • Instant Local Playback)
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Runs 100% locally in your browser via <code className="text-emerald-300">URL.createObjectURL</code>. Scrub to the exact money frame, extract a clean sRGB 0-EXIF still, and bridge directly to the 20-Format Ad Engine or 3D Billboard Mockup Composer.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    data-testid="v10-local-video-upload-btn"
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] text-slate-950 font-black text-xs uppercase tracking-widest flex items-center gap-2 shadow-lg cursor-pointer"
                  >
                    <UploadCloud size={15} />
                    <span>Select Local .MP4 / .WEBM File</span>
                  </button>

                  {BUILTIN_CORS_SAMPLES.map((sample) => (
                    <button
                      key={sample.url}
                      type="button"
                      onClick={() => loadSampleVideo(sample)}
                      data-testid={`v10-sample-video-${sample.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                      className="px-3.5 py-3 rounded-xl bg-white/5 hover:bg-sky-400/20 text-sky-200 border border-sky-400/35 font-black text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Clapperboard size={13} />
                      <span>Try: {sample.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#050811] border border-white/15 overflow-hidden">
                <div className="px-4 py-2.5 bg-[#0A1020] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Film size={14} className="text-[#F3E5AB] shrink-0" />
                    <span className="text-xs font-black uppercase text-white truncate">{videoTitle}</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-black uppercase shrink-0">
                      {isLocalBlob ? 'Local Private File' : 'V10 CORS Master'}
                    </span>
                    {nativeRes && (
                      <span className="px-2 py-0.5 rounded bg-white/10 text-slate-200 text-[9px] font-mono shrink-0">
                        {nativeRes}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-[#C5A059] text-white hover:text-slate-950 text-[10px] font-black uppercase cursor-pointer"
                    >
                      Load Another Video
                    </button>
                    <button
                      type="button"
                      onClick={clearVideo}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white text-[10px] font-black uppercase flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 size={11} /> Clear
                    </button>
                  </div>
                </div>

                <div className="relative bg-black flex items-center justify-center max-h-[420px]">
                  <video
                    ref={videoRef}
                    src={videoSrc}
                    crossOrigin="anonymous"
                    muted
                    playsInline
                    preload="metadata"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onLoadedMetadata={(e) => {
                      const v = e.currentTarget;
                      setDuration(v.duration || 0);
                      if (v.videoWidth && v.videoHeight) {
                        setNativeRes(`${v.videoWidth}×${v.videoHeight}`);
                      }
                    }}
                    onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
                    className="w-full max-h-[380px] object-contain bg-black"
                  />
                </div>

                {/* Frame-Accurate Scrubber & Capture Controls */}
                <div className="p-4 bg-[#080D19] border-t border-white/10 space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={togglePlay}
                      className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[10px] font-black uppercase flex items-center gap-1.5 cursor-pointer"
                    >
                      {isPlaying ? <Pause size={13} /> : <Play size={13} />}
                      <span>{isPlaying ? 'Pause' : 'Play'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => stepFrame(-1 / 30)}
                      title="Step back 1 frame"
                      className="px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-slate-200 text-[10px] font-black uppercase flex items-center gap-1 cursor-pointer"
                    >
                      <SkipBack size={12} /> -1F
                    </button>

                    <button
                      type="button"
                      onClick={() => stepFrame(1 / 30)}
                      title="Step forward 1 frame"
                      className="px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-slate-200 text-[10px] font-black uppercase flex items-center gap-1 cursor-pointer"
                    >
                      +1F <SkipForward size={12} />
                    </button>

                    <div className="flex-1 min-w-[180px] flex items-center gap-3">
                      <input
                        type="range"
                        min={0}
                        max={duration || 1}
                        step={0.01}
                        value={Math.min(currentTime, duration || 1)}
                        onChange={(e) => {
                          const next = Number(e.target.value);
                          if (videoRef.current) {
                            videoRef.current.pause();
                            videoRef.current.currentTime = next;
                          }
                          setCurrentTime(next);
                        }}
                        aria-label="Frame scrubber timeline"
                        className="w-full accent-[#F3E5AB] cursor-pointer"
                      />
                      <span className="font-mono text-[11px] font-bold text-[#F3E5AB] shrink-0">
                        {formatVideoTimecode(currentTime)} / {formatVideoTimecode(duration)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleCapture}
                      data-testid="v10-capture-clean-frame-btn"
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 hover:brightness-110 text-slate-950 font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_24px_rgba(16,185,129,0.35)] cursor-pointer shrink-0"
                    >
                      <Camera size={14} />
                      <span>Capture Clean sRGB Frame (0 EXIF)</span>
                    </button>
                  </div>
                </div>
              </div>

              {captureError && (
                <div className="rounded-xl bg-amber-500/15 border border-amber-400/50 p-3.5 flex items-start gap-2.5 text-xs text-amber-100">
                  <AlertTriangle size={16} className="text-amber-300 shrink-0 mt-0.5" />
                  <span>{captureError}</span>
                </div>
              )}

              {capturedFrame && (
                <CapturedFrameBridgeActions
                  capturedFrame={capturedFrame}
                  sourceTitle={videoTitle || 'V10 Video Hero'}
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
