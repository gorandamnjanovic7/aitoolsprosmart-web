import React, { useEffect, useMemo, useRef, useState } from 'react';
import { zipSync, strToU8 } from 'fflate';
import {
  AlertTriangle, CheckCircle2, FileArchive, FileText, Fingerprint,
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
  scanBinaryMetadata,
  scrubBinaryAsset,
  sha256Hex,
} from './provenanceEngine';

function formatBytes(n) {
  if (!n) return '0 B';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export default function IpProvenanceVaultStudio({ isProUnlocked, isAdmin, openLicenseModal }) {
  const [brand, setBrand] = useState(DEFAULT_AGENCY_BRAND);
  const [clientName, setClientName] = useState('Maison Aurelia Global Luxury Group');
  const [licenseId, setLicenseId] = useState('V10-IP-2026-GLOBAL');
  const [copyrightNotice, setCopyrightNotice] = useState('© 2026 Maison Aurelia — Perpetual Worldwide Commercial Rights');
  const [embedCopyright, setEmbedCopyright] = useState(true);
  const [items, setItems] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const fileInputRef = useRef(null);

  // Pre-load realistic sample with embedded AI prompt PNG tEXt chunks on mount
  useEffect(() => {
    let active = true;
    (async () => {
      const sample1 = await buildPreloadedLeakySamplePng('Aurelia_Campaign_Hero_AI_Draft.png');
      const sample2 = await buildPreloadedLeakySamplePng('Geneva_Billboard_OOH_Master.png');
      const buildEntry = async (sample, idx) => {
        const scan = scanBinaryMetadata(sample.bytes);
        const origHash = await sha256Hex(sample.bytes);
        const thumbUrl = URL.createObjectURL(new Blob([sample.bytes], { type: 'image/png' }));
        return {
          id: `sample-${idx}`,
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
        };
      };
      const loaded = [await buildEntry(sample1, 1), await buildEntry(sample2, 2)];
      if (active) {
        setItems(loaded);
        setSelectedId(loaded[0].id);
      }
    })();
    return () => { active = false; };
  }, []);

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedId) || items[0] || null,
    [items, selectedId]
  );

  const stats = useMemo(() => {
    const total = items.length;
    const leaky = items.filter((i) => i.scan.leaks.length > 0 && !i.scrubbed).length;
    const scrubbed = items.filter((i) => i.scrubbed).length;
    const aiLeaks = items.filter((i) => i.scan.hasAiPrompt).length;
    return { total, leaky, scrubbed, aiLeaks };
  }, [items]);

  const handleFilesSelected = async (fileList) => {
    const arr = Array.from(fileList || []).slice(0, 60);
    if (!arr.length) return;
    setBusy(true);
    try {
      const nextEntries = [];
      for (const file of arr) {
        const buf = await file.arrayBuffer();
        const bytes = new Uint8Array(buf);
        const scan = scanBinaryMetadata(bytes);
        const originalSha256 = await sha256Hex(bytes);
        const thumbUrl = URL.createObjectURL(file);
        nextEntries.push({
          id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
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
        });
      }
      setItems((prev) => [...nextEntries, ...prev]);
      if (nextEntries[0]) setSelectedId(nextEntries[0].id);
      setStatusMsg(`Scanned ${nextEntries.length} binary file(s) locally with Web Crypto SHA-256.`);
    } finally {
      setBusy(false);
    }
  };

  const handleScrubAll = async () => {
    if (!items.length) return;
    setBusy(true);
    try {
      const copyrightMeta = {
        copyright: copyrightNotice,
        agencyName: brand.enabled && brand.agencyName ? brand.agencyName : 'V10 Agency',
        licenseId,
        usageTerms: `Cleared Commercial Master for ${clientName}`,
      };

      const updated = [];
      for (const item of items) {
        const { bytes, ext } = await scrubBinaryAsset(item.rawBytes, {
          embedCopyright,
          copyrightMeta,
        });
        const scrubbedSha256 = await sha256Hex(bytes);
        const scrubbedScan = scanBinaryMetadata(bytes);
        updated.push({
          ...item,
          scrubbedBytes: bytes,
          scrubbedSha256,
          scrubbedScan,
          scrubbedExt: ext,
          scrubbed: true,
        });
      }
      setItems(updated);
      setStatusMsg(
        `Scrubbed ${updated.length} master(s) at full resolution${
          embedCopyright ? ' & embedded clean Agency Copyright / License headers' : ' (100% zero metadata)'
        }.`
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveItem = (id) => {
    setItems((prev) => prev.filter((x) => x.id !== id));
  };

  const handleExportScrubbedZip = async () => {
    if (!isProUnlocked) return openLicenseModal?.();
    if (!items.length) return;
    setBusy(true);
    try {
      const copyrightMeta = {
        copyright: copyrightNotice,
        agencyName: brand.enabled && brand.agencyName ? brand.agencyName : 'V10 Agency',
        licenseId,
        usageTerms: `Cleared Commercial Master for ${clientName}`,
      };

      const zipFiles = {};
      const manifestItems = [];
      const txtLines = [
        'V10 IP-SAFE PROVENANCE & SHA-256 CRYPTOGRAPHIC MANIFEST',
        `Agency: ${copyrightMeta.agencyName}`,
        `Client: ${clientName}`,
        `License ID: ${licenseId}`,
        `Copyright Embedded: ${embedCopyright ? copyrightNotice : 'None (Zero-Byte Metadata Strip)'}`,
        `Generated (UTC): ${new Date().toISOString()}`,
        '========================================================================',
        '',
      ];

      for (const item of items) {
        let cleanBytes = item.scrubbedBytes;
        let cleanHash = item.scrubbedSha256;
        let cleanExt = item.scrubbedExt;
        if (!item.scrubbed || !cleanBytes) {
          const res = await scrubBinaryAsset(item.rawBytes, { embedCopyright, copyrightMeta });
          cleanBytes = res.bytes;
          cleanHash = await sha256Hex(cleanBytes);
          cleanExt = res.ext;
        }
        const baseName = item.name.replace(/\.[^.]+$/, '');
        const cleanFilename = `${baseName}_V10_CLEAN.${cleanExt}`;
        zipFiles[`scrubbed_masters/${cleanFilename}`] = cleanBytes;

        manifestItems.push({
          originalFile: item.name,
          scrubbedFile: cleanFilename,
          format: item.format,
          originalBytes: item.size,
          scrubbedBytes: cleanBytes.length,
          leaksRemoved: item.scan.leaks.map((l) => l.kind),
          originalSha256: item.originalSha256,
          scrubbedSha256: cleanHash,
          copyrightEmbedded: embedCopyright ? copyrightNotice : null,
        });

        txtLines.push(`FILE: ${cleanFilename} (from ${item.name})`);
        txtLines.push(`  Leaks Stripped: ${item.scan.leaks.length ? item.scan.leaks.map((l) => l.kind).join(', ') : 'None'}`);
        txtLines.push(`  Original SHA-256: ${item.originalSha256}`);
        txtLines.push(`  Scrubbed SHA-256: ${cleanHash}`);
        txtLines.push('');
      }

      zipFiles['SHA256_Provenance_Manifest.json'] = strToU8(
        JSON.stringify(
          {
            certificateVersion: 'V10-PROVENANCE-1.0',
            issuedAtUtc: new Date().toISOString(),
            agency: copyrightMeta.agencyName,
            client: clientName,
            licenseId,
            embedCopyright,
            assets: manifestItems,
          },
          null,
          2
        )
      );
      zipFiles['SHA256_Provenance_Manifest.txt'] = strToU8(txtLines.join('\n'));

      const zipped = zipSync(zipFiles, { level: 6 });
      triggerDownload(new Blob([zipped], { type: 'application/zip' }), `V10_Scrubbed_Masters_${licenseId}.zip`);
      setStatusMsg(`Exported Scrubbed Masters .ZIP (${items.length} cleaned assets + SHA-256 JSON/TXT manifests).`);
    } finally {
      setBusy(false);
    }
  };

  const handleExportCertificatePdf = async () => {
    if (!isProUnlocked) return openLicenseModal?.();
    if (!items.length) return;
    const pdf = new VectorPdfBuilder({ bgHex: '#ffffff' });
    const logoJpeg = brand.enabled && brand.logoDataUrl ? await imageUrlToPdfJpeg(brand.logoDataUrl, 160, 160) : null;
    const certSerial = `V10-PROV-${Date.now().toString().slice(-6)}`;

    const addHeader = () =>
      drawAgencyPdfHeader(pdf, brand, {
        title: 'IP-SAFE METADATA CLEARANCE & SHA-256 CERTIFICATE',
        subtitle: `License ${licenseId} · ${items.length} Verified Assets`,
        docRef: certSerial,
        logoJpeg,
        isProUnlocked,
      });

    addHeader();

    pdf.rect(40, 110, 515, 76, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.8 });
    pdf.text('LEGAL CLEARANCE DECLARATION', 52, 128, { size: 8.5, font: 'F2', color: '#059669' });
    pdf.text(`Client Assignee: ${clientName}`, 52, 144, { size: 10.5, font: 'F2', color: '#0f172a' });
    pdf.text(`Commercial License Reference: ${licenseId}`, 52, 159, { size: 8.5, font: 'F1', color: '#334155' });
    pdf.text(
      `Copyright Assignment: ${embedCopyright ? copyrightNotice : 'Zero-Metadata Cleanroom Delivery'}`,
      52,
      173,
      { size: 8, font: 'F1', color: '#475569' }
    );

    pdf.text('CRYPTOGRAPHIC SHA-256 PROVENANCE LEDGER (WEB CRYPTO API)', 40, 208, {
      size: 9.5,
      font: 'F2',
      color: '#0f172a',
    });

    let y = 220;
    items.forEach((item, idx) => {
      if (y > 720) {
        pdf.addPage('#ffffff');
        addHeader();
        y = 114;
      }
      pdf.rect(40, y, 515, 56, { fill: idx % 2 === 0 ? '#f8fafc' : '#ffffff', stroke: '#e2e8f0', lineWidth: 0.6 });
      pdf.text(
        `${idx + 1}. ${item.name}  [${item.format} · ${formatBytes(item.size)}]`,
        48,
        y + 14,
        { size: 8.5, font: 'F2', color: '#0f172a' }
      );
      pdf.text(
        item.scrubbed ? 'STATUS: SCRUBBED & VERIFIED' : `LEAKS FOUND: ${item.scan.leaks.length}`,
        545,
        y + 14,
        { size: 7.5, font: 'F2', color: item.scrubbed ? '#059669' : '#dc2626', align: 'right' }
      );
      pdf.text(`Pre-Scrub SHA-256:  ${item.originalSha256}`, 48, y + 30, { size: 6.8, font: 'F1', color: '#475569' });
      pdf.text(
        `Post-Scrub SHA-256: ${item.scrubbedSha256 || 'Run "Scrub All Masters" to seal post-scrub digest'}`,
        48,
        y + 44,
        { size: 6.8, font: 'F2', color: item.scrubbedSha256 ? '#047857' : '#b45309' }
      );
      y += 62;
    });

    triggerDownload(pdf.buildBlob(), `V10_IP_Provenance_SHA256_Certificate_${certSerial}.pdf`);
    setStatusMsg(`Exported IP-Safe Metadata Clearance & SHA-256 Certificate PDF (${certSerial}).`);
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

        {/* Top KPI & Dropzone Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFilesSelected(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className="lg:col-span-5 rounded-2xl border-2 border-dashed border-emerald-400/45 bg-emerald-950/15 hover:bg-emerald-950/25 p-5 flex items-center gap-4 cursor-pointer transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => handleFilesSelected(e.target.files)}
              className="hidden"
            />
            <span className="w-12 h-12 rounded-2xl bg-emerald-400/20 border border-emerald-400/50 text-emerald-300 flex items-center justify-center shrink-0">
              <Upload className="w-6 h-6" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-black text-white">Drop 1–50+ PNG / JPEG / WebP Masters</div>
              <p className="text-xs text-zinc-400 mt-0.5">
                100% browser-local binary scanner — zero cloud upload. Detects PNG tEXt/iTXt AI prompt leaks, EXIF &amp; GPS data.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Assets in Vault', value: stats.total, color: 'text-white' },
              { label: 'AI Prompt Leaks', value: stats.aiLeaks, color: stats.aiLeaks > 0 ? 'text-rose-400' : 'text-emerald-400' },
              { label: 'Pending Scrub', value: stats.leaky, color: stats.leaky > 0 ? 'text-amber-300' : 'text-emerald-400' },
              { label: 'SHA-256 Cleared', value: stats.scrubbed, color: 'text-emerald-400' },
            ].map((k) => (
              <div key={k.label} className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 flex flex-col justify-center">
                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">{k.label}</span>
                <span className={`text-2xl font-black font-mono mt-1 ${k.color}`}>{k.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Main 2-Column Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left 7 Columns: Batch Binary Audit Queue */}
          <div className="xl:col-span-7 rounded-2xl border border-white/10 bg-[#0d111a] overflow-hidden">
            <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 bg-black/30">
              <div className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Fingerprint className="w-4 h-4" />
                <span>Binary Forensic Audit &amp; Scrub Queue ({items.length})</span>
              </div>
              <button
                type="button"
                disabled={busy || items.length === 0}
                onClick={handleScrubAll}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-amber-300 hover:brightness-110 disabled:opacity-50 text-black font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{busy ? 'Processing Binaries...' : `Scrub All ${items.length} Masters (Full-Res)`}</span>
              </button>
            </div>

            <div className="divide-y divide-white/10 max-h-[580px] overflow-y-auto">
              {items.map((item) => {
                const isSel = selectedItem?.id === item.id;
                const cleanNow = item.scrubbed;
                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`p-3.5 flex items-center gap-3.5 cursor-pointer transition-colors ${
                      isSel ? 'bg-amber-500/10' : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <img
                      src={item.thumbUrl}
                      alt={item.name}
                      className="w-16 h-12 rounded-lg object-cover border border-white/10 bg-black shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-black text-white truncate">{item.name}</span>
                        <span className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-[9px] font-bold text-zinc-300">
                          {item.format} · {formatBytes(item.size)}
                        </span>
                        {cleanNow ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[9.5px] font-black uppercase">
                            <CheckCircle2 className="w-3 h-3" /> Scrubbed &amp; Hashed
                          </span>
                        ) : item.scan.leaks.length > 0 ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/20 border border-rose-400/40 text-rose-300 text-[9.5px] font-black uppercase">
                            <AlertTriangle className="w-3 h-3" /> {item.scan.leaks.length} Leak(s) Detected
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 text-[9.5px] font-black uppercase">
                            Clean Binary
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] font-mono text-zinc-400 truncate mt-1">
                        SHA-256: {item.scrubbedSha256 || item.originalSha256}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); handleRemoveItem(item.id); }}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-300 cursor-pointer shrink-0"
                      title="Remove from queue"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 5 Columns: Selected File Chunk Inspector + Copyright Settings + Exports */}
          <div className="xl:col-span-5 space-y-4">
            {selectedItem && (
              <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                    Forensic Chunk &amp; SHA-256 Inspector
                  </span>
                  <span className="text-[10px] font-mono text-zinc-400">{selectedItem.format}</span>
                </div>

                <div className="rounded-xl bg-black/50 border border-white/10 p-3 space-y-1.5 text-[10.5px] font-mono">
                  <div className="text-zinc-400">PRE-SCRUB SHA-256 DIGEST:</div>
                  <div className="text-amber-200 break-all">{selectedItem.originalSha256}</div>
                  {selectedItem.scrubbedSha256 && (
                    <>
                      <div className="text-emerald-400 pt-1">POST-SCRUB SHA-256 DIGEST (VERIFIED):</div>
                      <div className="text-emerald-200 break-all">{selectedItem.scrubbedSha256}</div>
                    </>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                    {selectedItem.scrubbed
                      ? `Stripped ${selectedItem.scan.leaks.length} Residual Leak(s) — Post-Scrub Chunks`
                      : `Detected Metadata & AI Prompt Chunks (${selectedItem.scan.leaks.length})`}
                  </div>
                  {selectedItem.scan.leaks.length === 0 ? (
                    <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 p-3 text-xs text-emerald-200">
                      Zero residual EXIF, GPS, or AI prompt chunks detected in this binary.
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
                    onChange={(e) => setEmbedCopyright(e.target.checked)}
                    className="accent-emerald-400"
                  />
                  <span>Embed Clean Copyright</span>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[10px] font-bold uppercase text-zinc-400">Client Assignee</span>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold uppercase text-zinc-400">Commercial License ID</span>
                  <input
                    type="text"
                    value={licenseId}
                    onChange={(e) => setLicenseId(e.target.value)}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs font-mono text-amber-200 outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[10px] font-bold uppercase text-zinc-400">Clean Copyright / Rights Statement</span>
                <input
                  type="text"
                  value={copyrightNotice}
                  onChange={(e) => setCopyrightNotice(e.target.value)}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white outline-none"
                />
              </label>
            </div>

            {/* Exports */}
            <div className="rounded-2xl border border-white/10 bg-[#0d111a] p-4 space-y-2.5">
              <button
                type="button"
                disabled={busy || items.length === 0}
                onClick={handleExportScrubbedZip}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-amber-300 hover:brightness-110 disabled:opacity-50 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileArchive className="w-4 h-4" />
                <span>Export Scrubbed Masters .ZIP + SHA-256 Manifest</span>
              </button>

              <button
                type="button"
                disabled={busy || items.length === 0}
                onClick={handleExportCertificatePdf}
                className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-50 border border-white/15 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileText className="w-4 h-4 text-amber-300" />
                <span>Export IP Clearance &amp; SHA-256 Certificate PDF</span>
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
