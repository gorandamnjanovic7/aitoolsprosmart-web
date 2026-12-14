import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Briefcase, Calculator, CheckCircle2, Crown, Download, FileSignature, FolderOpen,
  Image as ImageIcon, Plus, Printer, Save, ShieldCheck, Trash2, TrendingUp, Upload
} from 'lucide-react';
import { DEFAULT_PITCH_BRIEF, LICENSE_SCHEDULES, MOODBOARD_PACKS } from './pitchPresets';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';

function fmtMoney(n, cur = '$') {
  const num = Number(n) || 0;
  return `${cur}${num.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

export default function AgencyPitchDeckStudio({ isProUnlocked, openLicenseModal }) {
  const logoInputRef = useRef(null);
  const moodInputRef = useRef(null);
  const projectInputRef = useRef(null);

  const [brief, setBrief] = useState(() => structuredClone(DEFAULT_PITCH_BRIEF));
  const [activeTab, setActiveTab] = useState('brand'); // 'brand' | 'scope' | 'roi' | 'moodboard'
  const [exportingPdf, setExportingPdf] = useState(false);
  const [toast, setToast] = useState('');

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3400);
  }, []);

  const totals = useMemo(() => {
    const active = brief.deliverables.filter((d) => d.enabled);
    const subtotal = active.reduce((s, d) => s + (Number(d.qty) || 0) * (Number(d.unitPrice) || 0), 0);
    const discount = subtotal * ((Number(brief.discountPct) || 0) / 100);
    const taxedBase = Math.max(0, subtotal - discount);
    const tax = taxedBase * ((Number(brief.taxPct) || 0) / 100);
    const grandTotal = taxedBase + tax;
    const depPct = Math.min(100, Math.max(0, Number(brief.depositPct ?? 50)));
    const depositAmount = grandTotal * (depPct / 100);
    const balanceAmount = grandTotal - depositAmount;
    const totalDays = active.reduce((s, d) => s + (Number(d.days) || 0), 0);
    return { subtotal, discount, tax, grandTotal, depPct, depositAmount, balanceAmount, totalDays, count: active.length };
  }, [brief.deliverables, brief.discountPct, brief.taxPct, brief.depositPct]);

  const roiMetrics = useMemo(() => {
    const { monthlyVisitors, currentConvPct, projectedLiftPct, avgDealValue, traditionalCost, traditionalWeeks } = brief.roi;
    const baseMonthlyLeads = (monthlyVisitors * currentConvPct) / 100;
    const extraMonthlyLeads = baseMonthlyLeads * (projectedLiftPct / 100);
    const annualIncrementalRev = extraMonthlyLeads * avgDealValue * 12;
    const investment = Math.max(1, totals.grandTotal);
    const firstYearRoiPct = Math.round(((annualIncrementalRev - investment) / investment) * 100);
    const paybackDays = annualIncrementalRev > 0 ? Math.max(1, Math.round((investment / annualIncrementalRev) * 365)) : 0;
    const costSavings = Math.max(0, traditionalCost - investment);
    const traditionalDays = Math.max(7, traditionalWeeks * 7);
    const speedMultiplier = (traditionalDays / Math.max(1, totals.totalDays)).toFixed(1);
    return {
      extraMonthlyLeads: Math.round(extraMonthlyLeads),
      annualIncrementalRev,
      firstYearRoiPct,
      paybackDays,
      costSavings,
      speedMultiplier,
    };
  }, [brief.roi, totals]);

  const licenseObj = LICENSE_SCHEDULES[brief.licenseTier] || LICENSE_SCHEDULES.whitelabel;

  const updateDeliverable = (id, patch) => {
    setBrief((b) => ({
      ...b,
      deliverables: b.deliverables.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
  };

  const addDeliverable = () => {
    setBrief((b) => ({
      ...b,
      deliverables: [
        ...b.deliverables,
        {
          id: `d-${Date.now()}`,
          enabled: true,
          title: 'Custom Production Deliverable',
          scope: 'Define technical deliverables, revision rounds, and commercial usage rights.',
          qty: 1,
          unitPrice: 1200,
          days: 3,
        },
      ],
    }));
  };

  const handleUploadLogo = (file) => {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => setBrief((b) => ({ ...b, agencyLogo: String(r.result || '') }));
    r.readAsDataURL(file);
  };

  const handleUploadMoodboardFiles = (fileList) => {
    if (!fileList?.length) return;
    Array.from(fileList).forEach((file) => {
      const r = new FileReader();
      r.onload = () => {
        setBrief((b) => ({
          ...b,
          moodboard: [
            ...b.moodboard,
            { id: `mb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, url: String(r.result || ''), caption: file.name.replace(/\.[^.]+$/, '') },
          ],
        }));
      };
      r.readAsDataURL(file);
    });
    notify(`Added ${fileList.length} moodboard visual(s).`);
  };

  const handleSaveJson = () => {
    const blob = new Blob([JSON.stringify({ schema: 'v10-agency-pitch-deck/1.0', savedAt: new Date().toISOString(), brief }, null, 2)], {
      type: 'application/json',
    });
    triggerDownload(blob, `${brief.proposalRef || 'v10-proposal'}-brief.json`);
    notify('Proposal brief saved to .JSON.');
  };

  const handleLoadJson = async (file) => {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.schema !== 'v10-agency-pitch-deck/1.0' || !data.brief) throw new Error();
      setBrief(data.brief);
      notify('Proposal brief restored cleanly from .JSON.');
    } catch {
      notify('Invalid Agency Pitch Deck .JSON file.');
    }
  };

  // Multi-page Executive Vector PDF Proposal + Commercial License Export
  const handleExportExecutivePdf = async () => {
    if (exportingPdf) return;
    setExportingPdf(true);
    try {
      const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#FFFFFF' });
      const accent = brief.accentColor || '#d9a441';

      // --- PAGE 1: EXECUTIVE COVER + SCOPE & PRICING TABLE ---
      pdf.rect(0, 0, 595.28, 138, { fill: '#0D1119' });
      pdf.rect(0, 134, 595.28, 4, { fill: accent });
      pdf.text(brief.agencyName.toUpperCase(), 44, 44, { size: 15, font: 'F2', color: accent });
      pdf.text(brief.agencyTagline, 44, 62, { size: 9, font: 'F1', color: '#B7C0CE' });
      pdf.text(`REF: ${brief.proposalRef}  |  VALID UNTIL: ${brief.validUntil}`, 44, 114, { size: 8.5, font: 'F2', color: '#E2E8F0' });
      pdf.text(brief.agencyEmail, 551, 44, { size: 9, font: 'F1', color: '#E2E8F0', align: 'right' });

      // Client & Project Block
      pdf.text('PREPARED EXCLUSIVELY FOR', 44, 168, { size: 8, font: 'F2', color: accent });
      pdf.text(brief.clientCompany, 44, 186, { size: 16, font: 'F2', color: '#111827' });
      pdf.text(brief.clientContact, 44, 202, { size: 10, font: 'F1', color: '#4B5563' });

      pdf.text(brief.projectTitle, 44, 232, { size: 13.5, font: 'F4', color: '#0F172A' });
      const afterSummaryY = pdf.paragraph(brief.executiveSummary, 44, 250, {
        size: 9.5,
        leading: 13.5,
        maxChars: 88,
        font: 'F1',
        color: '#374151',
      });

      // Pricing Table Header
      let ty = Math.max(296, afterSummaryY + 14);
      pdf.rect(44, ty, 507, 24, { fill: '#111827' });
      pdf.text('DELIVERABLE & SCOPE', 54, ty + 15, { size: 8.5, font: 'F2', color: '#FFFFFF' });
      pdf.text('DAYS', 402, ty + 15, { size: 8.5, font: 'F2', color: '#FFFFFF', align: 'right' });
      pdf.text('QTY', 446, ty + 15, { size: 8.5, font: 'F2', color: '#FFFFFF', align: 'right' });
      pdf.text('INVESTMENT', 540, ty + 15, { size: 8.5, font: 'F2', color: '#FFFFFF', align: 'right' });
      ty += 26;

      for (const item of brief.deliverables.filter((d) => d.enabled)) {
        pdf.rect(44, ty, 507, 46, { fill: '#F8FAFC', stroke: '#E5E7EB', lineWidth: 0.6 });
        pdf.text(item.title, 54, ty + 15, { size: 10, font: 'F2', color: '#111827' });
        pdf.paragraph(item.scope, 54, ty + 29, { size: 8, leading: 10.5, maxChars: 68, font: 'F1', color: '#4B5563' });
        pdf.text(`${item.days}d`, 402, ty + 22, { size: 9, font: 'F1', color: '#374151', align: 'right' });
        pdf.text(String(item.qty), 446, ty + 22, { size: 9, font: 'F1', color: '#374151', align: 'right' });
        pdf.text(fmtMoney(item.qty * item.unitPrice, brief.currency), 540, ty + 22, { size: 10, font: 'F2', color: '#111827', align: 'right' });
        ty += 50;
      }

      // Totals Summary
      ty += 8;
      pdf.rect(320, ty, 231, 68, { fill: '#0D1119' });
      pdf.text('SUBTOTAL', 334, ty + 18, { size: 8.5, font: 'F1', color: '#9CA3AF' });
      pdf.text(fmtMoney(totals.subtotal, brief.currency), 538, ty + 18, { size: 9.5, font: 'F2', color: '#FFFFFF', align: 'right' });
      pdf.text('TOTAL INVESTMENT', 334, ty + 42, { size: 9.5, font: 'F2', color: accent });
      pdf.text(fmtMoney(totals.grandTotal, brief.currency), 538, ty + 42, { size: 14, font: 'F2', color: accent, align: 'right' });
      pdf.text(`Est. Delivery: ${totals.totalDays} business days`, 334, ty + 58, { size: 8, font: 'F1', color: '#9CA3AF' });

      pdf.text(`PAYMENT TERMS: ${brief.paymentTerms}`, 44, ty + 22, { size: 8.5, font: 'F2', color: '#111827' });

      // --- PAGE 2: EXECUTIVE ROI MODEL + VISUAL MOODBOARD + COMMERCIAL LICENSE ---
      pdf.addPage('#FFFFFF');
      pdf.rect(0, 0, 595.28, 54, { fill: '#0D1119' });
      pdf.text('PRODUCTION ROI FORECAST, VISUAL DIRECTION & COMMERCIAL LICENSE', 44, 33, { size: 10.5, font: 'F2', color: accent });

      // ROI 4 KPI Cards
      const kpis = [
        { label: 'ANNUAL INCREMENTAL REV', val: fmtMoney(roiMetrics.annualIncrementalRev, brief.currency) },
        { label: 'FIRST-YEAR NET ROI', val: `${roiMetrics.firstYearRoiPct}%` },
        { label: 'PAYBACK PERIOD', val: `${roiMetrics.paybackDays} Days` },
        { label: 'COST SAVINGS VS AGENCY', val: fmtMoney(roiMetrics.costSavings, brief.currency) },
      ];
      kpis.forEach((k, idx) => {
        const kx = 44 + idx * 129;
        pdf.rect(kx, 74, 120, 62, { fill: '#F8FAFC', stroke: '#CBD5E1', lineWidth: 0.75 });
        pdf.rect(kx, 74, 120, 4, { fill: accent });
        pdf.text(k.label, kx + 8, 94, { size: 6.8, font: 'F2', color: '#64748B' });
        pdf.text(k.val, kx + 8, 120, { size: 14, font: 'F2', color: '#0F172A' });
      });

      // Visual Moodboard Grid (up to 4 tiles)
      pdf.text('CURATED CAMPAIGN MOODBOARD', 44, 162, { size: 9.5, font: 'F2', color: '#0F172A' });
      const tiles = brief.moodboard.slice(0, 4);
      for (let i = 0; i < tiles.length; i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const tx = 44 + col * 258;
        const tyImg = 174 + row * 144;
        const jpeg = await imageUrlToPdfJpeg(tiles[i].url, 520, 320, 0.84);
        pdf.rect(tx, tyImg, 248, 132, { fill: '#0F172A', stroke: '#CBD5E1', lineWidth: 0.6 });
        if (jpeg) pdf.addJpegImage(jpeg, tx + 2, tyImg + 2, 244, 108);
        pdf.text(tiles[i].caption || `Moodboard Study ${i + 1}`, tx + 8, tyImg + 124, { size: 8, font: 'F2', color: '#F8FAFC' });
      }

      // Commercial IP License & Signature Schedule
      const licY = 486;
      pdf.rect(44, licY, 507, 290, { fill: '#F8FAFC', stroke: accent, lineWidth: 1.1 });
      pdf.rect(44, licY, 507, 26, { fill: '#0D1119' });
      pdf.text(`COMMERCIAL LICENSE SCHEDULE — ${licenseObj.title.toUpperCase()}`, 54, licY + 17, { size: 8.5, font: 'F2', color: accent });

      let cy = licY + 46;
      licenseObj.clauses.forEach((clause, idx) => {
        cy = pdf.paragraph(`${idx + 1}. ${clause}`, 56, cy, { size: 8.8, leading: 12.5, maxChars: 84, font: 'F1', color: '#1F2937' }) + 6;
      });

      // Signature Lines
      const sigY = licY + 236;
      pdf.line(58, sigY, 262, sigY, { stroke: '#64748B', lineWidth: 0.8 });
      pdf.text(`AUTHORIZED BY AGENCY: ${brief.agencyName}`, 58, sigY + 14, { size: 8, font: 'F2', color: '#334155' });
      pdf.text(brief.agencyEmail, 58, sigY + 26, { size: 7.5, font: 'F1', color: '#64748B' });

      pdf.line(316, sigY, 534, sigY, { stroke: '#64748B', lineWidth: 0.8 });
      pdf.text(`ACCEPTED BY CLIENT: ${brief.clientCompany}`, 316, sigY + 14, { size: 8, font: 'F2', color: '#334155' });
      pdf.text(brief.clientContact, 316, sigY + 26, { size: 7.5, font: 'F1', color: '#64748B' });

      if (!isProUnlocked) {
        pdf.text('GENERATED WITH V10 AGENCY PITCH DECK STUDIO (DEMO)', 297.6, 816, { size: 7.5, font: 'F2', color: '#94A3B8', align: 'center' });
      }

      const blob = pdf.buildBlob();
      triggerDownload(blob, `${brief.proposalRef || 'V10-Proposal'}-Executive-License.pdf`);
      notify('Exported multi-page Executive Proposal + Commercial License PDF.');
    } catch {
      notify('Could not build PDF.');
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0 max-w-full overflow-x-hidden bg-[#080a0f]">
      {/* Left Rail — Proposal Controls */}
      <aside className="w-full lg:w-96 shrink-0 min-w-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0c0f16] flex flex-col overflow-hidden print:hidden">
        {/* Section Tabs */}
        <div className="grid grid-cols-4 border-b border-white/10 bg-black/30 p-1.5 gap-1">
          {[
            { id: 'brand', label: 'Brand', icon: Briefcase },
            { id: 'scope', label: 'Pricing', icon: FileSignature },
            { id: 'roi', label: 'ROI', icon: Calculator },
            { id: 'moodboard', label: 'Board', icon: ImageIcon },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`py-2 rounded-lg text-[10px] font-black uppercase tracking-wider flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                activeTab === id ? 'bg-amber-400 text-black' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
          {activeTab === 'brand' && (
            <>
              <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">Agency Branding</div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-[11px] font-bold text-zinc-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-amber-400" /> Agency Logo
                </button>
                <input ref={logoInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadLogo(e.target.files?.[0])} />
                <label className="flex items-center gap-1.5 text-[11px] text-zinc-400 ml-auto">
                  <span>Accent</span>
                  <input
                    type="color"
                    value={brief.accentColor}
                    onChange={(e) => setBrief((b) => ({ ...b, accentColor: e.target.value }))}
                    className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
                  />
                </label>
              </div>
              <input value={brief.agencyName} onChange={(e) => setBrief((b) => ({ ...b, agencyName: e.target.value }))} placeholder="Agency Name" className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-white font-bold" />
              <input value={brief.agencyTagline} onChange={(e) => setBrief((b) => ({ ...b, agencyTagline: e.target.value }))} placeholder="Agency Tagline" className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-zinc-200" />
              <input value={brief.agencyEmail} onChange={(e) => setBrief((b) => ({ ...b, agencyEmail: e.target.value }))} placeholder="Agency Email" className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-zinc-200" />

              <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 pt-2">Client & Proposal Info</div>
              <input value={brief.clientCompany} onChange={(e) => setBrief((b) => ({ ...b, clientCompany: e.target.value }))} placeholder="Client Company" className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-white font-bold" />
              <input value={brief.clientContact} onChange={(e) => setBrief((b) => ({ ...b, clientContact: e.target.value }))} placeholder="Client Executive Name & Role" className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-zinc-200" />
              <input value={brief.projectTitle} onChange={(e) => setBrief((b) => ({ ...b, projectTitle: e.target.value }))} placeholder="Project Title" className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-white font-semibold" />
              <textarea rows={3} value={brief.executiveSummary} onChange={(e) => setBrief((b) => ({ ...b, executiveSummary: e.target.value }))} placeholder="Executive Summary" className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-zinc-200 resize-none" />
              <div className="grid grid-cols-2 gap-2">
                <input value={brief.proposalRef} onChange={(e) => setBrief((b) => ({ ...b, proposalRef: e.target.value }))} placeholder="Ref ID" className="rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-zinc-200 font-mono" />
                <input type="date" value={brief.validUntil} onChange={(e) => setBrief((b) => ({ ...b, validUntil: e.target.value }))} className="rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-zinc-200" />
              </div>

              <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400 pt-2">Commercial License Tier</div>
              <select
                value={brief.licenseTier}
                onChange={(e) => setBrief((b) => ({ ...b, licenseTier: e.target.value }))}
                className="w-full rounded-xl bg-black/60 border border-white/15 px-3 py-2 text-white"
              >
                {Object.values(LICENSE_SCHEDULES).map((l) => (
                  <option key={l.id} value={l.id}>{l.title}</option>
                ))}
              </select>
            </>
          )}

          {activeTab === 'scope' && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">Itemized Deliverables</span>
                <button type="button" onClick={addDeliverable} className="px-2.5 py-1 rounded-lg bg-amber-400 text-black text-[10px] font-black uppercase flex items-center gap-1 cursor-pointer">
                  <Plus className="w-3 h-3" /> Add Item
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                <select value={brief.currency} onChange={(e) => setBrief((b) => ({ ...b, currency: e.target.value }))} className="rounded-lg bg-black/60 border border-white/15 px-1.5 py-1.5 text-white">
                  <option value="$">$ USD</option>
                  <option value="€">€ EUR</option>
                  <option value="£">£ GBP</option>
                  <option value="CHF ">CHF</option>
                </select>
                <input type="number" min={0} max={50} value={brief.discountPct} onChange={(e) => setBrief((b) => ({ ...b, discountPct: parseFloat(e.target.value) || 0 }))} placeholder="Disc %" title="Discount %" className="rounded-lg bg-black/60 border border-white/15 px-2 py-1.5 text-white min-w-0" />
                <input type="number" min={0} max={30} value={brief.taxPct} onChange={(e) => setBrief((b) => ({ ...b, taxPct: parseFloat(e.target.value) || 0 }))} placeholder="VAT %" title="VAT / Tax %" className="rounded-lg bg-black/60 border border-white/15 px-2 py-1.5 text-white min-w-0" />
                <input type="number" min={0} max={100} value={brief.depositPct ?? 50} onChange={(e) => setBrief((b) => ({ ...b, depositPct: parseFloat(e.target.value) || 0 }))} placeholder="Dep %" title="Deposit %" className="rounded-lg bg-black/60 border border-white/15 px-2 py-1.5 text-amber-300 min-w-0" />
              </div>

              <div className="space-y-2.5">
                {brief.deliverables.map((d) => (
                  <div key={d.id} className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-2">
                    <div className="flex items-center gap-2">
                      <input type="checkbox" checked={d.enabled} onChange={(e) => updateDeliverable(d.id, { enabled: e.target.checked })} className="accent-amber-400" />
                      <input value={d.title} onChange={(e) => updateDeliverable(d.id, { title: e.target.value })} className="flex-1 bg-transparent font-bold text-white outline-none border-b border-transparent focus:border-amber-400" />
                      <button type="button" onClick={() => setBrief((b) => ({ ...b, deliverables: b.deliverables.filter((x) => x.id !== d.id) }))} className="text-zinc-500 hover:text-red-400 cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea rows={2} value={d.scope} onChange={(e) => updateDeliverable(d.id, { scope: e.target.value })} className="w-full rounded-lg bg-black/50 border border-white/10 px-2 py-1 text-[11px] text-zinc-300 resize-none" />
                    <div className="grid grid-cols-3 gap-1.5">
                      <div>
                        <span className="text-[9px] text-zinc-500 block">Unit Price</span>
                        <input type="number" value={d.unitPrice} onChange={(e) => updateDeliverable(d.id, { unitPrice: parseFloat(e.target.value) || 0 })} className="w-full rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-white" />
                      </div>
                      <div>
                        <span className="text-[9px] text-zinc-500 block">Qty</span>
                        <input type="number" min={1} value={d.qty} onChange={(e) => updateDeliverable(d.id, { qty: parseInt(e.target.value, 10) || 1 })} className="w-full rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-white" />
                      </div>
                      <div>
                        <span className="text-[9px] text-zinc-500 block">Days</span>
                        <input type="number" min={1} value={d.days} onChange={(e) => updateDeliverable(d.id, { days: parseInt(e.target.value, 10) || 1 })} className="w-full rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-white" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <input value={brief.paymentTerms} onChange={(e) => setBrief((b) => ({ ...b, paymentTerms: e.target.value }))} placeholder="Payment Terms" className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-zinc-200" />
            </>
          )}

          {activeTab === 'roi' && (
            <>
              <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Production ROI Model</div>
              {[
                { key: 'monthlyVisitors', label: 'Monthly Qualified Visitors', min: 1000, max: 200000, step: 1000 },
                { key: 'currentConvPct', label: 'Baseline Conversion Rate (%)', min: 0.2, max: 10, step: 0.1 },
                { key: 'projectedLiftPct', label: 'Projected V10 Conversion Lift (+%)', min: 5, max: 150, step: 1 },
                { key: 'avgDealValue', label: 'Average Deal / Order Value', min: 100, max: 25000, step: 50 },
                { key: 'traditionalCost', label: 'Traditional Agency Production Quote', min: 5000, max: 150000, step: 1000 },
                { key: 'traditionalWeeks', label: 'Traditional Agency Timeline (Weeks)', min: 2, max: 32, step: 1 },
              ].map((ctrl) => (
                <div key={ctrl.key} className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-zinc-300 font-semibold">{ctrl.label}</span>
                    <span className="font-mono text-amber-300 font-bold">{brief.roi[ctrl.key]}</span>
                  </div>
                  <input
                    type="range"
                    min={ctrl.min}
                    max={ctrl.max}
                    step={ctrl.step}
                    value={brief.roi[ctrl.key]}
                    onChange={(e) =>
                      setBrief((b) => ({
                        ...b,
                        roi: { ...b.roi, [ctrl.key]: parseFloat(e.target.value) },
                      }))
                    }
                    className="w-full accent-amber-400"
                  />
                </div>
              ))}
            </>
          )}

          {activeTab === 'moodboard' && (
            <>
              <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">Visual Moodboard Grid</div>
              <button
                type="button"
                onClick={() => moodInputRef.current?.click()}
                className="w-full py-2.5 rounded-xl border border-dashed border-amber-400/50 bg-amber-500/10 text-amber-200 font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4" /> Upload Custom Visuals
              </button>
              <input ref={moodInputRef} type="file" multiple accept="image/*" className="hidden" onChange={(e) => handleUploadMoodboardFiles(e.target.files)} />

              <div className="text-[10px] font-bold uppercase text-zinc-400 pt-1">1-Click V10 Moodboard Packs (36 Assets)</div>
              <div className="grid grid-cols-2 gap-1.5">
                {MOODBOARD_PACKS.map((pack) => (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => {
                      setBrief((b) => ({
                        ...b,
                        moodboard: pack.items.slice(0, 4).map((it, idx) => ({
                          id: `mb-${pack.id}-${idx}-${Date.now()}`,
                          url: it.url,
                          caption: it.label,
                        })),
                      }));
                      notify(`Loaded ${pack.name} moodboard pack.`);
                    }}
                    className="px-2.5 py-2 rounded-xl bg-white/5 hover:bg-amber-500/15 border border-white/10 hover:border-amber-400/60 text-left transition-colors cursor-pointer"
                  >
                    <div className="text-[10.5px] font-bold text-white truncate">{pack.name}</div>
                    <div className="text-[9px] text-amber-300">Load 4-tile grid →</div>
                  </button>
                ))}
              </div>

              <div className="text-[10px] font-bold uppercase text-zinc-400 pt-1">Individual Vault Tiles</div>
              <div className="grid grid-cols-4 gap-1.5 max-h-36 overflow-y-auto pr-0.5">
                {MOODBOARD_PACKS.flatMap((p) => p.items).slice(0, 20).map((p) => (
                  <button
                    key={p.url}
                    type="button"
                    onClick={() =>
                      setBrief((b) => ({
                        ...b,
                        moodboard: [...b.moodboard, { id: `mb-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, url: p.url, caption: p.label }],
                      }))
                    }
                    title={`Add ${p.label}`}
                    className="aspect-video rounded-lg overflow-hidden border border-white/15 hover:border-amber-400 cursor-pointer"
                  >
                    <img src={p.url} alt={p.label} loading="lazy" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>

              <div className="space-y-2 pt-2">
                {brief.moodboard.map((tile) => (
                  <div key={tile.id} className="flex items-center gap-2 p-2 rounded-xl bg-black/40 border border-white/10">
                    <img src={tile.url} alt="" className="w-12 h-9 rounded object-cover shrink-0" />
                    <input
                      value={tile.caption}
                      onChange={(e) =>
                        setBrief((b) => ({
                          ...b,
                          moodboard: b.moodboard.map((t) => (t.id === tile.id ? { ...t, caption: e.target.value } : t)),
                        }))
                      }
                      className="flex-1 bg-transparent text-xs text-white outline-none border-b border-white/10 focus:border-amber-400"
                    />
                    <button
                      type="button"
                      onClick={() => setBrief((b) => ({ ...b, moodboard: b.moodboard.filter((t) => t.id !== tile.id) }))}
                      className="text-zinc-500 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-white/10 bg-black/30 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={handleSaveJson} className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer">
              <Save className="w-3.5 h-3.5 text-amber-400" /> Save .JSON
            </button>
            <button type="button" onClick={() => projectInputRef.current?.click()} className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer">
              <FolderOpen className="w-3.5 h-3.5 text-emerald-400" /> Open .JSON
            </button>
            <input ref={projectInputRef} type="file" accept=".json" className="hidden" onChange={(e) => handleLoadJson(e.target.files?.[0])} />
          </div>

          <button
            type="button"
            disabled={exportingPdf}
            onClick={handleExportExecutivePdf}
            className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{exportingPdf ? 'Building Executive PDF…' : 'Export Proposal + License PDF'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-amber-400" /> Print / Full-Bleed Browser PDF
          </button>

          {!isProUnlocked && (
            <button
              type="button"
              onClick={openLicenseModal}
              className="w-full py-2 rounded-xl border border-amber-400/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Unlock White-Label Agency Deck</span>
            </button>
          )}
        </div>
      </aside>

      {/* Live Executive Proposal Preview Canvas */}
      <section className="flex-1 overflow-y-auto p-4 sm:p-8 bg-[#0a0d14] relative">
        <div className="max-w-4xl mx-auto bg-white text-slate-900 rounded-2xl shadow-[0_30px_90px_rgba(0,0,0,0.7)] overflow-hidden">
          {/* Executive Cover Band */}
          <div className="bg-[#0d1119] text-white p-8 border-b-4" style={{ borderColor: brief.accentColor }}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                {brief.agencyLogo ? (
                  <img src={brief.agencyLogo} alt={brief.agencyName} className="h-12 w-auto object-contain rounded-lg bg-white/10 p-1.5" />
                ) : (
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg text-black shrink-0" style={{ backgroundColor: brief.accentColor }}>
                    {brief.agencyName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="text-lg font-black tracking-wider uppercase" style={{ color: brief.accentColor }}>{brief.agencyName}</div>
                  <div className="text-xs text-slate-300">{brief.agencyTagline}</div>
                </div>
              </div>
              <div className="text-right text-xs text-slate-400 font-mono">
                <div className="text-white font-bold">{brief.proposalRef}</div>
                <div>Valid until {brief.validUntil}</div>
                <div>{brief.agencyEmail}</div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div className="md:col-span-2">
                <div className="text-[10px] font-black uppercase tracking-[0.22em]" style={{ color: brief.accentColor }}>Prepared Exclusively For</div>
                <div className="text-2xl font-black mt-1">{brief.clientCompany}</div>
                <div className="text-xs text-slate-300">{brief.clientContact}</div>
              </div>
              <div className="md:text-right">
                <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Investment</div>
                <div className="text-3xl font-black" style={{ color: brief.accentColor }}>{fmtMoney(totals.grandTotal, brief.currency)}</div>
                <div className="text-[11px] text-slate-400">{totals.count} Deliverables · {totals.totalDays} Business Days</div>
              </div>
            </div>
          </div>

          <div className="p-8 space-y-8">
            {/* Project Title & Summary */}
            <div>
              <h1 className="text-2xl font-black text-slate-900">{brief.projectTitle}</h1>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{brief.executiveSummary}</p>
            </div>

            {/* Itemized Pricing Table */}
            <div>
              <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 mb-3">01 · Itemized Scope & Commercial Investment</h2>
              <div className="rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 text-white uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Deliverable</th>
                      <th className="py-3 px-3 text-right">Days</th>
                      <th className="py-3 px-3 text-right">Qty</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {brief.deliverables.filter((d) => d.enabled).map((d) => (
                      <tr key={d.id} className="bg-white">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900">{d.title}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{d.scope}</div>
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-slate-600">{d.days}d</td>
                        <td className="py-3.5 px-3 text-right font-mono text-slate-600">{d.qty}</td>
                        <td className="py-3.5 px-4 text-right font-bold text-slate-900">{fmtMoney(d.qty * d.unitPrice, brief.currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                <div className="space-y-1">
                  <div className="font-bold text-slate-800">Payment Schedule ({totals.depPct}% / {100 - totals.depPct}%)</div>
                  <div className="text-slate-600">{brief.paymentTerms}</div>
                  <div className="text-[11px] font-semibold text-slate-700">
                    Initiation Deposit: <span className="text-slate-900 font-black">{fmtMoney(totals.depositAmount, brief.currency)}</span> · Delivery Balance: <span className="text-slate-900 font-black">{fmtMoney(totals.balanceAmount, brief.currency)}</span>
                  </div>
                </div>
                <div className="text-right space-y-0.5">
                  <div className="text-slate-500">Subtotal: {fmtMoney(totals.subtotal, brief.currency)}</div>
                  {totals.discount > 0 && <div className="text-emerald-700">Discount ({brief.discountPct}%): -{fmtMoney(totals.discount, brief.currency)}</div>}
                  {totals.tax > 0 && <div className="text-slate-500">Tax ({brief.taxPct}%): +{fmtMoney(totals.tax, brief.currency)}</div>}
                  <div className="text-lg font-black text-slate-900">Grand Total: {fmtMoney(totals.grandTotal, brief.currency)}</div>
                </div>
              </div>
            </div>

            {/* Production ROI Forecast */}
            <div>
              <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 mb-3 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-600" /> 02 · Executive Production ROI Forecast
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: 'Annual Incremental Rev', val: fmtMoney(roiMetrics.annualIncrementalRev, brief.currency), sub: `+${roiMetrics.extraMonthlyLeads} extra leads/mo` },
                  { label: 'First-Year Net ROI', val: `${roiMetrics.firstYearRoiPct}%`, sub: 'Projected return multiple' },
                  { label: 'Payback Period', val: `${roiMetrics.paybackDays} Days`, sub: 'Capital recovery speed' },
                  { label: 'Savings vs Agency', val: fmtMoney(roiMetrics.costSavings, brief.currency), sub: `${roiMetrics.speedMultiplier}× faster launch` },
                ].map((k) => (
                  <div key={k.label} className="p-4 rounded-xl bg-slate-50 border border-slate-200 border-t-4" style={{ borderTopColor: brief.accentColor }}>
                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">{k.label}</div>
                    <div className="text-xl font-black text-slate-900 mt-1">{k.val}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{k.sub}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Visual Moodboard Grid */}
            {brief.moodboard.length > 0 && (
              <div>
                <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 mb-3">03 · Visual Direction & Campaign Moodboard</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {brief.moodboard.map((tile) => (
                    <div key={tile.id} className="rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
                      <img src={tile.url} alt={tile.caption} className="w-full h-32 object-cover" />
                      <div className="px-2.5 py-1.5 text-[10px] font-bold text-slate-200 truncate">{tile.caption}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Commercial License Schedule */}
            <div className="rounded-2xl border-2 p-6 bg-slate-50" style={{ borderColor: brief.accentColor }}>
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-900 mb-3">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>04 · {licenseObj.title}</span>
              </div>
              <ol className="list-decimal pl-5 space-y-1.5 text-xs text-slate-700">
                {licenseObj.clauses.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ol>

              <div className="mt-8 pt-6 border-t border-slate-300 grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs">
                <div>
                  <div className="border-b border-slate-400 h-8" />
                  <div className="font-bold text-slate-900 mt-2">Authorized Agency Representative</div>
                  <div className="text-slate-500">{brief.agencyName} · {brief.agencyEmail}</div>
                </div>
                <div>
                  <div className="border-b border-slate-400 h-8" />
                  <div className="font-bold text-slate-900 mt-2">Client Approval & Acceptance</div>
                  <div className="text-slate-500">{brief.clientCompany} · {brief.clientContact}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {toast && (
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-xl bg-black/90 border border-emerald-400/50 text-emerald-300 text-xs font-bold flex items-center gap-2 shadow-2xl">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}
      </section>
    </div>
  );
}
