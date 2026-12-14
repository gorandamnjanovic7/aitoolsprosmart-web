import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { zipSync, strToU8 } from 'fflate';
import {
  AlertTriangle, CheckCircle2, ClipboardList, Download, FileArchive, FileJson,
  FileText, FolderOpen, Palette, ScanSearch, ShieldAlert, ShieldCheck, Sparkles, Trash2, Upload, XCircle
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
  { id: 'architecture', label: 'Architecture', keys: ['architecture'] },
  { id: 'glassPlaques', label: 'Plaques', keys: ['glassPlaques'] },
  { id: 'yachtsAndJets', label: 'Yachts & Jets', keys: ['yachtsAndJets'] },
  { id: 'culinary', label: 'Culinary', keys: ['culinary'] },
  { id: 'billboards', label: 'Billboards', keys: ['billboards'] },
];

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function rgbToCmyk(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k >= 0.999) return { c: 0, m: 0, y: 0, k: 100 };
  const c = Math.round(((1 - rn - k) / (1 - k)) * 100);
  const m = Math.round(((1 - gn - k) / (1 - k)) * 100);
  const y = Math.round(((1 - bn - k) / (1 - k)) * 100);
  return { c, m, y, k: Math.round(k * 100) };
}

function gcd(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function formatAspect(w, h) {
  if (!w || !h) return 'N/A';
  const g = gcd(w, h);
  const rw = Math.round(w / g);
  const rh = Math.round(h / g);
  if (rw > 25 || rh > 25) return `${(w / h).toFixed(2)}:1`;
  return `${rw}:${rh}`;
}

function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(2)} MB`;
}

function detectExifInBytes(bytes) {
  if (!bytes || bytes.length < 16) return { hasExif: false, markers: [] };
  const markers = [];
  const sample = new TextDecoder('latin1').decode(bytes.subarray(0, Math.min(bytes.length, 65536)));
  if (sample.includes('Exif\0\0') || sample.includes('EXIF')) markers.push('EXIF Header');
  if (sample.includes('http://ns.adobe.com/xap/')) markers.push('Adobe XMP');
  if (sample.includes('tEXt') || sample.includes('iTXt')) markers.push('PNG Text Chunk');
  if (sample.includes('parameters') || sample.includes('ComfyUI') || sample.includes('Midjourney')) {
    markers.push('AI Generator Tag');
  }
  return { hasExif: markers.length > 0, markers };
}

function extractPaletteFromImage(img) {
  try {
    const canvas = document.createElement('canvas');
    const size = 48;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;
    const buckets = new Map();
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      const qr = Math.round(data[i] / 24) * 24;
      const qg = Math.round(data[i + 1] / 24) * 24;
      const qb = Math.round(data[i + 2] / 24) * 24;
      const key = `${qr},${qg},${qb}`;
      const cur = buckets.get(key) || { r: 0, g: 0, b: 0, count: 0 };
      cur.r += data[i];
      cur.g += data[i + 1];
      cur.b += data[i + 2];
      cur.count += 1;
      buckets.set(key, cur);
    }
    const sorted = [...buckets.values()].sort((a, b) => b.count - a.count);
    const picked = [];
    for (const b of sorted) {
      const r = Math.round(b.r / b.count);
      const g = Math.round(b.g / b.count);
      const bl = Math.round(b.b / b.count);
      const tooClose = picked.some(
        (p) => Math.hypot(p.r - r, p.g - g, p.b - bl) < 42
      );
      if (!tooClose) {
        const cmyk = rgbToCmyk(r, g, bl);
        picked.push({
          r,
          g,
          b: bl,
          hex: rgbToHex(r, g, bl),
          rgb: `rgb(${r}, ${g}, ${bl})`,
          cmyk: `C${cmyk.c} M${cmyk.m} Y${cmyk.y} K${cmyk.k}`,
        });
      }
      if (picked.length >= 5) break;
    }
    return picked;
  } catch {
    return [];
  }
}

function inspectImageAlpha(img) {
  try {
    const canvas = document.createElement('canvas');
    const w = Math.min(128, img.naturalWidth || 128);
    const h = Math.min(128, img.naturalHeight || 128);
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 248) return true;
    }
    return false;
  } catch {
    return false;
  }
}

function gradeAsset({ width, height, role, hasAlpha, hasExif, targetPrintInches }) {
  const effectiveDpi = width > 0 ? Math.round(width / Math.max(1, targetPrintInches)) : 0;
  const issues = [];
  const fixes = [];

  if (width < 800 || height < 500) {
    issues.push(`Low resolution (${width}×${height}px)`);
    fixes.push('Supply original uncompressed source file at least 2400px wide (300 DPI for print) instead of a chat screenshot.');
  } else if (effectiveDpi < 150) {
    issues.push(`Effective print density ${effectiveDpi} DPI (below 300 DPI master target at ${targetPrintInches}")`);
    fixes.push(`For ${targetPrintInches}" print output, upload a ${Math.round(targetPrintInches * 300)}px master or upgrade via V10 150MP Print Masters.`);
  }

  if (role === 'logo' && !hasAlpha) {
    issues.push('No transparent alpha channel detected on Logo asset');
    fixes.push('Export logo as transparent PNG-24 or vector SVG with background layer hidden.');
  }

  if (hasExif) {
    issues.push('Residual EXIF / metadata headers detected');
    fixes.push('Enable V10 Cleanroom strip during ZIP export to scrub EXIF/XMP metadata prior to publishing.');
  }

  let status = 'VERIFIED MASTER';
  if (width < 800 || (role === 'logo' && !hasAlpha)) {
    status = 'REJECTED (Low-Res / No Alpha)';
  } else if (effectiveDpi < 300 || hasExif) {
    status = 'WARNING';
  }

  return {
    effectiveDpi,
    maxPrint300: `${(width / 300).toFixed(1)}" × ${(height / 300).toFixed(1)}"`,
    status,
    issues,
    fixInstructions:
      fixes.length > 0
        ? fixes.join(' ')
        : 'Asset passes 300 DPI master geometry, clean metadata & alpha checks. Cleared for immediate production.',
  };
}

const DEFAULT_KICKOFF = {
  clientBrand: 'Atelier Kronos Geneva',
  contactName: 'Henri Beaumont',
  contactEmail: 'h.beaumont@kronos-geneva.ch',
  campaignName: 'Autumn / Winter 2026 Sovereign Calibre Launch',
  targetPrintInches: 6,
  deliverables: 'Global OOH Billboards, 18-Format Paid Social, 3D Web Hero, Boutique Print Catalog',
  targetMarkets: 'Switzerland (CH), UK, UAE, USA, Japan',
  launchDate: '2026-11-15',
  toneAndGuardrails: 'Ultra-restrained Swiss horology. Obsidian & brushed titanium palette. Zero neon gradients or stock lifestyle clichés.',
  competitorRefs: 'Audemars Piguet, Vacheron Constantin, Richard Mille',
};

function buildInitialDemoAssets() {
  const watches = getCategoryAssets('watches');
  const plaques = getCategoryAssets('glassPlaques');
  const billboards = getCategoryAssets('billboards');
  const a1 = watches[0] || ALL_V10_ASSETS[0];
  const a2 = plaques[0] || ALL_V10_ASSETS[1];
  const a3 = billboards[0] || ALL_V10_ASSETS[2];

  return [
    {
      id: 'demo-1',
      name: a1 ? `${a1.label.replace(/\s+/g, '_')}_Master.webp` : 'Chronograph_Hero_Master.webp',
      src: a1?.src || '/og/og-onboarding-validator.webp',
      role: 'hero',
      width: 2400,
      height: 1600,
      bytes: 1842000,
      hasAlpha: false,
      hasExif: false,
      exifMarkers: [],
      isV10Stock: Boolean(a1),
      bundle: a1?.bundle || 'Horology Master Vault',
    },
    {
      id: 'demo-2',
      name: a2 ? `${a2.label.replace(/\s+/g, '_')}_Plaque.webp` : 'Brand_Crest_NoAlpha.jpg',
      src: a2?.src || '/og/og-brand-book-studio.webp',
      role: 'logo',
      width: 640,
      height: 420,
      bytes: 94200,
      hasAlpha: false,
      hasExif: true,
      exifMarkers: ['EXIF Header', 'Adobe XMP'],
      isV10Stock: Boolean(a2),
      bundle: a2?.bundle || 'Client Upload Simulation',
    },
    {
      id: 'demo-3',
      name: a3 ? `${a3.label.replace(/\s+/g, '_')}_OOH.webp` : 'Geneva_Billboard_KeyArt.webp',
      src: a3?.src || '/og/og-prepress-preflight.webp',
      role: 'print',
      width: 1440,
      height: 960,
      bytes: 612000,
      hasAlpha: false,
      hasExif: true,
      exifMarkers: ['EXIF Header'],
      isV10Stock: Boolean(a3),
      bundle: a3?.bundle || 'Billboard OOH Vault',
    },
  ];
}

export default function OnboardingValidatorStudio({ isProUnlocked, isAdmin, openLicenseModal }) {
  const [brand, setBrand] = useState({ ...DEFAULT_AGENCY_BRAND });
  const [kickoff, setKickoff] = useState(DEFAULT_KICKOFF);
  const [assets, setAssets] = useState(() => buildInitialDemoAssets());
  const [palette, setPalette] = useState([
    { hex: '#0A0D14', rgb: 'rgb(10, 13, 20)', cmyk: 'C50 M35 Y0 K92' },
    { hex: '#D4AF37', rgb: 'rgb(212, 175, 55)', cmyk: 'C0 M17 Y74 K17' },
    { hex: '#2B3445', rgb: 'rgb(43, 52, 69)', cmyk: 'C38 M25 Y0 K73' },
    { hex: '#94A3B8', rgb: 'rgb(148, 163, 184)', cmyk: 'C20 M11 Y0 K28' },
    { hex: '#E2E8F0', rgb: 'rgb(226, 232, 240)', cmyk: 'C6 M3 Y0 K6' },
  ]);
  const [selectedSrc, setSelectedSrc] = useState(() => buildInitialDemoAssets()[0]?.src || '');
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');

  const fileInputRef = useRef(null);
  const jsonInputRef = useRef(null);

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3600);
  }, []);

  // Re-extract dominant palette from the first valid image on mount
  useEffect(() => {
    const first = assets[0];
    if (!first?.src) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const extracted = extractPaletteFromImage(img);
      if (extracted.length >= 3) setPalette(extracted);
    };
    img.src = first.src;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const evaluatedAssets = useMemo(() => {
    return assets.map((a) => ({
      ...a,
      aspect: formatAspect(a.width, a.height),
      grade: gradeAsset({
        width: a.width,
        height: a.height,
        role: a.role,
        hasAlpha: a.hasAlpha,
        hasExif: a.hasExif,
        targetPrintInches: kickoff.targetPrintInches,
      }),
    }));
  }, [assets, kickoff.targetPrintInches]);

  const counts = useMemo(() => {
    let verified = 0;
    let warning = 0;
    let rejected = 0;
    evaluatedAssets.forEach((a) => {
      if (a.grade.status === 'VERIFIED MASTER') verified++;
      else if (a.grade.status === 'WARNING') warning++;
      else rejected++;
    });
    return { verified, warning, rejected };
  }, [evaluatedAssets]);

  const inspectFile = useCallback(
    async (file, role = 'hero') => {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const exifInfo = detectExifInBytes(bytes);
      const isSvg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');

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

      const hasAlpha = isSvg ? true : inspectImageAlpha(img);
      const extracted = extractPaletteFromImage(img);
      if (extracted.length >= 3) setPalette(extracted);

      const newAsset = {
        id: `up-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        src: dataUrl,
        role: file.name.toLowerCase().includes('logo') ? 'logo' : role,
        width: img.naturalWidth || 0,
        height: img.naturalHeight || 0,
        bytes: file.size,
        hasAlpha,
        hasExif: exifInfo.hasExif,
        exifMarkers: exifInfo.markers,
        isV10Stock: false,
        bundle: 'Client Upload',
      };

      setAssets((prev) => [newAsset, ...prev]);
      setSelectedSrc(dataUrl);
      notify(`Inspected ${file.name} (${newAsset.width}×${newAsset.height}px)`);
    },
    [notify]
  );

  const handleFiles = async (fileList) => {
    const arr = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (!arr.length) return;
    for (const file of arr) {
      try {
        await inspectFile(file);
      } catch {
        notify(`Could not decode ${file.name}`);
      }
    }
  };

  const handleAddV10Sample = (item) => {
    if (!item?.src) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const hasAlpha = inspectImageAlpha(img);
      const extracted = extractPaletteFromImage(img);
      if (extracted.length >= 3) setPalette(extracted);
      const next = {
        id: `v10-${Date.now()}`,
        name: `${item.label.replace(/\s+/g, '_')}.webp`,
        src: item.src,
        role: 'hero',
        width: img.naturalWidth || 1920,
        height: img.naturalHeight || 1080,
        bytes: Math.round((img.naturalWidth * img.naturalHeight) * 0.28),
        hasAlpha,
        hasExif: false,
        exifMarkers: [],
        isV10Stock: true,
        bundle: item.bundle || 'V10 /stock Vault',
      };
      setAssets((prev) => [next, ...prev]);
      setSelectedSrc(item.src);
      notify(`Loaded & inspected ${item.label} from V10 Archive`);
    };
    img.src = item.src;
  };

  const buildCertificatePdfBlob = async () => {
    const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#ffffff' });
    const logoJpeg = brand.enabled && brand.logoDataUrl ? await imageUrlToPdfJpeg(brand.logoDataUrl, 160, 160) : null;
    const accent = brand.enabled && brand.accentColor ? brand.accentColor : '#10B981';

    drawAgencyPdfHeader(pdf, brand, {
      title: 'CLIENT ONBOARDING & ASSET INTAKE AUDIT CERTIFICATE',
      subtitle: `PRINT TARGET: 300 DPI @ ${kickoff.targetPrintInches}"`,
      docRef: `INTAKE-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`,
      logoJpeg,
      isProUnlocked,
    });

    let y = 112;
    pdf.rect(40, y, 515, 72, { fill: '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.7 });
    pdf.text('KICKOFF ENGAGEMENT BRIEF', 52, y + 16, { size: 8, font: 'F2', color: '#64748b' });
    pdf.text(`${kickoff.clientBrand}  —  ${kickoff.campaignName}`, 52, y + 32, { size: 10.5, font: 'F2', color: '#0f172a' });
    pdf.text(`Stakeholder: ${kickoff.contactName} (${kickoff.contactEmail})  |  Launch Target: ${kickoff.launchDate}`, 52, y + 48, { size: 8.2, font: 'F1', color: '#334155' });
    pdf.text(`Target Markets: ${kickoff.targetMarkets}  |  Deliverables: ${kickoff.deliverables.slice(0, 68)}`, 52, y + 62, { size: 8, font: 'F1', color: '#475569' });
    y += 86;

    // Summary KPIs
    const kpis = [
      ['VERIFIED MASTERS', String(counts.verified), '#059669', '#ecfdf5'],
      ['WARNINGS', String(counts.warning), '#d97706', '#fffbeb'],
      ['REJECTED ASSETS', String(counts.rejected), '#dc2626', '#fef2f2'],
      ['PALETTE SWATCHES', String(palette.length), '#0f172a', '#f1f5f9'],
    ];
    kpis.forEach(([lbl, val, fg, bg], i) => {
      const x = 40 + i * 131;
      pdf.rect(x, y, 122, 46, { fill: bg, stroke: '#cbd5e1', lineWidth: 0.5 });
      pdf.text(lbl, x + 10, y + 16, { size: 7, font: 'F2', color: '#475569' });
      pdf.text(val, x + 10, y + 36, { size: 16, font: 'F2', color: fg });
    });
    y += 60;

    // Extracted Brand Palette
    pdf.text('EXTRACTED BRAND COLOR MATRIX (HEX / RGB / CMYK)', 40, y, { size: 9, font: 'F2', color: '#0f172a' });
    y += 10;
    palette.slice(0, 5).forEach((sw, i) => {
      const x = 40 + i * 104;
      pdf.rect(x, y, 96, 26, { fill: sw.hex, stroke: '#cbd5e1', lineWidth: 0.6 });
      pdf.text(sw.hex, x, y + 38, { size: 8.5, font: 'F2', color: '#0f172a' });
      pdf.text(sw.cmyk, x, y + 49, { size: 6.8, font: 'F1', color: '#475569' });
    });
    y += 66;

    // Asset Inspection Ledger
    pdf.text('ASSET TECHNICAL VALIDATION LEDGER', 40, y, { size: 9, font: 'F2', color: '#0f172a' });
    y += 10;
    pdf.rect(40, y, 515, 20, { fill: '#0f172a' });
    pdf.text('FILENAME & ROLE', 48, y + 13, { size: 7.5, font: 'F2', color: '#ffffff' });
    pdf.text('GEOMETRY / DPI', 238, y + 13, { size: 7.5, font: 'F2', color: '#ffffff' });
    pdf.text('ALPHA / EXIF', 350, y + 13, { size: 7.5, font: 'F2', color: '#ffffff' });
    pdf.text('GRADE', 545, y + 13, { size: 7.5, font: 'F2', color: accent, align: 'right' });
    y += 20;

    evaluatedAssets.forEach((a, idx) => {
      if (y > 700) {
        pdf.addPage('#ffffff');
        drawAgencyPdfHeader(pdf, brand, {
          title: 'ASSET INTAKE AUDIT LEDGER (CONTINUED)',
          subtitle: kickoff.clientBrand,
          docRef: 'INTAKE-CERT',
          logoJpeg,
          isProUnlocked,
        });
        y = 114;
      }
      const rowH = 44;
      pdf.rect(40, y, 515, rowH, { fill: idx % 2 === 0 ? '#ffffff' : '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.4 });
      const gradeColor =
        a.grade.status === 'VERIFIED MASTER' ? '#059669' : a.grade.status === 'WARNING' ? '#d97706' : '#dc2626';
      pdf.text(a.name.slice(0, 32), 48, y + 13, { size: 8.2, font: 'F2', color: '#0f172a' });
      pdf.text(`${a.role.toUpperCase()}  |  ${formatBytes(a.bytes)}  |  ${a.aspect}`, 48, y + 24, { size: 7, font: 'F1', color: '#64748b' });
      pdf.text(`${a.width}x${a.height}px (${a.grade.effectiveDpi} DPI)`, 238, y + 14, { size: 7.8, font: 'F1', color: '#1e293b' });
      pdf.text(`Alpha: ${a.hasAlpha ? 'YES' : 'NO'} | EXIF: ${a.hasExif ? 'FOUND' : 'CLEAN'}`, 350, y + 14, { size: 7.5, font: 'F1', color: '#334155' });
      pdf.text(a.grade.status, 545, y + 14, { size: 7.5, font: 'F2', color: gradeColor, align: 'right' });
      pdf.text(`Fix: ${a.grade.fixInstructions.slice(0, 92)}`, 48, y + 36, { size: 7, font: 'F1', color: '#475569' });
      y += rowH;
    });

    if (y < 710) {
      y += 14;
      pdf.rect(40, y, 515, 58, { fill: '#090b10', stroke: accent, lineWidth: 0.9 });
      pdf.text('CREATIVE GUARDRAILS & BRAND TONE', 52, y + 16, { size: 8, font: 'F2', color: accent });
      pdf.paragraph(kickoff.toneAndGuardrails, 52, y + 30, { size: 8, leading: 11, maxChars: 88, color: '#e2e8f0' });
    }

    return pdf.buildBlob();
  };

  const handleExportPdf = async () => {
    setBusy(true);
    try {
      const blob = await buildCertificatePdfBlob();
      triggerDownload(blob, `${kickoff.clientBrand.replace(/\s+/g, '-')}-Intake-Audit-Certificate.pdf`);
      notify('Exported Intake Audit Certificate Vector PDF');
    } catch (err) {
      console.error(err);
      notify('PDF export error');
    } finally {
      setBusy(false);
    }
  };

  const handleExportZip = async () => {
    setBusy(true);
    try {
      const files = {};
      const pdfBlob = await buildCertificatePdfBlob();
      files['00-Intake-Audit-Certificate.pdf'] = new Uint8Array(await pdfBlob.arrayBuffer());
      files['01-kickoff-questionnaire.json'] = strToU8(JSON.stringify({ brand, kickoff, palette }, null, 2));
      files['02-brand-palette-tokens.css'] = strToU8(
        `:root {\n${palette.map((p, i) => `  --brand-color-${i + 1}: ${p.hex}; /* ${p.rgb} | ${p.cmyk} */`).join('\n')}\n}\n`
      );
      const manifestLines = evaluatedAssets.map(
        (a) =>
          `${a.name} | ${a.width}x${a.height}px | ${a.grade.effectiveDpi} DPI | Alpha:${a.hasAlpha} | EXIF:${a.hasExif} | ${a.grade.status}\n  Fix: ${a.grade.fixInstructions}`
      );
      files['03-asset-validation-log.txt'] = strToU8(manifestLines.join('\n\n'));

      // Re-render sanitized sRGB copies of each image into the intake pack
      for (let i = 0; i < evaluatedAssets.length; i++) {
        const a = evaluatedAssets[i];
        const jpeg = await imageUrlToPdfJpeg(a.src, 1920, 1920, 0.92);
        if (jpeg?.bytes) {
          const folder = a.grade.status === 'VERIFIED MASTER' ? 'verified-masters' : 'needs-client-fix';
          const cleanName = a.name.replace(/\.[^.]+$/, '') + '.jpg';
          files[`assets/${folder}/${String(i + 1).padStart(2, '0')}-${cleanName}`] = jpeg.bytes;
        }
      }

      const zipped = zipSync(files, { level: 6 });
      const blob = new Blob([zipped], { type: 'application/zip' });
      triggerDownload(blob, `${kickoff.clientBrand.replace(/\s+/g, '-')}-Validated-Intake-Pack.zip`);
      notify('Exported 1-Click Validated Production Intake .ZIP Pack');
    } catch (err) {
      console.error(err);
      notify('ZIP generation error');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveJson = () => {
    const blob = new Blob(
      [JSON.stringify({ schema: 'v10-onboarding-validator-v1', brand, kickoff, palette, assets }, null, 2)],
      { type: 'application/json' }
    );
    triggerDownload(blob, `${kickoff.clientBrand.replace(/\s+/g, '-')}-onboarding.v10.json`);
    notify('Saved Onboarding Intake Project (.JSON)');
  };

  const handleLoadJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (parsed.brand) setBrand(parsed.brand);
        if (parsed.kickoff) setKickoff(parsed.kickoff);
        if (Array.isArray(parsed.palette)) setPalette(parsed.palette);
        if (Array.isArray(parsed.assets)) setAssets(parsed.assets);
        notify('Loaded Onboarding Project (.JSON)');
      } catch {
        notify('Invalid JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex-1 bg-[radial-gradient(ellipse_at_top,#101d28_0%,#07090e_62%)] min-w-0 overflow-x-hidden">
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

        {/* Top KPI + Actions Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 min-w-0">
          <div className="rounded-2xl border border-emerald-500/35 bg-emerald-950/20 p-4">
            <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Verified Masters</div>
            <div className="text-3xl font-black text-white mt-1">{counts.verified}</div>
            <div className="text-[10px] text-zinc-400">Cleared for production</div>
          </div>
          <div className="rounded-2xl border border-amber-500/35 bg-amber-950/20 p-4">
            <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">Warnings</div>
            <div className="text-3xl font-black text-white mt-1">{counts.warning}</div>
            <div className="text-[10px] text-zinc-400">EXIF / DPI advisory</div>
          </div>
          <div className="rounded-2xl border border-rose-500/35 bg-rose-950/20 p-4">
            <div className="text-[10px] font-black uppercase tracking-widest text-rose-400">Rejected</div>
            <div className="text-3xl font-black text-white mt-1">{counts.rejected}</div>
            <div className="text-[10px] text-zinc-400">Low-Res / No Alpha</div>
          </div>
          <div className="col-span-2 rounded-2xl border border-white/10 bg-[#0d1119] p-4 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
                <ScanSearch className="w-3.5 h-3.5" />
                Intake Export Actions
              </span>
              <V10StockMasterBadge src={selectedSrc} compact />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={handleExportZip}
                className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:brightness-110 text-black font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileArchive className="w-4 h-4 shrink-0" />
                <span>{busy ? 'Packing...' : 'Export Intake .ZIP Pack'}</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleExportPdf}
                className="py-2 px-3 rounded-xl bg-amber-400/15 hover:bg-amber-400 text-amber-300 hover:text-black border border-amber-400/40 font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>Audit Cert PDF</span>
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

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 min-w-0">
          {/* Left 7 Cols: Drop Gate + Audited Files + Dominant Palette */}
          <div className="xl:col-span-7 space-y-5 min-w-0">
            {/* Drag & Drop Intake Gate */}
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
              className={`rounded-2xl border-2 border-dashed p-6 text-center transition-all ${
                dragOver
                  ? 'border-emerald-400 bg-emerald-500/10'
                  : 'border-white/15 bg-[#0d1119]/90 hover:border-emerald-400/50'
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
              <div className="flex flex-col items-center gap-2">
                <span className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-400">
                  <Upload className="w-6 h-6" />
                </span>
                <h1 className="text-base font-black text-white">
                  Drop Client Brand Assets Here for Instant Browser Preflight
                </h1>
                <p className="text-xs text-zinc-400 max-w-xl">
                  100% zero-server inspection: verifies 300 DPI print readiness, PNG/SVG alpha transparency, aspect ratio, file weight &amp; residual EXIF metadata — and extracts dominant HEX / RGB / CMYK brand swatches.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-xs uppercase tracking-wider cursor-pointer"
                  >
                    Select Client Files (PNG / JPG / WebP / SVG)
                  </button>
                  <label className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/50 border border-white/10 text-[11px] text-zinc-300">
                    <span>Print Width Target (in):</span>
                    <input
                      type="number"
                      min={1}
                      max={120}
                      value={kickoff.targetPrintInches}
                      onChange={(e) => setKickoff((k) => ({ ...k, targetPrintInches: Math.max(1, Number(e.target.value)) }))}
                      className="w-12 bg-transparent text-amber-300 font-black text-right outline-none"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Extracted Dominant Brand Palette */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
                  <Palette className="w-4 h-4" />
                  Auto-Extracted Dominant Brand Palette (HEX · RGB · CMYK)
                </h2>
                <span className="text-[10px] text-zinc-400">Live Canvas Quantizer</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {palette.map((sw, idx) => (
                  <button
                    key={`${sw.hex}-${idx}`}
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(`${sw.hex} | ${sw.rgb} | ${sw.cmyk}`).catch(() => {});
                      notify(`Copied ${sw.hex} (${sw.cmyk})`);
                    }}
                    className="rounded-xl border border-white/10 bg-black/40 overflow-hidden text-left hover:border-amber-400/60 transition-colors cursor-pointer"
                  >
                    <div className="h-12 w-full border-b border-white/10" style={{ backgroundColor: sw.hex }} />
                    <div className="p-2 space-y-0.5">
                      <div className="text-[11px] font-mono font-black text-white">{sw.hex}</div>
                      <div className="text-[9px] font-mono text-zinc-400 truncate">{sw.rgb}</div>
                      <div className="text-[9px] font-mono text-amber-300/90 truncate">{sw.cmyk}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Audited Asset Cards */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-black uppercase tracking-widest text-white">
                  Live Asset Grading Queue ({evaluatedAssets.length} Files)
                </h2>
                <span className="text-[10px] text-zinc-400">Auto-graded in real time</span>
              </div>

              <div className="space-y-3">
                {evaluatedAssets.map((a) => {
                  const isPass = a.grade.status === 'VERIFIED MASTER';
                  const isWarn = a.grade.status === 'WARNING';
                  return (
                    <div
                      key={a.id}
                      className={`rounded-xl border p-3.5 flex flex-col sm:flex-row gap-3.5 min-w-0 ${
                        isPass
                          ? 'border-emerald-500/35 bg-emerald-950/10'
                          : isWarn
                          ? 'border-amber-500/35 bg-amber-950/10'
                          : 'border-rose-500/45 bg-rose-950/15'
                      }`}
                    >
                      <div className="w-full sm:w-28 h-24 rounded-lg overflow-hidden bg-black/70 border border-white/10 shrink-0">
                        <img src={a.src} alt={a.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-black text-white truncate">{a.name}</div>
                            <div className="text-[10px] font-mono text-zinc-400">
                              {a.width}×{a.height}px · {a.aspect} · {formatBytes(a.bytes)} · {a.grade.effectiveDpi} DPI @ {kickoff.targetPrintInches}&quot;
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider flex items-center gap-1 ${
                              isPass
                                ? 'bg-emerald-400 text-black'
                                : isWarn
                                ? 'bg-amber-400 text-black'
                                : 'bg-rose-500 text-white'
                            }`}>
                              {isPass ? <ShieldCheck className="w-3 h-3" /> : isWarn ? <AlertTriangle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                              {a.grade.status}
                            </span>
                            <button
                              type="button"
                              onClick={() => setAssets((prev) => prev.filter((x) => x.id !== a.id))}
                              className="p-1 rounded-lg bg-white/5 hover:bg-red-500/20 text-zinc-400 hover:text-red-300 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-[10px]">
                          <select
                            value={a.role}
                            onChange={(e) =>
                              setAssets((prev) =>
                                prev.map((x) => (x.id === a.id ? { ...x, role: e.target.value } : x))
                              )
                            }
                            className="px-2 py-0.5 rounded bg-black/60 border border-white/10 text-zinc-200 font-bold outline-none"
                          >
                            <option value="hero">Role: Hero Visual</option>
                            <option value="logo">Role: Brand Logo (Requires Alpha)</option>
                            <option value="print">Role: 300 DPI Print Master</option>
                          </select>
                          <span className={`px-2 py-0.5 rounded border ${
                            a.hasAlpha ? 'border-emerald-400/35 text-emerald-300 bg-emerald-500/10' : 'border-white/10 text-zinc-400 bg-white/5'
                          }`}>
                            Alpha: {a.hasAlpha ? 'Transparent' : 'Opaque'}
                          </span>
                          <span className={`px-2 py-0.5 rounded border ${
                            a.hasExif ? 'border-amber-400/40 text-amber-300 bg-amber-500/10' : 'border-emerald-400/30 text-emerald-300 bg-emerald-500/10'
                          }`}>
                            EXIF: {a.hasExif ? a.exifMarkers.join(', ') : '0 Residual EXIF'}
                          </span>
                          <span className="px-2 py-0.5 rounded border border-white/10 bg-white/5 text-zinc-300 font-mono">
                            Max 300 DPI: {a.grade.maxPrint300}
                          </span>
                        </div>

                        <div className="p-2 rounded-lg bg-black/40 border border-white/5 text-[11px] text-zinc-300 leading-snug">
                          <strong className={isPass ? 'text-emerald-400' : isWarn ? 'text-amber-300' : 'text-rose-300'}>
                            Client Instruction:{' '}
                          </strong>
                          {a.grade.fixInstructions}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Kickoff Questionnaire + V10 Asset Library 1-Click Samples */}
          <div className="xl:col-span-5 space-y-5 min-w-0">
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                  <ClipboardList className="w-4 h-4" />
                  B2B Project Kickoff Questionnaire
                </h2>
                <span className="text-[10px] text-zinc-400">Bundled into .ZIP &amp; PDF</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Client Brand</span>
                  <input
                    type="text"
                    value={kickoff.clientBrand}
                    onChange={(e) => setKickoff((k) => ({ ...k, clientBrand: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Target Launch Date</span>
                  <input
                    type="date"
                    value={kickoff.launchDate}
                    onChange={(e) => setKickoff((k) => ({ ...k, launchDate: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Campaign / Project Name</span>
                <input
                  type="text"
                  value={kickoff.campaignName}
                  onChange={(e) => setKickoff((k) => ({ ...k, campaignName: e.target.value }))}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Primary Stakeholder</span>
                  <input
                    type="text"
                    value={kickoff.contactName}
                    onChange={(e) => setKickoff((k) => ({ ...k, contactName: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Stakeholder Email</span>
                  <input
                    type="email"
                    value={kickoff.contactEmail}
                    onChange={(e) => setKickoff((k) => ({ ...k, contactEmail: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Required Deliverables</span>
                <input
                  type="text"
                  value={kickoff.deliverables}
                  onChange={(e) => setKickoff((k) => ({ ...k, deliverables: e.target.value }))}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-200 outline-none"
                />
              </label>

              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Target Geographic Markets</span>
                <input
                  type="text"
                  value={kickoff.targetMarkets}
                  onChange={(e) => setKickoff((k) => ({ ...k, targetMarkets: e.target.value }))}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-200 outline-none"
                />
              </label>

              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Creative Guardrails &amp; Brand Tone</span>
                <textarea
                  rows={3}
                  value={kickoff.toneAndGuardrails}
                  onChange={(e) => setKickoff((k) => ({ ...k, toneAndGuardrails: e.target.value }))}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-200 outline-none resize-none"
                />
              </label>
            </div>

            {/* 1-Click V10 Asset Library Sample Loader */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 min-w-0">
              <V10AssetPicker
                title="1-Click Sample Intake from V10 Archive"
                groups={CATALOG_GROUPS}
                selectedSrc={selectedSrc}
                onSelect={handleAddV10Sample}
                pageSize={9}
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
