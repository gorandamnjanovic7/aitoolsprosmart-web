/**
 * V10 · Clean Visual Style Reference Resolver for Brand Book & Prompt Engine Architect
 * Strictly pulls ONLY clean commercial 150MP/4K photography from v10AssetCatalog.json
 * (zero blank billboard/wall/plaque/device mockup frames and zero UI/UX overlays).
 */
import catalogData from '../shared/v10AssetCatalog.json';
import { normalizeV10AssetItem } from '../shared/V10AssetLibrary';

const BLOCKED_MOCKUP_OR_UI_RE =
  /mockup|billboard|plaque|device|ui\/ux vault|standard-mockup|blank|frame|screen|tablet|display/i;

function isCleanCommercialPhoto(item) {
  if (!item || typeof item !== 'object') return false;
  if (item.isCleanBlank) return false;
  if (item.collection === 'v8_standard_mockups') return false;
  if (item.stockRoute === '/standard-mockup') return false;
  const hay = `${item.bundle || ''} ${item.bundleCategory || ''} ${item.label || ''}`;
  if (BLOCKED_MOCKUP_OR_UI_RE.test(hay)) return false;
  const normalized = normalizeV10AssetItem(item);
  return Boolean(normalized?.thumb || normalized?.src);
}

function pickCleanPool(categoryKey, preferredBundlePatterns = []) {
  const raw = Array.isArray(catalogData?.categories?.[categoryKey])
    ? catalogData.categories[categoryKey]
    : [];
  const clean = raw
    .filter(isCleanCommercialPhoto)
    .map(normalizeV10AssetItem)
    .filter(Boolean);

  if (!preferredBundlePatterns.length) return clean;

  const prioritized = [];
  const seen = new Set();
  const addItem = (item) => {
    const key = item.thumb || item.src;
    if (!key || seen.has(key)) return;
    seen.add(key);
    prioritized.push(item);
  };

  for (const pat of preferredBundlePatterns) {
    for (const item of clean) {
      if (pat.test(item.bundle || '') || pat.test(item.label || '')) {
        addItem(item);
      }
    }
  }
  for (const item of clean) addItem(item);
  return prioritized;
}

// Curated clean pools strictly from v10AssetCatalog.json (zero blank mockups)
const CLEAN_POOLS = {
  'campaign-matrix': pickCleanPool('creativeAndSurreal', [
    /OBSIDIAN AURUM/i,
    /Obsidian & 24K Gold/i,
    /Local Editorial Concepts/i,
  ]),
  'blank-label-packaging': [
    ...pickCleanPool('culinary', [/Beverage & Citrus/i]).slice(0, 3),
    ...pickCleanPool('creativeAndSurreal', [
      /Obsidian Ruby & Rose-Copper/i,
      /OBSIDIAN AURUM/i,
      /Local High Jewelry/i,
    ]),
  ],
  'horology-jewelry': [
    ...pickCleanPool('watches', [
      /Haute Horology Master/i,
      /Skeleton Tourbillon/i,
      /Local Horology Archive/i,
    ]).slice(0, 6),
    ...pickCleanPool('creativeAndSurreal', [
      /HAUTE JOAILLERIE/i,
      /Local High Jewelry/i,
    ]).slice(0, 6),
  ],
  'supercar-automotive': pickCleanPool('automotive', [
    /Forged Carbon/i,
    /Exotic Auto & Carbon/i,
    /Local Automotive/i,
  ]),
  'prime-real-estate': pickCleanPool('architecture', [
    /Grand Hospitality & Penthouse/i,
    /Coastal Villa Living Room/i,
    /Local Estates & Villas/i,
  ]),
  'aviation-yachts': {
    jets: pickCleanPool('yachtsAndJets', [/Local Private Jets/i, /Turnkey Aviation/i]),
    yachts: pickCleanPool('yachtsAndJets', [
      /Sovereign Superyachts/i,
      /Local Superyachts/i,
    ]),
  },
  'home-tech-hardware': pickCleanPool('creativeAndSurreal', [
    /Cyan Optics & Obsidian Prisms/i,
    /Obsidian & 24K Gold/i,
  ]),
  'architecture-villas': pickCleanPool('architecture', [
    /GLOBAL ARCHITECTURAL VILLAS/i,
    /Brutalist Eco-Resorts/i,
    /Coastal Villa Living Room/i,
  ]),
};

function formatRef(item, fallbackCategoryLabel) {
  if (!item) return null;
  return {
    thumb: item.thumb || item.src,
    src: item.src || item.thumb,
    label: item.label || fallbackCategoryLabel || 'V10 150MP Style Reference',
    bundle: item.bundle || 'V10 Commercial Vault',
  };
}

const PRESET_TO_REF = {
  'haute-horlogerie-obsidian': () =>
    formatRef(CLEAN_POOLS['horology-jewelry'][0], 'Haute Horlogerie Obsidian'),
  'botanical-skincare-glass': () =>
    formatRef(CLEAN_POOLS['blank-label-packaging'][0], 'Botanical Skincare Glass'),
  'architectural-concrete-travertine': () =>
    formatRef(CLEAN_POOLS['architecture-villas'][0], 'Architectural Concrete & Travertine'),
  'private-aviation-cabin': () =>
    formatRef(CLEAN_POOLS['aviation-yachts'].jets[0], 'Private Aviation Cabin'),
  'supercar-carbon-atelier': () =>
    formatRef(CLEAN_POOLS['supercar-automotive'][0], 'Supercar Carbon Atelier'),
  'minimalist-home-tech-hardware': () =>
    formatRef(CLEAN_POOLS['home-tech-hardware'][0], 'Minimalist Home Tech Hardware'),
};

export function getPresetStyleRef(presetId) {
  const resolver = PRESET_TO_REF[presetId];
  return resolver ? resolver() : formatRef(CLEAN_POOLS['campaign-matrix'][0], 'V10 Style Ref');
}

export function getCategoryStyleRef(categoryId) {
  if (categoryId === 'aviation-yachts') {
    return formatRef(
      CLEAN_POOLS['aviation-yachts'].jets[0] || CLEAN_POOLS['aviation-yachts'].yachts[0],
      'Aviation & Superyachts'
    );
  }
  const pool = CLEAN_POOLS[categoryId] || CLEAN_POOLS['campaign-matrix'];
  return formatRef(pool[0], categoryId);
}

/**
 * Deterministically assigns a clean, category-matched V10 visual style reference
 * to each of the 80 master commercial prompts (zero blank mockups).
 */
export function getShotStyleRef(shot) {
  if (!shot) return null;
  const idx = Math.max(0, (Number(shot.id) || 1) - 1);

  if (shot.categoryId === 'aviation-yachts') {
    const isJet = /jet|aviation|stratospheric|cabin|galley/i.test(`${shot.title} ${shot.shotType}`);
    const pool = isJet ? CLEAN_POOLS['aviation-yachts'].jets : CLEAN_POOLS['aviation-yachts'].yachts;
    const item = pool.length ? pool[idx % pool.length] : null;
    return formatRef(item, shot.categoryLabel);
  }

  if (shot.categoryId === 'horology-jewelry') {
    const isJewelry = /diamond|gold.*cuff|sapphire|pearl|jewelry/i.test(`${shot.title} ${shot.shotType}`);
    const watches = CLEAN_POOLS['horology-jewelry'].slice(0, 6);
    const jewelry = CLEAN_POOLS['horology-jewelry'].slice(6);
    const pool = isJewelry && jewelry.length ? jewelry : watches;
    const item = pool.length ? pool[idx % pool.length] : null;
    return formatRef(item, shot.categoryLabel);
  }

  const pool = CLEAN_POOLS[shot.categoryId] || CLEAN_POOLS['campaign-matrix'];
  if (!pool.length) return null;
  // Offset by shot's 0-based position within its 10-shot vertical so all 10 cards show distinct refs
  const localIndex = idx % 10;
  return formatRef(pool[localIndex % pool.length], shot.categoryLabel);
}
