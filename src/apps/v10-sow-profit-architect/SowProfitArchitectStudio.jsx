import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, CheckCircle2, FileJson, FileSignature, FileText, FolderOpen,
  Plus, Scale, ShieldAlert, ShieldCheck, Trash2, TrendingUp
} from 'lucide-react';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import {
  DEFAULT_AGENCY_BRAND,
  WhiteLabelAgencyBar,
  drawAgencyPdfHeader,
} from '../shared/WhiteLabelAgencyBar';

const CURRENCIES = {
  USD: { code: 'USD', symbol: '$' },
  EUR: { code: 'EUR', symbol: '€' },
  GBP: { code: 'GBP', symbol: '£' },
  CHF: { code: 'CHF', symbol: 'CHF ' },
};

const COMMERCIAL_MULTIPLIERS = [
  { id: 'rush', label: 'Rush Delivery Acceleration', pct: 35, detail: 'Priority 10-day sprint allocation & weekend coverage' },
  { id: 'ipBuyout', label: 'Full Worldwide IP Buyout', pct: 40, detail: 'Perpetual exclusive assignment of all final master works' },
  { id: 'sourceFiles', label: 'Editable Native Source Files', pct: 25, detail: 'Layered Figma, PSD, 3D GLB, and React/Vite source delivery' },
  { id: 'exclusivity', label: '12-Month Category Exclusivity', pct: 30, detail: 'Agency non-compete within client luxury vertical for 12 months' },
];

const LEGAL_CLAUSES = [
  {
    id: 'killFee',
    title: 'Kill-Fee Cancellation Protection',
    body: 'If Client terminates this Statement of Work for convenience prior to completion, Client shall pay all accrued hours plus a 35% Kill-Fee calculated on the remaining unbilled contract value to compensate Agency for reserved team capacity.',
  },
  {
    id: 'revisionCap',
    title: 'Strict Revision Cap Clause (2 Rounds)',
    body: 'Contracted fees strictly include up to two (2) consolidated rounds of client revisions per milestone. Any additional rounds, creative direction pivots, or unscheduled deliverables require a formally countersigned Change Order Addendum before execution.',
  },
  {
    id: 'ipUponPayment',
    title: 'IP Transfer Strictly Upon 100% Final Payment',
    body: 'All intellectual property rights, master files, and commercial usage licenses remain the sole and exclusive property of Agency until 100% of contracted fees and approved change orders have cleared in full.',
  },
  {
    id: 'latePause',
    title: 'Late-Payment Work Pause & Finance Charge',
    body: 'Invoices are payable Net-15 upon milestone issuance. Accounts overdue by more than seven (7) calendar days trigger an automatic production & asset-delivery pause plus a 1.5% monthly finance charge without penalizing Agency delivery SLAs.',
  },
  {
    id: 'cleanWarranty',
    title: 'Third-Party & Clean Asset Metadata Warranty',
    body: 'Agency warrants that all final commercial deliverables are produced with cleared commercial rights, verified sRGB IEC61966-2.1 color geometry, and zero residual EXIF or generative AI workflow metadata.',
  },
];

const INITIAL_ROLES = [
  { id: 'r-1', role: 'Executive Creative Director', hours: 22, internalCost: 115 },
  { id: 'r-2', role: 'Principal Brand & UI/UX Architect', hours: 48, internalCost: 92 },
  { id: 'r-3', role: 'Senior 3D WebGL & Motion Engineer', hours: 44, internalCost: 98 },
  { id: 'r-4', role: 'Paid Media & Conversion Strategist', hours: 20, internalCost: 85 },
  { id: 'r-5', role: 'Executive Account Producer & QA', hours: 18, internalCost: 70 },
];

function fmtMoney(n, code = 'USD') {
  const cur = CURRENCIES[code] || CURRENCIES.USD;
  return `${cur.symbol}${Math.round(Number(n || 0)).toLocaleString('en-US')}`;
}

export default function SowProfitArchitectStudio({ isProUnlocked, isAdmin, openLicenseModal }) {
  const [brand, setBrand] = useState({ ...DEFAULT_AGENCY_BRAND });
  const [contract, setContract] = useState({
    sowNumber: 'SOW-2026-Q4-019',
    projectTitle: 'Global Flagship Rebrand, 60FPS Web Portal & 18-Format Launch System',
    clientCompany: 'Helvetia Sovereign Yachts AG',
    clientSignatory: 'Marcus Lindholm, Chief Executive Officer',
    clientAddress: 'Bahnhofstrasse 42, 8001 Zürich, Switzerland',
    agencySignatory: 'Elena Vance, Managing Partner',
    jurisdiction: 'Canton of Zürich, Switzerland (or Delaware, USA)',
    currency: 'USD',
    startDate: '2026-10-20',
    deliveryWeeks: 8,
    overheadPct: 22,
    targetMarginPct: 58,
    customQuoteOverride: 0, // 0 = auto-calculated profitable quote
    deliverablesSummary:
      '1) Executive Brand Identity Book & WCAG 2.1 System; 2) Interactive 60FPS Scroll Flagship Web Portal + 3D Product Configurator; 3) 18-Format Global Paid Media Launch Pack localized across 16 markets; 4) Cryptographically cleared IP Dossier & Clean sRGB Masters.',
  });

  const [roles, setRoles] = useState(INITIAL_ROLES);
  const [multipliers, setMultipliers] = useState({
    rush: false,
    ipBuyout: true,
    sourceFiles: true,
    exclusivity: false,
  });
  const [milestones, setMilestones] = useState([
    { id: 'm-1', label: 'Milestone 1 — Mobilization & Discovery Deposit', pct: 50, trigger: 'Upon SOW countersignature (prior to kickoff)' },
    { id: 'm-2', label: 'Milestone 2 — Creative & Interactive Architecture Sign-Off', pct: 30, trigger: 'Upon Week 4 staging & prototype approval' },
    { id: 'm-3', label: 'Milestone 3 — Final Master Production & IP Transfer', pct: 20, trigger: 'Prior to final unwatermarked master & IP release' },
  ]);
  const [clauses, setClauses] = useState({
    killFee: true,
    revisionCap: true,
    ipUponPayment: true,
    latePause: true,
    cleanWarranty: true,
  });

  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState('');
  const jsonInputRef = useRef(null);

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3600);
  }, []);

  const economics = useMemo(() => {
    const totalHours = roles.reduce((s, r) => s + Number(r.hours || 0), 0);
    const directLaborCost = roles.reduce((s, r) => s + Number(r.hours || 0) * Number(r.internalCost || 0), 0);
    const overheadCost = directLaborCost * (Number(contract.overheadPct || 0) / 100);
    const loadedCost = directLaborCost + overheadCost;

    const targetMarginRatio = Math.min(0.85, Math.max(0.1, Number(contract.targetMarginPct || 55) / 100));
    const recommendedBaseFee = loadedCost / (1 - targetMarginRatio);

    const activeMults = COMMERCIAL_MULTIPLIERS.filter((m) => multipliers[m.id]);
    const multiplierPctTotal = activeMults.reduce((s, m) => s + m.pct, 0);
    const multiplierValue = recommendedBaseFee * (multiplierPctTotal / 100);
    const recommendedTotal = recommendedBaseFee + multiplierValue;

    const finalPrice =
      Number(contract.customQuoteOverride || 0) > 0
        ? Number(contract.customQuoteOverride)
        : recommendedTotal;

    const netProfit = finalPrice - loadedCost;
    const actualMarginPct = finalPrice > 0 ? (netProfit / finalPrice) * 100 : 0;
    const effectiveHourlyRate = totalHours > 0 ? finalPrice / totalHours : 0;
    const isUnderpriced = actualMarginPct < Math.max(40, Number(contract.targetMarginPct || 40) - 2);

    return {
      totalHours,
      directLaborCost,
      overheadCost,
      loadedCost,
      recommendedBaseFee,
      activeMults,
      multiplierPctTotal,
      multiplierValue,
      recommendedTotal,
      finalPrice,
      netProfit,
      actualMarginPct,
      effectiveHourlyRate,
      isUnderpriced,
    };
  }, [roles, contract.overheadPct, contract.targetMarginPct, contract.customQuoteOverride, multipliers]);

  const milestonePctSum = milestones.reduce((s, m) => s + Number(m.pct || 0), 0);

  const handleSaveJson = () => {
    const blob = new Blob(
      [JSON.stringify({ schema: 'v10-sow-profit-architect-v1', brand, contract, roles, multipliers, milestones, clauses }, null, 2)],
      { type: 'application/json' }
    );
    triggerDownload(blob, `${contract.sowNumber}.v10.json`);
    notify('Saved SOW Profit Architect Project (.JSON)');
  };

  const handleLoadJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (parsed.brand) setBrand(parsed.brand);
        if (parsed.contract) setContract(parsed.contract);
        if (Array.isArray(parsed.roles)) setRoles(parsed.roles);
        if (parsed.multipliers) setMultipliers(parsed.multipliers);
        if (Array.isArray(parsed.milestones)) setMilestones(parsed.milestones);
        if (parsed.clauses) setClauses(parsed.clauses);
        notify('Loaded SOW Contract Project (.JSON)');
      } catch {
        notify('Invalid JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportSowPdf = async () => {
    setExporting(true);
    try {
      const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#ffffff' });
      const logoJpeg = brand.enabled && brand.logoDataUrl ? await imageUrlToPdfJpeg(brand.logoDataUrl, 160, 160) : null;
      const accent = brand.enabled && brand.accentColor ? brand.accentColor : '#D4AF37';

      // PAGE 1: Executive SOW, Scope, Commercial Investment & Milestones
      drawAgencyPdfHeader(pdf, brand, {
        title: 'STATEMENT OF WORK (SOW) & MASTER AGENCY AGREEMENT',
        subtitle: `DURATION: ${contract.deliveryWeeks} WEEKS  |  START: ${contract.startDate}`,
        docRef: contract.sowNumber,
        logoJpeg,
        isProUnlocked,
      });

      let y = 110;
      pdf.rect(40, y, 515, 86, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.7 });
      pdf.text('CONTRACTING PARTIES & ENGAGEMENT OVERVIEW', 52, y + 16, { size: 8.5, font: 'F2', color: '#0f172a' });
      pdf.text(`Agency: ${brand.agencyName} (${contract.agencySignatory})`, 52, y + 33, { size: 8.3, font: 'F1', color: '#1e293b' });
      pdf.text(`Client: ${contract.clientCompany} (${contract.clientSignatory})`, 52, y + 48, { size: 8.3, font: 'F2', color: '#0f172a' });
      pdf.text(`Client Address: ${contract.clientAddress}`, 52, y + 63, { size: 8, font: 'F1', color: '#475569' });
      pdf.text(`Governing Law / Jurisdiction: ${contract.jurisdiction}`, 52, y + 77, { size: 7.8, font: 'F1', color: '#475569' });
      y += 100;

      // Project Scope & Deliverables
      pdf.text('1. PROJECT SCOPE & CONTRACTED DELIVERABLES', 40, y, { size: 9.5, font: 'F2', color: '#0f172a' });
      y += 12;
      pdf.rect(40, y, 515, 72, { fill: '#ffffff', stroke: '#cbd5e1', lineWidth: 0.6 });
      pdf.text(contract.projectTitle, 52, y + 16, { size: 9.5, font: 'F2', color: '#0f172a' });
      pdf.paragraph(contract.deliverablesSummary, 52, y + 32, { size: 8.2, leading: 12, maxChars: 92, color: '#334155' });
      y += 86;

      // Commercial Investment Breakdown (Client-Facing — hides internal agency cost!)
      pdf.text('2. COMMERCIAL INVESTMENT & LICENSE MULTIPLIERS', 40, y, { size: 9.5, font: 'F2', color: '#0f172a' });
      y += 12;
      pdf.rect(40, y, 515, 22, { fill: '#0f172a' });
      pdf.text('ENGAGEMENT COMPONENT', 50, y + 14, { size: 7.8, font: 'F2', color: '#ffffff' });
      pdf.text('ALLOCATION / TERMS', 310, y + 14, { size: 7.8, font: 'F2', color: '#ffffff' });
      pdf.text('INVESTMENT', 545, y + 14, { size: 7.8, font: 'F2', color: accent, align: 'right' });
      y += 22;

      const commercialRows = [
        [
          'Core Agency Production & Creative Architecture',
          `${economics.totalHours} Senior Specialist Hours (${roles.length} Roles)`,
          fmtMoney(economics.recommendedBaseFee, contract.currency),
        ],
        ...economics.activeMults.map((m) => [
          `Commercial Add-On: ${m.label} (+${m.pct}%)`,
          m.detail.slice(0, 44),
          fmtMoney(economics.recommendedBaseFee * (m.pct / 100), contract.currency),
        ]),
      ];

      commercialRows.forEach(([label, detail, amt], idx) => {
        const rowH = 26;
        pdf.rect(40, y, 515, rowH, { fill: idx % 2 === 0 ? '#ffffff' : '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.4 });
        pdf.text(label, 50, y + 16, { size: 8.2, font: 'F2', color: '#0f172a' });
        pdf.text(detail, 310, y + 16, { size: 7.6, font: 'F1', color: '#475569' });
        pdf.text(amt, 545, y + 16, { size: 8.5, font: 'F2', color: '#0f172a', align: 'right' });
        y += rowH;
      });

      // Grand Total Bar
      pdf.rect(40, y, 515, 34, { fill: '#090b10', stroke: accent, lineWidth: 1 });
      pdf.text('TOTAL CONTRACTED SOW INVESTMENT', 52, y + 21, { size: 9.5, font: 'F2', color: '#ffffff' });
      pdf.text(fmtMoney(economics.finalPrice, contract.currency), 545, y + 22, { size: 13.5, font: 'F2', color: accent, align: 'right' });
      y += 50;

      // 3. Milestone Payment Schedule
      pdf.text('3. MILESTONE PAYMENT SCHEDULE', 40, y, { size: 9.5, font: 'F2', color: '#0f172a' });
      y += 12;
      milestones.forEach((m, idx) => {
        const amt = economics.finalPrice * (Number(m.pct || 0) / 100);
        pdf.rect(40, y, 515, 34, { fill: idx % 2 === 0 ? '#f8fafc' : '#ffffff', stroke: '#cbd5e1', lineWidth: 0.5 });
        pdf.text(`${m.label} (${m.pct}%)`, 52, y + 14, { size: 8.5, font: 'F2', color: '#0f172a' });
        pdf.text(`Trigger: ${m.trigger}`, 52, y + 26, { size: 7.5, font: 'F1', color: '#475569' });
        pdf.text(fmtMoney(amt, contract.currency), 545, y + 20, { size: 10, font: 'F2', color: '#059669', align: 'right' });
        y += 38;
      });

      // PAGE 2: Protective Legal Clauses & Execution Signatures
      pdf.addPage('#ffffff');
      drawAgencyPdfHeader(pdf, brand, {
        title: 'PROTECTIVE LEGAL CLAUSES & BINDING EXECUTION',
        subtitle: `MASTER AGREEMENT: ${contract.sowNumber}`,
        docRef: contract.sowNumber,
        logoJpeg,
        isProUnlocked,
      });

      let y2 = 112;
      const activeClauses = LEGAL_CLAUSES.filter((c) => clauses[c.id]);
      pdf.text(`4. MASTER TERMS & PROTECTIVE AGENCY CLAUSES (${activeClauses.length} ACTIVE)`, 40, y2, { size: 9.5, font: 'F2', color: '#0f172a' });
      y2 += 14;

      activeClauses.forEach((clause, idx) => {
        pdf.rect(40, y2, 515, 68, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.6 });
        pdf.text(`4.${idx + 1}  ${clause.title.toUpperCase()}`, 52, y2 + 16, { size: 8.5, font: 'F2', color: '#0f172a' });
        pdf.paragraph(clause.body, 52, y2 + 31, { size: 8, leading: 11.5, maxChars: 92, color: '#334155' });
        y2 += 76;
      });

      // Binding Signature Block
      const sigY = Math.max(y2 + 12, 610);
      pdf.rect(40, sigY, 515, 130, { fill: '#ffffff', stroke: '#0f172a', lineWidth: 1 });
      pdf.rect(40, sigY, 515, 24, { fill: '#090b10' });
      pdf.text('5. FORMAL ACCEPTANCE & AUTHORIZED EXECUTION', 52, sigY + 15, { size: 8.5, font: 'F2', color: accent });

      // Agency Sig
      pdf.text('FOR AGENCY:', 54, sigY + 42, { size: 7.5, font: 'F2', color: '#64748b' });
      pdf.text(brand.agencyName, 54, sigY + 56, { size: 9, font: 'F2', color: '#0f172a' });
      pdf.text(contract.agencySignatory, 54, sigY + 69, { size: 8, font: 'F1', color: '#475569' });
      pdf.line(54, sigY + 104, 270, sigY + 104, { stroke: '#0f172a', lineWidth: 0.8 });
      pdf.text('Authorized Signature & Date', 54, sigY + 118, { size: 7.2, font: 'F1', color: '#64748b' });

      // Client Sig
      pdf.text('FOR CLIENT:', 310, sigY + 42, { size: 7.5, font: 'F2', color: '#64748b' });
      pdf.text(contract.clientCompany, 310, sigY + 56, { size: 9, font: 'F2', color: '#0f172a' });
      pdf.text(contract.clientSignatory, 310, sigY + 69, { size: 8, font: 'F1', color: '#475569' });
      pdf.line(310, sigY + 104, 535, sigY + 104, { stroke: '#0f172a', lineWidth: 0.8 });
      pdf.text('Authorized Signature & Date', 310, sigY + 118, { size: 7.2, font: 'F1', color: '#64748b' });

      const blob = pdf.buildBlob();
      triggerDownload(blob, `${contract.sowNumber}-Ready-To-Sign-SOW.pdf`);
      notify('Exported Multi-Page Ready-to-Sign SOW & MSA Vector PDF');
    } catch (err) {
      console.error(err);
      notify('SOW PDF export failed');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex-1 bg-[radial-gradient(ellipse_at_top,#171a26_0%,#07090e_62%)] min-w-0 overflow-x-hidden">
      <div className="max-w-[1520px] mx-auto px-4 sm:px-6 py-5 space-y-5 min-w-0">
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

        {/* Profit Guard Alert & Executive Margin Dashboard */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 min-w-0">
          <div className="xl:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3 min-w-0">
            <div className="rounded-2xl border border-amber-400/40 bg-amber-950/20 p-4">
              <div className="text-[10px] font-black uppercase tracking-widest text-amber-300">Client Quote Total</div>
              <div className="text-2xl sm:text-3xl font-black text-white mt-1">
                {fmtMoney(economics.finalPrice, contract.currency)}
              </div>
              <div className="text-[10px] text-zinc-400">
                {fmtMoney(economics.effectiveHourlyRate, contract.currency)}/hr blended
              </div>
            </div>

            <div className={`rounded-2xl border p-4 ${
              economics.isUnderpriced
                ? 'border-rose-500/60 bg-rose-950/30'
                : 'border-emerald-500/40 bg-emerald-950/20'
            }`}>
              <div className="text-[10px] font-black uppercase tracking-widest text-zinc-300">True Net Margin</div>
              <div className={`text-2xl sm:text-3xl font-black mt-1 ${
                economics.isUnderpriced ? 'text-rose-400' : 'text-emerald-400'
              }`}>
                {economics.actualMarginPct.toFixed(1)}%
              </div>
              <div className="text-[10px] text-zinc-400">
                Target: {contract.targetMarginPct}% net
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4">
              <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Agency Net Profit</div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-300 mt-1">
                {fmtMoney(economics.netProfit, contract.currency)}
              </div>
              <div className="text-[10px] text-zinc-500">After {contract.overheadPct}% overhead</div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4">
              <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Loaded Internal Cost</div>
              <div className="text-2xl sm:text-3xl font-black text-zinc-200 mt-1">
                {fmtMoney(economics.loadedCost, contract.currency)}
              </div>
              <div className="text-[10px] text-zinc-500">{economics.totalHours} total team hrs</div>
            </div>
          </div>

          <div className="xl:col-span-4 rounded-2xl border border-white/10 bg-[#0d1119] p-4 flex flex-col justify-between gap-3 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
                <FileSignature className="w-4 h-4" />
                Ready-to-Sign SOW Generator
              </span>
              <select
                value={contract.currency}
                onChange={(e) => setContract((c) => ({ ...c, currency: e.target.value }))}
                className="px-2 py-1 rounded-lg bg-black/60 border border-white/10 text-[10px] font-black text-white outline-none"
              >
                {Object.keys(CURRENCIES).map((code) => (
                  <option key={code} value={code}>{code}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={exporting}
                onClick={handleExportSowPdf}
                className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-300 to-emerald-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>{exporting ? 'Building Multi-Page PDF...' : 'Export SOW & MSA PDF'}</span>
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
        </div>

        {/* Live Underpricing Warning Alert */}
        {economics.isUnderpriced ? (
          <div className="rounded-2xl border border-rose-500/60 bg-rose-950/35 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0" />
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-rose-300">
                  UNDERPRICING ALERT — MARGIN EROSION DETECTED ({economics.actualMarginPct.toFixed(1)}% vs {contract.targetMarginPct}% Target)
                </div>
                <p className="text-xs text-rose-100/90">
                  Raise quote to at least <strong>{fmtMoney(economics.recommendedTotal, contract.currency)}</strong> to protect agency profitability after {contract.overheadPct}% overhead.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setContract((c) => ({ ...c, customQuoteOverride: 0 }))}
              className="px-3.5 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-black text-xs uppercase tracking-wider cursor-pointer"
            >
              Restore Profitable Quote ({fmtMoney(economics.recommendedTotal, contract.currency)})
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-emerald-500/35 bg-emerald-950/20 px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5 text-xs text-emerald-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                <strong>PROFIT GUARD PASSED:</strong> Agency net margin is{' '}
                <strong className="text-emerald-300">{economics.actualMarginPct.toFixed(1)}%</strong> ({fmtMoney(economics.netProfit, contract.currency)} net profit). Internal cost data is strictly hidden from the exported client SOW PDF.
              </span>
            </div>
          </div>
        )}

        {/* Main 2-Column Architect Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 min-w-0">
          {/* Left 7 Cols: Internal Margin Engine + Commercial Multipliers + Milestones */}
          <div className="xl:col-span-7 space-y-5 min-w-0">
            {/* Team Roles & Margin Sliders */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h1 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-amber-400" />
                    True Agency Margin Calculator (Internal Only)
                  </h1>
                  <p className="text-xs text-zinc-400">
                    Model specialist hours, internal loaded cost, overhead % &amp; target net profit margin (40%–75%).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setRoles((prev) => [
                      ...prev,
                      { id: `r-${Date.now()}`, role: 'Senior Specialist Role', hours: 16, internalCost: 90 },
                    ])
                  }
                  className="px-3 py-1.5 rounded-xl bg-amber-400/15 hover:bg-amber-400 text-amber-300 hover:text-black border border-amber-400/40 text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Role</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-black/40 border border-white/10">
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-zinc-400 font-bold">Target Net Margin</span>
                    <span className="font-mono font-black text-emerald-400">{contract.targetMarginPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={75}
                    value={contract.targetMarginPct}
                    onChange={(e) => setContract((c) => ({ ...c, targetMarginPct: Number(e.target.value) }))}
                    className="w-full accent-emerald-400"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-zinc-400 font-bold">Agency Overhead %</span>
                    <span className="font-mono font-black text-amber-300">{contract.overheadPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={45}
                    value={contract.overheadPct}
                    onChange={(e) => setContract((c) => ({ ...c, overheadPct: Number(e.target.value) }))}
                    className="w-full accent-amber-400"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-zinc-400 font-bold">Manual Price Override</span>
                    <span className="font-mono text-[10px] text-zinc-400">0 = Auto</span>
                  </div>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={contract.customQuoteOverride}
                    onChange={(e) => setContract((c) => ({ ...c, customQuoteOverride: Math.max(0, Number(e.target.value)) }))}
                    className="w-full px-2.5 py-1 rounded-lg bg-black/60 border border-white/10 text-xs font-mono font-black text-white outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                {roles.map((r) => (
                  <div key={r.id} className="grid grid-cols-12 gap-2 items-center p-2.5 rounded-xl bg-white/[0.02] border border-white/10">
                    <input
                      type="text"
                      value={r.role}
                      onChange={(e) =>
                        setRoles((prev) => prev.map((x) => (x.id === r.id ? { ...x, role: e.target.value } : x)))
                      }
                      className="col-span-5 px-2 py-1 rounded bg-black/40 border border-white/10 text-xs font-bold text-white outline-none"
                    />
                    <div className="col-span-2 flex items-center gap-1 bg-black/40 border border-white/10 rounded px-2 py-1">
                      <span className="text-[9px] text-zinc-400">Hrs</span>
                      <input
                        type="number"
                        min={0}
                        value={r.hours}
                        onChange={(e) =>
                          setRoles((prev) => prev.map((x) => (x.id === r.id ? { ...x, hours: Math.max(0, Number(e.target.value)) } : x)))
                        }
                        className="w-full bg-transparent text-xs font-mono text-white text-right outline-none"
                      />
                    </div>
                    <div className="col-span-2 flex items-center gap-1 bg-black/40 border border-white/10 rounded px-2 py-1">
                      <span className="text-[9px] text-zinc-400">Cost</span>
                      <input
                        type="number"
                        min={0}
                        value={r.internalCost}
                        onChange={(e) =>
                          setRoles((prev) => prev.map((x) => (x.id === r.id ? { ...x, internalCost: Math.max(0, Number(e.target.value)) } : x)))
                        }
                        className="w-full bg-transparent text-xs font-mono text-zinc-200 text-right outline-none"
                      />
                    </div>
                    <div className="col-span-2 text-right font-mono text-xs font-bold text-zinc-300">
                      {fmtMoney(r.hours * r.internalCost, contract.currency)}
                    </div>
                    <div className="col-span-1 text-right">
                      <button
                        type="button"
                        onClick={() => setRoles((prev) => prev.filter((x) => x.id !== r.id))}
                        className="p-1 rounded bg-white/5 hover:bg-red-500/20 text-zinc-400 hover:text-red-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Commercial Multipliers */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-black uppercase tracking-widest text-amber-400">
                  Commercial Rights &amp; Delivery Multipliers (+{economics.multiplierPctTotal}% Active)
                </h2>
                <span className="text-xs font-mono font-black text-emerald-400">
                  +{fmtMoney(economics.multiplierValue, contract.currency)}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {COMMERCIAL_MULTIPLIERS.map((m) => {
                  const on = Boolean(multipliers[m.id]);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMultipliers((prev) => ({ ...prev, [m.id]: !prev[m.id] }))}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        on
                          ? 'bg-amber-400/15 border-amber-400 text-white'
                          : 'bg-white/[0.02] border-white/10 text-zinc-400 hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black">{m.label}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                          on ? 'bg-amber-400 text-black' : 'bg-white/10 text-zinc-300'
                        }`}>
                          +{m.pct}%
                        </span>
                      </div>
                      <div className="text-[10px] text-zinc-400 mt-1">{m.detail}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Milestone Payment Schedule */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-black uppercase tracking-widest text-emerald-400">
                  Milestone Payment Schedule (50% / 30% / 20%)
                </h2>
                <span className={`text-xs font-mono font-black ${milestonePctSum === 100 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  Sum: {milestonePctSum}%
                </span>
              </div>
              <div className="space-y-2.5">
                {milestones.map((m) => {
                  const amt = economics.finalPrice * (Number(m.pct || 0) / 100);
                  return (
                    <div key={m.id} className="p-3 rounded-xl bg-white/[0.02] border border-white/10 flex flex-wrap items-center gap-2.5">
                      <input
                        type="text"
                        value={m.label}
                        onChange={(e) =>
                          setMilestones((prev) => prev.map((x) => (x.id === m.id ? { ...x, label: e.target.value } : x)))
                        }
                        className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-white outline-none"
                      />
                      <div className="flex items-center gap-1 bg-black/50 border border-white/10 rounded-lg px-2 py-1.5">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={m.pct}
                          onChange={(e) =>
                            setMilestones((prev) => prev.map((x) => (x.id === m.id ? { ...x, pct: Math.max(0, Number(e.target.value)) } : x)))
                          }
                          className="w-12 bg-transparent text-xs font-mono font-black text-amber-300 text-right outline-none"
                        />
                        <span className="text-[10px] text-zinc-400">%</span>
                      </div>
                      <span className="font-mono text-sm font-black text-emerald-400 min-w-[90px] text-right">
                        {fmtMoney(amt, contract.currency)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 5 Cols: SOW Parties & Deliverables + Protective Legal Clauses */}
          <div className="xl:col-span-5 space-y-5 min-w-0">
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3 min-w-0">
              <h2 className="text-xs font-black uppercase tracking-widest text-amber-400">
                Statement of Work Parties &amp; Scope
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">SOW Number</span>
                  <input
                    type="text"
                    value={contract.sowNumber}
                    onChange={(e) => setContract((c) => ({ ...c, sowNumber: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-mono text-white outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Timeline (Weeks)</span>
                  <input
                    type="number"
                    min={1}
                    max={52}
                    value={contract.deliveryWeeks}
                    onChange={(e) => setContract((c) => ({ ...c, deliveryWeeks: Math.max(1, Number(e.target.value)) }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-mono text-white outline-none"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Project Title</span>
                <input
                  type="text"
                  value={contract.projectTitle}
                  onChange={(e) => setContract((c) => ({ ...c, projectTitle: e.target.value }))}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                />
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Client Entity</span>
                  <input
                    type="text"
                    value={contract.clientCompany}
                    onChange={(e) => setContract((c) => ({ ...c, clientCompany: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Client Signatory</span>
                  <input
                    type="text"
                    value={contract.clientSignatory}
                    onChange={(e) => setContract((c) => ({ ...c, clientSignatory: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Governing Jurisdiction</span>
                <input
                  type="text"
                  value={contract.jurisdiction}
                  onChange={(e) => setContract((c) => ({ ...c, jurisdiction: e.target.value }))}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-200 outline-none"
                />
              </label>
              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Contracted Deliverables Summary</span>
                <textarea
                  rows={3}
                  value={contract.deliverablesSummary}
                  onChange={(e) => setContract((c) => ({ ...c, deliverablesSummary: e.target.value }))}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-200 outline-none resize-none"
                />
              </label>
            </div>

            {/* Protective Legal Clauses */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                  <Scale className="w-4 h-4" />
                  Protective Agency Legal Clauses
                </h2>
                <span className="text-[10px] text-zinc-400">
                  {Object.values(clauses).filter(Boolean).length}/5 Active
                </span>
              </div>

              <div className="space-y-2.5">
                {LEGAL_CLAUSES.map((clause) => {
                  const checked = Boolean(clauses[clause.id]);
                  return (
                    <label
                      key={clause.id}
                      className={`block p-3 rounded-xl border cursor-pointer transition-all ${
                        checked
                          ? 'border-emerald-400/40 bg-emerald-950/15'
                          : 'border-white/10 bg-white/[0.02] opacity-65'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => setClauses((prev) => ({ ...prev, [clause.id]: e.target.checked }))}
                          className="mt-0.5 accent-emerald-400 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-black text-white">{clause.title}</div>
                          <p className="text-[10.5px] text-zinc-400 mt-1 leading-relaxed">{clause.body}</p>
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
