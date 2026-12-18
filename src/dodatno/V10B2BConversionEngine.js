// ============================================================================
// FAJL: src/dodatno/V10B2BConversionEngine.js
// NAMENA: Centralni B2B Enterprise Conversion Engine:
//   1. B2B Pro-Forma Quote Snapshot (Firestore `v10_b2b_quotes`) + Vector PDF
//   2. Exclusive Market Buyout ($1,290) + Store Retirement (`v10_exclusive_buyouts`)
//   3. Smart Contextual 1-Click VIP Cross-Sell (+$99) Matcher + Drive Delivery
//   4. Personalized IP-Safe & Legal Clearance Certificate (`v10_clearance_certificates`)
// ============================================================================
import { db } from '../firebase';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { VectorPdfBuilder, triggerDownload } from '../apps/shared/vectorPdf';

export const EXCLUSIVE_BUYOUT_PRICE = '1290.00';
export const EXCLUSIVE_BUYOUT_NUMERIC = 1290;
export const VIP_CROSS_SELL_PRICE = 99;
export const QUOTE_VALIDITY_DAYS = 14;
export const B2B_CONTACT_EMAIL = 'info@aitoolsprosmart.com';
export const SITE_ORIGIN = 'https://aitoolsprosmart.com';

// Verified Google Drive Delivery Archives for Smart VIP +$99 Cross-Sell Add-Ons
const CROSS_SELL_CATALOG = {
  restaurant_60fps: {
    id: 'v10_addon_restaurant_60fps',
    vaultId: 'v10-addon-restaurant-60fps',
    badge: 'VIP HOSPITALITY BUNDLE BUMP (+$99)',
    title: '60FPS Luxury Restaurant Portal React Template (Villa Verde Light-Luxury)',
    shortTitle: '60FPS Luxury Restaurant Portal Template',
    regularPrice: 490,
    price: VIP_CROSS_SELL_PRICE,
    description:
      'Add our turnkey 60FPS Sunlit Luxury Restaurant Portal (React/Vite source + static dist/ + aerial hero + white-label license) for just $99 instead of $490.',
    route: '/ui-ux/showcases#restaurant-collection-10',
    zipLink: 'https://drive.google.com/file/d/1m8mRsM3MPyiXlLq13uZPX1EquDLNmigi/view?usp=sharing'
  },
  uiux_luxury_watch: {
    id: 'v10_addon_uiux_watches',
    vaultId: 'v10-60fps-watches',
    badge: 'VIP LUXURY UI/UX KIT BUMP (+$99)',
    title: 'Matching Swiss Horology & Luxury Product UI/UX Landing Kit (/ui-ux/vault)',
    shortTitle: 'Luxury Horology UI/UX & Landing Page Kit',
    regularPrice: 349,
    price: VIP_CROSS_SELL_PRICE,
    description:
      'Pair your luxury visuals with our production React + Master PSD Horology & Product Landing Page Kit from /ui-ux/vault for $99 (regular $349).',
    route: '/ui-ux/vault',
    zipLink: 'https://drive.google.com/file/d/1qGDVYwVbE8WaMuMtzoPakFknC9Do3bXs/view?usp=sharing'
  },
  uiux_luxury_villas: {
    id: 'v10_addon_uiux_villas',
    vaultId: 'v10-60fps-villas',
    badge: 'VIP ARCHITECTURAL UI/UX KIT BUMP (+$99)',
    title: 'Matching Architectural & Real Estate UI/UX Design Kit (/ui-ux/vault)',
    shortTitle: 'Architectural & Real Estate UI/UX Kit',
    regularPrice: 349,
    price: VIP_CROSS_SELL_PRICE,
    description:
      'Add a turnkey Architectural & Luxury Estate Landing Page Kit (React/Tailwind + layered Master PSD) from /ui-ux/vault for $99 instead of $349.',
    route: '/ui-ux/vault',
    zipLink: 'https://drive.google.com/file/d/1QZwMYGBriviDZxdo9BQ80Gc75KFT4Jy4/view?usp=sharing'
  },
  uiux_luxury_yachts: {
    id: 'v10_addon_uiux_yachts',
    vaultId: 'v10-60fps-superyachts-fleet',
    badge: 'VIP CHARTER UI/UX KIT BUMP (+$99)',
    title: 'Matching Yachting & Private Charter UI/UX Design Kit (/ui-ux/vault)',
    shortTitle: 'Superyacht & Charter UI/UX Landing Kit',
    regularPrice: 349,
    price: VIP_CROSS_SELL_PRICE,
    description:
      'Upgrade your visuals with our matching Marine & Private Charter UI/UX Design & Landing Page Kit from /ui-ux/vault for $99 (regular $349).',
    route: '/ui-ux/vault',
    zipLink: 'https://drive.google.com/file/d/1zPRl9GFZ42VEDUimdIxlv49tIhjmQS1r/view?usp=sharing'
  },
  uiux_luxury_jewelry: {
    id: 'v10_addon_uiux_jewelry',
    vaultId: 'v10-60fps-jewelry',
    badge: 'VIP LUXURY UI/UX KIT BUMP (+$99)',
    title: 'Matching Luxury Brand UI/UX Design & Landing Page Kit (/ui-ux/vault)',
    shortTitle: 'Luxury Brand UI/UX & Landing Page Kit',
    regularPrice: 349,
    price: VIP_CROSS_SELL_PRICE,
    description:
      'Deploy your 150MP visuals straight into a matching white-label Luxury UI/UX Design & Landing Page Kit from /ui-ux/vault for $99 (regular $349).',
    route: '/ui-ux/vault',
    zipLink: 'https://drive.google.com/file/d/1mx4JyhuccfJvBlfUQiPY0zowGxzBBE5W/view?usp=sharing'
  },
  ai_workflow_pack: {
    id: 'v10_addon_ai_workflow_pack',
    vaultId: 'v10-addon-ai-workflow-pack',
    badge: 'VIP AI WORKFLOW BUMP (+$99)',
    title: 'V10 AI Workflow Agent & Commercial Prompt Engineering Pack',
    shortTitle: 'V10 AI Workflow Agent & Prompt Pack',
    regularPrice: 390,
    price: VIP_CROSS_SELL_PRICE,
    description:
      'Add our turnkey V10 AI Workflow Agent templates (n8n JSON + Commercial 150MP Prompt Pack + White-Label Agency Playbook) for just $99 instead of $390.',
    route: '/ai-agents',
    zipLink: 'https://drive.google.com/file/d/1uNWQBFyzwzF7FnKnt6s_H3b_iUajJJ41/view?usp=sharing'
  }
};

// ============================================================================
// 1. SMART CONTEXTUAL VIP CROSS-SELL MATCHER (+$99)
// ============================================================================
export function resolveSmartCrossSellOffer({
  productName = '',
  scenes = [],
  category = '',
  storeSection = '',
  selectedProjects = [],
  route = ''
} = {}) {
  const sceneBlob = (Array.isArray(scenes) ? scenes : [])
    .map((s) => `${s.storeSection || ''} ${s.paketTitle || ''} ${s.volTitle || ''} ${s.slotLabel || ''}`)
    .join(' ');
  const projBlob = (Array.isArray(selectedProjects) ? selectedProjects : [])
    .map((p) => `${p.title || ''} ${p.category || ''}`)
    .join(' ');
  const haystack = `${productName} ${category} ${storeSection} ${route} ${sceneBlob} ${projBlob}`.toLowerCase();

  // 1. Gastronomy / Culinary / Hospitality -> 60FPS Luxury Restaurant Portal React Template
  if (
    /gastronom|culinar|food|hrana|michelin|restaur|restoran|hotel|hospitalit|dining|bistro|chef|wine|winer|cocktail|coffee|espresso|dessert|bakery|beverage|bar\b|kitchen|menu/.test(
      haystack
    )
  ) {
    return CROSS_SELL_CATALOG.restaurant_60fps;
  }

  // 2. Tech / SaaS / UI-UX Kits / AI / Apps -> V10 AI Workflow Agent / Commercial Prompt Pack
  if (
    (Array.isArray(selectedProjects) && selectedProjects.length > 0) ||
    /\/ui-ux|ui\/ux|ui-ux|saas|tech|software|obsidian|prompt|ai.?agent|hermes|app\b|apps|dashboard|fintech|crypto|digital.?product|react.?kit|60fps.?portal|showcase|website.?kit|master.?vault/.test(
      haystack
    )
  ) {
    return CROSS_SELL_CATALOG.ai_workflow_pack;
  }

  // 3. Watches / Yachts / Aviation / Real Estate / Mockups / Luxury Products -> Matching UI/UX Kit
  if (/watch|horolog|chronograph|tourbillon|satovi|timepiece/.test(haystack)) {
    return CROSS_SELL_CATALOG.uiux_luxury_watch;
  }
  if (/yacht|superyacht|maritime|jet|aviat|charter|ocean|okean/.test(haystack)) {
    return CROSS_SELL_CATALOG.uiux_luxury_yachts;
  }
  if (/real.?estate|villa|vile|penthouse|architect|interior|billboard|wall|plaque|mockup|signage|ooh/.test(haystack)) {
    return CROSS_SELL_CATALOG.uiux_luxury_villas;
  }

  // Default for Jewelry, Fashion, Stock Vault I & II Luxury Visuals
  return CROSS_SELL_CATALOG.uiux_luxury_jewelry;
}

export async function resolveCrossSellDownloadUrl(crossSellOffer) {
  if (!crossSellOffer) return null;
  if (crossSellOffer.vaultId) {
    try {
      const snap = await getDoc(doc(db, 'v8_stock_vault_links', crossSellOffer.vaultId));
      if (snap.exists() && snap.data()?.zipLink) {
        return snap.data().zipLink;
      }
    } catch {
      // fallback to verified direct link below
    }
  }
  return crossSellOffer.zipLink || null;
}

// ============================================================================
// 2. UNIQUE CODE GENERATORS (`V10-MIX-XXXX`, `V10-QT-XXXX`, `V10-CERT-XXXX`)
// ============================================================================
const randHex4 = () =>
  Math.floor(0x1000 + Math.random() * 0xefff)
    .toString(16)
    .toUpperCase();

export function generateQuoteCode(isMix = false, existingMixCode = '') {
  if (isMix && /^V10-MIX-[A-Z0-9]{4,}$/i.test(String(existingMixCode || '').trim())) {
    return String(existingMixCode).trim().toUpperCase();
  }
  return isMix ? `V10-MIX-${randHex4()}` : `V10-QT-${randHex4()}`;
}

export function generateCertificateId() {
  return `V10-CERT-${randHex4()}`;
}

export function getLicenseTierDisplayName(tier = 'standard') {
  const t = String(tier || 'standard').toLowerCase();
  if (t === 'buyout' || t === 'exclusive') {
    return 'Exclusive Full Market Buyout — Retired From Store';
  }
  if (t === 'whitelabel') {
    return 'Non-Exclusive Agency White-Label & Source License';
  }
  if (t === 'enterprise') {
    return 'Global Enterprise Commercial License';
  }
  return 'Standard Commercial License';
}

// ============================================================================
// 3. FIRESTORE QUOTE SNAPSHOT (`v10_b2b_quotes`) — VALID 14 DAYS
// ============================================================================
export async function saveB2BQuoteSnapshot({
  quoteCode,
  isMix = false,
  paketId = '',
  productName = '',
  items = [],
  licenseTier = 'enterprise',
  basePrice = 0,
  crossSellOffer = null,
  totalPrice = 0,
  buyerCompany = '',
  billingAddress = '',
  country = '',
  vatId = '',
  contactName = '',
  contactEmail = '',
  sourceRoute = '',
  previewUrl = '/v8-secure-blue.webp'
}) {
  const finalCode = quoteCode || generateQuoteCode(isMix);
  const now = new Date();
  const expires = new Date(now.getTime() + QUOTE_VALIDITY_DAYS * 24 * 60 * 60 * 1000);
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : SITE_ORIGIN;
  const shareUrl = `${SITE_ORIGIN}/?quote=${encodeURIComponent(finalCode)}`;
  const localShareUrl = `${origin}/?quote=${encodeURIComponent(finalCode)}`;

  const cleanItems = (Array.isArray(items) ? items : []).map((it, idx) => ({
    order: idx + 1,
    uid: it.uid || it.id || `item_${idx + 1}`,
    paketId: it.paketId || it.id || paketId || '',
    paketTitle: it.paketTitle || it.title || it.nazivEn || productName || 'V10 Commercial Asset',
    storeSection: it.storeSection || it.category || 'V10 VAULT',
    volTitle: it.volTitle || it.volume || '',
    slotLabel: it.slotLabel || `#${idx + 1}`,
    specs: it.specs || '150MP Ultra Print Master + 4K UHD (Embedded sRGB ICC)',
    imageUrl: it.imageUrl || it.previewUrl || previewUrl || ''
  }));

  const record = {
    quoteCode: finalCode,
    quoteType: isMix ? 'CUSTOM_MIX' : 'BUNDLE_ORDER',
    paketId: paketId || (isMix ? `v10_custom_mix_${finalCode.toLowerCase()}` : ''),
    productName:
      productName ||
      (isMix
        ? `Custom ${cleanItems.length || 20}-Scene 150MP Mix Vault [${finalCode}]`
        : 'Visionary Factory V10 Commercial Bundle'),
    items: cleanItems,
    itemCount: cleanItems.length || 1,
    licenseTier: String(licenseTier || 'standard').toLowerCase(),
    licenseTierLabel: getLicenseTierDisplayName(licenseTier),
    basePrice: Number(basePrice || 0).toFixed(2),
    crossSellOffer: crossSellOffer
      ? {
          id: crossSellOffer.id,
          vaultId: crossSellOffer.vaultId || '',
          title: crossSellOffer.title,
          shortTitle: crossSellOffer.shortTitle || crossSellOffer.title,
          price: Number(crossSellOffer.price || VIP_CROSS_SELL_PRICE).toFixed(2),
          regularPrice: Number(crossSellOffer.regularPrice || 349).toFixed(2),
          zipLink: crossSellOffer.zipLink || '',
          route: crossSellOffer.route || ''
        }
      : null,
    totalPrice: Number(totalPrice || basePrice || 0).toFixed(2),
    buyerCompany: (buyerCompany || '').trim() || 'Corporate Client',
    billingAddress: (billingAddress || '').trim(),
    country: (country || '').trim(),
    vatId: (vatId || '').trim(),
    contactName: (contactName || '').trim(),
    contactEmail: (contactEmail || '').trim().toLowerCase(),
    sourceRoute: sourceRoute || (typeof window !== 'undefined' ? window.location.pathname : '/stock'),
    previewUrl: previewUrl || cleanItems[0]?.imageUrl || '/v8-secure-blue.webp',
    issuedAtISO: now.toISOString(),
    expiresAtISO: expires.toISOString(),
    validDays: QUOTE_VALIDITY_DAYS,
    shareUrl,
    status: 'OPEN'
  };

  try {
    await setDoc(doc(db, 'v10_b2b_quotes', finalCode), {
      ...record,
      createdAt: serverTimestamp()
    });
  } catch (err) {
    console.warn('Firestore v10_b2b_quotes save warning:', err);
  }

  return { quoteCode: finalCode, shareUrl, localShareUrl, quoteRecord: record };
}

export async function loadB2BQuoteByCode(rawCode = '') {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) return { ok: false, error: 'Please enter a valid Quote Code (e.g. V10-MIX-A1B2).' };
  try {
    const snap = await getDoc(doc(db, 'v10_b2b_quotes', code));
    if (!snap.exists()) {
      return { ok: false, error: `Quote code "${code}" was not found. Double-check the reference code.` };
    }
    const data = snap.data();
    const expired = data.expiresAtISO ? Date.now() > Date.parse(data.expiresAtISO) : false;
    return { ok: true, quote: { ...data, quoteCode: code }, expired };
  } catch (err) {
    console.error('Error loading quote:', err);
    return { ok: false, error: 'Could not retrieve saved quote from Firestore.' };
  }
}

// ============================================================================
// 4. EXCLUSIVE MARKET BUYOUT RETIREMENT (`v10_exclusive_buyouts`)
// ============================================================================
export async function recordExclusiveBuyoutRetirement({
  paketId = '',
  assetIds = [],
  productName = '',
  buyerEmail = '',
  buyerCompany = '',
  orderId = '',
  certificateId = '',
  sourceCollection = ''
}) {
  const normalizedIds = Array.from(
    new Set(
      [paketId, ...(Array.isArray(assetIds) ? assetIds : [])]
        .map((x) => String(x || '').trim())
        .filter(Boolean)
    )
  );
  if (normalizedIds.length === 0) return null;

  const docId = (paketId || normalizedIds[0] || `buyout_${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '_');
  const payload = {
    buyoutId: docId,
    paketId: paketId || normalizedIds[0],
    assetIds: normalizedIds,
    productName: productName || 'Exclusive Market Buyout Asset',
    buyerEmail: String(buyerEmail || '').trim().toLowerCase(),
    buyerCompany: String(buyerCompany || '').trim(),
    orderId: String(orderId || '').trim(),
    certificateId: String(certificateId || '').trim(),
    pricePaid: EXCLUSIVE_BUYOUT_PRICE,
    retired: true,
    retiredAtISO: new Date().toISOString(),
    retiredAt: serverTimestamp()
  };

  try {
    await setDoc(doc(db, 'v10_exclusive_buyouts', docId), payload, { merge: true });
  } catch (err) {
    console.warn('Firestore v10_exclusive_buyouts write warning:', err);
  }

  // Also attempt to stamp `retired: true` directly on catalog collection doc if rules permit
  const candidateCols = sourceCollection
    ? [sourceCollection]
    : ['v8_stock_paketi', 'v8_stock2_paketi', 'v8_standard_mockups'];

  if (paketId && !paketId.startsWith('v10_custom_mix_') && !paketId.startsWith('v10_pitch_')) {
    for (const colName of candidateCols) {
      try {
        await updateDoc(doc(db, colName, paketId), {
          retired: true,
          retiredByOrderId: orderId || docId,
          retiredAt: serverTimestamp()
        });
        break;
      } catch {
        // Non-admin clients may not have write access to catalog docs; `v10_exclusive_buyouts` is source of truth
      }
    }
  }

  return payload;
}

export function subscribeRetiredAssetIds(callback) {
  try {
    return onSnapshot(
      collection(db, 'v10_exclusive_buyouts'),
      (snap) => {
        const retiredSet = new Set();
        snap.docs.forEach((d) => {
          const data = d.data() || {};
          if (data.retired === false) return;
          if (d.id) retiredSet.add(d.id);
          if (data.paketId) retiredSet.add(String(data.paketId));
          if (Array.isArray(data.assetIds)) {
            data.assetIds.forEach((aid) => {
              if (aid) retiredSet.add(String(aid));
            });
          }
        });
        callback(retiredSet);
      },
      (err) => {
        console.warn('Retired buyouts listener warning:', err);
      }
    );
  } catch {
    return () => {};
  }
}

export function isAssetRetired(assetOrId, retiredSet) {
  if (!assetOrId) return false;
  if (typeof assetOrId === 'object') {
    if (assetOrId.retired === true) return true;
    const id = String(assetOrId.id || assetOrId.paketId || assetOrId.uid || '');
    return Boolean(id && retiredSet && retiredSet.has(id));
  }
  return Boolean(retiredSet && retiredSet.has(String(assetOrId)));
}

// ============================================================================
// 5. POST-PURCHASE IP-SAFE CLEARANCE CERTIFICATE RECORD (`v10_clearance_certificates`)
// ============================================================================
export async function issueClearanceCertificateRecord({
  buyerName = '',
  buyerCompany = '',
  buyerEmail = '',
  productName = '',
  paketId = '',
  assetIds = [],
  licenseTier = 'standard',
  orderId = '',
  quoteCode = '',
  crossSellOffer = null
}) {
  const certificateId = generateCertificateId();
  const issuedAtUTC = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
  const normalizedAssetIds = Array.from(
    new Set(
      [
        paketId,
        ...(Array.isArray(assetIds) ? assetIds : []),
        crossSellOffer?.id || null
      ]
        .map((x) => String(x || '').trim())
        .filter(Boolean)
    )
  );

  const record = {
    certificateId,
    issuedAtUTC,
    buyerName: (buyerName || '').trim() || 'Authorized Commercial Licensee',
    buyerCompany: (buyerCompany || '').trim(),
    buyerEmail: String(buyerEmail || '').trim().toLowerCase() || 'verified-client@aitoolsprosmart.com',
    productName: productName || 'Visionary Factory V10 Commercial Asset',
    paketId: paketId || '',
    assetIds: normalizedAssetIds.length ? normalizedAssetIds : ['V10-MASTER-ASSET'],
    licenseTier: String(licenseTier || 'standard').toLowerCase(),
    licenseTierLabel: getLicenseTierDisplayName(licenseTier),
    orderId: String(orderId || '').trim() || certificateId,
    quoteCode: String(quoteCode || '').trim(),
    crossSellTitle: crossSellOffer?.title || '',
    cleanlinessGuarantees: [
      'Zero embedded text, captions, or typography artifacts',
      'Zero watermarks, overlays, or third-party attribution stamps',
      'Zero third-party logos, emblems, or trademarked brand markings',
      'Commercial advertising, digital, OOH & print clearance (150MP & 4K UHD, sRGB ICC)'
    ]
  };

  try {
    await setDoc(doc(db, 'v10_clearance_certificates', certificateId), {
      ...record,
      createdAt: serverTimestamp()
    });
  } catch (err) {
    console.warn('Firestore v10_clearance_certificates write warning:', err);
  }

  return record;
}

// ============================================================================
// 6. EXECUTIVE VECTOR PDF GENERATOR #1: OFFICIAL B2B PRO-FORMA QUOTE PDF
// ============================================================================
export function generateB2BProFormaQuotePdf(quote = {}) {
  const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#ffffff' });

  const quoteCode = quote.quoteCode || 'V10-QT-0001';
  const issuedDate = quote.issuedAtISO
    ? new Date(quote.issuedAtISO).toUTCString().slice(0, 25) + ' UTC'
    : new Date().toUTCString().slice(0, 25) + ' UTC';
  const validUntil = quote.expiresAtISO
    ? new Date(quote.expiresAtISO).toISOString().slice(0, 10)
    : new Date(Date.now() + QUOTE_VALIDITY_DAYS * 86400000).toISOString().slice(0, 10);
  const shareUrl = quote.shareUrl || `${SITE_ORIGIN}/?quote=${encodeURIComponent(quoteCode)}`;

  const tier = String(quote.licenseTier || 'standard').toLowerCase();
  const tierLabel = getLicenseTierDisplayName(tier);
  const basePrice = Number(quote.basePrice || quote.totalPrice || 0);
  const crossSell = quote.crossSellOffer || null;
  const crossSellPrice = crossSell ? Number(crossSell.price || VIP_CROSS_SELL_PRICE) : 0;
  const totalPrice = Number(quote.totalPrice || basePrice + crossSellPrice);

  // Luxury Obsidian Header Banner
  pdf.rect(0, 0, 595.28, 108, { fill: '#0B111E' });
  pdf.rect(0, 108, 595.28, 4, { fill: '#C5A059' });

  pdf.text('VISIONARY FACTORY V10', 40, 34, { size: 9, font: 'F2', color: '#C5A059' });
  pdf.text('OFFICIAL B2B PRO-FORMA QUOTE', 40, 58, { size: 20, font: 'F2', color: '#FFFFFF' });
  pdf.text('aitoolsprosmart.com  |  B2B Corporate Desk: info@aitoolsprosmart.com', 40, 78, {
    size: 8.5,
    font: 'F1',
    color: '#CBD5E1'
  });

  // Right Quote Meta Box inside Header
  pdf.rect(395, 20, 162, 70, { fill: '#152036', stroke: '#C5A059', lineWidth: 0.8 });
  pdf.text('QUOTE REFERENCE CODE', 406, 36, { size: 7.5, font: 'F2', color: '#C5A059' });
  pdf.text(quoteCode, 406, 54, { size: 14, font: 'F2', color: '#F3E5AB' });
  pdf.text(`Valid Until: ${validUntil} (14 Days)`, 406, 70, { size: 8, font: 'F1', color: '#E2E8F0' });
  pdf.text('Currency: USD ($)', 406, 82, { size: 8, font: 'F1', color: '#94A3B8' });

  // Issuer & Buyer Details Row
  let y = 132;
  pdf.rect(40, y, 250, 96, { fill: '#F8FAFC', stroke: '#CBD5E1', lineWidth: 0.6 });
  pdf.rect(305, y, 250, 96, { fill: '#F8FAFC', stroke: '#CBD5E1', lineWidth: 0.6 });

  pdf.text('ISSUER / LICENSOR', 52, y + 18, { size: 8, font: 'F2', color: '#64748B' });
  pdf.text('Visionary Factory V10 (Goran Damnjanovic)', 52, y + 34, { size: 10, font: 'F2', color: '#0F172A' });
  pdf.text('Platform: https://aitoolsprosmart.com', 52, y + 48, { size: 8.5, font: 'F1', color: '#334155' });
  pdf.text('Corporate Billing: info@aitoolsprosmart.com', 52, y + 61, { size: 8.5, font: 'F1', color: '#334155' });
  pdf.text(`Issued: ${issuedDate}`, 52, y + 74, { size: 8, font: 'F1', color: '#64748B' });
  pdf.text('Status: PRO-FORMA QUOTE (UNPAID)', 52, y + 86, { size: 8, font: 'F2', color: '#B45309' });

  pdf.text('PREPARED FOR (BUYER / LICENSEE)', 317, y + 18, { size: 8, font: 'F2', color: '#64748B' });
  pdf.text((quote.buyerCompany || 'Corporate Client').slice(0, 40), 317, y + 34, {
    size: 10,
    font: 'F2',
    color: '#0F172A'
  });
  const addrLine = [quote.billingAddress, quote.country].filter(Boolean).join(', ') || 'International B2B Client';
  pdf.text(addrLine.slice(0, 44), 317, y + 48, { size: 8.5, font: 'F1', color: '#334155' });
  pdf.text(`VAT / Tax ID: ${quote.vatId || 'N/A (Provided on Invoice)'}`, 317, y + 61, {
    size: 8.5,
    font: 'F2',
    color: '#0F172A'
  });
  pdf.text(`Attention: ${quote.contactName || 'Finance / Procurement Desk'}`, 317, y + 74, {
    size: 8.5,
    font: 'F1',
    color: '#334155'
  });
  pdf.text(`Email: ${quote.contactEmail || 'procurement@company.com'}`, 317, y + 86, {
    size: 8.5,
    font: 'F1',
    color: '#334155'
  });

  // License Tier Highlight Strip
  y = 244;
  const tierFill = tier === 'buyout' ? '#FEF3C7' : '#EFF6FF';
  const tierStroke = tier === 'buyout' ? '#D97706' : '#3B82F6';
  const tierTextColor = tier === 'buyout' ? '#92400E' : '#1E3A8A';
  pdf.rect(40, y, 515, 34, { fill: tierFill, stroke: tierStroke, lineWidth: 0.8 });
  pdf.text(`ACTIVE LICENSE SCOPE:  ${tierLabel.toUpperCase()}`, 52, y + 15, {
    size: 9,
    font: 'F2',
    color: tierTextColor
  });
  const specSummary =
    tier === 'buyout'
      ? '150MP Ultra Print Master + 4K UHD (sRGB ICC)  |  Immediate Public Store Retirement & Market Exclusivity'
      : tier === 'enterprise'
      ? '150MP Ultra Print Master + 4K UHD (sRGB ICC)  |  Unlimited Multi-Client, OOH Billboard & Broadcast TV Rights'
      : '150MP Ultra Print Master + 4K UHD (sRGB ICC)  |  Single-Client Perpetual Commercial Rights (Print up to 5K)';
  pdf.text(specSummary, 52, y + 27, { size: 7.8, font: 'F1', color: '#334155' });

  // Itemized Table Header
  y = 294;
  pdf.rect(40, y, 515, 24, { fill: '#0F172A' });
  pdf.text('ITEMIZED COMMERCIAL ASSETS & TECHNICAL SPECS', 50, y + 15, { size: 8.5, font: 'F2', color: '#FFFFFF' });
  pdf.text('QTY', 420, y + 15, { size: 8.5, font: 'F2', color: '#FFFFFF' });
  pdf.text('AMOUNT (USD)', 544, y + 15, { size: 8.5, font: 'F2', color: '#FFFFFF', align: 'right' });

  y += 38;
  // Primary Package Line
  pdf.text(`1. ${(quote.productName || 'Visionary Factory V10 Package').slice(0, 66)}`, 50, y, {
    size: 9.5,
    font: 'F2',
    color: '#0F172A'
  });
  pdf.text(`${quote.itemCount || 1}`, 426, y, { size: 9, font: 'F1', color: '#0F172A' });
  pdf.text(`$${basePrice.toFixed(2)}`, 544, y, { size: 9.5, font: 'F2', color: '#0F172A', align: 'right' });
  y += 13;
  pdf.text(
    `Specs: 150MP Ultra Print Master JPG + 4K UHD + WebP (Embedded sRGB ICC, Zero Watermarks/Logos) | ${tierLabel}`,
    50,
    y,
    { size: 7.5, font: 'F1', color: '#475569' }
  );
  y += 12;
  pdf.line(40, y, 555, y, { stroke: '#E2E8F0', lineWidth: 0.6 });

  // Optional +$99 VIP Cross-Sell Add-On Line
  if (crossSell) {
    y += 16;
    pdf.text(`2. VIP 1-Click Add-On: ${(crossSell.title || 'VIP Cross-Sell Bundle').slice(0, 58)}`, 50, y, {
      size: 9.5,
      font: 'F2',
      color: '#065F46'
    });
    pdf.text('1 Kit', 420, y, { size: 9, font: 'F1', color: '#065F46' });
    pdf.text(`$${crossSellPrice.toFixed(2)}`, 544, y, { size: 9.5, font: 'F2', color: '#065F46', align: 'right' });
    y += 13;
    pdf.text(
      `Bundle Discount Applied ($${crossSellPrice.toFixed(0)} vs $${Number(crossSell.regularPrice || 349).toFixed(0)} standalone) | Instant Google Drive .ZIP Unlocked Together`,
      50,
      y,
      { size: 7.5, font: 'F1', color: '#047857' }
    );
    y += 12;
    pdf.line(40, y, 555, y, { stroke: '#E2E8F0', lineWidth: 0.6 });
  }

  // Itemized Scene / Asset Manifest Box (up to 16 lines neatly on Page 1)
  const itemsList = Array.isArray(quote.items) ? quote.items : [];
  if (itemsList.length > 0) {
    y += 14;
    const displayCount = Math.min(itemsList.length, 16);
    const boxH = 22 + Math.ceil(displayCount / 2) * 14 + (itemsList.length > 16 ? 14 : 6);
    pdf.rect(40, y, 515, boxH, { fill: '#FFFBEB', stroke: '#FCD34D', lineWidth: 0.6 });
    pdf.text(`INCLUDED VISUAL MANIFEST (${itemsList.length} VERIFIED ASSETS — 150MP + 4K UHD):`, 50, y + 14, {
      size: 8,
      font: 'F2',
      color: '#92400E'
    });
    let rowY = y + 28;
    for (let i = 0; i < displayCount; i += 2) {
      const left = itemsList[i];
      const right = itemsList[i + 1];
      if (left) {
        const lbl = `${String(i + 1).padStart(2, '0')}. [${left.storeSection || 'V10'}] ${(left.paketTitle || '').slice(0, 26)} (${left.slotLabel || '#1'})`;
        pdf.text(lbl, 50, rowY, { size: 7.4, font: 'F1', color: '#334155' });
      }
      if (right) {
        const lblR = `${String(i + 2).padStart(2, '0')}. [${right.storeSection || 'V10'}] ${(right.paketTitle || '').slice(0, 26)} (${right.slotLabel || '#2'})`;
        pdf.text(lblR, 305, rowY, { size: 7.4, font: 'F1', color: '#334155' });
      }
      rowY += 14;
    }
    if (itemsList.length > 16) {
      pdf.text(`+ ${itemsList.length - 16} additional verified scenes recorded under Snapshot ID ${quoteCode}`, 50, rowY, {
        size: 7.4,
        font: 'F2',
        color: '#92400E'
      });
    }
    y += boxH + 14;
  } else {
    y += 18;
  }

  // Total Box
  pdf.rect(325, y, 230, 52, { fill: '#0B111E', stroke: '#C5A059', lineWidth: 1.2 });
  pdf.text('TOTAL PRO-FORMA AMOUNT (USD)', 338, y + 18, { size: 8, font: 'F2', color: '#C5A059' });
  pdf.text(`$${totalPrice.toFixed(2)} USD`, 542, y + 40, { size: 19, font: 'F2', color: '#FFFFFF', align: 'right' });

  // Instant Checkout & Corporate Settlement Instructions
  y += 68;
  pdf.rect(40, y, 515, 92, { fill: '#F0FDF4', stroke: '#22C55E', lineWidth: 0.7 });
  pdf.text('INSTANT RELOAD & CORPORATE B2B SETTLEMENT INSTRUCTIONS', 52, y + 17, {
    size: 8.5,
    font: 'F2',
    color: '#166534'
  });
  pdf.text('1. Direct Instant-Payment Link (Reloads Exact Cart & Pricing for Finance Approval):', 52, y + 33, {
    size: 8,
    font: 'F2',
    color: '#0F172A'
  });
  pdf.text(shareUrl, 52, y + 46, { size: 8.5, font: 'F2', color: '#0369A1' });
  pdf.text(
    '2. Corporate Wire / Payoneer / Card / Crypto: Pay online via the link above or email this Quote Code to',
    52,
    y + 62,
    { size: 8, font: 'F1', color: '#334155' }
  );
  pdf.text(
    `${B2B_CONTACT_EMAIL} referencing [${quoteCode}] for direct bank/Payoneer corporate settlement.`,
    52,
    y + 74,
    { size: 8, font: 'F2', color: '#0F172A' }
  );
  pdf.text(
    '3. Upon cleared payment: Master 150MP Google Drive .ZIP(s) + Official Non-Watermarked IP Clearance Certificate unlock immediately.',
    52,
    y + 86,
    { size: 7.5, font: 'F1', color: '#166534' }
  );

  // Footer
  pdf.line(40, 804, 555, 804, { stroke: '#CBD5E1', lineWidth: 0.6 });
  pdf.text(
    `Visionary Factory V10  |  https://aitoolsprosmart.com  |  ${B2B_CONTACT_EMAIL}  |  Quote ${quoteCode} (Valid 14 Days)`,
    297.6,
    820,
    { size: 7.5, font: 'F1', color: '#64748B', align: 'center' }
  );

  const blob = pdf.buildBlob();
  triggerDownload(blob, `V10_ProForma_Quote_${quoteCode}.pdf`);
  return blob;
}

// ============================================================================
// 7. EXECUTIVE VECTOR PDF GENERATOR #2: IP-SAFE & LEGAL CLEARANCE CERTIFICATE
//    Supports both Pre-Purchase SPECIMEN (Watermarked) & Post-Purchase Official
// ============================================================================
export function generateIPClearanceCertificatePdf(cert = {}, { isSpecimen = false } = {}) {
  const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#FFFCF5' });

  const certId = isSpecimen ? 'V10-CERT-SPECIMEN' : cert.certificateId || generateCertificateId();
  const issuedUTC = cert.issuedAtUTC || new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
  const tierLabel = cert.licenseTierLabel || getLicenseTierDisplayName(cert.licenseTier);
  const isBuyout = String(cert.licenseTier || '').toLowerCase() === 'buyout';

  // Double Gold Executive Border
  pdf.rect(20, 20, 555.28, 801.89, { stroke: '#C5A059', lineWidth: 2.2 });
  pdf.rect(28, 28, 539.28, 785.89, { stroke: '#0F172A', lineWidth: 0.8 });

  // Top Obsidian Seal Header
  pdf.rect(28, 28, 539.28, 108, { fill: '#0B111E' });
  pdf.rect(28, 136, 539.28, 3.5, { fill: '#C5A059' });

  pdf.text('VISIONARY FACTORY V10  |  COMMERCIAL IP COMPLIANCE AUTHORITY', 297.6, 54, {
    size: 8.5,
    font: 'F2',
    color: '#C5A059',
    align: 'center'
  });
  pdf.text('IP-SAFE & LEGAL CLEARANCE CERTIFICATE', 297.6, 82, {
    size: 20,
    font: 'F4',
    color: '#FFFFFF',
    align: 'center'
  });
  pdf.text(
    isSpecimen
      ? 'SPECIMEN — PRE-PURCHASE LEGAL & COMPLIANCE REVIEW COPY (UNPAID)'
      : 'OFFICIAL COMMERCIAL CLEARANCE, VISUAL CLEANLINESS & RIGHTS TRANSFER RECORD',
    297.6,
    104,
    { size: 8.5, font: 'F2', color: isSpecimen ? '#FBBF24' : '#34D399', align: 'center' }
  );
  pdf.text(`Certificate ID: ${certId}   |   Issued: ${issuedUTC}`, 297.6, 122, {
    size: 8.5,
    font: 'F1',
    color: '#CBD5E1',
    align: 'center'
  });

  // Prominent SPECIMEN Watermark Banner if Pre-Purchase Preview
  let y = 156;
  if (isSpecimen) {
    pdf.rect(48, y, 499, 34, { fill: '#FFF7ED', stroke: '#EA580C', lineWidth: 1.4 });
    pdf.text('SPECIMEN — PRE-PURCHASE PREVIEW ONLY (NOT A VALID LICENSE UNTIL PAID)', 297.6, y + 21, {
      size: 10.5,
      font: 'F2',
      color: '#C2410C',
      align: 'center'
    });
    y += 48;
  }

  // Licensee & Asset Registry Box
  pdf.rect(48, y, 499, 132, { fill: '#FFFFFF', stroke: '#CBD5E1', lineWidth: 0.8 });
  pdf.text('LICENSEE & COVERED ASSET REGISTRY', 62, y + 18, { size: 8.5, font: 'F2', color: '#92400E' });
  pdf.line(62, y + 24, 533, y + 24, { stroke: '#FDE68A', lineWidth: 0.8 });

  const buyerLine = isSpecimen
    ? '[Buyer / Corporate Legal Name Stamped Automatically Upon Settlement]'
    : [cert.buyerCompany, cert.buyerName].filter(Boolean).join(' — ') || 'Authorized B2B Licensee';
  const emailLine = isSpecimen ? '[Verified Buyer Email Stamped Upon Settlement]' : cert.buyerEmail || 'Verified Client';
  const assetsStr = Array.isArray(cert.assetIds) && cert.assetIds.length
    ? cert.assetIds.slice(0, 8).join(', ') + (cert.assetIds.length > 8 ? ` (+${cert.assetIds.length - 8} more)` : '')
    : cert.paketId || 'V10-MASTER-ASSET';

  pdf.text('Certificate ID:', 62, y + 40, { size: 8.5, font: 'F2', color: '#475569' });
  pdf.text(certId, 178, y + 40, { size: 9, font: 'F2', color: '#0F172A' });

  pdf.text('Licensed Buyer / Entity:', 62, y + 56, { size: 8.5, font: 'F2', color: '#475569' });
  pdf.text(buyerLine.slice(0, 56), 178, y + 56, { size: 9, font: 'F2', color: '#0F172A' });

  pdf.text('Registered Email:', 62, y + 72, { size: 8.5, font: 'F2', color: '#475569' });
  pdf.text(emailLine.slice(0, 56), 178, y + 72, { size: 8.5, font: 'F1', color: '#1E293B' });

  pdf.text('Covered Package / Title:', 62, y + 88, { size: 8.5, font: 'F2', color: '#475569' });
  pdf.text((cert.productName || 'Visionary Factory V10 Commercial Vault').slice(0, 56), 178, y + 88, {
    size: 8.5,
    font: 'F2',
    color: '#0F172A'
  });

  pdf.text('Covered Asset IDs:', 62, y + 104, { size: 8.5, font: 'F2', color: '#475569' });
  pdf.text(assetsStr.slice(0, 56), 178, y + 104, { size: 8, font: 'F1', color: '#334155' });

  pdf.text('Active License Tier:', 62, y + 120, { size: 8.5, font: 'F2', color: '#475569' });
  pdf.text(tierLabel.toUpperCase(), 178, y + 120, {
    size: 8.5,
    font: 'F2',
    color: isBuyout ? '#92400E' : '#065F46'
  });

  // 4 Visual Cleanliness & Commercial IP-Safety Warranties
  y += 148;
  pdf.text('CERTIFIED VISUAL CLEANLINESS & LEGAL CLEARANCE STANDARDS', 48, y, {
    size: 10,
    font: 'F2',
    color: '#0F172A'
  });
  y += 14;

  const clauses = [
    [
      '1. ZERO EMBEDDED TEXT & ZERO WATERMARKS',
      'Every master 150MP and 4K UHD visual file delivered under this certificate is verified free of embedded text, captions, watermarks, author signatures, or promotional overlays. All assets are sanitized to clean sRGB ICC with stripped EXIF/AI provenance tags.'
    ],
    [
      '2. ZERO THIRD-PARTY LOGOS OR TRADEMARKED BRAND MARKINGS',
      'Visionary Factory V10 certifies that all delivered assets undergo strict visual de-branding review and contain zero recognizable third-party corporate logos, protected monograms, or trademarked product markings — ensuring safe deployment in agency and enterprise brand campaigns.'
    ],
    [
      '3. COMMERCIAL ADVERTISING, DIGITAL & 150MP MASTER PRINT CLEARANCE',
      'Cleared for immediate commercial use across global digital advertising, websites, SaaS/UI deployments, packaging, large-format print, and OOH billboards (within the scope of the Active License Tier above). Zero recurring royalties or attribution required.'
    ],
    [
      isBuyout
        ? '4. EXCLUSIVE MARKET BUYOUT & PERMANENT PUBLIC STORE RETIREMENT'
        : '4. COMMERCIAL INDEMNITY SCOPE & VERIFIED CHAIN OF ORIGIN',
      isBuyout
        ? 'Upon settlement of the $1,290 Exclusive Market Buyout tier, Visionary Factory V10 permanently retires and locks the covered asset(s)/bundle from public marketplace purchase (recorded immutably in v10_exclusive_buyouts) so no future competitor can license the same visual package.'
        : 'Visionary Factory V10 (aitoolsprosmart.com) warrants original proprietary commercial authorship and clean commercial clearance for the licensed asset archive up to the licensed fee value. Any verification inquiries from agency legal teams are supported directly via info@aitoolsprosmart.com.'
    ]
  ];

  for (const [heading, body] of clauses) {
    pdf.rect(48, y, 499, 64, { fill: '#FFFFFF', stroke: '#E2E8F0', lineWidth: 0.7 });
    pdf.rect(48, y, 4, 64, { fill: '#C5A059' });
    pdf.text(heading, 60, y + 16, { size: 8.5, font: 'F2', color: '#0F172A' });
    pdf.paragraph(body, 60, y + 30, { size: 8, leading: 11.5, maxChars: 92, font: 'F1', color: '#334155' });
    y += 72;
  }

  // Cross-Sell Addendum Note if present
  if (cert.crossSellTitle && !isSpecimen) {
    pdf.rect(48, y, 499, 26, { fill: '#ECFDF5', stroke: '#10B981', lineWidth: 0.7 });
    pdf.text(`+ COVERED VIP ADD-ON: ${cert.crossSellTitle.slice(0, 74)} (White-Label Commercial Rights Included)`, 58, y + 16, {
      size: 8,
      font: 'F2',
      color: '#065F46'
    });
    y += 34;
  }

  // Signature & Verification Seal Block
  const sigY = Math.max(y + 8, 706);
  pdf.line(48, sigY, 547, sigY, { stroke: '#C5A059', lineWidth: 1 });
  pdf.text('AUTHORIZED ISSUER SIGNATORY', 48, sigY + 18, { size: 7.5, font: 'F2', color: '#64748B' });
  pdf.text('Goran Damnjanovic — Founder, Visionary Factory V10', 48, sigY + 33, { size: 10, font: 'F4', color: '#0F172A' });
  pdf.text(`Verification Desk: ${B2B_CONTACT_EMAIL}  |  https://aitoolsprosmart.com`, 48, sigY + 46, {
    size: 8,
    font: 'F1',
    color: '#475569'
  });

  pdf.rect(385, sigY + 10, 162, 42, { fill: '#0B111E', stroke: '#C5A059', lineWidth: 1 });
  pdf.text(isSpecimen ? 'PREVIEW SPECIMEN' : 'VERIFIED CLEARANCE SEAL', 466, sigY + 26, {
    size: 8,
    font: 'F2',
    color: isSpecimen ? '#FBBF24' : '#34D399',
    align: 'center'
  });
  pdf.text(certId, 466, sigY + 41, { size: 9, font: 'F2', color: '#F3E5AB', align: 'center' });

  const blob = pdf.buildBlob();
  const filename = isSpecimen
    ? 'V10_IP_Safe_Legal_Clearance_Certificate_SPECIMEN.pdf'
    : `V10_IP_Clearance_Certificate_${certId}.pdf`;
  triggerDownload(blob, filename);
  return blob;
}
