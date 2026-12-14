const MAX_BYTES = 650000;
const MAX_EDGE = 3200;

export function isProofFile(file) {
  if (!file?.size || typeof file.name !== 'string') return false;
  return file.type
    ? ['image/jpeg', 'image/png', 'image/webp'].includes(file.type.toLowerCase())
    : /\.(jpe?g|png|webp)$/i.test(file.name);
}

export function httpsUrl(value, label) {
  const text = value.trim();
  if (!text) return '';
  let url;
  try {
    url = new URL(text);
  } catch {
    throw new Error('Enter a complete HTTPS URL for ' + label + '.');
  }
  if (!/^https:\/\//i.test(text) || url.protocol !== 'https:' || url.username || url.password || url.href.length > 2048) {
    throw new Error('Use an HTTPS URL without login details, up to 2,048 characters, for ' + label + '.');
  }
  return url.href;
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.referrerPolicy = 'no-referrer';
    const fail = () => {
      clearTimeout(timeout);
      image.onerror = image.onload = null;
      image.removeAttribute('src');
      reject(new Error('Could not open this image. Choose a valid file or a direct, accessible image URL.'));
    };
    const timeout = setTimeout(fail, 20000);
    image.onerror = fail;
    image.onload = () => {
      clearTimeout(timeout);
      if (image.naturalWidth && image.naturalHeight) resolve(image);
      else fail();
    };
    image.src = src;
  });
}

function proofName(filename) {
  return filename.replace(/\.(jpe?g|png|webp|avif|gif)$/i, '').trim().slice(0, 120) || 'Proof';
}

export async function linkedProof(value) {
  const url = httpsUrl(value, 'the image');
  if (!url) throw new Error('Enter a direct image URL.');
  await loadImage(url);
  const filename = new URL(url).pathname.split('/').pop();
  let name = filename;
  try { name = decodeURIComponent(filename); } catch { /* Keep a literal percent sign. */ }
  return { name: proofName(name), url };
}

// Only the encoded proof goes to Firestore. Retain neither the original nor a local object URL.
export async function uploadedProof(file) {
  if (!isProofFile(file)) {
    throw new Error('Choose a JPEG, PNG or WebP image.');
  }
  const src = URL.createObjectURL(file);
  const canvas = document.createElement('canvas');
  try {
    const image = await loadImage(src);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('This browser cannot prepare image previews.');
    const { naturalWidth: width, naturalHeight: height } = image;
    let scale = Math.min(1, MAX_EDGE / Math.max(width, height));
    for (let pass = 0; pass < 5; pass++) {
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      let blob;
      for (const quality of [0.94, 0.84, 0.76]) {
        blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', quality));
        if (!blob?.size || blob.type !== 'image/webp') {
          throw new Error('This browser cannot create WebP proofs. Use a direct image URL instead.');
        }
        if (blob.size <= MAX_BYTES) return { name: proofName(file.name), blob };
      }
      scale *= Math.min(0.85, Math.sqrt(MAX_BYTES / blob.size) * 0.96);
    }
    throw new Error('This proof is too large. Try a smaller image.');
  } finally {
    URL.revokeObjectURL(src);
    canvas.width = canvas.height = 0;
  }
}
