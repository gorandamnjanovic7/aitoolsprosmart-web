// ============================================================================
// FAJL: src/dodatno/V10IPClearancePreviewModal.jsx
// NAMENA: Pre-Purchase "SPECIMEN" IP-Safe & Legal Clearance Certificate Preview
//         + 1-Click Specimen PDF Download za pravne timove i agencije
// ============================================================================
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { ShieldCheck, X, FileCheck2, CheckCircle2, Award, Scale, Download } from 'lucide-react';
import {
  generateIPClearanceCertificatePdf,
  getLicenseTierDisplayName,
  B2B_CONTACT_EMAIL
} from './V10B2BConversionEngine';

export default function V10IPClearancePreviewModal({
  productName = 'Visionary Factory V10 Commercial Asset Vault',
  licenseTier = 'enterprise',
  assetIds = [],
  compact = false,
  lightTheme = false,
  className = ''
}) {
  const [isOpen, setIsOpen] = useState(false);

  const handleDownloadSpecimen = () => {
    generateIPClearanceCertificatePdf(
      {
        productName,
        licenseTier,
        licenseTierLabel: getLicenseTierDisplayName(licenseTier),
        assetIds
      },
      { isSpecimen: true }
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(true);
        }}
        className={`inline-flex items-center gap-1.5 font-black uppercase tracking-wider transition cursor-pointer ${
          compact ? 'text-[10px] px-2.5 py-1.5 rounded-lg' : 'text-[10.5px] px-3 py-1.5 rounded-xl'
        } ${
          lightTheme
            ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300'
            : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
        } ${className}`}
      >
        <ShieldCheck size={compact ? 12 : 13} className="shrink-0" />
        <span>Preview IP-Safe &amp; Legal Clearance Certificate</span>
      </button>

      {isOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[10000005] bg-[#040812]/90 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 font-sans"
            onClick={() => setIsOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-[2rem] bg-[#FFFCF5] text-slate-900 border-4 border-[#C5A059] shadow-[0_30px_100px_rgba(0,0,0,0.9)] relative"
            >
              {/* Diagonal SPECIMEN Watermark */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden z-10">
                <span className="text-3xl sm:text-5xl font-black uppercase tracking-[0.22em] text-orange-600/15 -rotate-24 select-none whitespace-nowrap border-4 border-orange-600/15 px-6 py-3 rounded-2xl">
                  SPECIMEN — PRE-PURCHASE PREVIEW
                </span>
              </div>

              {/* Header */}
              <div className="bg-[#0B111E] text-white px-6 sm:px-8 py-6 border-b-4 border-[#C5A059] flex items-start justify-between gap-4 relative z-20">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.22em] text-[#C5A059]">
                    <Award size={13} /> Visionary Factory V10 • Commercial IP Compliance Authority
                  </span>
                  <h3 className="text-lg sm:text-2xl font-black uppercase tracking-tight text-white mt-1">
                    IP-Safe &amp; Legal Clearance Certificate
                  </h3>
                  <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 border border-orange-400/60 text-orange-200 text-[10px] font-black uppercase tracking-widest">
                    SPECIMEN — PRE-PURCHASE PREVIEW • OFFICIAL ID (V10-CERT-XXXX) STAMPS ON SETTLEMENT
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-full bg-white/10 hover:bg-[#C5A059] text-white hover:text-[#0B111E] transition cursor-pointer shrink-0"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Certificate Body */}
              <div className="p-6 sm:p-8 space-y-5 relative z-20">
                <div className="rounded-2xl bg-white border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs shadow-sm">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 block">
                      Covered Asset / Package
                    </span>
                    <span className="font-black text-slate-900">{productName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 block">
                      Selected License Scope
                    </span>
                    <span className="font-black text-emerald-700">{getLicenseTierDisplayName(licenseTier)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 block">
                      Licensed Buyer / Company
                    </span>
                    <span className="font-semibold text-slate-600 italic">
                      Auto-stamped with your Legal Name, Email &amp; UTC Timestamp upon payment
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 block">
                      Certificate Verification ID
                    </span>
                    <span className="font-mono font-black text-amber-700">V10-CERT-XXXX (Firestore Verified)</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-[11px] font-black uppercase tracking-widest text-slate-700 flex items-center gap-1.5">
                    <Scale size={14} className="text-[#C5A059]" /> Certified Visual Cleanliness &amp; Legal Warranties
                  </div>

                  {[
                    {
                      title: 'Zero Embedded Text & Zero Watermarks',
                      desc: 'Every 150MP Print Master and 4K UHD scene is verified 100% free of embedded text, captions, watermarks, or promotional overlays, sanitized to clean sRGB ICC with stripped EXIF/AI provenance tags.'
                    },
                    {
                      title: 'Zero Third-Party Logos or Trademarked Brand Markings',
                      desc: 'Strict visual de-branding clearance guarantees zero recognizable third-party logos, protected monograms, or trademarked markings — safe for agency pitches and enterprise global campaigns.'
                    },
                    {
                      title: 'Commercial Advertising & Master Print Clearance (150MP & 4K UHD)',
                      desc: 'Perpetual worldwide rights for paid digital media, commercial websites, UI/UX, luxury packaging, and OOH mega-billboards within your selected license tier with zero recurring royalties.'
                    },
                    {
                      title: 'Clean Commercial Indemnity Scope & Instant Audit Verification',
                      desc: `Every post-purchase certificate is logged immutably in Firestore (v10_clearance_certificates) under a unique V10-CERT-XXXX ID verifiable directly through ${B2B_CONTACT_EMAIL}.`
                    }
                  ].map((item, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-white border border-slate-200 border-l-4 border-l-[#C5A059] flex items-start gap-3">
                      <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-black uppercase text-slate-900">{item.title}</div>
                        <p className="text-[11.5px] text-slate-600 mt-0.5 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="text-[11px] text-slate-600 flex items-center gap-1.5">
                    <FileCheck2 size={14} className="text-emerald-600 shrink-0" />
                    <span>Non-watermarked official PDF unlocks immediately upon completed payment.</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadSpecimen}
                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#0B111E] hover:bg-[#1a253b] text-[#F3E5AB] border border-[#C5A059] font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer shadow-lg shrink-0"
                  >
                    <Download size={14} /> Download Specimen PDF
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
