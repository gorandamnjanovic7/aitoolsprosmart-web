import { VectorPdfBuilder, imageUrlToPdfJpeg } from '../shared/vectorPdf';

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
    src: '/web/watches/preview.webp',
    scores: [82, 92, 66, 74, 64, 88],
    pins: [
      { id: 'u1', x: 50, y: 45, severity: 'High Impact', title: 'Interactive Calibre Spec Trigger Too Subtle', finding: 'Collectors miss the macro dial zoom & allocation waitlist trigger over dark obsidian imagery.', fix: 'Introduce a luminous titanium hairline border and explicit "Inspect Calibre · 360°" pill.', liftPct: 15 },
      { id: 'u2', x: 80, y: 18, severity: 'Critical Friction', title: 'Private Boutique Appointment Buried in Nav', finding: 'High-ticket watch buyers convert 3.2x faster via direct concierge appointment booking.', fix: 'Promote "Book Private Viewing" to a dedicated persistent amber button in the top right header.', liftPct: 21 },
      { id: 'u3', x: 24, y: 80, severity: 'Quick Win', title: 'Add Allocation Scarcity Counter', finding: 'Edition limit ("18 Pieces Worldwide") lacks visual emphasis near pricing inquiry.', fix: 'Display serial allocation badge in monospace gold typography above the inquiry CTA.', liftPct: 9 },
    ],
  },
  {
    id: 'superyacht-booking',
    label: 'Superyacht Charter Booking Engine',
    client: 'Tideglass Yachts Monaco',
    url: 'https://tideglass-yachts.example',
    src: '/web/superyachts/preview.webp',
    scores: [74, 88, 59, 69, 61, 82],
    pins: [
      { id: 'u1', x: 35, y: 58, severity: 'Critical Friction', title: 'Multi-Step Charter Inquiry Drops 42% on Step 2', finding: 'Requiring full passport & itinerary dates upfront creates premature form abandonment.', fix: 'Replace with a 2-field executive concierge capture (Region + Week) with instant WhatsApp fallback.', liftPct: 24 },
      { id: 'u2', x: 68, y: 36, severity: 'High Impact', title: 'APA & Weekly Rate Transparency Missing', finding: 'Brokers hesitate when weekly charter base rate range is hidden until email follow-up.', fix: 'Show clear "From €185,000 / wk + APA" indicator with instant currency switcher (EUR/USD).', liftPct: 16 },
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
      { id: 'u1', x: 42, y: 36, severity: 'High Impact', title: 'Floorplan & Private Dossier Gating Friction', finding: 'Family-office buyers want immediate sqm/acreage specs before requesting an off-market PDF.', fix: 'Place key architectural telemetry strip (1,450 m² · 6 Suites · Private Helipad) directly in hero.', liftPct: 14 },
      { id: 'u2', x: 76, y: 74, severity: 'Quick Win', title: 'Mobile Thumb-Zone CTA Placement', finding: 'Floating inquiry button sits in top-right dead zone on mobile screens.', fix: 'Pin a sleek sticky bottom action bar ("Request Private Mandate PDF") on mobile viewports.', liftPct: 11 },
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
  const v = Math.max(100, Number(visitors) || 0);
  const cr = Math.max(0.05, Number(currentCrPct) || 0) / 100;
  const aov = Math.max(50, Number(dealValue) || 0);
  const lift = Math.max(1, Number(liftRelPct) || 0) / 100;
  const fee = Math.max(500, Number(redesignFee) || 0);

  const currentLeads = v * cr;
  const projectedCr = cr * (1 + lift);
  const projectedLeads = v * projectedCr;
  const currentMonthlyRev = currentLeads * aov;
  const projectedMonthlyRev = projectedLeads * aov;
  const monthlyUplift = projectedMonthlyRev - currentMonthlyRev;
  const annualUplift = monthlyUplift * 12;
  const paybackDays = monthlyUplift > 0 ? Math.max(1, Math.round((fee / monthlyUplift) * 30)) : 999;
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
  scores,
  weighted,
  pins,
  roiInputs,
  roi,
  screenSrc,
  isProUnlocked,
}) {
  const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#0B0D12' });

  // PAGE 1: EXECUTIVE CONVERSION SCORECARD
  pdf.rect(0, 0, 595.28, 10, { fill: '#D4AF37' });
  pdf.text('EXECUTIVE B2B UI/UX AUDIT & CONVERSION TEARDOWN', 42, 46, { size: 9.5, font: 'F2', color: '#D4AF37' });
  pdf.text(clientName.toUpperCase(), 42, 74, { size: 22, font: 'F4', color: '#FFFFFF' });
  pdf.text(`Audited Property: ${targetUrl}   |   Prepared by: ${agencyName}`, 42, 96, { size: 9, font: 'F1', color: '#94A3B8' });

  // Composite Score Box
  pdf.rect(42, 120, 511, 96, { fill: '#121622', stroke: '#D4AF37', lineWidth: 1 });
  pdf.text('COMPOSITE CONVERSION SCORE', 62, 148, { size: 9, font: 'F2', color: '#D4AF37' });
  pdf.text(`${weighted.score} / 100  (GRADE ${weighted.grade})`, 62, 184, { size: 26, font: 'F4', color: '#FFFFFF' });
  pdf.text(`${pins.length} Prioritized UX Friction Findings Identified`, 62, 204, { size: 9.5, font: 'F1', color: '#CBD5E1' });

  pdf.text('EST. MONTHLY LIFT', 385, 148, { size: 9, font: 'F2', color: '#10B981' });
  pdf.text(`+$${roi.monthlyUplift.toLocaleString()}/mo`, 385, 182, { size: 20, font: 'F4', color: '#34D399' });
  pdf.text(`${roi.roiMultiple}x 12-Month Projected ROI`, 385, 204, { size: 9, font: 'F1', color: '#CBD5E1' });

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

  pdf.text(isProUnlocked ? `${agencyName} · Confidential Executive Audit` : 'V10 UX Audit & Teardown Preview PDF', 42, 796, { size: 8.5, font: 'F1', color: '#94A3B8' });
  pdf.text('PAGE 01 / 03', 553, 796, { size: 8.5, font: 'F2', color: '#D4AF37', align: 'right' });

  // PAGE 2: ANNOTATED SCREENSHOT & UX TEARDOWN PINS
  pdf.addPage('#0B0D12');
  pdf.rect(0, 0, 595.28, 10, { fill: '#D4AF37' });
  pdf.text('02 · ANNOTATED UX FRICTION TEARDOWN & REMEDIATION PLAN', 42, 44, { size: 11, font: 'F2', color: '#D4AF37' });

  const screenJpeg = await imageUrlToPdfJpeg(screenSrc, 840, 520, 0.85);
  if (screenJpeg) {
    pdf.addJpegImage(screenJpeg, 42, 68, 511, 286);
  }

  let fy = 376;
  pins.slice(0, 6).forEach((pin, idx) => {
    const sevCol = pin.severity === 'Critical Friction' ? '#EF4444' : pin.severity === 'High Impact' ? '#F59E0B' : '#10B981';
    pdf.rect(42, fy, 511, 62, { fill: '#121622', stroke: '#232B3D', lineWidth: 0.6 });
    pdf.text(`#${idx + 1}  ${pin.title}`, 54, fy + 18, { size: 9.5, font: 'F2', color: '#FFFFFF' });
    pdf.text(`${pin.severity.toUpperCase()}  |  +${pin.liftPct}% EST LIFT`, 540, fy + 18, { size: 8, font: 'F2', color: sevCol, align: 'right' });
    pdf.text(`Finding: ${pin.finding.slice(0, 96)}`, 54, fy + 36, { size: 8.2, font: 'F1', color: '#CBD5E1' });
    pdf.text(`Fix: ${pin.fix.slice(0, 98)}`, 54, fy + 51, { size: 8.2, font: 'F1', color: '#34D399' });
    fy += 68;
  });
  pdf.text('PAGE 02 / 03', 553, 810, { size: 8.5, font: 'F2', color: '#D4AF37', align: 'right' });

  // PAGE 3: CONVERSION ROI FORECAST & REDESIGN PROPOSAL
  pdf.addPage('#FFFFFF');
  pdf.rect(0, 0, 595.28, 72, { fill: '#0B0D12' });
  pdf.text('03 · B2B CONVERSION LIFT ROI FORECAST & REDESIGN PROPOSAL', 42, 44, { size: 11.5, font: 'F2', color: '#D4AF37' });

  const metricsRows = [
    ['Monthly Qualified Traffic', `${Number(roiInputs.visitors).toLocaleString()} visitors / mo`],
    ['Current Conversion Rate & Revenue', `${roiInputs.currentCrPct}%  (${roi.currentLeads} deals)  =  $${roi.currentMonthlyRev.toLocaleString()} / mo`],
    ['Projected Post-Redesign CR (+Lift)', `${roi.projectedCrPct}% (+${roiInputs.liftRelPct}% rel.)  =  $${roi.projectedMonthlyRev.toLocaleString()} / mo`],
    ['Projected Net Monthly Revenue Gain', `+$${roi.monthlyUplift.toLocaleString()} / month`],
    ['Projected Annualized Revenue Impact', `+$${roi.annualUplift.toLocaleString()} / year`],
    ['Proposed Executive Redesign Fee', `$${Number(roiInputs.redesignFee).toLocaleString()} USD one-time`],
    ['Estimated Payback Period & 12M ROI', `${roi.paybackDays} days payback   |   ${roi.roiMultiple}x 12-Month Return`],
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

  pdf.text(`Prepared by ${agencyName} · info@aitoolsprosmart.com`, 42, 796, { size: 8.5, font: 'F1', color: '#64748B' });
  pdf.text('PAGE 03 / 03', 553, 796, { size: 8.5, font: 'F2', color: '#0F172A', align: 'right' });

  return pdf.buildBlob();
}
