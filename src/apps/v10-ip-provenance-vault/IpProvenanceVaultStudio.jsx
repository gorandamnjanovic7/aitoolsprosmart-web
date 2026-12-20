import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { zipSync, strToU8 } from 'fflate';
import {
  AlertTriangle, CheckCircle2, Crown, Download, Eraser, FileArchive, FileJson,
  FileText, Fingerprint, FolderOpen, Lock, RefreshCw, RotateCcw, ShieldAlert,
  ShieldCheck, Sparkles, Trash2, Upload
} from 'lucide-react';
import {
  DEFAULT_AGENCY_BRAND,
  WhiteLabelAgencyBar,
  drawAgencyPdfHeader,
} from '../shared/WhiteLabelAgencyBar';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import {
  buildPreloadedLeakySamplePng,
  normalizeCleanAscii,
  scanBinaryMetadata,
  scrubBinaryAsset,
  sha256Hex,
} from './provenanceEngine';

const CONFIG_STORAGE_KEY = 'v10_ip_provenance_vault_config_v1';
const BRAND_STORAGE_KEY = 'v10_ip_provenance_vault_brand_v1';
const FREE_UPLOAD_LIMIT = 3;

const DEFAULT_LICENSE_CONFIG = {
  clientName: 'Maison Aurelia Global Luxury Group',
  licenseId: 'V10-IP-2026-GLOBAL',
  copyrightNotice: '© 2026 Maison Aurelia — Perpetual Worldwide Commercial Rights',
  embedCopyright: true,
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

function formatBytes(n) {
  if (!n) return '0 B';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

function safeFilenameToken(str, fallback = 'V10-LICENSE') {
  const clean = String(str || '')
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');
  return clean || fallback;
}

function findDuplicateItem(list, { name, size, originalSha256 }) {
  const nameKey = String(name || '').trim().toLowerCase();
  const hashKey = String(originalSha256 || '').trim().toLowerCase();
  for (const item of list || []) {
    if (!item) continue;
    if (hashKey && item.originalSha256 && item.originalSha256.toLowerCase() === hashKey) {
      return item;
    }
    if (nameKey && size > 0 && item.name.trim().toLowerCase() === nameKey && item.size === size) {
      return item;
    }
  }
  return null;
}

export default function IpProvenanceVaultStudio({
  isProUnlocked,
  isAdmin,
  isSimulatingBuyer = false,
  openLicenseModal,
}) {
  const [brand, setBrand] = useState(() => readStoredObject(BRAND_STORAGE_KEY, DEFAULT_AGENCY_BRAND));
  const [licenseConfig, setLicenseConfig] = useState(() =>
    readStoredObject(CONFIG_STORAGE_KEY, DEFAULT_LICENSE_CONFIG)
  );
  const [items, setItems] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [highlightedId, setHighlightedId] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [confirmResetConfig, setConfirmResetConfig] = useState(false);
  const [busy, setBusy] = useState(false);
  const [scrubbingItemId, setScrubbingItemId] = useState('');
  const [statusBanner, setStatusBanner] = useState(null);

  const fileInputRef = useRef(null);
  const jsonInputRef = useRef(null);
  const itemsRef = useRef(items);
  const objectUrlsRef = useRef(new Set());
  const highlightTimerRef = useRef(null);

  const { clientName, licenseId, copyrightNotice, embedCopyright } = licenseConfig;

  const updateLicenseConfig = useCallback((patch) => {
    setLicenseConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const showStatus = useCallback((text, tone = 'success') => {
    setStatusBanner({ text, tone });
  }, []);

  useEffect(() => {
    itemsRef.current = items;
    if (items.length === 0) setConfirmClearAll(false);
  }, [items]);

  // Auto-save license config to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(licenseConfig));
    } catch {
      // Ignore storage quota or private browsing restrictions
    }
  }, [licenseConfig]);

  // Auto-save White-Label brand to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify(brand));
    } catch {
      // Ignore storage quota or private browsing restrictions
    }
  }, [brand]);

  const trackObjectUrl = useCallback((blob) => {
    const url = URL.createObjectURL(blob);
    objectUrlsRef.current.add(url);
    return url;
  }, []);

  const revokeObjectUrl = useCallback((url) => {
    if (!url) return;
    if (objectUrlsRef.current.has(url)) {
      URL.revokeObjectURL(url);
      objectUrlsRef.current.delete(url);
    }
  }, []);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const highlightItem = useCallback((id) => {
    if (!id) return;
    setSelectedId(id);
    setHighlightedId(id);
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = setTimeout(() => {
      setHighlightedId((cur) => (cur === id ? '' : cur));
    }, 1800);
  }, []);

  const loadDemoSamples = useCallback(
    async ({ announce = false } = {}) => {
      const sample1 = await buildPreloadedLeakySamplePng('Aurelia_Campaign_Hero_AI_Draft.png', 1);
      const sample2 = await buildPreloadedLeakySamplePng('Geneva_Billboard_OOH_Master.png', 2);
      const buildEntry = async (sample, idx) => {
        const scan = scanBinaryMetadata(sample.bytes);
        const origHash = await sha256Hex(sample.bytes);
        const thumbUrl = trackObjectUrl(new Blob([sample.bytes], { type: 'image/png' }));
        return {
          id: `demo-sample-${idx}-${Date.now()}`,
          isDemo: true,
          name: sample.name,
          size: sample.bytes.length,
          format: scan.format,
          rawBytes: sample.bytes,
          thumbUrl,
          scan,
          originalSha256: origHash,
          scrubbedBytes: null,
          scrubbedSha256: '',
          scrubbedScan: null,
          scrubbedExt: 'png',
          scrubbed: false,
          sealSignature: '',
          sealedMeta: null,
        };
      };
      const loaded = [await buildEntry(sample1, 1), await buildEntry(sample2, 2)];
      setItems((prev) => {
        const fresh = loaded.filter(
          (cand) =>
            !findDuplicateItem(prev, {
              name: cand.name,
              size: cand.size,
              originalSha256: cand.originalSha256,
            })
        );
        return fresh.length ? [...prev, ...fresh] : prev;
      });
      setSelectedId((cur) => cur || loaded[0].id);
      if (announce) {
        showStatus('Loaded 2 demo PNG masters with embedded AI prompt & GPS chunks for forensic testing.', 'info');
      }
    },
    [trackObjectUrl, showStatus]
  );

  // Pre-load realistic sample PNGs with embedded AI prompt tEXt chunks on mount
  useEffect(() => {
    let active = true;
    (async () => {
      const sample1 = await buildPreloadedLeakySamplePng('Aurelia_Campaign_Hero_AI_Draft.png', 1);
      const sample2 = await buildPreloadedLeakySamplePng('Geneva_Billboard_OOH_Master.png', 2);
      const buildEntry = async (sample, idx) => {
        const scan = scanBinaryMetadata(sample.bytes);
        const origHash = await sha256Hex(sample.bytes);
        const thumbUrl = trackObjectUrl(new Blob([sample.bytes], { type: 'image/png' }));
        return {
          id: `demo-sample-${idx}`,
          isDemo: true,
          name: sample.name,
          size: sample.bytes.length,
          format: scan.format,
          rawBytes: sample.bytes,
          thumbUrl,
          scan,
          originalSha256: origHash,
          scrubbedBytes: null,
          scrubbedSha256: '',
          scrubbedScan: null,
          scrubbedExt: 'png',
          scrubbed: false,
          sealSignature: '',
          sealedMeta: null,
        };
      };
      const loaded = [await buildEntry(sample1, 1), await buildEntry(sample2, 2)];
      if (active) {
        setItems(loaded);
        setSelectedId(loaded[0].id);
      } else {
        loaded.forEach((l) => revokeObjectUrl(l.thumbUrl));
      }
    })();
    return () => {
      active = false;
    };
  }, [trackObjectUrl, revokeObjectUrl]);

  const effectiveAgencyName = useMemo(() => {
    if (isProUnlocked && brand.enabled && brand.agencyName?.trim()) {
      return brand.agencyName.trim();
    }
    return brand.enabled && brand.agencyName?.trim()
      ? brand.agencyName.trim()
      : 'V10 Enterprise Agency Suite';
  }, [brand, isProUnlocked]);

  const currentCopyrightMeta = useMemo(
    () => ({
      copyright: copyrightNotice.trim() || 'All Rights Reserved',
      clientName: clientName.trim() || 'Commercial Client Assignee',
      agencyName: effectiveAgencyName,
      licenseId: licenseId.trim() || 'V10-COMMERCIAL-CLEAR',
      usageTerms: `Cleared Commercial Master for ${clientName.trim() || 'Client'} - License ${licenseId.trim() || 'V10-COMMERCIAL-CLEAR'}`,
    }),
    [copyrightNotice, clientName, effectiveAgencyName, licenseId]
  );

  // Canonical signature of the active copyright/license stamp to detect edits made after scrubbing
  const currentSealSignature = useMemo(
    () =>
      JSON.stringify({
        embedCopyright: Boolean(embedCopyright),
        copyright: normalizeCleanAscii(currentCopyrightMeta.copyright),
        clientName: normalizeCleanAscii(currentCopyrightMeta.clientName),
        licenseId: normalizeCleanAscii(currentCopyrightMeta.licenseId),
        agencyName: normalizeCleanAscii(currentCopyrightMeta.agencyName),
      }),
    [embedCopyright, currentCopyrightMeta]
  );

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedId) || items[0] || null,
    [items, selectedId]
  );

  const stats = useMemo(() => {
    const total = items.length;
    const demoCount = items.filter((i) => i.isDemo).length;
    const userCount = total - demoCount;
    const pendingItems = items.filter((i) => !i.scrubbed);
    const pendingScrub = pendingItems.length;
    const pendingWithLeaks = pendingItems.filter((i) => i.scan.leaks.length > 0).length;
    const pendingClean = pendingScrub - pendingWithLeaks;

    const scrubbedItems = items.filter((i) => i.scrubbed);
    const scrubbedTotal = scrubbedItems.length;
    const staleSealCount = scrubbedItems.filter((i) => i.sealSignature !== currentSealSignature).length;
    const clearedAndCurrent = scrubbedTotal - staleSealCount;

    // Active (unscrubbed) leaks vs Purged (scrubbed) leaks
    const activeAiLeaks = pendingItems.reduce(
      (sum, i) => sum + (i.scan.aiLeakCount ?? i.scan.leaks.filter((l) => l.isAiPrompt).length),
      0
    );
    const activeAiFiles = pendingItems.filter((i) => i.scan.hasAiPrompt).length;
    const activeTotalLeaks = pendingItems.reduce((sum, i) => sum + i.scan.leaks.length, 0);

    const purgedAiLeaks = scrubbedItems.reduce(
      (sum, i) => sum + (i.scan.aiLeakCount ?? i.scan.leaks.filter((l) => l.isAiPrompt).length),
      0
    );
    const purgedTotalLeaks = scrubbedItems.reduce((sum, i) => sum + i.scan.leaks.length, 0);

    return {
      total,
      demoCount,
      userCount,
      pendingScrub,
      pendingWithLeaks,
      pendingClean,
      scrubbedTotal,
      staleSealCount,
      clearedAndCurrent,
      activeAiLeaks,
      activeAiFiles,
      activeTotalLeaks,
      purgedAiLeaks,
      purgedTotalLeaks,
    };
  }, [items, currentSealSignature]);

  const allSealedAndCurrent =
    stats.total > 0 && stats.pendingScrub === 0 && stats.staleSealCount === 0;

  const handleFilesSelected = async (fileList) => {
    const allIncoming = Array.from(fileList || []).filter((f) => {
      const t = (f.type || '').toLowerCase();
      return (
        t.startsWith('image/') ||
        /\.(png|jpe?g|webp)$/i.test(f.name || '')
      );
    });
    if (!allIncoming.length) return;

    const existingUserCount = itemsRef.current.filter((i) => !i.isDemo).length;
    let filesToProcess = allIncoming.slice(0, 60);
    let paywallBatchTriggered = false;

    if (!isProUnlocked) {
      const remainingFreeSlots = Math.max(0, FREE_UPLOAD_LIMIT - existingUserCount);
      if (remainingFreeSlots === 0) {
        showStatus(
          `Free Forensic Preview is capped at ${FREE_UPLOAD_LIMIT} custom images. Unlock Studio Pro ($590) for unlimited 50+ batch scanning & scrubbing.`,
          'amber'
        );
        openLicenseModal?.();
        return;
      }
      if (allIncoming.length > remainingFreeSlots) {
        filesToProcess = allIncoming.slice(0, remainingFreeSlots);
        paywallBatchTriggered = true;
      }
    }

    setBusy(true);
    try {
      const nextEntries = [];
      let skippedDuplicates = 0;
      let firstDuplicateId = '';

      for (const file of filesToProcess) {
        // Fast pre-check by filename + size
        const preDup = findDuplicateItem([...nextEntries, ...itemsRef.current], {
          name: file.name,
          size: file.size,
        });
        if (preDup) {
          skippedDuplicates += 1;
          if (!firstDuplicateId) firstDuplicateId = preDup.id;
          continue;
        }

        const buf = await file.arrayBuffer();
        const bytes = new Uint8Array(buf);
        const scan = scanBinaryMetadata(bytes);
        const originalSha256 = await sha256Hex(bytes);

        // Authoritative SHA-256 deduplication
        const hashDup = findDuplicateItem([...nextEntries, ...itemsRef.current], {
          name: file.name,
          size: bytes.length,
          originalSha256,
        });
        if (hashDup) {
          skippedDuplicates += 1;
          if (!firstDuplicateId) firstDuplicateId = hashDup.id;
          continue;
        }

        const thumbUrl = trackObjectUrl(file);
        nextEntries.push({
          id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          isDemo: false,
          name: file.name,
          size: bytes.length,
          format: scan.format,
          rawBytes: bytes,
          thumbUrl,
          scan,
          originalSha256,
          scrubbedBytes: null,
          scrubbedSha256: '',
          scrubbedScan: null,
          scrubbedExt: scan.format === 'JPEG' ? 'jpg' : 'png',
          scrubbed: false,
          sealSignature: '',
          sealedMeta: null,
        });
      }

      if (nextEntries.length > 0) {
        setItems((prev) => {
          const fresh = nextEntries.filter(
            (cand) =>
              !findDuplicateItem(prev, {
                name: cand.name,
                size: cand.size,
                originalSha256: cand.originalSha256,
              })
          );
          return fresh.length ? [...fresh, ...prev] : prev;
        });
        setSelectedId(nextEntries[0].id);

        const leaksDetectedInUpload = nextEntries.reduce((s, e) => s + e.scan.leaks.length, 0);
        if (paywallBatchTriggered) {
          showStatus(
            `Scanned ${nextEntries.length} image(s) (Free Forensic Preview limit: ${FREE_UPLOAD_LIMIT}). Unlock Studio Pro ($590) to scan 50+ batches & export scrubbed masters.`,
            'amber'
          );
          openLicenseModal?.();
        } else {
          const dupPart = skippedDuplicates > 0 ? ` · ${skippedDuplicates} duplicate(s) skipped` : '';
          showStatus(
            `Scanned ${nextEntries.length} binary file(s) locally (${leaksDetectedInUpload} leak chunk(s) found)${dupPart}.`,
            leaksDetectedInUpload > 0 ? 'amber' : 'success'
          );
        }
      } else if (skippedDuplicates > 0) {
        highlightItem(firstDuplicateId);
        showStatus('Duplicate file skipped — identical image is already in the audit queue.', 'info');
      }
    } finally {
      setBusy(false);
    }
  };

  const scrubSingleEntry = useCallback(
    async (item) => {
      const { bytes, ext, embeddedEntries } = await scrubBinaryAsset(item.rawBytes, {
        embedCopyright,
        copyrightMeta: currentCopyrightMeta,
      });
      const scrubbedSha256 = await sha256Hex(bytes);
      const scrubbedScan = scanBinaryMetadata(bytes);
      return {
        ...item,
        scrubbedBytes: bytes,
        scrubbedSha256,
        scrubbedScan,
        scrubbedExt: ext,
        scrubbed: true,
        sealSignature: currentSealSignature,
        sealedMeta: embedCopyright
          ? { ...currentCopyrightMeta, embeddedEntries }
          : null,
      };
    },
    [embedCopyright, currentCopyrightMeta, currentSealSignature]
  );

  const handleScrubSingle = async (itemId) => {
    if (!isProUnlocked) return openLicenseModal?.();
    const target = itemsRef.current.find((x) => x.id === itemId);
    if (!target || busy) return;
    setBusy(true);
    setScrubbingItemId(itemId);
    try {
      const sealed = await scrubSingleEntry(target);
      setItems((prev) => prev.map((x) => (x.id === itemId ? sealed : x)));
      setSelectedId(itemId);
      showStatus(
        `Scrubbed & SHA-256 sealed "${target.name}"${
          embedCopyright ? ' with embedded Client Assignee, License ID & Copyright binary stamp' : ' (zero metadata)'
        }.`,
        'success'
      );
    } finally {
      setScrubbingItemId('');
      setBusy(false);
    }
  };

  const handleScrubAll = async () => {
    if (!isProUnlocked) return openLicenseModal?.();
    if (!items.length || busy) return;
    setBusy(true);
    try {
      const updated = [];
      for (const item of items) {
        updated.push(await scrubSingleEntry(item));
      }
      setItems(updated);
      showStatus(
        `Scrubbed & SHA-256 sealed all ${updated.length} master(s) at full resolution${
          embedCopyright
            ? ` · Embedded clean binary Copyright/License stamp (${currentCopyrightMeta.licenseId})`
            : ' · 100% Zero-Metadata Cleanroom Strip'
        }.`,
        'success'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleResealStale = async () => {
    if (!isProUnlocked) return openLicenseModal?.();
    if (!items.length || busy) return;
    setBusy(true);
    try {
      const updated = [];
      let resealedCount = 0;
      for (const item of items) {
        if (item.scrubbed && item.sealSignature !== currentSealSignature) {
          updated.push(await scrubSingleEntry(item));
          resealedCount += 1;
        } else {
          updated.push(item);
        }
      }
      setItems(updated);
      showStatus(
        `Re-sealed ${resealedCount} master(s) with updated License/Copyright binary stamp and recomputed Post-Scrub SHA-256 digests.`,
        'success'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveItem = (id) => {
    const target = itemsRef.current.find((x) => x.id === id);
    if (target) revokeObjectUrl(target.thumbUrl);
    setItems((prev) => {
      const next = prev.filter((x) => x.id !== id);
      if (selectedId === id) {
        setSelectedId(next[0]?.id || '');
      }
      return next;
    });
  };

  const handleRemoveDemoFiles = () => {
    const demos = itemsRef.current.filter((x) => x.isDemo);
    if (!demos.length) return;
    demos.forEach((d) => revokeObjectUrl(d.thumbUrl));
    setItems((prev) => {
      const next = prev.filter((x) => !x.isDemo);
      if (!next.some((x) => x.id === selectedId)) {
        setSelectedId(next[0]?.id || '');
      }
      return next;
    });
    showStatus(`Removed ${demos.length} demo sample file(s) from the audit queue.`, 'info');
  };

  const handleClearAllConfirmed = () => {
    itemsRef.current.forEach((item) => revokeObjectUrl(item.thumbUrl));
    setItems([]);
    setSelectedId('');
    setConfirmClearAll(false);
    showStatus('Cleared all items from the audit queue.', 'info');
  };

  const handleSaveJsonConfig = () => {
    const payload = {
      schema: 'v10-ip-provenance-vault-v1',
      savedAtUtc: new Date().toISOString(),
      license: { ...licenseConfig },
      brand: { ...brand },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    triggerDownload(blob, `V10_Provenance_Config_${safeFilenameToken(licenseId)}.json`);
    showStatus('Saved License & White-Label configuration as .JSON.', 'success');
  };

  const handleLoadJsonConfig = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Invalid JSON structure');
      }
      const nextLicense = parsed.license && typeof parsed.license === 'object' ? parsed.license : parsed;
      setLicenseConfig((prev) => ({
        clientName: typeof nextLicense.clientName === 'string' ? nextLicense.clientName : prev.clientName,
        licenseId: typeof nextLicense.licenseId === 'string' ? nextLicense.licenseId : prev.licenseId,
        copyrightNotice:
          typeof nextLicense.copyrightNotice === 'string' ? nextLicense.copyrightNotice : prev.copyrightNotice,
        embedCopyright:
          typeof nextLicense.embedCopyright === 'boolean' ? nextLicense.embedCopyright : prev.embedCopyright,
      }));
      let brandMsg = '';
      if (parsed.brand && typeof parsed.brand === 'object') {
        if (isProUnlocked) {
          setBrand((prev) => ({ ...prev, ...parsed.brand }));
          brandMsg = ' & White-Label agency branding';
        } else {
          brandMsg = ' (White-Label branding locked — unlock White-Label Pass to apply)';
        }
      }
      showStatus(`Loaded license settings${brandMsg} from "${file.name}".`, 'success');
    } catch {
      showStatus('Could not parse .JSON configuration file.', 'error');
    }
  };

  const handleResetConfigConfirmed = () => {
    setLicenseConfig({ ...DEFAULT_LICENSE_CONFIG });
    if (isProUnlocked) {
      setBrand({ ...DEFAULT_AGENCY_BRAND });
    }
    setConfirmResetConfig(false);
    showStatus('Reset License & Agency Seal settings to default values.', 'info');
  };

  /**
   * Shared Vector PDF generator used for BOTH:
   * 1) Auto-bundled `IP_Clearance_&_Commercial_License_Certificate.pdf` inside `.ZIP` exports, and
   * 2) Standalone PDF button (Certified License when all files are SHA-256 Cleared, or Pre-Scrub Audit Report when pending).
   */
  const buildCertificatePdfDocument = useCallback(
    async ({ itemsList, isCertified, certSerial, issuedIso, cleanFilenamesById = {} }) => {
      const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#ffffff' });
      const logoJpeg =
        brand.enabled && brand.logoDataUrl
          ? await imageUrlToPdfJpeg(brand.logoDataUrl, 160, 160)
          : null;
      const pendingCount = itemsList.filter((i) => !i.scrubbed).length;
      const totalLeaksPurged = itemsList.reduce((sum, i) => sum + (i.scrubbed ? i.scan.leaks.length : 0), 0);
      const totalActiveLeaks = itemsList.reduce((sum, i) => sum + (!i.scrubbed ? i.scan.leaks.length : 0), 0);
      const accent = isCertified
        ? brand.enabled && brand.accentColor
          ? brand.accentColor
          : '#059669'
        : '#DC2626';

      const drawHeader = (continued = false) =>
        drawAgencyPdfHeader(pdf, brand, {
          title: isCertified
            ? continued
              ? 'IP CLEARANCE & LICENSE SHA-256 LEDGER (CONT.)'
              : 'IP CLEARANCE & COMMERCIAL LICENSE CERTIFICATE'
            : continued
              ? 'PRE-SCRUB FORENSIC AUDIT LEDGER (UNSANITIZED)'
              : 'PRE-SCRUB FORENSIC AUDIT REPORT (NO LICENSE ISSUED)',
          subtitle: isCertified
            ? `License ${currentCopyrightMeta.licenseId} | ${itemsList.length} SHA-256 Cleared Master(s)`
            : `UNSANITIZED DIAGNOSTIC REPORT | ${pendingCount} Pending File(s) | Clearance Withheld`,
          docRef: certSerial,
          logoJpeg,
          isProUnlocked,
        });

      drawHeader(false);

      let y = 108;

      if (isCertified) {
        // Certified Commercial License & Copyright Assignment Box
        pdf.rect(40, y, 515, 118, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.8 });
        pdf.rect(40, y, 4, 118, { fill: accent });
        pdf.text('OFFICIAL COMMERCIAL LICENSE & IP CLEARANCE DECLARATION', 54, y + 17, {
          size: 8.5,
          font: 'F2',
          color: '#047857',
        });
        pdf.text(`STATUS: 100% SHA-256 CLEARED`, 545, y + 17, {
          size: 8,
          font: 'F2',
          color: '#059669',
          align: 'right',
        });
        pdf.text(`Issuing Agency (Assignor): ${effectiveAgencyName}`, 54, y + 34, {
          size: 8.5,
          font: 'F2',
          color: '#0f172a',
        });
        pdf.text(`Client Assignee (Licensee): ${currentCopyrightMeta.clientName}`, 54, y + 49, {
          size: 9.5,
          font: 'F2',
          color: '#0f172a',
        });
        pdf.text(`Commercial License ID: ${currentCopyrightMeta.licenseId}`, 54, y + 64, {
          size: 8.5,
          font: 'F2',
          color: '#334155',
        });
        pdf.text(`Issued (UTC): ${issuedIso}`, 545, y + 64, {
          size: 7.5,
          font: 'F1',
          color: '#475569',
          align: 'right',
        });
        pdf.text(`Clean Copyright Statement: ${currentCopyrightMeta.copyright}`, 54, y + 79, {
          size: 8,
          font: 'F1',
          color: '#1e293b',
        });
        pdf.text(
          `Binary Metadata Stamp: ${
            embedCopyright
              ? 'Clean PNG tEXt / JPEG COM Copyright, ClientAssignee & LicenseID Embedded (0 AI/EXIF Leaks)'
              : 'Zero-Byte Cleanroom Metadata Strip (0 AI/EXIF/Copyright Chunks)'
          }`,
          54,
          y + 93,
          { size: 7.6, font: 'F1', color: '#475569' }
        );
        pdf.text(
          `Forensic Summary: ${itemsList.length} Full-Res Master(s) Cleared  |  ${totalLeaksPurged} AI/EXIF/GPS Leak Chunk(s) Permanently Purged`,
          54,
          y + 107,
          { size: 7.6, font: 'F2', color: '#047857' }
        );
        y += 130;

        // Legal Warranty Banner
        pdf.rect(40, y, 515, 48, { fill: '#090b10', stroke: accent, lineWidth: 1 });
        pdf.text('WARRANTY OF PROVENANCE & ZERO-LEAK HYGIENE', 52, y + 15, {
          size: 7.8,
          font: 'F2',
          color: accent,
        });
        pdf.paragraph(
          `Issuing Agency (${effectiveAgencyName}) certifies that every delivered master listed below has been scrubbed at native resolution to strip all residual AI prompt, workflow, EXIF, XMP, and GPS chunks, sealed with genuine Web Crypto SHA-256 hashes matching the accompanying ZIP masters 100%, and licensed to ${currentCopyrightMeta.clientName} under ${currentCopyrightMeta.licenseId}.`,
          52,
          y + 27,
          { size: 7.3, leading: 9.8, maxChars: 98, color: '#e2e8f0' }
        );
        y += 60;
      } else {
        // Pre-Scrub Unsanitized Diagnostic Warning Box — NO LICENSE ISSUED
        pdf.rect(40, y, 515, 92, { fill: '#fef2f2', stroke: '#dc2626', lineWidth: 1.2 });
        pdf.text(
          'PRE-SCRUB FORENSIC AUDIT REPORT — UNSANITIZED (NO COMMERCIAL LICENSE ISSUED)',
          52,
          y + 18,
          { size: 8.5, font: 'F2', color: '#b91c1c' }
        );
        pdf.paragraph(
          `CLEARANCE WITHHELD: ${pendingCount} of ${itemsList.length} file(s) in this vault have NOT been scrubbed and SHA-256 sealed yet (${totalActiveLeaks} active residual metadata/AI leak chunk(s) remain). This document is strictly an internal diagnostic audit and does NOT grant commercial clearance or a license certificate.`,
          52,
          y + 34,
          { size: 8, leading: 11, maxChars: 92, color: '#7f1d1d' }
        );
        pdf.text(
          `Draft Reference: ${currentCopyrightMeta.licenseId}  |  Intended Client: ${currentCopyrightMeta.clientName}  |  Run "Scrub All Masters" to issue official certificate.`,
          52,
          y + 78,
          { size: 7.5, font: 'F2', color: '#991b1b' }
        );
        y += 106;
      }

      pdf.text(
        `CRYPTOGRAPHIC SHA-256 PROVENANCE LEDGER (${itemsList.length} ASSET${itemsList.length === 1 ? '' : 'S'} · WEB CRYPTO API)`,
        40,
        y,
        { size: 9, font: 'F2', color: '#0f172a' }
      );
      y += 12;

      itemsList.forEach((item, idx) => {
        if (y > 700) {
          pdf.addPage('#ffffff');
          drawHeader(true);
          y = 112;
        }
        const rowH = 62;
        const cleanFilename = cleanFilenamesById[item.id] || '';
        const postSize = item.scrubbedBytes ? item.scrubbedBytes.length : 0;
        const statusText = item.scrubbed
          ? 'STATUS: SCRUBBED & SEALED'
          : item.scan.leaks.length > 0
            ? `LEAKS DETECTED: ${item.scan.leaks.length}`
            : '0 LEAKS - PENDING SEAL';
        const statusColor = item.scrubbed
          ? '#059669'
          : item.scan.leaks.length > 0
            ? '#dc2626'
            : '#b45309';

        pdf.rect(40, y, 515, rowH, {
          fill: idx % 2 === 0 ? '#f8fafc' : '#ffffff',
          stroke: '#e2e8f0',
          lineWidth: 0.6,
        });
        pdf.text(
          `${idx + 1}. ${item.name.slice(0, 44)}  [${item.format} · ${formatBytes(item.size)}${postSize ? ` -> ${formatBytes(postSize)}` : ''}]`,
          48,
          y + 14,
          { size: 8.2, font: 'F2', color: '#0f172a' }
        );
        pdf.text(statusText, 545, y + 14, {
          size: 7.4,
          font: 'F2',
          color: statusColor,
          align: 'right',
        });

        const detailLine = item.scrubbed
          ? `Delivered File: ${cleanFilename || `${item.name.replace(/\.[^.]+$/, '')}_V10_CLEAN.${item.scrubbedExt}`}  |  Purged: ${item.scan.leaks.length} chunk(s)  |  Seal: ${embedCopyright ? 'Copyright/License Embedded' : 'Zero-Metadata'}`
          : item.scan.leaks.length > 0
            ? `Flagged Chunks: ${item.scan.leaks.map((l) => l.kind).join(', ').slice(0, 96)}`
            : 'Binary Scan: 0 residual AI/EXIF leaks detected — awaiting final SHA-256 seal';

        pdf.text(detailLine, 48, y + 27, { size: 6.9, font: 'F1', color: '#475569' });
        pdf.text(`Pre-Scrub SHA-256:  ${item.originalSha256}`, 48, y + 40, {
          size: 6.7,
          font: 'F1',
          color: '#475569',
        });
        pdf.text(
          `Post-Scrub SHA-256: ${item.scrubbedSha256 || 'UNSCRUBBED — Run "Scrub All Masters" to compute sealed digest'}`,
          48,
          y + 53,
          { size: 6.7, font: 'F2', color: item.scrubbedSha256 ? '#047857' : '#b45309' }
        );
        y += rowH + 6;
      });

      const pdfBlob = pdf.buildBlob();
      const pdfBytes = new Uint8Array(await pdfBlob.arrayBuffer());
      return { pdfBlob, pdfBytes };
    },
    [brand, currentCopyrightMeta, effectiveAgencyName, embedCopyright, isProUnlocked]
  );

  const handleExportScrubbedZip = async () => {
    if (!isProUnlocked) return openLicenseModal?.();
    if (!items.length || busy) return;
    if (stats.pendingScrub > 0) {
      showStatus(
        `Scrub all ${stats.pendingScrub} pending master(s) first before exporting the certified Commercial License .ZIP.`,
        'amber'
      );
      return;
    }
    if (stats.staleSealCount > 0) {
      showStatus(
        `License/Copyright fields changed after scrubbing. Click "Re-Seal & Update License Hash" so file bytes, PDF & manifests match 100%.`,
        'amber'
      );
      return;
    }

    setBusy(true);
    try {
      const issuedIso = new Date().toISOString();
      const certSerial = `V10-PROV-${Date.now().toString().slice(-6)}`;
      const zipFiles = {};
      const manifestItems = [];
      const cleanFilenamesById = {};
      const usedNames = new Set();

      const txtLines = [
        '================================================================================',
        '  V10 IP-SAFE COMMERCIAL LICENSE & SHA-256 CRYPTOGRAPHIC PROVENANCE MANIFEST',
        '================================================================================',
        `Certificate Serial : ${certSerial}`,
        `Issued (UTC)       : ${issuedIso}`,
        `Issuing Agency     : ${effectiveAgencyName}`,
        `Agency Contact     : ${brand.enabled && brand.email ? brand.email : 'info@aitoolsprosmart.com'}`,
        `Client Assignee    : ${currentCopyrightMeta.clientName}`,
        `Commercial License : ${currentCopyrightMeta.licenseId}`,
        `Copyright Notice   : ${currentCopyrightMeta.copyright}`,
        `Binary Stamp Mode  : ${
          embedCopyright
            ? 'Embedded Clean Copyright / ClientAssignee / LicenseID (0 AI/EXIF Leaks)'
            : 'Zero-Byte Cleanroom Metadata Strip'
        }`,
        `Bundled Legal PDF  : IP_Clearance_&_Commercial_License_Certificate.pdf`,
        '================================================================================',
        '',
      ];

      for (const item of items) {
        const cleanBytes = item.scrubbedBytes;
        const cleanHash = item.scrubbedSha256;
        const cleanExt = item.scrubbedExt || 'png';
        const baseName = safeFilenameToken(item.name.replace(/\.[^.]+$/, ''), 'Master');
        let cleanFilename = `${baseName}_V10_CLEAN.${cleanExt}`;
        let suffix = 2;
        while (usedNames.has(cleanFilename.toLowerCase())) {
          cleanFilename = `${baseName}_V10_CLEAN_${suffix}.${cleanExt}`;
          suffix += 1;
        }
        usedNames.add(cleanFilename.toLowerCase());
        cleanFilenamesById[item.id] = cleanFilename;

        zipFiles[`scrubbed_masters/${cleanFilename}`] = cleanBytes;

        manifestItems.push({
          originalFile: item.name,
          scrubbedFile: `scrubbed_masters/${cleanFilename}`,
          format: item.format,
          originalBytes: item.size,
          scrubbedBytes: cleanBytes.length,
          leaksRemovedCount: item.scan.leaks.length,
          leaksRemoved: item.scan.leaks.map((l) => l.kind),
          postScrubLeaksRemaining: item.scrubbedScan?.leaks?.length || 0,
          embeddedBinarySeal: embedCopyright
            ? (item.scrubbedScan?.sealedMetadata || []).map((m) => ({
                keyword: m.keyword,
                value: m.value,
              }))
            : [],
          originalSha256: item.originalSha256,
          scrubbedSha256: cleanHash,
        });

        txtLines.push(`FILE: scrubbed_masters/${cleanFilename}  (source: ${item.name})`);
        txtLines.push(`  Format / Size     : ${item.format} | ${formatBytes(item.size)} -> ${formatBytes(cleanBytes.length)}`);
        txtLines.push(
          `  Leaks Purged      : ${
            item.scan.leaks.length ? item.scan.leaks.map((l) => l.kind).join(', ') : '0 (Clean Source Sealed)'
          }`
        );
        txtLines.push(`  Pre-Scrub SHA-256 : ${item.originalSha256}`);
        txtLines.push(`  Post-Scrub SHA-256: ${cleanHash}`);
        txtLines.push('');
      }

      // Auto-bundle official Vector PDF License & Certificate directly inside the .ZIP
      const { pdfBytes } = await buildCertificatePdfDocument({
        itemsList: items,
        isCertified: true,
        certSerial,
        issuedIso,
        cleanFilenamesById,
      });
      zipFiles['IP_Clearance_&_Commercial_License_Certificate.pdf'] = pdfBytes;

      zipFiles['COMMERCIAL_LICENSE_&_SHA256_MANIFEST.json'] = strToU8(
        JSON.stringify(
          {
            certificateVersion: 'V10-PROVENANCE-2.0',
            certificateSerial: certSerial,
            issuedAtUtc: issuedIso,
            status: 'CERTIFIED_SHA256_CLEARED',
            issuingAgency: {
              name: effectiveAgencyName,
              tagline: brand.enabled ? brand.tagline || '' : '',
              email: brand.enabled ? brand.email || '' : '',
              website: brand.enabled ? brand.website || '' : '',
            },
            commercialLicense: {
              clientAssignee: currentCopyrightMeta.clientName,
              licenseId: currentCopyrightMeta.licenseId,
              copyrightStatement: currentCopyrightMeta.copyright,
              embedBinaryCopyright: Boolean(embedCopyright),
              pdfCertificateFile: 'IP_Clearance_&_Commercial_License_Certificate.pdf',
            },
            assets: manifestItems,
          },
          null,
          2
        )
      );
      zipFiles['COMMERCIAL_LICENSE_&_SHA256_MANIFEST.txt'] = strToU8(txtLines.join('\n'));

      const zipped = zipSync(zipFiles, { level: 6 });
      const zipFilename = `V10_Scrubbed_Masters_&_License_${safeFilenameToken(currentCopyrightMeta.licenseId)}.zip`;
      triggerDownload(new Blob([zipped], { type: 'application/zip' }), zipFilename);
      showStatus(
        `Exported ${zipFilename} (${items.length} scrubbed full-res master(s) + IP_Clearance_&_Commercial_License_Certificate.pdf + TXT/JSON SHA-256 manifests).`,
        'success'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleExportCertificatePdf = async () => {
    if (!isProUnlocked) return openLicenseModal?.();
    if (!items.length || busy) return;
    if (stats.pendingScrub === 0 && stats.staleSealCount > 0) {
      showStatus(
        `License fields changed since last scrub. Click "Re-Seal & Update License Hash" before exporting the final Certificate PDF.`,
        'amber'
      );
      return;
    }

    setBusy(true);
    try {
      const issuedIso = new Date().toISOString();
      const certSerial = `V10-PROV-${Date.now().toString().slice(-6)}`;
      const isCertified = allSealedAndCurrent;

      const { pdfBlob } = await buildCertificatePdfDocument({
        itemsList: items,
        isCertified,
        certSerial,
        issuedIso,
      });

      const filename = isCertified
        ? `IP_Clearance_&_Commercial_License_Certificate_${safeFilenameToken(currentCopyrightMeta.licenseId)}.pdf`
        : `V10_PreScrub_Forensic_Audit_Report_UNSANITIZED_${certSerial}.pdf`;
      triggerDownload(pdfBlob, filename);
      showStatus(
        isCertified
          ? `Exported Certified Commercial License & SHA-256 Certificate PDF (${certSerial}).`
          : `Exported Pre-Scrub Forensic Audit Report PDF (Unsanitized — No License Issued). Scrub all masters to issue the official certificate.`,
        isCertified ? 'success' : 'amber'
      );
    } finally {
      setBusy(false);
    }
  };

  const zipLockedByPending = isProUnlocked && stats.pendingScrub > 0;
  const zipLockedByStale = isProUnlocked && stats.pendingScrub === 0 && stats.staleSealCount > 0;
  const pdfIsDiagnosticOnly = isProUnlocked && stats.pendingScrub > 0;

  return (
    <div className="flex-1 bg-[#07090f] text-zinc-100 p-4 sm:p-6">
      <div className="max-w-[1640px] mx-auto space-y-4">
        {/* White-Label Agency Bar (Locked with WHITE-LABEL badge in Buyer View / Non-Pro) */}
        <WhiteLabelAgencyBar
          brand={brand}
          onChange={setBrand}
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
          lockCustomBranding
        />

        {/* Buyer View / Free Forensic Preview Paywall Banner */}
        {!isProUnlocked && (
          <div
            data-testid="v10-provenance-paywall-strip"
            className="rounded-2xl border border-amber-400/40 bg-gradient-to-r from-amber-500/15 via-amber-500/10 to-rose-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-start sm:items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-amber-400/20 border border-amber-400/50 text-amber-300 flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-black uppercase tracking-wider text-amber-200 flex items-center gap-2 flex-wrap">
                  <span>
                    {isSimulatingBuyer
                      ? 'Buyer View Paywall Active — Non-Paying Visitor Preview'
                      : 'Free Forensic Audit Mode (Up to 3 Uploads)'}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-black/50 border border-amber-400/40 text-amber-300 font-mono text-[10px]">
                    {stats.userCount}/{FREE_UPLOAD_LIMIT} Free Uploads
                  </span>
                </div>
                <p className="text-[11px] text-zinc-300 mt-0.5">
                  Upload up to {FREE_UPLOAD_LIMIT} images free to expose hidden AI prompt, EXIF &amp; GPS leaks. Unlock{' '}
                  <strong className="text-amber-200">Pro ($590)</strong> for 50+ batch scrubbing, SHA-256 sealing &amp;
                  Commercial License .ZIP/PDF exports — or{' '}
                  <strong className="text-emerald-300">White-Label ($1,990)</strong> for custom agency branding.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openLicenseModal?.()}
              className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 shrink-0 cursor-pointer shadow"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Unlock Pro / White-Label</span>
            </button>
          </div>
        )}

        {/* Persistence Bar: Auto-Save + Save .JSON + Load .JSON + Reset */}
        <div className="rounded-2xl border border-white/10 bg-[#0d111a] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-[11px] text-zinc-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
            <span className="font-bold text-emerald-300">Auto-Save Active</span>
            <span className="text-zinc-500 hidden sm:inline">·</span>
            <span className="text-zinc-400 hidden sm:inline">
              License &amp; White-Label profile persists locally in browser storage
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <input
              ref={jsonInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleLoadJsonConfig}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleSaveJsonConfig}
              className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10.5px] font-bold uppercase tracking-wider text-zinc-200 hover:text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Save .JSON</span>
            </button>
            <button
              type="button"
              onClick={() => jsonInputRef.current?.click()}
              className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10.5px] font-bold uppercase tracking-wider text-zinc-200 hover:text-white flex items-center gap-1.5 cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5 text-sky-400" />
              <span>Load .JSON</span>
            </button>
            {confirmResetConfig ? (
              <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-500/15 border border-rose-400/40 text-[10px]">
                <span className="text-rose-200 font-bold">Reset fields?</span>
                <button
                  type="button"
                  onClick={handleResetConfigConfirmed}
                  className="px-2 py-0.5 rounded bg-rose-500 text-white font-black uppercase cursor-pointer"
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetConfig(false)}
                  className="px-2 py-0.5 rounded bg-white/10 text-zinc-200 font-bold uppercase cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmResetConfig(true)}
                className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10.5px] font-bold uppercase tracking-wider text-zinc-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Top KPI & Dropzone Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFilesSelected(e.dataTransfer.files);
            }}
            onClick={() => {
              if (!isProUnlocked && stats.userCount >= FREE_UPLOAD_LIMIT) {
                showStatus(
                  `Free Forensic Preview limit (${FREE_UPLOAD_LIMIT} images) reached — unlock Studio Pro ($590) for unlimited 50+ batches.`,
                  'amber'
                );
                openLicenseModal?.();
                return;
              }
              fileInputRef.current?.click();
            }}
            className="lg:col-span-5 rounded-2xl border-2 border-dashed border-emerald-400/45 bg-emerald-950/15 hover:bg-emerald-950/25 p-5 flex items-center gap-4 cursor-pointer transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                handleFilesSelected(e.target.files);
                e.target.value = '';
              }}
              className="hidden"
            />
            <span className="w-12 h-12 rounded-2xl bg-emerald-400/20 border border-emerald-400/50 text-emerald-300 flex items-center justify-center shrink-0">
              {!isProUnlocked && stats.userCount >= FREE_UPLOAD_LIMIT ? (
                <Lock className="w-6 h-6 text-amber-300" />
              ) : (
                <Upload className="w-6 h-6" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-black text-white">
                  {isProUnlocked
                    ? 'Drop 1–50+ PNG / JPEG / WebP Masters'
                    : `Drop Up to ${FREE_UPLOAD_LIMIT} Images for Free Forensic Scan`}
                </span>
                {!isProUnlocked && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-400/20 border border-amber-400/50 text-amber-300 text-[9px] font-black uppercase">
                    <Lock className="w-2.5 h-2.5" /> PRO · 50+ Batch
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                100% browser-local binary scanner — zero cloud upload. Detects PNG tEXt/iTXt AI prompt leaks, EXIF &amp; GPS data with automatic duplicate filtering.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* KPI 1: Assets in Vault */}
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 flex flex-col justify-center">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                Assets in Vault
              </span>
              <span className="text-2xl font-black font-mono mt-1 text-white">{stats.total}</span>
              <span className="text-[10px] font-medium text-zinc-400 mt-0.5">
                {stats.demoCount > 0
                  ? `${stats.demoCount} Demo · ${stats.userCount} Uploaded`
                  : `${stats.userCount} Master(s) Queued`}
              </span>
            </div>

            {/* KPI 2: AI Prompt Leaks (ACTIVE count — drops to 0 green when scrubbed!) */}
            <div
              className={`rounded-2xl border p-4 flex flex-col justify-center transition-colors ${
                stats.activeAiLeaks > 0
                  ? 'border-rose-500/40 bg-rose-950/15'
                  : 'border-emerald-500/30 bg-emerald-950/10'
              }`}
            >
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                AI Prompt Leaks
              </span>
              <span
                data-testid="v10-kpi-ai-leaks"
                className={`text-2xl font-black font-mono mt-1 ${
                  stats.activeAiLeaks > 0 ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {stats.activeAiLeaks}
              </span>
              <span
                className={`text-[10px] font-bold mt-0.5 ${
                  stats.activeAiLeaks > 0 ? 'text-rose-300' : 'text-emerald-300'
                }`}
              >
                {stats.purgedTotalLeaks > 0
                  ? `${stats.activeAiLeaks} Active · ${stats.purgedAiLeaks > 0 ? stats.purgedAiLeaks : stats.purgedTotalLeaks} Purged`
                  : stats.activeAiLeaks > 0
                    ? `${stats.activeAiFiles} File(s) Exposed`
                    : '0 Active · Clean'}
              </span>
            </div>

            {/* KPI 3: Pending Scrub */}
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 flex flex-col justify-center">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                Pending Scrub
              </span>
              <span
                data-testid="v10-kpi-pending-scrub"
                className={`text-2xl font-black font-mono mt-1 ${
                  stats.pendingScrub > 0 || stats.staleSealCount > 0 ? 'text-amber-300' : 'text-emerald-400'
                }`}
              >
                {stats.pendingScrub}
              </span>
              <span className="text-[10px] font-medium text-zinc-400 mt-0.5">
                {stats.pendingScrub > 0
                  ? `${stats.pendingWithLeaks} Leaky · ${stats.pendingClean} Ready`
                  : stats.staleSealCount > 0
                    ? `${stats.staleSealCount} Need Re-Seal`
                    : 'All Sealed'}
              </span>
            </div>

            {/* KPI 4: SHA-256 Cleared */}
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 flex flex-col justify-center">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                SHA-256 Cleared
              </span>
              <span
                data-testid="v10-kpi-sha-cleared"
                className={`text-2xl font-black font-mono mt-1 ${
                  allSealedAndCurrent ? 'text-emerald-400' : 'text-zinc-200'
                }`}
              >
                {stats.clearedAndCurrent}
              </span>
              <span className="text-[10px] font-medium text-zinc-400 mt-0.5">
                {stats.total > 0
                  ? `${stats.clearedAndCurrent}/${stats.total} Verified`
                  : 'Vault Empty'}
              </span>
            </div>
          </div>
        </div>

        {/* Main 2-Column Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left 7 Columns: Batch Binary Audit Queue */}
          <div className="xl:col-span-7 rounded-2xl border border-white/10 bg-[#0d111a] overflow-hidden">
            <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 bg-black/30">
              <div className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Fingerprint className="w-4 h-4 shrink-0" />
                <span>Binary Forensic Audit &amp; Scrub Queue ({items.length})</span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {stats.demoCount > 0 && (
                  <button
                    type="button"
                    data-testid="v10-remove-demo-btn"
                    onClick={handleRemoveDemoFiles}
                    className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-amber-500/20 border border-white/15 hover:border-amber-400/40 text-[10px] font-bold uppercase tracking-wider text-zinc-200 hover:text-amber-200 flex items-center gap-1 cursor-pointer"
                  >
                    <Eraser className="w-3 h-3" />
                    <span>Remove Demo Files ({stats.demoCount})</span>
                  </button>
                )}

                {items.length > 0 &&
                  (confirmClearAll ? (
                    <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-500/15 border border-rose-400/45 text-[10px]">
                      <span className="text-rose-200 font-bold">Clear all {items.length}?</span>
                      <button
                        type="button"
                        onClick={handleClearAllConfirmed}
                        className="px-2 py-0.5 rounded bg-rose-500 hover:bg-rose-400 text-white font-black uppercase cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearAll(false)}
                        className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-zinc-200 font-bold uppercase cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      data-testid="v10-clear-all-btn"
                      onClick={() => setConfirmClearAll(true)}
                      className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 border border-white/15 hover:border-rose-400/40 text-[10px] font-bold uppercase tracking-wider text-zinc-300 hover:text-rose-200 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Clear All</span>
                    </button>
                  ))}

                <button
                  type="button"
                  data-testid="v10-scrub-all-btn"
                  disabled={busy || items.length === 0}
                  onClick={handleScrubAll}
                  className={`px-3.5 py-2 rounded-xl disabled:opacity-50 font-black text-[10.5px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all ${
                    !isProUnlocked
                      ? 'bg-amber-400/20 hover:bg-amber-400 text-amber-200 hover:text-black border border-amber-400/60'
                      : 'bg-gradient-to-r from-emerald-400 to-amber-300 hover:brightness-110 text-black'
                  }`}
                >
                  {!isProUnlocked ? (
                    <>
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>PRO · Scrub All {items.length} Masters</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {busy
                          ? 'Scrubbing Binaries...'
                          : stats.pendingScrub > 0
                            ? `Scrub All ${items.length} Masters (Full-Res)`
                            : stats.staleSealCount > 0
                              ? `Re-Seal All ${items.length} Masters`
                              : `Re-Scrub All ${items.length} Masters`}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {items.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 text-zinc-400 flex items-center justify-center mx-auto">
                  <Fingerprint className="w-6 h-6" />
                </div>
                <div className="text-sm font-black text-white">Vault Queue Is Empty</div>
                <p className="text-xs text-zinc-400 max-w-md mx-auto">
                  Drag &amp; drop PNG, JPEG, or WebP files above to scan binary AI prompts, EXIF &amp; GPS metadata locally — or reload the 2 forensic demo samples.
                </p>
                <button
                  type="button"
                  onClick={() => loadDemoSamples({ announce: true })}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-amber-200 cursor-pointer"
                >
                  Reload 2 Demo Samples
                </button>
              </div>
            ) : (
              <div className="divide-y divide-white/10 max-h-[600px] overflow-y-auto">
                {items.map((item) => {
                  const isSel = selectedItem?.id === item.id;
                  const isHighlighted = highlightedId === item.id;
                  const isStale = item.scrubbed && item.sealSignature !== currentSealSignature;
                  const isScrubbingThis = scrubbingItemId === item.id;
                  const leaksCount = item.scan.leaks.length;

                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedId(item.id)}
                      className={`p-3.5 flex items-center gap-3.5 cursor-pointer transition-colors ${
                        isHighlighted
                          ? 'bg-sky-500/20 ring-1 ring-inset ring-sky-400/60'
                          : isSel
                            ? 'bg-amber-500/10'
                            : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <img
                        src={item.thumbUrl}
                        alt={item.name}
                        className="w-16 h-12 rounded-lg object-cover border border-white/10 bg-black shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-black text-white truncate max-w-[220px]">
                            {item.name}
                          </span>
                          {item.isDemo && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/35 text-amber-200 text-[8.5px] font-black uppercase">
                              DEMO
                            </span>
                          )}
                          <span className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-[9px] font-bold text-zinc-300">
                            {item.format} · {formatBytes(item.size)}
                            {item.scrubbedBytes ? ` → ${formatBytes(item.scrubbedBytes.length)}` : ''}
                          </span>

                          {/* Strictly accurate forensic status badges (NEVER red when 0 leaks!) */}
                          {item.scrubbed && !isStale ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[9.5px] font-black uppercase">
                              <CheckCircle2 className="w-3 h-3" /> Scrubbed &amp; Hashed
                            </span>
                          ) : item.scrubbed && isStale ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[9.5px] font-black uppercase">
                              <RefreshCw className="w-3 h-3" /> License Changed · Re-Seal
                            </span>
                          ) : leaksCount > 0 ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/20 border border-rose-400/45 text-rose-300 text-[9.5px] font-black uppercase">
                              <AlertTriangle className="w-3 h-3" /> {leaksCount} Leak{leaksCount === 1 ? '' : 's'} Detected
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-500/15 border border-sky-400/40 text-sky-200 text-[9.5px] font-black uppercase">
                              <ShieldCheck className="w-3 h-3 text-sky-300" /> 0 Leaks · Ready to Seal
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] font-mono text-zinc-400 truncate mt-1">
                          {item.scrubbed ? 'SEALED SHA-256: ' : 'PRE-SCRUB SHA-256: '}
                          {item.scrubbedSha256 || item.originalSha256}
                        </div>
                      </div>

                      {/* Per-row Scrub / Re-Seal action */}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleScrubSingle(item.id);
                        }}
                        title={
                          !isProUnlocked
                            ? 'Unlock Pro ($590) to scrub & seal binaries'
                            : item.scrubbed
                              ? isStale
                                ? 'Re-seal binary with updated copyright & license fields'
                                : 'Re-scrub this master'
                              : 'Scrub metadata & compute Post-Scrub SHA-256 for this master'
                        }
                        className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shrink-0 cursor-pointer disabled:opacity-50 transition-colors ${
                          !isProUnlocked
                            ? 'bg-amber-500/15 hover:bg-amber-400 text-amber-200 hover:text-black border border-amber-400/40'
                            : isStale
                              ? 'bg-amber-400 hover:bg-amber-300 text-black'
                              : item.scrubbed
                                ? 'bg-white/5 hover:bg-white/15 border border-white/10 text-zinc-300'
                                : 'bg-emerald-500/20 hover:bg-emerald-400 border border-emerald-400/45 text-emerald-200 hover:text-black'
                        }`}
                      >
                        {!isProUnlocked ? (
                          <>
                            <Lock className="w-3 h-3" />
                            <span>PRO</span>
                          </>
                        ) : isScrubbingThis ? (
                          <span>...</span>
                        ) : isStale ? (
                          <>
                            <RefreshCw className="w-3 h-3" />
                            <span>Re-Seal</span>
                          </>
                        ) : item.scrubbed ? (
                          <span>Re-Scrub</span>
                        ) : (
                          <>
                            <Sparkles className="w-3 h-3" />
                            <span>Scrub</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveItem(item.id);
                        }}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-300 cursor-pointer shrink-0"
                        title="Remove from queue"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right 5 Columns: Selected File Chunk Inspector + Copyright Settings + Exports */}
          <div className="xl:col-span-5 space-y-4">
            {selectedItem && (
              <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                    Forensic Chunk &amp; SHA-256 Inspector
                  </span>
                  <span className="text-[10px] font-mono text-zinc-400 truncate max-w-[180px]">
                    {selectedItem.name}
                  </span>
                </div>

                <div className="rounded-xl bg-black/50 border border-white/10 p-3 space-y-1.5 text-[10.5px] font-mono">
                  <div className="text-zinc-400">PRE-SCRUB SHA-256 DIGEST:</div>
                  <div className="text-amber-200 break-all">{selectedItem.originalSha256}</div>
                  {selectedItem.scrubbedSha256 && (
                    <>
                      <div className="text-emerald-400 pt-1">
                        POST-SCRUB SHA-256 DIGEST (VERIFIED ON FINAL BYTES):
                      </div>
                      <div className="text-emerald-200 break-all">{selectedItem.scrubbedSha256}</div>
                    </>
                  )}
                </div>

                {/* Verified Binary Copyright/License Stamp read back from actual post-scrub bytes */}
                {selectedItem.scrubbed && (
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-black uppercase tracking-widest text-emerald-300 flex items-center justify-between">
                      <span>Post-Scrub Binary Verification</span>
                      <span className="font-mono text-[9.5px]">
                        {selectedItem.scrubbedScan?.leaks?.length || 0} AI/EXIF Leaks Remaining
                      </span>
                    </div>
                    {selectedItem.scrubbedScan?.sealedMetadata?.length > 0 ? (
                      <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/35 p-2.5 space-y-1 text-[10.5px]">
                        <div className="font-black uppercase text-[9.5px] text-emerald-300">
                          Verified Embedded Binary Copyright &amp; License Stamp ({selectedItem.scrubbedExt.toUpperCase()}):
                        </div>
                        {selectedItem.scrubbedScan.sealedMetadata.map((entry, idx) => (
                          <div key={idx} className="font-mono text-[10px] text-emerald-100 break-all">
                            <span className="text-emerald-400 font-bold">{entry.keyword}:</span> {entry.value}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 p-2.5 text-[11px] text-emerald-200">
                        100% Zero-Metadata Cleanroom Strip verified — 0 residual chunks in final binary.
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                    {selectedItem.scrubbed
                      ? `Stripped ${selectedItem.scan.leaks.length} Pre-Scrub Leak(s)`
                      : `Detected Metadata & AI Prompt Chunks (${selectedItem.scan.leaks.length})`}
                  </div>
                  {selectedItem.scan.leaks.length === 0 ? (
                    <div className="rounded-xl bg-sky-500/10 border border-sky-400/30 p-3 text-xs text-sky-200">
                      Zero residual EXIF, GPS, or AI prompt chunks detected in this source binary.
                      {!selectedItem.scrubbed && ' Ready to SHA-256 seal & embed clean Agency Copyright.'}
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                      {selectedItem.scan.leaks.map((lk, i) => (
                        <div
                          key={i}
                          className={`rounded-xl border p-2.5 text-[11px] ${
                            selectedItem.scrubbed
                              ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-200 line-through opacity-75'
                              : 'bg-rose-500/10 border-rose-400/35 text-rose-200'
                          }`}
                        >
                          <div className="font-black uppercase text-[10px]">
                            {lk.kind} · [{lk.severity}]
                          </div>
                          <div className="font-mono text-[10px] mt-0.5 break-all opacity-90">{lk.detail}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Clean Agency IPTC / Copyright Injection Settings */}
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Agency Copyright &amp; Provenance Seal</span>
                </div>
                <label className="inline-flex items-center gap-2 text-[10.5px] font-bold text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={embedCopyright}
                    onChange={(e) => updateLicenseConfig({ embedCopyright: e.target.checked })}
                    className="accent-emerald-400"
                  />
                  <span>Embed Clean Copyright</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold uppercase text-zinc-400">Client Assignee</span>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => updateLicenseConfig({ clientName: e.target.value })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 focus:border-emerald-400/60 text-xs text-white outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold uppercase text-zinc-400">Commercial License ID</span>
                  <input
                    type="text"
                    value={licenseId}
                    onChange={(e) => updateLicenseConfig({ licenseId: e.target.value })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 focus:border-emerald-400/60 text-xs font-mono text-amber-200 outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[10px] font-bold uppercase text-zinc-400">
                  Clean Copyright / Rights Statement
                </span>
                <input
                  type="text"
                  value={copyrightNotice}
                  onChange={(e) => updateLicenseConfig({ copyrightNotice: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 focus:border-emerald-400/60 text-xs text-white outline-none"
                />
              </label>

              {/* 1-Click Re-Seal Prompt when license fields changed AFTER scrubbing */}
              {stats.staleSealCount > 0 && (
                <div className="rounded-xl border border-amber-400/50 bg-amber-500/15 p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] text-amber-100 leading-snug">
                    <strong className="text-amber-300">License metadata updated:</strong> {stats.staleSealCount}{' '}
                    scrubbed master(s) still carry the previous binary stamp &amp; SHA-256 hash.
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleResealStale}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-black font-black text-[10.5px] uppercase tracking-wider flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {!isProUnlocked ? <Lock className="w-3.5 h-3.5" /> : <RefreshCw className="w-3.5 h-3.5" />}
                    <span>Re-Seal &amp; Update License Hash</span>
                  </button>
                </div>
              )}
            </div>

            {/* Exports */}
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-zinc-400">
                <span>Client Handoff &amp; Legal Package</span>
                <span className="text-emerald-300 flex items-center gap-1">
                  <FileJson className="w-3 h-3" />
                  <span>ZIP Auto-Includes PDF + TXT/JSON</span>
                </span>
              </div>

              {/* Primary ZIP Export (Includes Masters + Official License PDF + TXT/JSON Manifests) */}
              <button
                type="button"
                data-testid="v10-export-zip-btn"
                disabled={busy || items.length === 0 || zipLockedByPending || zipLockedByStale}
                onClick={handleExportScrubbedZip}
                className={`w-full py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                  !isProUnlocked
                    ? 'bg-amber-400/20 hover:bg-amber-400 text-amber-200 hover:text-black border border-amber-400/60 cursor-pointer'
                    : zipLockedByPending || zipLockedByStale || items.length === 0
                      ? 'bg-white/5 border border-amber-400/35 text-amber-200/80 cursor-not-allowed'
                      : 'bg-gradient-to-r from-emerald-400 to-amber-300 hover:brightness-110 text-black cursor-pointer shadow-lg'
                }`}
              >
                {!isProUnlocked ? (
                  <>
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>PRO · Export Scrubbed Masters + License .ZIP</span>
                  </>
                ) : zipLockedByPending ? (
                  <>
                    <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>Scrub All Pending Masters First ({stats.pendingScrub})</span>
                  </>
                ) : zipLockedByStale ? (
                  <>
                    <RefreshCw className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>Re-Seal Updated License Metadata First ({stats.staleSealCount})</span>
                  </>
                ) : (
                  <>
                    <FileArchive className="w-4 h-4 shrink-0" />
                    <span>Export Scrubbed Masters + License .ZIP</span>
                  </>
                )}
              </button>

              <p className="text-[10.5px] text-zinc-400 leading-relaxed px-0.5">
                Auto-bundles full-res scrubbed masters, official{' '}
                <span className="text-zinc-200 font-mono">IP_Clearance_&amp;_Commercial_License_Certificate.pdf</span>,
                and matching <span className="text-zinc-200 font-mono">.TXT / .JSON</span> SHA-256 manifests.
              </p>

              {/* Standalone PDF Export */}
              <button
                type="button"
                data-testid="v10-export-pdf-btn"
                disabled={busy || items.length === 0 || zipLockedByStale}
                onClick={handleExportCertificatePdf}
                className={`w-full py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                  !isProUnlocked
                    ? 'bg-white/5 hover:bg-amber-400/20 border border-amber-400/45 text-amber-200 cursor-pointer'
                    : pdfIsDiagnosticOnly
                      ? 'bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/45 text-rose-200 cursor-pointer'
                      : zipLockedByStale || items.length === 0
                        ? 'bg-white/5 border border-white/10 text-zinc-400 cursor-not-allowed'
                        : 'bg-white/10 hover:bg-white/20 border border-white/15 text-white cursor-pointer'
                }`}
              >
                {!isProUnlocked ? (
                  <>
                    <Lock className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>PRO · Export License &amp; SHA-256 Certificate PDF</span>
                  </>
                ) : pdfIsDiagnosticOnly ? (
                  <>
                    <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0" />
                    <span>Pre-Scrub Forensic Audit Report PDF (No License)</span>
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>Export License &amp; SHA-256 Certificate PDF</span>
                  </>
                )}
              </button>

              {statusBanner && (
                <div
                  className={`text-[11px] font-bold rounded-xl px-3 py-2 border ${
                    statusBanner.tone === 'error'
                      ? 'text-rose-200 bg-rose-500/15 border-rose-400/40'
                      : statusBanner.tone === 'amber'
                        ? 'text-amber-200 bg-amber-500/15 border-amber-400/40'
                        : statusBanner.tone === 'info'
                          ? 'text-sky-200 bg-sky-500/15 border-sky-400/35'
                          : 'text-emerald-300 bg-emerald-500/10 border-emerald-400/30'
                  }`}
                >
                  {statusBanner.text}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
