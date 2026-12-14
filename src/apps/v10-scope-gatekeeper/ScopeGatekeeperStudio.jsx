import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, CheckCircle2, Clock, Coins, Download, FileJson, FileText,
  FolderOpen, Lock, Plus, ShieldAlert, ShieldCheck, Trash2, Unlock
} from 'lucide-react';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import {
  DEFAULT_AGENCY_BRAND,
  WhiteLabelAgencyBar,
  drawAgencyPdfHeader,
} from '../shared/WhiteLabelAgencyBar';

const CURRENCIES = {
  USD: { symbol: '$', code: 'USD', label: 'USD ($)' },
  EUR: { symbol: '€', code: 'EUR', label: 'EUR (€)' },
  GBP: { symbol: '£', code: 'GBP', label: 'GBP (£)' },
  CHF: { symbol: 'CHF ', code: 'CHF', label: 'CHF (Fr.)' },
};

const RUSH_TIERS = [
  { id: 'standard', label: 'Standard', detail: '5–7 Business Days', multiplier: 1.0, badge: '1.0x' },
  { id: 'express48', label: '48h Express', detail: 'Priority Queue', multiplier: 1.35, badge: '1.35x' },
  { id: 'emergency24', label: '24h Emergency', detail: 'Overnight Sprint', multiplier: 1.75, badge: '1.75x' },
  { id: 'weekend', label: 'Weekend Ops', detail: 'Sat / Sun Dedicated', multiplier: 2.0, badge: '2.0x' },
];

const INITIAL_STATE = {
  brand: { ...DEFAULT_AGENCY_BRAND },
  project: {
    coNumber: 'CO-2026-0418',
    projectTitle: 'Maison Valmont Horlogerie — Q4 Geneva Flagship Launch',
    masterSowRef: 'MSA-VALMONT-2026-09',
    clientCompany: 'Maison Valmont Genève SA',
    clientContact: 'Claire de Montfort',
    clientTitle: 'VP Global Brand & Digital',
    clientEmail: 'c.montfort@valmont-geneve.ch',
    currency: 'CHF',
    taxRate: 8.1,
    rushTierId: 'express48',
    includedRounds: 2,
    usedRounds: 4,
    extraRoundFee: 950,
    notes: 'All out-of-scope production begins immediately upon digital countersignature and 50% addendum deposit clearance.',
  },
  items: [
    {
      id: 'cr-1',
      title: 'Refinement of Hero Chronograph Lighting & Contrast Curve',
      category: 'Design QA',
      scope: 'in-scope',
      billingType: 'hourly',
      hours: 2.5,
      rate: 220,
      flatFee: 0,
      roundRef: 'Round 2',
    },
    {
      id: 'cr-2',
      title: 'Additional 3D Exploded Tourbillon Variant (Rose Gold 18K Bezel)',
      category: '3D Production',
      scope: 'out-of-scope',
      billingType: 'flat',
      hours: 0,
      rate: 240,
      flatFee: 2800,
      roundRef: 'Round 3 (Over Cap)',
    },
    {
      id: 'cr-3',
      title: 'Arabic (RTL) & Japanese Localization Layouts for Geneva & Dubai Boutiques',
      category: 'Localization',
      scope: 'out-of-scope',
      billingType: 'hourly',
      hours: 11,
      rate: 230,
      flatFee: 0,
      roundRef: 'Round 3 (Over Cap)',
    },
    {
      id: 'cr-4',
      title: 'Executive VIP Press Kit Interactive Deck + 4K DOOH Portrait Cut',
      category: 'Campaign Expansion',
      scope: 'out-of-scope',
      billingType: 'flat',
      hours: 0,
      rate: 220,
      flatFee: 1650,
      roundRef: 'Round 4 (Over Cap)',
    },
    {
      id: 'cr-5',
      title: 'Typographical Kerning & Swiss Watchmaking Copy Adjustments',
      category: 'Editorial',
      scope: 'in-scope',
      billingType: 'hourly',
      hours: 1.5,
      rate: 210,
      flatFee: 0,
      roundRef: 'Round 1',
    },
  ],
  approval: {
    approverName: 'Claire de Montfort',
    approverTitle: 'VP Global Brand & Digital',
    poNumber: 'PO-MVG-88412',
    paymentMethod: 'Wire / ACH (50% Immediate Start · 50% Upon Delivery)',
    authorized: true,
    signedAt: new Date().toISOString().slice(0, 10),
  },
};

function fmtMoney(amount, currencyCode) {
  const cur = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const num = Number(amount || 0);
  return `${cur.symbol}${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function ScopeGatekeeperStudio({ isProUnlocked, isAdmin, openLicenseModal }) {
  const [brand, setBrand] = useState(INITIAL_STATE.brand);
  const [project, setProject] = useState(INITIAL_STATE.project);
  const [items, setItems] = useState(INITIAL_STATE.items);
  const [approval, setApproval] = useState(INITIAL_STATE.approval);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState('');
  const jsonInputRef = useRef(null);

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3600);
  }, []);

  const rushTier = useMemo(
    () => RUSH_TIERS.find((t) => t.id === project.rushTierId) || RUSH_TIERS[0],
    [project.rushTierId]
  );

  const overageRounds = Math.max(0, Number(project.usedRounds || 0) - Number(project.includedRounds || 0));
  const isOutOfScopeLocked = overageRounds > 0;

  const financials = useMemo(() => {
    let inScopeValue = 0;
    let outOfScopeBase = 0;
    let outOfScopeHours = 0;

    items.forEach((item) => {
      const lineBase =
        item.billingType === 'flat'
          ? Number(item.flatFee || 0)
          : Number(item.hours || 0) * Number(item.rate || 0);
      if (item.scope === 'in-scope') {
        inScopeValue += lineBase;
      } else {
        outOfScopeBase += lineBase;
        if (item.billingType === 'hourly') outOfScopeHours += Number(item.hours || 0);
      }
    });

    const roundOverageFee = overageRounds * Number(project.extraRoundFee || 0);
    const billablePreRush = outOfScopeBase + roundOverageFee;
    const rushSurcharge = billablePreRush * (rushTier.multiplier - 1);
    const subtotal = billablePreRush + rushSurcharge;
    const taxAmount = subtotal * (Number(project.taxRate || 0) / 100);
    const grandTotal = subtotal + taxAmount;
    const depositDue = grandTotal * 0.5;

    return {
      inScopeValue,
      outOfScopeBase,
      outOfScopeHours,
      roundOverageFee,
      billablePreRush,
      rushSurcharge,
      subtotal,
      taxAmount,
      grandTotal,
      depositDue,
    };
  }, [items, overageRounds, project.extraRoundFee, project.taxRate, rushTier.multiplier]);

  const updateProject = (patch) => setProject((p) => ({ ...p, ...patch }));
  const updateApproval = (patch) => setApproval((a) => ({ ...a, ...patch }));

  const addItem = (scope = 'out-of-scope') => {
    const id = `cr-${Date.now()}`;
    setItems((prev) => [
      ...prev,
      {
        id,
        title: scope === 'out-of-scope' ? 'New Unscoped Deliverable / Executive Revision' : 'In-Scope Adjustment',
        category: scope === 'out-of-scope' ? 'Scope Expansion' : 'Included QA',
        scope,
        billingType: 'hourly',
        hours: 4,
        rate: 225,
        flatFee: 900,
        roundRef: isOutOfScopeLocked ? `Round ${project.usedRounds} (Over Cap)` : `Round ${Math.max(1, project.usedRounds)}`,
      },
    ]);
  };

  const updateItem = (id, patch) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const handleSaveJson = () => {
    const payload = {
      schema: 'v10-scope-gatekeeper-v1',
      exportedAt: new Date().toISOString(),
      brand,
      project,
      items,
      approval,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    triggerDownload(blob, `${project.coNumber || 'change-order'}.v10.json`);
    notify('Saved Change-Order project (.JSON)');
  };

  const handleLoadJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (parsed.brand) setBrand(parsed.brand);
        if (parsed.project) setProject(parsed.project);
        if (Array.isArray(parsed.items)) setItems(parsed.items);
        if (parsed.approval) setApproval(parsed.approval);
        notify('Loaded Change-Order project (.JSON)');
      } catch {
        notify('Invalid project JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportPdf = async () => {
    setExporting(true);
    try {
      const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#ffffff' });
      const logoJpeg = brand.enabled && brand.logoDataUrl ? await imageUrlToPdfJpeg(brand.logoDataUrl, 160, 160) : null;
      const accent = brand.enabled && brand.accentColor ? brand.accentColor : '#D4AF37';

      drawAgencyPdfHeader(pdf, brand, {
        title: 'CHANGE-ORDER ADDENDUM & PAYMENT AUTHORIZATION',
        subtitle: `MASTER SOW: ${project.masterSowRef}`,
        docRef: project.coNumber,
        logoJpeg,
        isProUnlocked,
      });

      let y = 112;

      // Client & Engagement Card
      pdf.rect(40, y, 515, 76, { fill: '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.7 });
      pdf.text('CLIENT & ENGAGEMENT METADATA', 52, y + 16, { size: 8, font: 'F2', color: '#64748b' });
      pdf.text(`Project: ${project.projectTitle}`, 52, y + 32, { size: 10.5, font: 'F2', color: '#0f172a' });
      pdf.text(`Client Entity: ${project.clientCompany}  |  Contact: ${project.clientContact} (${project.clientTitle})`, 52, y + 48, { size: 8.5, font: 'F1', color: '#334155' });
      pdf.text(`Email: ${project.clientEmail}  |  Turnaround SLA: ${rushTier.label} (${rushTier.multiplier.toFixed(2)}x)  |  Currency: ${project.currency}`, 52, y + 63, { size: 8.5, font: 'F1', color: '#475569' });
      y += 90;

      // Revision Token Audit Banner
      const bannerBg = isOutOfScopeLocked ? '#fef2f2' : '#ecfdf5';
      const bannerStroke = isOutOfScopeLocked ? '#ef4444' : '#10b981';
      const bannerFg = isOutOfScopeLocked ? '#991b1b' : '#065f46';
      pdf.rect(40, y, 515, 44, { fill: bannerBg, stroke: bannerStroke, lineWidth: 1 });
      pdf.text(
        isOutOfScopeLocked ? 'REVISION TOKEN AUDIT: OUT-OF-SCOPE LOCK ACTIVE' : 'REVISION TOKEN AUDIT: WITHIN CONTRACTED CAP',
        52,
        y + 18,
        { size: 9.5, font: 'F2', color: bannerFg }
      );
      pdf.text(
        `Included Rounds: ${project.includedRounds}   |   Used Rounds: ${project.usedRounds}   |   Overage Rounds: ${overageRounds}   |   Overage Fee: ${fmtMoney(financials.roundOverageFee, project.currency)}`,
        52,
        y + 34,
        { size: 8.5, font: 'F1', color: '#1e293b' }
      );
      y += 58;

      // Itemized Table Header
      pdf.text('ITEMIZED CHANGE-REQUEST LEDGER', 40, y, { size: 9.5, font: 'F2', color: '#0f172a' });
      y += 12;
      pdf.rect(40, y, 515, 22, { fill: '#0f172a' });
      pdf.text('DELIVERABLE / REQUEST', 48, y + 14, { size: 7.8, font: 'F2', color: '#ffffff' });
      pdf.text('CLASSIFICATION', 300, y + 14, { size: 7.8, font: 'F2', color: '#ffffff' });
      pdf.text('BASIS', 392, y + 14, { size: 7.8, font: 'F2', color: '#ffffff' });
      pdf.text('BILLABLE', 545, y + 14, { size: 7.8, font: 'F2', color: accent, align: 'right' });
      y += 22;

      items.forEach((item, idx) => {
        if (y > 670) {
          pdf.addPage('#ffffff');
          drawAgencyPdfHeader(pdf, brand, {
            title: 'CHANGE-ORDER ADDENDUM (CONTINUED)',
            subtitle: project.masterSowRef,
            docRef: project.coNumber,
            logoJpeg,
            isProUnlocked,
          });
          y = 116;
        }
        const rowH = 26;
        pdf.rect(40, y, 515, rowH, { fill: idx % 2 === 0 ? '#ffffff' : '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.4 });
        const lineAmt =
          item.scope === 'in-scope'
            ? 0
            : item.billingType === 'flat'
            ? Number(item.flatFee || 0)
            : Number(item.hours || 0) * Number(item.rate || 0);
        const basis =
          item.billingType === 'flat'
            ? 'Flat Fee'
            : `${item.hours}h x ${fmtMoney(item.rate, project.currency)}`;
        const titleTrim = item.title.length > 46 ? `${item.title.slice(0, 44)}...` : item.title;
        pdf.text(titleTrim, 48, y + 11, { size: 8.5, font: 'F2', color: '#0f172a' });
        pdf.text(`${item.category}  |  ${item.roundRef}`, 48, y + 21, { size: 7.2, font: 'F1', color: '#64748b' });
        pdf.text(item.scope === 'in-scope' ? 'IN-SCOPE ($0)' : 'OUT-OF-SCOPE', 300, y + 15, {
          size: 7.8,
          font: 'F2',
          color: item.scope === 'in-scope' ? '#059669' : '#dc2626',
        });
        pdf.text(basis, 392, y + 15, { size: 7.8, font: 'F1', color: '#334155' });
        pdf.text(item.scope === 'in-scope' ? 'INCLUDED' : fmtMoney(lineAmt, project.currency), 545, y + 15, {
          size: 8.5,
          font: 'F2',
          color: '#0f172a',
          align: 'right',
        });
        y += rowH;
      });

      y += 14;
      if (y > 600) {
        pdf.addPage('#ffffff');
        drawAgencyPdfHeader(pdf, brand, {
          title: 'CHANGE-ORDER FINANCIAL SUMMARY & AUTHORIZATION',
          subtitle: project.masterSowRef,
          docRef: project.coNumber,
          logoJpeg,
          isProUnlocked,
        });
        y = 116;
      }

      // Financial Summary Box (Right) + Terms (Left)
      pdf.rect(40, y, 275, 118, { fill: '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.6 });
      pdf.text('ADDENDUM TERMS & PRODUCTION LOCK', 50, y + 16, { size: 8, font: 'F2', color: '#0f172a' });
      pdf.paragraph(project.notes, 50, y + 32, { size: 8, leading: 11.5, maxChars: 44, color: '#334155' });
      pdf.text(`Payment Schedule: ${approval.paymentMethod}`, 50, y + 96, { size: 7.5, font: 'F2', color: '#0f172a' });
      pdf.text(`Complimentary In-Scope Value Logged: ${fmtMoney(financials.inScopeValue, project.currency)}`, 50, y + 109, { size: 7.5, font: 'F1', color: '#059669' });

      pdf.rect(327, y, 228, 118, { fill: '#090b10', stroke: accent, lineWidth: 1 });
      const rows = [
        ['Out-of-Scope Line Items', fmtMoney(financials.outOfScopeBase, project.currency), '#e2e8f0'],
        [`Revision Cap Overage (${overageRounds}x)`, fmtMoney(financials.roundOverageFee, project.currency), '#fca5a5'],
        [`Rush Multiplier (${rushTier.badge})`, fmtMoney(financials.rushSurcharge, project.currency), '#fcd34d'],
        [`Tax / VAT (${project.taxRate}%)`, fmtMoney(financials.taxAmount, project.currency), '#cbd5e1'],
      ];
      let ry = y + 20;
      rows.forEach(([lbl, val, col]) => {
        pdf.text(lbl, 338, ry, { size: 8, font: 'F1', color: '#94a3b8' });
        pdf.text(val, 544, ry, { size: 8.5, font: 'F2', color: col, align: 'right' });
        ry += 16;
      });
      pdf.line(338, ry - 4, 544, ry - 4, { stroke: accent, lineWidth: 0.8 });
      pdf.text('TOTAL ADDENDUM AUTHORIZED', 338, ry + 12, { size: 8.5, font: 'F2', color: '#ffffff' });
      pdf.text(fmtMoney(financials.grandTotal, project.currency), 544, ry + 12, { size: 11.5, font: 'F2', color: accent, align: 'right' });
      pdf.text(`50% Deposit to Commence: ${fmtMoney(financials.depositDue, project.currency)}`, 338, ry + 27, { size: 7.5, font: 'F1', color: '#34d399' });

      y += 136;

      // Digital Approval & Payment Authorization Signature Block
      pdf.rect(40, y, 515, 96, { fill: '#ffffff', stroke: '#cbd5e1', lineWidth: 0.9 });
      pdf.text('FORMAL CLIENT DIGITAL APPROVAL & PAYMENT AUTHORIZATION', 52, y + 18, { size: 8.5, font: 'F2', color: '#0f172a' });
      pdf.text(`Authorized Signatory: ${approval.approverName} (${approval.approverTitle})`, 52, y + 36, { size: 8.5, font: 'F1', color: '#1e293b' });
      pdf.text(`Purchase Order / Billing Ref: ${approval.poNumber}   |   Date: ${approval.signedAt}`, 52, y + 51, { size: 8.5, font: 'F1', color: '#475569' });
      pdf.text(
        approval.authorized
          ? 'STATUS: DIGITALLY AUTHORIZED FOR IMMEDIATE BILLING & PRODUCTION'
          : 'STATUS: PENDING CLIENT COUNTERSIGNATURE (WORK PAUSED)',
        52,
        y + 68,
        { size: 8.5, font: 'F2', color: approval.authorized ? '#059669' : '#d97706' }
      );
      pdf.line(360, y + 72, 540, y + 72, { stroke: '#0f172a', lineWidth: 0.8 });
      pdf.text(approval.approverName, 450, y + 66, { size: 11, font: 'F4', color: '#0f172a', align: 'center' });
      pdf.text('Client Signature / Authorization', 450, y + 84, { size: 7.2, font: 'F1', color: '#64748b', align: 'center' });

      const blob = pdf.buildBlob();
      triggerDownload(blob, `${project.coNumber || 'change-order'}-Addendum.pdf`);
      notify('Exported Formal Change-Order Addendum Vector PDF');
    } catch (err) {
      console.error(err);
      notify('PDF export failed — check inputs');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex-1 bg-[radial-gradient(ellipse_at_top,#151926_0%,#07090e_62%)] min-w-0 overflow-x-hidden">
      <div className="max-w-[1520px] mx-auto px-4 sm:px-6 py-5 space-y-5 min-w-0">
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-emerald-500 text-black font-black text-xs shadow-2xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{toast}</span>
          </div>
        )}

        {/* White-Label Agency Header Bar */}
        <WhiteLabelAgencyBar
          brand={brand}
          onChange={setBrand}
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
        />

        {/* Top Action & Revision Token Gatekeeper Strip */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 min-w-0">
          {/* Revision Token Tracker */}
          <div className={`xl:col-span-8 rounded-2xl border p-5 min-w-0 ${
            isOutOfScopeLocked
              ? 'border-rose-500/50 bg-gradient-to-br from-rose-950/35 via-[#0d1119] to-[#0d1119]'
              : 'border-emerald-500/35 bg-gradient-to-br from-emerald-950/25 via-[#0d1119] to-[#0d1119]'
          }`}>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={`p-2 rounded-xl border ${
                  isOutOfScopeLocked
                    ? 'bg-rose-500/15 border-rose-400/40 text-rose-400'
                    : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-400'
                }`}>
                  {isOutOfScopeLocked ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
                </span>
                <div className="min-w-0">
                  <h1 className="text-base sm:text-lg font-black text-white truncate">
                    Visual Revision Token Tracker
                  </h1>
                  <p className="text-xs text-zinc-400">
                    Enforce contracted revision ceilings automatically before unpaid scope creep erodes margin.
                  </p>
                </div>
              </div>

              <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border flex items-center gap-1.5 shrink-0 ${
                isOutOfScopeLocked
                  ? 'bg-rose-500 text-white border-rose-300 shadow-[0_0_24px_rgba(244,63,94,0.45)]'
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
              }`}>
                {isOutOfScopeLocked ? <ShieldAlert className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                {isOutOfScopeLocked ? 'OUT-OF-SCOPE LOCK ACTIVE' : 'WITHIN CONTRACTED SCOPE'}
              </span>
            </div>

            {/* Visual Token Pills */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {Array.from({ length: Math.max(project.includedRounds, project.usedRounds, 4) }).map((_, i) => {
                const roundNum = i + 1;
                const isIncluded = roundNum <= project.includedRounds;
                const isUsed = roundNum <= project.usedRounds;
                const isOverage = isUsed && !isIncluded;
                return (
                  <div
                    key={roundNum}
                    className={`px-3 py-2 rounded-xl border text-xs font-black flex items-center gap-2 ${
                      isOverage
                        ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                        : isUsed
                        ? 'bg-amber-400/20 border-amber-400/50 text-amber-200'
                        : 'bg-white/[0.03] border-white/10 text-zinc-400'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${
                      isOverage ? 'bg-rose-400 animate-pulse' : isUsed ? 'bg-amber-400' : 'bg-zinc-600'
                    }`} />
                    <span>Round {roundNum}</span>
                    <span className="text-[9px] uppercase tracking-wider opacity-80">
                      {isOverage ? 'BILLABLE OVERAGE' : isUsed ? 'USED' : 'INCLUDED'}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Controls Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-white/10">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Included Rounds</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={project.includedRounds}
                  onChange={(e) => updateProject({ includedRounds: Math.max(0, Number(e.target.value)) })}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-sm font-black text-white focus:border-amber-400 outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Used Rounds</label>
                <div className="mt-1 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateProject({ usedRounds: Math.max(0, project.usedRounds - 1) })}
                    className="px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-white font-black text-xs cursor-pointer"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={project.usedRounds}
                    onChange={(e) => updateProject({ usedRounds: Math.max(0, Number(e.target.value)) })}
                    className="w-full text-center px-2 py-2 rounded-xl bg-black/50 border border-white/10 text-sm font-black text-white focus:border-amber-400 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => updateProject({ usedRounds: project.usedRounds + 1 })}
                    className="px-2.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-400/40 font-black text-xs cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Fee / Extra Round</label>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={project.extraRoundFee}
                  onChange={(e) => updateProject({ extraRoundFee: Math.max(0, Number(e.target.value)) })}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-sm font-black text-amber-300 focus:border-amber-400 outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Currency &amp; VAT %</label>
                <div className="mt-1 flex gap-1.5">
                  <select
                    value={project.currency}
                    onChange={(e) => updateProject({ currency: e.target.value })}
                    className="flex-1 px-2 py-2 rounded-xl bg-black/60 border border-white/10 text-xs font-black text-white focus:border-amber-400 outline-none"
                  >
                    {Object.values(CURRENCIES).map((c) => (
                      <option key={c.code} value={c.code}>{c.code}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={0}
                    max={35}
                    step={0.1}
                    value={project.taxRate}
                    onChange={(e) => updateProject({ taxRate: Math.max(0, Number(e.target.value)) })}
                    title="Tax / VAT %"
                    className="w-16 px-2 py-2 rounded-xl bg-black/50 border border-white/10 text-xs font-black text-white focus:border-amber-400 outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Live Financial Authorization Summary */}
          <div className="xl:col-span-4 rounded-2xl border border-amber-400/35 bg-[#0d1119] p-5 flex flex-col justify-between min-w-0">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5" />
                  Billable Change-Order Total
                </span>
                <span className="text-[10px] font-mono text-zinc-400">{project.coNumber}</span>
              </div>
              <div className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                {fmtMoney(financials.grandTotal, project.currency)}
              </div>
              <div className="text-xs text-emerald-400 font-bold mt-1">
                50% Mobilization Deposit: {fmtMoney(financials.depositDue, project.currency)}
              </div>

              <div className="mt-4 space-y-1.5 text-xs border-t border-white/10 pt-3">
                <div className="flex justify-between text-zinc-400">
                  <span>Out-of-Scope Deliverables</span>
                  <span className="font-mono text-white">{fmtMoney(financials.outOfScopeBase, project.currency)}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Overage Rounds ({overageRounds} × {fmtMoney(project.extraRoundFee, project.currency)})</span>
                  <span className="font-mono text-rose-300">{fmtMoney(financials.roundOverageFee, project.currency)}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Rush SLA ({rushTier.label} · {rushTier.badge})</span>
                  <span className="font-mono text-amber-300">+{fmtMoney(financials.rushSurcharge, project.currency)}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Tax / VAT ({project.taxRate}%)</span>
                  <span className="font-mono text-zinc-200">{fmtMoney(financials.taxAmount, project.currency)}</span>
                </div>
                <div className="flex justify-between text-emerald-400/90 pt-1 border-t border-white/5">
                  <span>Logged In-Scope Value (Waived)</span>
                  <span className="font-mono">{fmtMoney(financials.inScopeValue, project.currency)}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={exporting}
                onClick={handleExportPdf}
                className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>{exporting ? 'Building Vector PDF...' : 'Export Change-Order PDF'}</span>
              </button>
              <button
                type="button"
                onClick={handleSaveJson}
                title="Save project JSON"
                className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 cursor-pointer"
              >
                <FileJson className="w-4 h-4" />
              </button>
              <input ref={jsonInputRef} type="file" accept=".json" onChange={handleLoadJson} className="hidden" />
              <button
                type="button"
                onClick={() => jsonInputRef.current?.click()}
                title="Load project JSON"
                className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 cursor-pointer"
              >
                <FolderOpen className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Rush Turnaround Multiplier Selector */}
        <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              Rush Turnaround Multiplier SLA
            </span>
            <span className="text-[11px] text-zinc-400">
              Active Multiplier: <strong className="text-amber-300">{rushTier.label} ({rushTier.badge})</strong>
            </span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {RUSH_TIERS.map((tier) => {
              const active = project.rushTierId === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => updateProject({ rushTierId: tier.id })}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-amber-400/15 border-amber-400 text-white shadow-[0_0_20px_rgba(251,191,36,0.18)]'
                      : 'bg-white/[0.02] border-white/10 text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black">{tier.label}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                      active ? 'bg-amber-400 text-black' : 'bg-white/10 text-zinc-300'
                    }`}>
                      {tier.badge}
                    </span>
                  </div>
                  <div className="text-[10px] text-zinc-400 mt-1">{tier.detail}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Workspace: Change Request Ledger + Client Approval Block */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 min-w-0">
          {/* Itemized Change-Request Builder */}
          <div className="xl:col-span-8 rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-black uppercase tracking-wider text-white">
                  Itemized Client Change-Request Ledger ({items.length})
                </h2>
                <p className="text-xs text-zinc-400">
                  Classify every client request as In-Scope ($0) or Billable Out-of-Scope (Hourly or Flat Rate).
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => addItem('out-of-scope')}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-400/40 text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Out-of-Scope</span>
                </button>
                <button
                  type="button"
                  onClick={() => addItem('in-scope')}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500 text-emerald-300 hover:text-black border border-emerald-400/40 text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Log In-Scope</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {items.map((item) => {
                const isBillable = item.scope === 'out-of-scope';
                const lineVal =
                  item.billingType === 'flat'
                    ? Number(item.flatFee || 0)
                    : Number(item.hours || 0) * Number(item.rate || 0);

                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-3.5 space-y-3 min-w-0 ${
                      isBillable
                        ? 'border-rose-500/30 bg-rose-950/10'
                        : 'border-emerald-500/25 bg-emerald-950/10'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => updateItem(item.id, { title: e.target.value })}
                        className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-white focus:border-amber-400 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateItem(item.id, {
                            scope: isBillable ? 'in-scope' : 'out-of-scope',
                          })
                        }
                        className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border cursor-pointer shrink-0 ${
                          isBillable
                            ? 'bg-rose-500/20 border-rose-400/50 text-rose-300'
                            : 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                        }`}
                      >
                        {isBillable ? 'Billable Out-of-Scope' : 'In-Scope ($0)'}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        title="Remove item"
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-zinc-400 hover:text-red-300 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-center">
                      <input
                        type="text"
                        value={item.category}
                        onChange={(e) => updateItem(item.id, { category: e.target.value })}
                        placeholder="Category"
                        className="px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-[11px] text-zinc-200 outline-none"
                      />
                      <select
                        value={item.billingType}
                        onChange={(e) => updateItem(item.id, { billingType: e.target.value })}
                        className="px-2 py-1.5 rounded-lg bg-black/60 border border-white/10 text-[11px] font-bold text-white outline-none"
                      >
                        <option value="hourly">Hourly Rate</option>
                        <option value="flat">Flat Fee</option>
                      </select>

                      {item.billingType === 'hourly' ? (
                        <>
                          <div className="flex items-center gap-1 bg-black/40 border border-white/10 rounded-lg px-2 py-1">
                            <span className="text-[10px] text-zinc-400">Hrs</span>
                            <input
                              type="number"
                              min={0}
                              step={0.5}
                              value={item.hours}
                              onChange={(e) => updateItem(item.id, { hours: Math.max(0, Number(e.target.value)) })}
                              className="w-full bg-transparent text-xs font-mono text-white outline-none text-right"
                            />
                          </div>
                          <div className="flex items-center gap-1 bg-black/40 border border-white/10 rounded-lg px-2 py-1">
                            <span className="text-[10px] text-zinc-400">Rate</span>
                            <input
                              type="number"
                              min={0}
                              step={10}
                              value={item.rate}
                              onChange={(e) => updateItem(item.id, { rate: Math.max(0, Number(e.target.value)) })}
                              className="w-full bg-transparent text-xs font-mono text-white outline-none text-right"
                            />
                          </div>
                        </>
                      ) : (
                        <div className="col-span-2 flex items-center gap-1 bg-black/40 border border-white/10 rounded-lg px-2 py-1">
                          <span className="text-[10px] text-zinc-400">Flat Fee ({project.currency})</span>
                          <input
                            type="number"
                            min={0}
                            step={50}
                            value={item.flatFee}
                            onChange={(e) => updateItem(item.id, { flatFee: Math.max(0, Number(e.target.value)) })}
                            className="w-full bg-transparent text-xs font-mono text-white outline-none text-right"
                          />
                        </div>
                      )}

                      <div className="text-right font-mono text-xs font-black">
                        {isBillable ? (
                          <span className="text-amber-300">{fmtMoney(lineVal, project.currency)}</span>
                        ) : (
                          <span className="text-emerald-400 line-through opacity-75">
                            {fmtMoney(lineVal, project.currency)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Client Metadata & Digital Approval Block */}
          <div className="xl:col-span-4 space-y-5 min-w-0">
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3 min-w-0">
              <h2 className="text-xs font-black uppercase tracking-widest text-amber-400">
                Engagement &amp; Client Details
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Change Order #</span>
                  <input
                    type="text"
                    value={project.coNumber}
                    onChange={(e) => updateProject({ coNumber: e.target.value })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-mono text-white outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Master SOW Ref</span>
                  <input
                    type="text"
                    value={project.masterSowRef}
                    onChange={(e) => updateProject({ masterSowRef: e.target.value })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-mono text-white outline-none"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Project Title</span>
                <input
                  type="text"
                  value={project.projectTitle}
                  onChange={(e) => updateProject({ projectTitle: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                />
              </label>
              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Client Company</span>
                <input
                  type="text"
                  value={project.clientCompany}
                  onChange={(e) => updateProject({ clientCompany: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                />
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Client Contact</span>
                  <input
                    type="text"
                    value={project.clientContact}
                    onChange={(e) => updateProject({ clientContact: e.target.value })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Client Email</span>
                  <input
                    type="email"
                    value={project.clientEmail}
                    onChange={(e) => updateProject({ clientEmail: e.target.value })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Addendum Conditions</span>
                <textarea
                  rows={2}
                  value={project.notes}
                  onChange={(e) => updateProject({ notes: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-200 outline-none resize-none"
                />
              </label>
            </div>

            {/* Client Digital Approval Block */}
            <div className="rounded-2xl border border-emerald-400/30 bg-[#0d1119] p-5 space-y-3 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-black uppercase tracking-widest text-emerald-400">
                  Client Digital Approval Block
                </h2>
                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                  approval.authorized ? 'bg-emerald-400 text-black' : 'bg-amber-400/20 text-amber-300'
                }`}>
                  {approval.authorized ? 'SIGNED' : 'AWAITING'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Signatory Name</span>
                  <input
                    type="text"
                    value={approval.approverName}
                    onChange={(e) => updateApproval({ approverName: e.target.value })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">PO / Billing Ref</span>
                  <input
                    type="text"
                    value={approval.poNumber}
                    onChange={(e) => updateApproval({ poNumber: e.target.value })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-mono text-white outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Payment Authorization Terms</span>
                <input
                  type="text"
                  value={approval.paymentMethod}
                  onChange={(e) => updateApproval({ paymentMethod: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-200 outline-none"
                />
              </label>

              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/10 cursor-pointer">
                <input
                  type="checkbox"
                  checked={approval.authorized}
                  onChange={(e) => updateApproval({ authorized: e.target.checked })}
                  className="mt-0.5 accent-emerald-400"
                />
                <span className="text-[11px] text-zinc-300 leading-snug">
                  I authorize <strong>{brand.agencyName}</strong> to execute the itemized out-of-scope deliverables for{' '}
                  <strong className="text-amber-300">{fmtMoney(financials.grandTotal, project.currency)}</strong> under{' '}
                  {project.coNumber}.
                </span>
              </label>

              {isOutOfScopeLocked && !approval.authorized && (
                <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-[11px] text-rose-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>Production paused until client authorizes Change Order PDF.</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleExportPdf}
                disabled={exporting}
                className="w-full py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Signed Addendum Vector PDF</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
