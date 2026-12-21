// ============================================================================
// FAJL: src/utils/v10CatalogUtils.js
// Centralni V10 katalog schema normalizer, Google Drive File ID parser,
// SKU generator & sigurni vault URL resolver za:
//   - Mockups (/standard-mockup -> v8_standard_mockups + v8_mockup_vault_links)
//   - Stock I (/stock -> v8_stock_paketi + v8_stock_vault_links)
//   - Stock II (/stock-2 -> v8_stock2_paketi + v8_stock_vault_links)
// ============================================================================

export const CATEGORY_META = {
  mockups: {
    category: 'mockups',
    route: '/standard-mockup',
    collection: 'v8_standard_mockups',
    vaultCollection: 'v8_mockup_vault_links',
    skuPrefix: 'V10-MCK',
    defaultResolutionSpecs: '150MP Master + 4K UHD',
    label: '150MP Commercial Mockups'
  },
  'stock-1': {
    category: 'stock-1',
    route: '/stock',
    collection: 'v8_stock_paketi',
    vaultCollection: 'v8_stock_vault_links',
    skuPrefix: 'V10-STK1',
    defaultResolutionSpecs: '150MP Master + 4K UHD + WebP',
    label: 'Stock Vault I'
  },
  'stock-2': {
    category: 'stock-2',
    route: '/stock-2',
    collection: 'v8_stock2_paketi',
    vaultCollection: 'v8_stock_vault_links',
    skuPrefix: 'V10-STK2',
    defaultResolutionSpecs: '150MP Master + 4K UHD + WebP',
    label: 'Stock Vault II'
  }
};

/**
 * Extracts Google Drive file/folder ID from any Drive share URL or raw file ID.
 */
export function extractDriveFileId(input) {
  const raw = String(input || '').trim();
  if (!raw) return '';

  // Matches /file/d/<ID>, /d/<ID>, /folders/<ID>
  const pathMatch = raw.match(/\/(?:file\/d|d|folders)\/([a-zA-Z0-9_-]{15,80})/i);
  if (pathMatch?.[1]) return pathMatch[1];

  // Matches ?id=<ID> or &id=<ID>
  const queryMatch = raw.match(/[?&]id=([a-zA-Z0-9_-]{15,80})/i);
  if (queryMatch?.[1]) return queryMatch[1];

  // Matches raw Google Drive file ID pasted directly
  if (/^[a-zA-Z0-9_-]{20,80}$/.test(raw) && !raw.includes('http')) {
    return raw;
  }

  return '';
}

/**
 * Normalizes a pasted Google Drive URL or raw Drive ID into a valid shareable URL.
 * Preserves non-Drive URLs (e.g. Storj, R2, Cloudflare) untouched.
 */
export function normalizeDriveZipLink(input) {
  const raw = String(input || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  const id = extractDriveFileId(raw);
  if (id) return `https://drive.google.com/file/d/${id}/view?usp=sharing`;
  return raw;
}

/**
 * Resolves a downloadable URL from a Firestore private vault document (supports zipLink, driveLink, or driveFileId).
 */
export function resolveVaultDownloadUrl(vaultDocData, fallbackUrl = '') {
  if (vaultDocData && typeof vaultDocData === 'object') {
    const direct = String(
      vaultDocData.zipLink ||
        vaultDocData.driveLink ||
        vaultDocData.downloadZipUrl ||
        vaultDocData.downloadUrl ||
        ''
    ).trim();
    if (direct) return normalizeDriveZipLink(direct);

    const fileId = String(vaultDocData.driveFileId || '').trim();
    if (fileId) return `https://drive.google.com/file/d/${fileId}/view?usp=sharing`;
  }
  return fallbackUrl ? normalizeDriveZipLink(fallbackUrl) : '';
}

/**
 * Generates a deterministic, clean B2B checkout SKU (or sanitizes an explicit SKU).
 */
export function buildCatalogSku({ category = 'stock-1', title = '', volume = '', volTitle = '', existingSku = '' } = {}) {
  const cleanExisting = String(existingSku || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (cleanExisting) return cleanExisting;

  const meta = CATEGORY_META[category] || CATEGORY_META['stock-1'];
  const slugify = (val, maxLen) =>
    String(val || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, maxLen);

  const titlePart = slugify(title, 18) || 'BUNDLE';
  const volPart = slugify(volTitle || volume, 10);
  return volPart ? `${meta.skuPrefix}-${titlePart}-${volPart}` : `${meta.skuPrefix}-${titlePart}`;
}

/**
 * Infers structured resolution specs string (e.g., "150MP Master + 4K UHD" or "150MP Master + 4K UHD + WebP").
 */
export function inferResolutionSpecs(category = 'stock-1', format = '', volume = '', customSpecs = '') {
  const explicit = String(customSpecs || '').trim();
  if (explicit) return explicit;

  const hay = `${format || ''} ${volume || ''}`.toUpperCase();
  if (hay.includes('OBSIDIAN') || hay.includes('21:9')) {
    return '150MP Master + 4K UHD (21:9 & 16:9) + WebP';
  }
  if (category === 'mockups') {
    return hay.includes('WEBP') ? '150MP Master + 4K UHD + WebP' : '150MP Master + 4K UHD';
  }
  return '150MP Master + 4K UHD + WebP';
}

/**
 * Extracts item count (integer) from explicit field, volume string, or format string.
 */
export function inferItemCount(volume = '', format = '', customCount = null, fallbackCount = 20) {
  const parsedCustom = parseInt(customCount, 10);
  if (!Number.isNaN(parsedCustom) && parsedCustom > 0) return parsedCustom;

  const hay = `${volume || ''} ${format || ''}`;
  const xMatch = hay.match(/(\d{1,3})\s*x\b/i);
  if (xMatch?.[1]) {
    const n = parseInt(xMatch[1], 10);
    if (n > 0) return n;
  }

  const filesMatch = hay.match(/(\d{1,3})\s*(?:files|renders|visuals|scenes|assets|images)/i);
  if (filesMatch?.[1]) {
    const n = parseInt(filesMatch[1], 10);
    if (n > 0) return n;
  }

  if (/EXECUTIVE PLAQUES/i.test(hay)) return 10;
  return fallbackCount;
}

export function getTimestampMs(dt) {
  if (!dt) return 0;
  if (typeof dt === 'number') return dt;
  if (typeof dt?.toMillis === 'function') return dt.toMillis();
  if (typeof dt?.seconds === 'number') return dt.seconds * 1000;
  const parsed = new Date(dt).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function sortPackagesByDateDesc(list = []) {
  return [...list].sort(
    (a, b) =>
      (getTimestampMs(b?.createdAt) || getTimestampMs(b?.updatedAt)) -
      (getTimestampMs(a?.createdAt) || getTimestampMs(a?.updatedAt))
  );
}

/**
 * Normalizes any Firestore package document (legacy or newly structured) for storefront & Hermes consumption.
 */
export function normalizeCatalogPackage(docData = {}, docId = '', sourceCol = '') {
  const category =
    docData.category ||
    (sourceCol === 'v8_standard_mockups'
      ? 'mockups'
      : sourceCol === 'v8_stock2_paketi'
      ? 'stock-2'
      : 'stock-1');
  const meta = CATEGORY_META[category] || CATEGORY_META['stock-1'];
  const title = String(docData.title || docData.nazivEn || meta.label).trim();
  const cena = docData.cena ?? (docData.price !== undefined ? String(docData.price) : category === 'mockups' ? '49.99' : '149.00');
  const numericPrice = parseFloat(cena);
  const priceStr = Number.isNaN(numericPrice) ? String(cena) : numericPrice.toFixed(2);
  const previewUrl = String(docData.previewUrl || docData.coverImage || '').trim();
  const description = String(docData.description || docData.opisEn || '').trim();
  const resolutionSpecs = inferResolutionSpecs(category, docData.format, docData.volume, docData.resolutionSpecs);
  const itemCount = inferItemCount(docData.volume, docData.format, docData.itemCount, 20);
  const sku = buildCatalogSku({
    category,
    title,
    volume: docData.volume,
    volTitle: docData.volTitle,
    existingSku: docData.sku
  });

  return {
    ...docData,
    id: docId || docData.id,
    _sourceCol: sourceCol || docData._sourceCol || meta.collection,
    title,
    nazivEn: docData.nazivEn || title,
    category,
    route: docData.route || meta.route,
    resolutionSpecs,
    itemCount,
    price: Number.isNaN(numericPrice) ? 0 : numericPrice,
    cena: priceStr,
    previewUrl,
    coverImage: previewUrl,
    description,
    opisEn: docData.opisEn || description,
    sku,
    vaultCollection: docData.vaultCollection || meta.vaultCollection,
    vaultDocId: docData.vaultDocId || docId || docData.id,
    createdAtMs: getTimestampMs(docData.createdAt),
    updatedAtMs: getTimestampMs(docData.updatedAt)
  };
}
