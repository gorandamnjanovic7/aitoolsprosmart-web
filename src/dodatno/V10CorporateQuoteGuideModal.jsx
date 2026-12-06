// ============================================================================
// FAJL: src/dodatno/V10CorporateQuoteGuideModal.jsx
// NAMENA: Korak 1 — Samostalni B2B Pro-Forma Quote & Specimen License Studio
//         SA UGRAĐENIM OBJAŠNJENJEM ZA KUPCA (Finance & Legal Approval Guide)
// ============================================================================
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  FileText, FileCheck2, Info, X, Building2, ShieldCheck,
  CheckCircle2, Sparkles, ArrowRight, Scale, Landmark
} from 'lucide-react';
import { openV10DocumentPrint } from './V10LicenseEngine';
import { trackV8Action } from '../utils/analytics';

export default function V10CorporateQuoteGuideModal({
  scenes = [],
  mixCode = 'V10-MIX',
  defaultEmail = '',
  priceStandard = '349.00',
  priceEnterprise = '590.00',
  packageTitleOverride = ''
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('guide'); // 'guide' | 'generator'
  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [clientEmail, setClientEmail] = useState(defaultEmail || '');
  const [vatId, setVatId] = useState('');
  const [country, setCountry] = useState('');
  const [selectedTier, setSelectedTier] = useState('enterprise');

  const activePrice = selectedTier === 'enterprise' ? priceEnterprise : priceStandard;

  const subjectTitle =
    packageTitleOverride ||
    `Custom ${scenes.length || 20}-Scene 150MP Master Mix Vault [${mixCode}]`;

  const buildOrderPayload = () => ({
    company: companyName.trim() || 'Corporate Client (Draft)',
    firstName: contactPerson.trim(),
    lastName: '',
    clientEmail: (clientEmail || defaultEmail || 'procurement@company.com').trim(),
    vatId: vatId.trim(),
    country: country.trim(),
    productName: subjectTitle,
    mixCode,
    sceneCount: scenes.length || 20,
    scenes,
    price: activePrice,
    licenseTier: selectedTier,
    method: 'Corporate B2B Procurement (Bank Wire / Payoneer / Corporate Card)',
    forceProForma: true
  });

  const handleDownloadProForma = () => {
    trackV8Action('b2b_proforma_quote_generated', {
      tier: selectedTier,
      scenes: scenes.length,
      has_vat: Boolean(vatId.trim())
    });
    openV10DocumentPrint({
      orderData: buildOrderPayload(),
      tierOverride: selectedTier,
      withInvoice: true,
      paymentOverride: 'proforma'
    });
  };

  const handleDownloadSpecimenLicense = () => {
    trackV8Action('b2b_specimen_license_generated', {
      tier: selectedTier,
      scenes: scenes.length
    });
    openV10DocumentPrint({
      orderData: buildOrderPayload(),
      tierOverride: selectedTier,
      withInvoice: false,
      paymentOverride: 'proforma'
    });
  };

  return (
    <>
      {/* KOMPAKTNA B2B KARTICA KOJA SE UBACUJE U MIX FIOKU ILI PITCH STRANICU — ODMAH OBJAŠNJAVA KUPCU ČEMU SLUŽI */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0C192E] via-[#10223F] to-[#0C192E] border border-sky-400/45 p-4 shadow-[0_12px_35px_rgba(0,0,0,0.5)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-left">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-cyan-300">
              <Building2 size={13} className="text-sky-400" /> Need CFO, Accounting or Legal Approval First?
            </div>
            <p className="text-xs text-sky-100/85 mt-1 leading-relaxed">
              Generate an instant <strong className="text-white">Official B2B Pro-Forma Quote (PDF)</strong> with your company VAT/Tax ID + a <strong className="text-[#F3E5AB]">Specimen EULA License</strong> to get internal budget sign-off before paying.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab('guide');
                setIsOpen(true);
              }}
              className="px-3 py-2.5 rounded-xl bg-[#091324] hover:bg-sky-500/20 text-cyan-200 border border-sky-400/40 text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
              title="Read step-by-step guide on how corporate invoicing & legal review works"
            >
              <Info size={13} />
              <span>How It Works</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('generator');
                setIsOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-400 hover:brightness-110 text-slate-950 font-black text-[10px] sm:text-[11px] uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_20px_rgba(56,189,248,0.35)] transition cursor-pointer"
            >
              <FileText size={14} strokeWidth={2.6} />
              <span>Get B2B Quote PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* MODAL SA DVA TABA: 1. JASNO OBJAŠNJENJE ZA KUPCA ("HOW IT WORKS") | 2. PDF GENERATOR */}
      {isOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999999] bg-[#040812]/88 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 font-sans"
            onClick={() => setIsOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-[2rem] bg-gradient-to-b from-[#0D1B33] via-[#091324] to-[#060C18] border-2 border-sky-400/55 shadow-[0_30px_95px_rgba(0,0,0,0.95)] overflow-hidden text-white"
            >
              <div className="h-1.5 w-full bg-gradient-to-r from-sky-400 via-cyan-300 to-[#C5A059]" />

              {/* ZAGLAVLJE MODALA + PREKIDAČ IZMEĐU OBJAŠNJENJA I GENERATORA */}
              <div className="px-6 sm:px-8 pt-6 pb-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-300/40 text-cyan-200 text-[10px] font-black uppercase tracking-[0.2em]">
                    <Landmark size={12} /> Corporate Procurement &amp; Legal Desk
                  </span>
                  <h3 className="text-lg sm:text-2xl font-black uppercase tracking-tight text-white mt-2">
                    B2B Pro-Forma Quote &amp; License Preview
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="self-end sm:self-auto p-2.5 rounded-full bg-[#122444] hover:bg-sky-400 text-sky-200 hover:text-slate-950 border border-sky-400/40 transition cursor-pointer"
                >
                  <X size={18} strokeWidth={2.6} />
                </button>
              </div>

              {/* TABOVI UNUTAR MODALA */}
              <div className="px-6 sm:px-8 pt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('guide')}
                  className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider border flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    activeTab === 'guide'
                      ? 'bg-sky-400 text-slate-950 border-white shadow-md'
                      : 'bg-[#0B1528] text-sky-200 border-sky-400/30 hover:border-sky-300'
                  }`}
                >
                  <Info size={14} /> 1. How It Works (Buyer Guide)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('generator')}
                  className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider border flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    activeTab === 'generator'
                      ? 'bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] text-[#0B0E14] border-[#F3E5AB] shadow-md'
                      : 'bg-[#0B1528] text-[#F3E5AB] border-[#C5A059]/40 hover:border-[#F3E5AB]'
                  }`}
                >
                  <FileCheck2 size={14} /> 2. Generate Your Company PDF
                </button>
              </div>

              {/* SADRŽAJ TABA 1: DETALJNO I JASNO OBJAŠNJENJE ZA KUPCA */}
              {activeTab === 'guide' ? (
                <div className="px-6 sm:px-8 py-6 space-y-4 max-h-[68vh] overflow-y-auto text-left">
                  <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed">
                    We understand that agencies, architectural studios, and enterprise teams often cannot swipe a card without internal <strong className="text-white">accounting</strong> and <strong className="text-white">legal</strong> sign-off. Here is how this tool streamlines your approval in 60 seconds:
                  </p>

                  <div className="space-y-3">
                    <div className="rounded-2xl bg-[#071122] border border-sky-400/25 p-4 flex items-start gap-3.5">
                      <span className="w-7 h-7 rounded-xl bg-sky-500/20 border border-sky-400/50 text-cyan-200 font-black text-xs flex items-center justify-center shrink-0">
                        1
                      </span>
                      <div>
                        <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-cyan-300">
                          For Finance &amp; CFOs — Official Pro-Forma Invoice
                        </h4>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                          Enter your legal company name, address/country, and VAT or Tax ID. The system generates an itemized PDF quote listing every selected 150MP scene and exact USD total (<strong className="text-white">${priceStandard} Standard</strong> or <strong className="text-[#F3E5AB]">${priceEnterprise} Global Enterprise</strong>) so procurement can approve the expense or pay via Wire / Payoneer / Card.
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#071122] border border-amber-400/25 p-4 flex items-start gap-3.5">
                      <span className="w-7 h-7 rounded-xl bg-amber-500/20 border border-amber-400/50 text-[#F3E5AB] font-black text-xs flex items-center justify-center shrink-0">
                        2
                      </span>
                      <div>
                        <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#F3E5AB] flex items-center gap-1.5">
                          <Scale size={14} /> For Legal Teams — Watermarked Specimen License
                        </h4>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                          Need legal review before purchasing? Download the exact 4-clause <strong className="text-white">Commercial Rights &amp; IP-Clean Agreement</strong> (marked <em>SPECIMEN</em> until settled) confirming zero third-party logos, perpetual worldwide rights, and full print/OOH clearance.
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-emerald-950/25 border border-emerald-400/35 p-4 flex items-start gap-3.5">
                      <span className="w-7 h-7 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-black text-xs flex items-center justify-center shrink-0">
                        3
                      </span>
                      <div>
                        <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                          <ShieldCheck size={15} /> Instant Activation Upon Settlement
                        </h4>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                          Once approved, complete payment via our Security Checkout (Card, PayPal, Crypto, or Payoneer B2B Wire). Your watermark-free <strong className="text-white">PAID Tax Invoice + Active License Certificate</strong> and 150MP Master ZIPs unlock automatically.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setActiveTab('generator')}
                      className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] text-[#0B0E14] font-black text-xs uppercase tracking-widest flex items-center gap-2 cursor-pointer shadow-lg"
                    >
                      <span>Proceed to Generate Company PDF</span>
                      <ArrowRight size={15} strokeWidth={2.8} />
                    </button>
                  </div>
                </div>
              ) : (
                /* SADRŽAJ TABA 2: UNOS PODATAKA FIRME I 1-KLIK PREUZIMANJE PDF DOKUMENATA */
                <div className="px-6 sm:px-8 py-6 space-y-4 max-h-[68vh] overflow-y-auto text-left">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-sky-200 mb-1">
                        Company / Agency Legal Name *
                      </label>
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. Sterling Architecture Partners LLC"
                        className="w-full bg-[#060D1A] border border-sky-400/35 focus:border-[#F3E5AB] rounded-xl px-3.5 py-2.5 text-xs font-bold text-white outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-sky-200 mb-1">
                        VAT / Tax ID / EIN (Optional)
                      </label>
                      <input
                        type="text"
                        value={vatId}
                        onChange={(e) => setVatId(e.target.value)}
                        placeholder="e.g. GB123456789 or EIN 98-1234567"
                        className="w-full bg-[#060D1A] border border-sky-400/35 focus:border-[#F3E5AB] rounded-xl px-3.5 py-2.5 text-xs font-bold text-white outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-sky-200 mb-1">
                        Attention / Contact Person
                      </label>
                      <input
                        type="text"
                        value={contactPerson}
                        onChange={(e) => setContactPerson(e.target.value)}
                        placeholder="e.g. Marcus Vance, Creative Director"
                        className="w-full bg-[#060D1A] border border-sky-400/35 focus:border-[#F3E5AB] rounded-xl px-3.5 py-2.5 text-xs font-bold text-white outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-black uppercase tracking-widest text-sky-200 mb-1">
                          Billing Email
                        </label>
                        <input
                          type="email"
                          value={clientEmail}
                          onChange={(e) => setClientEmail(e.target.value)}
                          placeholder="ap@company.com"
                          className="w-full bg-[#060D1A] border border-sky-400/35 focus:border-[#F3E5AB] rounded-xl px-3 py-2.5 text-xs font-bold text-white outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black uppercase tracking-widest text-sky-200 mb-1">
                          Country
                        </label>
                        <input
                          type="text"
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                          placeholder="USA / UK / UAE"
                          className="w-full bg-[#060D1A] border border-sky-400/35 focus:border-[#F3E5AB] rounded-xl px-3 py-2.5 text-xs font-bold text-white outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* IZBOR LICENCE SA JASNOM RAZLIKOM ZA KUPCA */}
                  <div>
                    <span className="block text-[10px] font-black uppercase tracking-widest text-[#F3E5AB] mb-2">
                      Select License Scope For Quote:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedTier('standard')}
                        className={`p-3.5 rounded-xl border-2 text-left transition cursor-pointer ${
                          selectedTier === 'standard'
                            ? 'bg-sky-500/15 border-sky-400 shadow-md'
                            : 'bg-[#070E1B] border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black uppercase text-white">Standard Commercial</span>
                          <span className="text-sm font-black text-sky-300">${priceStandard}</span>
                        </div>
                        <p className="text-[11px] text-slate-300 mt-1">
                          1 Client / 1 Brand Project • Web, UI &amp; Print up to 5,000 copies (up to 3 seats).
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedTier('enterprise')}
                        className={`p-3.5 rounded-xl border-2 text-left transition cursor-pointer ${
                          selectedTier === 'enterprise'
                            ? 'bg-amber-500/15 border-[#F3E5AB] shadow-md'
                            : 'bg-[#070E1B] border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black uppercase text-[#F3E5AB] flex items-center gap-1">
                            <Sparkles size={12} /> Global Enterprise
                          </span>
                          <span className="text-sm font-black text-[#F3E5AB]">${priceEnterprise}</span>
                        </div>
                        <p className="text-[11px] text-slate-300 mt-1">
                          Unlimited Clients, Unlimited OOH Billboards, Print, Broadcast TV &amp; Unlimited Team Seats.
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* DUGMAD ZA PREUZIMANJE PDF-A */}
                  <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handleDownloadSpecimenLicense}
                      className="px-4 py-3.5 rounded-xl bg-[#0E1C36] hover:bg-[#162B52] text-sky-200 border border-sky-400/45 text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <FileText size={15} />
                      <span> Specimen License Only (For Legal)</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadProForma}
                      className="flex-1 px-5 py-3.5 rounded-xl bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-400 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(56,189,248,0.45)] transition cursor-pointer"
                    >
                      <CheckCircle2 size={16} strokeWidth={2.6} />
                      <span>Download Pro-Forma Quote + Specimen PDF</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
// KRAJ FAJLA: src/dodatno/V10CorporateQuoteGuideModal.jsx