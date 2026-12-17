import React, { useEffect, useMemo, useRef, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import {
  Check, CheckCircle2, Copy, Download, Eye, FileText, Link2, Lock,
  MapPin, PenTool, Search, Share2, Trash2, Upload
} from 'lucide-react';
import { db } from '../../firebase';
import {
  DEFAULT_AGENCY_BRAND,
  WhiteLabelAgencyBar,
  drawAgencyPdfHeader,
} from '../shared/WhiteLabelAgencyBar';
import { V10AssetPicker, ALL_V10_ASSETS } from '../shared/V10AssetLibrary';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';

const PIN_CATEGORIES = ['Color / Grade', 'Typography', 'Retouch', 'Layout', 'Compliance'];
const PIN_PRIORITIES = ['Critical', 'High', 'Normal'];
const PIN_STATUSES = ['Open', 'Resolved', 'Approved'];

const STORAGE_KEY_PREFIX = 'v10_client_proof_room_';

function makeCode(prefix) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return `${prefix}-${out}`;
}

function encodeCompactSnapshot(obj) {
  try {
    const json = JSON.stringify(obj);
    return btoa(unescape(encodeURIComponent(json)));
  } catch {
    return '';
  }
}

function decodeCompactSnapshot(str) {
  try {
    const json = decodeURIComponent(escape(atob(str)));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export default function ClientProofingRoomStudio({
  isProUnlocked,
  isAdmin,
  openLicenseModal,
  proofIdFromUrl = '',
}) {
  const defaultMasterA = ALL_V10_ASSETS[0]?.src || '/og/og-mockup-composer.jpg';
  const defaultMasterB = ALL_V10_ASSETS[1]?.src || '/og/og-brand-book-studio.jpg';

  const [brand, setBrand] = useState(DEFAULT_AGENCY_BRAND);
  const [projectTitle, setProjectTitle] = useState('AURELIA AUTUMN HERO — PRINT & DOOH MASTER PROOF');
  const [clientName, setClientName] = useState('Atelier Geneva SA');
  const [proofCode, setProofCode] = useState(() => proofIdFromUrl || makeCode('V10-PRF'));
  const [viewMode, setViewMode] = useState('split'); // 'single' | 'split' | 'side'
  const [splitPct, setSplitPct] = useState(50);
  const [loupeEnabled, setLoupeEnabled] = useState(false);
  const [loupePos, setLoupePos] = useState({ xPct: 50, yPct: 50, visible: false });
  const [clientPreviewMode, setClientPreviewMode] = useState(Boolean(proofIdFromUrl));

  const [masterA, setMasterA] = useState(defaultMasterA);
  const [masterB, setMasterB] = useState(defaultMasterB);
  const [activeAssetSlot, setActiveAssetSlot] = useState('B');

  const [pins, setPins] = useState([
    {
      id: 'pin-1',
      xPct: 34,
      yPct: 38,
      category: 'Color / Grade',
      priority: 'High',
      status: 'Resolved',
      author: 'Creative Director',
      note: 'Lift midtone shadow density by +8% on brushed bezel for 300 DPI uncoated stock.',
    },
    {
      id: 'pin-2',
      xPct: 68,
      yPct: 56,
      category: 'Retouch',
      priority: 'Normal',
      status: 'Approved',
      author: 'Brand Lead',
      note: 'Micro dust speck removed and specular gold reflection balanced cleanly.',
    },
    {
      id: 'pin-3',
      xPct: 52,
      yPct: 78,
      category: 'Compliance',
      priority: 'Critical',
      status: 'Open',
      author: 'Legal QA',
      note: 'Verify bottom legal margin retains 12mm bleed clearance before press sign-off.',
    },
  ]);
  const [selectedPinId, setSelectedPinId] = useState('pin-1');
  const [statusFilter, setStatusFilter] = useState('All');

  // Sign-off state
  const [signerName, setSignerName] = useState('Elena Vance');
  const [signerRole, setSignerRole] = useState('VP Brand & Global Production');
  const [approvalSerial, setApprovalSerial] = useState('');
  const [approvedAt, setApprovedAt] = useState('');
  const [signatureDataUrl, setSignatureDataUrl] = useState('');

  // Sharing & status feedback
  const [shareUrl, setShareUrl] = useState('');
  const [copiedShare, setCopiedShare] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const stageRef = useRef(null);
  const sigCanvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const uploadARef = useRef(null);
  const uploadBRef = useRef(null);

  // Hydrate shared proof room from URL (?proof=... or #d=...) or localStorage
  useEffect(() => {
    if (!proofIdFromUrl && typeof window !== 'undefined' && !window.location.hash.includes('d=')) {
      return;
    }
    let active = true;

    const applySnapshot = (snap) => {
      if (!active || !snap) return;
      if (snap.projectTitle) setProjectTitle(snap.projectTitle);
      if (snap.clientName) setClientName(snap.clientName);
      if (snap.proofCode) setProofCode(snap.proofCode);
      if (snap.masterA) setMasterA(snap.masterA);
      if (snap.masterB) setMasterB(snap.masterB);
      if (Array.isArray(snap.pins)) setPins(snap.pins);
      if (snap.brand) setBrand((prev) => ({ ...prev, ...snap.brand }));
      if (snap.approvalSerial) setApprovalSerial(snap.approvalSerial);
      if (snap.approvedAt) setApprovedAt(snap.approvedAt);
      if (snap.signerName) setSignerName(snap.signerName);
      if (snap.signerRole) setSignerRole(snap.signerRole);
      if (snap.signatureDataUrl) setSignatureDataUrl(snap.signatureDataUrl);
    };

    const hydrate = async () => {
      if (typeof window !== 'undefined' && window.location.hash.includes('d=')) {
        const hashVal = window.location.hash.split('d=')[1];
        const decoded = decodeCompactSnapshot(hashVal);
        if (decoded) applySnapshot(decoded);
      }
      if (proofIdFromUrl) {
        try {
          const snap = await getDoc(doc(db, 'v10_client_proofs', proofIdFromUrl));
          if (snap.exists()) {
            applySnapshot(snap.data());
            return;
          }
        } catch {
          // Firestore unavailable — fallback to localStorage
        }
        try {
          const localRaw = localStorage.getItem(`${STORAGE_KEY_PREFIX}${proofIdFromUrl}`);
          if (localRaw) applySnapshot(JSON.parse(localRaw));
        } catch {
          // ignore
        }
      }
    };
    hydrate();
    return () => { active = false; };
  }, [proofIdFromUrl]);

  const filteredPins = useMemo(() => {
    if (statusFilter === 'All') return pins;
    return pins.filter((p) => p.status === statusFilter);
  }, [pins, statusFilter]);

  const selectedPin = useMemo(
    () => pins.find((p) => p.id === selectedPinId) || pins[0] || null,
    [pins, selectedPinId]
  );

  const pinCounts = useMemo(
    () => ({
      open: pins.filter((p) => p.status === 'Open').length,
      resolved: pins.filter((p) => p.status === 'Resolved').length,
      approved: pins.filter((p) => p.status === 'Approved').length,
    }),
    [pins]
  );

  const handleStageClick = (e) => {
    if (loupeEnabled || approvalSerial) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width < 10) return;
    const xPct = Number((((e.clientX - rect.left) / rect.width) * 100).toFixed(1));
    const yPct = Number((((e.clientY - rect.top) / rect.height) * 100).toFixed(1));
    const newPin = {
      id: `pin-${Date.now()}`,
      xPct: Math.max(2, Math.min(98, xPct)),
      yPct: Math.max(2, Math.min(98, yPct)),
      category: 'Retouch',
      priority: 'Normal',
      status: 'Open',
      author: clientPreviewMode ? (signerName || 'Client Reviewer') : 'Agency Lead',
      note: 'New spatial revision note — specify adjustment here.',
    };
    setPins((prev) => [...prev, newPin]);
    setSelectedPinId(newPin.id);
  };

  const handleStageMove = (e) => {
    if (!loupeEnabled) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setLoupePos({ xPct, yPct, visible: true });
  };

  const updatePin = (id, patch) => {
    setPins((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const deletePin = (id) => {
    setPins((prev) => prev.filter((p) => p.id !== id));
  };

  const handleUploadMaster = (slot, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (slot === 'A') setMasterA(reader.result);
        else setMasterB(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Signature Pad drawing handlers
  const getSigPoint = (e) => {
    const canvas = sigCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startSigDraw = (e) => {
    if (approvalSerial) return;
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pt = getSigPoint(e);
    isDrawingRef.current = true;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const moveSigDraw = (e) => {
    if (!isDrawingRef.current) return;
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pt = getSigPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const endSigDraw = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = sigCanvasRef.current;
    if (canvas) setSignatureDataUrl(canvas.toDataURL('image/png'));
  };

  const clearSignature = () => {
    const canvas = sigCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setSignatureDataUrl('');
    setApprovalSerial('');
    setApprovedAt('');
  };

  const persistProofSnapshot = async (override = {}) => {
    const payload = {
      proofCode,
      projectTitle,
      clientName,
      masterA: masterA.startsWith('data:') ? '' : masterA,
      masterB: masterB.startsWith('data:') ? '' : masterB,
      pins,
      brand: {
        enabled: brand.enabled,
        agencyName: brand.agencyName,
        tagline: brand.tagline,
        email: brand.email,
        accentColor: brand.accentColor,
      },
      signerName,
      signerRole,
      approvalSerial: override.approvalSerial ?? approvalSerial,
      approvedAt: override.approvedAt ?? approvedAt,
      signatureDataUrl: override.signatureDataUrl ?? signatureDataUrl,
      updatedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(`${STORAGE_KEY_PREFIX}${proofCode}`, JSON.stringify(payload));
    } catch {
      // ignore storage quota
    }
    try {
      await setDoc(doc(db, 'v10_client_proofs', proofCode), payload, { merge: true });
    } catch {
      // Firestore rule fallback — hash snapshot & localStorage remain active
    }
    return payload;
  };

  const handlePublishShareLink = async () => {
    const payload = await persistProofSnapshot();
    const compact = encodeCompactSnapshot({
      proofCode: payload.proofCode,
      projectTitle: payload.projectTitle,
      clientName: payload.clientName,
      masterA: payload.masterA,
      masterB: payload.masterB,
      pins: payload.pins,
      approvalSerial: payload.approvalSerial,
      approvedAt: payload.approvedAt,
      signerName: payload.signerName,
      signerRole: payload.signerRole,
    });
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://aitoolsprosmart.com';
    const url = `${origin}/apps/client-proofing-room?proof=${encodeURIComponent(proofCode)}#d=${compact}`;
    setShareUrl(url);
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2400);
    setStatusMsg(`Published Live Client Proof Room (${proofCode}) and copied shareable URL.`);
  };

  const handleLockApprovalSignOff = async () => {
    if (!signerName.trim()) {
      setStatusMsg('Please enter the authorized signer name before locking approval.');
      return;
    }
    const serial = makeCode('V10-APPR');
    const stamp = new Date().toISOString();
    let sigUrl = signatureDataUrl;
    if (!sigUrl && sigCanvasRef.current) {
      // Render formal script stamp if user clicked Sign without drawing
      const canvas = sigCanvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#0f172a';
      ctx.font = 'italic 700 32px Georgia, serif';
      ctx.fillText(signerName.trim(), 22, 68);
      sigUrl = canvas.toDataURL('image/png');
      setSignatureDataUrl(sigUrl);
    }
    setApprovalSerial(serial);
    setApprovedAt(stamp);
    await persistProofSnapshot({ approvalSerial: serial, approvedAt: stamp, signatureDataUrl: sigUrl });
    setStatusMsg(`Production Approval Locked — Certificate Serial ${serial}.`);
  };

  const handleExport4KRevisionBoard = async () => {
    if (!isProUnlocked) return openLicenseModal?.();
    const board = document.createElement('canvas');
    board.width = 3840;
    board.height = 2160;
    const ctx = board.getContext('2d');
    const accent = brand.enabled && brand.accentColor ? brand.accentColor : '#D4AF37';

    ctx.fillStyle = '#07090F';
    ctx.fillRect(0, 0, 3840, 2160);
    ctx.fillStyle = '#0C111D';
    ctx.fillRect(0, 0, 3840, 200);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 196, 3840, 4);

    ctx.fillStyle = accent;
    ctx.font = '800 28px Inter, system-ui, sans-serif';
    ctx.fillText((brand.enabled && brand.agencyName ? brand.agencyName : 'V10 CLIENT PROOFING ROOM').toUpperCase(), 88, 76);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 48px Inter, system-ui, sans-serif';
    ctx.fillText(projectTitle.toUpperCase(), 88, 146);

    ctx.textAlign = 'right';
    ctx.fillStyle = approvalSerial ? '#34D399' : '#FBBF24';
    ctx.font = '800 28px monospace';
    ctx.fillText(
      approvalSerial ? `APPROVED · ${approvalSerial}` : `PROOF ROOM · ${proofCode} (${pins.length} PINS)`,
      3752,
      138
    );
    ctx.textAlign = 'left';

    // Load master B image onto left stage (2480 x 1760)
    const imgX = 88;
    const imgY = 260;
    const imgW = 2480;
    const imgH = 1780;
    ctx.fillStyle = '#0E1320';
    ctx.fillRect(imgX, imgY, imgW, imgH);

    try {
      const img = await new Promise((res, rej) => {
        const el = new Image();
        el.crossOrigin = 'anonymous';
        el.onload = () => res(el);
        el.onerror = rej;
        el.src = masterB;
      });
      const sc = Math.min(imgW / img.naturalWidth, imgH / img.naturalHeight);
      const dw = img.naturalWidth * sc;
      const dh = img.naturalHeight * sc;
      const dx = imgX + (imgW - dw) / 2;
      const dy = imgY + (imgH - dh) / 2;
      ctx.drawImage(img, dx, dy, dw, dh);

      // Draw spatial numbered pins
      pins.forEach((pin, idx) => {
        const px = dx + (pin.xPct / 100) * dw;
        const py = dy + (pin.yPct / 100) * dh;
        ctx.beginPath();
        ctx.arc(px, py, 32, 0, Math.PI * 2);
        ctx.fillStyle =
          pin.status === 'Approved' ? '#10B981' : pin.status === 'Resolved' ? '#38BDF8' : '#F43F5E';
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
        ctx.fillStyle = '#07090F';
        ctx.font = '900 28px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(idx + 1), px, py + 2);
      });
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    } catch {
      // fallback if image blocked
    }

    // Right ledger column
    const lx = 2640;
    const lw = 1112;
    ctx.fillStyle = '#0E1320';
    ctx.fillRect(lx, imgY, lw, imgH);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.strokeRect(lx, imgY, lw, imgH);

    ctx.fillStyle = accent;
    ctx.font = '800 26px Inter, system-ui, sans-serif';
    ctx.fillText(`REVISION PIN AUDIT LEDGER (${pins.length})`, lx + 44, imgY + 66);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 22px monospace';
    ctx.fillText(`CLIENT: ${clientName}  |  OPEN: ${pinCounts.open}  RESOLVED: ${pinCounts.resolved}  APPROVED: ${pinCounts.approved}`, lx + 44, imgY + 108);

    let rowY = imgY + 165;
    pins.slice(0, 9).forEach((pin, idx) => {
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.fillRect(lx + 40, rowY, lw - 80, 146);
      ctx.fillStyle = accent;
      ctx.font = '900 24px monospace';
      ctx.fillText(`#${idx + 1} · ${pin.category.toUpperCase()} [${pin.priority.toUpperCase()}]`, lx + 64, rowY + 42);
      ctx.fillStyle = pin.status === 'Approved' ? '#34D399' : pin.status === 'Resolved' ? '#38BDF8' : '#FB7185';
      ctx.textAlign = 'right';
      ctx.fillText(pin.status.toUpperCase(), lx + lw - 64, rowY + 42);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '600 22px Inter, system-ui, sans-serif';
      ctx.fillText((pin.note || '').slice(0, 62), lx + 64, rowY + 86);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '600 19px monospace';
      ctx.fillText(`Author: ${pin.author} · Coord (${pin.xPct}%, ${pin.yPct}%)`, lx + 64, rowY + 124);
      rowY += 166;
    });

    board.toBlob((blob) => {
      if (blob) {
        triggerDownload(blob, `V10_4K_Annotated_Proof_${proofCode}.png`);
        setStatusMsg('Exported 3840×2160 4K Annotated Revision Board PNG.');
      }
    }, 'image/png');
  };

  const handleExportSignOffPdf = async () => {
    if (!isProUnlocked) return openLicenseModal?.();
    const pdf = new VectorPdfBuilder({ bgHex: '#ffffff' });
    const logoJpeg = brand.enabled && brand.logoDataUrl ? await imageUrlToPdfJpeg(brand.logoDataUrl, 160, 160) : null;
    const masterJpeg = await imageUrlToPdfJpeg(masterB, 780, 460, 0.88);
    const sigJpeg = signatureDataUrl ? await imageUrlToPdfJpeg(signatureDataUrl, 420, 140, 0.92) : null;

    drawAgencyPdfHeader(pdf, brand, {
      title: 'PRODUCTION SIGN-OFF & REVISION CERTIFICATE',
      subtitle: `Proof Room ${proofCode} · ${clientName}`,
      docRef: approvalSerial || proofCode,
      logoJpeg,
      isProUnlocked,
    });

    pdf.rect(40, 110, 515, 62, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.7 });
    pdf.text('PROJECT DELIVERABLE', 52, 128, { size: 8, font: 'F2', color: '#64748b' });
    pdf.text(projectTitle, 52, 144, { size: 11, font: 'F2', color: '#0f172a' });
    pdf.text(
      `Client: ${clientName}  |  Pins: ${pins.length} (Open: ${pinCounts.open}, Resolved: ${pinCounts.resolved}, Approved: ${pinCounts.approved})`,
      52,
      160,
      { size: 8.5, font: 'F1', color: '#475569' }
    );

    if (masterJpeg) {
      pdf.text('1. APPROVED VISUAL MASTER PROOF', 40, 194, { size: 9.5, font: 'F2', color: '#0f172a' });
      pdf.addJpegImage(masterJpeg, 40, 204, 515, 250);
    }

    pdf.text('2. SPATIAL REVISION PIN AUDIT TABLE', 40, 474, { size: 9.5, font: 'F2', color: '#0f172a' });
    let y = 486;
    pins.slice(0, 8).forEach((pin, idx) => {
      pdf.rect(40, y, 515, 24, { fill: idx % 2 === 0 ? '#f8fafc' : '#ffffff', stroke: '#e2e8f0', lineWidth: 0.5 });
      pdf.text(`#${idx + 1} [${pin.status.toUpperCase()}] ${pin.category} (${pin.priority})`, 48, y + 10, {
        size: 7.5,
        font: 'F2',
        color: '#0f172a',
      });
      pdf.text(`(${pin.xPct}%, ${pin.yPct}%) - ${pin.note.slice(0, 72)}`, 48, y + 20, {
        size: 7.2,
        font: 'F1',
        color: '#475569',
      });
      y += 26;
    });

    // Formal Sign-Off Block
    const sigTop = Math.max(y + 12, 690);
    pdf.rect(40, sigTop, 515, 92, { fill: '#f8fafc', stroke: '#0f172a', lineWidth: 0.9 });
    pdf.text('3. AUTHORIZED CLIENT APPROVAL SIGN-OFF', 52, sigTop + 18, { size: 9, font: 'F2', color: '#0f172a' });
    pdf.text(`Signer: ${signerName} (${signerRole})`, 52, sigTop + 34, { size: 8.5, font: 'F1', color: '#334155' });
    pdf.text(
      `Approval Serial: ${approvalSerial || 'PENDING CLIENT LOCK'}`,
      52,
      sigTop + 50,
      { size: 8.5, font: 'F2', color: approvalSerial ? '#059669' : '#b45309' }
    );
    pdf.text(
      `Timestamp (UTC): ${approvedAt || 'Awaiting formal sign-off'}`,
      52,
      sigTop + 66,
      { size: 8, font: 'F1', color: '#475569' }
    );
    if (sigJpeg) {
      pdf.rect(355, sigTop + 12, 185, 68, { fill: '#ffffff', stroke: '#cbd5e1', lineWidth: 0.6 });
      pdf.addJpegImage(sigJpeg, 360, sigTop + 16, 175, 60);
    }

    triggerDownload(pdf.buildBlob(), `V10_Production_SignOff_Certificate_${approvalSerial || proofCode}.pdf`);
    setStatusMsg('Exported Production Sign-Off & Revision Certificate Vector PDF.');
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

        {/* Room Controls Header */}
        <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
            <input
              type="text"
              value={projectTitle}
              disabled={clientPreviewMode}
              onChange={(e) => setProjectTitle(e.target.value)}
              className="flex-1 min-w-[220px] px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs sm:text-sm font-black text-white outline-none disabled:opacity-75"
            />
            <input
              type="text"
              value={clientName}
              disabled={clientPreviewMode}
              onChange={(e) => setClientName(e.target.value)}
              className="w-48 px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs font-bold text-amber-200 outline-none disabled:opacity-75"
              placeholder="Client Company"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setClientPreviewMode((v) => !v)}
              className={`px-3 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider border flex items-center gap-1.5 cursor-pointer ${
                clientPreviewMode
                  ? 'bg-amber-400 text-black border-amber-300'
                  : 'bg-white/5 hover:bg-white/10 text-zinc-200 border-white/15'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{clientPreviewMode ? 'Exit Client Room Preview' : 'Preview Client Room'}</span>
            </button>

            <button
              type="button"
              onClick={handlePublishShareLink}
              className="px-3.5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
            >
              {copiedShare ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedShare ? 'Proof Link Copied!' : `Share ?proof=${proofCode}`}</span>
            </button>
          </div>
        </div>

        {shareUrl && (
          <div className="rounded-xl border border-emerald-400/35 bg-emerald-950/20 px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <Link2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-mono text-emerald-200 truncate">{shareUrl}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(shareUrl).catch(() => {});
                setCopiedShare(true);
                setTimeout(() => setCopiedShare(false), 1800);
              }}
              className="px-2.5 py-1 rounded-lg bg-emerald-400 text-black font-black text-[10px] uppercase shrink-0 cursor-pointer flex items-center gap-1"
            >
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </button>
          </div>
        )}

        {/* Main Proofing Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left 8 Columns: Interactive Proof Stage + 4x Pixel Magnifier Loupe + Pin Placement */}
          <div className="xl:col-span-8 space-y-4">
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] overflow-hidden">
              <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 bg-black/30">
                <div className="flex items-center gap-1.5">
                  {[
                    { id: 'single', label: 'Single Master' },
                    { id: 'split', label: 'A/B Split Wipe' },
                    { id: 'side', label: 'Side-by-Side' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setViewMode(m.id)}
                      className={`px-3 py-1.5 rounded-lg text-[10.5px] font-black uppercase cursor-pointer ${
                        viewMode === m.id ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLoupeEnabled((v) => !v)}
                    className={`px-3 py-1.5 rounded-lg text-[10.5px] font-black uppercase border flex items-center gap-1.5 cursor-pointer ${
                      loupeEnabled
                        ? 'bg-sky-400 text-black border-sky-300'
                        : 'bg-white/5 text-zinc-200 border-white/15 hover:bg-white/10'
                    }`}
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>4× Magnifier Loupe</span>
                  </button>
                  <span className="text-[10px] text-zinc-400 hidden sm:inline">
                    {loupeEnabled ? 'Hover stage to inspect 4× pixels' : approvalSerial ? 'Proof locked by signature' : 'Click anywhere on proof to drop numbered pin'}
                  </span>
                </div>
              </div>

              {/* Stage Canvas Container */}
              <div className="p-3 bg-[#05070b] space-y-3">
                {viewMode === 'side' ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="relative rounded-xl overflow-hidden border border-white/10 aspect-[16/10] bg-black">
                      <img src={masterA} alt="Version A" className="w-full h-full object-cover" />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/80 text-zinc-200 text-[10px] font-black uppercase">V1 · Prior Draft</span>
                    </div>
                    <div
                      ref={stageRef}
                      onClick={handleStageClick}
                      onMouseMove={handleStageMove}
                      onMouseLeave={() => setLoupePos((p) => ({ ...p, visible: false }))}
                      className="relative rounded-xl overflow-hidden border border-amber-400/40 aspect-[16/10] bg-black cursor-crosshair select-none"
                    >
                      <img src={masterB} alt="Version B Master" className="w-full h-full object-cover" />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-amber-400 text-black text-[10px] font-black uppercase">V2 · Master Proof</span>
                      {pins.map((pin, idx) => (
                        <button
                          key={pin.id}
                          type="button"
                          onClick={(e) => { e.stopPropagation(); setSelectedPinId(pin.id); }}
                          style={{ left: `${pin.xPct}%`, top: `${pin.yPct}%` }}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full font-mono font-black text-xs border-2 border-white shadow-xl flex items-center justify-center cursor-pointer transition-transform ${
                            pin.status === 'Approved' ? 'bg-emerald-400 text-black' : pin.status === 'Resolved' ? 'bg-sky-400 text-black' : 'bg-rose-500 text-white'
                          } ${selectedPinId === pin.id ? 'scale-125 ring-4 ring-amber-400/50' : ''}`}
                        >
                          {idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div
                    ref={stageRef}
                    onClick={handleStageClick}
                    onMouseMove={handleStageMove}
                    onMouseLeave={() => setLoupePos((p) => ({ ...p, visible: false }))}
                    className="relative rounded-xl overflow-hidden border border-white/10 aspect-[16/10] bg-black cursor-crosshair select-none"
                  >
                    <img src={masterB} alt="Master Proof V2" className="w-full h-full object-cover pointer-events-none" />
                    {viewMode === 'split' && (
                      <>
                        <div
                          className="absolute inset-0 overflow-hidden pointer-events-none"
                          style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                        >
                          <img src={masterA} alt="Version A" className="w-full h-full object-cover" />
                        </div>
                        <div
                          className="absolute top-0 bottom-0 w-0.5 bg-amber-400 shadow-[0_0_12px_#D4AF37] pointer-events-none"
                          style={{ left: `${splitPct}%` }}
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/80 text-zinc-200 text-[10px] font-black uppercase pointer-events-none">
                          V1 · Prior Draft
                        </span>
                      </>
                    )}
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-amber-400 text-black text-[10px] font-black uppercase pointer-events-none">
                      V2 · Revised Master
                    </span>

                    {/* Spatial Revision Pins */}
                    {pins.map((pin, idx) => (
                      <button
                        key={pin.id}
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setSelectedPinId(pin.id); }}
                        style={{ left: `${pin.xPct}%`, top: `${pin.yPct}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full font-mono font-black text-xs border-2 border-white shadow-xl flex items-center justify-center cursor-pointer transition-transform ${
                          pin.status === 'Approved' ? 'bg-emerald-400 text-black' : pin.status === 'Resolved' ? 'bg-sky-400 text-black' : 'bg-rose-500 text-white'
                        } ${selectedPinId === pin.id ? 'scale-125 ring-4 ring-amber-400/50' : ''}`}
                      >
                        {idx + 1}
                      </button>
                    ))}

                    {/* 4x Pixel Magnifier Loupe */}
                    {loupeEnabled && loupePos.visible && (
                      <div
                        className="pointer-events-none absolute w-44 h-44 rounded-full border-2 border-amber-400 shadow-[0_0_30px_rgba(0,0,0,0.9)] overflow-hidden"
                        style={{
                          left: `calc(${loupePos.xPct}% - 88px)`,
                          top: `calc(${loupePos.yPct}% - 88px)`,
                          backgroundImage: `url("${masterB}")`,
                          backgroundSize: '400% 400%',
                          backgroundPosition: `${loupePos.xPct}% ${loupePos.yPct}%`,
                          backgroundRepeat: 'no-repeat',
                        }}
                      >
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-4 h-4 border border-amber-300/80 rounded-full" />
                        </div>
                        <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-black/85 text-amber-300 text-[9px] font-mono font-black">
                          4× LOUPE
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {viewMode === 'split' && (
                  <div className="flex items-center gap-3 px-1">
                    <span className="text-[10px] font-bold uppercase text-zinc-400">V1/V2 Split Curtain</span>
                    <input
                      type="range"
                      min={5}
                      max={95}
                      value={splitPct}
                      onChange={(e) => setSplitPct(Number(e.target.value))}
                      className="flex-1 accent-amber-400"
                    />
                    <span className="text-[10px] font-mono text-amber-300 w-9 text-right">{splitPct}%</span>
                  </div>
                )}
              </div>
            </div>

            {/* Agency Upload & V10 Library Switcher (Hidden in Client Preview Mode) */}
            {!clientPreviewMode && (
              <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveAssetSlot('A')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase cursor-pointer ${
                        activeAssetSlot === 'A' ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-300'
                      }`}
                    >
                      Slot A (Prior Draft)
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveAssetSlot('B')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase cursor-pointer ${
                        activeAssetSlot === 'B' ? 'bg-emerald-400 text-black' : 'bg-white/5 text-zinc-300'
                      }`}
                    >
                      Slot B (Revised Master)
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <input ref={uploadARef} type="file" accept="image/*" onChange={(e) => handleUploadMaster('A', e)} className="hidden" />
                    <input ref={uploadBRef} type="file" accept="image/*" onChange={(e) => handleUploadMaster('B', e)} className="hidden" />
                    <button type="button" onClick={() => uploadARef.current?.click()} className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[10px] font-bold text-white flex items-center gap-1 cursor-pointer">
                      <Upload className="w-3 h-3 text-amber-300" /> Upload V1
                    </button>
                    <button type="button" onClick={() => uploadBRef.current?.click()} className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-400 text-emerald-200 hover:text-black text-[10px] font-bold flex items-center gap-1 cursor-pointer">
                      <Upload className="w-3 h-3" /> Upload V2
                    </button>
                  </div>
                </div>

                <V10AssetPicker
                  title={`Load Demo Visual into Slot ${activeAssetSlot}`}
                  selectedSrc={activeAssetSlot === 'A' ? masterA : masterB}
                  onSelect={(item) => (activeAssetSlot === 'A' ? setMasterA(item.src) : setMasterB(item.src))}
                  pageSize={6}
                  columns={4}
                  compact
                />
              </div>
            )}
          </div>

          {/* Right 4 Columns: Numbered Revision Pins + Handwritten Approval Pad + Exports */}
          <div className="xl:col-span-4 space-y-4">
            {/* Revision Pins Panel */}
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  <span>Revision Pins ({pins.length})</span>
                </div>
                <div className="flex items-center gap-1">
                  {['All', ...PIN_STATUSES].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-2 py-0.5 rounded text-[9.5px] font-black uppercase cursor-pointer ${
                        statusFilter === st ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-400'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                {filteredPins.map((pin) => {
                  const num = pins.findIndex((x) => x.id === pin.id) + 1;
                  const active = selectedPin?.id === pin.id;
                  return (
                    <div
                      key={pin.id}
                      onClick={() => setSelectedPinId(pin.id)}
                      className={`rounded-xl border p-2.5 cursor-pointer transition-colors ${
                        active ? 'border-amber-400 bg-amber-500/10' : 'border-white/10 bg-black/40 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10.5px] font-black text-white">
                          #{num} · {pin.category} <span className="text-zinc-400 font-mono">({pin.priority})</span>
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                            pin.status === 'Approved'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : pin.status === 'Resolved'
                              ? 'bg-sky-500/20 text-sky-300'
                              : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {pin.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-300 mt-1 leading-snug">{pin.note}</p>
                    </div>
                  );
                })}
              </div>

              {selectedPin && !approvalSerial && (
                <div className="pt-3 border-t border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-zinc-400">
                      Edit Pin #{pins.findIndex((x) => x.id === selectedPin.id) + 1} ({selectedPin.xPct}%, {selectedPin.yPct}%)
                    </span>
                    <button
                      type="button"
                      onClick={() => deletePin(selectedPin.id)}
                      className="text-rose-400 hover:text-rose-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <select value={selectedPin.category} onChange={(e) => updatePin(selectedPin.id, { category: e.target.value })} className="px-2 py-1.5 rounded-lg bg-black/60 border border-white/15 text-[10.5px] text-white outline-none">
                      {PIN_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <select value={selectedPin.priority} onChange={(e) => updatePin(selectedPin.id, { priority: e.target.value })} className="px-2 py-1.5 rounded-lg bg-black/60 border border-white/15 text-[10.5px] text-white outline-none">
                      {PIN_PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                    <select value={selectedPin.status} onChange={(e) => updatePin(selectedPin.id, { status: e.target.value })} className="px-2 py-1.5 rounded-lg bg-black/60 border border-white/15 text-[10.5px] text-white outline-none">
                      {PIN_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    value={selectedPin.note}
                    onChange={(e) => updatePin(selectedPin.id, { note: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white outline-none"
                  />
                </div>
              )}
            </div>

            {/* Handwritten HTML5 Canvas Sign-Off Pad */}
            <div className="rounded-2xl border border-emerald-400/35 bg-[#0d111a] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-xs font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <PenTool className="w-4 h-4" />
                  <span>Client Approval Sign-Off Pad</span>
                </div>
                {approvalSerial && (
                  <span className="px-2 py-0.5 rounded bg-emerald-400 text-black font-mono text-[10px] font-black">
                    {approvalSerial}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={signerName}
                  disabled={Boolean(approvalSerial)}
                  onChange={(e) => setSignerName(e.target.value)}
                  placeholder="Authorized Signer"
                  className="px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white outline-none disabled:opacity-60"
                />
                <input
                  type="text"
                  value={signerRole}
                  disabled={Boolean(approvalSerial)}
                  onChange={(e) => setSignerRole(e.target.value)}
                  placeholder="Title / Role"
                  className="px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white outline-none disabled:opacity-60"
                />
              </div>

              <div className="rounded-xl bg-white p-1.5 border border-white/20">
                <canvas
                  ref={sigCanvasRef}
                  width={420}
                  height={110}
                  onMouseDown={startSigDraw}
                  onMouseMove={moveSigDraw}
                  onMouseUp={endSigDraw}
                  onMouseLeave={endSigDraw}
                  onTouchStart={startSigDraw}
                  onTouchMove={moveSigDraw}
                  onTouchEnd={endSigDraw}
                  className="w-full h-[96px] rounded-lg cursor-crosshair touch-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={clearSignature}
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-[11px] font-bold text-zinc-300 cursor-pointer"
                >
                  Clear Pad
                </button>
                <button
                  type="button"
                  disabled={Boolean(approvalSerial)}
                  onClick={handleLockApprovalSignOff}
                  className="flex-1 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:opacity-60 text-black font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {approvalSerial ? <CheckCircle2 className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
                  <span>{approvalSerial ? `Approved (${approvalSerial})` : 'Sign & Lock Final Approval'}</span>
                </button>
              </div>
            </div>

            {/* Exports */}
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-2.5">
              <button
                type="button"
                onClick={handleExportSignOffPdf}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>Export Sign-Off &amp; Revision Certificate PDF</span>
              </button>
              <button
                type="button"
                onClick={handleExport4KRevisionBoard}
                className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 text-amber-300" />
                <span>Export 4K Annotated Revision Board PNG</span>
              </button>
              {statusMsg && (
                <div className="text-[11px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 rounded-xl px-3 py-2">
                  {statusMsg}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
