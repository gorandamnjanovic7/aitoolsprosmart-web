import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { sanitizeB2BTitle } from '../../video/videoVaultSanitizer';

export const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;
const STORAGE_SYNC_AT_KEY = 'v10_scroll_engine_video_ads_last_sync_at';
const STORAGE_CACHE_KEY = 'v10_scroll_engine_video_ads_5d_cache_v1';
const FIRESTORE_VIDEO_ADS_URL =
  'https://firestore.googleapis.com/v1/projects/ai-tools-pro-smart/databases/(default)/documents/v10_motion_studio_items?pageSize=200';

export const VIDEO_SAMPLE_CATEGORIES = [
  { id: 'ALL', label: 'ALL' },
  { id: 'WATCHES', label: 'WATCHES' },
  { id: 'AUTOMOTIVE', label: 'AUTOMOTIVE' },
  { id: 'LUXURY & CULINARY', label: 'LUXURY & CULINARY' },
  { id: 'TECH & OOH', label: 'TECH & OOH' },
];

/**
 * Generates an instant CORS-safe WebP frame poster from any Cloudinary video URL.
 */
export function toCloudinaryVideoPoster(videoUrl, width = 480) {
  if (!videoUrl || typeof videoUrl !== 'string') return '';
  const trimmed = videoUrl.trim();
  if (!trimmed.includes('res.cloudinary.com') || !trimmed.includes('/video/upload/')) return '';
  const clean = trimmed
    .replace(/\/video\/upload\/(?:[^/]+,)?(?:so_|f_|q_|w_|c_)[^/]*\//, '/video/upload/')
    .replace(/\.(mp4|webm|mov|m4v)(\?.*)?$/i, '.jpg');
  return clean.replace('/video/upload/', `/video/upload/so_1,f_webp,q_auto:good,w_${width}/`);
}

export function canonicalVideoUrl(url = '') {
  if (!url) return '';
  const s = String(url).trim();
  if (s.includes('res.cloudinary.com') && s.includes('/video/upload/')) {
    return s
      .replace(/\/video\/upload\/(?:[^/]+,)?(?:f_|q_|w_|vc_|c_)[^/]*\//, '/video/upload/')
      .replace(/\?.*$/, '')
      .toLowerCase();
  }
  return s.replace(/\?.*$/, '').toLowerCase();
}

export function classifyVideoCategory({ title = '', badge = '', categoryTag = '', desc = '' } = {}) {
  const hay = `${title} ${badge} ${categoryTag} ${desc}`.toLowerCase();
  if (/watch|chrono|horolog|nebula|timepiece|tourbillon|smartwatch|dial/.test(hay)) {
    return 'WATCHES';
  }
  if (/bmw|suv|car|auto|supercar|ferrari|porsche|jet|aviation|yacht|marine|shark|whale|runway\s*reserve/.test(hay)) {
    return 'AUTOMOTIVE';
  }
  if (/billboard|plaque|ooh|dooh|neural|agent|ai\b|spatial|vr|saas|cyber|neon|obsidian|kling|tech|digital|hud|future|magic/.test(hay)) {
    return 'TECH & OOH';
  }
  return 'LUXURY & CULINARY';
}

function readFsValue(field) {
  if (!field) return '';
  if (field.stringValue !== undefined) return field.stringValue;
  if (field.booleanValue !== undefined) return field.booleanValue;
  if (field.integerValue !== undefined) return Number(field.integerValue);
  if (field.doubleValue !== undefined) return Number(field.doubleValue);
  if (field.timestampValue !== undefined) return field.timestampValue;
  if (field.arrayValue) return (field.arrayValue.values || []).map(readFsValue);
  return '';
}

function buildReadableClipLabel(rawTitle, badge, aspect, clipIdx, totalClips) {
  const raw = String(rawTitle || '').trim();
  const lower = raw.toLowerCase();
  let base = '';

  if (lower === 'watch 1') base = 'Horology Macro Chronograph';
  else if (lower === 'v8 orange brutal') base = 'Citrus Splash Brutalist Ad';
  else if (lower === 'v8 pretorian') base = 'Praetorian Beverage & Armor';
  else if (lower === 'mango') base = 'Tropical Mango Macro Cinema';
  else if (lower === 'neon blue girl') base = 'Neon Blue Cyber-Couture';
  else if (lower === 'untitled design') base = 'V10 Commercial Motion Master';
  else if (/^\d+$/.test(lower)) base = `V10 Directorial Spec #${raw}`;
  else {
    const sanitized = sanitizeB2BTitle(raw, { aspect, badge }, 'Luxury Commercial');
    base = sanitized.replace(/\s+—\s+4K\s+(?:Directorial\s+Spec\s+Commercial|Commercial\s+Motion\s+Master)\s*\([^)]+\)$/i, '');
  }

  if (totalClips > 1) {
    return `${base} #${String(clipIdx + 1).padStart(2, '0')}`;
  }
  return base;
}

/**
 * Curated seed mirror of ALL live Cloudinary clips published on `/video-ads`
 * (`v10_motion_studio_items`) plus verified lightweight 60FPS local showcases.
 * Automatically merged with live Firestore updates every 5 days (or on manual sync).
 */
export const SEED_VIDEO_CATALOG = [
  // ── WATCHES (Live /video-ads Cloudinary + Verified Local Horology) ─────────
  {
    id: 'va-ETyx9xyneg8pZxqE02t1-1',
    label: 'Horology Macro Chronograph (Spec Ad)',
    category: 'WATCHES',
    aspect: '16:9',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796839653/uploads/nrlwvaj3qaji5omtklyc.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796839653/uploads/nrlwvaj3qaji5omtklyc.mp4'),
  },
  {
    id: 'va-RTaPIe2MjV5J3warSfhr-1',
    label: 'Chronos & Nebula Watch Collection #01',
    category: 'WATCHES',
    aspect: '16:9',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796611142/uploads/dzyirbcujoulqeku35yi.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796611142/uploads/dzyirbcujoulqeku35yi.mp4'),
  },
  {
    id: 'va-RTaPIe2MjV5J3warSfhr-2',
    label: 'Chronos & Nebula Watch Collection #02',
    category: 'WATCHES',
    aspect: '16:9',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796611229/uploads/fpktbbgsfgmebhweh18j.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796611229/uploads/fpktbbgsfgmebhweh18j.mp4'),
  },
  {
    id: 'va-RTaPIe2MjV5J3warSfhr-3',
    label: 'Chronos & Nebula Watch Collection #03',
    category: 'WATCHES',
    aspect: '16:9',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796611256/uploads/gxdgf6rhavemmm9ks6w3.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796611256/uploads/gxdgf6rhavemmm9ks6w3.mp4'),
  },
  {
    id: 'va-RTaPIe2MjV5J3warSfhr-4',
    label: 'Chronos & Nebula Watch Collection #04',
    category: 'WATCHES',
    aspect: '16:9',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796611297/uploads/ms2zwru15ofyjafey6bw.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796611297/uploads/ms2zwru15ofyjafey6bw.mp4'),
  },
  {
    id: 'va-RTaPIe2MjV5J3warSfhr-5',
    label: 'Chronos & Nebula Watch Collection #05',
    category: 'WATCHES',
    aspect: '16:9',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796611332/uploads/nnwpek1j2lqjki18vxf7.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796611332/uploads/nnwpek1j2lqjki18vxf7.mp4'),
  },
  {
    id: 'local-smart-watch-16-9',
    label: 'Swiss Chronograph Exploded 16:9',
    category: 'WATCHES',
    aspect: '16:9',
    badge: '60FPS Local',
    source: 'studio-local',
    url: '/v8_video_16_9/Smart_Watch_16_9.mp4',
    posterUrl: '',
  },
  {
    id: 'local-smart-watch-macro',
    label: 'Gold Tourbillon Macro Studio',
    category: 'WATCHES',
    aspect: '16:9',
    badge: '60FPS Local',
    source: 'studio-local',
    url: '/v8_video_16_9/v8_smart_watch.mp4',
    posterUrl: '',
  },

  // ── AUTOMOTIVE (Verified Local Luxury SUV + Motion Showcase) ──────────────
  {
    id: 'local-bmw-x7',
    label: 'Luxury SUV Showroom Reveal',
    category: 'AUTOMOTIVE',
    aspect: '16:9',
    badge: '60FPS Local',
    source: 'studio-local',
    url: '/v8_video_16_9/v8_BMW_x7.mp4',
    posterUrl: '',
  },

  // ── LUXURY & CULINARY (Live /video-ads Cloudinary + Verified Local) ───────
  {
    id: 'va-3KgVPp0YZPrDEKtg7Az7-1',
    label: 'Parisian Atrium & Couture Gala #01',
    category: 'LUXURY & CULINARY',
    aspect: '9:16',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796599670/uploads/glcmg33u5o0beipaeyg3.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796599670/uploads/glcmg33u5o0beipaeyg3.mp4'),
  },
  {
    id: 'va-3KgVPp0YZPrDEKtg7Az7-2',
    label: 'Parisian Atrium & Couture Gala #02',
    category: 'LUXURY & CULINARY',
    aspect: '9:16',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796599682/uploads/j1sqc35ypvdgzfyz24ed.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796599682/uploads/j1sqc35ypvdgzfyz24ed.mp4'),
  },
  {
    id: 'va-3KgVPp0YZPrDEKtg7Az7-3',
    label: 'Parisian Atrium & Couture Gala #03',
    category: 'LUXURY & CULINARY',
    aspect: '9:16',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796599695/uploads/hvdsinp95e6wbugunrcb.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796599695/uploads/hvdsinp95e6wbugunrcb.mp4'),
  },
  {
    id: 'va-3KgVPp0YZPrDEKtg7Az7-4',
    label: 'Parisian Atrium & Couture Gala #04',
    category: 'LUXURY & CULINARY',
    aspect: '9:16',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796599708/uploads/ec2skbtxugvilwgc8uaa.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796599708/uploads/ec2skbtxugvilwgc8uaa.mp4'),
  },
  {
    id: 'va-3KgVPp0YZPrDEKtg7Az7-5',
    label: 'Parisian Atrium & Couture Gala #05',
    category: 'LUXURY & CULINARY',
    aspect: '9:16',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796599721/uploads/qa7y02v2idkxcu6exr11.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796599721/uploads/qa7y02v2idkxcu6exr11.mp4'),
  },
  {
    id: 'va-miVOWq86qrJ5d8eRCyoN-1',
    label: 'Chandelier Resort & Runway #01',
    category: 'LUXURY & CULINARY',
    aspect: '16:9',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796519187/uploads/wevlvdqxphs0yikwfvk1.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796519187/uploads/wevlvdqxphs0yikwfvk1.mp4'),
  },
  {
    id: 'va-miVOWq86qrJ5d8eRCyoN-2',
    label: 'Chandelier Resort & Runway #02',
    category: 'LUXURY & CULINARY',
    aspect: '16:9',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796519178/uploads/yjededhdzfmcyyjiiqiu.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796519178/uploads/yjededhdzfmcyyjiiqiu.mp4'),
  },
  {
    id: 'va-miVOWq86qrJ5d8eRCyoN-3',
    label: 'Chandelier Resort & Runway #03',
    category: 'LUXURY & CULINARY',
    aspect: '16:9',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796531442/uploads/gvyc240mm9nnfsmlk79b.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796531442/uploads/gvyc240mm9nnfsmlk79b.mp4'),
  },
  {
    id: 'va-O87DHbXVnTLY2sdBdJZG-1',
    label: 'Citrus Splash Brutalist Commercial',
    category: 'LUXURY & CULINARY',
    aspect: '16:9',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796705323/uploads/jfc820itdp89aro7ju1s.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796705323/uploads/jfc820itdp89aro7ju1s.mp4'),
  },
  {
    id: 'va-kP24BwFA2oRWeYir3Tep-1',
    label: 'Tropical Mango Macro Cinema',
    category: 'LUXURY & CULINARY',
    aspect: '9:16',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796914167/uploads/ejoqtdz3nmmjn9brttc7.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796914167/uploads/ejoqtdz3nmmjn9brttc7.mp4'),
  },
  {
    id: 'va-X0rTsHxUETnxcZyAenAZ-1',
    label: 'Praetorian Beverage & Armor Spec Ad',
    category: 'LUXURY & CULINARY',
    aspect: '9:16',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796528735/uploads/jtwm5ud2x1qulxan5coi.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796528735/uploads/jtwm5ud2x1qulxan5coi.mp4'),
  },
  {
    id: 'va-5mDeFgwn9tSUlDaFlM9R-1',
    label: 'Luxury Brand Spec Commercial #01',
    category: 'LUXURY & CULINARY',
    aspect: '16:9',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796598485/uploads/zxcqkdlh884akk0o1fg0.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796598485/uploads/zxcqkdlh884akk0o1fg0.mp4'),
  },
  {
    id: 'va-LHqYP0UEyBnlRGoU1Za7-1',
    label: 'Vertical Luxury Spec Reel #02',
    category: 'LUXURY & CULINARY',
    aspect: '9:16',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796889822/uploads/aftjtipwen3puwozjtzk.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796889822/uploads/aftjtipwen3puwozjtzk.mp4'),
  },
  {
    id: 'va-RLgZk0WxH0ZZf0ri2CND-1',
    label: 'Directorial Cinema Spec #03',
    category: 'LUXURY & CULINARY',
    aspect: '16:9',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796640131/uploads/galflyg1wu5w0do9t3gn.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796640131/uploads/galflyg1wu5w0do9t3gn.mp4'),
  },
  {
    id: 'va-djbvrvuvUzim9cJGJCOU-1',
    label: 'Directorial Cinema Spec #04',
    category: 'LUXURY & CULINARY',
    aspect: '16:9',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796713434/uploads/xjtkux5hpzjxhporare3.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796713434/uploads/xjtkux5hpzjxhporare3.mp4'),
  },
  {
    id: 'va-iE1pV09domGQNfhQqbkP-1',
    label: 'Directorial Cinema Spec #05',
    category: 'LUXURY & CULINARY',
    aspect: '16:9',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796602405/uploads/tqvlziurih1qvd0hyak7.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796602405/uploads/tqvlziurih1qvd0hyak7.mp4'),
  },
  {
    id: 'va-incoYNXVkUurnMP6UsNh-1',
    label: 'Directorial Cinema Spec #06',
    category: 'LUXURY & CULINARY',
    aspect: '16:9',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796640065/uploads/k1sggzdnrwms9xarlz7d.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796640065/uploads/k1sggzdnrwms9xarlz7d.mp4'),
  },
  {
    id: 'va-Qb5Lb1vFEQhGa83DrwVe-1',
    label: 'Commercial Master Clip #10',
    category: 'LUXURY & CULINARY',
    aspect: '16:9',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796720816/uploads/xwojgslknv0ss7upw5dr.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796720816/uploads/xwojgslknv0ss7upw5dr.mp4'),
  },
  {
    id: 'va-OtniNVm95E94GuOkDQjI-1',
    label: 'Vertical Spec Showcase #12',
    category: 'LUXURY & CULINARY',
    aspect: '9:16',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796720981/uploads/si7fz87su8cwqmbnl9qn.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796720981/uploads/si7fz87su8cwqmbnl9qn.mp4'),
  },
  {
    id: 'va-zV9A4bIpjfwfe3bwmPvg-1',
    label: 'Vertical Luxury Showcase #13',
    category: 'LUXURY & CULINARY',
    aspect: '9:16',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796720944/uploads/m7ckntxsaeamkppqbelg.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796720944/uploads/m7ckntxsaeamkppqbelg.mp4'),
  },
  {
    id: 'va-nuc6uRQDnKJjOin4jWqN-1',
    label: 'V10 Commercial Motion Master',
    category: 'LUXURY & CULINARY',
    aspect: '16:9',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796848843/uploads/tbc2l308jlyzxa7pxcnw.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796848843/uploads/tbc2l308jlyzxa7pxcnw.mp4'),
  },
  {
    id: 'local-culinary',
    label: 'V10 Culinary Cinema (WebM)',
    category: 'LUXURY & CULINARY',
    aspect: '16:9',
    badge: '60FPS Local',
    source: 'studio-local',
    url: '/videos/v10-food-ui.webm',
    posterUrl: '',
  },
  {
    id: 'local-coffee',
    label: 'V10 Espresso Macro (WebM)',
    category: 'LUXURY & CULINARY',
    aspect: '16:9',
    badge: '60FPS Local',
    source: 'studio-local',
    url: '/videos/coffe.webm',
    posterUrl: '',
  },
  {
    id: 'local-crystal',
    label: 'Crystal Orchestra Macro',
    category: 'LUXURY & CULINARY',
    aspect: '16:9',
    badge: '60FPS Local',
    source: 'studio-local',
    url: '/v8_video_16_9/Crystal Orchestra.mp4',
    posterUrl: '',
  },

  // ── TECH & OOH (Live /video-ads Cloudinary + Verified Local OOH/Tech) ─────
  {
    id: 'va-C9INWxFMRLLMfLuzRojV-1',
    label: 'Neon Blue Cyber-Couture Reel',
    category: 'TECH & OOH',
    aspect: '16:9',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796531161/uploads/mkdktwzbxgyotciwkcls.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796531161/uploads/mkdktwzbxgyotciwkcls.mp4'),
  },
  {
    id: 'va-eeHyS8VXWTnYmj3F1aU1-1',
    label: 'V10 Magic Motion FX Master',
    category: 'TECH & OOH',
    aspect: '16:9',
    badge: '/video-ads · 4K',
    source: 'video-ads',
    url: 'https://res.cloudinary.com/drllxycnh/video/upload/v1796531322/uploads/iwbbsmni5p4jzad6kvfk.mp4',
    posterUrl: toCloudinaryVideoPoster('https://res.cloudinary.com/drllxycnh/video/upload/v1796531322/uploads/iwbbsmni5p4jzad6kvfk.mp4'),
  },
  {
    id: 'local-glass-plaque',
    label: 'V10 Glass Plaque 3D (WebM)',
    category: 'TECH & OOH',
    aspect: '16:9',
    badge: '60FPS Local',
    source: 'studio-local',
    url: '/videos/v10-glass-plaque.webm',
    posterUrl: '',
  },
  {
    id: 'local-billboard-ui',
    label: 'V10 OOH Billboard Motion (WebM)',
    category: 'TECH & OOH',
    aspect: '16:9',
    badge: '60FPS Local',
    source: 'studio-local',
    url: '/videos/v10-billboard-ui.webm',
    posterUrl: '',
  },
  {
    id: 'local-ai-agents',
    label: 'V10 Neural Core Showcase (WebM)',
    category: 'TECH & OOH',
    aspect: '16:9',
    badge: '60FPS Local',
    source: 'studio-local',
    url: '/videos/v10-ai-agents.webm',
    posterUrl: '',
  },
  {
    id: 'local-kling',
    label: 'Cinema Motion Reel (MP4)',
    category: 'TECH & OOH',
    aspect: '16:9',
    badge: '60FPS Local',
    source: 'studio-local',
    url: '/kling.mp4',
    posterUrl: '',
  },
  {
    id: 'local-obsidian',
    label: 'Liquid Obsidian Surface (MP4)',
    category: 'TECH & OOH',
    aspect: '16:9',
    badge: '60FPS Local',
    source: 'studio-local',
    url: '/v8-liquid-obsidian.mp4',
    posterUrl: '',
  },
];

function parseFirestoreVideoAds(docs) {
  const results = [];
  const seenUrls = new Set();

  for (const doc of docs || []) {
    const f = doc.fields || {};
    const docId = doc.name?.split('/').pop() || 'clip';
    const rawTitle = String(readFsValue(f.title) || '').trim();
    const badge = String(readFsValue(f.badge) || '').trim();
    const categoryTag = String(readFsValue(f.categoryTag) || '').trim();
    const desc = String(readFsValue(f.desc) || '').trim();
    const aspectRaw = String(readFsValue(f.aspect) || '16:9').trim();
    const aspect = /9\s*[:x_]\s*16/i.test(aspectRaw) ? '9:16' : '16:9';

    const mainUrl = String(readFsValue(f.previewVideoUrl) || '').trim();
    const extraUrls = Array.isArray(readFsValue(f.extraVideoUrls))
      ? readFsValue(f.extraVideoUrls).filter((u) => typeof u === 'string' && u.trim())
      : [];

    const allUrls = [mainUrl, ...extraUrls].filter(Boolean);
    const category = classifyVideoCategory({ title: rawTitle, badge, categoryTag, desc });

    allUrls.forEach((rawUrl, idx) => {
      const key = canonicalVideoUrl(rawUrl);
      if (!key || seenUrls.has(key)) return;
      seenUrls.add(key);

      results.push({
        id: `live-va-${docId.slice(0, 12)}-${idx + 1}`,
        label: buildReadableClipLabel(rawTitle, badge, aspect, idx, allUrls.length),
        category,
        aspect,
        badge: '/video-ads · LIVE',
        source: 'video-ads',
        url: rawUrl,
        posterUrl: toCloudinaryVideoPoster(rawUrl, 480),
      });
    });
  }

  return results;
}

function readStoredNumber(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return 0;
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

function readStoredDynamicItems() {
  try {
    const raw = window.localStorage.getItem(STORAGE_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => Boolean(item?.url));
  } catch {
    return [];
  }
}

/**
 * Automated 5-Day Live `/video-ads` Catalog Refresh Hook (`useFiveDayVideoAdsCatalogSync`)
 * - Fetches live Firestore `v10_motion_studio_items` on mount (if 5-day TTL elapsed) or
 *   when triggered manually via `syncNow({ manual: true })`.
 * - Automatically surfaces newly published `/video-ads` Cloudinary clips with `.webp`
 *   poster frames, categories, and CORS-safe extraction URLs inside Studio #2.
 */
export function useFiveDayVideoAdsCatalogSync({ onSynced } = {}) {
  const [lastSyncAt, setLastSyncAt] = useState(() => readStoredNumber(STORAGE_SYNC_AT_KEY));
  const [liveDiscovered, setLiveDiscovered] = useState(() => readStoredDynamicItems());
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState('');
  const [newClipsCount, setNewClipsCount] = useState(0);
  const syncingRef = useRef(false);

  const seedKeySet = useMemo(
    () => new Set(SEED_VIDEO_CATALOG.map((item) => canonicalVideoUrl(item.url))),
    []
  );

  // Known duplicate upload of Mango.mp4 in Firestore (`opqzGeBnKLVY2iVOAAFu`) already represented by `kP24BwFA2oRWeYir3Tep`
  const ignoredDuplicateUrls = useMemo(
    () =>
      new Set([
        canonicalVideoUrl('https://res.cloudinary.com/drllxycnh/video/upload/v1796914120/uploads/oljyzxchqvn8cpwckk6v.mp4'),
      ]),
    []
  );

  const samples = useMemo(() => {
    const seen = new Set();
    const merged = [];

    for (const item of liveDiscovered) {
      const key = canonicalVideoUrl(item.url);
      if (!key || seen.has(key) || ignoredDuplicateUrls.has(key)) continue;
      seen.add(key);
      merged.push({
        ...item,
        isNewOffer: !seedKeySet.has(key),
      });
    }

    for (const item of SEED_VIDEO_CATALOG) {
      const key = canonicalVideoUrl(item.url);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      merged.push(item);
    }

    return merged;
  }, [liveDiscovered, seedKeySet, ignoredDuplicateUrls]);

  const syncNow = useCallback(
    async ({ manual = false } = {}) => {
      if (syncingRef.current) return null;
      syncingRef.current = true;
      setIsSyncing(true);
      setSyncError('');
      try {
        const res = await fetch(FIRESTORE_VIDEO_ADS_URL, {
          signal: AbortSignal.timeout(15000),
        });
        if (!res.ok) throw new Error(`Video catalog HTTP ${res.status}`);
        const json = await res.json();
        const freshClips = parseFirestoreVideoAds(json.documents || []).filter(
          (item) => !ignoredDuplicateUrls.has(canonicalVideoUrl(item.url))
        );

        const newlyAdded = freshClips.filter(
          (item) => !seedKeySet.has(canonicalVideoUrl(item.url))
        );
        const now = Date.now();

        setLiveDiscovered(newlyAdded);
        setNewClipsCount(newlyAdded.length);
        setLastSyncAt(now);

        try {
          window.localStorage.setItem(STORAGE_SYNC_AT_KEY, String(now));
          window.localStorage.setItem(STORAGE_CACHE_KEY, JSON.stringify(newlyAdded));
        } catch {
          // Ignore private-browsing quota errors
        }

        const summary = {
          totalLive: freshClips.length,
          newlyDiscovered: newlyAdded.length,
          syncedAt: now,
          manual,
        };
        if (onSynced) onSynced(summary);
        return summary;
      } catch (err) {
        const msg = err?.message || 'Live /video-ads sync offline';
        setSyncError(msg);
        return null;
      } finally {
        syncingRef.current = false;
        setIsSyncing(false);
      }
    },
    [onSynced, seedKeySet, ignoredDuplicateUrls]
  );

  // Automatic 5-day elapsed check on studio mount
  useEffect(() => {
    const stored = readStoredNumber(STORAGE_SYNC_AT_KEY);
    const elapsed = stored ? Date.now() - stored : FIVE_DAYS_MS;
    if (!stored || elapsed >= FIVE_DAYS_MS) {
      const timer = window.setTimeout(() => {
        syncNow({ manual: false });
      }, 0);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [syncNow]);

  return {
    samples,
    isSyncing,
    syncError,
    lastSyncAt,
    newClipsCount,
    syncNow,
  };
}
