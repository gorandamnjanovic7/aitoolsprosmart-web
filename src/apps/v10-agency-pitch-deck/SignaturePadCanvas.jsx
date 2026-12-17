import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eraser, PenTool } from 'lucide-react';

/**
 * Retina DPR-scaled HTML5 Canvas 2D e-Signature Pad supporting smooth mouse & touch
 * handwritten strokes with quadratic interpolation. Renders dark fountain ink on clean
 * white signing parchment so exported PNG/JPEG data URLs embed crisply into PDF contracts.
 */
export default function SignaturePadCanvas({
  disabled = false,
  initialDataUrl = '',
  onSignatureChange,
}) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef(null);
  const strokeCountRef = useRef(0);
  const [hasSignature, setHasSignature] = useState(Boolean(initialDataUrl));

  const setupCanvas = useCallback((preserveUrl = '') => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(280, Math.round(rect.width || 520));
    const cssH = Math.max(140, Math.round(rect.height || 160));
    const dpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));

    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cssW, cssH);

    // Subtle signing baseline guide
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(20, cssH - 28);
    ctx.lineTo(cssW - 20, cssH - 28);
    ctx.stroke();
    ctx.setLineDash([]);

    if (preserveUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, cssW, cssH);
      };
      img.src = preserveUrl;
    }
  }, []);

  useEffect(() => {
    setupCanvas(initialDataUrl);
    if (initialDataUrl) {
      strokeCountRef.current = 1;
    }
  }, [initialDataUrl, setupCanvas]);

  const getPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e) => {
    if (disabled) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without pointer capture
    }
    const pt = getPoint(e);
    drawingRef.current = true;
    lastPointRef.current = pt;

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 1.35, 0, Math.PI * 2);
    ctx.fill();
  };

  const handlePointerMove = (e) => {
    if (disabled || !drawingRef.current) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pt = getPoint(e);
    const prev = lastPointRef.current || pt;
    const midX = (prev.x + pt.x) / 2;
    const midY = (prev.y + pt.y) / 2;

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();

    lastPointRef.current = pt;
    strokeCountRef.current += 1;
  };

  const finishStroke = (e) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPointRef.current = null;
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      if (e?.pointerId != null) canvas.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    if (strokeCountRef.current > 0) {
      setHasSignature(true);
      onSignatureChange?.(canvas.toDataURL('image/png'), true);
    }
  };

  const handleClear = () => {
    if (disabled) return;
    strokeCountRef.current = 0;
    setHasSignature(false);
    setupCanvas('');
    onSignatureChange?.('', false);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-black uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
          <PenTool className="w-3.5 h-3.5" />
          <span>Handwritten Electronic Signature Pad</span>
        </span>
        {!disabled && (
          <button
            type="button"
            onClick={handleClear}
            data-testid="v10-signature-clear-btn"
            className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-[10px] font-bold text-zinc-300 hover:text-white flex items-center gap-1 cursor-pointer"
          >
            <Eraser className="w-3 h-3 text-amber-400" />
            <span>Clear</span>
          </button>
        )}
      </div>

      <div className="relative rounded-2xl overflow-hidden border-2 border-amber-400/40 bg-white shadow-inner">
        <canvas
          ref={canvasRef}
          data-testid="v10-signature-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          onPointerLeave={finishStroke}
          className={`w-full h-40 block touch-none select-none ${
            disabled ? 'cursor-not-allowed opacity-90' : 'cursor-crosshair'
          }`}
        />
        {!hasSignature && !initialDataUrl && !disabled && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-semibold tracking-wider uppercase text-slate-400/80">
              Sign here with mouse, trackpad, or touch
            </span>
          </div>
        )}
        <span className="pointer-events-none absolute bottom-2 left-4 text-[10px] font-mono text-slate-400">
          × Authorized Signatory
        </span>
      </div>
    </div>
  );
}
