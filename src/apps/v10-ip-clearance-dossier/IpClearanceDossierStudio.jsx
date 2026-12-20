import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { zipSync, strToU8 } from 'fflate';
import {
  CheckCircle2, FileArchive, FileJson, FileText, Fingerprint, FolderOpen,
  Info, Lock, RotateCcw, ShieldAlert, ShieldCheck, Sparkles, Trash2, Upload, Wand2, X
} from 'lucide-react';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import {
  ALL_V10_ASSETS,
  V10AssetPicker,
  V10StockMasterBadge,
  buildV10ImageFallbackCandidates,
  canonicalV10AssetKey,
  getCategoryAssets,
} from '../shared/V10AssetLibrary';
import {
  DEFAULT_AGENCY_BRAND,
  WhiteLabelAgencyBar,
  drawAgencyPdfHeader,
} from '../shared/WhiteLabelAgencyBar';

const CATALOG_GROUPS = [
  { id: 'watches', label: 'Watches', keys: ['watches'] },
  { id: 'yachtsAndJets', label: 'Yachts & Jets', keys: ['yachtsAndJets'] },
  { id: 'architecture', label: 'Architecture', keys: ['architecture'] },
  { id: 'automotive', label: 'Automotive', keys: ['automotive'] },
  { id: 'billboards', label: 'Billboards', keys: ['billboards'] },
  { id: 'cinemaAndRelics', label: 'Cinema & Relics', keys: ['cinemaAndRelics'] },
];

async function sha256Hex(arrayBuffer) {
  const digest = await crypto.subtle.digest('SHA-256', arrayBuffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function inspectBinaryMetadata(bytes) {
  const sampleLen = Math.min(bytes.length, 131072);
  const text = new TextDecoder('latin1').decode(bytes.subarray(0, sampleLen));
  const findings = [];
  if (text.includes('Exif\0\0') || text.includes('EXIF')) findings.push('EXIF');
  if (text.includes('tEXt')) findings.push('PNG tEXt');
  if (text.includes('iTXt')) findings.push('PNG iTXt');
  if (text.includes('zTXt')) findings.push('PNG zTXt');
  if (text.includes('http://ns.adobe.com/xap/')) findings.push('Adobe XMP');
  if (/(parameters|workflow|ComfyUI|Midjourney|DALL-E|Stable Diffusion|Steps:\s*\d|Negative prompt)/i.test(text)) {
    findings.push('AI Prompt/Workflow Chunk');
  }
  const hasCmykProfile = /CMYK|USWebCoatedSWOP|FOGRA/i.test(text);
  return {
    findings,
    colorSpace: hasCmykProfile ? 'Non-sRGB / CMYK ICC' : 'sRGB IEC61966-2.1',
    srgbCompliant: !hasCmykProfile,
  };
}

function formatArchiveFilename(label, src) {
  const extMatch = String(src || '')
    .split(/[?#]/)[0]
    .match(/\.(webp|png|jpe?g)$/i);
  const ext = extMatch ? extMatch[1].toLowerCase().replace('jpeg', 'jpg') : 'webp';
  const cleanStem = String(label || 'V10_Archive_Asset')
    .replace(/#/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');
  return `${cleanStem || 'V10_Archive_Asset'}.${ext}`;
}

function normalizeFilenameKey(name) {
  return String(name || '').trim().toLowerCase();
}

function findDuplicateRecord(recordsList, { sourceSrc = '', name = '', bytesSize = 0, sha256 = '' }) {
  const targetSrcKey = sourceSrc && !sourceSrc.startsWith('data:') ? canonicalV10AssetKey(sourceSrc) : '';
  const targetNameKey = normalizeFilenameKey(name);
  const targetSize = Number(bytesSize) || 0;
  const targetHash = String(sha256 || '').trim().toLowerCase();

  for (const rec of recordsList || []) {
    if (!rec) continue;
    if (targetSrcKey) {
      const recSourceKey = rec.sourceSrc && !rec.sourceSrc.startsWith('data:') ? canonicalV10AssetKey(rec.sourceSrc) : '';
      const recSrcKey = rec.src && !rec.src.startsWith('data:') ? canonicalV10AssetKey(rec.src) : '';
      if ((recSourceKey && recSourceKey === targetSrcKey) || (recSrcKey && recSrcKey === targetSrcKey)) {
        return rec;
      }
    }
    if (targetHash) {
      const recHash = String(rec.sha256 || '').trim().toLowerCase();
      const recOrigHash = String(rec.originalSha256 || '').trim().toLowerCase();
      if ((recHash && recHash === targetHash) || (recOrigHash && recOrigHash === targetHash)) {
        return rec;
      }
    }
    if (targetNameKey && targetSize > 0) {
      if (
        normalizeFilenameKey(rec.name) === targetNameKey &&
        (rec.bytesSize === targetSize || rec.originalSize === targetSize)
      ) {
        return rec;
      }
    }
  }
  return null;
}

function probeImageDimensions(src) {
  return new Promise((resolve) => {
    const img = new Image();
    if (/^https?:\/\//i.test(src)) img.crossOrigin = 'anonymous';
    img.onload = () =>
      resolve({
        width: img.naturalWidth || 1920,
        height: img.naturalHeight || 1080,
      });
    img.onerror = () => resolve({ width: 1920, height: 1080 });
    img.src = src;
  });
}

async function fetchFirstWorkingAssetBuffer(item) {
  const ordered = [];
  if (item?.resolvedSrc) ordered.push(item.resolvedSrc);
  for (const cand of buildV10ImageFallbackCandidates(item)) {
    if (!ordered.includes(cand)) ordered.push(cand);
  }
  for (const url of ordered) {
    try {
      const resp = await fetch(url);
      if (!resp.ok) continue;
      const contentType = (resp.headers.get('content-type') || '').toLowerCase();
      if (contentType.includes('text/html')) continue;
      const buf = await resp.arrayBuffer();
      if (buf.byteLength < 12) continue;
      return { url, buf };
    } catch {
      // Try next fallback extension
    }
  }
  throw new Error('Asset could not be fetched from any fallback source');
}

async function sanitizeImageToCleanSrgb(src) {
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    if (/^https?:\/\//i.test(src)) el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = src;
  });
  const w = img.naturalWidth || 1200;
  const h = img.naturalHeight || 800;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { colorSpace: 'srgb' });
  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.94));
  const buf = await blob.arrayBuffer();
  const hash = await sha256Hex(buf);
  const dataUrl = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(blob);
  });
  return {
    bytes: new Uint8Array(buf),
    size: buf.byteLength,
    width: w,
    height: h,
    sha256: hash,
    dataUrl,
  };
}

function buildInitialBatch() {
  const watches = getCategoryAssets('watches');
  const yachts = getCategoryAssets('yachtsAndJets');
  const arch = getCategoryAssets('architecture');
  const samples = [
    watches[0] || ALL_V10_ASSETS[0],
    yachts[0] || ALL_V10_ASSETS[1],
    arch[0] || ALL_V10_ASSETS[2],
  ].filter(Boolean);

  return samples.map((item, idx) => ({
    id: `ip-init-${idx + 1}`,
    name: formatArchiveFilename(item.label, item.src),
    src: item.src,
    sourceSrc: item.src,
    width: 1920,
    height: 1080,
    bytesSize: 420000 + idx * 85000,
    originalSize: 0,
    findings: idx === 1 ? ['EXIF', 'PNG tEXt', 'AI Prompt/Workflow Chunk'] : [],
    colorSpace: 'sRGB IEC61966-2.1',
    srgbCompliant: true,
    sha256: '',
    originalSha256: '',
    sanitized: idx !== 1,
    sanitizedBytes: null,
  }));
}

const MANIFEST_STORAGE_KEY = 'v10_ip_clearance_manifest_v1';
const BRAND_STORAGE_KEY = 'v10_ip_clearance_brand_v1';

const DEFAULT_MANIFEST = {
  dossierRef: 'IP-CLEAR-2026-8904',
  clientEntity: 'Geneva Sovereign Luxury Holdings SA',
  campaignTitle: 'Global Q4 Flagship OOH, Print & Digital Campaign',
  territory: 'Worldwide (Perpetual Global Commercial Territory)',
  exclusivity: 'Full Commercial Buyout — Exclusive to Client Entity',
  term: 'Perpetual / Irrevocable upon 100% Final Invoice Settlement',
  channels: 'Broadcast, OOH/DOOH, Paid Social, Print Catalogs, E-Commerce & Packaging',
  authorizedOfficer: 'Julian Vance, Chief Legal & Creative Officer',
  warrantyClause:
    'Agency certifies that all sanitized master deliverables listed below contain zero residual EXIF, XMP, PNG tEXt/iTXt, or generative prompt/workflow metadata, conform to clean sRGB IEC61966-2.1 geometry, and match their cryptographic SHA-256 fingerprints.',
};

function readStoredObject(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return { ...fallback };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { ...fallback };
    return { ...fallback, ...parsed };
  } catch {
    return { ...fallback };
  }
}

export default function IpClearanceDossierStudio({ isProUnlocked, isAdmin, openLicenseModal }) {
  const [brand, setBrand] = useState(() => readStoredObject(BRAND_STORAGE_KEY, DEFAULT_AGENCY_BRAND));
  const [manifest, setManifest] = useState(() => readStoredObject(MANIFEST_STORAGE_KEY, DEFAULT_MANIFEST));
  const [records, setRecords] = useState(() => buildInitialBatch());
  const [selectedSrc, setSelectedSrc] = useState(() => buildInitialBatch()[0]?.src || '');
  const [highlightedId, setHighlightedId] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  const fileInputRef = useRef(null);
  const jsonInputRef = useRef(null);
  const recordsRef = useRef(records);
  const inFlightKeysRef = useRef(new Set());
  const rowRefs = useRef({});
  const highlightTimerRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    recordsRef.current = records;
    if (records.length === 0) setConfirmClear(false);
  }, [records]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MANIFEST_STORAGE_KEY, JSON.stringify(manifest));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [manifest]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify(brand));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [brand]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const notify = useCallback((text, tone = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ text, tone });
    toastTimerRef.current = setTimeout(() => {
      setToast((cur) => (cur?.text === text ? null : cur));
    }, 3400);
  }, []);

  const highlightExistingRow = useCallback((recordId) => {
    if (!recordId) return;
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    setHighlightedId(recordId);
    const el = rowRefs.current[recordId];
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    highlightTimerRef.current = setTimeout(() => {
      setHighlightedId((cur) => (cur === recordId ? '' : cur));
    }, 1800);
  }, []);

  // Compute genuine Web Crypto SHA-256 digests & dimensions for initial demo items on mount
  useEffect(() => {
    let active = true;
    const initialSnapshot = recordsRef.current;
    (async () => {
      const updates = new Map();
      await Promise.all(
        initialSnapshot.map(async (rec) => {
          if (rec.sha256) return;
          try {
            const resp = await fetch(rec.src);
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            const buf = await resp.arrayBuffer();
            const [hash, dims] = await Promise.all([
              sha256Hex(buf),
              probeImageDimensions(rec.src),
            ]);
            updates.set(rec.id, {
              sha256: hash,
              originalSha256: hash,
              bytesSize: buf.byteLength,
              originalSize: buf.byteLength,
              width: dims.width,
              height: dims.height,
            });
          } catch {
            const fallback = await sha256Hex(new TextEncoder().encode(`${rec.name}|${rec.src}`).buffer);
            updates.set(rec.id, { sha256: fallback, originalSha256: fallback });
          }
        })
      );
      if (active && updates.size > 0) {
        setRecords((prev) =>
          prev.map((rec) => (updates.has(rec.id) ? { ...rec, ...updates.get(rec.id) } : rec))
        );
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const addedSrcs = useMemo(() => {
    const set = new Set();
    for (const rec of records) {
      if (rec?.sourceSrc && !rec.sourceSrc.startsWith('data:')) {
        set.add(rec.sourceSrc);
      }
      if (rec?.src && !rec.src.startsWith('data:')) {
        set.add(rec.src);
      }
    }
    return set;
  }, [records]);

  const stats = useMemo(() => {
    const clean = records.filter((r) => r.findings.length === 0 && r.srgbCompliant).length;
    const flagged = records.length - clean;
    const totalFlags = records.reduce(
      (sum, r) => sum + r.findings.length + (r.srgbCompliant ? 0 : 1),
      0
    );
    return { total: records.length, clean, flagged, totalFlags };
  }, [records]);

  const hasFiles = stats.total > 0;
  const hasFlagged = stats.flagged > 0;
  const isAllCleared = hasFiles && !hasFlagged;

  const auditUploadedFile = useCallback(async (file) => {
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const meta = inspectBinaryMetadata(bytes);
    const hash = await sha256Hex(buf);
    const dataUrl = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.readAsDataURL(file);
    });
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = dataUrl;
    });
    return {
      id: `ip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: file.name,
      src: dataUrl,
      sourceSrc: '',
      width: img.naturalWidth || 0,
      height: img.naturalHeight || 0,
      bytesSize: buf.byteLength,
      originalSize: buf.byteLength,
      findings: meta.findings,
      colorSpace: meta.colorSpace,
      srgbCompliant: meta.srgbCompliant,
      sha256: hash,
      originalSha256: hash,
      sanitized: meta.findings.length === 0 && meta.srgbCompliant,
      sanitizedBytes: null,
    };
  }, []);

  const handleFiles = async (fileList) => {
    const arr = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (!arr.length) return;
    setBusy(true);
    try {
      const next = [];
      let skippedDuplicates = 0;
      let firstDuplicateId = '';

      for (const f of arr) {
        // Fast pre-check by filename + size against existing ledger & current upload batch
        const preExisting = findDuplicateRecord([...next, ...recordsRef.current], {
          name: f.name,
          bytesSize: f.size,
        });
        if (preExisting) {
          skippedDuplicates += 1;
          if (!firstDuplicateId) firstDuplicateId = preExisting.id;
          continue;
        }

        const audited = await auditUploadedFile(f);

        // Authoritative post-hash check by SHA-256 + filename/size
        const hashExisting = findDuplicateRecord([...next, ...recordsRef.current], {
          name: audited.name,
          bytesSize: audited.bytesSize,
          sha256: audited.sha256,
        });
        if (hashExisting) {
          skippedDuplicates += 1;
          if (!firstDuplicateId) firstDuplicateId = hashExisting.id;
          continue;
        }

        next.push(audited);
      }

      if (next.length > 0) {
        setRecords((prev) => {
          const fresh = next.filter(
            (item) =>
              !findDuplicateRecord(prev, {
                name: item.name,
                bytesSize: item.bytesSize,
                sha256: item.sha256,
              })
          );
          return fresh.length ? [...fresh, ...prev] : prev;
        });
        setSelectedSrc(next[0].src);
        notify(
          skippedDuplicates > 0
            ? `Audited ${next.length} file(s) · ${skippedDuplicates} duplicate(s) skipped`
            : `Audited ${next.length} file(s) with Web Crypto SHA-256`
        );
      } else if (skippedDuplicates > 0) {
        highlightExistingRow(firstDuplicateId);
        notify('Already in audit batch', 'info');
      }
    } catch {
      notify('Could not decode one or more image files', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleLoadBatchSamples = async () => {
    setBusy(true);
    try {
      const pool = [
        ...getCategoryAssets('watches').slice(0, 2),
        ...getCategoryAssets('billboards').slice(0, 2),
        ...getCategoryAssets('yachtsAndJets').slice(0, 2),
      ].filter(Boolean);
      const toAdd = [];
      let skippedExisting = 0;

      for (const item of pool) {
        // Skip any archive asset already present in the ledger WITHOUT altering its forensic status
        if (findDuplicateRecord([...toAdd, ...recordsRef.current], { sourceSrc: item.src })) {
          skippedExisting += 1;
          continue;
        }
        try {
          const { url: workingSrc, buf } = await fetchFirstWorkingAssetBuffer(item);
          const bytes = new Uint8Array(buf);
          const meta = inspectBinaryMetadata(bytes);
          const [hash, dims] = await Promise.all([
            sha256Hex(buf),
            probeImageDimensions(workingSrc),
          ]);
          const filename = formatArchiveFilename(item.label, workingSrc);
          if (
            findDuplicateRecord([...toAdd, ...recordsRef.current], {
              sourceSrc: item.src,
              name: filename,
              bytesSize: buf.byteLength,
              sha256: hash,
            })
          ) {
            skippedExisting += 1;
            continue;
          }
          toAdd.push({
            id: `ip-v10-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            name: filename,
            src: workingSrc,
            sourceSrc: item.src,
            width: dims.width,
            height: dims.height,
            bytesSize: buf.byteLength,
            originalSize: buf.byteLength,
            findings: meta.findings,
            colorSpace: meta.colorSpace,
            srgbCompliant: meta.srgbCompliant,
            sha256: hash,
            originalSha256: hash,
            sanitized: meta.findings.length === 0 && meta.srgbCompliant,
            sanitizedBytes: null,
          });
        } catch {
          // Skip any unreachable sample without aborting the batch
        }
      }

      if (toAdd.length > 0) {
        let actuallyAdded = 0;
        setRecords((prev) => {
          const fresh = toAdd.filter(
            (candidate) =>
              !findDuplicateRecord(prev, {
                sourceSrc: candidate.sourceSrc,
                name: candidate.name,
                bytesSize: candidate.bytesSize,
                sha256: candidate.sha256,
              })
          );
          actuallyAdded = fresh.length;
          return fresh.length > 0 ? [...fresh, ...prev] : prev;
        });
        setSelectedSrc(toAdd[0].sourceSrc || toAdd[0].src);
        setConfirmClear(false);
        const addedCount = actuallyAdded || toAdd.length;
        notify(
          skippedExisting > 0
            ? `Added ${addedCount} new V10 archive sample(s) · ${skippedExisting} already in ledger (preserved)`
            : `Added & SHA-256 hashed ${addedCount} new V10 archive sample(s)`
        );
      } else if (skippedExisting > 0) {
        notify(
          `All ${skippedExisting} V10 archive samples are already in the audit ledger (existing statuses preserved)`,
          'info'
        );
      } else {
        notify('Sample batch load failed', 'error');
      }
    } catch {
      notify('Sample batch load failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleAddSingleV10 = async (item) => {
    if (!item?.src) return;
    const itemKey = canonicalV10AssetKey(item.src) || item.src;

    // Instant pre-fetch duplicate check by canonical archive source
    const preDup = findDuplicateRecord(recordsRef.current, { sourceSrc: item.src });
    if (preDup) {
      setSelectedSrc(preDup.sourceSrc || preDup.src);
      highlightExistingRow(preDup.id);
      notify('Already in audit batch', 'info');
      return;
    }

    // Prevent concurrent double-click race conditions
    if (inFlightKeysRef.current.has(itemKey)) {
      notify('Already in audit batch', 'info');
      return;
    }
    inFlightKeysRef.current.add(itemKey);

    try {
      const { url: workingSrc, buf } = await fetchFirstWorkingAssetBuffer(item);
      const meta = inspectBinaryMetadata(new Uint8Array(buf));
      const [hash, dims] = await Promise.all([
        sha256Hex(buf),
        probeImageDimensions(workingSrc),
      ]);
      const filename = formatArchiveFilename(item.label, workingSrc);

      // Post-hash duplicate check (filename + size + SHA-256 hash)
      const postDup = findDuplicateRecord(recordsRef.current, {
        sourceSrc: item.src,
        name: filename,
        bytesSize: buf.byteLength,
        sha256: hash,
      });
      if (postDup) {
        setSelectedSrc(postDup.sourceSrc || postDup.src);
        highlightExistingRow(postDup.id);
        notify('Already in audit batch', 'info');
        return;
      }

      const newRecord = {
        id: `ip-one-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: filename,
        src: workingSrc,
        sourceSrc: item.src,
        width: dims.width,
        height: dims.height,
        bytesSize: buf.byteLength,
        originalSize: buf.byteLength,
        findings: meta.findings,
        colorSpace: meta.colorSpace,
        srgbCompliant: meta.srgbCompliant,
        sha256: hash,
        originalSha256: hash,
        sanitized: meta.findings.length === 0 && meta.srgbCompliant,
        sanitizedBytes: null,
      };

      let duplicateInUpdater = null;
      setRecords((prev) => {
        const existing = findDuplicateRecord(prev, {
          sourceSrc: item.src,
          name: filename,
          bytesSize: buf.byteLength,
          sha256: hash,
        });
        if (existing) {
          duplicateInUpdater = existing;
          return prev;
        }
        return [newRecord, ...prev];
      });

      if (duplicateInUpdater) {
        highlightExistingRow(duplicateInUpdater.id);
        notify('Already in audit batch', 'info');
        return;
      }

      setSelectedSrc(item.src);
      notify(`Audited & hashed ${item.label}`);
    } catch {
      notify('Failed to inspect V10 sample', 'error');
    } finally {
      inFlightKeysRef.current.delete(itemKey);
    }
  };

  const handleRemoveRecord = useCallback((id) => {
    setRecords((prev) => {
      const next = prev.filter((x) => x.id !== id);
      return next;
    });
  }, []);

  const handleClearBatch = useCallback(() => {
    setRecords([]);
    setSelectedSrc('');
    setConfirmClear(false);
    notify('Cleared audit batch', 'info');
  }, [notify]);

  const handleSanitizeAll = async () => {
    setBusy(true);
    try {
      const cleaned = [];
      for (const rec of records) {
        const res = await sanitizeImageToCleanSrgb(rec.src);
        cleaned.push({
          ...rec,
          src: res.dataUrl,
          sourceSrc: rec.sourceSrc || (!rec.src.startsWith('data:') ? rec.src : ''),
          width: res.width,
          height: res.height,
          bytesSize: res.size,
          originalSize: rec.originalSize || rec.bytesSize,
          findings: [],
          colorSpace: 'sRGB IEC61966-2.1 (Sanitized)',
          srgbCompliant: true,
          sha256: res.sha256,
          originalSha256: rec.originalSha256 || rec.sha256,
          sanitized: true,
          sanitizedBytes: res.bytes,
        });
      }
      setRecords(cleaned);
      notify(`Sanitized ${cleaned.length} assets to 0-EXIF sRGB + recomputed SHA-256 hashes`);
    } catch (err) {
      console.error(err);
      notify('Sanitization failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  const buildDossierPdfBlob = async (activeRecords) => {
    const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#ffffff' });
    const logoJpeg = brand.enabled && brand.logoDataUrl ? await imageUrlToPdfJpeg(brand.logoDataUrl, 160, 160) : null;
    const allCleared =
      activeRecords.length > 0 &&
      activeRecords.every((r) => r.findings.length === 0 && r.srgbCompliant);
    const flaggedFileCount = activeRecords.filter((r) => r.findings.length > 0 || !r.srgbCompliant).length;
    const totalFlagChunks = activeRecords.reduce(
      (sum, r) => sum + r.findings.length + (r.srgbCompliant ? 0 : 1),
      0
    );
    const accent = allCleared
      ? brand.enabled && brand.accentColor
        ? brand.accentColor
        : '#10B981'
      : '#DC2626';

    drawAgencyPdfHeader(pdf, brand, {
      title: allCleared
        ? 'CERTIFIED COMMERCIAL IP & TECHNICAL CLEARANCE DOSSIER'
        : 'PRE-SANITIZATION AUDIT REPORT (FAIL / FLAGGED)',
      subtitle: allCleared
        ? 'VERIFIED 0-EXIF · sRGB · SHA-256 CRYPTOGRAPHIC MANIFEST'
        : 'NON-CERTIFIED DIAGNOSTIC AUDIT — CLEARANCE & WARRANTY WITHHELD',
      docRef: manifest.dossierRef,
      logoJpeg,
      isProUnlocked,
    });

    let y = 110;
    pdf.rect(40, y, 515, 96, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.7 });
    pdf.text('COMMERCIAL IP TRANSFER & LICENSING MANIFEST', 52, y + 16, { size: 8.5, font: 'F2', color: '#0f172a' });
    pdf.text(`Assignor (Agency): ${brand.agencyName}   |   Assignee (Client): ${manifest.clientEntity}`, 52, y + 32, { size: 8.2, font: 'F1', color: '#1e293b' });
    pdf.text(`Campaign: ${manifest.campaignTitle}`, 52, y + 46, { size: 8.2, font: 'F2', color: '#0f172a' });
    pdf.text(`Territory: ${manifest.territory}   |   Exclusivity: ${manifest.exclusivity}`, 52, y + 60, { size: 8, font: 'F1', color: '#334155' });
    pdf.text(`Term: ${manifest.term}`, 52, y + 74, { size: 8, font: 'F1', color: '#334155' });
    pdf.text(`Authorized Media: ${manifest.channels}`, 52, y + 87, { size: 7.5, font: 'F1', color: '#475569' });
    y += 110;

    // Forensic Warranty Box (ONLY certified when all files have 0 residual chunks & sRGB)
    if (allCleared) {
      pdf.rect(40, y, 515, 52, { fill: '#090b10', stroke: accent, lineWidth: 1 });
      pdf.text('METADATA SANITIZATION & BRAND-SAFETY WARRANTY (CERTIFIED)', 52, y + 16, { size: 8, font: 'F2', color: accent });
      pdf.paragraph(manifest.warrantyClause, 52, y + 29, { size: 7.8, leading: 10.5, maxChars: 92, color: '#e2e8f0' });
    } else {
      pdf.rect(40, y, 515, 56, { fill: '#fef2f2', stroke: '#dc2626', lineWidth: 1.1 });
      pdf.text(
        `AUDIT STATUS: FAILED — ${flaggedFileCount} FLAGGED FILE(S) / ${totalFlagChunks} RESIDUAL CHUNK(S) DETECTED`,
        52,
        y + 16,
        { size: 8, font: 'F2', color: '#b91c1c' }
      );
      pdf.paragraph(
        'CLEARANCE WITHHELD: The signed Commercial IP Brand-Safety Warranty Clause (0 residual EXIF, XMP, PNG tEXt/iTXt, or AI prompt metadata) is strictly omitted from this Pre-Sanitization Audit Report. Sanitize all flagged assets via 1-Click Clean Strip Metadata and re-export to issue a Certified Clearance Dossier.',
        52,
        y + 29,
        { size: 7.6, leading: 10, maxChars: 94, color: '#7f1d1d' }
      );
    }
    y += allCleared ? 66 : 70;

    // Asset Hash Ledger
    pdf.text(`CRYPTOGRAPHIC SHA-256 ASSET FINGERPRINT LEDGER (${activeRecords.length} MASTERS)`, 40, y, { size: 9, font: 'F2', color: '#0f172a' });
    y += 10;
    pdf.rect(40, y, 515, 20, { fill: '#0f172a' });
    pdf.text('ASSET & GEOMETRY', 48, y + 13, { size: 7.5, font: 'F2', color: '#ffffff' });
    pdf.text('METADATA / COLOR', 250, y + 13, { size: 7.5, font: 'F2', color: '#ffffff' });
    pdf.text('STATUS', 545, y + 13, { size: 7.5, font: 'F2', color: accent, align: 'right' });
    y += 20;

    activeRecords.forEach((rec, idx) => {
      if (y > 685) {
        pdf.addPage('#ffffff');
        drawAgencyPdfHeader(pdf, brand, {
          title: allCleared ? 'IP CLEARANCE SHA-256 LEDGER (CONTINUED)' : 'PRE-SANITIZATION AUDIT LEDGER (CONTINUED)',
          subtitle: manifest.clientEntity,
          docRef: manifest.dossierRef,
          logoJpeg,
          isProUnlocked,
        });
        y = 114;
      }
      const rowH = 38;
      const isClean = rec.findings.length === 0 && rec.srgbCompliant;
      const issueTags = [...rec.findings, ...(!rec.srgbCompliant ? ['Non-sRGB ICC'] : [])];
      pdf.rect(40, y, 515, rowH, { fill: idx % 2 === 0 ? '#ffffff' : '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.4 });
      pdf.text(`${rec.name.slice(0, 34)}  (${rec.width}x${rec.height}px)`, 48, y + 13, { size: 8, font: 'F2', color: '#0f172a' });
      pdf.text(
        isClean ? `0 EXIF / 0 AI Chunks | ${rec.colorSpace}` : `FLAGGED: ${issueTags.join(', ')}`,
        250,
        y + 13,
        { size: 7.5, font: 'F1', color: isClean ? '#059669' : '#dc2626' }
      );
      pdf.text(isClean ? 'CLEARED' : 'FAIL / FLAGGED', 545, y + 13, {
        size: 7.8,
        font: 'F2',
        color: isClean ? '#059669' : '#dc2626',
        align: 'right',
      });
      pdf.text(`SHA-256: ${rec.sha256 || 'pending'}`, 48, y + 29, { size: 6.8, font: 'F1', color: '#475569' });
      y += rowH;
    });

    y += 18;
    if (y > 700) {
      pdf.addPage('#ffffff');
      drawAgencyPdfHeader(pdf, brand, {
        title: allCleared ? 'IP CLEARANCE EXECUTION & SIGNATURE' : 'PRE-SANITIZATION AUDIT SUMMARY (UNSIGNED)',
        subtitle: manifest.clientEntity,
        docRef: manifest.dossierRef,
        logoJpeg,
        isProUnlocked,
      });
      y = 116;
    }

    if (allCleared) {
      pdf.rect(40, y, 515, 76, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.8 });
      pdf.text('EXECUTION & COUNTERSIGNATURE', 52, y + 18, { size: 8.5, font: 'F2', color: '#0f172a' });
      pdf.text(`Authorized Officer: ${manifest.authorizedOfficer}`, 52, y + 36, { size: 8.2, font: 'F1', color: '#334155' });
      pdf.text(`Date Issued: ${new Date().toISOString().slice(0, 10)}   |   Dossier ID: ${manifest.dossierRef}`, 52, y + 52, { size: 8, font: 'F1', color: '#475569' });
      pdf.line(350, y + 54, 535, y + 54, { stroke: '#0f172a', lineWidth: 0.8 });
      pdf.text(brand.agencyName, 442, y + 48, { size: 9.5, font: 'F4', color: '#0f172a', align: 'center' });
      pdf.text('Authorized Agency Signature', 442, y + 66, { size: 7, font: 'F1', color: '#64748b', align: 'center' });
    } else {
      pdf.rect(40, y, 515, 68, { fill: '#fef2f2', stroke: '#fca5a5', lineWidth: 0.9 });
      pdf.text('CLEARANCE WITHHELD — UNSIGNED DIAGNOSTIC REPORT', 52, y + 18, { size: 8.5, font: 'F2', color: '#b91c1c' });
      pdf.text(`Audit Timestamp: ${new Date().toISOString().slice(0, 10)}   |   Dossier ID: ${manifest.dossierRef}`, 52, y + 36, { size: 8, font: 'F1', color: '#7f1d1d' });
      pdf.text('Signature omitted: Strip residual metadata from all flagged files before legal sign-off or client delivery.', 52, y + 52, { size: 7.6, font: 'F1', color: '#991b1b' });
    }

    return pdf.buildBlob();
  };

  const handleExportPdf = async () => {
    if (records.length === 0) return;
    setBusy(true);
    try {
      const allCleared = records.every((r) => r.findings.length === 0 && r.srgbCompliant);
      const blob = await buildDossierPdfBlob(records);
      triggerDownload(
        blob,
        allCleared
          ? `${manifest.dossierRef}-Certified-IP-Clearance-Dossier.pdf`
          : `${manifest.dossierRef}-PRE-SANITIZATION-AUDIT-FAIL.pdf`
      );
      notify(
        allCleared
          ? 'Exported Certified Commercial IP Clearance Dossier Vector PDF'
          : 'Exported Pre-Sanitization Audit Report PDF (FAIL — Warranty Withheld)',
        allCleared ? 'success' : 'info'
      );
    } catch (err) {
      console.error(err);
      notify('PDF export error', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleExportSanitizedZip = async () => {
    if (records.length === 0) return;
    if (records.some((r) => r.findings.length > 0 || !r.srgbCompliant)) {
      notify('Clean all flagged files with 1-Click Clean Strip Metadata before exporting the Certified .ZIP + PDF', 'error');
      return;
    }
    setBusy(true);
    try {
      const sanitizedList = [];
      const files = {};
      for (let i = 0; i < records.length; i++) {
        const rec = records[i];
        const res = await sanitizeImageToCleanSrgb(rec.src);
        const cleanRec = {
          ...rec,
          src: res.dataUrl,
          sourceSrc: rec.sourceSrc || (!rec.src.startsWith('data:') ? rec.src : ''),
          width: res.width,
          height: res.height,
          bytesSize: res.size,
          originalSize: rec.originalSize || rec.bytesSize,
          findings: [],
          colorSpace: 'sRGB IEC61966-2.1 (Sanitized)',
          srgbCompliant: true,
          sha256: res.sha256,
          originalSha256: rec.originalSha256 || rec.sha256,
          sanitized: true,
          sanitizedBytes: res.bytes,
        };
        sanitizedList.push(cleanRec);
        const cleanName = rec.name.replace(/\.[^.]+$/, '') + '-clean-srgb.jpg';
        files[`sanitized-masters/${String(i + 1).padStart(2, '0')}-${cleanName}`] = res.bytes;
      }
      setRecords(sanitizedList);

      const pdfBlob = await buildDossierPdfBlob(sanitizedList);
      files['00-Certified-IP-Clearance-Dossier.pdf'] = new Uint8Array(await pdfBlob.arrayBuffer());
      files['01-SHA256-CHECKSUMS.txt'] = strToU8(
        sanitizedList.map((r) => `${r.sha256}  ${r.name}  (${r.width}x${r.height}px | 0 EXIF | sRGB)`).join('\n')
      );
      files['02-commercial-ip-manifest.json'] = strToU8(
        JSON.stringify(
          {
            dossierRef: manifest.dossierRef,
            agency: brand.agencyName,
            manifest,
            assets: sanitizedList.map((rec) => {
              const copy = { ...rec };
              delete copy.sanitizedBytes;
              delete copy.src;
              return copy;
            }),
          },
          null,
          2
        )
      );

      const zipped = zipSync(files, { level: 6 });
      triggerDownload(new Blob([zipped], { type: 'application/zip' }), `${manifest.dossierRef}-Certified-Clean-Master-Pack.zip`);
      notify('Exported Certified IP Dossier PDF + Sanitized Clean Master .ZIP');
    } catch (err) {
      console.error(err);
      notify('ZIP export failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleResetManifestDefaults = useCallback(() => {
    setManifest({ ...DEFAULT_MANIFEST });
    try {
      window.localStorage.removeItem(MANIFEST_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    notify('Commercial IP Transfer Manifest reset to B2B defaults', 'info');
  }, [notify]);

  const handleSaveJson = () => {
    const cleanRecords = records.map((rec) => {
      const copy = { ...rec };
      delete copy.sanitizedBytes;
      return copy;
    });
    const blob = new Blob(
      [JSON.stringify({ schema: 'v10-ip-clearance-v1', brand, manifest, records: cleanRecords }, null, 2)],
      { type: 'application/json' }
    );
    triggerDownload(blob, `${manifest.dossierRef}.v10.json`);
    notify('Saved IP Clearance Manifest & Session (.JSON)');
  };

  const handleLoadJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (parsed.brand && typeof parsed.brand === 'object') {
          setBrand({ ...DEFAULT_AGENCY_BRAND, ...parsed.brand });
        }
        if (parsed.manifest && typeof parsed.manifest === 'object') {
          setManifest({ ...DEFAULT_MANIFEST, ...parsed.manifest });
        } else if (parsed.dossierRef || parsed.clientEntity || parsed.warrantyClause) {
          // Support standalone manifest-only .JSON payloads as well
          setManifest((prev) => ({ ...prev, ...parsed }));
        }
        if (Array.isArray(parsed.records)) {
          const deduped = [];
          for (const rec of parsed.records) {
            if (!rec || !rec.src) continue;
            if (
              findDuplicateRecord(deduped, {
                sourceSrc: rec.sourceSrc || rec.src,
                name: rec.name,
                bytesSize: rec.bytesSize,
                sha256: rec.sha256,
              })
            ) {
              continue;
            }
            deduped.push({
              ...rec,
              sourceSrc: rec.sourceSrc || (!String(rec.src).startsWith('data:') ? rec.src : ''),
            });
          }
          setRecords(deduped);
        }
        notify('Loaded IP Clearance Manifest & Session (.JSON)');
      } catch {
        notify('Invalid JSON file', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex-1 bg-[radial-gradient(ellipse_at_top,#101d1d_0%,#07090e_62%)] min-w-0 overflow-x-hidden">
      <div className="max-w-[1520px] mx-auto px-4 sm:px-6 py-5 space-y-5 min-w-0">
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className={`fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl font-black text-xs shadow-2xl flex items-center gap-2 border transition-all ${
              toast.tone === 'info'
                ? 'bg-[#121722]/95 border-amber-400/45 text-amber-200 backdrop-blur-md'
                : toast.tone === 'error'
                ? 'bg-rose-500 border-rose-400 text-white'
                : 'bg-emerald-500 border-emerald-400 text-black'
            }`}
          >
            {toast.tone === 'info' ? (
              <Info className="w-4 h-4 text-amber-400 shrink-0" />
            ) : toast.tone === 'error' ? (
              <ShieldAlert className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        <WhiteLabelAgencyBar
          brand={brand}
          onChange={setBrand}
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
        />

        {/* Forensic Status Banner + Primary Actions */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 min-w-0">
          <div className="xl:col-span-5 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4">
              <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Audited Files</div>
              <div className="text-3xl font-black text-white mt-1">{stats.total}</div>
              <div className="text-[10px] text-zinc-500">Web Crypto SHA-256</div>
            </div>
            <div className="rounded-2xl border border-emerald-500/35 bg-emerald-950/20 p-4">
              <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400">IP Clean</div>
              <div className="text-3xl font-black text-emerald-300 mt-1">{stats.clean}</div>
              <div className="text-[10px] text-zinc-400">0 EXIF · sRGB</div>
            </div>
            <div
              className={`rounded-2xl border p-4 ${
                hasFlagged
                  ? 'border-rose-500/40 bg-rose-950/20'
                  : isAllCleared
                  ? 'border-emerald-500/35 bg-emerald-950/15'
                  : 'border-white/10 bg-[#0d1119]'
              }`}
            >
              <div
                className={`text-[10px] font-black uppercase tracking-widest ${
                  hasFlagged ? 'text-rose-400' : isAllCleared ? 'text-emerald-400' : 'text-zinc-400'
                }`}
              >
                Flagged Files
              </div>
              <div
                className={`text-3xl font-black mt-1 ${
                  hasFlagged ? 'text-rose-300' : isAllCleared ? 'text-emerald-300' : 'text-zinc-300'
                }`}
              >
                {stats.flagged}
              </div>
              <div className="text-[10px] text-zinc-400">
                {stats.totalFlags > 0
                  ? `${stats.totalFlags} AI / EXIF ${stats.totalFlags === 1 ? 'Chunk' : 'Chunks'} Detected`
                  : isAllCleared
                  ? '0 Residual Chunks — All Clear'
                  : '0 Residual Chunks'}
              </div>
            </div>
          </div>

          <div className="xl:col-span-7 rounded-2xl border border-white/10 bg-[#0d1119] p-4 flex flex-col justify-between gap-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Fingerprint className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-xs font-black uppercase tracking-wider text-white truncate">
                  Cryptographic Sanitizer &amp; Clearance Exports
                </span>
              </div>
              <V10StockMasterBadge src={selectedSrc} compact />
            </div>

            {hasFlagged ? (
              <div
                role="alert"
                className="px-3 py-2 rounded-xl border border-rose-500/40 bg-rose-950/25 text-[11px] text-rose-200 flex items-center gap-2"
              >
                <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                <span>
                  <strong className="text-rose-100">Certified Export Locked:</strong> {stats.flagged} flagged{' '}
                  {stats.flagged === 1 ? 'file' : 'files'} ({stats.totalFlags} residual{' '}
                  {stats.totalFlags === 1 ? 'chunk' : 'chunks'}). Run{' '}
                  <strong className="text-amber-300">1-Click Clean Strip Metadata</strong> first to unlock Certified Clean .ZIP + PDF.
                </span>
              </div>
            ) : isAllCleared ? (
              <div className="px-3 py-2 rounded-xl border border-emerald-500/35 bg-emerald-950/20 text-[11px] text-emerald-200 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  <strong className="text-emerald-100">Clearance Verified:</strong> All {stats.total}{' '}
                  {stats.total === 1 ? 'file' : 'files'} passed 0-EXIF sRGB audit — Certified Clean .ZIP + PDF &amp; Dossier PDF unlocked.
                </span>
              </div>
            ) : (
              <div className="px-3 py-2 rounded-xl border border-white/10 bg-black/30 text-[11px] text-zinc-400 flex items-center gap-2">
                <Info className="w-4 h-4 text-zinc-500 shrink-0" />
                <span>Upload campaign masters or add V10 archive assets below to run forensic metadata inspection.</span>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy || !hasFiles}
                onClick={handleSanitizeAll}
                className={`px-3.5 py-2 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                  hasFlagged
                    ? 'bg-amber-400 hover:bg-amber-300 text-black ring-2 ring-amber-300/50 shadow-[0_0_20px_rgba(251,191,36,0.28)] cursor-pointer'
                    : hasFiles
                    ? 'bg-amber-400/90 hover:bg-amber-300 text-black cursor-pointer'
                    : 'bg-white/5 border border-white/10 text-zinc-500'
                }`}
              >
                <Wand2 className="w-4 h-4 shrink-0" />
                <span>
                  {hasFlagged
                    ? `1-Click Clean Strip Metadata (${stats.flagged} Flagged)`
                    : '1-Click Clean Strip Metadata'}
                </span>
              </button>
              <button
                type="button"
                disabled={busy || !isAllCleared}
                onClick={handleExportSanitizedZip}
                title={
                  hasFlagged
                    ? `Clean ${stats.flagged} flagged file(s) with 1-Click Clean Strip Metadata before exporting Certified Clean .ZIP + PDF`
                    : !hasFiles
                    ? 'Add at least 1 asset to enable export'
                    : 'Export Certified Clean sRGB Masters .ZIP + Signed Clearance Dossier PDF'
                }
                className={`px-3.5 py-2 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                  isAllCleared
                    ? 'bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 text-black shadow-[0_0_22px_rgba(52,211,153,0.25)] cursor-pointer disabled:opacity-50'
                    : hasFlagged
                    ? 'bg-rose-950/35 border border-rose-500/45 text-rose-200/85 cursor-not-allowed opacity-85'
                    : 'bg-white/5 border border-white/10 text-zinc-500 cursor-not-allowed opacity-45'
                }`}
              >
                {hasFlagged ? <Lock className="w-4 h-4 text-rose-400 shrink-0" /> : <FileArchive className="w-4 h-4 shrink-0" />}
                <span>
                  {busy
                    ? 'Processing...'
                    : hasFlagged
                    ? 'Clean Flagged Files First (.ZIP + PDF)'
                    : 'Export Certified Clean .ZIP + PDF'}
                </span>
              </button>
              <button
                type="button"
                disabled={busy || !hasFiles}
                onClick={handleExportPdf}
                title={
                  hasFlagged
                    ? 'Exports an unsigned Pre-Sanitization Audit Report (FAIL / FLAGGED) with Brand-Safety Warranty withheld'
                    : !hasFiles
                    ? 'Add at least 1 asset to enable PDF export'
                    : 'Export Signed Certified Commercial IP Clearance Dossier Vector PDF'
                }
                className={`px-3.5 py-2 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                  isAllCleared
                    ? 'bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 cursor-pointer'
                    : hasFlagged
                    ? 'bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/45 text-rose-200 cursor-pointer'
                    : 'bg-white/5 border border-white/10 text-zinc-500'
                }`}
              >
                {hasFlagged ? (
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                ) : (
                  <FileText className="w-4 h-4 text-emerald-300 shrink-0" />
                )}
                <span>{hasFlagged ? 'Pre-Sanitization Audit PDF (FAIL)' : 'Certified Dossier PDF'}</span>
              </button>
              <button
                type="button"
                onClick={handleSaveJson}
                title="Save Manifest & Session (.JSON)"
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 cursor-pointer"
              >
                <FileJson className="w-4 h-4" />
              </button>
              <input ref={jsonInputRef} type="file" accept=".json" onChange={handleLoadJson} className="hidden" />
              <button
                type="button"
                onClick={() => jsonInputRef.current?.click()}
                title="Load Manifest & Session (.JSON)"
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 cursor-pointer"
              >
                <FolderOpen className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Main 2-Column Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 min-w-0">
          {/* Left 7 Cols: Batch Auditor Dropzone + SHA-256 Ledger */}
          <div className="xl:col-span-7 space-y-5 min-w-0">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                handleFiles(e.dataTransfer.files);
              }}
              className={`rounded-2xl border-2 border-dashed p-5 text-center transition-all ${
                dragOver ? 'border-emerald-400 bg-emerald-500/10' : 'border-white/15 bg-[#0d1119]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => {
                  handleFiles(e.target.files);
                  e.target.value = '';
                }}
                className="hidden"
              />
              <h1 className="text-sm sm:text-base font-black text-white">
                Drop Campaign Masters for Binary AI-Metadata &amp; SHA-256 Forensic Inspection
              </h1>
              <p className="text-xs text-zinc-400 mt-1">
                Scans raw file bytes for EXIF, Adobe XMP, PNG tEXt/iTXt &amp; AI workflow prompts locally in-browser via Web Crypto API.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Batch Files</span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleLoadBatchSamples}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-amber-300 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>1-Click Load 6 V10 Archive Samples</span>
                </button>
              </div>
            </div>

            {/* Cryptographic Asset Ledger */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-black uppercase tracking-widest text-white">
                  Cryptographic SHA-256 &amp; Metadata Audit Ledger ({records.length})
                </h2>

                {records.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    {confirmClear ? (
                      <>
                        <button
                          type="button"
                          onClick={handleClearBatch}
                          className="px-2.5 py-1 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-[10px] font-black uppercase tracking-wider cursor-pointer transition-colors"
                        >
                          Confirm Clear ({records.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClear(false)}
                          className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 text-[10px] font-bold cursor-pointer transition-colors"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmClear(true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-400/40 text-zinc-300 hover:text-rose-200 text-[10px] font-black uppercase tracking-wider cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Clear batch</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {records.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 bg-black/30 py-8 px-4 text-center space-y-1">
                  <div className="text-xs font-bold text-zinc-300">No assets in the clearance batch yet</div>
                  <div className="text-[11px] text-zinc-500">
                    Drop files above, click &ldquo;1-Click Load 6 V10 Archive Samples&rdquo;, or select any asset from the archive panel.
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {records.map((rec) => {
                    const isClean = rec.findings.length === 0 && rec.srgbCompliant;
                    const rowFlags = [...rec.findings, ...(!rec.srgbCompliant ? ['Non-sRGB ICC'] : [])];
                    const isHighlighted = highlightedId === rec.id;
                    return (
                      <div
                        key={rec.id}
                        ref={(el) => {
                          if (el) rowRefs.current[rec.id] = el;
                          else delete rowRefs.current[rec.id];
                        }}
                        onClick={() => setSelectedSrc(rec.sourceSrc || rec.src)}
                        className={`rounded-xl border p-3.5 flex flex-col sm:flex-row gap-3 min-w-0 transition-all duration-300 ${
                          isHighlighted
                            ? 'border-amber-400 bg-amber-500/10 ring-2 ring-amber-400/75 shadow-[0_0_24px_rgba(251,191,36,0.22)]'
                            : isClean
                            ? 'border-emerald-500/30 bg-emerald-950/10'
                            : 'border-rose-500/45 bg-rose-950/15'
                        }`}
                      >
                        <div className="w-full sm:w-24 h-20 rounded-lg overflow-hidden bg-black border border-white/10 shrink-0">
                          <img
                            src={rec.src}
                            alt={rec.name}
                            loading="lazy"
                            decoding="async"
                            onError={(e) => {
                              if (rec.sourceSrc && e.currentTarget.src !== rec.sourceSrc) {
                                e.currentTarget.src = rec.sourceSrc;
                              }
                            }}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-black text-white truncate">{rec.name}</div>
                              <div className="text-[10px] font-mono text-zinc-400">
                                {rec.width}×{rec.height}px · {(rec.bytesSize / 1024).toFixed(1)} KB · {rec.colorSpace}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider flex items-center gap-1 ${
                                  isClean ? 'bg-emerald-400 text-black' : 'bg-rose-500 text-white'
                                }`}
                              >
                                {isClean ? <ShieldCheck className="w-3 h-3" /> : <ShieldAlert className="w-3 h-3" />}
                                {isClean
                                  ? 'CLEAN · 0 TAGS'
                                  : `${rowFlags.length} ${rowFlags.length === 1 ? 'EMBEDDED FLAG' : 'EMBEDDED FLAGS'}`}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemoveRecord(rec.id);
                                }}
                                title="Remove from batch"
                                aria-label={`Remove ${rec.name} from audit batch`}
                                className="w-6 h-6 rounded-lg bg-white/5 hover:bg-rose-500/25 border border-white/10 hover:border-rose-400/40 text-zinc-400 hover:text-rose-200 flex items-center justify-center cursor-pointer transition-colors"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {rowFlags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {rowFlags.map((f) => (
                                <span
                                  key={f}
                                  className="px-2 py-0.5 rounded bg-rose-500/20 border border-rose-400/40 text-[9px] font-black text-rose-200"
                                >
                                  Detected: {f}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/5 font-mono text-[10px] text-emerald-300/90 break-all">
                            <span className="text-zinc-500 select-none">SHA-256: </span>
                            {rec.sha256 || 'Computing digest...'}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right 5 Cols: Commercial IP Transfer Manifest + V10 Asset Library */}
          <div className="xl:col-span-5 space-y-5 min-w-0">
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>Commercial IP Transfer Manifest</span>
                </h2>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    title="Manifest edits automatically persist in localStorage"
                    className="px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-400/25 text-[9px] font-bold uppercase tracking-wider text-emerald-300"
                  >
                    Auto-Saved
                  </span>
                  <button
                    type="button"
                    onClick={handleSaveJson}
                    title="Export Manifest & Session (.JSON)"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[9.5px] font-bold text-zinc-200 hover:text-white cursor-pointer transition-colors"
                  >
                    <FileJson className="w-3 h-3 text-amber-300" />
                    <span>Save .JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => jsonInputRef.current?.click()}
                    title="Import Manifest & Session (.JSON)"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[9.5px] font-bold text-zinc-200 hover:text-white cursor-pointer transition-colors"
                  >
                    <FolderOpen className="w-3 h-3 text-emerald-300" />
                    <span>Load .JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetManifestDefaults}
                    title="Reset manifest fields to B2B defaults"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 hover:bg-rose-500/15 border border-white/10 hover:border-rose-400/35 text-[9.5px] font-bold text-zinc-400 hover:text-rose-200 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Dossier Reference</span>
                  <input
                    type="text"
                    value={manifest.dossierRef}
                    onChange={(e) => setManifest((m) => ({ ...m, dossierRef: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-mono text-white outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Client Entity</span>
                  <input
                    type="text"
                    value={manifest.clientEntity}
                    onChange={(e) => setManifest((m) => ({ ...m, clientEntity: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Campaign / Deliverable Scope</span>
                <input
                  type="text"
                  value={manifest.campaignTitle}
                  onChange={(e) => setManifest((m) => ({ ...m, campaignTitle: e.target.value }))}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                />
              </label>

              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Territory</span>
                <input
                  type="text"
                  value={manifest.territory}
                  onChange={(e) => setManifest((m) => ({ ...m, territory: e.target.value }))}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-200 outline-none"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Exclusivity</span>
                  <input
                    type="text"
                    value={manifest.exclusivity}
                    onChange={(e) => setManifest((m) => ({ ...m, exclusivity: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-200 outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">License Term</span>
                  <input
                    type="text"
                    value={manifest.term}
                    onChange={(e) => setManifest((m) => ({ ...m, term: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-200 outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Authorized Signatory / Officer</span>
                <input
                  type="text"
                  value={manifest.authorizedOfficer}
                  onChange={(e) => setManifest((m) => ({ ...m, authorizedOfficer: e.target.value }))}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                />
              </label>

              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Brand-Safety Warranty Clause</span>
                <textarea
                  rows={3}
                  value={manifest.warrantyClause}
                  onChange={(e) => setManifest((m) => ({ ...m, warrantyClause: e.target.value }))}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-300 outline-none resize-none"
                />
              </label>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 min-w-0">
              <V10AssetPicker
                title="Add V10 Archive Assets to Clearance Batch"
                groups={CATALOG_GROUPS}
                selectedSrc={selectedSrc}
                addedSrcs={addedSrcs}
                onSelect={handleAddSingleV10}
                searchPlaceholder="Search by filename or series (e.g. Jet, Yacht, Watch, 60.webp)..."
                pageSize={6}
                columns={3}
                compact
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
