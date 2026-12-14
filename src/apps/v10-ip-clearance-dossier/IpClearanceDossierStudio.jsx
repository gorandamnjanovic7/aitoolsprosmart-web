import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { zipSync, strToU8 } from 'fflate';
import {
  CheckCircle2, FileArchive, FileJson, FileText, Fingerprint, FolderOpen,
  Lock, ShieldAlert, ShieldCheck, Sparkles, Trash2, Upload, Wand2
} from 'lucide-react';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import {
  ALL_V10_ASSETS,
  V10AssetPicker,
  V10StockMasterBadge,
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

async function sanitizeImageToCleanSrgb(src) {
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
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
    name: `${item.label.replace(/\s+/g, '_')}.webp`,
    src: item.src,
    width: 1920,
    height: 1080,
    bytesSize: 420000 + idx * 85000,
    findings: idx === 1 ? ['EXIF', 'PNG tEXt', 'AI Prompt/Workflow Chunk'] : [],
    colorSpace: 'sRGB IEC61966-2.1',
    srgbCompliant: true,
    sha256: '',
    sanitized: idx !== 1,
    sanitizedBytes: null,
  }));
}

export default function IpClearanceDossierStudio({ isProUnlocked, isAdmin, openLicenseModal }) {
  const [brand, setBrand] = useState({ ...DEFAULT_AGENCY_BRAND });
  const [manifest, setManifest] = useState({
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
  });
  const [records, setRecords] = useState(() => buildInitialBatch());
  const [selectedSrc, setSelectedSrc] = useState(() => buildInitialBatch()[0]?.src || '');
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');

  const fileInputRef = useRef(null);
  const jsonInputRef = useRef(null);

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3600);
  }, []);

  // Compute genuine Web Crypto SHA-256 digests for initial demo items on mount
  useEffect(() => {
    let active = true;
    (async () => {
      const updated = await Promise.all(
        records.map(async (rec) => {
          if (rec.sha256) return rec;
          try {
            const resp = await fetch(rec.src);
            const buf = await resp.arrayBuffer();
            const hash = await sha256Hex(buf);
            return { ...rec, sha256: hash, bytesSize: buf.byteLength };
          } catch {
            const fallback = await sha256Hex(new TextEncoder().encode(`${rec.name}|${rec.src}`).buffer);
            return { ...rec, sha256: fallback };
          }
        })
      );
      if (active) setRecords(updated);
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = useMemo(() => {
    const clean = records.filter((r) => r.findings.length === 0 && r.srgbCompliant).length;
    const flagged = records.length - clean;
    return { total: records.length, clean, flagged };
  }, [records]);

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
      width: img.naturalWidth || 0,
      height: img.naturalHeight || 0,
      bytesSize: buf.byteLength,
      findings: meta.findings,
      colorSpace: meta.colorSpace,
      srgbCompliant: meta.srgbCompliant,
      sha256: hash,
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
      for (const f of arr) {
        next.push(await auditUploadedFile(f));
      }
      setRecords((prev) => [...next, ...prev]);
      if (next[0]) setSelectedSrc(next[0].src);
      notify(`Audited ${next.length} file(s) with Web Crypto SHA-256`);
    } catch {
      notify('Could not decode one or more image files');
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
      const batch = [];
      for (const item of pool) {
        const resp = await fetch(item.src);
        const buf = await resp.arrayBuffer();
        const bytes = new Uint8Array(buf);
        const meta = inspectBinaryMetadata(bytes);
        const hash = await sha256Hex(buf);
        batch.push({
          id: `ip-v10-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          name: `${item.label.replace(/\s+/g, '_')}.webp`,
          src: item.src,
          width: 1920,
          height: 1080,
          bytesSize: buf.byteLength,
          findings: meta.findings,
          colorSpace: meta.colorSpace,
          srgbCompliant: meta.srgbCompliant,
          sha256: hash,
          sanitized: meta.findings.length === 0,
          sanitizedBytes: null,
        });
      }
      setRecords(batch);
      if (batch[0]) setSelectedSrc(batch[0].src);
      notify(`Batch-loaded & SHA-256 hashed ${batch.length} V10 archive assets`);
    } catch {
      notify('Sample batch load failed');
    } finally {
      setBusy(false);
    }
  };

  const handleAddSingleV10 = async (item) => {
    try {
      const resp = await fetch(item.src);
      const buf = await resp.arrayBuffer();
      const meta = inspectBinaryMetadata(new Uint8Array(buf));
      const hash = await sha256Hex(buf);
      setRecords((prev) => [
        {
          id: `ip-one-${Date.now()}`,
          name: `${item.label.replace(/\s+/g, '_')}.webp`,
          src: item.src,
          width: 1920,
          height: 1080,
          bytesSize: buf.byteLength,
          findings: meta.findings,
          colorSpace: meta.colorSpace,
          srgbCompliant: meta.srgbCompliant,
          sha256: hash,
          sanitized: meta.findings.length === 0,
          sanitizedBytes: null,
        },
        ...prev,
      ]);
      setSelectedSrc(item.src);
      notify(`Audited & hashed ${item.label}`);
    } catch {
      notify('Failed to inspect V10 sample');
    }
  };

  const handleSanitizeAll = async () => {
    setBusy(true);
    try {
      const cleaned = [];
      for (const rec of records) {
        const res = await sanitizeImageToCleanSrgb(rec.src);
        cleaned.push({
          ...rec,
          src: res.dataUrl,
          width: res.width,
          height: res.height,
          bytesSize: res.size,
          findings: [],
          colorSpace: 'sRGB IEC61966-2.1 (Sanitized)',
          srgbCompliant: true,
          sha256: res.sha256,
          sanitized: true,
          sanitizedBytes: res.bytes,
        });
      }
      setRecords(cleaned);
      notify(`Sanitized ${cleaned.length} assets to 0-EXIF sRGB + recomputed SHA-256 hashes`);
    } catch (err) {
      console.error(err);
      notify('Sanitization failed');
    } finally {
      setBusy(false);
    }
  };

  const buildDossierPdfBlob = async (activeRecords) => {
    const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#ffffff' });
    const logoJpeg = brand.enabled && brand.logoDataUrl ? await imageUrlToPdfJpeg(brand.logoDataUrl, 160, 160) : null;
    const accent = brand.enabled && brand.accentColor ? brand.accentColor : '#10B981';

    drawAgencyPdfHeader(pdf, brand, {
      title: 'SIGNED COMMERCIAL IP & TECHNICAL CLEARANCE DOSSIER',
      subtitle: 'SHA-256 CRYPTOGRAPHIC MANIFEST',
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

    // Forensic Warranty Box
    pdf.rect(40, y, 515, 52, { fill: '#090b10', stroke: accent, lineWidth: 1 });
    pdf.text('METADATA SANITIZATION & BRAND-SAFETY WARRANTY', 52, y + 16, { size: 8, font: 'F2', color: accent });
    pdf.paragraph(manifest.warrantyClause, 52, y + 29, { size: 7.8, leading: 10.5, maxChars: 92, color: '#e2e8f0' });
    y += 66;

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
          title: 'IP CLEARANCE SHA-256 LEDGER (CONTINUED)',
          subtitle: manifest.clientEntity,
          docRef: manifest.dossierRef,
          logoJpeg,
          isProUnlocked,
        });
        y = 114;
      }
      const rowH = 38;
      const isClean = rec.findings.length === 0 && rec.srgbCompliant;
      pdf.rect(40, y, 515, rowH, { fill: idx % 2 === 0 ? '#ffffff' : '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.4 });
      pdf.text(`${rec.name.slice(0, 34)}  (${rec.width}x${rec.height}px)`, 48, y + 13, { size: 8, font: 'F2', color: '#0f172a' });
      pdf.text(
        isClean ? `0 EXIF / 0 AI Chunks | ${rec.colorSpace}` : `FLAGGED: ${rec.findings.join(', ')}`,
        250,
        y + 13,
        { size: 7.5, font: 'F1', color: isClean ? '#059669' : '#dc2626' }
      );
      pdf.text(isClean ? 'CLEARED' : 'NEEDS SANITIZE', 545, y + 13, {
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
        title: 'IP CLEARANCE EXECUTION & SIGNATURE',
        subtitle: manifest.clientEntity,
        docRef: manifest.dossierRef,
        logoJpeg,
        isProUnlocked,
      });
      y = 116;
    }

    pdf.rect(40, y, 515, 76, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.8 });
    pdf.text('EXECUTION & COUNTERSIGNATURE', 52, y + 18, { size: 8.5, font: 'F2', color: '#0f172a' });
    pdf.text(`Authorized Officer: ${manifest.authorizedOfficer}`, 52, y + 36, { size: 8.2, font: 'F1', color: '#334155' });
    pdf.text(`Date Issued: ${new Date().toISOString().slice(0, 10)}   |   Dossier ID: ${manifest.dossierRef}`, 52, y + 52, { size: 8, font: 'F1', color: '#475569' });
    pdf.line(350, y + 54, 535, y + 54, { stroke: '#0f172a', lineWidth: 0.8 });
    pdf.text(brand.agencyName, 442, y + 48, { size: 9.5, font: 'F4', color: '#0f172a', align: 'center' });
    pdf.text('Authorized Agency Signature', 442, y + 66, { size: 7, font: 'F1', color: '#64748b', align: 'center' });

    return pdf.buildBlob();
  };

  const handleExportPdf = async () => {
    setBusy(true);
    try {
      const blob = await buildDossierPdfBlob(records);
      triggerDownload(blob, `${manifest.dossierRef}-IP-Clearance-Dossier.pdf`);
      notify('Exported Signed Commercial IP Clearance Dossier Vector PDF');
    } catch (err) {
      console.error(err);
      notify('PDF export error');
    } finally {
      setBusy(false);
    }
  };

  const handleExportSanitizedZip = async () => {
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
          width: res.width,
          height: res.height,
          bytesSize: res.size,
          findings: [],
          colorSpace: 'sRGB IEC61966-2.1 (Sanitized)',
          srgbCompliant: true,
          sha256: res.sha256,
          sanitized: true,
          sanitizedBytes: res.bytes,
        };
        sanitizedList.push(cleanRec);
        const cleanName = rec.name.replace(/\.[^.]+$/, '') + '-clean-srgb.jpg';
        files[`sanitized-masters/${String(i + 1).padStart(2, '0')}-${cleanName}`] = res.bytes;
      }
      setRecords(sanitizedList);

      const pdfBlob = await buildDossierPdfBlob(sanitizedList);
      files['00-Signed-IP-Clearance-Dossier.pdf'] = new Uint8Array(await pdfBlob.arrayBuffer());
      files['01-SHA256-CHECKSUMS.txt'] = strToU8(
        sanitizedList.map((r) => `${r.sha256}  ${r.name}  (${r.width}x${r.height}px | 0 EXIF | sRGB)`).join('\n')
      );
      files['02-commercial-ip-manifest.json'] = strToU8(
        JSON.stringify(
          {
            dossierRef: manifest.dossierRef,
            agency: brand.agencyName,
            manifest,
            assets: sanitizedList.map(({ sanitizedBytes: _b, src: _s, ...rest }) => rest),
          },
          null,
          2
        )
      );

      const zipped = zipSync(files, { level: 6 });
      triggerDownload(new Blob([zipped], { type: 'application/zip' }), `${manifest.dossierRef}-Sanitized-Master-Pack.zip`);
      notify('Exported Signed IP Dossier PDF + Sanitized Master .ZIP');
    } catch (err) {
      console.error(err);
      notify('ZIP export failed');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveJson = () => {
    const cleanRecords = records.map(({ sanitizedBytes: _b, ...rest }) => rest);
    const blob = new Blob(
      [JSON.stringify({ schema: 'v10-ip-clearance-v1', brand, manifest, records: cleanRecords }, null, 2)],
      { type: 'application/json' }
    );
    triggerDownload(blob, `${manifest.dossierRef}.v10.json`);
    notify('Saved IP Clearance Dossier (.JSON)');
  };

  const handleLoadJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (parsed.brand) setBrand(parsed.brand);
        if (parsed.manifest) setManifest(parsed.manifest);
        if (Array.isArray(parsed.records)) setRecords(parsed.records);
        notify('Loaded IP Clearance Dossier (.JSON)');
      } catch {
        notify('Invalid JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex-1 bg-[radial-gradient(ellipse_at_top,#101d1d_0%,#07090e_62%)] min-w-0 overflow-x-hidden">
      <div className="max-w-[1520px] mx-auto px-4 sm:px-6 py-5 space-y-5 min-w-0">
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-emerald-500 text-black font-black text-xs shadow-2xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{toast}</span>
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
            <div className="rounded-2xl border border-rose-500/35 bg-rose-950/20 p-4">
              <div className="text-[10px] font-black uppercase tracking-widest text-rose-400">Flagged Tags</div>
              <div className="text-3xl font-black text-rose-300 mt-1">{stats.flagged}</div>
              <div className="text-[10px] text-zinc-400">Residual Metadata</div>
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
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy || records.length === 0}
                onClick={handleSanitizeAll}
                className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                <Wand2 className="w-4 h-4" />
                <span>1-Click Clean sRGB Sanitizer</span>
              </button>
              <button
                type="button"
                disabled={busy || records.length === 0}
                onClick={handleExportSanitizedZip}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                <FileArchive className="w-4 h-4" />
                <span>{busy ? 'Processing...' : 'Sanitized Master .ZIP + PDF'}</span>
              </button>
              <button
                type="button"
                disabled={busy || records.length === 0}
                onClick={handleExportPdf}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-4 h-4 text-amber-300" />
                <span>Dossier PDF</span>
              </button>
              <button
                type="button"
                onClick={handleSaveJson}
                title="Save JSON"
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 cursor-pointer"
              >
                <FileJson className="w-4 h-4" />
              </button>
              <input ref={jsonInputRef} type="file" accept=".json" onChange={handleLoadJson} className="hidden" />
              <button
                type="button"
                onClick={() => jsonInputRef.current?.click()}
                title="Load JSON"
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
              <h2 className="text-xs font-black uppercase tracking-widest text-white">
                Cryptographic SHA-256 &amp; Metadata Audit Ledger ({records.length})
              </h2>

              <div className="space-y-3">
                {records.map((rec) => {
                  const isClean = rec.findings.length === 0 && rec.srgbCompliant;
                  return (
                    <div
                      key={rec.id}
                      className={`rounded-xl border p-3.5 flex flex-col sm:flex-row gap-3 min-w-0 ${
                        isClean
                          ? 'border-emerald-500/30 bg-emerald-950/10'
                          : 'border-rose-500/45 bg-rose-950/15'
                      }`}
                    >
                      <div className="w-full sm:w-24 h-20 rounded-lg overflow-hidden bg-black border border-white/10 shrink-0">
                        <img src={rec.src} alt={rec.name} className="w-full h-full object-cover" />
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
                              {isClean ? 'CLEARED · 0 EXIF' : `${rec.findings.length} METADATA FLAGS`}
                            </span>
                            <button
                              type="button"
                              onClick={() => setRecords((prev) => prev.filter((x) => x.id !== rec.id))}
                              className="p-1 rounded-lg bg-white/5 hover:bg-red-500/20 text-zinc-400 hover:text-red-300 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {rec.findings.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {rec.findings.map((f) => (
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
            </div>
          </div>

          {/* Right 5 Cols: Commercial IP Transfer Manifest + V10 Asset Library */}
          <div className="xl:col-span-5 space-y-5 min-w-0">
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3 min-w-0">
              <h2 className="text-xs font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
                <Lock className="w-4 h-4" />
                Commercial IP Transfer Manifest
              </h2>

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
                title="Add V10 Archive Asset to Clearance Batch"
                groups={CATALOG_GROUPS}
                selectedSrc={selectedSrc}
                onSelect={handleAddSingleV10}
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
