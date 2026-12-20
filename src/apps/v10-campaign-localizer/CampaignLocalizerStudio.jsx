import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { zipSync, strToU8 } from 'fflate';
import {
  AlertTriangle, ArrowUpRight, CheckCircle2, Coins, FileArchive, FileJson,
  FileText, FolderOpen, Globe2, Languages, RefreshCw, RotateCcw, ShieldCheck, Upload
} from 'lucide-react';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import {
  ALL_V10_ASSETS,
  V10AssetPicker,
  V10StockMasterBadge,
  getCategoryAssets,
  isAdCampaignCleanScene,
} from '../shared/V10AssetLibrary';
import {
  DEFAULT_AGENCY_BRAND,
  WhiteLabelAgencyBar,
  drawAgencyPdfHeader,
} from '../shared/WhiteLabelAgencyBar';

const UNICODE_FONT_STACK =
  '"Inter", "Segoe UI", "Noto Sans", "Noto Sans Arabic", "Tahoma", "Hiragino Sans", "Yu Gothic", "Microsoft YaHei", "PingFang SC", "Malgun Gothic", "Apple SD Gothic Neo", Arial, sans-serif';

const SLOT_LIMITS = {
  headline: { label: 'Headline', shortLabel: 'HEADLINE', max: 34 },
  subheadline: { label: 'Subheadline', shortLabel: 'SUBHEAD', max: 76 },
  cta: { label: 'CTA', shortLabel: 'CTA', max: 26 },
  legal: { label: 'Footnote', shortLabel: 'LEGAL', max: 66 },
};

const MARKET_DEFS = [
  { code: 'EN-US', name: 'United States', currency: 'USD', symbol: '$', rate: 1, rtl: false, suffix: false, sep: ',' },
  { code: 'EN-UK', name: 'United Kingdom', currency: 'GBP', symbol: '£', rate: 0.78, rtl: false, suffix: false, sep: ',' },
  { code: 'DE-DE', name: 'Germany', currency: 'EUR', symbol: ' €', rate: 0.92, rtl: false, suffix: true, sep: '.' },
  { code: 'FR-FR', name: 'France', currency: 'EUR', symbol: ' €', rate: 0.92, rtl: false, suffix: true, sep: ' ' },
  { code: 'IT-IT', name: 'Italy', currency: 'EUR', symbol: '€ ', rate: 0.92, rtl: false, suffix: false, sep: '.' },
  { code: 'ES-ES', name: 'Spain', currency: 'EUR', symbol: ' €', rate: 0.92, rtl: false, suffix: true, sep: '.' },
  { code: 'NL-NL', name: 'Netherlands', currency: 'EUR', symbol: '€ ', rate: 0.92, rtl: false, suffix: false, sep: '.' },
  { code: 'FR-CH', name: 'Switzerland', currency: 'CHF', symbol: 'CHF ', rate: 0.88, rtl: false, suffix: false, sep: "'" },
  { code: 'AR-AE', name: 'UAE (Arabic RTL)', currency: 'AED', symbol: 'AED ', rate: 3.67, rtl: true, suffix: false, sep: ',' },
  { code: 'JA-JP', name: 'Japan', currency: 'JPY', symbol: '¥', rate: 152, rtl: false, suffix: false, sep: ',' },
  { code: 'ZH-CN', name: 'China', currency: 'CNY', symbol: '¥', rate: 7.2, rtl: false, suffix: false, sep: ',' },
  { code: 'KO-KR', name: 'South Korea', currency: 'KRW', symbol: '₩', rate: 1360, rtl: false, suffix: false, sep: ',' },
  { code: 'PT-BR', name: 'Brazil', currency: 'BRL', symbol: 'R$ ', rate: 5.5, rtl: false, suffix: false, sep: '.' },
  { code: 'PL-PL', name: 'Poland', currency: 'PLN', symbol: ' zł', rate: 3.96, rtl: false, suffix: true, sep: ' ' },
  { code: 'SV-SE', name: 'Sweden', currency: 'SEK', symbol: ' kr', rate: 10.6, rtl: false, suffix: true, sep: ' ' },
  { code: 'SR-RS', name: 'Serbia', currency: 'RSD', symbol: ' RSD', rate: 109.7, rtl: false, suffix: true, sep: '.' },
];

const LEGACY_CODE_MAP = {
  DE: 'DE-DE',
  FR: 'FR-FR',
  IT: 'IT-IT',
  ES: 'ES-ES',
  NL: 'NL-NL',
  CH: 'FR-CH',
  'DE-CH': 'FR-CH',
  'AE-AR': 'AR-AE',
  JP: 'JA-JP',
  CN: 'ZH-CN',
  KR: 'KO-KR',
  PL: 'PL-PL',
  SE: 'SV-SE',
  SR: 'SR-RS',
};

const LUXURY_PRESETS = {
  horology: {
    id: 'horology',
    label: 'Swiss Tourbillon Horology',
    heroCategory: 'watches',
    baseUsdPrice: 48500,
    copies: {
      'EN-US': {
        headline: 'Sovereign Calibre 18K',
        subheadline: 'Hand-assembled in Geneva. Limited to 24 pieces.',
        cta: 'Reserve Private Viewing',
        legal: 'Certified Swiss Chronometer · Worldwide Concierge',
      },
      'EN-UK': {
        headline: 'Sovereign Calibre 18K',
        subheadline: 'Hand-finished in Geneva. Strictly 24 collectors.',
        cta: 'Book Mayfair Salon',
        legal: 'Geneva Seal Certified · Private Allocation Only',
      },
      'DE-DE': {
        headline: 'Souveränes Kaliber 18 Karat Manufaktur',
        subheadline: 'Meisterhafte Handfertigung in Genf. Weltweit streng limitiert auf 24 Sammlerstücke.',
        cta: 'Exklusive Privatbesichtigung vereinbaren',
        legal: 'Genfer Punze zertifiziert · Unverbindliche Preisempfehlung inkl. MwSt.',
      },
      'FR-FR': {
        headline: 'Calibre Souverain Or 18 Carats Manufacture',
        subheadline: 'Assemblé à la main à Genève. Édition strictement limitée à 24 exemplaires numérotés.',
        cta: 'Réserver une Présentation Privée',
        legal: 'Poinçon de Genève certifié · Allocation sur invitation uniquement',
      },
      'IT-IT': {
        headline: 'Calibro Sovrano Oro 18K',
        subheadline: 'Assemblato a mano a Ginevra. Edizione limitata a 24 esemplari.',
        cta: 'Prenota Visione Privata',
        legal: 'Certificato Poinçon de Genève · Boutique Milano e Ginevra',
      },
      'ES-ES': {
        headline: 'Calibre Soberano Oro 18K',
        subheadline: 'Ensamblado a mano en Ginebra. Limitado a 24 piezas numeradas.',
        cta: 'Solicitar Cita Privada',
        legal: 'Cronómetro Suizo Certificado · Servicio Privado Global',
      },
      'NL-NL': {
        headline: 'Soeverein Kaliber 18K',
        subheadline: 'Met de hand vervaardigd in Genève. Gelimiteerd tot 24 stuks.',
        cta: 'Plan Privébezichtiging',
        legal: 'Zwitsers Gecertificeerd · Exclusieve Collectie',
      },
      'FR-CH': {
        headline: 'Calibre Souverain 18K Genève',
        subheadline: 'Haute Horlogerie Manufacturée · Limitée à 24 Pièces.',
        cta: 'Rendez-vous Privé',
        legal: 'Poinçon de Genève · Boutique Rue du Rhône',
      },
      'AR-AE': {
        headline: 'كاليبر سوفيرين ذهب عيار 18',
        subheadline: 'صُنع يدوياً في جنيف بإصدار محدود من 24 قطعة فقط.',
        cta: 'احجز معاينة خاصة',
        legal: 'معتمد بختم جنيف السويسري · خدمة كبار الشخصيات دبي',
      },
      'JA-JP': {
        headline: 'ソブリン キャリバー 18K',
        subheadline: 'ジュネーブ熟練職人による手作業。世界限定24本。',
        cta: 'プライベート鑑賞を予約',
        legal: 'ジュネーブ・シール認定 · 銀座サロン限定案内',
      },
      'ZH-CN': {
        headline: '主权 18K 黄金陀飞轮',
        subheadline: '日内瓦手工精制，全球限量发行 24 枚。',
        cta: '预约私人鉴赏',
        legal: '日内瓦印记认证 · 全球尊享礼宾交付',
      },
      'KO-KR': {
        headline: '소버린 칼리버 18K',
        subheadline: '제네바 장인의 수작업. 전 세계 24점 한정 에디션.',
        cta: '프라이빗 뷰잉 예약',
        legal: '제네바 씰 공식 인증 · 청담 살롱 전용',
      },
      'PT-BR': {
        headline: 'Calibre Soberano Ouro 18K',
        subheadline: 'Montado à mão em Genebra. Limitado a 24 colecionadores.',
        cta: 'Agendar Visita Privada',
        legal: 'Cronômetro Suíço Certificado · Entrega Concierge',
      },
      'PL-PL': {
        headline: 'Suwerenny Kaliber Złoto 18-Karatowe Manufaktura',
        subheadline: 'Ręcznie składany w Genewie. Ściśle limitowana edycja zaledwie 24 numerowanych egzemplarzy.',
        cta: 'Zarezerwuj Prywatną Prezentację',
        legal: 'Certyfikat Pieczęci Genewskiej · Wyłącznie na zaproszenie',
      },
      'SV-SE': {
        headline: 'Suverän Kaliber 18K',
        subheadline: 'Handbyggd i Genève. Begränsad till 24 exemplar.',
        cta: 'Boka Privat Visning',
        legal: 'Schweizisk Kronometercertifierad · Stockholms Salong',
      },
      'SR-RS': {
        headline: 'Suvereni Kalibar 18K',
        subheadline: 'Ručno sklopljen u Ženevi. Ograničeno na 24 primerka.',
        cta: 'Zakaži Privatni Pregled',
        legal: 'Ženevski Žig Kvaliteta · Ekskluzivna Alokacija',
      },
    },
  },
  aviation: {
    id: 'aviation',
    label: 'Private Jet Fleet Charter',
    heroCategory: 'yachtsAndJets',
    baseUsdPrice: 18900,
    copies: {
      'EN-US': {
        headline: 'Direct Alpine Wing',
        subheadline: 'Nonstop ultra-long-range cabin. Departure in 90 minutes.',
        cta: 'Charter Now',
        legal: 'Wyvern Wingman Certified · 24/7 Flight Desk',
      },
      'EN-UK': {
        headline: 'Direct Alpine Wing',
        subheadline: 'Farnborough to St. Moritz nonstop. 90-minute readiness.',
        cta: 'Request Flight',
        legal: 'CAA & EASA Certified Private Aviation Fleet',
      },
      'DE-DE': {
        headline: 'Direktflug Privatjet Ultralangstrecke',
        subheadline: 'Nonstop-Kabinenkomfort nach Zürich & St. Moritz. Startbereit innerhalb von 90 Minuten.',
        cta: 'Sofortigen Privatflug anfragen',
        legal: 'EASA-zertifizierte Flotte · Inklusive persönlichem Bodenservice',
      },
      'FR-FR': {
        headline: 'Aviation Privée Long-Courrier Directe',
        subheadline: 'Cabine grand confort sans escale. Décollage garanti sous 90 minutes depuis Le Bourget.',
        cta: 'Réserver Votre Vol Privé',
        legal: 'Flotte Certifiée EASA · Conciergerie Aérienne 24h/24',
      },
      'IT-IT': {
        headline: 'Volo Privato Alpino Diretto',
        subheadline: 'Cabina a lungo raggio senza scalo. Decollo in 90 minuti.',
        cta: 'Prenota Volo',
        legal: 'Flotta Certificata EASA · Assistenza 24/7',
      },
      'ES-ES': {
        headline: 'Aviación Privada Directa',
        subheadline: 'Cabina de largo alcance sin escalas. Despegue en 90 minutos.',
        cta: 'Solicitar Vuelo',
        legal: 'Flota Certificada EASA · Servicio Privado 24/7',
      },
      'NL-NL': {
        headline: 'Directe Privéjet Vlucht',
        subheadline: 'Non-stop langeafstandscabine. Vertrek binnen 90 minuten.',
        cta: 'Boek Vlucht',
        legal: 'EASA-gecertificeerde Vloot · 24/7 Vluchtbegeleiding',
      },
      'FR-CH': {
        headline: 'Jet Privé Alpin Direct',
        subheadline: 'Genève · Zurich · Gstaad. Départ garanti en 90 minutes.',
        cta: 'Réserver un Jet',
        legal: 'Standards Suisses Aviation Privée · Ops 24h/24',
      },
      'AR-AE': {
        headline: 'طيران خاص مباشر فائق المدى',
        subheadline: 'مقصورة فاخرة بدون توقف. الإقلاع خلال 90 دقيقة من دبي.',
        cta: 'احجز رحلتك الخاصة',
        legal: 'أسطول معتمد دولياً · خدمة كبار الشخصيات على مدار الساعة',
      },
      'JA-JP': {
        headline: 'ダイレクト・プライベートジェット',
        subheadline: '超長距離キャビンでノンストップ移動。90分で離陸可能。',
        cta: 'チャーターを予約',
        legal: '国際安全基準認定 · 24時間専任コンシェルジュ',
      },
      'ZH-CN': {
        headline: '直飞洲际私人专机',
        subheadline: '超远程奢华客舱，90分钟极速起飞待命。',
        cta: '立即预订包机',
        legal: '国际航空安全认证 · 全天候专属飞行管家',
      },
      'KO-KR': {
        headline: '다이렉트 프라이빗 제트',
        subheadline: '초장거리 논스톱 캐빈. 90분 내 즉시 이륙 가능.',
        cta: '전세기 예약하기',
        legal: '국제 항공 안전 인증 · 24시간 전담 컨시어지',
      },
      'PT-BR': {
        headline: 'Jato Privado Direto',
        subheadline: 'Cabine de ultralongo alcance. Decolagem em 90 minutos.',
        cta: 'Solicitar Fretamento',
        legal: 'Frota Certificada Internacional · Concierge 24/7',
      },
      'PL-PL': {
        headline: 'Bezpośredni Prywatny Odrzutowiec Dalekiego Zasięgu',
        subheadline: 'Luksusowa kabina bez międzylądowań. Gotowość do startu w zaledwie 90 minut.',
        cta: 'Zarezerwuj Prywatny Lot',
        legal: 'Certyfikowana flota EASA · Całodobowa obsługa VIP',
      },
      'SV-SE': {
        headline: 'Direkt Privatjetflyg',
        subheadline: 'Nonstop långdistanskabin. Avgång inom 90 minuter.',
        cta: 'Boka Privatflyg',
        legal: 'EASA-certifierad flotta · Dygnet runt-service',
      },
      'SR-RS': {
        headline: 'Direktan Privatni Let',
        subheadline: 'Kabina ultradugog doleta bez presedanja. Poletanje za 90 minuta.',
        cta: 'Rezerviši Let',
        legal: 'EASA Sertifikovana Flota · 24/7 VIP Podrška',
      },
    },
  },
};

function formatIntegerWithSep(num, sep = ',') {
  const safe = Math.max(0, Math.round(Number(num) || 0));
  return String(safe).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}

function formatMarketPrice(baseUsd, market) {
  const val = Math.round(Math.max(0, Number(baseUsd) || 0) * market.rate);
  const formatted = formatIntegerWithSep(val, market.sep || ',');
  return market.suffix ? `${formatted}${market.symbol}` : `${market.symbol}${formatted}`;
}

function visualCharLength(str = '') {
  let len = 0;
  for (const ch of String(str || '')) {
    const cp = ch.codePointAt(0);
    if (
      (cp >= 0x3000 && cp <= 0x30ff) ||
      (cp >= 0x3400 && cp <= 0x9fff) ||
      (cp >= 0xac00 && cp <= 0xd7af) ||
      (cp >= 0xff00 && cp <= 0xffef)
    ) {
      len += 1.65;
    } else {
      len += 1;
    }
  }
  return Math.round(len);
}

function evaluateExpansion(enCopy, localCopy) {
  const fields = ['headline', 'subheadline', 'cta', 'legal'];
  const baseTotal = Math.max(
    1,
    fields.reduce((acc, f) => acc + visualCharLength(enCopy?.[f] || ''), 0)
  );
  const locTotal = fields.reduce((acc, f) => acc + visualCharLength(localCopy?.[f] || ''), 0);
  const overallPct = Math.round(((locTotal - baseTotal) / baseTotal) * 100);

  const slotMetrics = {};
  let worstSlotOverflow = null;

  for (const field of fields) {
    const limit = SLOT_LIMITS[field];
    const len = visualCharLength(localCopy?.[field] || '');
    const rawLen = String(localCopy?.[field] || '').length;
    const pctOver = len > limit.max ? Math.max(1, Math.round(((len - limit.max) / limit.max) * 100)) : 0;
    const metric = {
      field,
      label: limit.label,
      shortLabel: limit.shortLabel,
      len,
      rawLen,
      max: limit.max,
      pctOver,
      isOver: pctOver > 0,
    };
    slotMetrics[field] = metric;
    if (pctOver > 0 && (!worstSlotOverflow || pctOver > worstSlotOverflow.pctOver)) {
      worstSlotOverflow = metric;
    }
  }

  let level = 'SAFE LAYOUT';
  let color = 'emerald';
  let displayPct = overallPct;
  let badgeText = `${overallPct >= 0 ? '+' : ''}${overallPct}% SAFE LAYOUT`;
  let triggerReason = '';

  if (overallPct > 25 || worstSlotOverflow) {
    level = 'OVERFLOW RISK';
    color = 'rose';
    if (overallPct > 25) {
      displayPct = overallPct;
      badgeText = `+${overallPct}% OVERFLOW RISK`;
      triggerReason = worstSlotOverflow
        ? `${worstSlotOverflow.label} ${worstSlotOverflow.len}/${worstSlotOverflow.max}ch`
        : `+${overallPct}% vs EN-US`;
    } else {
      // Triggered by a specific UI slot exceeding capacity while overall expansion is <= 25%
      displayPct = worstSlotOverflow.pctOver;
      badgeText = `${worstSlotOverflow.shortLabel} +${worstSlotOverflow.pctOver}% OVERFLOW RISK`;
      triggerReason = `${worstSlotOverflow.label} ${worstSlotOverflow.len}/${worstSlotOverflow.max}ch`;
    }
  } else if (overallPct > 20) {
    level = 'TIGHT FIT';
    color = 'amber';
    displayPct = overallPct;
    badgeText = `+${overallPct}% TIGHT FIT`;
    triggerReason = `+${overallPct}% vs EN-US`;
  }

  // Honest visual gauge: EN-US baseline (+0%, 100%) sits at ~71% green; +40%+ hits 100% red
  const effectiveRatio = Math.max(
    100 + overallPct,
    worstSlotOverflow ? 100 + worstSlotOverflow.pctOver : 0
  );
  const barPct = Math.min(100, Math.max(12, Math.round((effectiveRatio / 140) * 100)));

  return {
    pct: overallPct,
    displayPct,
    level,
    color,
    badgeText,
    triggerReason,
    barPct,
    slotMetrics,
    worstSlotOverflow,
  };
}

function loadCanvasImage(src) {
  return new Promise((resolve, reject) => {
    if (!src) {
      reject(new Error('Empty image src'));
      return;
    }
    const el = new Image();
    if (/^https?:\/\//i.test(src)) {
      el.crossOrigin = 'anonymous';
    }
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = src;
  });
}

function wrapCanvasLines(ctx, text, maxWidth, maxLines = 2) {
  const clean = String(text || '').trim();
  if (!clean) return [''];
  // Handle CJK strings without spaces gracefully
  const hasSpaces = /\s/.test(clean);
  const tokens = hasSpaces ? clean.split(/\s+/) : Array.from(clean);
  const joiner = hasSpaces ? ' ' : '';
  const lines = [];
  let current = '';

  for (const tok of tokens) {
    const candidate = current ? `${current}${joiner}${tok}` : tok;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        if (lines.length >= maxLines - 1) {
          // Put remaining text on final line (clamped later by maxWidth in fillText)
          const idx = tokens.indexOf(tok);
          const rest = tokens.slice(idx).join(joiner);
          lines.push(rest);
          return lines.slice(0, maxLines);
        }
        current = tok;
      } else {
        current = tok;
      }
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

async function renderLocalizedBannerBytes(heroSrc, market, copy, formattedPrice, accentHex, agencyName, logoDataUrl) {
  const w = 1200;
  const h = 675;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, w, h);

  try {
    const img = await loadCanvasImage(heroSrc);
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  } catch {
    // keep obsidian fallback
  }

  // Luxury editorial scrim
  const grad = ctx.createLinearGradient(market.rtl ? w : 0, 0, market.rtl ? 0 : w, h);
  grad.addColorStop(0, 'rgba(7,9,14,0.90)');
  grad.addColorStop(0.55, 'rgba(7,9,14,0.56)');
  grad.addColorStop(1, 'rgba(7,9,14,0.22)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const anchorX = market.rtl ? w - 64 : 64;
  const maxTextW = w - 160;
  const accent = accentHex || '#D4AF37';

  // Optional Agency Logo + Market Tag
  let tagStartX = anchorX;
  if (logoDataUrl) {
    try {
      const logoImg = await loadCanvasImage(logoDataUrl);
      const box = 42;
      const lx = market.rtl ? anchorX - box : anchorX;
      ctx.fillStyle = 'rgba(9,11,16,0.75)';
      ctx.fillRect(lx - 4, 46, box + 8, box + 8);
      const ratio = Math.min(box / (logoImg.naturalWidth || box), box / (logoImg.naturalHeight || box));
      const lw = (logoImg.naturalWidth || box) * ratio;
      const lh = (logoImg.naturalHeight || box) * ratio;
      ctx.drawImage(logoImg, lx + (box - lw) / 2, 50 + (box - lh) / 2, lw, lh);
      tagStartX = market.rtl ? lx - 16 : lx + box + 16;
    } catch {
      // ignore logo error
    }
  }

  ctx.direction = market.rtl ? 'rtl' : 'ltr';
  ctx.textAlign = market.rtl ? 'right' : 'left';

  ctx.fillStyle = accent;
  ctx.font = `700 18px ${UNICODE_FONT_STACK}`;
  ctx.fillText(
    `${agencyName.toUpperCase()}  ·  ${market.code} (${market.name.toUpperCase()})`,
    tagStartX,
    78,
    maxTextW - 120
  );

  // Price badge (top opposite corner, isolated LTR so currency digits never reverse)
  ctx.save();
  ctx.direction = 'ltr';
  ctx.font = `900 30px ${UNICODE_FONT_STACK}`;
  const priceTextW = ctx.measureText(formattedPrice).width;
  const pricePadX = 22;
  const priceBoxW = Math.min(420, priceTextW + pricePadX * 2);
  const priceBoxX = market.rtl ? 64 : w - 64 - priceBoxW;
  ctx.fillStyle = 'rgba(7,9,14,0.82)';
  ctx.fillRect(priceBoxX, 46, priceBoxW, 52);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(priceBoxX, 46, priceBoxW, 52);
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText(formattedPrice, priceBoxX + priceBoxW / 2, 82, priceBoxW - 16);
  ctx.restore();

  // Headline (up to 2 wrapped lines)
  ctx.direction = market.rtl ? 'rtl' : 'ltr';
  ctx.textAlign = market.rtl ? 'right' : 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 50px ${UNICODE_FONT_STACK}`;
  const headlineLines = wrapCanvasLines(ctx, copy.headline, maxTextW, 2);
  let cursorY = headlineLines.length > 1 ? 215 : 245;
  for (const ln of headlineLines) {
    ctx.fillText(ln, anchorX, cursorY, maxTextW);
    cursorY += 60;
  }

  // Subheadline (up to 2 wrapped lines)
  ctx.fillStyle = '#E2E8F0';
  ctx.font = `500 24px ${UNICODE_FONT_STACK}`;
  const subLines = wrapCanvasLines(ctx, copy.subheadline, maxTextW, 2);
  cursorY += 12;
  for (const ln of subLines) {
    ctx.fillText(ln, anchorX, cursorY, maxTextW);
    cursorY += 34;
  }

  // CTA pill sized dynamically from real measured text width
  ctx.font = `900 20px ${UNICODE_FONT_STACK}`;
  const measuredCtaW = ctx.measureText(copy.cta || '').width;
  const ctaW = Math.min(540, Math.max(220, Math.round(measuredCtaW + 64)));
  const pillX = market.rtl ? anchorX - ctaW : anchorX;
  const pillY = Math.min(480, Math.max(410, cursorY + 26));
  ctx.fillStyle = accent;
  ctx.fillRect(pillX, pillY, ctaW, 60);
  ctx.fillStyle = '#090b10';
  ctx.textAlign = 'center';
  ctx.fillText(copy.cta || '', pillX + ctaW / 2, pillY + 37, ctaW - 28);

  // Legal Footnote
  ctx.textAlign = market.rtl ? 'right' : 'left';
  ctx.fillStyle = '#94A3B8';
  ctx.font = `500 15px ${UNICODE_FONT_STACK}`;
  ctx.fillText(copy.legal || '', anchorX, h - 40, maxTextW);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  return new Uint8Array(await blob.arrayBuffer());
}

/**
 * Renders the 16-Market Localization Matrix Table onto a crisp 3x high-DPI HTML5 Canvas
 * so Arabic RTL, CJK (Japanese/Chinese/Korean), Serbian (čćžšđ), Polish (łężśą), and
 * authentic currency symbols (€ £ ¥ ₩ zł RSD) embed into the QA PDF with 100% fidelity.
 */
function renderUnicodeQaMatrixJpeg(evaluations, accentHex) {
  const scale = 3;
  const ptW = 515;
  const headerH = 24;
  const rowH = 37;
  const ptH = headerH + evaluations.length * rowH;

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(ptW * scale);
  canvas.height = Math.round(ptH * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, ptW, ptH);

  // Table header
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, ptW, headerH);
  ctx.font = `700 7.5px ${UNICODE_FONT_STACK}`;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText('MARKET', 8, headerH / 2);
  ctx.fillText('LOCAL PRICE', 94, headerH / 2);
  ctx.fillText('EXPANSION', 176, headerH / 2);
  ctx.fillText('NATIVE UNICODE HEADLINE & CTA', 238, headerH / 2);
  ctx.fillStyle = accentHex || '#D4AF37';
  ctx.textAlign = 'right';
  ctx.fillText('QA STATUS', ptW - 8, headerH / 2);

  evaluations.forEach((ev, idx) => {
    const y = headerH + idx * rowH;
    ctx.fillStyle = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
    ctx.fillRect(0, y, ptW, rowH);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 0.5;
    ctx.strokeRect(0.25, y + 0.25, ptW - 0.5, rowH - 0.5);

    const statusCol =
      ev.stress.color === 'rose' ? '#dc2626' : ev.stress.color === 'amber' ? '#d97706' : '#059669';

    // Col 1: Market code + name
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0f172a';
    ctx.font = `700 8px ${UNICODE_FONT_STACK}`;
    const codeTag = `${ev.market.code}${ev.market.rtl ? ' (RTL)' : ''}${ev.isModified ? ' *' : ''}`;
    ctx.fillText(codeTag, 8, y + 12.5, 82);
    ctx.fillStyle = '#64748b';
    ctx.font = `500 6.5px ${UNICODE_FONT_STACK}`;
    ctx.fillText(ev.market.name, 8, y + 24.5, 82);

    // Col 2: Local Price
    ctx.fillStyle = '#0f172a';
    ctx.font = `700 7.8px ${UNICODE_FONT_STACK}`;
    ctx.fillText(ev.priceStr, 94, y + 13.5, 78);
    ctx.fillStyle = ev.isCustomPrice ? '#d97706' : '#64748b';
    ctx.font = `600 6px ${UNICODE_FONT_STACK}`;
    ctx.fillText(ev.isCustomPrice ? `${ev.market.currency} · Custom` : `${ev.market.currency} · Auto FX`, 94, y + 25, 78);

    // Col 3: Expansion %
    ctx.fillStyle = statusCol;
    ctx.font = `700 8.2px ${UNICODE_FONT_STACK}`;
    const pctLabel = `${ev.stress.pct >= 0 ? '+' : ''}${ev.stress.pct}%`;
    ctx.fillText(pctLabel, 176, y + 13.5, 56);
    ctx.fillStyle = '#64748b';
    ctx.font = `500 6px ${UNICODE_FONT_STACK}`;
    ctx.fillText(
      ev.stress.triggerReason || `${ev.stress.slotMetrics.headline.len}/${SLOT_LIMITS.headline.max}ch`,
      176,
      y + 25,
      58
    );

    // Col 4: Native Unicode Headline & CTA (true RTL shaping for Arabic!)
    ctx.save();
    if (ev.market.rtl) {
      ctx.direction = 'rtl';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#0f172a';
      ctx.font = `700 8px ${UNICODE_FONT_STACK}`;
      ctx.fillText(ev.copy.headline || '', 418, y + 13, 180);
      ctx.fillStyle = '#475569';
      ctx.font = `500 6.8px ${UNICODE_FONT_STACK}`;
      ctx.fillText(`CTA: ${ev.copy.cta || ''}`, 418, y + 25, 180);
    } else {
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#0f172a';
      ctx.font = `700 7.8px ${UNICODE_FONT_STACK}`;
      ctx.fillText(ev.copy.headline || '', 238, y + 13, 182);
      ctx.fillStyle = '#475569';
      ctx.font = `500 6.6px ${UNICODE_FONT_STACK}`;
      ctx.fillText(`CTA: ${ev.copy.cta || ''}`, 238, y + 25, 182);
    }
    ctx.restore();

    // Col 5: QA Status Pill
    ctx.direction = 'ltr';
    ctx.textAlign = 'right';
    ctx.fillStyle = statusCol;
    ctx.font = `700 7px ${UNICODE_FONT_STACK}`;
    ctx.fillText(ev.stress.badgeText, ptW - 8, y + 18.5, 90);
  });

  const dataUrl = canvas.toDataURL('image/jpeg', 0.96);
  const base64 = dataUrl.split(',')[1];
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return { bytes, width: canvas.width, height: canvas.height, ptW, ptH };
}

function migrateMarketMap(rawMap) {
  if (!rawMap || typeof rawMap !== 'object') return {};
  const next = {};
  for (const [k, v] of Object.entries(rawMap)) {
    const mapped = LEGACY_CODE_MAP[k] || k;
    next[mapped] = v;
  }
  return next;
}

export default function CampaignLocalizerStudio({ isProUnlocked, isAdmin, openLicenseModal }) {
  const initialPresetId = useMemo(() => {
    if (typeof window === 'undefined') return 'horology';
    const requested = new URLSearchParams(window.location.search).get('preset');
    return requested && LUXURY_PRESETS[requested] ? requested : 'horology';
  }, []);

  const defaultHeroForPreset = useCallback((pId) => {
    const cat = LUXURY_PRESETS[pId]?.heroCategory || 'watches';
    const assets = getCategoryAssets(cat).filter(isAdCampaignCleanScene);
    if (assets[0]?.src) return assets[0].src;
    const fallback = ALL_V10_ASSETS.find(isAdCampaignCleanScene);
    return fallback?.src || '/og/og-campaign-localizer.webp';
  }, []);

  const [brand, setBrand] = useState({ ...DEFAULT_AGENCY_BRAND });
  const [heroSrc, setHeroSrc] = useState(() => defaultHeroForPreset(initialPresetId));
  const [isCustomHeroActive, setIsCustomHeroActive] = useState(false);
  const [userUploads, setUserUploads] = useState([]);
  const [presetId, setPresetId] = useState(initialPresetId);
  const [baseUsdPrice, setBaseUsdPrice] = useState(() => LUXURY_PRESETS[initialPresetId].baseUsdPrice);
  const [copies, setCopies] = useState(() => structuredClone(LUXURY_PRESETS[initialPresetId].copies));
  const [priceOverrides, setPriceOverrides] = useState({});
  const [selectedMarket, setSelectedMarket] = useState('DE-DE');
  const [filterMode, setFilterMode] = useState('all'); // all | overflow
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');

  const heroUploadRef = useRef(null);
  const jsonInputRef = useRef(null);

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3600);
  }, []);

  const applyPreset = (id) => {
    const p = LUXURY_PRESETS[id];
    if (!p) return;
    setPresetId(id);
    setBaseUsdPrice(p.baseUsdPrice);
    setCopies(structuredClone(p.copies));
    setPriceOverrides({});
    if (!isCustomHeroActive) {
      setHeroSrc(defaultHeroForPreset(id));
    }
    notify(`Loaded "${p.label}" 16-market preset`);
  };

  const enBaseline = useMemo(
    () => copies['EN-US'] || { headline: '', subheadline: '', cta: '', legal: '' },
    [copies]
  );

  const marketEvaluations = useMemo(() => {
    const presetCopies = LUXURY_PRESETS[presetId]?.copies || {};
    return MARKET_DEFS.map((m) => {
      const copy = copies[m.code] || enBaseline;
      const stress = evaluateExpansion(enBaseline, copy);
      const autoPriceStr = formatMarketPrice(baseUsdPrice, m);
      const customPrice = priceOverrides[m.code];
      const isCustomPrice = typeof customPrice === 'string' && customPrice.trim() !== '';
      const priceStr = isCustomPrice ? customPrice : autoPriceStr;
      const presetCopy = presetCopies[m.code];
      const isCopyModified = Boolean(
        presetCopy &&
          (copy.headline !== presetCopy.headline ||
            copy.subheadline !== presetCopy.subheadline ||
            copy.cta !== presetCopy.cta ||
            copy.legal !== presetCopy.legal)
      );
      const isModified = isCopyModified || isCustomPrice;
      return {
        market: m,
        copy,
        stress,
        priceStr,
        autoPriceStr,
        isCustomPrice,
        isCopyModified,
        isModified,
      };
    });
  }, [copies, enBaseline, baseUsdPrice, priceOverrides, presetId]);

  const overflowCount = useMemo(
    () => marketEvaluations.filter((e) => e.stress.level === 'OVERFLOW RISK').length,
    [marketEvaluations]
  );

  const warningCount = useMemo(
    () => marketEvaluations.filter((e) => e.stress.level !== 'SAFE LAYOUT').length,
    [marketEvaluations]
  );

  const customPriceCount = useMemo(
    () => Object.values(priceOverrides).filter((v) => typeof v === 'string' && v.trim() !== '').length,
    [priceOverrides]
  );

  const visibleMarkets = useMemo(
    () =>
      filterMode === 'overflow'
        ? marketEvaluations.filter((e) => e.stress.level !== 'SAFE LAYOUT')
        : marketEvaluations,
    [marketEvaluations, filterMode]
  );

  const activeEval =
    marketEvaluations.find((e) => e.market.code === selectedMarket) || marketEvaluations[0];

  const updateMarketCopy = (code, field, value) => {
    setCopies((prev) => ({
      ...prev,
      [code]: { ...(prev[code] || enBaseline), [field]: value },
    }));
  };

  const updateMarketPrice = (code, value) => {
    setPriceOverrides((prev) => {
      const next = { ...prev };
      if (!value || !value.trim()) {
        delete next[code];
      } else {
        next[code] = value;
      }
      return next;
    });
  };

  const resetMarketPriceToAuto = (code) => {
    setPriceOverrides((prev) => {
      if (!(code in prev)) return prev;
      const next = { ...prev };
      delete next[code];
      return next;
    });
    notify(`Reset ${code} local price to Auto FX`);
  };

  const recalculateAllMarketsFx = () => {
    setPriceOverrides({});
    notify(`Recalculated all 16 markets from $${formatIntegerWithSep(baseUsdPrice, ',')} USD`);
  };

  const resetMarketToPreset = (code) => {
    const presetCopy = LUXURY_PRESETS[presetId]?.copies?.[code];
    if (presetCopy) {
      setCopies((prev) => ({
        ...prev,
        [code]: { ...presetCopy },
      }));
    }
    setPriceOverrides((prev) => {
      if (!(code in prev)) return prev;
      const next = { ...prev };
      delete next[code];
      return next;
    });
    notify(`Restored ${code} to "${LUXURY_PRESETS[presetId]?.label || 'preset'}" default`);
  };

  const handleHeroUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Please choose an image file (PNG, JPG, WebP)');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const dataUrl = reader.result;
        const uploadEntry = {
          id: `custom-upload-${Date.now()}`,
          label: file.name.replace(/\.[^.]+$/, ''),
          bundle: 'Custom Upload',
          category: 'userUploads',
          src: dataUrl,
          thumb: dataUrl,
        };
        setUserUploads((prev) => [uploadEntry, ...prev]);
        setHeroSrc(dataUrl);
        setIsCustomHeroActive(true);
        notify(`Updated campaign hero to "${file.name}"`);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemoveUserUpload = useCallback(
    (uploadId) => {
      setUserUploads((prev) => prev.filter((u) => u.id !== uploadId));
    },
    []
  );

  const buildQaPdfBlob = async () => {
    const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#ffffff' });
    const logoJpeg =
      brand.enabled && brand.logoDataUrl ? await imageUrlToPdfJpeg(brand.logoDataUrl, 160, 160) : null;
    const accent = brand.enabled && brand.accentColor ? brand.accentColor : '#D4AF37';
    const presetLabel = LUXURY_PRESETS[presetId]?.label || 'Custom Campaign';

    drawAgencyPdfHeader(pdf, brand, {
      title: '16-MARKET LOCALIZATION & LAYOUT STRESS QA REPORT',
      subtitle: `${presetLabel.toUpperCase()}  |  BASE PRICE: $${formatIntegerWithSep(baseUsdPrice, ',')} USD`,
      docRef: `LOC-16-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`,
      logoJpeg,
      isProUnlocked,
    });

    const ySummary = 108;
    pdf.rect(40, ySummary, 515, 54, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.7 });
    pdf.text(
      `BASELINE (EN-US): "${enBaseline.headline}"  |  CTA: "${enBaseline.cta}"`,
      52,
      ySummary + 19,
      { size: 8.8, font: 'F2', color: '#0f172a' }
    );
    pdf.text(
      `Total Global Markets: 16 (incl. AR-AE RTL, CJK & SR-RS RSD)  |  Warnings: ${warningCount} (${overflowCount} Overflow)  |  Safe: ${16 - warningCount}`,
      52,
      ySummary + 35,
      { size: 7.8, font: 'F1', color: warningCount > 0 ? '#dc2626' : '#059669' }
    );
    pdf.text(
      'Native Unicode Typography Rendered at 3x High-DPI (Arabic RTL, Japanese, Chinese, Korean, Serbian, Polish, Currency Symbols)',
      52,
      ySummary + 48,
      { size: 6.8, font: 'F1', color: '#64748b' }
    );

    // High-DPI Native Unicode 16-Market Table
    const matrixJpeg = renderUnicodeQaMatrixJpeg(marketEvaluations, accent);
    pdf.addJpegImage(matrixJpeg, 40, 174, matrixJpeg.ptW, matrixJpeg.ptH);

    // Footer with White-Label Agency details
    const footerY = 816;
    pdf.line(40, footerY - 12, 555, footerY - 12, { stroke: '#e2e8f0', lineWidth: 0.6 });
    const footerLeft = brand.enabled
      ? `${brand.agencyName || 'V10 GLOBAL CAMPAIGN'}${brand.email ? `  |  ${brand.email}` : ''}${brand.website ? `  |  ${brand.website}` : ''}`
      : 'V10 Multi-Market Campaign Localizer & Layout Stress-Tester';
    pdf.text(footerLeft, 40, footerY, { size: 7.2, font: 'F1', color: '#64748b' });
    pdf.text(
      `Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`,
      555,
      footerY,
      { size: 7.2, font: 'F1', color: '#64748b', align: 'right' }
    );

    return pdf.buildBlob();
  };

  const handleExportQaPdf = async () => {
    setBusy(true);
    try {
      const blob = await buildQaPdfBlob();
      triggerDownload(blob, `V10-16-Market-Localization-QA-${presetId}.pdf`);
      notify('Exported 16-Market Unicode Localization QA PDF');
    } catch (err) {
      console.error(err);
      notify('PDF export error');
    } finally {
      setBusy(false);
    }
  };

  const handleExport16MarketZip = async () => {
    setBusy(true);
    try {
      const files = {};
      const accent = brand.enabled && brand.accentColor ? brand.accentColor : '#D4AF37';
      const agencyName = brand.enabled && brand.agencyName ? brand.agencyName : 'V10 GLOBAL CAMPAIGN';
      const logoDataUrl = brand.enabled ? brand.logoDataUrl : '';

      for (const ev of marketEvaluations) {
        const bytes = await renderLocalizedBannerBytes(
          heroSrc,
          ev.market,
          ev.copy,
          ev.priceStr,
          accent,
          agencyName,
          logoDataUrl
        );
        files[`banners-1200x675/${ev.market.code}-${ev.market.currency}.png`] = bytes;
      }

      const pdfBlob = await buildQaPdfBlob();
      files['00-16-Market-Localization-QA-Report.pdf'] = new Uint8Array(await pdfBlob.arrayBuffer());
      files['01-localization-matrix.json'] = strToU8(
        JSON.stringify(
          {
            agency: brand.enabled
              ? {
                  name: brand.agencyName,
                  tagline: brand.tagline,
                  email: brand.email,
                  website: brand.website,
                  accentColor: brand.accentColor,
                }
              : null,
            presetId,
            baseUsdPrice,
            exportedAt: new Date().toISOString(),
            markets: marketEvaluations.map((ev) => ({
              code: ev.market.code,
              market: ev.market.name,
              currency: ev.market.currency,
              rtl: ev.market.rtl,
              price: ev.priceStr,
              isCustomPrice: ev.isCustomPrice,
              expansionPct: ev.stress.pct,
              status: ev.stress.level,
              badge: ev.stress.badgeText,
              copy: ev.copy,
            })),
          },
          null,
          2
        )
      );

      const zipped = zipSync(files, { level: 6 });
      triggerDownload(
        new Blob([zipped], { type: 'application/zip' }),
        `V10-16-Market-Localized-Campaign-${presetId}.zip`
      );
      notify('Exported 16-Market PNG Banner .ZIP + Unicode QA PDF');
    } catch (err) {
      console.error(err);
      notify('ZIP export failed');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveJson = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            schema: 'v10-campaign-localizer-v2',
            brand,
            heroSrc,
            presetId,
            baseUsdPrice,
            copies,
            priceOverrides,
            selectedMarket,
          },
          null,
          2
        ),
      ],
      { type: 'application/json' }
    );
    triggerDownload(blob, `v10-16-market-campaign-${presetId}.v10.json`);
    notify('Saved 16-Market Campaign Project (.JSON)');
  };

  const handleLoadJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (parsed.brand && typeof parsed.brand === 'object') {
          setBrand({ ...DEFAULT_AGENCY_BRAND, ...parsed.brand });
        }
        if (typeof parsed.presetId === 'string' && LUXURY_PRESETS[parsed.presetId]) {
          setPresetId(parsed.presetId);
        }
        if (typeof parsed.heroSrc === 'string' && parsed.heroSrc) {
          setHeroSrc(parsed.heroSrc);
          setIsCustomHeroActive(parsed.heroSrc.startsWith('data:'));
        }
        if (parsed.baseUsdPrice !== undefined && Number.isFinite(Number(parsed.baseUsdPrice))) {
          setBaseUsdPrice(Math.max(0, Number(parsed.baseUsdPrice)));
        }
        if (parsed.copies && typeof parsed.copies === 'object') {
          const targetPreset =
            LUXURY_PRESETS[parsed.presetId] || LUXURY_PRESETS[presetId] || LUXURY_PRESETS.horology;
          setCopies({
            ...structuredClone(targetPreset.copies),
            ...migrateMarketMap(parsed.copies),
          });
        }
        if (parsed.priceOverrides && typeof parsed.priceOverrides === 'object') {
          setPriceOverrides(migrateMarketMap(parsed.priceOverrides));
        } else {
          setPriceOverrides({});
        }
        if (typeof parsed.selectedMarket === 'string') {
          const mappedSel = LEGACY_CODE_MAP[parsed.selectedMarket] || parsed.selectedMarket;
          if (MARKET_DEFS.some((m) => m.code === mappedSel)) {
            setSelectedMarket(mappedSel);
          }
        }
        notify('Loaded 16-Market Campaign Project (.JSON)');
      } catch {
        notify('Invalid JSON project file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex-1 bg-[radial-gradient(ellipse_at_top,#101a2c_0%,#07090e_62%)] min-w-0 overflow-x-hidden">
      <div className="max-w-[1560px] mx-auto px-4 sm:px-6 py-5 space-y-5 min-w-0">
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

        {/* Prominent Cross-Sell Banner to V10 Neural PDF Translator (160+ Languages) */}
        <div className="rounded-2xl border border-amber-400/45 bg-gradient-to-r from-amber-500/15 via-[#0f1422] to-emerald-500/15 p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 min-w-0">
          <div className="flex items-start gap-3 min-w-0">
            <span className="p-2.5 rounded-xl bg-amber-400 text-black shrink-0 shadow-[0_0_20px_rgba(251,191,36,0.35)]">
              <Languages className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-300">
                Need Full Multi-Page Catalog, Brochure or Technical Manual Translation?
              </div>
              <div className="text-sm sm:text-base font-black text-white">
                V10 · Neural PDF Translator (160+ Languages · Up to 1,000 Pages · 100% Intact Layout)
              </div>
              <p className="text-xs text-zinc-300">
                Translate complete luxury lookbooks, contracts &amp; dealer manuals from any language to any language with true Neural AI — preserving exact tables, typography &amp; artwork.
              </p>
            </div>
          </div>
          <Link
            to="/pdf-translator"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shrink-0 shadow-lg"
          >
            <span>Open Neural PDF Translator</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Controls + Export Strip */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 min-w-0">
          {/* Left 4 Cols: Base Visual Picker, Currency Base & Per-Market Editor */}
          <div className="xl:col-span-4 space-y-4 min-w-0">
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4 space-y-3 min-w-0">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[10px] font-black uppercase tracking-widest text-sky-400 flex items-center gap-1.5">
                  <Globe2 className="w-3.5 h-3.5" />
                  Global Campaign Controls
                </span>
                <V10StockMasterBadge src={heroSrc} compact />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {Object.values(LUXURY_PRESETS).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border cursor-pointer ${
                      presetId === p.id
                        ? 'bg-amber-400 text-black border-amber-300'
                        : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase flex items-center gap-1">
                    <Coins className="w-3 h-3 text-amber-400" /> Base Price (USD)
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={baseUsdPrice}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setBaseUsdPrice(raw === '' ? 0 : Math.max(0, Number(raw) || 0));
                    }}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 focus:border-amber-400 text-xs font-mono font-black text-amber-300 outline-none"
                  />
                </label>
                <div className="flex flex-col justify-end">
                  <input ref={heroUploadRef} type="file" accept="image/*" onChange={handleHeroUpload} className="hidden" />
                  <button
                    type="button"
                    onClick={() => heroUploadRef.current?.click()}
                    className="w-full py-1.5 px-2.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5 text-amber-400" />
                    <span>Custom Hero Visual</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 text-[10px] bg-black/35 border border-white/5 rounded-lg px-2.5 py-1.5">
                <span className="text-zinc-400 truncate">
                  {customPriceCount > 0
                    ? `${customPriceCount} market${customPriceCount === 1 ? '' : 's'} locked to Custom price`
                    : 'Auto FX live across all 16 currencies (incl. RSD)'}
                </span>
                <button
                  type="button"
                  onClick={recalculateAllMarketsFx}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-black uppercase tracking-wider shrink-0 cursor-pointer transition-colors ${
                    customPriceCount > 0
                      ? 'bg-amber-400 text-black hover:bg-amber-300'
                      : 'bg-white/10 text-zinc-200 hover:bg-white/15'
                  }`}
                >
                  <RefreshCw className="w-2.5 h-2.5" />
                  <span>Recalculate All 16</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleExport16MarketZip}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-sky-400 to-amber-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg cursor-pointer disabled:opacity-60"
                >
                  <FileArchive className="w-4 h-4" />
                  <span>{busy ? 'Rendering 16 Markets...' : 'Export 16-Banner .ZIP'}</span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleExportQaPdf}
                  className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <FileText className="w-4 h-4 text-amber-300" />
                  <span>QA PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveJson}
                  title="Save Project (.JSON)"
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 cursor-pointer"
                >
                  <FileJson className="w-4 h-4" />
                </button>
                <input ref={jsonInputRef} type="file" accept=".json" onChange={handleLoadJson} className="hidden" />
                <button
                  type="button"
                  onClick={() => jsonInputRef.current?.click()}
                  title="Load Project (.JSON)"
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 cursor-pointer"
                >
                  <FolderOpen className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Active Market Per-Copy Editor */}
            <div className="rounded-2xl border border-amber-400/35 bg-[#0d1119] p-4 space-y-2.5 min-w-0">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <span>
                    Edit Copy: {activeEval.market.code} — {activeEval.market.name}
                  </span>
                  {activeEval.isModified && (
                    <span
                      title="This market has custom edits"
                      className="w-2 h-2 rounded-full bg-cyan-400 inline-block shadow-[0_0_8px_rgba(34,211,238,0.85)]"
                    />
                  )}
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                    activeEval.stress.color === 'rose'
                      ? 'bg-rose-500 text-white'
                      : activeEval.stress.color === 'amber'
                      ? 'bg-amber-400 text-black'
                      : 'bg-emerald-400 text-black'
                  }`}
                >
                  {activeEval.stress.badgeText}
                </span>
              </div>

              {activeEval.isModified && (
                <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-400/30 text-[10px]">
                  <span className="text-cyan-200 font-bold">
                    Custom market edits active
                  </span>
                  <button
                    type="button"
                    onClick={() => resetMarketToPreset(activeEval.market.code)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-cyan-400/20 hover:bg-cyan-400 text-cyan-200 hover:text-black font-black uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Market to Preset</span>
                  </button>
                </div>
              )}

              <label className="block">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Headline</span>
                  <span
                    className={`text-[9.5px] font-mono font-bold ${
                      activeEval.stress.slotMetrics.headline.isOver ? 'text-rose-400' : 'text-zinc-500'
                    }`}
                  >
                    {activeEval.stress.slotMetrics.headline.len}/{SLOT_LIMITS.headline.max}ch
                  </span>
                </div>
                <input
                  type="text"
                  dir={activeEval.market.rtl ? 'rtl' : 'ltr'}
                  value={activeEval.copy.headline}
                  onChange={(e) => updateMarketCopy(activeEval.market.code, 'headline', e.target.value)}
                  className={`mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border text-xs text-white outline-none ${
                    activeEval.stress.slotMetrics.headline.isOver
                      ? 'border-rose-500/70 focus:border-rose-400'
                      : 'border-white/10 focus:border-amber-400'
                  }`}
                />
              </label>

              <label className="block">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Subheadline</span>
                  <span
                    className={`text-[9.5px] font-mono font-bold ${
                      activeEval.stress.slotMetrics.subheadline.isOver ? 'text-rose-400' : 'text-zinc-500'
                    }`}
                  >
                    {activeEval.stress.slotMetrics.subheadline.len}/{SLOT_LIMITS.subheadline.max}ch
                  </span>
                </div>
                <textarea
                  rows={2}
                  dir={activeEval.market.rtl ? 'rtl' : 'ltr'}
                  value={activeEval.copy.subheadline}
                  onChange={(e) => updateMarketCopy(activeEval.market.code, 'subheadline', e.target.value)}
                  className={`mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border text-xs text-zinc-200 outline-none resize-none ${
                    activeEval.stress.slotMetrics.subheadline.isOver
                      ? 'border-rose-500/70 focus:border-rose-400'
                      : 'border-white/10 focus:border-amber-400'
                  }`}
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase">CTA Button</span>
                    <span
                      className={`text-[9.5px] font-mono font-bold ${
                        activeEval.stress.slotMetrics.cta.isOver ? 'text-rose-400' : 'text-zinc-500'
                      }`}
                    >
                      {activeEval.stress.slotMetrics.cta.len}/{SLOT_LIMITS.cta.max}ch
                    </span>
                  </div>
                  <input
                    type="text"
                    dir={activeEval.market.rtl ? 'rtl' : 'ltr'}
                    value={activeEval.copy.cta}
                    onChange={(e) => updateMarketCopy(activeEval.market.code, 'cta', e.target.value)}
                    className={`mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border text-xs text-white outline-none ${
                      activeEval.stress.slotMetrics.cta.isOver
                        ? 'border-rose-500/70 focus:border-rose-400'
                        : 'border-white/10 focus:border-amber-400'
                    }`}
                  />
                </label>

                <label className="block">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase flex items-center gap-1">
                      <span>Local Price</span>
                      {activeEval.isCustomPrice && (
                        <span className="px-1 py-0.2 rounded bg-amber-400/20 border border-amber-400/40 text-[8px] font-black text-amber-300">
                          Custom
                        </span>
                      )}
                    </span>
                    {activeEval.isCustomPrice ? (
                      <button
                        type="button"
                        onClick={() => resetMarketPriceToAuto(activeEval.market.code)}
                        className="text-[8.5px] font-black uppercase text-sky-300 hover:text-sky-200 underline cursor-pointer"
                      >
                        Reset to Auto FX
                      </button>
                    ) : (
                      <span className="text-[8.5px] font-mono text-zinc-500">{activeEval.market.currency}</span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={activeEval.priceStr}
                    onChange={(e) => updateMarketPrice(activeEval.market.code, e.target.value)}
                    placeholder={activeEval.autoPriceStr}
                    className={`mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border text-xs font-mono font-black outline-none ${
                      activeEval.isCustomPrice
                        ? 'border-amber-400/60 text-amber-300'
                        : 'border-white/10 focus:border-emerald-400 text-emerald-300'
                    }`}
                  />
                </label>
              </div>

              <label className="block">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Legal Footnote</span>
                  <span
                    className={`text-[9.5px] font-mono font-bold ${
                      activeEval.stress.slotMetrics.legal.isOver ? 'text-rose-400' : 'text-zinc-500'
                    }`}
                  >
                    {activeEval.stress.slotMetrics.legal.len}/{SLOT_LIMITS.legal.max}ch
                  </span>
                </div>
                <input
                  type="text"
                  dir={activeEval.market.rtl ? 'rtl' : 'ltr'}
                  value={activeEval.copy.legal}
                  onChange={(e) => updateMarketCopy(activeEval.market.code, 'legal', e.target.value)}
                  className={`mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border text-[11px] text-zinc-300 outline-none ${
                    activeEval.stress.slotMetrics.legal.isOver
                      ? 'border-rose-500/70 focus:border-rose-400'
                      : 'border-white/10 focus:border-amber-400'
                  }`}
                />
              </label>
            </div>

            {/* Dynamic V10 Clean Asset Library (Zero Mockups, Zero Double-Counting) */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4 min-w-0">
              <V10AssetPicker
                title={({ collectionCount, totalCount }) =>
                  `All ${collectionCount} V10 Collections (${totalCount.toLocaleString()} Clean Assets)`
                }
                itemFilter={isAdCampaignCleanScene}
                userUploads={userUploads}
                onRemoveUserUpload={handleRemoveUserUpload}
                selectedSrc={heroSrc}
                onSelect={(item) => {
                  setHeroSrc(item.resolvedSrc || item.src);
                  setIsCustomHeroActive(item.category === 'userUploads');
                  notify(`Updated campaign hero to ${item.label}`);
                }}
                pageSize={24}
                columns={3}
                compact
              />
            </div>
          </div>

          {/* Right 8 Cols: Live 16-Market Simultaneous Grid + Typography Overflow Stress Meter */}
          <div className="xl:col-span-8 space-y-4 min-w-0">
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-sm sm:text-base font-black text-white flex items-center gap-2 flex-wrap">
                  <span>16-Market Simultaneous Layout Matrix</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-black border ${
                      warningCount > 0
                        ? 'bg-rose-500/20 border-rose-400/40 text-rose-300'
                        : 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                    }`}
                  >
                    {warningCount > 0
                      ? `${warningCount} Market Warnings${overflowCount < warningCount ? ` (${overflowCount} Overflow)` : ''}`
                      : '0 Market Warnings · All 16 Safe'}
                  </span>
                </h1>
                <p className="text-xs text-zinc-400">
                  Click any market card to edit copy or local price inline. Reference EN-US = +0%; flags &gt;+25% expansion or single-slot UI overflow live.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFilterMode('all')}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer ${
                    filterMode === 'all' ? 'bg-emerald-400 text-black' : 'bg-white/5 text-zinc-300 border border-white/10'
                  }`}
                >
                  All 16 Markets
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode('overflow')}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer ${
                    filterMode === 'overflow' ? 'bg-rose-500 text-white' : 'bg-white/5 text-zinc-300 border border-white/10'
                  }`}
                >
                  Stress &amp; Overflow Only ({warningCount})
                </button>
              </div>
            </div>

            {visibleMarkets.length === 0 ? (
              <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-8 text-center space-y-2">
                <ShieldCheck className="w-8 h-8 text-emerald-400 mx-auto" />
                <div className="text-sm font-black text-white">All 16 Global Markets Pass Safe Layout QA!</div>
                <p className="text-xs text-zinc-300">
                  Zero expansion warnings or slot overflows detected across EN-US, EU, RTL Arabic, CJK, and SR-RS.
                </p>
                <button
                  type="button"
                  onClick={() => setFilterMode('all')}
                  className="mt-2 px-3 py-1.5 rounded-lg bg-emerald-400 text-black text-[10px] font-black uppercase tracking-wider cursor-pointer"
                >
                  Show All 16 Markets
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
                {visibleMarkets.map(({ market, copy, stress, priceStr, isCustomPrice, isModified }) => {
                  const isSelected = market.code === selectedMarket;
                  const accent = brand.enabled && brand.accentColor ? brand.accentColor : '#D4AF37';
                  return (
                    <div
                      key={market.code}
                      onClick={() => setSelectedMarket(market.code)}
                      className={`rounded-2xl border overflow-hidden cursor-pointer transition-all flex flex-col min-w-0 ${
                        isSelected
                          ? 'border-amber-400 ring-1 ring-amber-400/60 bg-[#0d1119]'
                          : stress.color === 'rose'
                          ? 'border-rose-500/45 bg-[#0d1119] hover:border-rose-400'
                          : stress.color === 'amber'
                          ? 'border-amber-400/45 bg-[#0d1119] hover:border-amber-300'
                          : 'border-white/10 bg-[#0d1119] hover:border-white/25'
                      }`}
                    >
                      {/* Card Header with Stress Meter */}
                      <div className="px-3 py-2 border-b border-white/10 flex items-center justify-between gap-2 bg-white/[0.02]">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-[10px] font-black text-white shrink-0">
                            {market.code}
                          </span>
                          <span className="text-[11px] font-bold text-zinc-300 truncate">{market.name}</span>
                          {market.rtl && (
                            <span className="px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-[9px] font-black text-sky-300 shrink-0">
                              RTL
                            </span>
                          )}
                          {isModified && (
                            <span
                              title="Custom edited market"
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/40 text-[8.5px] font-black uppercase text-cyan-300 shrink-0"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                              Edited
                            </span>
                          )}
                        </div>
                        <span
                          title={stress.triggerReason || `${stress.pct >= 0 ? '+' : ''}${stress.pct}% vs EN-US baseline`}
                          className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider flex items-center gap-1 shrink-0 ${
                            stress.color === 'rose'
                              ? 'bg-rose-500 text-white'
                              : stress.color === 'amber'
                              ? 'bg-amber-400 text-black'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                          }`}
                        >
                          {stress.color === 'rose' ? (
                            <AlertTriangle className="w-3 h-3" />
                          ) : (
                            <ShieldCheck className="w-3 h-3" />
                          )}
                          {stress.badgeText}
                        </span>
                      </div>

                      {/* Visual Banner Preview */}
                      <div
                        dir={market.rtl ? 'rtl' : 'ltr'}
                        className="relative aspect-[16/9] overflow-hidden bg-black p-4 flex flex-col justify-between"
                      >
                        <img
                          src={heroSrc}
                          alt={`${market.code} campaign visual`}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                        <div
                          className="absolute inset-0"
                          style={{
                            background: market.rtl
                              ? 'linear-gradient(270deg, rgba(7,9,14,0.9) 0%, rgba(7,9,14,0.55) 55%, rgba(7,9,14,0.2) 100%)'
                              : 'linear-gradient(90deg, rgba(7,9,14,0.9) 0%, rgba(7,9,14,0.55) 55%, rgba(7,9,14,0.2) 100%)',
                          }}
                        />
                        <div className="relative z-10 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            {brand.enabled && brand.logoDataUrl && (
                              <img
                                src={brand.logoDataUrl}
                                alt={brand.agencyName || 'Agency logo'}
                                className="h-4 w-4 rounded object-contain bg-black/60 p-0.5 border border-white/15 shrink-0"
                              />
                            )}
                            <span
                              className="text-[9px] font-black uppercase tracking-widest truncate"
                              style={{ color: accent }}
                            >
                              {brand.enabled ? brand.agencyName || 'V10 GLOBAL CAMPAIGN' : 'V10 GLOBAL CAMPAIGN'}
                            </span>
                          </div>
                          <span
                            dir="ltr"
                            className={`text-xs font-mono font-black px-2 py-0.5 rounded bg-black/75 border shrink-0 ${
                              isCustomPrice
                                ? 'border-amber-400/60 text-amber-200'
                                : 'border-white/15 text-white'
                            }`}
                          >
                            {priceStr}
                          </span>
                        </div>

                        <div className="relative z-10 space-y-1.5 max-w-[88%]">
                          <div className="text-base sm:text-lg font-black text-white leading-tight break-words">
                            {copy.headline}
                          </div>
                          <div className="text-[11px] text-zinc-200 leading-snug line-clamp-2">
                            {copy.subheadline}
                          </div>
                          <div className="pt-1">
                            <span
                              className="inline-block px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider text-black"
                              style={{ backgroundColor: accent }}
                            >
                              {copy.cta}
                            </span>
                          </div>
                        </div>

                        <div className="relative z-10 text-[9px] text-zinc-400 truncate">
                          {copy.legal}
                        </div>
                      </div>

                      {/* Stress Meter Bar */}
                      <div className="px-3 py-2 bg-black/40 border-t border-white/5 flex items-center justify-between gap-2 text-[10px]">
                        <span className="text-zinc-400 shrink-0">Expansion Stress Meter</span>
                        <div className="flex-1 max-w-[140px] h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-200 ${
                              stress.color === 'rose'
                                ? 'bg-rose-500'
                                : stress.color === 'amber'
                                ? 'bg-amber-400'
                                : 'bg-emerald-400'
                            }`}
                            style={{ width: `${stress.barPct}%` }}
                          />
                        </div>
                        <span className="font-mono font-bold text-zinc-300 shrink-0">
                          {100 + stress.pct}% · {stress.slotMetrics.headline.len}/{SLOT_LIMITS.headline.max}ch
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
