import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { zipSync, strToU8 } from 'fflate';
import {
  AlertTriangle, ArrowUpRight, CheckCircle2, Coins, FileArchive, FileJson,
  FileText, FolderOpen, Globe2, Languages, ShieldCheck, Sparkles, Upload
} from 'lucide-react';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import {
  ALL_V10_ASSETS,
  V10AssetPicker,
  V10StockMasterBadge,
  V10_CATEGORY_META,
  getCategoryAssets,
} from '../shared/V10AssetLibrary';
import {
  DEFAULT_AGENCY_BRAND,
  WhiteLabelAgencyBar,
  drawAgencyPdfHeader,
} from '../shared/WhiteLabelAgencyBar';

const ALL_14_GROUPS = V10_CATEGORY_META.map((m) => ({
  id: m.key,
  label: m.short,
  keys: [m.key],
}));

const MARKET_DEFS = [
  { code: 'EN-US', name: 'United States', currency: 'USD', symbol: '$', rate: 1, rtl: false, suffix: false },
  { code: 'EN-UK', name: 'United Kingdom', currency: 'GBP', symbol: '£', rate: 0.78, rtl: false, suffix: false },
  { code: 'DE', name: 'Germany', currency: 'EUR', symbol: '€', rate: 0.92, rtl: false, suffix: true },
  { code: 'FR', name: 'France', currency: 'EUR', symbol: '€', rate: 0.92, rtl: false, suffix: true },
  { code: 'IT', name: 'Italy', currency: 'EUR', symbol: '€', rate: 0.92, rtl: false, suffix: false },
  { code: 'ES', name: 'Spain', currency: 'EUR', symbol: '€', rate: 0.92, rtl: false, suffix: true },
  { code: 'NL', name: 'Netherlands', currency: 'EUR', symbol: '€', rate: 0.92, rtl: false, suffix: false },
  { code: 'CH', name: 'Switzerland', currency: 'CHF', symbol: 'CHF ', rate: 0.88, rtl: false, suffix: false },
  { code: 'AE-AR', name: 'UAE (Arabic RTL)', currency: 'AED', symbol: 'AED ', rate: 3.67, rtl: true, suffix: false },
  { code: 'JP', name: 'Japan', currency: 'JPY', symbol: '¥', rate: 152, rtl: false, suffix: false },
  { code: 'CN', name: 'China', currency: 'CNY', symbol: '¥', rate: 7.2, rtl: false, suffix: false },
  { code: 'KR', name: 'South Korea', currency: 'KRW', symbol: '₩', rate: 1360, rtl: false, suffix: false },
  { code: 'PT-BR', name: 'Brazil', currency: 'BRL', symbol: 'R$ ', rate: 5.5, rtl: false, suffix: false },
  { code: 'PL', name: 'Poland', currency: 'PLN', symbol: ' zł', rate: 3.96, rtl: false, suffix: true },
  { code: 'SE', name: 'Sweden', currency: 'SEK', symbol: ' kr', rate: 10.6, rtl: false, suffix: true },
  { code: 'SR', name: 'Serbia', currency: 'EUR', symbol: '€', rate: 0.92, rtl: false, suffix: false },
];

const LUXURY_PRESETS = {
  horology: {
    id: 'horology',
    label: 'Swiss Tourbillon Horology',
    baseUsdPrice: 48500,
    copies: {
      'EN-US': { headline: 'Sovereign Calibre 18K', subheadline: 'Hand-assembled in Geneva. Limited to 24 pieces.', cta: 'Reserve Private Viewing', legal: 'Certified Swiss Chronometer · Worldwide Concierge' },
      'EN-UK': { headline: 'Sovereign Calibre 18K', subheadline: 'Hand-finished in Geneva. Strictly 24 collectors.', cta: 'Book Mayfair Salon', legal: 'Geneva Seal Certified · Private Allocation Only' },
      DE: { headline: 'Souveränes Kaliber 18 Karat Manufaktur', subheadline: 'Meisterhafte Handfertigung in Genf. Weltweit streng limitiert auf 24 Sammlerstücke.', cta: 'Exklusive Privatbesichtigung vereinbaren', legal: 'Genfer Punze zertifiziert · Unverbindliche Preisempfehlung inkl. MwSt.' },
      FR: { headline: 'Calibre Souverain Or 18 Carats Manufacture', subheadline: 'Assemblé à la main à Genève. Édition strictement limitée à 24 exemplaires numérotés.', cta: 'Réserver une Présentation Privée', legal: 'Poinçon de Genève certifié · Allocation sur invitation uniquement' },
      IT: { headline: 'Calibro Sovrano Oro 18K', subheadline: 'Assemblato a mano a Ginevra. Edizione limitata a 24 esemplari.', cta: 'Prenota Visione Privata', legal: 'Certificato Poinçon de Genève · Boutique Milano & Ginevra' },
      ES: { headline: 'Calibre Soberano Oro 18K', subheadline: 'Ensamblado a mano en Ginebra. Limitado a 24 piezas numeradas.', cta: 'Solicitar Cita Privada', legal: 'Certificado Cronómetro Suizo · Entrega Concierge Global' },
      NL: { headline: 'Soeverein Kaliber 18K', subheadline: 'Handgemaakt in Genève. Gelimiteerd tot 24 exemplaren.', cta: 'Plan Privébezichtiging', legal: 'Zwitsers Gecertificeerd · Exclusieve Collectie' },
      CH: { headline: 'Sovereign Calibre 18K Genève', subheadline: 'Haute Horlogerie Manufacturée · Limitée à 24 Pièces.', cta: 'Rendez-vous Privé', legal: 'Poinçon de Genève · Rue du Rhône Flagship' },
      'AE-AR': { headline: 'كاليبر سوفيرين ذهب عيار 18', subheadline: 'صُنع يدوياً في جنيف بإصدار محدود من 24 قطعة فقط.', cta: 'احجز معاينة خاصة', legal: 'معتمد بختم جنيف السويسري · خدمة كبار الشخصيات دبي' },
      JP: { headline: 'ソブリン キャリバー 18K', subheadline: 'ジュネーブ熟練職人による手作業。世界限定24本。', cta: 'プライベート鑑賞を予約', legal: 'ジュネーブ・シール認定 · 銀座サロン限定案内' },
      CN: { headline: '主权 18K 黄金陀飞轮', subheadline: '日内瓦手工精制，全球限量发行 24 枚。', cta: '预约私人鉴赏', legal: '日内瓦印记认证 · 全球尊享礼宾交付' },
      KR: { headline: '소버린 칼리버 18K', subheadline: '제네바 장인의 수작업. 전 세계 24점 한정 에디션.', cta: '프라이빗 뷰잉 예약', legal: '제네바 씰 공식 인증 · 청담 살롱 전용' },
      'PT-BR': { headline: 'Calibre Soberano Ouro 18K', subheadline: 'Montado à mão em Genebra. Limitado a 24 colecionadores.', cta: 'Agendar Visita Privada', legal: 'Cronômetro Suíço Certificado · Entrega Concierge' },
      PL: { headline: 'Suwerenny Kaliber Złoto 18-Karatowe Manufaktura', subheadline: 'Ręcznie składany w Genewie. Ściśle limitowana edycja zaledwie 24 numerowanych egzemplarzy.', cta: 'Zarezerwuj Prywatną Prezentację', legal: 'Certyfikat Pieczęci Genewskiej · Wyłącznie na zaproszenie' },
      SE: { headline: 'Sovereign Kaliber 18K', subheadline: 'Handbyggd i Genève. Begränsad till 24 exemplar.', cta: 'Boka Privat Visning', legal: 'Schweizisk Kronometercertifierad · Stockholm Salon' },
      SR: { headline: 'Sovereign Kalibar 18K', subheadline: 'Ručno sklopljen u Ženevi. Limitirano na 24 primerka.', cta: 'Zakaži Privatni Pregled', legal: 'Ženevski Sertifikat · Ekskluzivna Alokacija' },
    },
  },
  aviation: {
    id: 'aviation',
    label: 'Private Jet Fleet Charter',
    baseUsdPrice: 18900,
    copies: {
      'EN-US': { headline: 'Direct Alpine Wing', subheadline: 'Nonstop ultra-long-range cabin. Departure in 90 minutes.', cta: 'Charter Now', legal: 'Wyvern Wingman Certified · 24/7 Flight Desk' },
      'EN-UK': { headline: 'Direct Alpine Wing', subheadline: 'Farnborough to St. Moritz nonstop. 90-minute readiness.', cta: 'Request Flight', legal: 'CAA & EASA Certified Private Aviation Fleet' },
      DE: { headline: 'Direktflug Privatjet Ultralangstrecke', subheadline: 'Nonstop-Kabinenkomfort nach Zürich & St. Moritz. Startbereit innerhalb von 90 Minuten.', cta: 'Sofortigen Privatflug anfragen', legal: 'EASA-zertifizierte Flotte · Inklusive persönlichem Bodenservice' },
      FR: { headline: 'Aviation Privée Long-Courrier Directe', subheadline: 'Cabine grand confort sans escale. Décollage garanti sous 90 minutes depuis Le Bourget.', cta: 'Réserver Votre Vol Privé', legal: 'Flotte Certifiée EASA · Conciergerie Aérienne 24h/24' },
      IT: { headline: 'Volo Privato Alpino Diretto', subheadline: 'Cabina ultra-long-range senza scalo. Decollo in 90 minuti.', cta: 'Prenota Volo', legal: 'Flotta Certificata EASA · Assistenza 24/7' },
      ES: { headline: 'Aviación Privada Directa', subheadline: 'Cabina de largo alcance sin escalas. Despegue en 90 minutos.', cta: 'Solicitar Vuelo', legal: 'Flota Certificada · Servicio Concierge 24/7' },
      NL: { headline: 'Directe Privéjet Vlucht', subheadline: 'Non-stop langeafstandscabine. Vertrek binnen 90 minuten.', cta: 'Boek Vlucht', legal: 'EASA Gecertificeerde Vloot · 24/7 Vluchtbegeleiding' },
      CH: { headline: 'Alpine Private Jet Charter', subheadline: 'Genève · Zürich · Gstaad. Départ garanti en 90 minutes.', cta: 'Réserver Jet', legal: 'Swiss Private Aviation Standards · 24/7 Ops' },
      'AE-AR': { headline: 'طيران خاص مباشر فائق المدى', subheadline: 'مقصورة فاخرة بدون توقف. الإقلاع خلال 90 دقيقة من دبي.', cta: 'احجز رحلتك الخاصة', legal: 'أسطول معتمد دولياً · خدمة كبار الشخصيات على مدار الساعة' },
      JP: { headline: 'ダイレクト・プライベートジェット', subheadline: '超長距離キャビンでノンストップ移動。90分で離陸可能。', cta: 'チャーターを予約', legal: '国際安全基準認定 · 24時間専任コンシェルジュ' },
      CN: { headline: '直飞洲际私人专机', subheadline: '超远程奢华客舱，90分钟极速起飞待命。', cta: '立即预订包机', legal: '国际航空安全认证 · 全天候专属飞行管家' },
      KR: { headline: '다이렉트 프라이빗 제트', subheadline: '초장거리 논스톱 캐빈. 90분 내 즉시 이륙 가능.', cta: '전세기 예약하기', legal: '국제 항공 안전 인증 · 24시간 전담 컨시어지' },
      'PT-BR': { headline: 'Jato Privado Direto', subheadline: 'Cabine de ultralongo alcance. Decolagem em 90 minutos.', cta: 'Solicitar Fretamento', legal: 'Frota Certificada Internacional · 24/7 Concierge' },
      PL: { headline: 'Bezpośredni Prywatny Odrzutowiec Dalekiego Zasięgu', subheadline: 'Luksusowa kabina bez międzylądowań. Gotowość do startu w zaledwie 90 minut.', cta: 'Zarezerwuj Prywatny Lot', legal: 'Certyfikowana flota EASA · Całodobowa obsługa VIP' },
      SE: { headline: 'Direkt Privatjet Charter', subheadline: 'Nonstop långdistanskabin. Avgång inom 90 minuter.', cta: 'Boka Privatflyg', legal: 'EASA-certifierad flotta · 24/7 Flight Desk' },
      SR: { headline: 'Direktan Privatni Let', subheadline: 'Ultra-dugi dolet bez presedanja. Poletanje za 90 minuta.', cta: 'Rezerviši Let', legal: 'EASA Sertifikovana Flota · 24/7 VIP Podrška' },
    },
  },
};

function formatMarketPrice(baseUsd, market) {
  const val = Math.round(Number(baseUsd || 0) * market.rate);
  const formatted = val.toLocaleString('en-US');
  return market.suffix ? `${formatted}${market.symbol}` : `${market.symbol}${formatted}`;
}

function evaluateExpansion(enCopy, localCopy) {
  const baseLen = Math.max(1, (enCopy.headline || '').length + (enCopy.cta || '').length);
  const locLen = (localCopy.headline || '').length + (localCopy.cta || '').length;
  const pct = Math.round(((locLen - baseLen) / baseLen) * 100);
  const headlineTooLong = (localCopy.headline || '').length > 32;
  const ctaTooLong = (localCopy.cta || '').length > 26;
  if (pct >= 30 || headlineTooLong || ctaTooLong) {
    return { pct, level: 'OVERFLOW RISK', color: 'rose' };
  }
  if (pct >= 15) {
    return { pct, level: 'TIGHT FIT', color: 'amber' };
  }
  return { pct, level: 'SAFE LAYOUT', color: 'emerald' };
}

async function renderLocalizedBannerBytes(heroSrc, market, copy, formattedPrice, accentHex, agencyName) {
  const w = 1200;
  const h = 675;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, w, h);

  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = heroSrc;
    });
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  } catch {
    // keep obsidian fallback
  }

  // Luxury editorial scrim
  const grad = ctx.createLinearGradient(market.rtl ? w : 0, 0, market.rtl ? 0 : w, h);
  grad.addColorStop(0, 'rgba(7,9,14,0.88)');
  grad.addColorStop(0.55, 'rgba(7,9,14,0.52)');
  grad.addColorStop(1, 'rgba(7,9,14,0.22)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.direction = market.rtl ? 'rtl' : 'ltr';
  ctx.textAlign = market.rtl ? 'right' : 'left';
  const anchorX = market.rtl ? w - 64 : 64;

  // Market + Agency tag
  ctx.fillStyle = accentHex || '#D4AF37';
  ctx.font = 'bold 18px Inter, Arial, sans-serif';
  ctx.fillText(`${agencyName.toUpperCase()}  ·  ${market.code} (${market.name.toUpperCase()})`, anchorX, 78);

  // Headline
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 54px Inter, Arial, sans-serif';
  ctx.fillText(copy.headline.slice(0, 48), anchorX, 240, w - 140);

  // Subheadline
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '500 24px Inter, Arial, sans-serif';
  ctx.fillText(copy.subheadline.slice(0, 90), anchorX, 300, w - 140);

  // Price badge
  ctx.fillStyle = accentHex || '#D4AF37';
  ctx.font = '900 38px Inter, Arial, sans-serif';
  ctx.fillText(formattedPrice, anchorX, 395);

  // CTA pill
  const ctaW = Math.min(460, Math.max(240, copy.cta.length * 14 + 60));
  const pillX = market.rtl ? anchorX - ctaW : anchorX;
  ctx.fillStyle = accentHex || '#D4AF37';
  ctx.fillRect(pillX, 440, ctaW, 60);
  ctx.fillStyle = '#090b10';
  ctx.font = '900 20px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(copy.cta.slice(0, 38), pillX + ctaW / 2, 478, ctaW - 24);

  // Legal Footnote
  ctx.textAlign = market.rtl ? 'right' : 'left';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 15px Inter, Arial, sans-serif';
  ctx.fillText(copy.legal.slice(0, 100), anchorX, h - 42, w - 140);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
  return new Uint8Array(await blob.arrayBuffer());
}

export default function CampaignLocalizerStudio({ isProUnlocked, isAdmin, openLicenseModal }) {
  const defaultHero = useMemo(() => {
    const watches = getCategoryAssets('watches');
    return watches[0]?.src || ALL_V10_ASSETS[0]?.src || '/og/og-campaign-localizer.webp';
  }, []);

  const [brand, setBrand] = useState({ ...DEFAULT_AGENCY_BRAND });
  const [heroSrc, setHeroSrc] = useState(defaultHero);
  const [presetId, setPresetId] = useState('horology');
  const [baseUsdPrice, setBaseUsdPrice] = useState(LUXURY_PRESETS.horology.baseUsdPrice);
  const [copies, setCopies] = useState(() => structuredClone(LUXURY_PRESETS.horology.copies));
  const [selectedMarket, setSelectedMarket] = useState('DE');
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
    notify(`Loaded "${p.label}" 16-market preset`);
  };

  const enBaseline = copies['EN-US'] || { headline: '', subheadline: '', cta: '', legal: '' };

  const marketEvaluations = useMemo(() => {
    return MARKET_DEFS.map((m) => {
      const copy = copies[m.code] || enBaseline;
      const stress = evaluateExpansion(enBaseline, copy);
      const priceStr = formatMarketPrice(baseUsdPrice, m);
      return { market: m, copy, stress, priceStr };
    });
  }, [copies, enBaseline, baseUsdPrice]);

  const overflowCount = useMemo(
    () => marketEvaluations.filter((e) => e.stress.level === 'OVERFLOW RISK').length,
    [marketEvaluations]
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

  const handleHeroUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setHeroSrc(reader.result);
        notify('Updated campaign base visual');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const buildQaPdfBlob = async () => {
    const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#ffffff' });
    const logoJpeg = brand.enabled && brand.logoDataUrl ? await imageUrlToPdfJpeg(brand.logoDataUrl, 160, 160) : null;
    const accent = brand.enabled && brand.accentColor ? brand.accentColor : '#D4AF37';

    drawAgencyPdfHeader(pdf, brand, {
      title: '16-MARKET LOCALIZATION & LAYOUT STRESS QA REPORT',
      subtitle: `BASE PRICE: $${Number(baseUsdPrice).toLocaleString()} USD`,
      docRef: `LOC-16-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`,
      logoJpeg,
      isProUnlocked,
    });

    let y = 110;
    pdf.rect(40, y, 515, 52, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.7 });
    pdf.text(`BASELINE (EN-US): "${enBaseline.headline}"  |  CTA: "${enBaseline.cta}"`, 52, y + 20, { size: 9, font: 'F2', color: '#0f172a' });
    pdf.text(
      `Total Global Markets: 16 (incl. AE-AR RTL)   |   Overflow Risks Flagged: ${overflowCount}   |   Safe Layouts: ${16 - overflowCount}`,
      52,
      y + 38,
      { size: 8.2, font: 'F1', color: overflowCount > 0 ? '#dc2626' : '#059669' }
    );
    y += 66;

    pdf.rect(40, y, 515, 20, { fill: '#0f172a' });
    pdf.text('MARKET', 48, y + 13, { size: 7.5, font: 'F2', color: '#ffffff' });
    pdf.text('LOCAL PRICE', 130, y + 13, { size: 7.5, font: 'F2', color: '#ffffff' });
    pdf.text('EXPANSION %', 220, y + 13, { size: 7.5, font: 'F2', color: '#ffffff' });
    pdf.text('LOCALIZED HEADLINE (ASCII PREVIEW)', 295, y + 13, { size: 7.5, font: 'F2', color: '#ffffff' });
    pdf.text('QA STATUS', 545, y + 13, { size: 7.5, font: 'F2', color: accent, align: 'right' });
    y += 20;

    marketEvaluations.forEach((ev, idx) => {
      const rowH = 29;
      pdf.rect(40, y, 515, rowH, { fill: idx % 2 === 0 ? '#ffffff' : '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.4 });
      const col =
        ev.stress.color === 'rose' ? '#dc2626' : ev.stress.color === 'amber' ? '#d97706' : '#059669';
      pdf.text(`${ev.market.code}${ev.market.rtl ? ' (RTL)' : ''}`, 48, y + 13, { size: 8, font: 'F2', color: '#0f172a' });
      pdf.text(ev.market.name, 48, y + 23, { size: 6.8, font: 'F1', color: '#64748b' });
      pdf.text(ev.priceStr, 130, y + 17, { size: 8, font: 'F2', color: '#1e293b' });
      pdf.text(`${ev.stress.pct >= 0 ? '+' : ''}${ev.stress.pct}%`, 220, y + 17, { size: 8.2, font: 'F2', color: col });
      const previewHeadline = ev.copy.headline.replace(/[^\x20-\x7E]/g, '').trim() || `[${ev.market.code} Native Script Rendered in Banner ZIP]`;
      pdf.text(previewHeadline.slice(0, 32), 295, y + 17, { size: 7.5, font: 'F1', color: '#334155' });
      pdf.text(ev.stress.level, 545, y + 17, { size: 7.5, font: 'F2', color: col, align: 'right' });
      y += rowH;
    });

    return pdf.buildBlob();
  };

  const handleExportQaPdf = async () => {
    setBusy(true);
    try {
      const blob = await buildQaPdfBlob();
      triggerDownload(blob, `V10-16-Market-Localization-QA-${presetId}.pdf`);
      notify('Exported 16-Market Localization QA Vector PDF');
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

      for (const ev of marketEvaluations) {
        const bytes = await renderLocalizedBannerBytes(
          heroSrc,
          ev.market,
          ev.copy,
          ev.priceStr,
          accent,
          agencyName
        );
        files[`banners-1200x675/${ev.market.code}-${ev.market.currency}.jpg`] = bytes;
      }

      const pdfBlob = await buildQaPdfBlob();
      files['00-16-Market-Localization-QA-Report.pdf'] = new Uint8Array(await pdfBlob.arrayBuffer());
      files['01-localization-matrix.json'] = strToU8(
        JSON.stringify(
          marketEvaluations.map((ev) => ({
            code: ev.market.code,
            market: ev.market.name,
            rtl: ev.market.rtl,
            price: ev.priceStr,
            expansionPct: ev.stress.pct,
            status: ev.stress.level,
            copy: ev.copy,
          })),
          null,
          2
        )
      );

      const zipped = zipSync(files, { level: 6 });
      triggerDownload(new Blob([zipped], { type: 'application/zip' }), `V10-16-Market-Localized-Campaign-${presetId}.zip`);
      notify('Exported 16-Market Localized Banner .ZIP + QA PDF');
    } catch (err) {
      console.error(err);
      notify('ZIP export failed');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveJson = () => {
    const blob = new Blob(
      [JSON.stringify({ schema: 'v10-campaign-localizer-v1', brand, heroSrc, presetId, baseUsdPrice, copies }, null, 2)],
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
        if (parsed.brand) setBrand(parsed.brand);
        if (parsed.heroSrc) setHeroSrc(parsed.heroSrc);
        if (parsed.baseUsdPrice) setBaseUsdPrice(parsed.baseUsdPrice);
        if (parsed.copies) setCopies(parsed.copies);
        notify('Loaded 16-Market Campaign Project (.JSON)');
      } catch {
        notify('Invalid JSON file');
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
                    onChange={(e) => setBaseUsdPrice(Math.max(0, Number(e.target.value)))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-mono font-black text-amber-300 outline-none"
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

              <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleExport16MarketZip}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-sky-400 to-amber-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
                >
                  <FileArchive className="w-4 h-4" />
                  <span>{busy ? 'Rendering 16 Markets...' : 'Export 16-Banner .ZIP'}</span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleExportQaPdf}
                  className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-amber-300" />
                  <span>QA PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveJson}
                  title="Save JSON"
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 cursor-pointer"
                >
                  <FileJson className="w-4 h-4" />
                </button>
                <input ref={jsonInputRef} type="file" accept=".json" onChange={handleLoadJson} className="hidden" />
                <button
                  type="button"
                  onClick={() => jsonInputRef.current?.click()}
                  title="Load JSON"
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 cursor-pointer"
                >
                  <FolderOpen className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Active Market Per-Copy Editor */}
            <div className="rounded-2xl border border-amber-400/35 bg-[#0d1119] p-4 space-y-2.5 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                  Edit Copy: {activeEval.market.code} — {activeEval.market.name}
                </span>
                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                  activeEval.stress.color === 'rose'
                    ? 'bg-rose-500 text-white'
                    : activeEval.stress.color === 'amber'
                    ? 'bg-amber-400 text-black'
                    : 'bg-emerald-400 text-black'
                }`}>
                  {activeEval.stress.pct >= 0 ? '+' : ''}{activeEval.stress.pct}% · {activeEval.stress.level}
                </span>
              </div>

              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Headline</span>
                <input
                  type="text"
                  dir={activeEval.market.rtl ? 'rtl' : 'ltr'}
                  value={activeEval.copy.headline}
                  onChange={(e) => updateMarketCopy(activeEval.market.code, 'headline', e.target.value)}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                />
              </label>
              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Subheadline</span>
                <textarea
                  rows={2}
                  dir={activeEval.market.rtl ? 'rtl' : 'ltr'}
                  value={activeEval.copy.subheadline}
                  onChange={(e) => updateMarketCopy(activeEval.market.code, 'subheadline', e.target.value)}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-200 outline-none resize-none"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">CTA Button</span>
                  <input
                    type="text"
                    dir={activeEval.market.rtl ? 'rtl' : 'ltr'}
                    value={activeEval.copy.cta}
                    onChange={(e) => updateMarketCopy(activeEval.market.code, 'cta', e.target.value)}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Local Price</span>
                  <div className="mt-1 px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs font-mono font-black text-emerald-300">
                    {activeEval.priceStr}
                  </div>
                </label>
              </div>
              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Legal Footnote</span>
                <input
                  type="text"
                  dir={activeEval.market.rtl ? 'rtl' : 'ltr'}
                  value={activeEval.copy.legal}
                  onChange={(e) => updateMarketCopy(activeEval.market.code, 'legal', e.target.value)}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-[11px] text-zinc-300 outline-none"
                />
              </label>
            </div>

            {/* V10 Asset Library across ALL 14 Collections */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4 min-w-0">
              <V10AssetPicker
                title="All 14 V10 Collections (1,369 Assets)"
                groups={ALL_14_GROUPS}
                selectedSrc={heroSrc}
                onSelect={(item) => {
                  setHeroSrc(item.src);
                  notify(`Updated campaign hero to ${item.label}`);
                }}
                pageSize={9}
                columns={3}
                compact
              />
            </div>
          </div>

          {/* Right 8 Cols: Live 16-Market Simultaneous Grid + Typography Overflow Stress Meter */}
          <div className="xl:col-span-8 space-y-4 min-w-0">
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                  <span>16-Market Simultaneous Layout Matrix</span>
                  <span className="px-2 py-0.5 rounded bg-rose-500/20 border border-rose-400/40 text-rose-300 text-[10px] font-black">
                    {overflowCount} Overflow Warnings
                  </span>
                </h1>
                <p className="text-xs text-zinc-400">
                  Click any market card to edit its copy inline. Flags +30%–45% DE / FR / PL expansion before layouts break.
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
                  Stress &amp; Overflow Only ({marketEvaluations.filter((e) => e.stress.level !== 'SAFE LAYOUT').length})
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
              {visibleMarkets.map(({ market, copy, stress, priceStr }) => {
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
                        : 'border-white/10 bg-[#0d1119] hover:border-white/25'
                    }`}
                  >
                    {/* Card Header with Stress Meter */}
                    <div className="px-3 py-2 border-b border-white/10 flex items-center justify-between gap-2 bg-white/[0.02]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-[10px] font-black text-white shrink-0">
                          {market.code}
                        </span>
                        <span className="text-[11px] font-bold text-zinc-300 truncate">{market.name}</span>
                        {market.rtl && (
                          <span className="px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-[9px] font-black text-sky-300 shrink-0">
                            RTL
                          </span>
                        )}
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider flex items-center gap-1 shrink-0 ${
                          stress.color === 'rose'
                            ? 'bg-rose-500 text-white'
                            : stress.color === 'amber'
                            ? 'bg-amber-400 text-black'
                            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                        }`}
                      >
                        {stress.color === 'rose' ? <AlertTriangle className="w-3 h-3" /> : <ShieldCheck className="w-3 h-3" />}
                        {stress.pct >= 0 ? '+' : ''}{stress.pct}% {stress.level}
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
                        <span className="text-[9px] font-black uppercase tracking-widest" style={{ color: accent }}>
                          {brand.enabled ? brand.agencyName : 'V10 GLOBAL CAMPAIGN'}
                        </span>
                        <span className="text-xs font-mono font-black px-2 py-0.5 rounded bg-black/70 border border-white/15 text-white">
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
                      <span className="text-zinc-400">Expansion Stress Meter</span>
                      <div className="flex-1 max-w-[140px] h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            stress.color === 'rose'
                              ? 'bg-rose-500'
                              : stress.color === 'amber'
                              ? 'bg-amber-400'
                              : 'bg-emerald-400'
                          }`}
                          style={{ width: `${Math.min(100, Math.max(12, 50 + stress.pct))}%` }}
                        />
                      </div>
                      <span className="font-mono font-bold text-zinc-300">{copy.headline.length}ch</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
