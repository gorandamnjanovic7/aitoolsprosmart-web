// ============================================================================
// FAJL: src/dodatno/V10LicenseEngine.js
// NAMENA: Centralni motor za:
//         1. KLIJENTSKE DOKUMENTE: Standard / Enterprise / Buyout (License Only ili Invoice + License)
//         2. INTERNU PORESKU FAKTURU ZA SRBIJU (SRB/ENG Račun sa USD + RSD preračunom za Poresku)
// ============================================================================

const esc = (str = '') =>
  String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const detectOrderLicenseTier = (order = {}) => {
  const explicit = String(order.licenseTier || order.recommendedLicense || '').toLowerCase();
  if (explicit === 'buyout' || explicit === 'exclusive') return 'buyout';
  if (explicit === 'enterprise') return 'enterprise';
  if (explicit === 'standard') return 'standard';

  const prod = String(order.zeliPaket || order.film || order.productName || order.projectTitle || '').toUpperCase();
  if (prod.includes('BUYOUT') || prod.includes('RETIRE')) return 'buyout';
  if (prod.includes('ENTERPRISE') || prod.includes('MASTER') || prod.includes('GLOBAL')) {
    return 'enterprise';
  }

  let numericPrice = 0;
  if (order.cenaPaketa) numericPrice = Math.ceil(Number(order.cenaPaketa) / 117);
  else if (order.price) numericPrice = Number(order.price);
  else if (order.amount) numericPrice = Number(order.amount);

  if (numericPrice >= 1100) return 'buyout';
  if (numericPrice >= 500) return 'enterprise';
  return 'standard';
};

export const detectOrderPaidStatus = (order = {}) => {
  if (order.forceProForma || order.isSpecimen) return false;
  if (order.isPaid === true) return true;

  const st = String(order.status || '').toLowerCase();
  if (['paid', 'completed', 'completed_verified', 'active', 'approved_paid', 'settled'].includes(st)) {
    return true;
  }
  if (['pending', 'unpaid', 'initiating_gateway', 'awaiting_payment', 'draft'].includes(st)) {
    return false;
  }
  if (order.method === 'Direct B2B Transfer') return true;
  if (order.pitchId || order.leadType) return false;

  return true;
};

const generateTrackingHash = () => {
  const seg = () => Math.random().toString(36).substring(2, 6).toUpperCase();
  return `V10-TRK-${seg()}-${seg()}-${seg()}-${seg()}`;
};

export const extractOrderUsdAmount = (order = {}, tier = 'standard') => {
  const crossSellAddon = order.crossSellKit || null;
  const crossSellPriceNum = crossSellAddon ? Number(crossSellAddon.price || 99) : 0;

  if (order.cenaPaketa) return Math.ceil(Number(order.cenaPaketa) / 117);
  if (order.price !== undefined && order.price !== null && order.price !== '') return Number(order.price);
  if (order.amount !== undefined && order.amount !== null && order.amount !== '') return Number(order.amount);
  if (tier === 'buyout' && order.priceBuyout) return Number(order.priceBuyout) + crossSellPriceNum;
  if (tier === 'enterprise' && order.priceEnterprise) return Number(order.priceEnterprise) + crossSellPriceNum;
  if (order.priceStandard) return Number(order.priceStandard) + crossSellPriceNum;
  return 0;
};

// ============================================================================
// 1. ZVANIČNA KLIJENTSKA FAKTURA I LICENCA (ENG)
// ============================================================================
export function openV10DocumentPrint({
  orderData = {},
  tierOverride = 'auto',
  withInvoice = true,
  paymentOverride = 'auto'
}) {
  const tier = tierOverride === 'auto' ? detectOrderLicenseTier(orderData) : tierOverride;
  const isBuyout = tier === 'buyout';
  const isEnterprise = tier === 'enterprise' || isBuyout;
  const isPaid =
    paymentOverride === 'paid'
      ? true
      : paymentOverride === 'proforma'
      ? false
      : detectOrderPaidStatus(orderData);

  const prefix = !isPaid ? 'PRO' : withInvoice ? 'INV' : 'LIC';
  const docNum = orderData.customInvoiceNumber || `${prefix}-V10-${Math.floor(Math.random() * 90000 + 10000)}`;
  const licenseKey = orderData.trackingHash || generateTrackingHash();

  let dateObj = new Date();
  if (orderData.requestDate?.toDate) dateObj = orderData.requestDate.toDate();
  else if (orderData.createdAt?.toDate) dateObj = orderData.createdAt.toDate();
  else if (orderData.vreme?.toDate) dateObj = orderData.vreme.toDate();

  const formattedDate = dateObj.toLocaleString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const fullPersonName = [orderData.firstName || orderData.ime || orderData.klijent || '', orderData.lastName || '']
    .join(' ')
    .trim();
  const companyTitle = orderData.company || orderData.companyName || '';
  const clientName = companyTitle
    ? `${companyTitle}${fullPersonName ? ` (${fullPersonName})` : ''}`
    : fullPersonName || orderData.agencyName || 'Authorized B2B Client';

  const clientVat = orderData.vatId || orderData.taxId || orderData.pib || '';
  const clientEmail =
    orderData.email || orderData.clientEmail || orderData.approverEmail || orderData.creatorEmail || 'N/A';
  const clientCountry = orderData.country || '';

  const productName =
    orderData.zeliPaket ||
    orderData.film ||
    orderData.productName ||
    (orderData.mixCode ? `Custom ${orderData.sceneCount || 20}-Scene 150MP Mix Vault [${orderData.mixCode}]` : '') ||
    orderData.projectTitle ||
    'Visionary Factory V10 Commercial Package';

  const crossSellAddon = orderData.crossSellKit || null;
  const crossSellPriceNum = crossSellAddon ? Number(crossSellAddon.price || 99) : 0;
  const totalPriceNum = extractOrderUsdAmount(orderData, tier);

  const finalPrice = totalPriceNum.toFixed(2);
  const baseLinePrice = Math.max(0, totalPriceNum - crossSellPriceNum).toFixed(2);
  const isMonthly = Boolean(orderData.isMonthly || orderData.status === 'ACTIVE');

  const uiuxProjects = Array.isArray(orderData.selectedProjects) ? orderData.selectedProjects : [];
  const mixScenes = Array.isArray(orderData.scenes) ? orderData.scenes : [];

  let formatSpec = crossSellAddon
    ? '150MP Master Print JPG + 4K UHD + WebP + Production React/Tailwind UI Kit & Master .PSD'
    : 'High-Resolution 150MP Master Print JPG + 4K UHD JPG + WebP Commercial Archive';

  if (uiuxProjects.length > 0) {
    formatSpec = 'Master UI/UX Templates, Source .PSD Layers & Production Code Archive (.ZIP)';
  }

  let invoiceRowsHtml = '';
  let coveredAssetsHtml = '';

  if (uiuxProjects.length > 0) {
    invoiceRowsHtml = uiuxProjects
      .map(
        (p, idx) => `
        <tr>
          <td><strong>${idx + 1}. V10 UI/UX Asset: ${esc(p.title)}</strong><br><small style="color:#64748b;">Format: Master .PSD &amp; .ZIP Archive ${p.engine ? `(${esc(p.engine)})` : ''}</small></td>
          <td style="text-align:center;">1</td>
          <td style="text-align:right;font-weight:700;">Included</td>
        </tr>`
      )
      .join('');
    coveredAssetsHtml = uiuxProjects
      .map((p) => `<li><strong>${esc(p.title)}</strong> — Master PSD &amp; Production ZIP</li>`)
      .join('');
  } else if (mixScenes.length > 0) {
    invoiceRowsHtml = `
      <tr>
        <td>
          <strong>1. ${esc(productName)}</strong><br>
          <small style="color:#64748b;">${mixScenes.length} Hand-Picked Master Scenes (150MP Print + 4K UHD + WebP)${
            isBuyout ? ' • INCLUDES PERMANENT PUBLIC STORE RETIREMENT (24H SLA)' : ''
          }</small>
        </td>
        <td style="text-align:center;">${mixScenes.length} Scenes</td>
        <td style="text-align:right;font-weight:700;">$${esc(baseLinePrice)}</td>
      </tr>
      ${
        crossSellAddon
          ? `<tr>
              <td>
                <strong>2. VIP Bundle Add-On: ${esc(crossSellAddon.title)}</strong><br> <small style="color:#059669;">Production React/Tailwind Code + Layered Master .PSD (50\% Bundle Discount Applied)</small> </td> <td style="text-align:center;">1 Kit</td> <td style="text-align:right;font-weight:700;">$${crossSellPriceNum.toFixed(2)}</td>
            </tr>`
          : ''
      }`;

    coveredAssetsHtml =
      mixScenes
        .map(
          (s, idx) =>
            `<li><strong>Scene #${String(idx + 1).padStart(2, '0')} [${esc(s.storeSection || 'V10')}]:</strong> ${esc(
              s.paketTitle || 'Master Scene'
            )} — Slot <strong>${esc(s.slotLabel || 'COVER')}</strong></li>`
        )
        .join('') +
      (crossSellAddon
        ? `<li style="color:#047857;"><strong>+ UI/UX PRODUCTION KIT:</strong> ${esc(crossSellAddon.title)} (React/Tailwind + Master .PSD)</li>`
        : '');
  } else {
    invoiceRowsHtml = `
      <tr>
        <td><strong>${esc(productName)}</strong><br><small style="color:#64748b;">${esc(formatSpec)}</small></td>
        <td style="text-align:center;">1</td>
        <td style="text-align:right;font-weight:700;">$${esc(finalPrice)}</td>
      </tr>`;
    coveredAssetsHtml = `<li><strong>${esc(productName)}</strong> (${esc(formatSpec)})</li>`;
  }

  const licenseBadgeColor = isBuyout ? '#7e22ce' : isEnterprise ? '#b45309' : '#0369a1';
  const licenseHeaderTitle = isBuyout
    ? 'EXCLUSIVE MARKET BUYOUT LICENSE'
    : isEnterprise
    ? 'PREMIUM ENTERPRISE LICENSE'
    : 'STANDARD COMMERCIAL LICENSE';

  const licenseSubtitle = isBuyout
    ? 'Forward-Exclusive Commercial Rights & Permanent Public Vault Retirement Agreement'
    : isEnterprise
    ? 'Commercial Rights Transfer and Technical Usage Agreement'
    : 'Single-Client Commercial Usage & Technical Agreement';

  const licenseTypeLine = isBuyout
    ? 'Exclusive Market Buyout (Forward-Exclusive, Perpetual, Worldwide Unlimited + Retired From Public Sale Within 24h)'
    : isEnterprise
    ? 'Global Enterprise (Non-Exclusive, Perpetual, Commercial — Unlimited Print, OOH & Multi-Client)'
    : 'Standard Commercial (Non-Exclusive, Perpetual — 1 Client / 1 Project, Print up to 5,000 copies)';

  const section1Text = isBuyout
    ? 'This document constitutes a legally binding Exclusive Market Buyout Agreement between the Licensor and the Licensee (Client). Upon full payment settlement, the Licensor permanently retires and delists the covered visual scenes from public sale on Visionary Factory (aitoolsprosmart.com) within twenty-four (24) hours, granting the Client forward-exclusive, perpetual, worldwide commercial exploitation rights. Any standard non-exclusive licenses validly issued to third parties prior to the settlement timestamp remain unaffected.'
    : isEnterprise
    ? 'This document constitutes a legally binding agreement between the Licensor and the Licensee (Client). By purchasing this digital product, the Client is granted a non-exclusive, perpetual, and worldwide right to use the purchased digital assets for commercial and non-commercial purposes, in accordance with the terms defined herein.'
    : 'This document constitutes a legally binding agreement between the Licensor and the Licensee (Client). By purchasing this digital product, the Client is granted a non-exclusive, perpetual right to integrate the purchased digital assets into one (1) commercial client project or single brand campaign (covering up to 3 team seats), in accordance with the terms defined herein.';

  const section2Items = isEnterprise
    ? `
      ${
        isBuyout
          ? '<li><strong>Permanent Store Delisting &amp; Market Exclusivity:</strong> Guaranteed removal of all covered scenes from the public Visionary Factory marketplace within 24 hours of settlement so no future competitor may license them.</li>'
          : ''
      }
      <li><strong>Global Digital &amp; UI/UX Deployment:</strong> Unlimited usage in paid advertising (Meta, Google, TikTok, etc.), commercial websites, SaaS applications, and UI/UX interfaces.</li>
      <li><strong>Print, OOH, and Merchandising:</strong> Usage in all print media formats (catalogs, billboards, architectural wraps, product packaging), with no limitations on print run or circulation.</li>
      <li><strong>Broadcasting and Production:</strong> Integration into video production, TV commercials, films, music videos, and corporate presentations.</li>
      <li><strong>Creative Modification:</strong> The Client has the full right to alter, crop, animate, retouch, color-grade, and customize source code/.PSD layers for client solutions.</li>
    `
    : `
      <li><strong>Digital &amp; Web Deployment (Single Project):</strong> Usage on websites, landing pages, applications, UI/UX interfaces, and social/paid digital ads for one (1) specified brand or client campaign.</li>
      <li><strong>Standard Print Media:</strong> Usage in brochures, magazines, indoor framing, menus, and physical print runs up to <strong>5,000 copies</strong> total.</li>
      <li><strong>Creative Modification:</strong> The Client has the right to alter, crop, retouch, color-grade, and customize included templates within the single licensed end-product.</li>
    `;

  const section3Items = isEnterprise
    ? `
      <li><strong>Raw Stock &amp; Template Resale Prohibition:</strong> Uploading or reselling the raw unmodified visual files, .PSD layers, or standalone UI templates on competing marketplaces is strictly prohibited.</li>
      <li><strong>AI Model Training (Data Mining):</strong> The use of these files for training, calibrating, or developing third-party machine-learning or artificial intelligence models is strictly prohibited.</li>
      <li><strong>Foundational Authorship:</strong> The Client retains 100% ownership of their final branded campaign and deployed websites, without claiming authorship of the underlying Visionary Factory raw assets.</li>
    `
    : `
      <li><strong>Multi-Client Reuse &amp; Resale:</strong> Reusing the same raw visuals/templates across multiple unrelated clients, or reselling/uploading raw files to stock platforms is strictly prohibited.</li>
      <li><strong>Mass OOH Billboards &amp; Broadcast TV:</strong> Worldwide unlimited OOH highway billboards, mass merchandise packaging (over 5,000 units), and broadcast television require upgrading to the <em>Premium Enterprise</em> or <em>Exclusive Buyout</em> tier.</li>
      <li><strong>AI Model Training &amp; Original Authorship:</strong> Using these files to train AI/ML models or claiming authorship over the foundational raw assets is strictly prohibited.</li>
    `;

  const statusBlockHtml = isPaid
    ? `
      <div class="payment-status paid">
        <span class="status-badge paid-text">✓ SECURED &amp; ${isBuyout ? 'EXCLUSIVE BUYOUT + RETIREMENT ACTIVATED' : 'COMMERCIAL LICENSE GRANTED'}</span>
        <small style="color:#475569;">Verified Timestamp: ${esc(formattedDate)} • Payment Channel: ${esc(orderData.method || orderData.paymentSource || 'Official Security Checkout')}</small>
      </div>`
    : `
      <div class="payment-status pending">
        <span class="status-badge pending-text">⏳ PRO-FORMA QUOTE • AWAITING PAYMENT SETTLEMENT</span>
        <small style="color:#7c2d12;">Commercial usage rights ${isBuyout ? 'and 24h public store retirement ' : ''}enter into force strictly upon full payment settlement via Visionary Factory Security Checkout or authorized B2B wire.</small>
      </div>`;

  const tierShortLabel = isBuyout
    ? 'EXCLUSIVE MARKET BUYOUT'
    : isEnterprise
    ? 'GLOBAL ENTERPRISE'
    : 'STANDARD COMMERCIAL';

  const invoiceSectionHtml = withInvoice
    ? `
      <div class="sheet invoice-sheet">
        <div class="header">
          <div>
            <div class="eyebrow">VISIONARY FACTORY V10 • OFFICIAL COMMERCIAL RECORD</div>
            <h1>${isPaid ? 'INVOICE' : 'PRO-FORMA INVOICE'}</h1>
          </div>
          <div style="text-align:right;font-size:13px;line-height:1.6;">
            <strong>Document No:</strong> ${esc(docNum)}<br>
            <strong>Issue Date:</strong> ${esc(formattedDate)}<br>
            <strong>License Tier:</strong> <span style="color:${licenseBadgeColor};font-weight:800;">${tierShortLabel}</span><br>
            <strong style="color:#b45309;">Tracking Hash: ${esc(licenseKey)}</strong>
          </div>
        </div>

        <div class="details-wrapper">
          <div class="details-col">
            <span class="section-label">FROM (Licensor &amp; Issuer):</span>
            <strong>Goran Damnjanović | Visionary Factory</strong><br>
            Belgrade, Serbia<br>
            Platform: https://aitoolsprosmart.com<br>
            Support: info@aitoolsprosmart.com
          </div>
          <div class="details-col" style="text-align:right;">
            <span class="section-label">BILL TO (Licensee / Client):</span>
            <strong>${esc(clientName)}</strong><br>
            ${clientVat ? `VAT / Tax ID: ${esc(clientVat)}<br>` : ''}
            ${esc(clientEmail)}<br>
            ${esc(clientCountry)}
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Description of Licensed Digital Assets</th>
              <th style="text-align:center;">Qty</th>
              <th style="text-align:right;">Amount (USD)</th>
            </tr>
          </thead>
          <tbody>
            ${invoiceRowsHtml}
          </tbody>
        </table>

        <div class="total-box">
          <div class="due">${isPaid ? 'TOTAL PAID' : 'TOTAL AMOUNT DUE'}: $${esc(finalPrice)}${isMonthly ? ' / month' : ' USD'}</div>
          <div style="font-size:11px;color:#64748b;margin-top:4px;">Includes ${esc(licenseHeaderTitle)} Terms${crossSellAddon ? ' + UI/UX Bundle Add-On' : ''}</div>
        </div>

        ${statusBlockHtml}

        <div class="footer">
          Visionary Factory (aitoolsprosmart.com) • Electronically generated commercial document, valid without physical signature or stamp.
        </div>
      </div>
    `
    : '';

  const html = `<!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8" />
    <title>${withInvoice ? `${isPaid ? 'Invoice' : 'Pro-Forma'} & ${licenseHeaderTitle}` : licenseHeaderTitle} - ${esc(docNum)}</title>
    <style>
      * { box-sizing: border-box; }
      body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; margin: 0; padding: 28px; background: #fff; color: #1e293b; }
      .sheet { position: relative; overflow: hidden; max-width: 820px; margin: 0 auto; padding: 38px 42px; border: 1px solid #cbd5e1; border-radius: 8px; }
      .page-break { page-break-before: always; margin-top: 32px; }
      .specimen-watermark { position: absolute; top: 46%; left: 50%; transform: translate(-50%, -50%) rotate(-28deg); font-size: 46px; font-weight: 900; color: rgba(234, 88, 12, 0.09); white-space: nowrap; pointer-events: none; letter-spacing: 4px; text-transform: uppercase; z-index: 0; }
      .eyebrow { font-size: 10px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; color: #64748b; margin-bottom: 4px; }
      .header { position: relative; z-index: 1; display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f172a; padding-bottom: 18px; margin-bottom: 28px; }
      .header h1 { margin: 0; font-size: 32px; font-weight: 900; letter-spacing: 1.5px; color: ${licenseBadgeColor}; text-transform: uppercase; }
      .details-wrapper { display: flex; justify-content: space-between; gap: 24px; margin-bottom: 28px; font-size: 13px; line-height: 1.6; }
      .details-col { width: 48%; }
      .section-label { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.4px; color: #64748b; display: block; margin-bottom: 4px; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 13px; }
      table th, table td { padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: left; }
      table th { background: #f8fafc; font-size: 11px; font-weight: 800; text-transform: uppercase; color: #475569; }
      .total-box { text-align: right; border-top: 2px solid #0f172a; padding-top: 16px; }
      .total-box .due { font-size: 24px; font-weight: 900; color: #0f172a; }
      .payment-status { margin-top: 26px; padding: 16px 18px; }
      .payment-status.paid { background: #f0fdf4; border-left: 4px solid #16a34a; }
      .payment-status.pending { background: #fff7ed; border-left: 4px solid #ea580c; }
      .status-badge { font-weight: 900; font-size: 13px; text-transform: uppercase; display: block; margin-bottom: 3px; }
      .paid-text { color: #15803d; }
      .pending-text { color: #c2410c; }
      .meta-grid { position: relative; z-index: 1; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 16px 20px; margin-bottom: 22px; font-size: 12.5px; line-height: 1.75; }
      .hash-bar { position: relative; z-index: 1; background: #0f172a; color: #fbbf24; padding: 10px 14px; text-align: center; font-family: monospace; font-size: 14px; font-weight: 800; letter-spacing: 2px; border-radius: 6px; margin: 16px 0 22px 0; }
      h2.lic-title { margin: 0; font-size: 24px; font-weight: 900; color: ${licenseBadgeColor}; text-transform: uppercase; letter-spacing: 1px; }
      .lic-sub { font-size: 13px; font-weight: 700; color: #334155; margin-top: 4px; }
      .clause { position: relative; z-index: 1; margin-bottom: 18px; font-size: 12.5px; line-height: 1.65; color: #334155; }
      .clause h3 { font-size: 12.5px; font-weight: 900; text-transform: uppercase; color: #0f172a; margin: 0 0 6px 0; letter-spacing: 0.6px; }
      .clause ul { margin: 6px 0 0 0; padding-left: 20px; }
      .clause li { margin-bottom: 6px; }
      .assets-box { position: relative; z-index: 1; background: #fffbeb; border: 1px solid #fde68a; border-radius: 6px; padding: 12px 18px; margin-bottom: 18px; font-size: 12px; }
      .assets-box ul { margin: 6px 0 0 0; padding-left: 18px; columns: ${mixScenes.length > 8 ? 2 : 1}; }
      .footer { position: relative; z-index: 1; margin-top: 28px; padding-top: 14px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; text-align: center; }
      @media print {
        body { padding: 0; }
        .sheet { border: none; padding: 20px 24px; }
      }
    </style>
  </head>
  <body>
    ${invoiceSectionHtml}

    <div class="sheet ${withInvoice ? 'page-break' : ''}">
      ${!isPaid ? '<div class="specimen-watermark">SPECIMEN • UNPAID PRO-FORMA</div>' : ''}
      <div class="header" style="margin-bottom:20px;">
        <div>
          <div class="eyebrow">VISIONARY FACTORY • OFFICIAL RIGHTS CERTIFICATE</div>
          <h2 class="lic-title">${esc(licenseHeaderTitle)}${!isPaid ? ' (SPECIMEN)' : ''}</h2>
          <div class="lic-sub">${esc(licenseSubtitle)}</div>
        </div>
        <div style="text-align:right;font-size:12px;line-height:1.6;">
          <strong>Certificate ID:</strong> ${esc(docNum)}<br>
          <strong>Status:</strong> <span style="font-weight:800;color:${isPaid ? '#15803d' : '#c2410c'};">${isPaid ? 'ACTIVE & PAID' : 'PENDING PAYMENT'}</span><br>
          <strong>Date:</strong> ${esc(formattedDate)}
        </div>
      </div>

      <div class="meta-grid">
        <div><strong>Licensor:</strong> Goran Damnjanović | Visionary Factory (aitoolsprosmart.com)</div>
        <div><strong>Licensee (Client):</strong> ${esc(clientName)} (${esc(clientEmail)})${clientVat ? ` • VAT/Tax ID: ${esc(clientVat)}` : ''}</div> <div><strong>License Type:</strong> ${esc(licenseTypeLine)}</div> <div><strong>Subject of License:</strong> ${esc(productName)}${crossSellAddon ? ` + ${esc(crossSellAddon.title)}` : ''}</div>
        <div><strong>Format and Specification:</strong> ${esc(formatSpec)}</div>
      </div>

      <div class="hash-bar">[ EMBEDDED DIGITAL FOOTPRINT &amp; SYSTEM HASH: ${esc(licenseKey)} ]</div>

      <div class="assets-box">
        <strong style="font-size:11px;text-transform:uppercase;color:#92400e;">${isBuyout ? 'Covered Assets (Scenes Retired Within 24h + Included Kits):' : 'Covered Commercial Assets:'}</strong>
        <ul>${coveredAssetsHtml}</ul>
      </div>

      <div class="clause">
        <h3>1. SUBJECT AND SCOPE OF THE LICENSE</h3>
        <p style="margin:0;">${section1Text}</p>
      </div>

      <div class="clause">
        <h3>2. GRANTED RIGHTS (PERMITTED USAGE)</h3>
        <p style="margin:0 0 6px 0;">The Client is granted the right to commercial use of the purchased assets, without the obligation of author attribution (crediting), in the following domains:</p>
        <ul>${section2Items}</ul>
      </div>

      <div class="clause">
        <h3>3. PROHIBITED RIGHTS (RESTRICTIONS)</h3>
        <p style="margin:0 0 6px 0;">While commercial use within the licensed scope is permitted, the following actions constitute a direct infringement of copyright:</p>
        <ul>${section3Items}</ul>
      </div>

      <div class="clause">
        <h3>4. LEGAL AND TECHNICAL GUARANTEE</h3>
        <p style="margin:0 0 8px 0;">The digital assets are delivered at the highest technical standard ("Client-Ready"). All copyrights and intellectual property regarding the original files remain the exclusive property of the Licensor, while the Client purchases the right to commercial exploitation.</p>
        <p style="margin:0;">This license enters into force and becomes legally binding the moment the Client successfully completes the payment via the official Security Checkout system on the platform. In the event of a breach of the restrictions outlined in Section 3, this license is automatically revoked without the right to a refund.</p>
      </div>

      <div class="footer">
        <strong>Visionary Factory | Digital Asset Engineering</strong> • Support and Contact: <strong>info@aitoolsprosmart.com</strong> • https://aitoolsprosmart.com
      </div>
    </div>

    <script>
      window.onload = function () {
        setTimeout(function () { window.print(); }, 450);
      };
    </script>
  </body>
  </html>`;

  const w = window.open('', '_blank', 'width=900,height=950');
  if (!w) {
    alert('Allow pop-ups in your browser to print/save the PDF License.');
    return;
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
}

// ============================================================================
// 2. INTERNA PORESKA / KNJIGOVODSTVENA FAKTURA ZA SRBIJU (SRB / ENG DVOJEZIČNA)
//    Sadrži sve zakonske elemente za pravdanje deviznog priliva (USD + RSD)
// ============================================================================
export function openV10TaxAccountingInvoice({
  orderData = {},
  usdToRsdRate = 106.5,
  issuerCustomNote = '' // Opciono: npr. PIB / Matični broj ako izdaješ preko firme ili napomena za frilens/fizičko lice
}) {
  const tier = detectOrderLicenseTier(orderData);
  const yearNow = new Date().getFullYear();

  let dateObj = new Date();
  if (orderData.requestDate?.toDate) dateObj = orderData.requestDate.toDate();
  else if (orderData.createdAt?.toDate) dateObj = orderData.createdAt.toDate();
  else if (orderData.vreme?.toDate) dateObj = orderData.vreme.toDate();

  const dateSrb = dateObj.toLocaleDateString('sr-RS', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

  const shortId = String(orderData.id || Math.floor(Math.random() * 9000 + 1000))
    .slice(-5)
    .toUpperCase();
  const invoiceNumber = orderData.customTaxNumber || `RN-${yearNow}-${shortId}`;

  const fullPersonName = [orderData.firstName || orderData.ime || orderData.klijent || '', orderData.lastName || '']
    .join(' ')
    .trim();
  const companyTitle = orderData.company || orderData.companyName || '';
  const clientName = companyTitle
    ? `${companyTitle}${fullPersonName ? ` (${fullPersonName})` : ''}`
    : fullPersonName || orderData.agencyName || 'Inostrani kupac / Foreign Client';

  const clientEmail =
    orderData.email || orderData.clientEmail || orderData.approverEmail || orderData.creatorEmail || 'N/A';
  const clientCountry = orderData.country || 'Inostranstvo / International';
  const clientVat = orderData.vatId || orderData.taxId || orderData.pib || '';

  const productName =
    orderData.zeliPaket ||
    orderData.film ||
    orderData.productName ||
    (orderData.mixCode ? `Custom ${orderData.sceneCount || 20}-Scene 150MP Mix Vault [${orderData.mixCode}]` : '') ||
    orderData.projectTitle ||
    'V10 Digital Asset Commercial Package';

  const crossSellAddon = orderData.crossSellKit || null;
  const crossSellUsd = crossSellAddon ? Number(crossSellAddon.price || 99) : 0;
  const totalUsd = extractOrderUsdAmount(orderData, tier);
  const baseUsd = Math.max(0, totalUsd - crossSellUsd);

  const safeRate = Number(usdToRsdRate) > 0 ? Number(usdToRsdRate) : 106.5;
  const totalRsd = (totalUsd * safeRate).toLocaleString('sr-RS', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  const baseRsd = (baseUsd * safeRate).toLocaleString('sr-RS', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  const crossSellRsd = (crossSellUsd * safeRate).toLocaleString('sr-RS', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const paymentChannel =
    orderData.method || orderData.paymentSource || (orderData.txHash ? 'Crypto Gateway' : 'Online Checkout / Payoneer');

  const tierLabelSrb =
    tier === 'buyout'
      ? 'Ekskluzivni otkup prava (Exclusive Market Buyout)'
      : tier === 'enterprise'
      ? 'Globalna Enterprise licenca (Premium Enterprise)'
      : 'Standardna komercijalna licenca (Standard Commercial)';

  const html = `<!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8" />
    <title>Poreska Faktura / Račun ${esc(invoiceNumber)}</title>
    <style>
      * { box-sizing: border-box; }
      body { font-family: 'Helvetica Neue', Arial, sans-serif; margin: 0; padding: 28px; color: #0f172a; background: #fff; }
      .box { max-width: 820px; margin: 0 auto; padding: 36px 40px; border: 1px solid #cbd5e1; }
      .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #0f172a; padding-bottom: 18px; margin-bottom: 24px; }
      .top h1 { margin: 0; font-size: 26px; font-weight: 900; text-transform: uppercase; color: #0f172a; }
      .sub { font-size: 11px; font-weight: 700; color: #475569; margin-top: 4px; text-transform: uppercase; letter-spacing: 1px; }
      .cols { display: flex; justify-content: space-between; gap: 24px; margin-bottom: 26px; font-size: 12.5px; line-height: 1.65; }
      .col { width: 48%; background: #f8fafc; border: 1px solid #e2e8f0; padding: 14px 16px; border-radius: 6px; }
      .lbl { font-size: 10px; font-weight: 900; text-transform: uppercase; color: #64748b; letter-spacing: 1px; display: block; margin-bottom: 5px; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 22px; font-size: 12.5px; }
      th, td { padding: 11px 10px; border-bottom: 1px solid #cbd5e1; text-align: left; }
      th { background: #0f172a; color: #fff; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.8px; }
      .totals { margin-left: auto; width: 340px; border: 2px solid #0f172a; border-radius: 6px; padding: 14px 16px; background: #f8fafc; }
      .row-t { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px; }
      .row-main { display: flex; justify-content: space-between; font-size: 18px; font-weight: 900; border-top: 1px solid #94a3b8; padding-top: 8px; margin-top: 6px; }
      .legal { margin-top: 24px; padding: 14px 16px; background: #f1f5f9; border-left: 4px solid #0284c7; font-size: 11.5px; line-height: 1.6; color: #334155; }
      .foot { margin-top: 28px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 10.5px; color: #64748b; text-align: center; }
      @media print { body { padding: 0; } .box { border: none; padding: 18px; } }
    </style>
  </head>
  <body>
    <div class="box">
      <div class="top">
        <div>
          <h1>RAČUN — INVOICE</h1>
          <div class="sub">Knjigovodstvena isprava za inostrani promet digitalnih dobara / Export Digital License</div>
        </div>
        <div style="text-align:right;font-size:12.5px;line-height:1.65;">
          <strong>Broj računa / Invoice No:</strong> ${esc(invoiceNumber)}<br>
          <strong>Datum prometa / Date:</strong> ${esc(dateSrb)}<br>
          <strong>Mesto izdavanja / Place:</strong> Beograd (Grocka), Srbija<br>
          <strong>Valuta / Currency:</strong> USD (Kurs: ${safeRate.toFixed(2)} RSD)
        </div>
      </div>

      <div class="cols">
        <div class="col">
          <span class="lbl">IZDAVALAC RAČUNA / ISSUER (SELLER):</span>
          <strong>Goran Damnjanović — Visionary Factory (V8 Pro Smart)</strong><br>
          Adresa: Vučka Milićevića 117, 11306 Grocka, Beograd, Republika Srbija<br>
          Web platforma: https://aitoolsprosmart.com<br>
          Kontakt e-mail: info@aitoolsprosmart.com
          ${issuerCustomNote ? `<br><strong>Identifikacija / Napomena:</strong> ${esc(issuerCustomNote)}` : ''}
        </div>

        <div class="col">
          <span class="lbl">KUPAC / NARUČILAC — BILL TO (FOREIGN CLIENT):</span>
          <strong>${esc(clientName)}</strong><br>
          E-mail: ${esc(clientEmail)}<br>
          Država / Country: ${esc(clientCountry)}
          ${clientVat ? `<br>VAT / Tax ID: ${esc(clientVat)}` : ''}<br>
          Kanal naplate / Payment: <strong>${esc(paymentChannel)}</strong>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>R.br.</th>
            <th>Opis digitalnog dobra — usluge / Service &amp; License Description</th>
            <th style="text-align:center;">Kol.</th>
            <th style="text-align:right;">Iznos (USD)</th>
            <th style="text-align:right;">Iznos (RSD)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1.</td>
            <td>
              <strong>Ustupanje komercijalnih prava korišćenja digitalnih vizuala / Digital Asset License:</strong><br>
              ${esc(productName)}<br>
              <small style="color:#475569;">Tip licence: ${esc(tierLabelSrb)}</small>
            </td>
            <td style="text-align:center;">1</td>
            <td style="text-align:right;font-weight:700;">$${baseUsd.toFixed(2)}</td>
            <td style="text-align:right;">${baseRsd} RSD</td>
          </tr>
          ${
            crossSellAddon
              ? `<tr>
                  <td>2.</td>
                  <td>
                    <strong>Softverski UI/UX šablon i izvorni PSD dizajn / UI/UX Production Kit Add-On:</strong><br>
                    ${esc(crossSellAddon.title)} </td> <td style="text-align:center;">1</td> <td style="text-align:right;font-weight:700;">$${crossSellUsd.toFixed(2)}</td>
                  <td style="text-align:right;">${crossSellRsd} RSD</td>
                </tr>`
              : ''
          }
        </tbody>
      </table>

      <div class="totals">
        <div class="row-t">
          <span>Ukupno u devizama (Total USD):</span>
          <strong>$${totalUsd.toFixed(2)} USD</strong>
        </div>
        <div class="row-t" style="font-size:11.5px;color:#475569;">
          <span>Obračunski kurs (1 USD):</span>
          <span>${safeRate.toFixed(2)} RSD</span>
        </div>
        <div class="row-main">
          <span>UKUPNO (RSD):</span>
          <span>${totalRsd} RSD</span>
        </div>
      </div>

      <div class="legal">
        <strong>Napomena o poreskom tretmanu i načinu isporuke:</strong><br>
        • Isporuka je izvršena elektronskim putem (preuzimanjem digitalne arhive preko platforme aitoolsprosmart.com) inostranom naručiocu.<br>
        • Izdavalac nije u sistemu PDV-a / Promet usluga elektronskim putem ka inostranstvu.<br>
        • Status naplate: <strong>PLAĆENO U CELOSTI (PAID)</strong> putem platnog procesora (${esc(paymentChannel)}). ID evidencije: <code>${esc(orderData.id || invoiceNumber)}</code>.
      </div>

      <div class="foot">
        Račun je nastao u elektronskom obliku i punovažan je bez pečata i svojeručnog potpisa u skladu sa Zakonom o računovodstvu Republike Srbije.
      </div>
    </div>
    <script>
      window.onload = function () { setTimeout(function () { window.print(); }, 400); };
    </script>
  </body>
  </html>`;

  const w = window.open('', '_blank', 'width=900,height=950');
  if (!w) {
    alert('Dozvoli pop-up prozore u pregledaču za štampu/PDF fakture.');
    return;
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
}
// KRAJ FAJLA: src/dodatno/V10LicenseEngine.js