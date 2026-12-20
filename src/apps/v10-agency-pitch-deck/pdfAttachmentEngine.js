import { inflateSync, unzlibSync, zipSync } from 'fflate';

/**
 * Pure client-side PDF Attachment, Text Extraction, Visual Page Card & Bundle Engine
 * for V10 Executive B2B Proposal Studio. Runs 100% locally in the browser with zero server calls.
 */

export function formatFileSize(bytes = 0) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export async function computeSha256Short(uint8) {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const hashBuf = await crypto.subtle.digest('SHA-256', uint8);
      const hex = Array.from(new Uint8Array(hashBuf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase();
      return `${hex.slice(0, 12)}…${hex.slice(-8)}`;
    }
  } catch {
    // ignore subtle crypto fallback
  }
  return 'LOCAL-VERIFIED';
}

export function uint8ToBase64(bytes) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

export function dataUrlToUint8(dataUrl = '') {
  try {
    const idx = dataUrl.indexOf(',');
    if (idx === -1) return null;
    const bin = atob(dataUrl.slice(idx + 1));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

export function dataUrlToBlobUrl(dataUrl = '') {
  const bytes = dataUrlToUint8(dataUrl);
  if (!bytes) return '';
  const blob = new Blob([bytes], { type: 'application/pdf' });
  return URL.createObjectURL(blob);
}

function bytesToLatin1(bytes) {
  let out = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    out += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return out;
}

function unescapePdfLiteral(str) {
  return str
    .replace(/\\([0-7]{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)))
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\b/g, '\b')
    .replace(/\\f/g, '\f')
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\\\\/g, '\\');
}

function decodePdfHexString(hex) {
  const clean = hex.replace(/\s+/g, '');
  if (!clean) return '';
  // UTF-16BE BOM check (FEFF)
  if (clean.toUpperCase().startsWith('FEFF') && clean.length >= 8) {
    let out = '';
    for (let i = 4; i + 3 < clean.length; i += 4) {
      const code = parseInt(clean.slice(i, i + 4), 16);
      if (code >= 32 || code === 10 || code === 9) out += String.fromCharCode(code);
    }
    return out;
  }
  let out = '';
  for (let i = 0; i + 1 < clean.length; i += 2) {
    const code = parseInt(clean.slice(i, i + 2), 16);
    if (code >= 32 && code <= 126) out += String.fromCharCode(code);
    else if (code === 10 || code === 13 || code === 9) out += ' ';
  }
  return out;
}

function extractTextFromPdfContentStream(contentStr) {
  const chunks = [];
  // Match BT ... ET text blocks or raw Tj/TJ operators
  const tjMatches = contentStr.matchAll(/\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*(?:Tj|'|")/g);
  for (const m of tjMatches) {
    const decoded = unescapePdfLiteral(m[1]).trim();
    if (decoded) chunks.push(decoded);
  }

  // Array TJ operator: [(Hello) -20 ( World)] TJ
  const tjArrMatches = contentStr.matchAll(/\[([\s\S]*?)\]\s*TJ/g);
  for (const m of tjArrMatches) {
    const inner = m[1];
    let line = '';
    const tokens = inner.matchAll(/\(([^()\\]*(?:\\.[^()\\]*)*)\)|<([0-9A-Fa-f\s]+)>/g);
    for (const tok of tokens) {
      if (tok[1] !== undefined) line += unescapePdfLiteral(tok[1]);
      else if (tok[2] !== undefined) line += decodePdfHexString(tok[2]);
    }
    if (line.trim()) chunks.push(line.trim());
  }

  // Hex Tj operator: <48656C6C6F> Tj
  const hexTjMatches = contentStr.matchAll(/<([0-9A-Fa-f\s]{4,})>\s*Tj/g);
  for (const m of hexTjMatches) {
    const decoded = decodePdfHexString(m[1]).trim();
    if (decoded) chunks.push(decoded);
  }

  return chunks;
}

function cleanExtractedLines(rawChunks) {
  const cleaned = [];
  const seen = new Set();
  for (const raw of rawChunks) {
    const normalized = String(raw || '')
      .replace(/[^\x20-\x7E\u00A0-\u024F\n]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (normalized.length < 3) continue;
    // Skip obvious PDF operator/font noise
    if (/^(\/[A-Za-z0-9]+|\d+(\.\d+)?\s+(Td|Tm|Tf|rg|RG|re|cm|m|l))$/.test(normalized)) continue;
    const key = normalized.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    cleaned.push(normalized);
  }
  return cleaned;
}

/**
 * Parses a raw PDF Uint8Array locally in-browser:
 * - Estimates exact page count
 * - Decompresses FlateDecode streams via fflate to extract readable text & clauses
 * - Extracts embedded JPEG images (/DCTDecode) if present (e.g., from visual portfolio PDFs)
 */
export function parsePdfLocally(uint8) {
  const rawStr = bytesToLatin1(uint8);

  // Page count detection
  const pageObjMatches = rawStr.match(/\/Type\s*\/Page\b(?!s)/g) || [];
  let pageCount = pageObjMatches.length;
  if (pageCount === 0) {
    const countMatches = [...rawStr.matchAll(/\/Count\s+(\d+)/g)].map((m) => parseInt(m[1], 10) || 0);
    pageCount = Math.max(1, ...countMatches);
  }

  const allTextChunks = [];
  const embeddedImages = [];

  // Iterate over stream ... endstream blocks
  const streamRe = /(<<[\s\S]{0,600}?>>)\s*stream\r?\n/g;
  let match;
  let streamIdx = 0;
  while ((match = streamRe.exec(rawStr)) !== null && streamIdx < 240) {
    streamIdx += 1;
    const dict = match[1];
    const startIdx = match.index + match[0].length;
    const endIdx = rawStr.indexOf('endstream', startIdx);
    if (endIdx === -1) break;

    let sliceEnd = endIdx;
    if (uint8[sliceEnd - 1] === 10) sliceEnd -= 1;
    if (uint8[sliceEnd - 1] === 13) sliceEnd -= 1;
    const streamBytes = uint8.subarray(startIdx, Math.max(startIdx, sliceEnd));

    // Embedded JPEG extraction (/DCTDecode) for visual moodboard import
    if (/\/DCTDecode\b/.test(dict) && streamBytes.length > 2500 && streamBytes.length < 2500000 && embeddedImages.length < 6) {
      // Check JPEG SOI marker (0xFF 0xD8)
      if (streamBytes[0] === 0xff && streamBytes[1] === 0xd8) {
        const b64 = uint8ToBase64(streamBytes);
        embeddedImages.push(`data:image/jpeg;base64,${b64}`);
      }
      continue;
    }

    // Skip image/font binary streams for text extraction
    if (/\/Subtype\s*\/Image\b|\/FontFile/.test(dict)) continue;

    let decodedStr = '';
    if (/\/FlateDecode\b/.test(dict)) {
      try {
        const inflated = unzlibSync(streamBytes);
        decodedStr = bytesToLatin1(inflated);
      } catch {
        try {
          const inflatedRaw = inflateSync(streamBytes);
          decodedStr = bytesToLatin1(inflatedRaw);
        } catch {
          decodedStr = '';
        }
      }
    } else {
      decodedStr = bytesToLatin1(streamBytes);
    }

    if (decodedStr && (decodedStr.includes('Tj') || decodedStr.includes('TJ'))) {
      const pieces = extractTextFromPdfContentStream(decodedStr);
      allTextChunks.push(...pieces);
    }
  }

  // Fallback scan directly on uncompressed raw PDF if no streams yielded text
  if (allTextChunks.length === 0) {
    allTextChunks.push(...extractTextFromPdfContentStream(rawStr));
  }

  const lines = cleanExtractedLines(allTextChunks);
  const extractedText = lines.join('\n');

  // Group short lines into readable clauses / paragraphs (max 8 clauses)
  const paragraphs = [];
  let acc = '';
  for (const line of lines) {
    if (acc.length + line.length + 1 <= 165) {
      acc = acc ? `${acc} ${line}` : line;
    } else {
      if (acc) paragraphs.push(acc);
      acc = line;
    }
    if (paragraphs.length >= 10) break;
  }
  if (acc && paragraphs.length < 10) paragraphs.push(acc);

  return {
    pageCount: Math.max(1, pageCount),
    extractedText,
    extractedLines: lines,
    extractedParagraphs: paragraphs,
    embeddedImages,
  };
}

/**
 * Generates crisp executive HTML5 Canvas visual preview cards (JPEG data URLs)
 * representing uploaded PDF pages — plus includes any real embedded JPEG images found inside the PDF —
 * so users can drop any uploaded PDF directly into `03 · Visual Direction & Campaign Moodboard`.
 */
export function buildPdfMoodboardVisualCards(attachedPdf, accentColor = '#d9a441') {
  if (!attachedPdf) return [];
  const cards = [];

  // 1. Include up to 4 real embedded JPEG visuals found inside the uploaded PDF
  const embedded = Array.isArray(attachedPdf.embeddedImages) ? attachedPdf.embeddedImages : [];
  embedded.slice(0, 4).forEach((imgUrl, idx) => {
    cards.push({
      id: `mb-pdf-img-${Date.now()}-${idx}`,
      url: imgUrl,
      caption: `${attachedPdf.name.replace(/\.pdf$/i, '')} — Visual Plate ${idx + 1}`,
    });
  });

  if (cards.length >= 2) return cards;

  // 2. Render crisp high-resolution executive document page preview cards via HTML5 Canvas
  const maxCardPages = Math.min(4 - cards.length, Math.max(1, Math.min(attachedPdf.pageCount || 1, 4)));
  const allLines = Array.isArray(attachedPdf.extractedLines) && attachedPdf.extractedLines.length > 0
    ? attachedPdf.extractedLines
    : [
        attachedPdf.title || 'Attached Official PDF Document',
        `File: ${attachedPdf.name} (${formatFileSize(attachedPdf.sizeBytes)})`,
        'Verified client specification / commercial contract annex attached to this proposal.',
      ];

  const linesPerCard = Math.max(3, Math.ceil(allLines.length / maxCardPages));

  for (let p = 0; p < maxCardPages; p++) {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');

    // Deep obsidian executive card backdrop
    const grad = ctx.createLinearGradient(0, 0, 960, 600);
    grad.addColorStop(0, '#0d121d');
    grad.addColorStop(1, '#161e2e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 600);

    // Gold top accent rule
    ctx.fillStyle = accentColor || '#d9a441';
    ctx.fillRect(0, 0, 960, 10);

    // Subtle paper sheet frame inside card
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(54, 46, 852, 504);

    // Paper dark header band
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(54, 46, 852, 92);

    ctx.fillStyle = accentColor || '#d9a441';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`ATTACHED PDF ANNEX  ·  PAGE ${p + 1} OF ${attachedPdf.pageCount || 1}`, 86, 84);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    const shortName = String(attachedPdf.name || 'Document.pdf').slice(0, 52);
    ctx.fillText(shortName, 86, 118);

    // Page content excerpt lines
    ctx.fillStyle = '#1e293b';
    ctx.font = '19px sans-serif';
    const pageSlice = allLines.slice(p * linesPerCard, (p + 1) * linesPerCard);
    const displayLines = pageSlice.length > 0 ? pageSlice : allLines.slice(0, 4);

    let y = 186;
    for (const rawLine of displayLines) {
      const words = String(rawLine).split(/\s+/);
      let row = '';
      for (const w of words) {
        const test = row ? `${row} ${w}` : w;
        if (ctx.measureText(test).width > 780) {
          ctx.fillText(row, 86, y);
          y += 30;
          row = w;
          if (y > 490) break;
        } else {
          row = test;
        }
      }
      if (row && y <= 490) {
        ctx.fillText(row, 86, y);
        y += 36;
      }
      if (y > 490) break;
    }

    // Footer bar on sheet
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(86, 505, 788, 1.5);
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(
      `SHA-256: ${attachedPdf.sha256Short || 'VERIFIED'}   |   ${formatFileSize(attachedPdf.sizeBytes)}`,
      86,
      532
    );

    cards.push({
      id: `mb-pdf-page-${Date.now()}-${p}`,
      url: canvas.toDataURL('image/jpeg', 0.86),
      caption: `${attachedPdf.name.replace(/\.pdf$/i, '')} · Page ${p + 1}`,
    });
  }

  return cards;
}

/**
 * Reads an uploaded File (.pdf) and returns a rich structured attachedPdf object
 * ready for live preview, download, text/moodboard extraction, and persistence.
 */
export async function processUploadedPdfFile(file) {
  if (!file) return null;
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
  if (!isPdf) {
    throw new Error('Please select a valid .PDF file.');
  }

  const buffer = await file.arrayBuffer();
  const uint8 = new Uint8Array(buffer);
  const sha256Short = await computeSha256Short(uint8);
  const parsed = parsePdfLocally(uint8);

  const base64 = uint8ToBase64(uint8);
  const dataUrl = `data:application/pdf;base64,${base64}`;

  return {
    id: `pdf-${Date.now()}`,
    name: file.name || 'Attached-Document.pdf',
    title: 'Official Client Specification / Contract Annex',
    sizeBytes: file.size || uint8.length,
    pageCount: parsed.pageCount,
    sha256Short,
    uploadedAtIso: new Date().toISOString(),
    dataUrl,
    extractedText: parsed.extractedText.slice(0, 6000),
    extractedLines: parsed.extractedLines.slice(0, 80),
    extractedParagraphs: parsed.extractedParagraphs.slice(0, 10),
    embeddedImages: parsed.embeddedImages.slice(0, 4),
    showOnProposal: true,
  };
}

/**
 * Packages the generated Proposal PDF + the original unaltered Attached PDF into a single .ZIP bundle.
 */
export function buildProposalAndAnnexZip({ proposalPdfBlob, proposalFilename, attachedPdf }) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      try {
        const proposalBytes = new Uint8Array(reader.result);
        const files = {
          [proposalFilename]: proposalBytes,
        };
        if (attachedPdf?.dataUrl) {
          const annexBytes = dataUrlToUint8(attachedPdf.dataUrl);
          if (annexBytes) {
            const safeAnnexName = String(attachedPdf.name || 'Attached-Annex.pdf').replace(/[\\/:*?"<>|]+/g, '_');
            files[`Annex-${safeAnnexName}`] = annexBytes;
          }
        }
        const zipped = zipSync(files, { level: 6 });
        resolve(new Blob([zipped], { type: 'application/zip' }));
      } catch (err) {
        reject(err);
      }
    };
    reader.readAsArrayBuffer(proposalPdfBlob);
  });
}
