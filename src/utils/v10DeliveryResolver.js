// ============================================================================
// FILE: src/utils/v10DeliveryResolver.js
// PURPOSE: Unified post-purchase delivery classification, verified vault URL
//          lookup, and studio/pass entitlement route resolution across
//          V8SecureCheckout.jsx, V10MyVault.jsx, and Starter Packs.
// ============================================================================
import { doc, getDoc } from 'firebase/firestore';
import { APPS_REGISTRY, PDF_TRANSLATOR_STUDIO } from '../apps/appsRegistry';
import { resolveVaultDownloadUrl } from './v10CatalogUtils';
import { CLOUD_SAAS_5IN1_ARCHIVE_MAP } from '../data/v10AgencyCloud5in1Catalog';

export const AURELIA_PULSE_KIT_ZIP_PATH =
  '/downloads/v10-vault/aurelia-pulse-ai-whatsapp-lead-bar-kit-v10.zip';

// Verified live Firestore Google Drive links & local 4K masters for Starter Packs,
// Motion Vaults, and 60FPS Luxury Portals (used when an order record lacks a stored zipLink).
export const VERIFIED_DELIVERY_URL_MAP = {
  // Aurelia Pulse $199 Turnkey Kit
  'aurelia-pulse-booking-bar_kit_199': AURELIA_PULSE_KIT_ZIP_PATH,
  'aurelia-pulse-booking-bar': AURELIA_PULSE_KIT_ZIP_PATH,

  // Homepage Card #1 & Video Ads Spotlight — Single 4K Masters ($79)
  v10_starter_single_4k_video_79: '/videos/download-video/watch_1.mp4',
  home_vid_horology: '/videos/download-video/watch_1.mp4',
  home_vid_pink_diamond:
    '/videos/download-video/hf_20261210_075140_bde9f2fd-0946-499b-8563-692718caf0c0.mp4',
  home_vid_solitaire: '/videos/download-video/jewelry_1.mp4',
  home_vid_villa: '/videos/download-video/noir_hero.mp4',

  // Homepage Card #1, Spotlight & V10MotionAdStudio — Verified Live Motion Vaults ($199+)
  v10_motion_8clip_vault_199:
    'https://drive.google.com/file/d/1DjPouJfh_WMeXYpvFd2hUMEVvU6Z2RXH/view?usp=sharing',
  v10_motion_runway_couture:
    'https://drive.google.com/file/d/1DjPouJfh_WMeXYpvFd2hUMEVvU6Z2RXH/view?usp=sharing',
  '3KgVPp0YZPrDEKtg7Az7':
    'https://drive.google.com/file/d/1DjPouJfh_WMeXYpvFd2hUMEVvU6Z2RXH/view?usp=sharing',
  v10_motion_horology_tech_dining:
    'https://drive.google.com/file/d/1ERBm0OBedjVWpDcxfskT4yriPGSrrlSj/view?usp=sharing',
  RTaPIe2MjV5J3warSfhr:
    'https://drive.google.com/file/d/1ERBm0OBedjVWpDcxfskT4yriPGSrrlSj/view?usp=sharing',
  v10_motion_symphony_light:
    'https://drive.google.com/file/d/1PO4_19yWpvhe8ixbdJPNgT-_T4ChzquE/view?usp=sharing',
  miVOWq86qrJ5d8eRCyoN:
    'https://drive.google.com/file/d/1PO4_19yWpvhe8ixbdJPNgT-_T4ChzquE/view?usp=sharing',
  v10_motion_ugc_asmr_hooks:
    'https://drive.google.com/file/d/1DjPouJfh_WMeXYpvFd2hUMEVvU6Z2RXH/view?usp=sharing',
  v10_motion_dark_cinema_gaming:
    'https://drive.google.com/file/d/1ERBm0OBedjVWpDcxfskT4yriPGSrrlSj/view?usp=sharing',
  v10_motion_expedition_nature:
    'https://drive.google.com/file/d/1PO4_19yWpvhe8ixbdJPNgT-_T4ChzquE/view?usp=sharing',

  // Homepage Card #2 — Verified 150MP Mockup Pack ($49.99) & Stock Starter ($79)
  v10_starter_150mp_mockup_49:
    'https://drive.google.com/file/d/1U4NTAhjK2G6SXqMyo3Tz1YnFFR0UpAnA/view?usp=sharing',
  cLQOEbsdRDi3zXB7fvaq:
    'https://drive.google.com/file/d/1U4NTAhjK2G6SXqMyo3Tz1YnFFR0UpAnA/view?usp=sharing',
  v10_starter_150mp_stock_79:
    'https://drive.google.com/file/d/14YsFWn1UKJiODHP8jigtGTwCwsrFbYl-/view?usp=sharing',
  nVxfblhVvAmHQJshHx1a:
    'https://drive.google.com/file/d/14YsFWn1UKJiODHP8jigtGTwCwsrFbYl-/view?usp=sharing',

  // 60FPS Luxury Standalone Portals (Card #6 & LuxuryShowcasesHub)
  'v10-60fps-watches':
    'https://drive.google.com/file/d/1qGDVYwVbE8WaMuMtzoPakFknC9Do3bXs/view?usp=sharing',
  'v10-60fps-villas':
    'https://drive.google.com/file/d/1QZwMYGBriviDZxdo9BQ80Gc75KFT4Jy4/view?usp=sharing',
  'v10-60fps-jewelry':
    'https://drive.google.com/file/d/1mx4JyhuccfJvBlfUQiPY0zowGxzBBE5W/view?usp=sharing',
  'v10-60fps-superyachts-fleet':
    'https://drive.google.com/file/d/1zPRl9GFZ42VEDUimdIxlv49tIhjmQS1r/view?usp=sharing',
  'v10-60fps-aviation-fleet':
    'https://drive.google.com/file/d/1uNWQBFyzwzF7FnKnt6s_H3b_iUajJJ41/view?usp=sharing',
  'v10-60fps-restaurants-master':
    'https://drive.google.com/file/d/1Nn9HNMUNPEWD5jHpnc3Y0k_jtkJX16UN/view?usp=sharing',
  'v10-60fps-restaurant-01':
    'https://drive.google.com/file/d/1m8mRsM3MPyiXlLq13uZPX1EquDLNmigi/view?usp=sharing',
};

// Exact mapping from APPS_REGISTRY studio id -> real Pro paketId checked by entitlement hooks
export const STUDIO_PAKET_ID_MAP = {
  'pdf-translator': 'v10-pdf-translator-pro',
  'product-3d-studio': 'v10-3d-studio-pro',
  'scroll-engine-studio': 'v10-scroll-engine-pro',
  'ad-preflight-lab': 'v10-ad-preflight-lab-pro',
  'ad-campaign-engine': 'v10-ad-campaign-engine-pro',
  'mockup-composer': 'v10-mockup-composer-pro',
  'prepress-preflight': 'v10-prepress-preflight-pro',
  'asset-cleanroom': 'v10-asset-cleanroom-pro',
  'brand-book-engine': 'v10-brand-book-engine-pro',
  'brand-book-studio': 'v10-brand-book-studio-pro',
  'culinary-studio': 'v10-culinary-studio-pro',
  'ux-audit-studio': 'v10-ux-audit-studio-pro',
  'before-after-studio': 'v10-before-after-studio-pro',
  'client-vault': 'v10-client-vault-studio',
  'agency-pitch-deck': 'v10-agency-pitch-deck-pro',
  'scope-gatekeeper': 'v10-scope-gatekeeper-pro',
  'onboarding-validator': 'v10-onboarding-validator-pro',
  'retainer-roi-studio': 'v10-retainer-roi-studio-pro',
  'ip-clearance-dossier': 'v10-ip-clearance-dossier-pro',
  'campaign-localizer': 'v10-campaign-localizer-pro',
  'sow-profit-architect': 'v10-sow-profit-architect-pro',
  'packaging-dieline-studio': 'v10-packaging-dieline-pro',
  'storyboard-animatic-studio': 'v10-storyboard-animatic-pro',
  'client-proofing-room': 'v10-client-proofing-room-pro',
  'ip-provenance-vault': 'v10-ip-provenance-vault-pro',
};

export const ALL_ACCESS_SUITE_PAKET_IDS = [
  'v10-enterprise-apps-suite-pro',
  'v10-enterprise-apps-suite-whitelabel',
  'v10-agency-retainer-monthly',
  'v10-agency-whitelabel-annual',
];

export const OBSIDIAN_49_PAKET_IDS = ['v10_obsidian_gold_7200_vault_49'];
export const OBSIDIAN_10X_99_PAKET_IDS = ['v10_obsidian_10x_prompt_pass_99'];

const PRIVATE_OBSIDIAN_ROUTE = '/' + ['obsidian', 'gold'].join('-');

export function stripTierSuffix(rawId) {
  return String(rawId || '')
    .trim()
    .replace(/_(standard|enterprise|buyout)$/i, '')
    .replace(/-(pro|enterprise|master)$/i, '');
}

export function resolveCloudSaasArchiveMeta(paketId = '') {
  const pid = String(paketId || '').trim().toLowerCase();
  if (!pid) return null;
  if (CLOUD_SAAS_5IN1_ARCHIVE_MAP[pid]) return CLOUD_SAAS_5IN1_ARCHIVE_MAP[pid];
  const stripped = stripTierSuffix(pid).toLowerCase();
  if (CLOUD_SAAS_5IN1_ARCHIVE_MAP[stripped]) return CLOUD_SAAS_5IN1_ARCHIVE_MAP[stripped];
  return null;
}

export function getStudioPaketId(studioId) {
  return STUDIO_PAKET_ID_MAP[studioId] || `v10-${studioId}-pro`;
}

export function findStudioForPaketId(paketId = '', productName = '') {
  const pid = String(paketId || '').trim().toLowerCase();
  const pname = String(productName || '').trim().toLowerCase();

  if (pid) {
    for (const studio of APPS_REGISTRY) {
      const proId = getStudioPaketId(studio.id).toLowerCase();
      const baseSlug = proId.replace(/-(pro|studio|whitelabel)$/, '');
      if (
        pid === proId ||
        pid === `${baseSlug}-pro` ||
        pid === `${baseSlug}-whitelabel` ||
        pid === `${baseSlug}-studio` ||
        pid === `v10-${studio.id}-pro` ||
        pid === `v10-${studio.id}-whitelabel`
      ) {
        return studio;
      }
    }
  }

  if (pname) {
    if (pname.includes('pdf translator')) {
      return PDF_TRANSLATOR_STUDIO;
    }
    for (const studio of APPS_REGISTRY) {
      if (
        pname.includes(studio.shortTitle.toLowerCase()) ||
        pname.includes(studio.title.toLowerCase())
      ) {
        return studio;
      }
    }
  }

  return null;
}

/**
 * Classifies any verified-paid order into one of 3 delivery modes:
 *  - 'download'    : Direct archive / MP4 / Drive ZIP download ready
 *  - 'entitlement' : SaaS / Studio / All-Access Pass / Obsidian / 10X / Stock Pass unlocked
 *  - 'bespoke'     : Custom turnkey commission / brief logged for 24h production
 */
export function classifyOrderDelivery({
  paketId = '',
  productName = '',
  downloadUrl = '',
  productCategory = '',
  disableExclusiveBuyout = false,
} = {}) {
  const pid = String(paketId || '').trim();
  const pidLower = pid.toLowerCase();
  const pidBase = stripTierSuffix(pid).toLowerCase();
  const pname = String(productName || '').trim();
  const pnameLower = pname.toLowerCase();

  // 1. Direct Download Archive (Type A)
  if (downloadUrl) {
    return {
      type: 'download',
      downloadUrl,
      badge: 'DIRECT ARCHIVE READY',
      headline: 'MASTER ARCHIVE UNLOCKED',
      ctaLabel: 'DOWNLOAD MASTER ARCHIVE (.ZIP)',
      launchRoute: '/my-vault',
      launchLabel: 'OPEN IN MY VAULT',
    };
  }

  // 1.5 V10 5-in-1 Agency Cloud OS White-Label SaaS Suite (Packages 00–05)
  const cloudSaasMeta = resolveCloudSaasArchiveMeta(pid);
  if (cloudSaasMeta) {
    return {
      type: 'entitlement',
      badge: `WHITE-LABEL CLOUD OS #${cloudSaasMeta.code} UNLOCKED`,
      headline: `LICENSE ACTIVE — ${cloudSaasMeta.filename}`,
      launchRoute: '/cloud-saas',
      launchLabel: 'OPEN 5-IN-1 CLOUD SAAS SUITE',
      secondaryRoute: '/my-vault',
      secondaryLabel: 'VIEW ARCHIVE & MASTER KEY IN MY VAULT',
      archiveMeta: cloudSaasMeta,
    };
  }

  // 2. Bespoke / Custom Turnkey Commissions (Type C — check BEFORE generic software match)
  const isBespoke =
    pidLower.startsWith('v10_custom_mix_') ||
    pidLower.startsWith('v10_pitch_') ||
    pidLower.startsWith('custom_ad_') ||
    pidLower.startsWith('v10-custom-glb-') ||
    /\b(bespoke|turnkey\s+brand\s+setup|custom\s+ad|custom\s+20-scene|commission\s+custom|enterprise\s+3-agent|50\/50\s+milestone|concierge\s+setup|done-for-you)\b/i.test(
      pname
    );
  if (isBespoke) {
    return {
      type: 'bespoke',
      badge: 'PRIORITY 24H PRODUCTION BRIEF LOGGED',
      headline: 'ORDER CONFIRMED — PRODUCTION BRIEF LOGGED',
      ctaLabel: 'VIEW RECEIPT IN MY VAULT',
      launchRoute: '/my-vault',
      launchLabel: 'VIEW RECEIPT IN MY VAULT',
    };
  }

  // 3. Obsidian & 24K Gold Vault ($49) and Obsidian + 10X Engine Pass ($99)
  // NOTE: PRIVATE_OBSIDIAN_ROUTE is ONLY returned for verified-paid screens.
  if (
    OBSIDIAN_10X_99_PAKET_IDS.includes(pidLower) ||
    (pnameLower.includes('obsidian') && pnameLower.includes('10x'))
  ) {
    return {
      type: 'entitlement',
      badge: 'OBSIDIAN 7,200 + 10X PASS UNLOCKED',
      headline: 'ACCESS UNLOCKED — OBSIDIAN & 10X ENGINE',
      launchRoute: PRIVATE_OBSIDIAN_ROUTE,
      launchLabel: 'ACCESS UNLOCKED — LAUNCH OBSIDIAN VAULT',
      secondaryRoute: '/enxance',
      secondaryLabel: 'LAUNCH 10X PROMPT ENGINE',
    };
  }

  if (
    OBSIDIAN_49_PAKET_IDS.includes(pidLower) ||
    (pnameLower.includes('obsidian') && pnameLower.includes('prompt'))
  ) {
    return {
      type: 'entitlement',
      badge: 'OBSIDIAN 7,200 PROMPT VAULT UNLOCKED',
      headline: 'ACCESS UNLOCKED — OBSIDIAN VAULT',
      launchRoute: PRIVATE_OBSIDIAN_ROUTE,
      launchLabel: 'ACCESS UNLOCKED — LAUNCH OBSIDIAN VAULT',
    };
  }

  // 4. All-Access Suite / Retainer Passes (25/25 Studios)
  if (
    ALL_ACCESS_SUITE_PAKET_IDS.includes(pidLower) ||
    /all-?access|enterprise\s+browser\s+suite|white-?label\s+agency\s+suite|agency\s+retainer/i.test(
      pname
    )
  ) {
    return {
      type: 'entitlement',
      badge: `ALL ${APPS_REGISTRY.length} V10 STUDIOS UNLOCKED`,
      headline: 'ACCESS UNLOCKED — FULL STUDIO SUITE',
      launchRoute: '/apps',
      launchLabel: `ACCESS UNLOCKED — LAUNCH ALL ${APPS_REGISTRY.length} STUDIOS`,
      secondaryRoute: '/pdf-translator',
      secondaryLabel: 'LAUNCH NEURAL PDF TRANSLATOR',
    };
  }

  // 5. Neural PDF Translator
  if (pidLower === 'v10-pdf-translator-pro' || pnameLower.includes('pdf translator')) {
    return {
      type: 'entitlement',
      badge: '1,000-PAGE NEURAL DTP QUOTA ACTIVE',
      headline: 'ACCESS UNLOCKED — PDF TRANSLATOR',
      launchRoute: '/pdf-translator',
      launchLabel: 'ACCESS UNLOCKED — LAUNCH PDF TRANSLATOR',
    };
  }

  // 6. Specific Individual V10 Browser Studio (1 of 25)
  const matchedStudio = findStudioForPaketId(pid, pname);
  if (matchedStudio) {
    return {
      type: 'entitlement',
      badge: 'PRO STUDIO LICENSE ACTIVE',
      headline: `ACCESS UNLOCKED — ${matchedStudio.shortTitle.toUpperCase()}`,
      launchRoute: matchedStudio.path,
      launchLabel: `ACCESS UNLOCKED — LAUNCH ${matchedStudio.shortTitle.toUpperCase()}`,
    };
  }

  // 7. 10X Prompt Enhancer standalone
  if (pidLower.includes('enhancer') || pnameLower.includes('10x enhancer')) {
    return {
      type: 'entitlement',
      badge: '10X PROMPT ENGINE ACTIVE',
      headline: 'ACCESS UNLOCKED — 10X ENHANCER',
      launchRoute: '/enxance',
      launchLabel: 'ACCESS UNLOCKED — LAUNCH 10X ENGINE',
    };
  }

  // 8. Agency Stock / Commercial Vault Pass
  if (
    pidLower.includes('stock_pass') ||
    pidLower.includes('agency_stock') ||
    /agency\s+stock\s+pass|stock\s+vault\s+pass|all-?access\s+stock/i.test(pname)
  ) {
    return {
      type: 'entitlement',
      badge: 'COMMERCIAL STOCK PASS ACTIVE',
      headline: 'ACCESS UNLOCKED — STOCK VAULT',
      launchRoute: '/stock',
      launchLabel: 'ACCESS UNLOCKED — OPEN STOCK VAULT',
    };
  }

  // 9. Generic Software Studio fallback
  if (
    disableExclusiveBuyout ||
    String(productCategory || '').toLowerCase() === 'software_studio' ||
    pidBase.startsWith('v10-')
  ) {
    return {
      type: 'entitlement',
      badge: 'PRO ACCESS UNLOCKED',
      headline: 'ACCESS UNLOCKED — LAUNCH NOW',
      launchRoute: '/apps',
      launchLabel: 'ACCESS UNLOCKED — LAUNCH STUDIO HUB',
    };
  }

  // 10. Default Fallback -> Confirmed Order / Priority Desk (Never hang!)
  return {
    type: 'bespoke',
    badge: 'PRIORITY 24H PRODUCTION BRIEF LOGGED',
    headline: 'ORDER CONFIRMED — PRIORITY FULFILLMENT',
    ctaLabel: 'VIEW RECEIPT IN MY VAULT',
    launchRoute: '/my-vault',
    launchLabel: 'VIEW RECEIPT IN MY VAULT',
  };
}

/**
 * Resolves a verified download URL for a paid order across:
 *   1. Direct fields on the order doc (zipLink, driveLink, downloadZipUrl, downloadUrl, driveFileId)
 *   2. Firestore private vault collections:
 *      - v8_mockup_vault_links
 *      - v8_stock_vault_links
 *      - v10_project_vault_links
 *      - v10_motion_studio_items (checking downloadZipUrl + stripping _standard/_enterprise/_buyout suffixes;
 *        falling back to previewVideoUrl when forSale === true and downloadZipUrl is empty)
 *      - v8_stock_paketi, v8_standard_mockups, v8_stock2_paketi
 *   3. Verified static delivery map (Starter Packs, Aurelia Pulse Kit, 60FPS Portals, Motion Vaults)
 *   4. Caller fallbackZipLink
 */
export async function lookupProtectedVaultUrl(
  db,
  { paketId = '', docData = null, fallbackZipLink = '' } = {}
) {
  const directFromOrder = resolveVaultDownloadUrl(docData);
  if (directFromOrder) return directFromOrder;

  const rawId = String(paketId || docData?.paketId || '').trim();
  const baseId = stripTierSuffix(rawId);
  const cloudMeta = resolveCloudSaasArchiveMeta(rawId);
  const candidateIds = [
    ...new Set([rawId, baseId, cloudMeta?.vaultDocId, cloudMeta?.productId].filter(Boolean)),
  ];

  if (db && candidateIds.length > 0) {
    const collectionsToCheck = [
      'v10_cloud_saas_vault_links',
      'v8_mockup_vault_links',
      'v8_stock_vault_links',
      'v10_project_vault_links',
      'v10_motion_studio_items',
      'v8_stock_paketi',
      'v8_standard_mockups',
      'v8_stock2_paketi',
    ];

    for (const colName of collectionsToCheck) {
      for (const docId of candidateIds) {
        try {
          const snap = await getDoc(doc(db, colName, docId));
          if (snap.exists()) {
            const data = snap.data() || {};
            const resolved = resolveVaultDownloadUrl(data);
            if (resolved) return resolved;
            if (
              colName === 'v10_motion_studio_items' &&
              data.forSale !== false &&
              data.previewVideoUrl
            ) {
              return String(data.previewVideoUrl).trim();
            }
          }
        } catch (err) {
          console.warn(`Vault lookup (${colName}/${docId}):`, err?.message || err);
        }
      }
    }
  }

  for (const id of candidateIds) {
    if (VERIFIED_DELIVERY_URL_MAP[id]) return VERIFIED_DELIVERY_URL_MAP[id];
    const lower = id.toLowerCase();
    if (VERIFIED_DELIVERY_URL_MAP[lower]) return VERIFIED_DELIVERY_URL_MAP[lower];
  }

  return resolveVaultDownloadUrl(null, fallbackZipLink) || null;
}
