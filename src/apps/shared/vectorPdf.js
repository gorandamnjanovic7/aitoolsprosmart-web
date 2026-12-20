/**
 * Lightweight, zero-dependency, standards-compliant Vector PDF 1.4 builder
 * for V10 browser studios. Supports multi-page A4/Letter layouts, vector shapes,
 * typography (Helvetica / Times / Bold), word-wrapping, and embedded JPEG images
 * (PDF /DCTDecode XObjects) with zero server calls or Node polyfills.
 */

const CHAR_MAP = {
  'č': 'c', 'ć': 'c', 'ž': 'z', 'š': 's', 'đ': 'dj',
  'Č': 'C', 'Ć': 'C', 'Ž': 'Z', 'Š': 'S', 'Đ': 'Dj',
  'é': 'e', 'è': 'e', 'ê': 'e', 'ë': 'e', 'É': 'E', 'È': 'E', 'Ê': 'E', 'Ë': 'E',
  'à': 'a', 'â': 'a', 'ä': 'a', 'á': 'a', 'À': 'A', 'Á': 'A', 'Â': 'A', 'Ä': 'A',
  'î': 'i', 'ï': 'i', 'í': 'i', 'ì': 'i', 'Î': 'I', 'Ï': 'I', 'Í': 'I', 'Ì': 'I',
  'ô': 'o', 'ö': 'o', 'ó': 'o', 'ò': 'o', 'Ô': 'O', 'Ö': 'O', 'Ó': 'O', 'Ò': 'O',
  'û': 'u', 'ü': 'u', 'ú': 'u', 'ù': 'u', 'Û': 'U', 'Ü': 'U', 'Ú': 'U', 'Ù': 'U',
  'ñ': 'n', 'Ñ': 'N', 'ç': 'c', 'Ç': 'C', 'ß': 'ss', 'œ': 'oe', 'Œ': 'OE',
  '—': '-', '–': '-', '•': '*', '·': '-', '’': "'", '‘': "'", '“': '"', '”': '"',
  '★': '*', '☆': '*', '€': 'EUR ', '£': 'GBP ', '°': ' deg', '×': 'x', '©': '(c)', '™': '(TM)',
};

export function sanitizePdfText(str = '') {
  return String(str)
    .replace(/[^\x20-\x7E]/g, (ch) => CHAR_MAP[ch] ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function hexToRgb01(hex = '#000000') {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0');
  const n = parseInt(full.slice(0, 6), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255].map((v) => v.toFixed(3));
}

export function wrapText(text, maxChars) {
  const words = String(text || '').trim().split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    if (!w) continue;
    if ((line + ' ' + w).trim().length <= maxChars) {
      line = (line + ' ' + w).trim();
    } else {
      if (line) lines.push(line);
      line = w.length > maxChars ? w.slice(0, maxChars) : w;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

/**
 * Converts any image URL or dataURI into a clean JPEG byte array + dimensions
 * ready for embedding as a PDF /DCTDecode image XObject.
 */
export async function imageUrlToPdfJpeg(src, maxW = 720, maxH = 540, quality = 0.84, bgHex = '#ffffff') {
  if (!src) return null;
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      if (/^https?:\/\//i.test(src)) {
        el.crossOrigin = 'anonymous';
      }
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = src;
    });
    const natW = img.naturalWidth || img.width || maxW;
    const natH = img.naturalHeight || img.height || maxH;
    const ratio = Math.min(maxW / natW, maxH / natH, 1);
    const w = Math.max(16, Math.round(natW * ratio));
    const h = Math.max(16, Math.round(natH * ratio));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bgHex || '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    const base64 = dataUrl.split(',')[1];
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return { bytes, width: w, height: h };
  } catch {
    return null;
  }
}

export class VectorPdfBuilder {
  constructor({ width = 595.28, height = 841.89, bgHex = '#ffffff' } = {}) {
    this.width = width;
    this.height = height;
    this.bgHex = bgHex;
    this.pages = [];
    this.images = [];
    this.addPage(bgHex);
  }

  addPage(bgHex = this.bgHex) {
    const ops = [];
    if (bgHex) {
      const [r, g, b] = hexToRgb01(bgHex);
      ops.push(`${r} ${g} ${b} rg 0 0 ${this.width.toFixed(2)} ${this.height.toFixed(2)} re f`);
    }
    this.pages.push({ ops, imgRefs: new Set() });
    return this.pages.length - 1;
  }

  get current() {
    return this.pages[this.pages.length - 1];
  }

  // Top-down Y helper (converts top-left y into PDF bottom-left y)
  pdfY(topY) {
    return this.height - topY;
  }

  rect(x, topY, w, h, { fill, stroke, lineWidth = 1 } = {}) {
    const y = this.height - topY - h;
    const ops = [];
    if (fill) {
      const [r, g, b] = hexToRgb01(fill);
      ops.push(`${r} ${g} ${b} rg`);
    }
    if (stroke) {
      const [r, g, b] = hexToRgb01(stroke);
      ops.push(`${lineWidth.toFixed(2)} w ${r} ${g} ${b} RG`);
    }
    const mode = fill && stroke ? 'B' : fill ? 'f' : 'S';
    ops.push(`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re ${mode}`);
    this.current.ops.push(ops.join(' '));
  }

  line(x1, topY1, x2, topY2, { stroke = '#cccccc', lineWidth = 0.75 } = {}) {
    const [r, g, b] = hexToRgb01(stroke);
    this.current.ops.push(
      `${lineWidth.toFixed(2)} w ${r} ${g} ${b} RG ${x1.toFixed(2)} ${this.pdfY(topY1).toFixed(2)} m ${x2.toFixed(2)} ${this.pdfY(topY2).toFixed(2)} l S`
    );
  }

  text(str, x, topY, { size = 11, font = 'F1', color = '#111111', align = 'left', maxWidth = 0 } = {}) {
    const safe = sanitizePdfText(str);
    if (!safe) return;
    const [r, g, b] = hexToRgb01(color);
    let drawX = x;
    if (align === 'right' || align === 'center') {
      const estW = safe.length * size * 0.52;
      if (align === 'right') drawX = x - estW;
      if (align === 'center') drawX = x - estW / 2;
    }
    const y = this.height - topY;
    this.current.ops.push(
      `BT /${font} ${size.toFixed(1)} Tf ${r} ${g} ${b} rg 1 0 0 1 ${drawX.toFixed(2)} ${y.toFixed(2)} Tm (${safe}) Tj ET`
    );
    return maxWidth;
  }

  paragraph(str, x, topY, { size = 10, leading = 14, maxChars = 76, font = 'F1', color = '#333333' } = {}) {
    const lines = wrapText(str, maxChars);
    let y = topY;
    for (const ln of lines) {
      this.text(ln, x, y, { size, font, color });
      y += leading;
    }
    return y;
  }

  addJpegImage(jpegObj, x, topY, w, h) {
    if (!jpegObj?.bytes) return;
    const idx = this.images.length;
    const name = `Im${idx + 1}`;
    this.images.push({ name, ...jpegObj });
    this.current.imgRefs.add(name);
    const y = this.height - topY - h;
    this.current.ops.push(
      `q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /${name} Do Q`
    );
  }

  buildBlob() {
    const enc = new TextEncoder();
    const chunks = [];
    let offset = 0;
    const offsets = [0];

    const pushStr = (s) => {
      const b = enc.encode(s);
      chunks.push(b);
      offset += b.length;
    };
    const pushBytes = (b) => {
      chunks.push(b);
      offset += b.length;
    };

    pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

    // Object numbering:
    // 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold, 5: F3 Times-Roman, 6: F4 Times-Bold
    const startObj = (num) => {
      offsets[num] = offset;
      pushStr(`${num} 0 obj\n`);
    };
    const endObj = () => pushStr('\nendobj\n');

    const imgObjNums = {};
    let nextObjNum = 7;
    for (const img of this.images) {
      imgObjNums[img.name] = nextObjNum++;
    }

    const pageObjNums = [];
    const contentObjNums = [];
    for (let i = 0; i < this.pages.length; i++) {
      pageObjNums.push(nextObjNum++);
      contentObjNums.push(nextObjNum++);
    }

    // 1: Catalog
    startObj(1);
    pushStr('<< /Type /Catalog /Pages 2 0 R >>');
    endObj();

    // 2: Pages
    startObj(2);
    pushStr(`<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pageObjNums.length} >>`);
    endObj();

    // Fonts
    const fonts = [
      [3, 'Helvetica'],
      [4, 'Helvetica-Bold'],
      [5, 'Times-Roman'],
      [6, 'Times-Bold'],
    ];
    for (const [num, base] of fonts) {
      startObj(num);
      pushStr(`<< /Type /Font /Subtype /Type1 /BaseFont /${base} /Encoding /WinAnsiEncoding >>`);
      endObj();
    }

    // Image XObjects
    for (const img of this.images) {
      startObj(imgObjNums[img.name]);
      pushStr(
        `<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.bytes.length} >>\nstream\n`
      );
      pushBytes(img.bytes);
      pushStr('\nendstream');
      endObj();
    }

    // Pages + Content streams
    this.pages.forEach((page, idx) => {
      const pNum = pageObjNums[idx];
      const cNum = contentObjNums[idx];
      const xobjs = [...page.imgRefs].map((name) => `/${name} ${imgObjNums[name]} 0 R`).join(' ');
      const xobjDict = xobjs ? `/XObject << ${xobjs} >>` : '';

      startObj(pNum);
      pushStr(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${this.width.toFixed(2)} ${this.height.toFixed(2)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R /F4 6 0 R >> ${xobjDict} >> /Contents ${cNum} 0 R >>`
      );
      endObj();

      const streamStr = page.ops.join('\n');
      const streamBytes = enc.encode(streamStr);
      startObj(cNum);
      pushStr(`<< /Length ${streamBytes.length} >>\nstream\n`);
      pushBytes(streamBytes);
      pushStr('\nendstream');
      endObj();
    });

    const xrefStart = offset;
    pushStr(`xref\n0 ${nextObjNum}\n0000000000 65535 f \n`);
    for (let i = 1; i < nextObjNum; i++) {
      pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
    }
    pushStr(`trailer\n<< /Size ${nextObjNum} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);

    return new Blob(chunks, { type: 'application/pdf' });
  }
}

export function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
