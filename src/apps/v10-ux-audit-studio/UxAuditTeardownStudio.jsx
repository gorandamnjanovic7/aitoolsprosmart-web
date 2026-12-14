import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Activity, CheckCircle2, Crown, DollarSign, FileJson, FileText, FolderOpen,
  Loader2, MapPin, Plus, ShieldCheck, Sparkles, Trash2, TrendingUp, Upload
} from 'lucide-react';
import {
  SCORE_PILLARS,
  SEVERITIES,
  UX_SAMPLE_SCREENS,
  computeRoiSimulation,
  computeWeightedScore,
  generateUxAuditProposalPdf,
} from './uxAuditEngine';
import { triggerDownload } from '../shared/vectorPdf';
import { V10AssetPicker } from '../shared/V10AssetLibrary';

const UX_CATALOG_GROUPS = [
  { id: 'saasMockups', label: 'SaaS & Web UI', keys: ['saasMockups'] },
  { id: 'urbanDisplays', label: 'Digital Displays', keys: ['urbanDisplays'] },
  { id: 'architecture', label: 'Luxury Portals', keys: ['architecture'] },
  { id: 'creativeAndSurreal', label: 'Hero Concepts', keys: ['creativeAndSurreal'] },
];

export default function UxAuditTeardownStudio({ isProUnlocked, openLicenseModal }) {
  const screenInputRef = useRef(null);
  const jsonInputRef = useRef(null);
  const canvasRef = useRef(null);

  const [sampleId, setSampleId] = useState(UX_SAMPLE_SCREENS[0].id);
  const [clientName, setClientName] = useState(UX_SAMPLE_SCREENS[0].client);
  const [targetUrl, setTargetUrl] = useState(UX_SAMPLE_SCREENS[0].url);
  const [agencyName, setAgencyName] = useState('Visionary Factory V10 UX Advisory');
  const [screenSrc, setScreenSrc] = useState(UX_SAMPLE_SCREENS[0].src);
  const [scores, setScores] = useState(UX_SAMPLE_SCREENS[0].scores);
  const [pins, setPins] = useState(UX_SAMPLE_SCREENS[0].pins);
  const [selectedPinId, setSelectedPinId] = useState(UX_SAMPLE_SCREENS[0].pins[0].id);
  const [placingPin, setPlacingPin] = useState(false);

  const [roiInputs, setRoiInputs] = useState({
    visitors: 18500,
    currentCrPct: 1.4,
    dealValue: 4800,
    liftRelPct: 32,
    redesignFee: 14500,
  });

  const [exportingPdf, setExportingPdf] = useState(false);
  const [toast, setToast] = useState('');

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3400);
  }, []);

  const weighted = useMemo(() => computeWeightedScore(scores), [scores]);
  const roi = useMemo(() => computeRoiSimulation(roiInputs), [roiInputs]);

  const applySample = (s) => {
    setSampleId(s.id);
    setClientName(s.client);
    setTargetUrl(s.url);
    setScreenSrc(s.src);
    setScores(s.scores);
    setPins(s.pins);
    setSelectedPinId(s.pins[0]?.id || '');
    notify(`Loaded UX teardown preset: ${s.label}.`);
  };

  const handleScreenUpload = (file) => {
    if (!file) return;
    setSampleId('custom');
    setScreenSrc(URL.createObjectURL(file));
    notify(`Loaded custom UI screenshot "${file.name}".`);
  };

  const handleCanvasClick = (e) => {
    if (!placingPin || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 10;
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 10;
    const id = `ux-${Date.now()}`;
    const nextPin = {
      id,
      x: Math.max(4, Math.min(96, x)),
      y: Math.max(4, Math.min(96, y)),
      severity: 'High Impact',
      title: `UX Finding #${pins.length + 1}`,
      finding: 'Describe usability bottleneck or conversion friction spotted here.',
      fix: 'Specify concrete UI/copy/layout redesign action.',
      liftPct: 12,
    };
    setPins((prev) => [...prev, nextPin]);
    setSelectedPinId(id);
    setPlacingPin(false);
    notify(`Placed UX Pin #${pins.length + 1}.`);
  };

  const updatePin = (id, patch) => setPins((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const deletePin = (id) => setPins((prev) => prev.filter((p) => p.id !== id));

  const handleExportPdf = async () => {
    if (exportingPdf) return;
    setExportingPdf(true);
    try {
      const blob = await generateUxAuditProposalPdf({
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
      });
      const slug = clientName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      triggerDownload(blob, `${slug}-ux-audit-redesign-proposal.pdf`);
      notify('Exported 3-Page Executive UX Audit & Redesign Proposal Vector PDF.');
    } finally {
      setExportingPdf(false);
    }
  };

  const handleSaveJson = () => {
    const payload = { studio: 'v10-ux-audit-studio', sampleId, clientName, targetUrl, agencyName, scores, pins, roiInputs };
    triggerDownload(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), 'v10-ux-audit-teardown.json');
    notify('Saved UX Audit project (.json).');
  };

  const handleLoadJson = async (file) => {
    if (!file) return;
    try {
      const d = JSON.parse(await file.text());
      if (d.clientName) setClientName(d.clientName);
      if (d.targetUrl) setTargetUrl(d.targetUrl);
      if (d.agencyName) setAgencyName(d.agencyName);
      if (Array.isArray(d.scores) && d.scores.length === 6) setScores(d.scores);
      if (Array.isArray(d.pins)) setPins(d.pins);
      if (d.roiInputs) setRoiInputs(d.roiInputs);
      notify(`Loaded UX Audit "${file.name}".`);
    } catch {
      notify('Invalid UX Audit .json file.');
    }
  };

  const severityStyles = (sev) => {
    if (sev === 'Critical Friction') return 'bg-rose-500 text-white border-rose-950';
    if (sev === 'High Impact') return 'bg-amber-400 text-black border-amber-950';
    return 'bg-emerald-400 text-black border-emerald-950';
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0 overflow-x-hidden bg-[#07090e]">
      {/* Left Audit & Scorecard Sidebar */}
      <aside className="w-full lg:w-[375px] xl:w-[405px] shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0b0e16] p-4 flex flex-col gap-4 overflow-y-auto min-w-0">
        {/* Sample Screens */}
        <div>
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5 mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Built-In Luxury Property Samples
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {UX_SAMPLE_SCREENS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => applySample(s)}
                className={`px-3 py-2 rounded-xl border text-left cursor-pointer ${
                  sampleId === s.id ? 'bg-amber-400/15 border-amber-400 text-white' : 'bg-white/[0.03] border-white/10 text-zinc-300 hover:bg-white/[0.06]'
                }`}
              >
                <div className="text-xs font-black truncate">{s.label}</div>
                <div className="text-[10px] text-zinc-400 truncate">{s.client}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Full V10 SaaS Mockups & Web Screens Picker */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3">
          <V10AssetPicker
            title="V10 SaaS & Web UI Screens"
            groups={UX_CATALOG_GROUPS}
            selectedSrc={screenSrc}
            pageSize={6}
            columns={3}
            compact
            onSelect={(item) => {
              setSampleId(item.id);
              setScreenSrc(item.src);
              setClientName(item.bundle || item.label);
              notify(`Loaded "${item.label}" for UX teardown & scorecard audit.`);
            }}
          />
        </div>

        {/* Upload Screenshot & Client Meta */}
        <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-3 space-y-2">
          <button
            type="button"
            onClick={() => screenInputRef.current?.click()}
            className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-emerald-400" /> Upload Website / App Screenshot
          </button>
          <input ref={screenInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleScreenUpload(e.target.files?.[0])} />
          <input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Client Brand" className="w-full px-3 py-1.5 rounded-xl bg-black/50 border border-white/10 text-xs font-bold text-white outline-none" />
          <input type="text" value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)} placeholder="Audited URL" className="w-full px-3 py-1.5 rounded-xl bg-black/50 border border-white/10 text-xs text-zinc-300 outline-none" />
          <input type="text" value={agencyName} onChange={(e) => setAgencyName(e.target.value)} placeholder="Your Agency Name" className="w-full px-3 py-1.5 rounded-xl bg-black/50 border border-white/10 text-xs text-amber-300 outline-none" />
        </div>

        {/* 6-Pillar Weighted Scorecard Sliders */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-300 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-amber-400" /> 6-Pillar B2B Scorecard
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-400 text-black text-[10px] font-black">
              {weighted.score}/100 · {weighted.grade}
            </span>
          </div>
          {SCORE_PILLARS.map((pillar, idx) => (
            <label key={pillar.id} className="block text-[11px] text-zinc-300">
              <div className="flex justify-between mb-0.5 gap-2">
                <span className="truncate">{pillar.label} <span className="text-zinc-500">({Math.round(pillar.weight * 100)}%)</span></span>
                <span className="font-mono text-amber-300 shrink-0">{scores[idx]}</span>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                value={scores[idx]}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setScores((prev) => prev.map((s, i) => (i === idx ? val : s)));
                }}
                className="w-full accent-amber-400"
              />
            </label>
          ))}
        </div>

        {/* ROI Simulator Inputs */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3 space-y-2">
          <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5" /> B2B Revenue ROI Simulator
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-[10px] text-zinc-400">
              Monthly Visitors
              <input type="number" value={roiInputs.visitors} onChange={(e) => setRoiInputs((r) => ({ ...r, visitors: Number(e.target.value) || 0 }))} className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-white outline-none" />
            </label>
            <label className="text-[10px] text-zinc-400">
              Current CR (%)
              <input type="number" step="0.1" value={roiInputs.currentCrPct} onChange={(e) => setRoiInputs((r) => ({ ...r, currentCrPct: Number(e.target.value) || 0 }))} className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-white outline-none" />
            </label>
            <label className="text-[10px] text-zinc-400">
              Avg Deal Value ($)
              <input type="number" value={roiInputs.dealValue} onChange={(e) => setRoiInputs((r) => ({ ...r, dealValue: Number(e.target.value) || 0 }))} className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-white outline-none" />
            </label>
            <label className="text-[10px] text-zinc-400">
              Projected Lift (+%)
              <input type="number" value={roiInputs.liftRelPct} onChange={(e) => setRoiInputs((r) => ({ ...r, liftRelPct: Number(e.target.value) || 0 }))} className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-emerald-300 outline-none" />
            </label>
          </div>
          <label className="block text-[10px] text-zinc-400">
            Proposed Agency Redesign Fee ($)
            <input type="number" value={roiInputs.redesignFee} onChange={(e) => setRoiInputs((r) => ({ ...r, redesignFee: Number(e.target.value) || 0 }))} className="w-full mt-1 px-2 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-amber-300 outline-none" />
          </label>
        </div>

        {/* Exports */}
        <div className="pt-2 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={exportingPdf}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl cursor-pointer disabled:opacity-60"
          >
            {exportingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            <span>Export UX Audit & Proposal PDF</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={handleSaveJson} className="py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-zinc-300 flex items-center justify-center gap-1 cursor-pointer">
              <FileJson className="w-3.5 h-3.5 text-amber-400" /> Save .JSON
            </button>
            <button type="button" onClick={() => jsonInputRef.current?.click()} className="py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-zinc-300 flex items-center justify-center gap-1 cursor-pointer">
              <FolderOpen className="w-3.5 h-3.5 text-emerald-400" /> Load .JSON
            </button>
            <input ref={jsonInputRef} type="file" accept="application/json" className="hidden" onChange={(e) => handleLoadJson(e.target.files?.[0])} />
          </div>

          {!isProUnlocked && (
            <button type="button" onClick={openLicenseModal} className="w-full py-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer">
              <Crown className="w-3.5 h-3.5" /> Unlock White-Label Agency Audits
            </button>
          )}
        </div>
      </aside>

      {/* Main Teardown Canvas + ROI Dashboard */}
      <section className="flex-1 min-w-0 p-4 sm:p-6 overflow-y-auto space-y-5">
        {/* Top KPI Bar */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4">
            <div className="text-[10px] uppercase font-bold text-zinc-400">Composite UX Score</div>
            <div className="text-2xl font-black text-white mt-1 font-mono">
              {weighted.score}/100 <span className="text-amber-400 text-lg">({weighted.grade})</span>
            </div>
            <div className="text-[10px] text-zinc-400 mt-0.5">6-Pillar Weighted Index</div>
          </div>

          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] p-4">
            <div className="text-[10px] uppercase font-bold text-emerald-300 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> Monthly Revenue Lift
            </div>
            <div className="text-2xl font-black text-emerald-400 mt-1 font-mono">+${roi.monthlyUplift.toLocaleString()}</div>
            <div className="text-[10px] text-zinc-300 mt-0.5">CR {roiInputs.currentCrPct}% → {roi.projectedCrPct}%</div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4">
            <div className="text-[10px] uppercase font-bold text-zinc-400">Annualized Gain</div>
            <div className="text-2xl font-black text-amber-300 mt-1 font-mono">+${roi.annualUplift.toLocaleString()}</div>
            <div className="text-[10px] text-zinc-400 mt-0.5">{roi.projectedLeads - roi.currentLeads} extra B2B deals / mo</div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-4">
            <div className="text-[10px] uppercase font-bold text-zinc-400">Redesign Payback</div>
            <div className="text-2xl font-black text-white mt-1 font-mono">{roi.paybackDays} days</div>
            <div className="text-[10px] text-emerald-400 font-bold mt-0.5">{roi.roiMultiple}x 12-Month ROI</div>
          </div>
        </div>

        {toast && (
          <div className="px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Interactive Annotated Canvas */}
        <div className="rounded-3xl border border-white/15 bg-[#0b0e16] overflow-hidden shadow-2xl">
          <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-black text-white">
              <MapPin className="w-4 h-4 text-amber-400" />
              <span>Interactive UX Teardown Canvas — {clientName}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPlacingPin((v) => !v)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
                  placingPin ? 'bg-emerald-400 text-black' : 'bg-amber-400 text-black hover:brightness-110'
                }`}
              >
                <Plus className="w-3.5 h-3.5" /> {placingPin ? 'Click Screenshot to Drop Pin…' : 'Place UX Pin'}
              </button>
              <span className="hidden sm:flex items-center gap-1 text-[10px] text-zinc-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> {pins.length} Active Findings
              </span>
            </div>
          </div>

          <div
            ref={canvasRef}
            onClick={handleCanvasClick}
            className={`relative w-full aspect-[16/9] bg-black overflow-hidden select-none ${placingPin ? 'cursor-crosshair' : 'cursor-default'}`}
          >
            <img src={screenSrc} alt={`${clientName} Audited Screen`} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20 pointer-events-none" />

            {pins.map((pin, idx) => (
              <button
                key={pin.id}
                type="button"
                onClick={(e) => { e.stopPropagation(); setSelectedPinId(pin.id); }}
                style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                title={`#${idx + 1} ${pin.title} (${pin.severity})`}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-2 font-black text-xs grid place-items-center shadow-2xl transition-transform cursor-pointer ${severityStyles(pin.severity)} ${
                  selectedPinId === pin.id ? 'scale-125 ring-2 ring-white' : 'hover:scale-110'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Editable Findings Deck */}
        <div className="space-y-3">
          <div className="text-xs font-black uppercase tracking-wider text-white">
            Prioritized UX Friction Findings & Redesign Roadmap ({pins.length})
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
            {pins.map((pin, idx) => (
              <div
                key={pin.id}
                onClick={() => setSelectedPinId(pin.id)}
                className={`rounded-2xl border p-4 space-y-2.5 transition-colors cursor-pointer ${
                  selectedPinId === pin.id ? 'bg-[#121826] border-amber-400/70' : 'bg-[#0d1119] border-white/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className={`w-6 h-6 rounded-full text-xs font-black grid place-items-center shrink-0 ${severityStyles(pin.severity)}`}>
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={pin.title}
                      onChange={(e) => updatePin(pin.id, { title: e.target.value })}
                      className="w-full bg-transparent text-xs font-black text-white outline-none min-w-0"
                    />
                  </div>
                  <button type="button" onClick={() => deletePin(pin.id)} className="text-zinc-500 hover:text-rose-400 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1">
                    {SEVERITIES.map((sev) => (
                      <button
                        key={sev}
                        type="button"
                        onClick={() => updatePin(pin.id, { severity: sev })}
                        className={`px-2 py-0.5 rounded text-[9px] font-black uppercase cursor-pointer ${
                          pin.severity === sev ? severityStyles(sev) : 'bg-white/5 text-zinc-400'
                        }`}
                      >
                        {sev}
                      </button>
                    ))}
                  </div>
                  <label className="text-[10px] font-mono text-emerald-300 flex items-center gap-1">
                    Est. Lift +
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={pin.liftPct}
                      onChange={(e) => updatePin(pin.id, { liftPct: Number(e.target.value) || 0 })}
                      className="w-11 px-1.5 py-0.5 rounded bg-black/50 border border-white/15 text-emerald-300 text-center outline-none"
                    />
                    %
                  </label>
                </div>

                <textarea
                  rows={2}
                  value={pin.finding}
                  onChange={(e) => updatePin(pin.id, { finding: e.target.value })}
                  placeholder="Diagnostic finding..."
                  className="w-full px-2.5 py-1.5 rounded-xl bg-black/40 border border-white/10 text-[11px] text-zinc-300 outline-none resize-none"
                />
                <textarea
                  rows={2}
                  value={pin.fix}
                  onChange={(e) => updatePin(pin.id, { fix: e.target.value })}
                  placeholder="Recommended redesign fix..."
                  className="w-full px-2.5 py-1.5 rounded-xl bg-emerald-950/25 border border-emerald-500/20 text-[11px] text-emerald-200 outline-none resize-none"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
