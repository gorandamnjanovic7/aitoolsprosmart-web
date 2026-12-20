/**
 * 100% Client-Side Binary EXIF / PNG AI-Chunk Scanner, Full-Resolution Scrubber,
 * Clean IPTC/Copyright Metadata Embedder & Web Crypto SHA-256 Provenance Engine.
 */

// Standard IEEE 802.3 CRC32 table for valid PNG chunk encoding
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
})();

const ASCII_CHAR_MAP = {
  '©': '(c)', '®': '(R)', '™': '(TM)',
  '—': '-', '–': '-', '•': '*', '·': '-',
  '’': "'", '‘': "'", '“': '"', '”': '"',
  '€': 'EUR ', '£': 'GBP ', '°': ' deg', '×': 'x',
  'č': 'c', 'ć': 'c', 'ž': 'z', 'š': 's', 'đ': 'dj',
  'Č': 'C', 'Ć': 'C', 'Ž': 'Z', 'Š': 'S', 'Đ': 'Dj',
  'é': 'e', 'è': 'e', 'ê': 'e', 'ë': 'e', 'É': 'E', 'È': 'E', 'Ê': 'E', 'Ë': 'E',
  'à': 'a', 'â': 'a', 'ä': 'a', 'á': 'a', 'À': 'A', 'Á': 'A', 'Â': 'A', 'Ä': 'A',
  'î': 'i', 'ï': 'i', 'í': 'i', 'ì': 'i', 'Î': 'I', 'Ï': 'I', 'Í': 'I', 'Ì': 'I',
  'ô': 'o', 'ö': 'o', 'ó': 'o', 'ò': 'o', 'Ô': 'O', 'Ö': 'O', 'Ó': 'O', 'Ò': 'O',
  'û': 'u', 'ü': 'u', 'ú': 'u', 'ù': 'u', 'Û': 'U', 'Ü': 'U', 'Ú': 'U', 'Ù': 'U',
  'ñ': 'n', 'Ñ': 'N', 'ç': 'c', 'Ç': 'C', 'ß': 'ss', 'œ': 'oe', 'Œ': 'OE',
};

const CLEAN_SEAL_KEYWORDS = new Set([
  'Copyright',
  'ClientAssignee',
  'LicenseID',
  'Agency',
  'Author',
  'License',
  'UsageTerms',
]);

const AI_LEAK_RE = /prompt|parameters|workflow|comfyui|midjourney|stable diffusion|automatic1111|dall-?e|flux|seed:|steps:|cfg scale|negative prompt|c2pa|ai_generated/i;
const GPS_LEAK_RE = /gpslatitude|gpslongitude|gpsaltitude|gpsinfo|gps\s*:/i;

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

export function normalizeCleanAscii(str = '') {
  return String(str)
    .replace(/[^\x20-\x7E]/g, (ch) => ASCII_CHAR_MAP[ch] ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}

function readAscii(u8, start, len) {
  let out = '';
  const end = Math.min(u8.length, start + len);
  for (let i = start; i < end; i++) {
    const ch = u8[i];
    out += ch >= 32 && ch <= 126 ? String.fromCharCode(ch) : ' ';
  }
  return out;
}

function readNullSeparatedPngText(u8, start, len) {
  const end = Math.min(u8.length, start + len);
  let nullIdx = -1;
  for (let i = start; i < end; i++) {
    if (u8[i] === 0) {
      nullIdx = i;
      break;
    }
  }
  if (nullIdx === -1) {
    return { keyword: '', value: readAscii(u8, start, Math.min(len, 512)).trim() };
  }
  const keyword = readAscii(u8, start, nullIdx - start).trim();
  const valStart = nullIdx + 1;
  const value = readAscii(u8, valStart, Math.min(end - valStart, 512)).trim();
  return { keyword, value };
}

function encodeAscii(str) {
  const safe = normalizeCleanAscii(str);
  const out = new Uint8Array(safe.length);
  for (let i = 0; i < safe.length; i++) {
    out[i] = safe.charCodeAt(i) & 0x7f;
  }
  return out;
}

export async function sha256Hex(bufferOrUint8) {
  const bytes = bufferOrUint8 instanceof Uint8Array ? bufferOrUint8 : new Uint8Array(bufferOrUint8);
  const hashBuffer = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function detectFormat(u8) {
  if (u8.length >= 8 && u8[0] === 0x89 && u8[1] === 0x50 && u8[2] === 0x4e && u8[3] === 0x47) return 'PNG';
  if (u8.length >= 3 && u8[0] === 0xff && u8[1] === 0xd8 && u8[2] === 0xff) return 'JPEG';
  if (u8.length >= 12 && readAscii(u8, 0, 4) === 'RIFF' && readAscii(u8, 8, 4) === 'WEBP') return 'WEBP';
  return 'UNKNOWN';
}

export function buildCleanCopyrightEntries(copyrightMeta = {}) {
  const copyright = normalizeCleanAscii(copyrightMeta.copyright || 'All Rights Reserved');
  const clientName = normalizeCleanAscii(copyrightMeta.clientName || 'Commercial Client Assignee');
  const licenseId = normalizeCleanAscii(copyrightMeta.licenseId || 'V10-COMMERCIAL-CLEAR');
  const agencyName = normalizeCleanAscii(copyrightMeta.agencyName || 'V10 Agency');
  const usageTerms = normalizeCleanAscii(
    copyrightMeta.usageTerms ||
      `Cleared Commercial Master for ${clientName} - License ${licenseId}`
  );

  return [
    ['Copyright', copyright],
    ['ClientAssignee', clientName],
    ['LicenseID', licenseId],
    ['Agency', agencyName],
    ['UsageTerms', usageTerms],
  ];
}

/**
 * Scans raw PNG/JPEG/WebP binary chunks and returns structured forensic findings.
 * Clean Agency Copyright / License provenance chunks are separated into `sealedMetadata`
 * so post-scrub verification proves the stamp is genuinely written without false alarms.
 */
export function scanBinaryMetadata(u8) {
  const format = detectFormat(u8);
  const chunksFound = [];
  const leaks = [];
  const sealedMetadata = [];
  let hasGps = false;
  let hasAiPrompt = false;
  let hasExif = false;

  if (format === 'PNG') {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let offset = 8;
    while (offset + 12 <= u8.length) {
      const length = dv.getUint32(offset, false);
      const type = readAscii(u8, offset + 4, 4);
      const dataStart = offset + 8;
      const dataEnd = Math.min(u8.length, dataStart + length);

      if (['tEXt', 'iTXt', 'zTXt', 'eXIf'].includes(type)) {
        const preview = readAscii(u8, dataStart, Math.min(length, 280)).trim();
        chunksFound.push({ type, size: length, preview });

        if (type === 'eXIf') {
          hasExif = true;
          const isGps = GPS_LEAK_RE.test(preview);
          if (isGps) hasGps = true;
          leaks.push({
            kind: isGps ? 'PNG eXIf + GPS Leak' : 'PNG eXIf Chunk',
            severity: isGps ? 'Critical' : 'High',
            isAiPrompt: false,
            isGps,
            detail: `Embedded EXIF payload (${length} bytes)`,
          });
        } else if (type === 'tEXt') {
          const { keyword, value } = readNullSeparatedPngText(u8, dataStart, length);
          const combined = `${keyword}: ${value}`;
          const isAi = AI_LEAK_RE.test(combined);
          const isGps = GPS_LEAK_RE.test(combined);

          if (CLEAN_SEAL_KEYWORDS.has(keyword) && !isAi && !isGps) {
            sealedMetadata.push({
              type: `PNG tEXt (${keyword})`,
              keyword,
              value,
              size: length,
            });
          } else {
            if (isAi) hasAiPrompt = true;
            if (isGps) hasGps = true;
            leaks.push({
              kind: isAi ? `AI Prompt Leak (${type})` : isGps ? `GPS Leak (${type})` : `PNG Metadata (${type})`,
              severity: isAi || isGps ? 'Critical' : 'Medium',
              isAiPrompt: isAi,
              isGps,
              detail: (keyword ? `${keyword}: ${value}` : preview).slice(0, 180) || `${length} bytes`,
            });
          }
        } else {
          const isAi = AI_LEAK_RE.test(preview);
          const isGps = GPS_LEAK_RE.test(preview);
          if (isAi) hasAiPrompt = true;
          if (isGps) hasGps = true;
          leaks.push({
            kind: isAi ? `AI Prompt Leak (${type})` : isGps ? `GPS Leak (${type})` : `PNG Metadata (${type})`,
            severity: isAi || isGps ? 'Critical' : 'Medium',
            isAiPrompt: isAi,
            isGps,
            detail: preview.slice(0, 180) || `${length} bytes`,
          });
        }
      }
      if (type === 'IEND') break;
      offset = dataEnd + 4;
    }
  } else if (format === 'JPEG') {
    let offset = 2;
    while (offset + 4 <= u8.length) {
      if (u8[offset] !== 0xff) break;
      const marker = u8[offset + 1];
      if (marker === 0xda || marker === 0xd9) break; // SOS / EOI
      const segLen = (u8[offset + 2] << 8) | u8[offset + 3];
      if (segLen < 2) break;
      const payloadStart = offset + 4;
      const payloadLen = Math.min(segLen - 2, u8.length - payloadStart);

      if (marker === 0xe1 || marker === 0xed || marker === 0xfe || marker === 0xe2) {
        const preview = readAscii(u8, payloadStart, Math.min(payloadLen, 420)).trim();
        const label =
          marker === 0xe1
            ? 'APP1 (EXIF/XMP)'
            : marker === 0xed
              ? 'APP13 (IPTC/Photoshop)'
              : marker === 0xfe
                ? 'COM Comment'
                : 'APP2 (ICC/Meta)';
        chunksFound.push({ type: label, size: payloadLen, preview });

        const isAi = AI_LEAK_RE.test(preview);
        const isGps = GPS_LEAK_RE.test(preview) || (marker === 0xe1 && /gps/i.test(preview));

        if (marker === 0xfe && preview.startsWith('V10-PROVENANCE-SEAL') && !isAi && !isGps) {
          const segments = preview
            .split('|')
            .slice(1)
            .map((s) => s.trim())
            .filter(Boolean);
          segments.forEach((segText) => {
            const sepIdx = segText.indexOf(':');
            if (sepIdx > 0) {
              sealedMetadata.push({
                type: 'JPEG COM',
                keyword: segText.slice(0, sepIdx).trim(),
                value: segText.slice(sepIdx + 1).trim(),
                size: payloadLen,
              });
            }
          });
        } else if (marker !== 0xe2) {
          if (marker === 0xe1) hasExif = true;
          if (isGps) hasGps = true;
          if (isAi) hasAiPrompt = true;
          leaks.push({
            kind: isAi ? `AI / XMP Leak (${label})` : isGps ? `EXIF GPS Leak (${label})` : label,
            severity: isGps || isAi ? 'Critical' : 'High',
            isAiPrompt: isAi,
            isGps,
            detail: preview.slice(0, 180) || `${payloadLen} bytes`,
          });
        }
      }
      offset += 2 + segLen;
    }
  } else if (format === 'WEBP') {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let offset = 12;
    while (offset + 8 <= u8.length) {
      const fourcc = readAscii(u8, offset, 4);
      const size = dv.getUint32(offset + 4, true);
      if (fourcc === 'EXIF' || fourcc === 'XMP ') {
        const preview = readAscii(u8, offset + 8, Math.min(size, 280)).trim();
        const isAi = AI_LEAK_RE.test(preview);
        const isGps = GPS_LEAK_RE.test(preview) || /gps/i.test(preview);
        hasExif = true;
        if (isAi) hasAiPrompt = true;
        if (isGps) hasGps = true;
        chunksFound.push({ type: `WebP ${fourcc.trim()}`, size, preview });
        leaks.push({
          kind: isAi ? `AI / XMP Leak (WebP ${fourcc.trim()})` : `WebP ${fourcc.trim()} Chunk`,
          severity: isAi || isGps ? 'Critical' : 'High',
          isAiPrompt: isAi,
          isGps,
          detail: preview.slice(0, 180) || `${size} bytes`,
        });
      }
      offset += 8 + size + (size % 2);
    }
  }

  const aiLeakCount = leaks.filter((l) => l.isAiPrompt).length;

  return {
    format,
    chunksFound,
    leaks,
    sealedMetadata,
    aiLeakCount,
    hasAiPrompt,
    hasExif,
    hasGps,
    status: leaks.length === 0 ? 'CLEAN' : hasAiPrompt || hasGps ? 'LEAK DETECTED' : 'METADATA FOUND',
  };
}

function buildPngTextChunk(keyword, value) {
  const keyBytes = encodeAscii(keyword);
  const valBytes = encodeAscii(value);
  const payload = new Uint8Array(keyBytes.length + 1 + valBytes.length);
  payload.set(keyBytes, 0);
  payload[keyBytes.length] = 0;
  payload.set(valBytes, keyBytes.length + 1);

  const typeBytes = encodeAscii('tEXt');
  const crcInput = new Uint8Array(4 + payload.length);
  crcInput.set(typeBytes, 0);
  crcInput.set(payload, 4);
  const crcVal = crc32(crcInput);

  const chunk = new Uint8Array(12 + payload.length);
  const dv = new DataView(chunk.buffer);
  dv.setUint32(0, payload.length, false);
  chunk.set(typeBytes, 4);
  chunk.set(payload, 8);
  dv.setUint32(8 + payload.length, crcVal, false);
  return chunk;
}

function concatUint8(arrays) {
  const total = arrays.reduce((sum, a) => sum + a.length, 0);
  const out = new Uint8Array(total);
  let pos = 0;
  for (const arr of arrays) {
    out.set(arr, pos);
    pos += arr.length;
  }
  return out;
}

/**
 * Losslessly scrubs PNG (tEXt, iTXt, zTXt, eXIf) or JPEG (APP1/APP13/COM) metadata
 * directly in binary at full native pixel resolution (falling back to lossless PNG canvas
 * re-encode for WebP), and optionally injects clean Agency Copyright & Commercial License metadata.
 */
export async function scrubBinaryAsset(u8, { embedCopyright = false, copyrightMeta = {} } = {}) {
  const format = detectFormat(u8);
  const cleanMetaEntries = embedCopyright ? buildCleanCopyrightEntries(copyrightMeta) : [];

  if (format === 'PNG') {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    const parts = [u8.slice(0, 8)];
    let offset = 8;
    let injected = false;
    while (offset + 12 <= u8.length) {
      const length = dv.getUint32(offset, false);
      const type = readAscii(u8, offset + 4, 4);
      const totalChunkLen = 12 + length;
      if (offset + totalChunkLen > u8.length) break;

      if (type === 'IEND' && embedCopyright && !injected) {
        cleanMetaEntries.forEach(([k, v]) => parts.push(buildPngTextChunk(k, v)));
        injected = true;
      }

      if (!['tEXt', 'iTXt', 'zTXt', 'eXIf'].includes(type)) {
        parts.push(u8.slice(offset, offset + totalChunkLen));
      }
      if (type === 'IEND') break;
      offset += totalChunkLen;
    }
    return {
      bytes: concatUint8(parts),
      mime: 'image/png',
      ext: 'png',
      embeddedEntries: cleanMetaEntries,
    };
  }

  if (format === 'JPEG') {
    const parts = [u8.slice(0, 2)]; // SOI
    if (embedCopyright) {
      const commentText = `V10-PROVENANCE-SEAL | ${cleanMetaEntries
        .map(([k, v]) => `${k}: ${String(v).replace(/\|/g, '-')}`)
        .join(' | ')}`;
      const cBytes = encodeAscii(commentText).slice(0, 65000);
      const seg = new Uint8Array(4 + cBytes.length);
      seg[0] = 0xff;
      seg[1] = 0xfe; // COM marker
      const segLen = cBytes.length + 2;
      seg[2] = (segLen >> 8) & 0xff;
      seg[3] = segLen & 0xff;
      seg.set(cBytes, 4);
      parts.push(seg);
    }

    let offset = 2;
    while (offset + 4 <= u8.length) {
      if (u8[offset] !== 0xff) {
        parts.push(u8.slice(offset));
        break;
      }
      const marker = u8[offset + 1];
      if (marker === 0xda) {
        // Start of Scan: copy remaining entropy-coded image bytes untouched (100% lossless!)
        parts.push(u8.slice(offset));
        break;
      }
      if (marker === 0xd9) {
        parts.push(u8.slice(offset, offset + 2));
        break;
      }
      const segLen = (u8[offset + 2] << 8) | u8[offset + 3];
      if (segLen < 2 || offset + 2 + segLen > u8.length) {
        parts.push(u8.slice(offset));
        break;
      }
      // Strip APP1 (EXIF/XMP/GPS), APP13 (IPTC/Photoshop), and existing COM markers
      if (marker !== 0xe1 && marker !== 0xed && marker !== 0xfe) {
        parts.push(u8.slice(offset, offset + 2 + segLen));
      }
      offset += 2 + segLen;
    }
    return {
      bytes: concatUint8(parts),
      mime: 'image/jpeg',
      ext: 'jpg',
      embeddedEntries: cleanMetaEntries,
    };
  }

  // WebP / other: clean full-resolution canvas re-encode to PNG so zero EXIF/XMP survives
  const blobUrl = URL.createObjectURL(new Blob([u8]));
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = blobUrl;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    canvas.getContext('2d').drawImage(img, 0, 0);
    const pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    const rawClean = new Uint8Array(await pngBlob.arrayBuffer());
    if (embedCopyright) {
      return scrubBinaryAsset(rawClean, { embedCopyright, copyrightMeta });
    }
    return {
      bytes: rawClean,
      mime: 'image/png',
      ext: 'png',
      embeddedEntries: [],
    };
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

/**
 * Generates realistic pre-loaded luxury sample PNGs with authentic injected PNG tEXt
 * AI prompt & workflow/GPS mock chunks so agencies can audit & scrub immediately on first load.
 */
export async function buildPreloadedLeakySamplePng(
  label = 'Aurelia_Campaign_Hero_AI_Draft.png',
  variant = 1
) {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 600;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 960, 600);
  if (variant === 2) {
    bg.addColorStop(0, '#09131c');
    bg.addColorStop(0.5, '#132232');
    bg.addColorStop(1, '#080c12');
  } else {
    bg.addColorStop(0, '#0B101D');
    bg.addColorStop(0.5, '#191C28');
    bg.addColorStop(1, '#090B10');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 960, 600);

  const accentHex = variant === 2 ? '#38BDF8' : '#D4AF37';
  const glow = ctx.createRadialGradient(480, 300, 30, 480, 300, 260);
  glow.addColorStop(0, variant === 2 ? 'rgba(56,189,248,0.34)' : 'rgba(212,175,55,0.42)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 960, 600);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(480, 300, 155, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(480, 300, 128, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = variant === 2 ? '#BAE6FD' : '#F3E5AB';
  ctx.font = '800 28px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(variant === 2 ? 'DEMO OOH BILLBOARD MASTER' : 'DEMO COMMERCIAL MASTER', 480, 290);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 15px monospace';
  ctx.fillText('CONTAINS EMBEDDED MOCK AI PROMPT CHUNKS FOR LIVE AUDIT', 480, 326);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  const basePng = new Uint8Array(await blob.arrayBuffer());

  // Inject mock PNG tEXt AI prompt chunks before IEND
  const dv = new DataView(basePng.buffer);
  const parts = [basePng.slice(0, 8)];
  let offset = 8;
  while (offset + 12 <= basePng.length) {
    const length = dv.getUint32(offset, false);
    const type = readAscii(basePng, offset + 4, 4);
    const totalLen = 12 + length;
    if (type === 'IEND') {
      if (variant === 2) {
        parts.push(
          buildPngTextChunk(
            'parameters',
            'Prompt: panoramic Geneva lakefront luxury billboard at twilight, anamorphic lens flare --v 7 --ar 16:9 Steps: 36, CFG scale: 7.0, Seed: 410927514, Model: Midjourney-v7'
          )
        );
        parts.push(
          buildPngTextChunk(
            'workflow',
            '{"Software":"ComfyUI v0.4","campaign":"GENEVA_OOH_CONFIDENTIAL","GPSLatitude":"46.2044 N","GPSLongitude":"6.1432 E"}'
          )
        );
      } else {
        parts.push(
          buildPngTextChunk(
            'parameters',
            'Prompt: luxury obsidian chronograph on volcanic stone, dramatic rim light --v 7 --ar 16:9 Steps: 40, CFG scale: 6.5, Seed: 882194012, Model: Flux-Pro-Dev'
          )
        );
        parts.push(
          buildPngTextChunk(
            'workflow',
            '{"Software":"ComfyUI v0.3","client_draft":"CONFIDENTIAL_Q4_LAUNCH","GPSLatitude":"47.3769 N","GPSLongitude":"8.5417 E"}'
          )
        );
      }
    }
    parts.push(basePng.slice(offset, offset + totalLen));
    if (type === 'IEND') break;
    offset += totalLen;
  }

  return {
    name: label,
    bytes: concatUint8(parts),
    width: 960,
    height: 600,
  };
}
