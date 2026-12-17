import React, { useEffect, useMemo, useRef, useState } from 'react';
import { zipSync, strToU8 } from 'fflate';
import {
  Check, Clapperboard, Copy, Download, FileArchive, FileText, Film,
  Pause, Play, Plus, RotateCcw, Trash2, Upload, Video
} from 'lucide-react';
import {
  DEFAULT_AGENCY_BRAND,
  WhiteLabelAgencyBar,
  drawAgencyPdfHeader,
} from '../shared/WhiteLabelAgencyBar';
import { V10AssetPicker, ALL_V10_ASSETS } from '../shared/V10AssetLibrary';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import {
  AI_VIDEO_MODELS,
  ASPECT_RATIOS,
  CAMERA_MOTIONS,
  LENS_PRESETS,
  TARGET_RUNTIMES,
  buildDefaultShots,
  compileMotionPrompts,
  drawAnimaticFrame,
  formatSmpteTimecode,
} from './storyboardEngine';

export default function StoryboardAnimaticStudio({ isProUnlocked, isAdmin, openLicenseModal }) {
  const [brand, setBrand] = useState(DEFAULT_AGENCY_BRAND);
  const [projectTitle, setProjectTitle] = useState('MAISON AURELIA — GENEVA CHRONOGRAPH LAUNCH');
  const [aspectId, setAspectId] = useState('2.39:1');
  const [targetRuntime, setTargetRuntime] = useState(30);
  const [shots, setShots] = useState(() => buildDefaultShots(ALL_V10_ASSETS.slice(0, 12).map((a) => a.src)));
  const [selectedShotId, setSelectedShotId] = useState('shot-1');
  const [activeModel, setActiveModel] = useState('runway');
  const [isPlaying, setIsPlaying] = useState(false);
  const [playhead, setPlayhead] = useState(0);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [copiedKey, setCopiedKey] = useState('');
  const [exportStatus, setExportStatus] = useState('');

  const canvasRef = useRef(null);
  const imageCacheRef = useRef(new Map());
  const [imgTick, setImgTick] = useState(0);
  const uploadShotImgRef = useRef(null);
  const importJsonRef = useRef(null);

  const totalDuration = useMemo(
    () => shots.reduce((sum, sh) => sum + Math.max(1, Number(sh.duration) || 3), 0),
    [shots]
  );

  const selectedShot = useMemo(
    () => shots.find((s) => s.id === selectedShotId) || shots[0],
    [shots, selectedShotId]
  );

  // Preload images for all shots
  useEffect(() => {
    let active = true;
    shots.forEach((sh) => {
      if (!sh.imageSrc || imageCacheRef.current.has(sh.imageSrc)) return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (active) setImgTick((t) => t + 1);
      };
      img.src = sh.imageSrc;
      imageCacheRef.current.set(sh.imageSrc, img);
    });
    return () => { active = false; };
  }, [shots]);

  // Resolve active shot & local normalized time from playhead
  let activePlayback = { shot: shots[0], index: 0, localT: 0 };
  let cursorTime = 0;
  for (let i = 0; i < shots.length; i++) {
    const dur = Math.max(1, Number(shots[i].duration) || 3);
    if (playhead <= cursorTime + dur || i === shots.length - 1) {
      const localT = Math.max(0, Math.min(1, (playhead - cursorTime) / dur));
      activePlayback = { shot: shots[i], index: i, localT };
      break;
    }
    cursorTime += dur;
  }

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
    const img = imageCacheRef.current.get(activeShot.imageSrc) || null;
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
    });
  }, [activeShot, activeShotIndex, activeLocalT, aspectId, playhead, totalDuration, showSubtitles, shots.length, imgTick]);

  const jumpToShot = (shotId) => {
    setSelectedShotId(shotId);
    let cursor = 0;
    for (const sh of shots) {
      if (sh.id === shotId) {
        setPlayhead(cursor + 0.01);
        break;
      }
      cursor += Math.max(1, Number(sh.duration) || 3);
    }
  };

  const updateSelectedShot = (patch) => {
    if (!selectedShot) return;
    setShots((prev) => prev.map((s) => (s.id === selectedShot.id ? { ...s, ...patch } : s)));
  };

  const handleAddShot = () => {
    if (shots.length >= 12) return;
    const nextNum = shots.length + 1;
    const sample = ALL_V10_ASSETS[nextNum % Math.max(1, ALL_V10_ASSETS.length)]?.src || '';
    const newShot = {
      id: `shot-${Date.now()}`,
      title: `Shot ${String(nextNum).padStart(2, '0')} — Luxury Sequence`,
      action: 'Refined editorial lighting gliding over architectural metal and smoked glass surfaces.',
      camera: CAMERA_MOTIONS[nextNum % CAMERA_MOTIONS.length],
      lens: LENS_PRESETS[nextNum % LENS_PRESETS.length],
      duration: 4.5,
      vo: 'Crafted beyond expectation.',
      sfx: 'Warm atmospheric riser',
      imageSrc: sample,
    };
    setShots((prev) => [...prev, newShot]);
    setSelectedShotId(newShot.id);
  };

  const handleDeleteShot = (id) => {
    if (shots.length <= 2) return;
    const next = shots.filter((s) => s.id !== id);
    setShots(next);
    if (selectedShotId === id) setSelectedShotId(next[0].id);
  };

  const handleUploadShotImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateSelectedShot({ imageSrc: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleImportProjectJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (Array.isArray(parsed.shots) && parsed.shots.length >= 2) {
          setShots(parsed.shots.slice(0, 12));
          setSelectedShotId(parsed.shots[0].id);
          if (parsed.projectTitle) setProjectTitle(parsed.projectTitle);
          if (parsed.aspectId) setAspectId(parsed.aspectId);
          if (parsed.targetRuntime) setTargetRuntime(Number(parsed.targetRuntime));
          setExportStatus(`Re-imported ${parsed.shots.length} shots from project JSON.`);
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
  const runtimeAligned = Math.abs(runtimeDelta) <= 0.5;

  const handleExport4KContactSheet = () => {
    if (!isProUnlocked) return openLicenseModal?.();
    const board = document.createElement('canvas');
    board.width = 3840;
    board.height = 2160;
    const ctx = board.getContext('2d');
    const accent = brand.enabled && brand.accentColor ? brand.accentColor : '#D4AF37';

    ctx.fillStyle = '#07090F';
    ctx.fillRect(0, 0, 3840, 2160);
    ctx.fillStyle = '#0D121E';
    ctx.fillRect(0, 0, 3840, 195);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 191, 3840, 4);

    ctx.fillStyle = accent;
    ctx.font = '800 28px Inter, system-ui, sans-serif';
    ctx.fillText((brand.enabled && brand.agencyName ? brand.agencyName : 'V10 DIRECTOR STORYBOARD STUDIO').toUpperCase(), 88, 76);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 50px Inter, system-ui, sans-serif';
    ctx.fillText(projectTitle.toUpperCase(), 88, 144);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#34D399';
    ctx.font = '700 28px monospace';
    ctx.fillText(`${shots.length} SHOTS · ${totalDuration.toFixed(1)}s RUNTIME · ${aspectId}`, 3752, 134);
    ctx.textAlign = 'left';

    const cols = shots.length <= 6 ? 3 : 4;
    const rows = Math.ceil(shots.length / cols);
    const padX = 88;
    const padTop = 245;
    const gapX = 48;
    const gapY = 48;
    const cellW = (3840 - padX * 2 - gapX * (cols - 1)) / cols;
    const cellH = (2160 - padTop - 80 - gapY * (rows - 1)) / rows;

    let cumSec = 0;
    shots.forEach((sh, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = padX + col * (cellW + gapX);
      const y = padTop + row * (cellH + gapY);

      ctx.fillStyle = '#0F1422';
      ctx.fillRect(x, y, cellW, cellH);
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, cellW, cellH);

      const imgH = Math.round(cellH * 0.64);
      const img = imageCacheRef.current.get(sh.imageSrc);
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, cellW, imgH);
        ctx.clip();
        const sc = Math.max(cellW / img.naturalWidth, imgH / img.naturalHeight);
        const dw = img.naturalWidth * sc;
        const dh = img.naturalHeight * sc;
        ctx.drawImage(img, x + (cellW - dw) / 2, y + (imgH - dh) / 2, dw, dh);
        ctx.restore();
      }

      // Shot badge
      ctx.fillStyle = accent;
      ctx.fillRect(x + 18, y + 18, 128, 38);
      ctx.fillStyle = '#07090F';
      ctx.font = '900 22px monospace';
      ctx.fillText(`SHOT ${String(i + 1).padStart(2, '0')}`, x + 32, y + 45);

      ctx.fillStyle = 'rgba(7,9,15,0.85)';
      ctx.fillRect(x + cellW - 210, y + 18, 192, 38);
      ctx.fillStyle = '#34D399';
      ctx.font = '700 20px monospace';
      ctx.fillText(`${formatSmpteTimecode(cumSec)} (${sh.duration}s)`, x + cellW - 198, y + 44);
      cumSec += Number(sh.duration) || 3;

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 26px Inter, system-ui, sans-serif';
      ctx.fillText(sh.title.slice(0, 42), x + 22, y + imgH + 42);
      ctx.fillStyle = accent;
      ctx.font = '700 20px monospace';
      ctx.fillText(`${sh.camera} · ${sh.lens}`, x + 22, y + imgH + 78);
      ctx.fillStyle = '#CBD5E1';
      ctx.font = '600 20px Inter, system-ui, sans-serif';
      ctx.fillText(`VO: "${(sh.vo || '').slice(0, 56)}"`, x + 22, y + imgH + 118);
      ctx.fillStyle = '#94A3B8';
      ctx.fillText(`SFX: ${(sh.sfx || '').slice(0, 56)}`, x + 22, y + imgH + 150);
    });

    board.toBlob((blob) => {
      if (blob) {
        triggerDownload(blob, `V10_4K_Storyboard_ContactSheet.png`);
        setExportStatus('Exported 3840×2160 4K Director Contact Sheet PNG.');
      }
    }, 'image/png');
  };

  const handleExportTreatmentPdf = async () => {
    if (!isProUnlocked) return openLicenseModal?.();
    const pdf = new VectorPdfBuilder({ bgHex: '#ffffff' });
    const logoJpeg = brand.enabled && brand.logoDataUrl ? await imageUrlToPdfJpeg(brand.logoDataUrl, 160, 160) : null;

    const addHeader = () =>
      drawAgencyPdfHeader(pdf, brand, {
        title: "DIRECTOR'S TREATMENT & STORYBOARD",
        subtitle: `${aspectId} · ${shots.length} Shots · ${totalDuration.toFixed(1)}s`,
        docRef: `V10-SB-${Date.now().toString().slice(-6)}`,
        logoJpeg,
        isProUnlocked,
      });

    addHeader();
    pdf.rect(40, 110, 515, 58, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.7 });
    pdf.text('PRODUCTION TITLE', 52, 128, { size: 8, font: 'F2', color: '#64748b' });
    pdf.text(projectTitle, 52, 146, { size: 11.5, font: 'F2', color: '#0f172a' });
    pdf.text(
      `Target Spot: ${targetRuntime}s  |  Actual: ${totalDuration.toFixed(1)}s  |  Aspect: ${aspectId}`,
      52,
      160,
      { size: 8.5, font: 'F1', color: '#475569' }
    );

    let y = 186;
    let cumSec = 0;

    for (let i = 0; i < shots.length; i++) {
      const sh = shots[i];
      if (y > 620) {
        pdf.addPage('#ffffff');
        addHeader();
        y = 114;
      }
      const frameJpeg = sh.imageSrc ? await imageUrlToPdfJpeg(sh.imageSrc, 420, 240, 0.85) : null;
      const prompts = compileMotionPrompts(sh, aspectId);

      pdf.rect(40, y, 515, 168, { fill: '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.7 });
      if (frameJpeg) {
        pdf.addJpegImage(frameJpeg, 50, y + 12, 178, 108);
      }
      pdf.text(`SHOT ${String(i + 1).padStart(2, '0')} - ${sh.title}`, 240, y + 22, { size: 10, font: 'F2', color: '#0f172a' });
      pdf.text(
        `TC ${formatSmpteTimecode(cumSec)} | ${sh.duration}s | ${sh.camera} | ${sh.lens}`,
        240,
        y + 36,
        { size: 8, font: 'F2', color: '#b45309' }
      );
      pdf.paragraph(`Action: ${sh.action}`, 240, y + 52, { size: 8, leading: 11, maxChars: 62, color: '#334155' });
      pdf.text(`VO: "${sh.vo}"`, 240, y + 92, { size: 8, font: 'F2', color: '#0f172a' });
      pdf.text(`SFX: ${sh.sfx}`, 240, y + 106, { size: 7.5, font: 'F1', color: '#475569' });
      pdf.paragraph(`AI Prompt (${activeModel.toUpperCase()}): ${prompts[activeModel]}`, 50, y + 134, {
        size: 7.2,
        leading: 9.5,
        maxChars: 108,
        color: '#475569',
      });

      cumSec += Number(sh.duration) || 3;
      y += 182;
    }

    triggerDownload(pdf.buildBlob(), `V10_Directors_Storyboard_Treatment.pdf`);
    setExportStatus("Exported Director's Treatment & Storyboard Vector PDF.");
  };

  const handleExportProductionZip = async () => {
    if (!isProUnlocked) return openLicenseModal?.();
    const files = {};
    const promptLines = [
      `V10 DIRECTOR'S MOTION-PROMPT PRODUCTION PACK`,
      `Project: ${projectTitle}`,
      `Aspect Ratio: ${aspectId} | Total Runtime: ${totalDuration.toFixed(1)}s (Target: ${targetRuntime}s)`,
      `Generated: ${new Date().toISOString()}`,
      `====================================================================`,
      '',
    ];

    const renderCanvas = document.createElement('canvas');
    renderCanvas.width = 1280;
    renderCanvas.height = 720;
    const rCtx = renderCanvas.getContext('2d');

    let cumSec = 0;
    for (let i = 0; i < shots.length; i++) {
      const sh = shots[i];
      const img = imageCacheRef.current.get(sh.imageSrc) || null;
      drawAnimaticFrame(rCtx, 1280, 720, {
        shot: sh,
        shotIndex: i,
        totalShots: shots.length,
        img,
        t: 0.5,
        aspectId,
        currentTime: cumSec,
        totalDuration,
        showSubtitles: false,
      });
      const dataUrl = renderCanvas.toDataURL('image/png');
      const bin = atob(dataUrl.split(',')[1]);
      const bytes = new Uint8Array(bin.length);
      for (let k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k);
      files[`frames/Shot_${String(i + 1).padStart(2, '0')}_${sh.camera.replace(/\W+/g, '_')}.png`] = bytes;

      const p = compileMotionPrompts(sh, aspectId);
      promptLines.push(`--- SHOT ${String(i + 1).padStart(2, '0')}: ${sh.title} (${sh.duration}s | TC ${formatSmpteTimecode(cumSec)}) ---`);
      promptLines.push(`Camera: ${sh.camera} | Lens: ${sh.lens}`);
      promptLines.push(`VO: ${sh.vo}`);
      promptLines.push(`SFX: ${sh.sfx}`);
      promptLines.push(`[Runway Gen-4]: ${p.runway}`);
      promptLines.push(`[Google Veo]:   ${p.veo}`);
      promptLines.push(`[Kling 4.0]:    ${p.kling}`);
      promptLines.push(`[Luma]:         ${p.luma}`);
      promptLines.push('');
      cumSec += Number(sh.duration) || 3;
    }

    files['Motion_Prompts_All_Models.txt'] = strToU8(promptLines.join('\n'));
    files['V10_Storyboard_Project.json'] = strToU8(
      JSON.stringify({ version: 'V10-SB-1.0', projectTitle, aspectId, targetRuntime, shots }, null, 2)
    );

    const zipped = zipSync(files, { level: 6 });
    triggerDownload(new Blob([zipped], { type: 'application/zip' }), `V10_Storyboard_Production_Pack.zip`);
    setExportStatus(`Exported fflate Production .ZIP (${shots.length} PNG frames + multi-model prompts .txt + project .json).`);
  };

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

        {/* Top Project & Broadcast Runtime Bar */}
        <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 flex flex-wrap items-center justify-between gap-3">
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

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 bg-black/50 p-1 rounded-xl border border-white/10">
              {ASPECT_RATIOS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAspectId(a.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black uppercase cursor-pointer ${
                    aspectId === a.id ? 'bg-amber-400 text-black' : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  {a.id}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 bg-black/50 p-1 rounded-xl border border-white/10">
              {TARGET_RUNTIMES.map((rt) => (
                <button
                  key={rt}
                  type="button"
                  onClick={() => setTargetRuntime(rt)}
                  className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black uppercase cursor-pointer ${
                    targetRuntime === rt ? 'bg-emerald-400 text-black' : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  {rt}s Spot
                </button>
              ))}
            </div>

            <div
              className={`px-3 py-2 rounded-xl border text-[11px] font-mono font-black ${
                runtimeAligned
                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                  : 'bg-amber-500/15 border-amber-400/40 text-amber-300'
              }`}
            >
              {totalDuration.toFixed(1)}s / {targetRuntime}s {runtimeAligned ? '✓ LOCKED' : `(${runtimeDelta > 0 ? '+' : ''}${runtimeDelta}s)`}
            </div>
          </div>
        </div>

        {/* Main 2-Column Workbench */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left 7 Columns: 60FPS Live Animatic Player + Shot Sequence Strip */}
          <div className="xl:col-span-7 space-y-4">
            <div className="rounded-2xl border border-amber-400/30 bg-[#0d111a] overflow-hidden">
              <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 bg-black/35">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-300">
                  <Clapperboard className="w-4 h-4" />
                  <span>60FPS Live Animatic Monitor ({aspectId})</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowSubtitles((v) => !v)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                      showSubtitles ? 'border-emerald-400/50 text-emerald-300 bg-emerald-500/10' : 'border-white/10 text-zinc-400'
                    }`}
                  >
                    VO Subtitles
                  </button>
                  <button
                    type="button"
                    onClick={() => { setPlayhead(0); setIsPlaying(false); }}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-200 cursor-pointer"
                    title="Restart Animatic"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-400 to-amber-300 text-black font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isPlaying ? 'Pause' : 'Play 60FPS Animatic'}</span>
                  </button>
                </div>
              </div>

              <div className="p-3 bg-[#05070b] space-y-2.5">
                <canvas
                  ref={canvasRef}
                  width={960}
                  height={500}
                  className="w-full h-auto rounded-xl border border-white/10"
                />
                <div className="flex items-center gap-3 px-1">
                  <span className="text-[11px] font-mono font-bold text-emerald-300 w-24">
                    {formatSmpteTimecode(playhead)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(1, totalDuration)}
                    step={0.05}
                    value={Math.min(playhead, totalDuration)}
                    onChange={(e) => {
                      setIsPlaying(false);
                      setPlayhead(Number(e.target.value));
                    }}
                    className="flex-1 accent-amber-400"
                  />
                  <span className="text-[11px] font-mono text-zinc-400 w-24 text-right">
                    {formatSmpteTimecode(totalDuration)}
                  </span>
                </div>
              </div>
            </div>

            {/* Shot Sequence Timeline Grid (6-12 Shots) */}
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-1.5">
                  <Film className="w-4 h-4 text-amber-400" />
                  <span>Shot Sequence ({shots.length} / 12 Shots)</span>
                </div>
                <div className="flex items-center gap-2">
                  <input ref={importJsonRef} type="file" accept=".json" onChange={handleImportProjectJson} className="hidden" />
                  <button
                    type="button"
                    onClick={() => importJsonRef.current?.click()}
                    className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-[10px] font-bold text-zinc-200 cursor-pointer"
                  >
                    Import .JSON
                  </button>
                  <button
                    type="button"
                    disabled={shots.length >= 12}
                    onClick={handleAddShot}
                    className="px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 disabled:opacity-40 text-black font-black text-[10px] uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Shot</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {shots.map((sh, idx) => {
                  const isSel = selectedShot?.id === sh.id;
                  const isPlayingNow = activePlayback.shot?.id === sh.id;
                  return (
                    <div
                      key={sh.id}
                      onClick={() => jumpToShot(sh.id)}
                      className={`rounded-xl border overflow-hidden cursor-pointer transition-all ${
                        isSel
                          ? 'border-amber-400 ring-1 ring-amber-400/50 bg-[#151a28]'
                          : isPlayingNow
                          ? 'border-emerald-400/60 bg-[#111724]'
                          : 'border-white/10 bg-black/40 hover:border-white/25'
                      }`}
                    >
                      <div className="relative aspect-video bg-black overflow-hidden">
                        {sh.imageSrc && (
                          <img src={sh.imageSrc} alt={sh.title} className="w-full h-full object-cover" />
                        )}
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/80 text-amber-300 font-mono text-[9px] font-black">
                          #{String(idx + 1).padStart(2, '0')} · {sh.duration}s
                        </span>
                        {shots.length > 2 && (
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); handleDeleteShot(sh.id); }}
                            className="absolute top-1.5 right-1.5 p-1 rounded bg-black/80 hover:bg-rose-500 text-zinc-300 hover:text-white cursor-pointer"
                            title="Remove Shot"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <div className="p-2">
                        <div className="text-[11px] font-bold text-white truncate">{sh.title}</div>
                        <div className="text-[9.5px] font-mono text-emerald-300 truncate">{sh.camera} · {sh.lens}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 5 Columns: Shot Inspector + Multi-Model AI Motion Prompts + Exports */}
          <div className="xl:col-span-5 space-y-4">
            {selectedShot && (
              <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                    Shot Director Inspector
                  </span>
                  <input ref={uploadShotImgRef} type="file" accept="image/*" onChange={handleUploadShotImage} className="hidden" />
                  <button
                    type="button"
                    onClick={() => uploadShotImgRef.current?.click()}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[10px] font-bold text-white flex items-center gap-1 cursor-pointer"
                  >
                    <Upload className="w-3 h-3 text-emerald-400" />
                    <span>Upload Frame</span>
                  </button>
                </div>

                <label className="block">
                  <span className="text-[10px] font-bold uppercase text-zinc-400">Shot Title</span>
                  <input
                    type="text"
                    value={selectedShot.title}
                    onChange={(e) => updateSelectedShot({ title: e.target.value })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white outline-none"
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
                      {CAMERA_MOTIONS.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-[10px] font-bold uppercase text-zinc-400">Optics / Lens</span>
                    <select
                      value={selectedShot.lens}
                      onChange={(e) => updateSelectedShot({ lens: e.target.value })}
                      className="mt-1 w-full px-2 py-1.5 rounded-lg bg-black/60 border border-white/15 text-[11px] font-bold text-white outline-none"
                    >
                      {LENS_PRESETS.map((l) => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-[10px] font-bold uppercase text-zinc-400">Duration (sec)</span>
                    <input
                      type="number"
                      min={1}
                      max={15}
                      step={0.5}
                      value={selectedShot.duration}
                      onChange={(e) => updateSelectedShot({ duration: Math.max(1, Number(e.target.value) || 2) })}
                      className="mt-1 w-full px-2 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs font-mono font-bold text-white outline-none"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-[10px] font-bold uppercase text-zinc-400">Visual Action &amp; Lighting Direction</span>
                  <textarea
                    rows={2}
                    value={selectedShot.action}
                    onChange={(e) => updateSelectedShot({ action: e.target.value })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white outline-none"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <span className="text-[10px] font-bold uppercase text-zinc-400">VO / Subtitle Line</span>
                    <input
                      type="text"
                      value={selectedShot.vo}
                      onChange={(e) => updateSelectedShot({ vo: e.target.value })}
                      className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[10px] font-bold uppercase text-zinc-400">SFX / Score Cue</span>
                    <input
                      type="text"
                      value={selectedShot.sfx}
                      onChange={(e) => updateSelectedShot({ sfx: e.target.value })}
                      className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white outline-none"
                    />
                  </label>
                </div>

                <V10AssetPicker
                  title="Swap Shot Frame from V10 Library"
                  selectedSrc={selectedShot.imageSrc}
                  onSelect={(item) => updateSelectedShot({ imageSrc: item.src })}
                  pageSize={6}
                  columns={3}
                  compact
                />
              </div>
            )}

            {/* Multi-Model AI Motion-Prompt Compiler */}
            <div className="rounded-2xl border border-emerald-400/30 bg-[#0d111a] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <Video className="w-4 h-4" />
                  <span>Auto-Compiled AI Motion Prompts</span>
                </div>
                <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                  Zero-Text / IP-Safe Lock
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {AI_VIDEO_MODELS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveModel(m.id)}
                    className={`py-1.5 rounded-lg text-[10px] font-black uppercase cursor-pointer border ${
                      activeModel === m.id
                        ? 'bg-emerald-400 text-black border-emerald-300'
                        : 'bg-black/50 text-zinc-300 border-white/10'
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>

              <div className="rounded-xl bg-black/60 border border-white/10 p-3 text-[11.5px] font-mono text-zinc-200 leading-relaxed">
                {compiledPrompts[activeModel]}
              </div>

              <button
                type="button"
                onClick={() => copyText(compiledPrompts[activeModel], activeModel)}
                className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-black uppercase tracking-wider text-white flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copiedKey === activeModel ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-amber-300" />}
                <span>{copiedKey === activeModel ? 'Motion Prompt Copied!' : `Copy ${AI_VIDEO_MODELS.find((x) => x.id === activeModel)?.name} Prompt`}</span>
              </button>
            </div>

            {/* Commercial Exports */}
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-2.5">
              <button
                type="button"
                onClick={handleExportTreatmentPdf}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>Export Director&apos;s Treatment &amp; Storyboard PDF</span>
              </button>
              <button
                type="button"
                onClick={handleExport4KContactSheet}
                className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 text-amber-300" />
                <span>Export 4K Contact Sheet PNG (3840×2160)</span>
              </button>
              <button
                type="button"
                onClick={handleExportProductionZip}
                className="w-full py-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-400 text-emerald-200 hover:text-black border border-emerald-400/50 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <FileArchive className="w-4 h-4" />
                <span>Export Production .ZIP (PNGs + Prompts + .JSON)</span>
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
