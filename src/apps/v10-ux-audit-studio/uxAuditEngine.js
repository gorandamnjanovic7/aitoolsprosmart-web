import { VectorPdfBuilder, imageUrlToPdfJpeg } from '../shared/vectorPdf';

export const CURRENCY_OPTIONS = [
  { code: 'USD', symbol: '$', label: '$ USD', pdfPrefix: '$' },
  { code: 'EUR', symbol: '€', label: '€ EUR', pdfPrefix: 'EUR ' },
  { code: 'GBP', symbol: '£', label: '£ GBP', pdfPrefix: 'GBP ' },
  { code: 'CHF', symbol: 'CHF ', label: 'CHF', pdfPrefix: 'CHF ' },
];

export function getCurrencyMeta(code = 'USD') {
  return CURRENCY_OPTIONS.find((c) => c.code === code) || CURRENCY_OPTIONS[0];
}

export function formatMoney(amount, currencyCode = 'USD', { forPdf = false } = {}) {
  const meta = getCurrencyMeta(currencyCode);
  const num = Math.round(Number(amount) || 0).toLocaleString('en-US');
  const prefix = forPdf ? meta.pdfPrefix : meta.symbol;
  return `${prefix}${num}`;
}

export const UX_SAMPLE_SCREENS = [
  {
    id: 'aviation-portal',
    label: 'Private Aviation Charter Portal',
    client: 'Aero Privé Charter Group',
    url: 'https://aeroprive-charter.example',
    src: '/web/aviation/preview.webp',
    scores: [78, 86, 62, 71, 68, 84],
    pins: [
      { id: 'u1', x: 26, y: 32, severity: 'Critical Friction', title: 'Primary Quote CTA Below Fold on 1366px', finding: 'Hero sub-copy pushes the primary Charter Quote button near the bottom edge on laptop viewports.', fix: 'Tighten headline vertical rhythm by 28px and elevate a high-contrast 18K gold primary CTA pill.', liftPct: 18 },
      { id: 'u2', x: 74, y: 22, severity: 'High Impact', title: 'Missing Instant Fleet Availability Indicator', finding: 'High-net-worth brokers look for live empty-leg or tail availability before submitting contact details.', fix: 'Add a compact live availability status pill ("3 Heavy Jets Ready in Geneva/Nice") beside the CTA.', liftPct: 14 },
      { id: 'u3', x: 52, y: 78, severity: 'Quick Win', title: 'Strengthen Trust Bar Above Fold', finding: 'Wyvern Wingman & ARGUS Platinum safety badges appear too far down the scroll depth.', fix: 'Surface crisp monochrome aviation safety credentials directly beneath the hero action row.', liftPct: 8 },
    ],
  },
  {
    id: 'horology-flagship',
    label: 'Swiss Horology Flagship Storefront',
    client: 'Maison Meridian Geneva',
    url: 'https://meridian-horology.example',
    src: '/web/watches/gallery/4.webp',
    scores: [82, 92, 66, 74, 64, 88],
    pins: [
      { id: 'u1', x: 50, y: 46, severity: 'High Impact', title: 'Interactive Calibre Spec Trigger Too Subtle', finding: 'Collectors miss the macro dial zoom & allocation waitlist trigger over dark titanium imagery.', fix: 'Introduce a luminous titanium hairline border and explicit "Inspect Calibre · 360°" pill.', liftPct: 15 },
      { id: 'u2', x: 80, y: 18, severity: 'Critical Friction', title: 'Private Boutique Appointment Buried in Nav', finding: 'High-ticket watch buyers convert 3.2x faster via direct concierge appointment booking.', fix: 'Promote "Book Private Viewing" to a dedicated persistent champagne-gold button in the top right header.', liftPct: 21 },
      { id: 'u3', x: 24, y: 80, severity: 'Quick Win', title: 'Add Allocation Scarcity Counter', finding: 'Edition limit ("18 Pieces Worldwide") lacks visual emphasis near pricing inquiry.', fix: 'Display serial allocation badge in monospace gold typography above the inquiry CTA.', liftPct: 9 },
    ],
  },
  {
    id: 'superyacht-booking',
    label: 'Superyacht Charter Booking Engine',
    client: 'Monaco Yachting Reserve',
    url: 'https://monaco-yachting.example',
    src: '/yachts/2.webp',
    scores: [74, 88, 59, 69, 61, 82],
    pins: [
      { id: 'u1', x: 35, y: 58, severity: 'Critical Friction', title: 'Multi-Step Charter Inquiry Drops 42% on Step 2', finding: 'Requiring full passport & itinerary dates upfront creates premature form abandonment.', fix: 'Replace with a 2-field executive concierge capture (Region + Week) with instant WhatsApp fallback.', liftPct: 24 },
      { id: 'u2', x: 68, y: 36, severity: 'High Impact', title: 'APA & Weekly Rate Transparency Missing', finding: 'Brokers hesitate when weekly charter base rate range is hidden until email follow-up.', fix: 'Show clear "From €185,000 / wk + APA" indicator with instant currency switcher (EUR/USD/CHF).', liftPct: 16 },
      { id: 'u3', x: 22, y: 78, severity: 'Quick Win', title: 'Highlight Crew-to-Guest Ratio & Tenders', finding: 'Principal charterers scan cabin count, stabilization, and toy garage before clicking Inquire.', fix: 'Pin a concise deck telemetry bar (58m · 12 Guests · 14 Crew · Zero-Speed Stabilizers) in the hero footer.', liftPct: 9 },
    ],
  },
  {
    id: 'estate-portal',
    label: 'Ultra-Prime Architectural Estate Portal',
    client: 'Solis Sky Estates',
    url: 'https://solis-estates.example',
    src: '/web/villas/preview.webp',
    scores: [79, 89, 64, 72, 66, 80],
    pins: [
      { id: 'u1', x: 42, y: 36, severity: 'High Impact', title: 'Floorplan & Private Dossier Gating Friction', finding: 'Family-office buyers want immediate sqm/acreage specs before requesting an off-market PDF.', fix: 'Place key architectural telemetry strip (1,450 m² · 6 Suites · Infinity Pool) directly in hero.', liftPct: 14 },
      { id: 'u2', x: 76, y: 74, severity: 'Quick Win', title: 'Mobile Thumb-Zone CTA Placement', finding: 'Floating inquiry button sits in top-right dead zone on mobile screens.', fix: 'Pin a sleek sticky bottom action bar ("Request Private Mandate PDF") on mobile viewports.', liftPct: 11 },
      { id: 'u3', x: 20, y: 24, severity: 'Critical Friction', title: 'No Off-Market Viewing Qualification Path', finding: 'Generic contact form mixes unqualified browsers with serious family-office buyers.', fix: 'Add a 2-tap Private Viewing / Family-Office Desk selector with direct broker calendar sync.', liftPct: 19 },
    ],
  },
  {
    id: 'supercar-configurator',
    label: 'Supercar Bespoke Configurator',
    client: 'Scuderia Carbon Atelier',
    url: 'https://scuderia-carbon.example',
    src: '/6.webp',
    scores: [76, 91, 61, 70, 63, 85],
    pins: [
      { id: 'u1', x: 54, y: 62, severity: 'Critical Friction', title: 'Build-Slot Deposit CTA Lost Against Dark Carbon', finding: 'Low-contrast outline button over exposed carbon-fiber bodywork fails WCAG 4.5:1 visibility.', fix: 'Upgrade "Reserve Production Allocation" to a solid high-luminance amber pill with subtle backdrop blur.', liftPct: 22 },
      { id: 'u2', x: 26, y: 34, severity: 'High Impact', title: 'Bespoke Paint & Trim Swatches Hidden in Drawer', finding: 'Buyers bounce before discovering 14 forged-carbon and satin-metallic atelier finishes.', fix: 'Expose 5 quick-preview livery swatches directly along the left edge with instant spec total.', liftPct: 15 },
      { id: 'u3', x: 78, y: 24, severity: 'Quick Win', title: 'Surface Delivery Window & Homologation Badge', finding: 'International collectors look immediately for EU/US/GCC delivery eligibility and build quarter.', fix: 'Display "Q4 Build Allocation · Global Homologation" pill inside the top spec header.', liftPct: 8 },
    ],
  },
  {
    id: 'michelin-dining-portal',
    label: '3-Star Michelin Private Dining Portal',
    client: 'Atelier Lumière Paris',
    url: 'https://atelier-lumiere.example',
    src: '/v8_hrana/h_1.webp',
    scores: [81, 93, 65, 76, 67, 83],
    pins: [
      { id: 'u1', x: 50, y: 54, severity: 'Critical Friction', title: 'Chef’s Table & Private Salon Booking Takes 5 Clicks', finding: 'Corporate hospitality concierges abandon multi-page table widgets that hide private dining availability.', fix: 'Embed an instant 1-step "Reserve Tasting / Private Salon" bar directly above the fold with date & party size.', liftPct: 23 },
      { id: 'u2', x: 76, y: 26, severity: 'High Impact', title: 'Tasting Menu & Sommelier Pairing Pricing Omitted', finding: 'International guests hesitate to submit card guarantees without seeing menu tier pricing upfront.', fix: 'Preview 9-Course Menu (€320) & Grand Cru Pairing (€240) transparently beside the reservation trigger.', liftPct: 14 },
      { id: 'u3', x: 24, y: 76, severity: 'Quick Win', title: 'Add Instant Language Switcher (EN/FR/IT/JP)', finding: 'Over 65% of luxury hospitality diners book from mobile while traveling internationally.', fix: 'Place a crisp top-header language switcher and downloadable PDF Tasting Menu preview.', liftPct: 9 },
    ],
  },
];

export const SCORE_PILLARS = [
  { id: 'clarity', label: 'Above-the-Fold Value Clarity', weight: 0.22 },
  { id: 'hierarchy', label: 'Visual Hierarchy & Luxury Authority', weight: 0.18 },
  { id: 'cta', label: 'CTA Contrast & Friction', weight: 0.20 },
  { id: 'trust', label: 'Trust & Proof Architecture', weight: 0.16 },
  { id: 'mobile', label: 'Mobile Thumb-Zone Ergonomics', weight: 0.12 },
  { id: 'speed', label: 'Perceived Speed & Motion', weight: 0.12 },
];

export const SEVERITIES = ['Critical Friction', 'High Impact', 'Quick Win'];

export function computeWeightedScore(scores) {
  let total = 0;
  SCORE_PILLARS.forEach((p, idx) => {
    total += (Number(scores[idx]) || 0) * p.weight;
  });
  const rounded = Math.round(total);
  let grade = 'D';
  if (rounded >= 92) grade = 'A+';
  else if (rounded >= 85) grade = 'A';
  else if (rounded >= 78) grade = 'B+';
  else if (rounded >= 70) grade = 'B';
  else if (rounded >= 60) grade = 'C';
  return { score: rounded, grade };
}

export function computeRoiSimulation({ visitors, currentCrPct, dealValue, liftRelPct, redesignFee }) {
  const v = Math.max(0, Number(visitors) || 0);
  const cr = Math.max(0, Number(currentCrPct) || 0) / 100;
  const aov = Math.max(0, Number(dealValue) || 0);
  const lift = Math.max(0, Number(liftRelPct) || 0) / 100;
  const fee = Math.max(0, Number(redesignFee) || 0);

  const currentLeads = v * cr;
  const projectedCr = cr * (1 + lift);
  const projectedLeads = v * projectedCr;
  const currentMonthlyRev = currentLeads * aov;
  const projectedMonthlyRev = projectedLeads * aov;
  const monthlyUplift = projectedMonthlyRev - currentMonthlyRev;
  const annualUplift = monthlyUplift * 12;
  const paybackDays = monthlyUplift > 0 && fee > 0 ? Math.max(1, Math.round((fee / monthlyUplift) * 30)) : 0;
  const roiMultiple = fee > 0 ? (annualUplift / fee).toFixed(1) : '0.0';

  return {
    currentLeads: Math.round(currentLeads),
    projectedLeads: Math.round(projectedLeads),
    projectedCrPct: (projectedCr * 100).toFixed(2),
    currentMonthlyRev: Math.round(currentMonthlyRev),
    projectedMonthlyRev: Math.round(projectedMonthlyRev),
    monthlyUplift: Math.round(monthlyUplift),
    annualUplift: Math.round(annualUplift),
    paybackDays,
    roiMultiple,
  };
}

export async function generateUxAuditProposalPdf({
  clientName,
  targetUrl,
  agencyName,
  agencyLogoSrc,
  currency = 'USD',
  scores,
  weighted,
  pins,
  roiInputs,
  roi,
  screenSrc,
  isProUnlocked,
}) {
  const safeClient = (clientName || 'Client Property Audit').trim();
  const safeUrl = (targetUrl || 'https://client-property.com').trim();
  const safeAgency = (agencyName || 'V10 UX Advisory').trim();
  const currencyMeta = getCurrencyMeta(currency);

  const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#0B0D12' });

  // PAGE 1: EXECUTIVE CONVERSION SCORECARD
  pdf.rect(0, 0, 595.28, 10, { fill: '#D4AF37' });
  pdf.text('EXECUTIVE B2B UI/UX AUDIT & CONVERSION TEARDOWN', 42, 44, { size: 9.5, font: 'F2', color: '#D4AF37' });
  pdf.text(safeClient.toUpperCase().slice(0, 34), 42, 72, { size: 20, font: 'F4', color: '#FFFFFF' });
  pdf.text(`Audited Property: ${safeUrl.slice(0, 42)}   |   Prepared by: ${safeAgency.slice(0, 32)}`, 42, 95, { size: 8.5, font: 'F1', color: '#94A3B8' });

  if (agencyLogoSrc) {
    const logoJpeg = await imageUrlToPdfJpeg(agencyLogoSrc, 240, 100, 0.9, '#0B0D12');
    if (logoJpeg) {
      const ratio = logoJpeg.width / Math.max(1, logoJpeg.height);
      const drawH = 38;
      const drawW = Math.min(110, Math.round(drawH * ratio));
      pdf.addJpegImage(logoJpeg, 553 - drawW, 30, drawW, drawH);
    }
  }

  // Composite Score Box
  pdf.rect(42, 120, 511, 96, { fill: '#121622', stroke: '#D4AF37', lineWidth: 1 });
  pdf.text('COMPOSITE CONVERSION SCORE', 62, 148, { size: 9, font: 'F2', color: '#D4AF37' });
  pdf.text(`${weighted.score} / 100  (GRADE ${weighted.grade})`, 62, 184, { size: 26, font: 'F4', color: '#FFFFFF' });
  pdf.text(`${pins.length} Prioritized UX Friction Findings Identified`, 62, 204, { size: 9.5, font: 'F1', color: '#CBD5E1' });

  pdf.text('EST. MONTHLY LIFT', 370, 148, { size: 9, font: 'F2', color: '#10B981' });
  pdf.text(`+${formatMoney(roi.monthlyUplift, currency, { forPdf: true })}/mo`, 370, 182, { size: 19, font: 'F4', color: '#34D399' });
  pdf.text(`${roi.roiMultiple}x 12-Month Projected ROI`, 370, 204, { size: 9, font: 'F1', color: '#CBD5E1' });

  // 6-Pillar Scorecard Bars
  pdf.text('6-PILLAR WEIGHTED B2B CONVERSION SCORECARD', 42, 250, { size: 10.5, font: 'F2', color: '#FFFFFF' });
  let py = 272;
  SCORE_PILLARS.forEach((pillar, idx) => {
    const val = Math.max(0, Math.min(100, Number(scores[idx]) || 0));
    const barColor = val >= 80 ? '#10B981' : val >= 65 ? '#F59E0B' : '#EF4444';
    pdf.rect(42, py, 511, 56, { fill: '#111520', stroke: '#1F2737', lineWidth: 0.6 });
    pdf.text(`${pillar.label}  (Weight ${Math.round(pillar.weight * 100)}%)`, 56, py + 20, { size: 9.5, font: 'F2', color: '#F8FAFC' });
    pdf.text(`${val} / 100`, 538, py + 20, { size: 10, font: 'F2', color: barColor, align: 'right' });
    pdf.rect(56, py + 32, 482, 10, { fill: '#1E2536' });
    pdf.rect(56, py + 32, Math.max(8, (val / 100) * 482), 10, { fill: barColor });
    py += 66;
  });

  pdf.text(isProUnlocked ? `${safeAgency} · Confidential Executive Audit` : 'V10 UX Audit & Teardown Preview PDF', 42, 796, { size: 8.5, font: 'F1', color: '#94A3B8' });
  pdf.text('PAGE 01 / 03', 553, 796, { size: 8.5, font: 'F2', color: '#D4AF37', align: 'right' });

  // PAGE 2: ANNOTATED SCREENSHOT & UX TEARDOWN PINS
  pdf.addPage('#0B0D12');
  pdf.rect(0, 0, 595.28, 10, { fill: '#D4AF37' });
  pdf.text('02 · ANNOTATED UX FRICTION TEARDOWN & REMEDIATION PLAN', 42, 44, { size: 11, font: 'F2', color: '#D4AF37' });

  const imgX = 42;
  const imgY = 68;
  const imgW = 511;
  const imgH = 286;
  const screenJpeg = await imageUrlToPdfJpeg(screenSrc, 960, 540, 0.86, '#0B0D12');
  if (screenJpeg) {
    pdf.addJpegImage(screenJpeg, imgX, imgY, imgW, imgH);
    // Draw numbered UX pins directly onto Page 2 screenshot
    pins.slice(0, 12).forEach((pin, idx) => {
      const px = imgX + (Math.max(4, Math.min(96, Number(pin.x) || 50)) / 100) * imgW;
      const pyPin = imgY + (Math.max(4, Math.min(96, Number(pin.y) || 50)) / 100) * imgH;
      const sevCol = pin.severity === 'Critical Friction' ? '#EF4444' : pin.severity === 'High Impact' ? '#F59E0B' : '#10B981';
      const txtCol = pin.severity === 'Critical Friction' ? '#FFFFFF' : '#090B10';
      pdf.rect(px - 10, pyPin - 10, 20, 20, { fill: sevCol, stroke: '#FFFFFF', lineWidth: 1.2 });
      pdf.text(String(idx + 1), px, pyPin + 3.5, { size: 9.5, font: 'F2', color: txtCol, align: 'center' });
    });
  }

  let fy = 376;
  if (pins.length === 0) {
    pdf.rect(42, fy, 511, 52, { fill: '#121622', stroke: '#232B3D', lineWidth: 0.6 });
    pdf.text('No numbered UX findings recorded yet. Place pins on the teardown canvas to populate this roadmap.', 56, fy + 30, { size: 9, font: 'F1', color: '#94A3B8' });
  } else {
    pins.slice(0, 6).forEach((pin, idx) => {
      const sevCol = pin.severity === 'Critical Friction' ? '#EF4444' : pin.severity === 'High Impact' ? '#F59E0B' : '#10B981';
      pdf.rect(42, fy, 511, 62, { fill: '#121622', stroke: '#232B3D', lineWidth: 0.6 });
      pdf.text(`#${idx + 1}  ${(pin.title || 'UX Finding').slice(0, 56)}`, 54, fy + 18, { size: 9.5, font: 'F2', color: '#FFFFFF' });
      pdf.text(`${(pin.severity || 'High Impact').toUpperCase()}  |  +${pin.liftPct || 0}% EST LIFT`, 540, fy + 18, { size: 8, font: 'F2', color: sevCol, align: 'right' });
      pdf.text(`Finding: ${(pin.finding || '').slice(0, 96)}`, 54, fy + 36, { size: 8.2, font: 'F1', color: '#CBD5E1' });
      pdf.text(`Fix: ${(pin.fix || '').slice(0, 98)}`, 54, fy + 51, { size: 8.2, font: 'F1', color: '#34D399' });
      fy += 68;
    });
  }
  pdf.text('PAGE 02 / 03', 553, 810, { size: 8.5, font: 'F2', color: '#D4AF37', align: 'right' });

  // PAGE 3: CONVERSION ROI FORECAST & REDESIGN PROPOSAL
  pdf.addPage('#FFFFFF');
  pdf.rect(0, 0, 595.28, 72, { fill: '#0B0D12' });
  pdf.text('03 · B2B CONVERSION LIFT ROI FORECAST & REDESIGN PROPOSAL', 42, 44, { size: 11.5, font: 'F2', color: '#D4AF37' });

  const metricsRows = [
    ['Monthly Qualified Traffic', `${Number(roiInputs.visitors || 0).toLocaleString('en-US')} visitors / mo`],
    ['Current Conversion Rate & Revenue', `${roiInputs.currentCrPct || 0}%  (${roi.currentLeads} deals)  =  ${formatMoney(roi.currentMonthlyRev, currency, { forPdf: true })} / mo`],
    ['Projected Post-Redesign CR (+Lift)', `${roi.projectedCrPct}% (+${roiInputs.liftRelPct || 0}% rel.)  =  ${formatMoney(roi.projectedMonthlyRev, currency, { forPdf: true })} / mo`],
    ['Projected Net Monthly Revenue Gain', `+${formatMoney(roi.monthlyUplift, currency, { forPdf: true })} / month`],
    ['Projected Annualized Revenue Impact', `+${formatMoney(roi.annualUplift, currency, { forPdf: true })} / year`],
    ['Proposed Executive Redesign Fee', `${formatMoney(roiInputs.redesignFee, currency, { forPdf: true })} ${currencyMeta.code} one-time`],
    ['Estimated Payback Period & 12M ROI', `${roi.paybackDays > 0 ? `${roi.paybackDays} days payback` : 'Instant / Custom'}   |   ${roi.roiMultiple}x 12-Month Return`],
  ];

  let ry = 104;
  metricsRows.forEach(([label, val], idx) => {
    pdf.rect(42, ry, 511, 38, { fill: idx % 2 === 0 ? '#F8FAFC' : '#FFFFFF', stroke: '#E2E8F0', lineWidth: 0.6 });
    pdf.text(label, 56, ry + 23, { size: 9.5, font: 'F2', color: '#0F172A' });
    pdf.text(val, 540, ry + 23, { size: 9.5, font: 'F2', color: idx >= 3 && idx <= 4 ? '#059669' : '#1E293B', align: 'right' });
    ry += 42;
  });

  pdf.rect(42, 430, 511, 180, { fill: '#0F172A' });
  pdf.text('RECOMMENDED 14-DAY CONVERSION REDESIGN SPRINT', 62, 462, { size: 10.5, font: 'F2', color: '#D4AF37' });
  pdf.paragraph(
    `Phase 1 (Days 1-4): Above-the-fold conversion architecture, luxury visual hierarchy, and high-contrast CTA system addressing all Critical Friction findings. Phase 2 (Days 5-10): High-velocity React/60FPS interactive build, mobile thumb-zone optimization, and trust-proof modules. Phase 3 (Days 11-14): Cross-browser QA, analytics event verification, and executive launch handoff.`,
    62,
    488,
    { size: 9.5, leading: 15, maxChars: 72, font: 'F1', color: '#E2E8F0' }
  );

  pdf.text(`Prepared by ${safeAgency} · info@aitoolsprosmart.com`, 42, 796, { size: 8.5, font: 'F1', color: '#64748B' });
  pdf.text('PAGE 03 / 03', 553, 796, { size: 8.5, font: 'F2', color: '#0F172A', align: 'right' });

  return pdf.buildBlob();
}
