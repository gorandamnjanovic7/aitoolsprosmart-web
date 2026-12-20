import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import {
  AlertTriangle, ArrowLeftRight, Check, CheckCircle2, Clipboard, Copy, Download,
  Eye, FileJson, FilePlus2, FileText, FolderOpen, ImagePlus, Link2, Lock,
  MapPin, PenTool, RotateCcw, Save, Search, Share2, ShieldCheck, Trash2,
  Unlock, Upload, X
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
const WORKSPACE_AUTOSAVE_KEY = 'v10_client_proofing_workspace_v2';
const LOUPE_SIZE = 176;
const LOUPE_HALF = LOUPE_SIZE / 2;
const LOUPE_ZOOM = 4;

const DEFAULT_PROJECT_TITLE = 'AURELIA AUTUMN HERO — PRINT & DOOH MASTER PROOF';
const DEFAULT_CLIENT_NAME = 'Atelier Geneva SA';
const DEFAULT_SIGNER_NAME = 'Elena Vance';
const DEFAULT_SIGNER_ROLE = 'VP Brand & Global Production';

function buildDefaultPins() {
  return [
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
  ];
}

function makeCode(prefix) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return `${prefix}-${out}`;
}

function makePinId() {
  return `pin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function encodeCompactSnapshot(obj) {
  try {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  } catch {
    return '';
  }
}

function decodeCompactSnapshot(str) {
  try {
    const binary = atob(str);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function isLocalMediaUrl(src) {
  return typeof src === 'string' && (src.startsWith('data:') || src.startsWith('blob:'));
}

function formatUtcTimestamp(isoStr) {
  if (!isoStr) return '';
  try {
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return isoStr;
    return `${d.toISOString().replace('T', ' ').slice(0, 19)} UTC`;
  } catch {
    return isoStr;
  }
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Failed to read image file'));
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    if (!src) {
      reject(new Error('Empty image src'));
      return;
    }
    const el = new Image();
    if (/^https?:\/\//i.test(src)) {
      el.crossOrigin = 'anonymous';
    }
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = src;
  });
}

async function renderAnnotatedProofJpeg(src, pins, maxW = 1040, maxH = 620) {
  if (!src) return null;
  try {
    const img = await loadImageElement(src);
    const natW = img.naturalWidth || maxW;
    const natH = img.naturalHeight || maxH;
    const ratio = Math.min(maxW / natW, maxH / natH, 1);
    const w = Math.max(320, Math.round(natW * ratio));
    const h = Math.max(200, Math.round(natH * ratio));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#090b10';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    // Draw numbered pins so the PDF visual proof maps 1:1 to the audit ledger
    const pinR = Math.max(11, Math.round(Math.min(w, h) * 0.024));
    (pins || []).forEach((pin, idx) => {
      const px = (pin.xPct / 100) * w;
      const py = (pin.yPct / 100) * h;
      ctx.beginPath();
      ctx.arc(px, py, pinR, 0, Math.PI * 2);
      ctx.fillStyle =
        pin.status === 'Approved' ? '#10B981' : pin.status === 'Resolved' ? '#38BDF8' : '#F43F5E';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
      ctx.fillStyle = pin.status === 'Open' ? '#FFFFFF' : '#07090F';
      ctx.font = `900 ${Math.round(pinR * 0.95)}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(idx + 1), px, py + 1);
    });

    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    const base64 = dataUrl.split(',')[1];
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return { bytes, width: w, height: h };
  } catch {
    return imageUrlToPdfJpeg(src, maxW, maxH, 0.88);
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
  const [projectTitle, setProjectTitle] = useState(DEFAULT_PROJECT_TITLE);
  const [clientName, setClientName] = useState(DEFAULT_CLIENT_NAME);
  const [proofCode, setProofCode] = useState(() => proofIdFromUrl || makeCode('V10-PRF'));
  const [viewMode, setViewMode] = useState('split'); // 'single' | 'split' | 'side'
  const [splitPct, setSplitPct] = useState(50);
  const [loupeEnabled, setLoupeEnabled] = useState(false);
  const [loupePos, setLoupePos] = useState({
    xPct: 50,
    yPct: 50,
    paneW: 600,
    paneH: 375,
    side: 'B',
    visible: false,
  });
  const [clientPreviewMode, setClientPreviewMode] = useState(Boolean(proofIdFromUrl));

  const [masterA, setMasterA] = useState(defaultMasterA);
  const [masterB, setMasterB] = useState(defaultMasterB);
  const [activeAssetSlot, setActiveAssetSlot] = useState('B');
  const [userUploads, setUserUploads] = useState([]);
  const [pendingSingleUpload, setPendingSingleUpload] = useState(null);
  const [dragTargetSide, setDragTargetSide] = useState(''); // '' | 'A' | 'B'

  const [pins, setPins] = useState(buildDefaultPins);
  const [selectedPinId, setSelectedPinId] = useState('pin-1');
  const [statusFilter, setStatusFilter] = useState('All');
  const [draggingPinId, setDraggingPinId] = useState('');

  // Sign-off state
  const [signerName, setSignerName] = useState(DEFAULT_SIGNER_NAME);
  const [signerRole, setSignerRole] = useState(DEFAULT_SIGNER_ROLE);
  const [approvalSerial, setApprovalSerial] = useState('');
  const [approvedAt, setApprovedAt] = useState('');
  const [approvalMode, setApprovalMode] = useState(''); // '' | 'unconditional' | 'with_notes'
  const [signatureDataUrl, setSignatureDataUrl] = useState('');
  const [hasDrawnSignature, setHasDrawnSignature] = useState(false);

  // Persistence, sharing & status feedback
  const [shareUrl, setShareUrl] = useState('');
  const [shareHasLocalWarning, setShareHasLocalWarning] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusTone, setStatusTone] = useState('emerald'); // 'emerald' | 'amber' | 'rose'
  const [autoSavedAt, setAutoSavedAt] = useState('');
  const [autoSaveNote, setAutoSaveNote] = useState('');
  const [hydratedReady, setHydratedReady] = useState(false);

  const stageRef = useRef(null);
  const stageV1Ref = useRef(null);
  const stageV2Ref = useRef(null);
  const sigCanvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const strokeStartedRef = useRef(false);
  const pinDragRef = useRef(null);
  const suppressNextStageClickRef = useRef(false);

  const uploadARef = useRef(null);
  const uploadBRef = useRef(null);
  const uploadPairRef = useRef(null);
  const jsonInputRef = useRef(null);

  const isLocked = Boolean(approvalSerial);
  const isSignedLocked = Boolean(approvalSerial && approvedAt && signatureDataUrl);

  const notify = useCallback((msg, tone = 'emerald') => {
    setStatusMsg(msg);
    setStatusTone(tone);
  }, []);

  const applyWorkspaceSnapshot = useCallback((snap) => {
    if (!snap || typeof snap !== 'object') return;
    if (typeof snap.projectTitle === 'string') setProjectTitle(snap.projectTitle);
    if (typeof snap.clientName === 'string') setClientName(snap.clientName);
    if (snap.proofCode) setProofCode(snap.proofCode);
    if (snap.viewMode && ['single', 'split', 'side'].includes(snap.viewMode)) setViewMode(snap.viewMode);
    if (typeof snap.splitPct === 'number') setSplitPct(Math.max(5, Math.min(95, snap.splitPct)));
    if (typeof snap.masterA === 'string') setMasterA(snap.masterA);
    if (typeof snap.masterB === 'string') setMasterB(snap.masterB);
    if (Array.isArray(snap.pins)) {
      setPins(snap.pins);
      setSelectedPinId(snap.pins[0]?.id || '');
    }
    if (snap.brand && typeof snap.brand === 'object') {
      setBrand((prev) => ({ ...prev, ...snap.brand }));
    }
    if (typeof snap.signerName === 'string') setSignerName(snap.signerName);
    if (typeof snap.signerRole === 'string') setSignerRole(snap.signerRole);
    if (typeof snap.approvalSerial === 'string') setApprovalSerial(snap.approvalSerial);
    if (typeof snap.approvedAt === 'string') setApprovedAt(snap.approvedAt);
    if (typeof snap.approvalMode === 'string') setApprovalMode(snap.approvalMode);
    if (typeof snap.signatureDataUrl === 'string') {
      setSignatureDataUrl(snap.signatureDataUrl);
      setHasDrawnSignature(Boolean(snap.signatureDataUrl));
    }
    if (Array.isArray(snap.userUploads)) {
      setUserUploads(snap.userUploads.filter((u) => u && u.src));
    }
  }, []);

  // Redraw signatureDataUrl onto the HTML5 signature canvas when loaded/hydrated
  useEffect(() => {
    const canvas = sigCanvasRef.current;
    if (!canvas || isDrawingRef.current) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!signatureDataUrl) return;
    let active = true;
    const img = new Image();
    img.onload = () => {
      if (!active || isDrawingRef.current) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    img.src = signatureDataUrl;
    return () => { active = false; };
  }, [signatureDataUrl]);

  // Hydrate shared proof room (?proof= / #d=) OR local auto-saved workspace on mount
  useEffect(() => {
    let active = true;
    const hasUrlHash = typeof window !== 'undefined' && window.location.hash.includes('d=');
    const isSharedLoad = Boolean(proofIdFromUrl || hasUrlHash);

    const hydrate = async () => {
      if (isSharedLoad) {
        if (hasUrlHash) {
          const hashVal = window.location.hash.split('d=')[1];
          const decoded = decodeCompactSnapshot(hashVal);
          if (active && decoded) applyWorkspaceSnapshot(decoded);
        }
        if (proofIdFromUrl) {
          try {
            const snap = await getDoc(doc(db, 'v10_client_proofs', proofIdFromUrl));
            if (active && snap.exists()) {
              applyWorkspaceSnapshot(snap.data());
            }
          } catch {
            // Firestore unavailable — fallback to localStorage
          }
          try {
            const localRaw = localStorage.getItem(`${STORAGE_KEY_PREFIX}${proofIdFromUrl}`);
            if (active && localRaw) {
              const parsed = JSON.parse(localRaw);
              // Prefer local images if Firestore/hash stripped them
              applyWorkspaceSnapshot(parsed);
            }
          } catch {
            // ignore
          }
        }
      } else {
        try {
          const savedRaw = localStorage.getItem(WORKSPACE_AUTOSAVE_KEY);
          if (active && savedRaw) {
            const parsed = JSON.parse(savedRaw);
            if (parsed && typeof parsed === 'object') {
              applyWorkspaceSnapshot(parsed);
              if (parsed.savedAt) {
                setAutoSavedAt(parsed.savedAt);
              }
            }
          }
        } catch {
          // ignore corrupted storage
        }
      }
      if (active) setHydratedReady(true);
    };

    hydrate();
    return () => { active = false; };
  }, [proofIdFromUrl, applyWorkspaceSnapshot]);

  // Auto-save workspace to localStorage (debounced)
  useEffect(() => {
    if (!hydratedReady || proofIdFromUrl) return undefined;
    const timer = setTimeout(() => {
      const savedAt = new Date().toISOString();
      const fullPayload = {
        schema: 'v10-client-proofing-room-v2',
        savedAt,
        proofCode,
        projectTitle,
        clientName,
        viewMode,
        splitPct,
        masterA,
        masterB,
        pins,
        brand,
        signerName,
        signerRole,
        approvalSerial,
        approvedAt,
        approvalMode,
        signatureDataUrl,
        userUploads,
      };
      try {
        localStorage.setItem(WORKSPACE_AUTOSAVE_KEY, JSON.stringify(fullPayload));
        setAutoSavedAt(savedAt);
        setAutoSaveNote('');
      } catch {
        // Fallback 1: omit userUploads gallery array if storage quota exceeded
        try {
          const litePayload = { ...fullPayload, userUploads: [] };
          localStorage.setItem(WORKSPACE_AUTOSAVE_KEY, JSON.stringify(litePayload));
          setAutoSavedAt(savedAt);
          setAutoSaveNote('large uploads in RAM');
        } catch {
          // Fallback 2: omit raw data: image URLs while preserving all pins, metadata & signature
          try {
            const metaPayload = {
              ...fullPayload,
              userUploads: [],
              masterA: isLocalMediaUrl(masterA) ? '' : masterA,
              masterB: isLocalMediaUrl(masterB) ? '' : masterB,
            };
            localStorage.setItem(WORKSPACE_AUTOSAVE_KEY, JSON.stringify(metaPayload));
            setAutoSavedAt(savedAt);
            setAutoSaveNote('metadata saved — use Save .JSON for full local images');
          } catch {
            // storage completely blocked
          }
        }
      }
    }, 380);
    return () => clearTimeout(timer);
  }, [
    hydratedReady,
    proofIdFromUrl,
    proofCode,
    projectTitle,
    clientName,
    viewMode,
    splitPct,
    masterA,
    masterB,
    pins,
    brand,
    signerName,
    signerRole,
    approvalSerial,
    approvedAt,
    approvalMode,
    signatureDataUrl,
    userUploads,
  ]);

  // Register uploaded files into MY UPLOADS with strict deduplication
  const ingestFilesAsUploads = useCallback(async (fileList, slotTag = '') => {
    const imageFiles = Array.from(fileList || []).filter(
      (f) => f && (f.type?.startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(f.name || ''))
    );
    if (imageFiles.length === 0) return [];

    const created = [];
    for (const file of imageFiles) {
      try {
        const dataUrl = await fileToDataUrl(file);
        const fingerprint = `${file.name || 'clipboard'}::${file.size || dataUrl.length}::${file.lastModified || 0}`;
        const cleanLabel = (file.name || 'Pasted Image').replace(/\.[^/.]+$/, '').slice(0, 42) || 'Client Upload';
        created.push({
          id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          fingerprint,
          label: cleanLabel,
          bundle: slotTag === 'A' ? 'Uploaded V1' : slotTag === 'B' ? 'Uploaded V2' : 'Client Upload',
          category: 'userUploads',
          src: dataUrl,
          thumb: dataUrl,
        });
      } catch {
        // skip unreadable file
      }
    }

    if (created.length > 0) {
      setUserUploads((prev) => {
        const seenFp = new Set(prev.map((u) => u.fingerprint).filter(Boolean));
        const seenSrc = new Set(prev.map((u) => u.src).filter(Boolean));
        const uniqueNew = [];
        for (const item of created) {
          if (seenFp.has(item.fingerprint) || seenSrc.has(item.src)) continue;
          seenFp.add(item.fingerprint);
          seenSrc.add(item.src);
          uniqueNew.push(item);
        }
        return uniqueNew.length > 0 ? [...uniqueNew, ...prev] : prev;
      });
    }
    return created;
  }, []);

  const handleUploadMaster = async (slot, e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    if (isLocked) {
      notify('Room is locked by final signature — unlock room to replace proof images.', 'amber');
      return;
    }
    const items = await ingestFilesAsUploads([files[0]], slot);
    if (!items.length) {
      notify('Please select a valid image file (PNG, JPG, or WebP).', 'rose');
      return;
    }
    if (slot === 'A') {
      setMasterA(items[0].src);
      setActiveAssetSlot('A');
      notify(`Loaded "${items[0].label}" into V1 · Prior Draft (saved to MY UPLOADS).`);
    } else {
      setMasterB(items[0].src);
      setActiveAssetSlot('B');
      notify(`Loaded "${items[0].label}" into V2 · Revised Master (saved to MY UPLOADS).`);
    }
    setPendingSingleUpload(null);
  };

  const handleUploadPair = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    if (isLocked) {
      notify('Room is locked by final signature — unlock room to upload new proofs.', 'amber');
      return;
    }
    const items = await ingestFilesAsUploads(files.slice(0, 12));
    if (!items.length) {
      notify('Please select PNG, JPG, or WebP image files.', 'rose');
      return;
    }
    if (items.length >= 2) {
      setMasterA(items[0].src);
      setMasterB(items[1].src);
      setPendingSingleUpload(null);
      notify(
        `Pair loaded: "${items[0].label}" → V1 · Prior Draft & "${items[1].label}" → V2 · Revised Master.`
      );
    } else {
      setPendingSingleUpload(items[0]);
      notify(
        `1 image selected ("${items[0].label}") — choose Active Slot (${activeAssetSlot === 'A' ? 'V1' : 'V2'}), V1, or V2 below.`,
        'amber'
      );
    }
  };

  const handlePickerUploadFiles = useCallback(
    async (files) => {
      if (isLocked) {
        notify('Room is locked by final signature — unlock room to upload images.', 'amber');
        return;
      }
      const items = await ingestFilesAsUploads(files);
      if (!items.length) return;
      if (items.length >= 2) {
        setMasterA(items[0].src);
        setMasterB(items[1].src);
        notify(`Uploaded ${items.length} files to MY UPLOADS and loaded first two into V1 & V2.`);
      } else {
        if (activeAssetSlot === 'A') setMasterA(items[0].src);
        else setMasterB(items[0].src);
        notify(
          `Uploaded "${items[0].label}" to MY UPLOADS & loaded into ${activeAssetSlot === 'A' ? 'V1 · Prior Draft' : 'V2 · Revised Master'}.`
        );
      }
    },
    [isLocked, ingestFilesAsUploads, activeAssetSlot, notify]
  );

  // Global Ctrl+V Clipboard Image Paste into Active Slot
  useEffect(() => {
    const handlePaste = async (e) => {
      if (clientPreviewMode) return;
      const items = Array.from(e.clipboardData?.items || []);
      const imgItems = items.filter((it) => it.kind === 'file' && it.type.startsWith('image/'));
      if (imgItems.length === 0) return;

      e.preventDefault();
      if (isLocked) {
        notify('Room is locked by final signature — unlock room to paste a new proof image.', 'amber');
        return;
      }
      const files = imgItems.map((it) => it.getAsFile()).filter(Boolean);
      if (!files.length) return;
      const uploaded = await ingestFilesAsUploads(files, activeAssetSlot);
      if (!uploaded.length) return;

      if (uploaded.length >= 2) {
        setMasterA(uploaded[0].src);
        setMasterB(uploaded[1].src);
        notify('Pasted 2 clipboard images into V1 · Prior Draft and V2 · Revised Master.');
      } else if (activeAssetSlot === 'A') {
        setMasterA(uploaded[0].src);
        notify('Pasted clipboard image into V1 · Prior Draft (saved to MY UPLOADS).');
      } else {
        setMasterB(uploaded[0].src);
        notify('Pasted clipboard image into V2 · Revised Master (saved to MY UPLOADS).');
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [clientPreviewMode, isLocked, activeAssetSlot, ingestFilesAsUploads, notify]);

  // Stage Drag & Drop handlers (directly onto V1 or V2 side of the canvas)
  const resolveDropSideForStage = (e, explicitSide) => {
    if (explicitSide === 'A' || explicitSide === 'B') return explicitSide;
    if (viewMode === 'single') return 'B';
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width < 10) return activeAssetSlot;
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    return pct < splitPct ? 'A' : 'B';
  };

  const handleStageDragOver = (e, explicitSide = '') => {
    if (clientPreviewMode || isLocked) return;
    if (!Array.from(e.dataTransfer?.types || []).includes('Files')) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    const targetSide = resolveDropSideForStage(e, explicitSide);
    if (dragTargetSide !== targetSide) setDragTargetSide(targetSide);
  };

  const handleStageDragLeave = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setDragTargetSide('');
    }
  };

  const handleStageDrop = async (e, explicitSide = '') => {
    e.preventDefault();
    const targetSide = resolveDropSideForStage(e, explicitSide);
    setDragTargetSide('');
    if (clientPreviewMode) return;
    if (isLocked) {
      notify('Room is locked by final signature — unlock room to replace proof images.', 'amber');
      return;
    }
    const files = Array.from(e.dataTransfer?.files || []);
    if (!files.length) return;
    const items = await ingestFilesAsUploads(files, targetSide);
    if (!items.length) {
      notify('Dropped file is not a supported image (use PNG, JPG, or WebP).', 'rose');
      return;
    }
    if (items.length >= 2) {
      setMasterA(items[0].src);
      setMasterB(items[1].src);
      notify(`Dropped pair: "${items[0].label}" → V1 & "${items[1].label}" → V2 (saved to MY UPLOADS).`);
    } else if (targetSide === 'A') {
      setMasterA(items[0].src);
      setActiveAssetSlot('A');
      notify(`Dropped "${items[0].label}" into V1 · Prior Draft.`);
    } else {
      setMasterB(items[0].src);
      setActiveAssetSlot('B');
      notify(`Dropped "${items[0].label}" into V2 · Revised Master.`);
    }
    setPendingSingleUpload(null);
  };

  const handleStartBlankProofing = () => {
    if (isLocked) {
      notify('Unlock the room first before starting a blank proofing session.', 'amber');
      return;
    }
    setProjectTitle('');
    setClientName('');
    setProofCode(makeCode('V10-PRF'));
    setMasterA('');
    setMasterB('');
    setPins([]);
    setSelectedPinId('');
    setSignerName('');
    setSignerRole('');
    setSignatureDataUrl('');
    setHasDrawnSignature(false);
    setApprovalSerial('');
    setApprovedAt('');
    setApprovalMode('');
    setShareUrl('');
    setPendingSingleUpload(null);
    const canvas = sigCanvasRef.current;
    if (canvas) canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    notify('Started Blank Proofing session — drop, paste (Ctrl+V), or upload your V1 & V2 works directly onto the stage.');
  };

  const handleResetDemo = () => {
    setBrand({ ...DEFAULT_AGENCY_BRAND });
    setProjectTitle(DEFAULT_PROJECT_TITLE);
    setClientName(DEFAULT_CLIENT_NAME);
    setProofCode(makeCode('V10-PRF'));
    setViewMode('split');
    setSplitPct(50);
    setLoupeEnabled(false);
    setMasterA(defaultMasterA);
    setMasterB(defaultMasterB);
    setActiveAssetSlot('B');
    const demoPins = buildDefaultPins();
    setPins(demoPins);
    setSelectedPinId(demoPins[0].id);
    setStatusFilter('All');
    setSignerName(DEFAULT_SIGNER_NAME);
    setSignerRole(DEFAULT_SIGNER_ROLE);
    setSignatureDataUrl('');
    setHasDrawnSignature(false);
    setApprovalSerial('');
    setApprovedAt('');
    setApprovalMode('');
    setShareUrl('');
    setShareHasLocalWarning(false);
    setPendingSingleUpload(null);
    const canvas = sigCanvasRef.current;
    if (canvas) canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    try {
      localStorage.removeItem(WORKSPACE_AUTOSAVE_KEY);
    } catch {
      // ignore
    }
    setAutoSavedAt('');
    setAutoSaveNote('');
    notify('Restored Aurelia Autumn Hero demo proofing room.');
  };

  const handleSwapVersions = () => {
    if (isLocked) return;
    setMasterA(masterB);
    setMasterB(masterA);
    notify('Swapped V1 · Prior Draft and V2 · Revised Master.');
  };

  // Save / Load .JSON Project Bundle
  const handleSaveJsonProject = () => {
    const payload = {
      schema: 'v10-client-proofing-room-v2',
      exportedAt: new Date().toISOString(),
      proofCode,
      projectTitle,
      clientName,
      viewMode,
      splitPct,
      masterA,
      masterB,
      pins,
      brand,
      signerName,
      signerRole,
      approvalSerial,
      approvedAt,
      approvalMode,
      signatureDataUrl,
      userUploads,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    triggerDownload(blob, `V10_Proofing_Room_${proofCode || 'project'}.json`);
    notify(`Saved full proofing room project (${proofCode}) to .JSON.`);
  };

  const handleLoadJsonProject = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (!parsed || typeof parsed !== 'object' || (!Array.isArray(parsed.pins) && !parsed.proofCode && !parsed.projectTitle)) {
          notify('Invalid .JSON file — expected a V10 Client Proofing Room project file.', 'rose');
          return;
        }
        applyWorkspaceSnapshot(parsed);
        setShareUrl('');
        notify(`Loaded proofing room project from "${file.name}".`);
      } catch {
        notify('Could not parse .JSON file — please select a valid V10 project bundle.', 'rose');
      }
    };
    reader.readAsText(file);
  };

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

  // Pin dragging via window pointer listeners (disabled when locked or in Loupe Inspect Mode)
  useEffect(() => {
    const onPointerMove = (e) => {
      const drag = pinDragRef.current;
      if (!drag) return;
      const dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
      if (!drag.moved && dist < 4) return;
      drag.moved = true;
      setDraggingPinId(drag.pinId);
      const xPct = Number(
        Math.max(2, Math.min(98, ((e.clientX - drag.rect.left) / drag.rect.width) * 100)).toFixed(1)
      );
      const yPct = Number(
        Math.max(2, Math.min(98, ((e.clientY - drag.rect.top) / drag.rect.height) * 100)).toFixed(1)
      );
      setPins((prev) => prev.map((p) => (p.id === drag.pinId ? { ...p, xPct, yPct } : p)));
    };

    const onPointerUp = () => {
      const drag = pinDragRef.current;
      if (!drag) return;
      if (drag.moved) {
        suppressNextStageClickRef.current = true;
        setTimeout(() => {
          suppressNextStageClickRef.current = false;
        }, 40);
      }
      pinDragRef.current = null;
      setDraggingPinId('');
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const startPinDrag = (e, pinId, paneKey) => {
    e.stopPropagation();
    setSelectedPinId(pinId);
    if (isLocked || loupeEnabled) return;
    const containerEl =
      paneKey === 'v1'
        ? stageV1Ref.current
        : paneKey === 'v2'
        ? stageV2Ref.current
        : stageRef.current || e.currentTarget.parentElement;
    if (!containerEl) return;
    const rect = containerEl.getBoundingClientRect();
    if (!rect || rect.width < 10) return;
    pinDragRef.current = {
      pinId,
      rect,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
  };

  const handleStageClick = (e, paneRef) => {
    if (suppressNextStageClickRef.current) return;
    if (loupeEnabled || isLocked) return;
    const el = paneRef?.current || e.currentTarget;
    const rect = el?.getBoundingClientRect();
    if (!rect || rect.width < 10) return;
    const xPct = Number((((e.clientX - rect.left) / rect.width) * 100).toFixed(1));
    const yPct = Number((((e.clientY - rect.top) / rect.height) * 100).toFixed(1));
    const newPin = {
      id: makePinId(),
      xPct: Math.max(2, Math.min(98, xPct)),
      yPct: Math.max(2, Math.min(98, yPct)),
      category: 'Retouch',
      priority: 'Normal',
      status: 'Open',
      author: clientPreviewMode ? (signerName.trim() || 'Client Reviewer') : 'Agency Lead',
      note: 'New spatial revision note — specify adjustment here.',
    };
    setPins((prev) => [...prev, newPin]);
    setSelectedPinId(newPin.id);
  };

  const handleStageMove = (e, side = 'B') => {
    if (!loupeEnabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect || rect.width < 10) return;
    const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    const resolvedSide = side === 'auto-split' ? (xPct < splitPct ? 'A' : 'B') : side;
    setLoupePos({
      xPct,
      yPct,
      paneW: rect.width,
      paneH: rect.height,
      side: resolvedSide,
      visible: true,
    });
  };

  const updatePin = (id, patch) => {
    if (isLocked) return;
    setPins((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const deletePin = (id) => {
    if (isLocked) return;
    setPins((prev) => prev.filter((p) => p.id !== id));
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
    if (isLocked) return;
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pt = getSigPoint(e);
    isDrawingRef.current = true;
    strokeStartedRef.current = false;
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
    strokeStartedRef.current = true;
  };

  const endSigDraw = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = sigCanvasRef.current;
    if (canvas && strokeStartedRef.current) {
      setHasDrawnSignature(true);
      setSignatureDataUrl(canvas.toDataURL('image/png'));
    }
    strokeStartedRef.current = false;
  };

  const clearSignature = () => {
    if (isLocked) return;
    const canvas = sigCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setSignatureDataUrl('');
    setHasDrawnSignature(false);
  };

  const persistProofSnapshot = async (override = {}) => {
    const nextPins = override.pins ?? pins;
    const nextApprovalSerial = override.approvalSerial ?? approvalSerial;
    const nextApprovedAt = override.approvedAt ?? approvedAt;
    const nextApprovalMode = override.approvalMode ?? approvalMode;
    const nextSigUrl = override.signatureDataUrl ?? signatureDataUrl;

    const cloudPayload = {
      proofCode,
      projectTitle,
      clientName,
      masterA: isLocalMediaUrl(masterA) ? '' : masterA,
      masterB: isLocalMediaUrl(masterB) ? '' : masterB,
      pins: nextPins,
      brand: {
        enabled: brand.enabled,
        agencyName: brand.agencyName,
        tagline: brand.tagline,
        email: brand.email,
        accentColor: brand.accentColor,
      },
      signerName,
      signerRole,
      approvalSerial: nextApprovalSerial,
      approvedAt: nextApprovedAt,
      approvalMode: nextApprovalMode,
      signatureDataUrl: nextSigUrl,
      updatedAt: new Date().toISOString(),
    };

    // Local storage saves full local images when within quota so same-browser preview/link works seamlessly
    try {
      localStorage.setItem(
        `${STORAGE_KEY_PREFIX}${proofCode}`,
        JSON.stringify({ ...cloudPayload, masterA, masterB })
      );
    } catch {
      try {
        localStorage.setItem(`${STORAGE_KEY_PREFIX}${proofCode}`, JSON.stringify(cloudPayload));
      } catch {
        // ignore storage quota
      }
    }
    try {
      await setDoc(doc(db, 'v10_client_proofs', proofCode), cloudPayload, { merge: true });
    } catch {
      // Firestore rule fallback — hash snapshot & localStorage remain active
    }
    return cloudPayload;
  };

  const handlePublishShareLink = async () => {
    const payload = await persistProofSnapshot();
    const hasLocalImages = isLocalMediaUrl(masterA) || isLocalMediaUrl(masterB);
    const compact = encodeCompactSnapshot({
      proofCode: payload.proofCode,
      projectTitle: payload.projectTitle,
      clientName: payload.clientName,
      masterA: payload.masterA,
      masterB: payload.masterB,
      pins: payload.pins,
      approvalSerial: payload.approvalSerial,
      approvedAt: payload.approvedAt,
      approvalMode: payload.approvalMode,
      signerName: payload.signerName,
      signerRole: payload.signerRole,
    });
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://aitoolsprosmart.com';
    const url = `${origin}/apps/client-proofing-room?proof=${encodeURIComponent(proofCode)}#d=${compact}`;
    setShareUrl(url);
    setShareHasLocalWarning(hasLocalImages);
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2400);
    if (hasLocalImages) {
      notify(
        `Copied PIN-Free Proof Link (${proofCode}). Note: locally uploaded images do not fit inside URL hashes — use Save .JSON or Export PDF/4K PNG for external handoff.`,
        'amber'
      );
    } else {
      notify(`Published PIN-Free Client Proof Room (${proofCode}) and copied shareable URL.`);
    }
  };

  // Sign-off validation requirements
  const missingSignRequirements = useMemo(() => {
    const missing = [];
    if (!clientName.trim()) missing.push('Client / Organization Name');
    if (!signerName.trim()) missing.push('Authorized Signer Name');
    if (!hasDrawnSignature || !signatureDataUrl) missing.push('Handwritten Signature on Pad');
    return missing;
  }, [clientName, signerName, hasDrawnSignature, signatureDataUrl]);

  const canSignNow = missingSignRequirements.length === 0;

  const executeLockApproval = async (mode) => {
    if (missingSignRequirements.length > 0) {
      notify(`Cannot lock approval yet — please provide: ${missingSignRequirements.join(', ')}.`, 'rose');
      return;
    }

    let finalPins = pins;
    if (mode === 'approve_all_pins' && pinCounts.open > 0) {
      finalPins = pins.map((p) => (p.status === 'Open' ? { ...p, status: 'Approved' } : p));
      setPins(finalPins);
    }

    const serial = makeCode('V10-APPR');
    const stamp = new Date().toISOString();
    const resolvedMode = mode === 'with_notes' ? 'with_notes' : 'unconditional';

    setApprovalSerial(serial);
    setApprovedAt(stamp);
    setApprovalMode(resolvedMode);
    setLoupeEnabled(true); // Switch to inspect-only mode while locked

    await persistProofSnapshot({
      pins: finalPins,
      approvalSerial: serial,
      approvedAt: stamp,
      approvalMode: resolvedMode,
      signatureDataUrl,
    });

    notify(
      resolvedMode === 'with_notes'
        ? `Final Approval Locked WITH OPEN NOTES (${pinCounts.open}) — Serial ${serial}.`
        : `Final Approval Locked — Certificate Serial ${serial} (${formatUtcTimestamp(stamp)}).`
    );
  };

  const handleUnlockRoom = async () => {
    setApprovalSerial('');
    setApprovedAt('');
    setApprovalMode('');
    setSignatureDataUrl('');
    setHasDrawnSignature(false);
    const canvas = sigCanvasRef.current;
    if (canvas) {
      canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    }
    await persistProofSnapshot({
      approvalSerial: '',
      approvedAt: '',
      approvalMode: '',
      signatureDataUrl: '',
    });
    notify('Room unlocked for a new revision round — pins, images & signature pad re-enabled.', 'amber');
  };

  const handleExport4KRevisionBoard = async () => {
    if (!isProUnlocked) return openLicenseModal?.();
    const targetSrc = masterB || masterA;
    if (!targetSrc) {
      notify('Upload or select at least one proof image before exporting the 4K Revision Board PNG.', 'rose');
      return;
    }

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

    let titleX = 88;
    if (brand.enabled && brand.logoDataUrl) {
      try {
        const logoImg = await loadImageElement(brand.logoDataUrl);
        const sc = Math.min(110 / (logoImg.naturalWidth || 110), 110 / (logoImg.naturalHeight || 110));
        const lw = (logoImg.naturalWidth || 110) * sc;
        const lh = (logoImg.naturalHeight || 110) * sc;
        ctx.drawImage(logoImg, 88, 44 + (110 - lh) / 2, lw, lh);
        titleX = 88 + lw + 32;
      } catch {
        // ignore logo failure
      }
    }

    ctx.fillStyle = accent;
    ctx.font = '800 28px Inter, system-ui, sans-serif';
    ctx.fillText(
      (brand.enabled && brand.agencyName ? brand.agencyName : 'V10 CLIENT PROOFING ROOM').toUpperCase(),
      titleX,
      76
    );
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 46px Inter, system-ui, sans-serif';
    ctx.fillText((projectTitle || 'UNTITLED CLIENT PROOF').toUpperCase().slice(0, 58), titleX, 146);

    ctx.textAlign = 'right';
    ctx.fillStyle = isSignedLocked ? '#34D399' : '#FBBF24';
    ctx.font = '800 28px monospace';
    ctx.fillText(
      isSignedLocked
        ? `FINAL APPROVAL LOCKED · ${approvalSerial}`
        : `REVISION PROOF · ${proofCode} (${pins.length} PINS)`,
      3752,
      112
    );
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 20px monospace';
    ctx.fillText(
      isSignedLocked
        ? `SIGNED BY ${(signerName || 'CLIENT').toUpperCase()} · ${formatUtcTimestamp(approvedAt)}`
        : `OPEN: ${pinCounts.open} · RESOLVED: ${pinCounts.resolved} · APPROVED: ${pinCounts.approved}`,
      3752,
      154
    );
    ctx.textAlign = 'left';

    // Left main stage (2480 x 1780)
    const imgX = 88;
    const imgY = 260;
    const imgW = 2480;
    const imgH = 1780;
    ctx.fillStyle = '#0E1320';
    ctx.fillRect(imgX, imgY, imgW, imgH);

    try {
      const img = await loadImageElement(targetSrc);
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
        ctx.fillStyle = pin.status === 'Open' ? '#FFFFFF' : '#07090F';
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
    ctx.fillText(
      `CLIENT: ${(clientName || 'N/A').slice(0, 26)}  |  OPEN: ${pinCounts.open}  RES: ${pinCounts.resolved}  APPR: ${pinCounts.approved}`,
      lx + 44,
      imgY + 108
    );

    let rowY = imgY + 165;
    const maxPinsOnBoard = isSignedLocked ? 7 : 9;
    pins.slice(0, maxPinsOnBoard).forEach((pin, idx) => {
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

    if (isSignedLocked) {
      const boxY = imgY + imgH - 290;
      ctx.fillStyle = 'rgba(16,185,129,0.12)';
      ctx.fillRect(lx + 40, boxY, lw - 80, 250);
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 3;
      ctx.strokeRect(lx + 40, boxY, lw - 80, 250);
      ctx.fillStyle = '#34D399';
      ctx.font = '900 24px Inter, system-ui, sans-serif';
      ctx.fillText(
        approvalMode === 'with_notes' ? 'APPROVED WITH OPEN NOTES (LOCKED)' : 'FINAL APPROVAL LOCKED',
        lx + 68,
        boxY + 52
      );
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 22px Inter, system-ui, sans-serif';
      ctx.fillText(`${signerName} — ${signerRole || 'Authorized Signer'}`, lx + 68, boxY + 96);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '700 20px monospace';
      ctx.fillText(`Serial: ${approvalSerial} · ${formatUtcTimestamp(approvedAt)}`, lx + 68, boxY + 134);
      try {
        const sigImg = await loadImageElement(signatureDataUrl);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(lx + 68, boxY + 152, 340, 78);
        ctx.drawImage(sigImg, lx + 74, boxY + 156, 328, 70);
      } catch {
        // ignore sig draw error
      }
    }

    board.toBlob((blob) => {
      if (blob) {
        triggerDownload(blob, `V10_4K_Annotated_Proof_${approvalSerial || proofCode}.png`);
        notify('Exported 3840×2160 4K Annotated Revision Board PNG.');
      }
    }, 'image/png');
  };

  const handleExportPdf = async () => {
    if (!isProUnlocked) return openLicenseModal?.();
    const targetSrc = masterB || masterA;
    if (!targetSrc) {
      notify('Upload or select at least one proof image before exporting the PDF.', 'rose');
      return;
    }

    const pdf = new VectorPdfBuilder({ bgHex: '#ffffff' });
    const logoJpeg =
      brand.enabled && brand.logoDataUrl ? await imageUrlToPdfJpeg(brand.logoDataUrl, 200, 200, 0.92, '#090b10') : null;
    const annotatedMasterJpeg = await renderAnnotatedProofJpeg(targetSrc, pins, 1040, 620);
    const sigJpeg =
      isSignedLocked && signatureDataUrl
        ? await imageUrlToPdfJpeg(signatureDataUrl, 440, 140, 0.94, '#ffffff')
        : null;

    const docTitle = isSignedLocked
      ? 'SIGNED PRODUCTION APPROVAL CERTIFICATE'
      : 'CLIENT REVISION REQUEST & PROOFING BRIEF';
    const docSub = `Room ${proofCode} · ${clientName || 'Client Review'}`;
    const docRef = isSignedLocked ? approvalSerial : proofCode;

    drawAgencyPdfHeader(pdf, brand, {
      title: docTitle,
      subtitle: docSub,
      docRef,
      logoJpeg,
      isProUnlocked,
    });

    // Summary metadata card
    const statusFill = isSignedLocked ? '#ecfdf5' : '#fffbeb';
    const statusStroke = isSignedLocked ? '#10b981' : '#f59e0b';
    const statusTextColor = isSignedLocked ? '#047857' : '#b45309';

    pdf.rect(40, 106, 515, 68, { fill: statusFill, stroke: statusStroke, lineWidth: 0.9 });
    pdf.text(
      isSignedLocked
        ? approvalMode === 'with_notes'
          ? 'STATUS: FINAL APPROVAL LOCKED (WITH OPEN NOTES)'
          : 'STATUS: FINAL APPROVAL LOCKED & SIGNED'
        : `STATUS: REVISION REQUEST — PENDING CLIENT APPROVAL (${pinCounts.open} OPEN PIN${pinCounts.open === 1 ? '' : 'S'})`,
      52,
      123,
      { size: 8.5, font: 'F2', color: statusTextColor }
    );
    pdf.text(projectTitle || 'Untitled Client Visual Proof', 52, 141, { size: 11.5, font: 'F2', color: '#0f172a' });
    pdf.text(
      `Client: ${clientName || 'Unspecified'}  |  Total Pins: ${pins.length} (Open: ${pinCounts.open}, Resolved: ${pinCounts.resolved}, Approved: ${pinCounts.approved})`,
      52,
      159,
      { size: 8.5, font: 'F1', color: '#334155' }
    );

    let y = 192;
    if (annotatedMasterJpeg) {
      pdf.text(
        isSignedLocked
          ? '1. SIGNED VISUAL MASTER PROOF (V2 REVISED MASTER WITH PIN MAP)'
          : '1. PROOF UNDER REVIEW (V2 REVISED MASTER WITH REQUESTED REVISION PINS)',
        40,
        y,
        { size: 9.5, font: 'F2', color: '#0f172a' }
      );
      y += 10;
      const boxW = 515;
      const boxH = 246;
      const sc = Math.min(boxW / annotatedMasterJpeg.width, boxH / annotatedMasterJpeg.height);
      const drawW = annotatedMasterJpeg.width * sc;
      const drawH = annotatedMasterJpeg.height * sc;
      const drawX = 40 + (boxW - drawW) / 2;
      const drawY = y + (boxH - drawH) / 2;
      pdf.rect(40, y, boxW, boxH, { fill: '#0b0e16', stroke: '#cbd5e1', lineWidth: 0.6 });
      pdf.addJpegImage(annotatedMasterJpeg, drawX, drawY, drawW, drawH);
      y += boxH + 18;
    }

    pdf.text(
      isSignedLocked
        ? '2. FINAL SPATIAL REVISION PIN AUDIT LOG'
        : '2. ACTIONABLE REVISION PINS FOR DESIGN TEAM',
      40,
      y,
      { size: 9.5, font: 'F2', color: '#0f172a' }
    );
    y += 12;

    if (pins.length === 0) {
      pdf.rect(40, y, 515, 28, { fill: '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.6 });
      pdf.text('No revision pins recorded on this proof.', 52, y + 17, { size: 8.5, font: 'F1', color: '#64748b' });
      y += 38;
    } else {
      pins.forEach((pin, idx) => {
        if (y > 748) {
          pdf.addPage();
          drawAgencyPdfHeader(pdf, brand, {
            title: docTitle,
            subtitle: `${docSub} (Cont.)`,
            docRef,
            logoJpeg,
            isProUnlocked,
          });
          y = 112;
        }
        const badgeColor =
          pin.status === 'Approved' ? '#059669' : pin.status === 'Resolved' ? '#0284c7' : '#e11d48';
        pdf.rect(40, y, 515, 26, { fill: idx % 2 === 0 ? '#f8fafc' : '#ffffff', stroke: '#e2e8f0', lineWidth: 0.5 });
        pdf.text(`#${idx + 1} [${pin.status.toUpperCase()}] ${pin.category} (${pin.priority})`, 48, y + 10.5, {
          size: 7.8,
          font: 'F2',
          color: badgeColor,
        });
        pdf.text(`Coord (${pin.xPct}%, ${pin.yPct}%) · ${pin.author || 'Reviewer'}`, 546, y + 10.5, {
          size: 7.2,
          font: 'F1',
          color: '#64748b',
          align: 'right',
        });
        pdf.text((pin.note || '').slice(0, 96), 48, y + 21, {
          size: 7.5,
          font: 'F1',
          color: '#1e293b',
        });
        y += 28;
      });
    }

    // Section 3: Sign-Off Certificate Block OR Pending Revision Brief Footer
    const blockH = isSignedLocked ? 104 : 74;
    if (y + blockH + 20 > 790) {
      pdf.addPage();
      drawAgencyPdfHeader(pdf, brand, {
        title: docTitle,
        subtitle: `${docSub} · Sign-Off`,
        docRef,
        logoJpeg,
        isProUnlocked,
      });
      y = 116;
    } else {
      y += 14;
    }

    if (isSignedLocked) {
      pdf.rect(40, y, 515, blockH, { fill: '#f8fafc', stroke: '#059669', lineWidth: 1.1 });
      pdf.text('3. AUTHORIZED CLIENT APPROVAL SIGN-OFF CERTIFICATE', 52, y + 18, {
        size: 9,
        font: 'F2',
        color: '#047857',
      });
      pdf.text(`Client Organization: ${clientName}`, 52, y + 35, { size: 8.5, font: 'F2', color: '#0f172a' });
      pdf.text(
        `Authorized Signer: ${signerName}${signerRole ? ` — ${signerRole}` : ''}`,
        52,
        y + 50,
        { size: 8.5, font: 'F1', color: '#334155' }
      );
      pdf.text(`Certificate Serial: ${approvalSerial}`, 52, y + 66, { size: 8.5, font: 'F2', color: '#059669' });
      pdf.text(`Locked Timestamp (UTC): ${formatUtcTimestamp(approvedAt)}`, 52, y + 81, {
        size: 8,
        font: 'F1',
        color: '#475569',
      });
      pdf.text(
        approvalMode === 'with_notes'
          ? `Approval Scope: Approved with ${pinCounts.open} open note(s) logged above.`
          : 'Approval Scope: Unconditional final production approval locked.',
        52,
        y + 94,
        { size: 7.5, font: 'F1', color: '#475569' }
      );
      if (sigJpeg) {
        pdf.rect(352, y + 14, 192, 76, { fill: '#ffffff', stroke: '#cbd5e1', lineWidth: 0.7 });
        pdf.addJpegImage(sigJpeg, 358, y + 18, 180, 64);
        pdf.text('HANDWRITTEN E-SIGNATURE', 448, y + 87, { size: 6.5, font: 'F2', color: '#64748b', align: 'center' });
      }
      triggerDownload(pdf.buildBlob(), `V10_Signed_Approval_Certificate_${approvalSerial}.pdf`);
      notify(`Exported Signed Approval Certificate PDF (${approvalSerial}).`);
    } else {
      pdf.rect(40, y, 515, blockH, { fill: '#fffbeb', stroke: '#f59e0b', lineWidth: 0.9 });
      pdf.text('3. REVISION BRIEF STATUS — NOT YET APPROVED FOR FINAL PRODUCTION', 52, y + 20, {
        size: 9,
        font: 'F2',
        color: '#b45309',
      });
      pdf.text(
        `This document is a Revision Request Brief (${pinCounts.open} Open, ${pinCounts.resolved} Resolved, ${pinCounts.approved} Approved).`,
        52,
        y + 38,
        { size: 8.2, font: 'F1', color: '#334155' }
      );
      pdf.text(
        'Once revisions are completed, capture the client handwritten signature & click Sign & Lock Final Approval to issue a legal certificate.',
        52,
        y + 54,
        { size: 7.8, font: 'F1', color: '#475569' }
      );
      triggerDownload(pdf.buildBlob(), `V10_Revision_Request_${proofCode}.pdf`);
      notify(`Exported Revision Request PDF (${proofCode}) for your design team.`);
    }
  };

  // True-aspect 400% optical magnifier lens renderer (zero CSS stretch, exact pixel alignment)
  const renderOpticalLoupe = ({ primarySrc, splitOverlaySrc = '', splitAt = null, badgeLabel, borderClass = 'border-amber-400' }) => {
    if (!loupeEnabled || !loupePos.visible || !primarySrc) return null;
    const { xPct, yPct, paneW, paneH } = loupePos;
    const magW = Math.max(100, paneW) * LOUPE_ZOOM;
    const magH = Math.max(60, paneH) * LOUPE_ZOOM;
    const offsetX = LOUPE_HALF - (xPct / 100) * magW;
    const offsetY = LOUPE_HALF - (yPct / 100) * magH;

    return (
      <div
        className={`pointer-events-none absolute z-30 rounded-full border-2 ${borderClass} shadow-[0_0_32px_rgba(0,0,0,0.95)] overflow-hidden bg-black`}
        style={{
          width: `${LOUPE_SIZE}px`,
          height: `${LOUPE_SIZE}px`,
          left: `calc(${xPct}% - ${LOUPE_HALF}px)`,
          top: `calc(${yPct}% - ${LOUPE_HALF}px)`,
        }}
      >
        <div
          className="absolute"
          style={{
            width: `${magW}px`,
            height: `${magH}px`,
            left: `${offsetX}px`,
            top: `${offsetY}px`,
          }}
        >
          <img src={primarySrc} alt="" className="w-full h-full object-cover select-none" draggable={false} />
          {splitOverlaySrc && splitAt !== null && (
            <>
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - splitAt}% 0 0)` }}
              >
                <img src={splitOverlaySrc} alt="" className="w-full h-full object-cover select-none" draggable={false} />
              </div>
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-amber-400 shadow-[0_0_8px_#D4AF37]"
                style={{ left: `${splitAt}%` }}
              />
            </>
          )}
        </div>

        {/* Precision optical crosshair */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-full h-px bg-amber-300/30 absolute" />
          <div className="h-full w-px bg-amber-300/30 absolute" />
          <div className="w-4 h-4 border border-amber-300/90 rounded-full shadow" />
        </div>
        <span className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-black/90 text-amber-300 text-[9px] font-mono font-black whitespace-nowrap border border-amber-400/30">
          {badgeLabel}
        </span>
      </div>
    );
  };

  // Pin marker renderer (solid on master V2 / single / split, discreet ghost outline reference on V1 side-by-side)
  const renderPinMarker = (pin, idx, { ghost = false, paneKey = 'main' }) => {
    const isSelected = selectedPin?.id === pin.id;
    const isDragging = draggingPinId === pin.id;

    const solidColors =
      pin.status === 'Approved'
        ? 'bg-emerald-400 text-black border-white'
        : pin.status === 'Resolved'
        ? 'bg-sky-400 text-black border-white'
        : 'bg-rose-500 text-white border-white';

    const ghostColors =
      pin.status === 'Approved'
        ? 'bg-black/65 text-emerald-300 border-emerald-400/90'
        : pin.status === 'Resolved'
        ? 'bg-black/65 text-sky-300 border-sky-400/90'
        : 'bg-black/65 text-rose-300 border-rose-400/90';

    return (
      <button
        key={`${ghost ? 'ghost' : 'solid'}-${pin.id}`}
        type="button"
        onPointerDown={(e) => startPinDrag(e, pin.id, paneKey)}
        onClick={(e) => {
          e.stopPropagation();
          setSelectedPinId(pin.id);
        }}
        title={
          ghost
            ? `Ref Pin #${idx + 1} on V1 · Prior Draft (${pin.status}) — click to inspect${isLocked ? '' : ' or drag to reposition'}`
            : `Pin #${idx + 1} (${pin.status} · ${pin.category}) — ${pin.note}`
        }
        style={{ left: `${pin.xPct}%`, top: `${pin.yPct}%` }}
        className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full font-mono font-black text-xs shadow-xl flex items-center justify-center transition-transform ${
          loupeEnabled ? 'pointer-events-none opacity-80' : isLocked ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
        } ${
          ghost ? `border-2 border-dashed backdrop-blur-sm ${ghostColors}` : `border-2 ${solidColors}`
        } ${isSelected ? 'scale-125 ring-4 ring-amber-400/60' : 'hover:scale-110'} ${isDragging ? 'scale-125' : ''}`}
      >
        {idx + 1}
      </button>
    );
  };

  // Blank empty drop-zone component when masterA or masterB is cleared
  const renderBlankDropPlaceholder = (slot) => {
    const isV1 = slot === 'A';
    return (
      <div
        onClick={(e) => {
          e.stopPropagation();
          if (isLocked || clientPreviewMode) return;
          if (isV1) uploadARef.current?.click();
          else uploadBRef.current?.click();
        }}
        className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#0b101b] to-[#07090f] border-2 border-dashed border-white/15 hover:border-amber-400/60 transition-colors cursor-pointer"
      >
        <div
          className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 border ${
            isV1
              ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
              : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
          }`}
        >
          <Upload className="w-6 h-6" />
        </div>
        <div className="text-xs sm:text-sm font-black uppercase tracking-wider text-white">
          {isV1 ? 'Drop or Upload V1 · Prior Draft' : 'Drop or Upload V2 · Revised Master'}
        </div>
        <p className="text-[11px] text-zinc-400 mt-1 max-w-xs">
          Click to browse PNG / JPG / WebP, drag &amp; drop a file straight onto this panel, or press <strong className="text-zinc-200">Ctrl+V</strong>.
        </p>
      </div>
    );
  };

  return (
    <div className="flex-1 bg-[#07090f] text-zinc-100 p-4 sm:p-6">
      {/* Hidden Global File Inputs */}
      <input ref={uploadARef} type="file" accept="image/*" onChange={(e) => handleUploadMaster('A', e)} className="hidden" />
      <input ref={uploadBRef} type="file" accept="image/*" onChange={(e) => handleUploadMaster('B', e)} className="hidden" />
      <input ref={uploadPairRef} type="file" accept="image/*" multiple onChange={handleUploadPair} className="hidden" />
      <input ref={jsonInputRef} type="file" accept="application/json,.json" onChange={handleLoadJsonProject} className="hidden" />

      <div className="max-w-[1640px] mx-auto space-y-4">
        <WhiteLabelAgencyBar
          brand={brand}
          onChange={setBrand}
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
        />

        {/* Client Preview Mode Banner */}
        {clientPreviewMode && (
          <div className="rounded-2xl border border-amber-400/45 bg-amber-500/15 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-amber-100 font-bold">
              <Eye className="w-4 h-4 text-amber-300 shrink-0" />
              <span>
                CLIENT ROOM PREVIEW ACTIVE — Showing the clean PIN-free review &amp; e-Sign workspace your client opens via <span className="font-mono text-amber-300">?proof={proofCode}</span>.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setClientPreviewMode(false)}
              className="px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-black text-[10.5px] font-black uppercase tracking-wider cursor-pointer"
            >
              Exit Client Preview
            </button>
          </div>
        )}

        {/* Top Project Bar + Persistence + Prominent Client Works Upload Strip */}
        <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-3">
          {/* Row 1: Project Title, Client Organization, Room Mode & Share */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[260px]">
              <input
                type="text"
                value={projectTitle}
                disabled={clientPreviewMode || isLocked}
                onChange={(e) => setProjectTitle(e.target.value)}
                placeholder="Project Title (e.g. Q4 Hero Retouch Proof)"
                className="flex-1 min-w-[220px] px-3 py-2 rounded-xl bg-black/60 border border-white/15 focus:border-amber-400 text-xs sm:text-sm font-black text-white placeholder:text-zinc-500 outline-none disabled:opacity-70"
              />
              <input
                type="text"
                value={clientName}
                disabled={clientPreviewMode || isLocked}
                onChange={(e) => setClientName(e.target.value)}
                className={`w-52 px-3 py-2 rounded-xl bg-black/60 border text-xs font-bold outline-none disabled:opacity-70 ${
                  !clientName.trim()
                    ? 'border-rose-400/70 text-rose-200 placeholder:text-rose-300/60'
                    : 'border-white/15 focus:border-amber-400 text-amber-200 placeholder:text-zinc-500'
                }`}
                placeholder="Client Name (Required) *"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setClientPreviewMode((v) => !v)}
                className={`px-3 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider border flex items-center gap-1.5 cursor-pointer transition-colors ${
                  clientPreviewMode
                    ? 'bg-amber-400 text-black border-amber-300'
                    : 'bg-white/5 hover:bg-white/10 text-zinc-200 border-white/15'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{clientPreviewMode ? 'Exit Client Preview' : 'Preview Client Room'}</span>
              </button>

              <button
                type="button"
                onClick={handlePublishShareLink}
                className="px-3.5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                {copiedShare ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copiedShare ? 'Proof Link Copied!' : 'Share Proof Link (PIN-Free)'}</span>
              </button>
            </div>
          </div>

          {/* Row 2: PROMINENT CLIENT WORKS UPLOAD BAR + Auto-Save / Save JSON / Load JSON / Reset Demo */}
          {!clientPreviewMode && (
            <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5">
              {/* Highlighted Client Upload Action Strip */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-300 flex items-center gap-1.5 mr-1">
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>Client Works:</span>
                </span>

                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => uploadARef.current?.click()}
                  className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-45 text-black text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload V1 (Prior Draft)</span>
                </button>

                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => uploadBRef.current?.click()}
                  className="px-3 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:opacity-45 text-black text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload V2 (Revised Master)</span>
                </button>

                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => uploadPairRef.current?.click()}
                  title="Select 2 images at once to auto-fill V1 and V2, or 1 image to choose slot"
                  className="px-3 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-400 hover:text-black disabled:opacity-45 border border-sky-400/50 text-sky-200 text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload V1+V2 Pair</span>
                </button>

                <button
                  type="button"
                  disabled={isLocked}
                  onClick={handleStartBlankProofing}
                  className="px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/15 disabled:opacity-45 border border-white/15 text-zinc-100 text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <FilePlus2 className="w-3.5 h-3.5 text-amber-300" />
                  <span>Start Blank Proofing (Own Works)</span>
                </button>

                <button
                  type="button"
                  disabled={isLocked || (!masterA && !masterB)}
                  onClick={handleSwapVersions}
                  title="Swap V1 and V2 images"
                  className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-40 border border-white/10 text-zinc-300 text-[10.5px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5 text-amber-300" />
                  <span>Swap</span>
                </button>
              </div>

              {/* Persistence & Workspace Controls: Auto-Saved + Save .JSON + Load .JSON + Reset Demo */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  title={
                    autoSavedAt
                      ? `Auto-saved locally at ${formatUtcTimestamp(autoSavedAt)}${autoSaveNote ? ` (${autoSaveNote})` : ''}`
                      : 'Local browser auto-save enabled'
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-400/30 text-[10px] font-bold text-emerald-300"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{autoSavedAt ? 'Auto-Saved' : 'Auto-Save On'}</span>
                </span>

                <button
                  type="button"
                  onClick={handleSaveJsonProject}
                  className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 text-[10.5px] font-black uppercase tracking-wider text-zinc-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5 text-amber-300" />
                  <span>Save .JSON</span>
                </button>

                <button
                  type="button"
                  onClick={() => jsonInputRef.current?.click()}
                  className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 text-[10.5px] font-black uppercase tracking-wider text-zinc-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-sky-300" />
                  <span>Load .JSON</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 border border-white/15 hover:border-rose-400/40 text-[10.5px] font-black uppercase tracking-wider text-zinc-300 hover:text-rose-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Demo</span>
                </button>
              </div>
            </div>
          )}

          {/* Pending Single-Image Choice Prompt (when user picks only 1 image in Upload V1+V2 Pair) */}
          {pendingSingleUpload && !clientPreviewMode && !isLocked && (
            <div className="rounded-xl border border-sky-400/45 bg-sky-500/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 text-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={pendingSingleUpload.src}
                  alt={pendingSingleUpload.label}
                  className="w-10 h-10 rounded-lg object-cover border border-white/20 shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-black text-sky-200 truncate">
                    1 image selected: &ldquo;{pendingSingleUpload.label}&rdquo;
                  </div>
                  <div className="text-[11px] text-zinc-300">
                    Choose where to place it (also saved to <strong className="text-emerald-300">MY UPLOADS</strong>):
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (activeAssetSlot === 'A') setMasterA(pendingSingleUpload.src);
                    else setMasterB(pendingSingleUpload.src);
                    notify(
                      `Placed "${pendingSingleUpload.label}" into active slot (${activeAssetSlot === 'A' ? 'V1 · Prior Draft' : 'V2 · Revised Master'}).`
                    );
                    setPendingSingleUpload(null);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-black text-[10.5px] font-black uppercase cursor-pointer"
                >
                  Place in Active Slot ({activeAssetSlot === 'A' ? 'V1' : 'V2'})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMasterA(pendingSingleUpload.src);
                    setActiveAssetSlot('A');
                    notify(`Placed "${pendingSingleUpload.label}" into V1 · Prior Draft.`);
                    setPendingSingleUpload(null);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[10.5px] font-bold uppercase cursor-pointer"
                >
                  Set V1
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMasterB(pendingSingleUpload.src);
                    setActiveAssetSlot('B');
                    notify(`Placed "${pendingSingleUpload.label}" into V2 · Revised Master.`);
                    setPendingSingleUpload(null);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-400 hover:text-black text-emerald-200 text-[10.5px] font-bold uppercase cursor-pointer"
                >
                  Set V2
                </button>
                <button
                  type="button"
                  onClick={() => setPendingSingleUpload(null)}
                  aria-label="Dismiss placement prompt"
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Share URL Result Banner */}
        {shareUrl && (
          <div className="rounded-xl border border-emerald-400/35 bg-emerald-950/25 px-4 py-2.5 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-3">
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
            {shareHasLocalWarning && (
              <div className="flex items-start gap-2 rounded-lg bg-amber-500/15 border border-amber-400/35 px-3 py-1.5 text-[11px] text-amber-200">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                <span>
                  <strong>Local Upload Notice:</strong> Locally uploaded images stay private in this browser and cannot fit inside a URL hash. This link restores local images on this device, or works remotely with hosted V10 Vault images; for external handoff of custom local uploads, export the <strong>PDF</strong>, <strong>4K Revision Board PNG</strong>, or <strong>.JSON</strong> project bundle.
                </span>
              </div>
            )}
          </div>
        )}

        {/* Main Proofing Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left 8 Columns: Interactive Proof Stage + 4x Optical Loupe + Drag & Drop + Asset Picker */}
          <div className="xl:col-span-8 space-y-4">
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] overflow-hidden">
              {/* Stage Toolbar */}
              <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2.5 bg-black/35">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'single', label: 'Single Master' },
                    { id: 'split', label: 'A/B Split Wipe' },
                    { id: 'side', label: 'Side-by-Side' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setViewMode(m.id)}
                      className={`px-3 py-1.5 rounded-lg text-[10.5px] font-black uppercase cursor-pointer transition-colors ${
                        viewMode === m.id ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {/* Explicit Mutually Exclusive Interaction Mode Toggle: Pin Drop Mode vs 4x Loupe Inspect Mode */}
                <div className="flex flex-wrap items-center gap-2">
                  <div
                    role="group"
                    aria-label="Canvas Interaction Mode"
                    className="inline-flex items-center rounded-xl p-0.5 bg-black/60 border border-white/15"
                  >
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => setLoupeEnabled(false)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45 ${
                        !loupeEnabled && !isLocked
                          ? 'bg-amber-400 text-black shadow'
                          : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      <MapPin className="w-3 h-3" />
                      <span>Pin Drop Mode</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLoupeEnabled(true)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase flex items-center gap-1.5 transition-colors cursor-pointer ${
                        loupeEnabled
                          ? 'bg-sky-400 text-black shadow'
                          : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      <Search className="w-3 h-3" />
                      <span>4× Loupe Inspect</span>
                    </button>
                  </div>

                  {!clientPreviewMode && !isLocked && (
                    <span className="hidden 2xl:inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-[10px] font-bold text-zinc-400">
                      <Clipboard className="w-3 h-3 text-emerald-400" />
                      <span>Ctrl+V → {activeAssetSlot === 'A' ? 'V1' : 'V2'}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Contextual Interaction Hint Bar */}
              <div className="px-4 py-1.5 bg-black/20 border-b border-white/5 flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
                <span className={isLocked ? 'text-emerald-300 font-bold' : loupeEnabled ? 'text-sky-300 font-bold' : 'text-zinc-400'}>
                  {isLocked
                    ? `FINAL APPROVAL LOCKED (${approvalSerial}) — Pin editing & image replacement disabled; hover with 4× Loupe to inspect.`
                    : loupeEnabled
                    ? viewMode === 'side'
                      ? '4× Loupe Inspect Mode active — hover either V1 or V2 for synchronized 400% pixel magnification (pin drops paused).'
                      : '4× Loupe Inspect Mode active — hover stage for crisp 400% pixel zoom (pin drops paused).'
                    : 'Pin Drop Mode active — click V1 or V2 to drop a numbered pin, or drag any existing pin to reposition.'}
                </span>
                {!clientPreviewMode && !isLocked && (
                  <span className="text-zinc-500 hidden sm:inline">
                    Drag &amp; drop images directly onto V1 / V2 or press Ctrl+V
                  </span>
                )}
              </div>

              {/* Stage Canvas Container */}
              <div className="p-3 bg-[#05070b] space-y-3">
                {viewMode === 'side' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* V1 · PRIOR DRAFT PANE */}
                    <div
                      ref={stageV1Ref}
                      onClick={(e) => handleStageClick(e, stageV1Ref)}
                      onMouseMove={(e) => handleStageMove(e, 'A')}
                      onMouseLeave={() => setLoupePos((p) => ({ ...p, visible: false }))}
                      onDragOver={(e) => handleStageDragOver(e, 'A')}
                      onDragLeave={handleStageDragLeave}
                      onDrop={(e) => handleStageDrop(e, 'A')}
                      className={`relative rounded-xl overflow-hidden border aspect-[16/10] bg-black select-none transition-colors ${
                        dragTargetSide === 'A'
                          ? 'border-amber-400 ring-2 ring-amber-400/60'
                          : 'border-white/15'
                      } ${loupeEnabled ? 'cursor-zoom-in' : isLocked ? 'cursor-default' : 'cursor-crosshair'}`}
                    >
                      {masterA ? (
                        <img src={masterA} alt="V1 Prior Draft" className="w-full h-full object-cover pointer-events-none" />
                      ) : (
                        renderBlankDropPlaceholder('A')
                      )}

                      {/* Top-left V1 badge + clickable Replace V1 button */}
                      <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5">
                        <span className="px-2.5 py-1 rounded-lg bg-black/85 border border-white/15 text-zinc-100 text-[10px] font-black uppercase tracking-wider">
                          V1 · Prior Draft
                        </span>
                        {!clientPreviewMode && !isLocked && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              uploadARef.current?.click();
                            }}
                            className="px-2 py-1 rounded-lg bg-amber-400/95 hover:bg-amber-300 text-black text-[9.5px] font-black uppercase tracking-wider flex items-center gap-1 shadow-lg cursor-pointer"
                          >
                            <Upload className="w-3 h-3" />
                            <span>Replace V1</span>
                          </button>
                        )}
                      </div>

                      {/* Reference ghost/outline pins synced 1:1 on V1 */}
                      {masterA && pins.map((pin, idx) => renderPinMarker(pin, idx, { ghost: true, paneKey: 'v1' }))}

                      {/* Synchronized 4× Optical Loupe on V1 */}
                      {renderOpticalLoupe({
                        primarySrc: masterA,
                        badgeLabel: '4× LOUPE · V1',
                        borderClass: loupePos.side === 'A' ? 'border-amber-400' : 'border-sky-400/80',
                      })}

                      {/* Drag & Drop visual overlay */}
                      {dragTargetSide === 'A' && (
                        <div className="pointer-events-none absolute inset-0 z-40 bg-amber-400/20 backdrop-blur-[2px] border-2 border-dashed border-amber-300 flex items-center justify-center">
                          <div className="px-4 py-2 rounded-xl bg-black/90 border border-amber-400 text-amber-300 text-xs font-black uppercase tracking-wider">
                            Drop Image → V1 · Prior Draft
                          </div>
                        </div>
                      )}
                    </div>

                    {/* V2 · REVISED MASTER PANE */}
                    <div
                      ref={stageV2Ref}
                      onClick={(e) => handleStageClick(e, stageV2Ref)}
                      onMouseMove={(e) => handleStageMove(e, 'B')}
                      onMouseLeave={() => setLoupePos((p) => ({ ...p, visible: false }))}
                      onDragOver={(e) => handleStageDragOver(e, 'B')}
                      onDragLeave={handleStageDragLeave}
                      onDrop={(e) => handleStageDrop(e, 'B')}
                      className={`relative rounded-xl overflow-hidden border aspect-[16/10] bg-black select-none transition-colors ${
                        dragTargetSide === 'B'
                          ? 'border-emerald-400 ring-2 ring-emerald-400/60'
                          : 'border-amber-400/45'
                      } ${loupeEnabled ? 'cursor-zoom-in' : isLocked ? 'cursor-default' : 'cursor-crosshair'}`}
                    >
                      {masterB ? (
                        <img src={masterB} alt="V2 Revised Master" className="w-full h-full object-cover pointer-events-none" />
                      ) : (
                        renderBlankDropPlaceholder('B')
                      )}

                      {/* Top-left V2 badge (unified label) + clickable Replace V2 button */}
                      <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5">
                        <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-black text-[10px] font-black uppercase tracking-wider shadow">
                          V2 · Revised Master
                        </span>
                        {!clientPreviewMode && !isLocked && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              uploadBRef.current?.click();
                            }}
                            className="px-2 py-1 rounded-lg bg-emerald-400/95 hover:bg-emerald-300 text-black text-[9.5px] font-black uppercase tracking-wider flex items-center gap-1 shadow-lg cursor-pointer"
                          >
                            <Upload className="w-3 h-3" />
                            <span>Replace V2</span>
                          </button>
                        )}
                      </div>

                      {/* Solid primary pins on V2 */}
                      {masterB && pins.map((pin, idx) => renderPinMarker(pin, idx, { ghost: false, paneKey: 'v2' }))}

                      {/* Synchronized 4× Optical Loupe on V2 */}
                      {renderOpticalLoupe({
                        primarySrc: masterB,
                        badgeLabel: '4× LOUPE · V2',
                        borderClass: loupePos.side === 'B' ? 'border-amber-400' : 'border-emerald-400/80',
                      })}

                      {/* Drag & Drop visual overlay */}
                      {dragTargetSide === 'B' && (
                        <div className="pointer-events-none absolute inset-0 z-40 bg-emerald-400/20 backdrop-blur-[2px] border-2 border-dashed border-emerald-300 flex items-center justify-center">
                          <div className="px-4 py-2 rounded-xl bg-black/90 border border-emerald-400 text-emerald-300 text-xs font-black uppercase tracking-wider">
                            Drop Image → V2 · Revised Master
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  /* SINGLE MASTER or A/B SPLIT WIPE STAGE */
                  <div
                    ref={stageRef}
                    onClick={(e) => handleStageClick(e, stageRef)}
                    onMouseMove={(e) => handleStageMove(e, viewMode === 'split' ? 'auto-split' : 'B')}
                    onMouseLeave={() => setLoupePos((p) => ({ ...p, visible: false }))}
                    onDragOver={(e) => handleStageDragOver(e)}
                    onDragLeave={handleStageDragLeave}
                    onDrop={(e) => handleStageDrop(e)}
                    className={`relative rounded-xl overflow-hidden border aspect-[16/10] bg-black select-none transition-colors ${
                      dragTargetSide === 'A'
                        ? 'border-amber-400 ring-2 ring-amber-400/60'
                        : dragTargetSide === 'B'
                        ? 'border-emerald-400 ring-2 ring-emerald-400/60'
                        : 'border-white/10'
                    } ${loupeEnabled ? 'cursor-zoom-in' : isLocked ? 'cursor-default' : 'cursor-crosshair'}`}
                  >
                    {viewMode === 'split' && !masterA && !masterB ? (
                      <div className="grid grid-cols-2 h-full">
                        {renderBlankDropPlaceholder('A')}
                        {renderBlankDropPlaceholder('B')}
                      </div>
                    ) : (
                      <>
                        {masterB ? (
                          <img src={masterB} alt="V2 Revised Master" className="w-full h-full object-cover pointer-events-none" />
                        ) : (
                          renderBlankDropPlaceholder('B')
                        )}

                        {viewMode === 'split' && (
                          <>
                            <div
                              className="absolute inset-0 overflow-hidden pointer-events-none"
                              style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                            >
                              {masterA ? (
                                <img src={masterA} alt="V1 Prior Draft" className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full bg-[#0b101b] flex items-center justify-center text-xs font-black uppercase text-amber-300">
                                  Drop V1 · Prior Draft Here
                                </div>
                              )}
                            </div>
                            <div
                              className="absolute top-0 bottom-0 w-0.5 bg-amber-400 shadow-[0_0_12px_#D4AF37] pointer-events-none z-10"
                              style={{ left: `${splitPct}%` }}
                            />

                            {/* V1 Badge + Direct Replace V1 Button */}
                            <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5">
                              <span className="px-2.5 py-1 rounded-lg bg-black/85 border border-white/15 text-zinc-100 text-[10px] font-black uppercase tracking-wider">
                                V1 · Prior Draft
                              </span>
                              {!clientPreviewMode && !isLocked && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    uploadARef.current?.click();
                                  }}
                                  className="px-2 py-1 rounded-lg bg-amber-400/95 hover:bg-amber-300 text-black text-[9.5px] font-black uppercase tracking-wider flex items-center gap-1 shadow-lg cursor-pointer"
                                >
                                  <Upload className="w-3 h-3" />
                                  <span>Replace V1</span>
                                </button>
                              )}
                            </div>
                          </>
                        )}

                        {/* V2 Badge (unified label) + Direct Replace V2 Button */}
                        <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
                          {!clientPreviewMode && !isLocked && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                uploadBRef.current?.click();
                              }}
                              className="px-2 py-1 rounded-lg bg-emerald-400/95 hover:bg-emerald-300 text-black text-[9.5px] font-black uppercase tracking-wider flex items-center gap-1 shadow-lg cursor-pointer"
                            >
                              <Upload className="w-3 h-3" />
                              <span>Replace V2</span>
                            </button>
                          )}
                          <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-black text-[10px] font-black uppercase tracking-wider shadow">
                            V2 · Revised Master
                          </span>
                        </div>

                        {/* Spatial Revision Pins */}
                        {(masterB || masterA) &&
                          pins.map((pin, idx) => renderPinMarker(pin, idx, { ghost: false, paneKey: 'main' }))}

                        {/* 4x True-Aspect Optical Magnifier Loupe */}
                        {renderOpticalLoupe({
                          primarySrc: masterB || masterA,
                          splitOverlaySrc: viewMode === 'split' ? masterA : '',
                          splitAt: viewMode === 'split' ? splitPct : null,
                          badgeLabel:
                            viewMode === 'split'
                              ? loupePos.xPct < splitPct
                                ? '4× LOUPE · V1'
                                : '4× LOUPE · V2'
                              : '4× LOUPE · V2',
                          borderClass: 'border-amber-400',
                        })}
                      </>
                    )}

                    {/* Split / Single Drag & Drop visual zone highlight */}
                    {dragTargetSide && (
                      <div className="pointer-events-none absolute inset-0 z-40 flex">
                        {viewMode === 'split' ? (
                          <>
                            <div
                              style={{ width: `${splitPct}%` }}
                              className={`h-full flex items-center justify-center transition-colors ${
                                dragTargetSide === 'A'
                                  ? 'bg-amber-400/25 border-2 border-dashed border-amber-300'
                                  : 'bg-black/45'
                              }`}
                            >
                              <span className="px-3 py-1.5 rounded-xl bg-black/90 border border-amber-400 text-amber-300 text-[11px] font-black uppercase">
                                Drop → V1 · Prior Draft
                              </span>
                            </div>
                            <div
                              className={`flex-1 h-full flex items-center justify-center transition-colors ${
                                dragTargetSide === 'B'
                                  ? 'bg-emerald-400/25 border-2 border-dashed border-emerald-300'
                                  : 'bg-black/45'
                              }`}
                            >
                              <span className="px-3 py-1.5 rounded-xl bg-black/90 border border-emerald-400 text-emerald-300 text-[11px] font-black uppercase">
                                Drop → V2 · Revised Master
                              </span>
                            </div>
                          </>
                        ) : (
                          <div className="w-full h-full bg-emerald-400/20 border-2 border-dashed border-emerald-300 flex items-center justify-center">
                            <span className="px-4 py-2 rounded-xl bg-black/90 border border-emerald-400 text-emerald-300 text-xs font-black uppercase">
                              Drop Image → V2 · Revised Master (Drop 2 for V1+V2 Pair)
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {viewMode === 'split' && (
                  <div className="flex items-center gap-3 px-1">
                    <span className="text-[10px] font-bold uppercase text-zinc-400">V1 / V2 Split Curtain</span>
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

            {/* Agency Upload Vault (MY UPLOADS) & V10 Library Switcher (Hidden in Client Preview Mode) */}
            {!clientPreviewMode && (
              <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400">
                      Active Target Slot (Gallery &amp; Ctrl+V):
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveAssetSlot('A')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase cursor-pointer ${
                        activeAssetSlot === 'A' ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      Slot A · V1 (Prior Draft)
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveAssetSlot('B')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase cursor-pointer ${
                        activeAssetSlot === 'B' ? 'bg-emerald-400 text-black' : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      Slot B · V2 (Revised Master)
                    </button>
                  </div>

                  {isLocked && (
                    <span className="text-[10px] font-black uppercase text-emerald-300 flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      <span>Room Locked — Unlock to Change Proof Assets</span>
                    </span>
                  )}
                </div>

                <V10AssetPicker
                  title={`Load Asset into ${activeAssetSlot === 'A' ? 'Slot A (V1 · Prior Draft)' : 'Slot B (V2 · Revised Master)'}`}
                  selectedSrc={activeAssetSlot === 'A' ? masterA : masterB}
                  userUploads={userUploads}
                  alwaysShowUploadsTab
                  onUploadFiles={handlePickerUploadFiles}
                  uploadButtonLabel="+ Upload"
                  onRemoveUserUpload={(id) => setUserUploads((prev) => prev.filter((u) => u.id !== id))}
                  renderUploadActions={(item) => (
                    <div className="grid grid-cols-2 gap-1">
                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isLocked) return;
                          setMasterA(item.src);
                          setActiveAssetSlot('A');
                          notify(`Assigned "${item.label}" to V1 · Prior Draft.`);
                        }}
                        className="py-0.5 rounded bg-amber-400/20 hover:bg-amber-400 hover:text-black disabled:opacity-40 text-amber-200 text-[8.5px] font-black uppercase cursor-pointer"
                      >
                        Set V1
                      </button>
                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isLocked) return;
                          setMasterB(item.src);
                          setActiveAssetSlot('B');
                          notify(`Assigned "${item.label}" to V2 · Revised Master.`);
                        }}
                        className="py-0.5 rounded bg-emerald-400/20 hover:bg-emerald-400 hover:text-black disabled:opacity-40 text-emerald-200 text-[8.5px] font-black uppercase cursor-pointer"
                      >
                        Set V2
                      </button>
                    </div>
                  )}
                  onSelect={(item) => {
                    if (isLocked) {
                      notify('Room is locked by final signature — unlock room to change images.', 'amber');
                      return;
                    }
                    const chosenSrc = item.resolvedSrc || item.src;
                    if (activeAssetSlot === 'A') {
                      setMasterA(chosenSrc);
                      notify(`Loaded "${item.label}" into V1 · Prior Draft.`);
                    } else {
                      setMasterB(chosenSrc);
                      notify(`Loaded "${item.label}" into V2 · Revised Master.`);
                    }
                  }}
                  pageSize={24}
                  columns={4}
                  compact
                />
              </div>
            )}
          </div>

          {/* Right 4 Columns: Numbered Revision Pins + Legal Sign-Off Pad + Context-Aware Exports */}
          <div className="xl:col-span-4 space-y-4">
            {/* Revision Pins Panel */}
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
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
                        statusFilter === st ? 'bg-amber-400 text-black' : 'bg-white/5 text-zinc-400 hover:bg-white/10'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                {filteredPins.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/10 bg-black/30 p-4 text-center text-[11px] text-zinc-400">
                    {pins.length === 0
                      ? 'No revision pins yet. Switch to Pin Drop Mode and click anywhere on V1 or V2 to place pin #1.'
                      : `No pins match the "${statusFilter}" filter.`}
                  </div>
                ) : (
                  filteredPins.map((pin) => {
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
                  })
                )}
              </div>

              {selectedPin && !isLocked && (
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
                    <select
                      value={selectedPin.category}
                      onChange={(e) => updatePin(selectedPin.id, { category: e.target.value })}
                      className="px-2 py-1.5 rounded-lg bg-black/60 border border-white/15 text-[10.5px] text-white outline-none"
                    >
                      {PIN_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <select
                      value={selectedPin.priority}
                      onChange={(e) => updatePin(selectedPin.id, { priority: e.target.value })}
                      className="px-2 py-1.5 rounded-lg bg-black/60 border border-white/15 text-[10.5px] text-white outline-none"
                    >
                      {PIN_PRIORITIES.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                    <select
                      value={selectedPin.status}
                      onChange={(e) => updatePin(selectedPin.id, { status: e.target.value })}
                      className="px-2 py-1.5 rounded-lg bg-black/60 border border-white/15 text-[10.5px] text-white outline-none"
                    >
                      {PIN_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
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

              {isLocked && (
                <div className="pt-2.5 border-t border-white/10 text-[10.5px] text-emerald-300/90 flex items-center gap-1.5 font-bold">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>Pins are locked by formal sign-off ({approvalSerial}).</span>
                </div>
              )}
            </div>

            {/* Handwritten HTML5 Canvas Sign-Off Pad with Strict Legal Validation */}
            <div
              className={`rounded-2xl border p-4 space-y-3 bg-[#0d111a] ${
                isLocked ? 'border-emerald-400/65 shadow-[0_0_24px_rgba(16,185,129,0.12)]' : 'border-emerald-400/35'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <PenTool className="w-4 h-4" />
                  <span>Client Approval Sign-Off Pad</span>
                </div>
                {isLocked && (
                  <span className="px-2 py-0.5 rounded bg-emerald-400 text-black font-mono text-[10px] font-black">
                    {approvalSerial}
                  </span>
                )}
              </div>

              {/* Locked & Signed Legal Seal Banner */}
              {isLocked && (
                <div className="rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-3 py-2.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-emerald-300 text-[11px] font-black uppercase tracking-wider">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>
                      {approvalMode === 'with_notes'
                        ? 'FINAL APPROVAL LOCKED (WITH OPEN NOTES)'
                        : 'FINAL APPROVAL LOCKED'}
                    </span>
                  </div>
                  <div className="text-[10.5px] text-emerald-100 font-mono">
                    {formatUtcTimestamp(approvedAt)}
                  </div>
                  <div className="text-[10.5px] text-zinc-200">
                    Signed by <strong>{signerName}</strong>{signerRole ? ` · ${signerRole}` : ''} ({clientName})
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={signerName}
                  disabled={isLocked}
                  onChange={(e) => setSignerName(e.target.value)}
                  placeholder="Signer Name (Required) *"
                  className={`px-2.5 py-1.5 rounded-lg bg-black/60 border text-xs outline-none disabled:opacity-65 ${
                    !isLocked && !signerName.trim()
                      ? 'border-rose-400/70 text-rose-100 placeholder:text-rose-300/60'
                      : 'border-white/15 focus:border-emerald-400 text-white placeholder:text-zinc-500'
                  }`}
                />
                <input
                  type="text"
                  value={signerRole}
                  disabled={isLocked}
                  onChange={(e) => setSignerRole(e.target.value)}
                  placeholder="Title / Role"
                  className="px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 focus:border-emerald-400 text-xs text-white placeholder:text-zinc-500 outline-none disabled:opacity-65"
                />
              </div>

              <div className="relative rounded-xl bg-white p-1.5 border border-white/20">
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
                  className={`w-full h-[96px] rounded-lg touch-none ${isLocked ? 'cursor-not-allowed opacity-90' : 'cursor-crosshair'}`}
                />
                {!hasDrawnSignature && !signatureDataUrl && (
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-slate-400 select-none">
                    <span className="text-[11px] font-bold uppercase tracking-wider">Draw Handwritten Signature Here</span>
                    <span className="text-[9.5px] text-slate-400/80 mt-0.5">Required before locking final approval</span>
                  </div>
                )}
              </div>

              {/* Explicit Missing Requirements Checklist */}
              {!isLocked && missingSignRequirements.length > 0 && (
                <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-2 text-[10.5px] text-amber-200 flex items-start gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                  <span>
                    <strong>Required to lock approval:</strong> {missingSignRequirements.join(' · ')}
                  </span>
                </div>
              )}

              {/* Open Pins B2B Guard when requirements are filled */}
              {!isLocked && canSignNow && pinCounts.open > 0 && (
                <div className="rounded-xl border border-rose-400/45 bg-rose-500/10 p-3 space-y-2">
                  <div className="flex items-start gap-2 text-[11px] text-rose-200">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>{pinCounts.open} OPEN revision pin{pinCounts.open === 1 ? '' : 's'}</strong> remain unresolved. Choose how to finalize sign-off:
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    <button
                      type="button"
                      onClick={() => executeLockApproval('approve_all_pins')}
                      className="w-full py-2 px-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-[10.5px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark All Pins Approved &amp; Lock</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => executeLockApproval('with_notes')}
                      className="w-full py-2 px-3 rounded-xl bg-amber-400/20 hover:bg-amber-400 hover:text-black border border-amber-400/50 text-amber-200 font-black text-[10.5px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Approve with Open Notes &amp; Lock</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Bottom Sign-Off Action Row */}
              {isLocked ? (
                <button
                  type="button"
                  onClick={handleUnlockRoom}
                  className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-amber-400 hover:text-black border border-white/15 text-zinc-100 font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Unlock Room (New Revision)</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={clearSignature}
                    className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-[11px] font-bold text-zinc-300 cursor-pointer"
                  >
                    Clear Pad
                  </button>
                  {!(canSignNow && pinCounts.open > 0) && (
                    <button
                      type="button"
                      disabled={!canSignNow}
                      onClick={() => executeLockApproval('unconditional')}
                      className="flex-1 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-white/10 disabled:text-zinc-500 disabled:border disabled:border-white/10 disabled:cursor-not-allowed text-black font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Sign &amp; Lock Final Approval</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Context-Aware Exports */}
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-2.5">
              <button
                type="button"
                onClick={handleExportPdf}
                className={`w-full py-3 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all ${
                  isSignedLocked
                    ? 'bg-gradient-to-r from-emerald-400 via-amber-300 to-yellow-300 hover:brightness-110 text-black shadow-lg'
                    : 'bg-gradient-to-r from-amber-400 to-yellow-300 hover:brightness-110 text-black'
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>
                  {isSignedLocked
                    ? 'Export Signed Approval Certificate PDF'
                    : 'Export Revision Request PDF'}
                </span>
              </button>

              <div className="text-[10px] text-zinc-400 px-1 flex items-center justify-between gap-2">
                <span>
                  {isSignedLocked
                    ? `Includes handwritten signature, ${approvalSerial} & White-Label header`
                    : `Designer action brief (${pinCounts.open} open pin${pinCounts.open === 1 ? '' : 's'}) — sign above to unlock legal certificate`}
                </span>
              </div>

              <button
                type="button"
                onClick={handleExport4KRevisionBoard}
                className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Export 4K Annotated Revision Board PNG</span>
              </button>

              {statusMsg && (
                <div
                  className={`text-[11px] font-bold rounded-xl px-3 py-2 border flex items-start gap-2 ${
                    statusTone === 'rose'
                      ? 'text-rose-200 bg-rose-500/15 border-rose-400/40'
                      : statusTone === 'amber'
                      ? 'text-amber-200 bg-amber-500/15 border-amber-400/40'
                      : 'text-emerald-300 bg-emerald-500/10 border-emerald-400/30'
                  }`}
                >
                  <FileJson className="w-3.5 h-3.5 shrink-0 mt-0.5 opacity-80" />
                  <span>{statusMsg}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
