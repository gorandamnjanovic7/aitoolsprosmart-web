import React, { useEffect, useMemo, useState } from 'react';
import {
  Download, ExternalLink, FileText, Maximize2, ShieldCheck, Trash2, X
} from 'lucide-react';
import {
  dataUrlToBlobUrl,
  dataUrlToUint8,
  formatFileSize,
} from './pdfAttachmentEngine';
import { triggerDownload } from '../shared/vectorPdf';

/**
 * Renders the `ATTACHED OFFICIAL PDF DOCUMENT` live preview & download section
 * in both the Proposal Builder Document (`theme="light"`) and the Live Client Deal Room (`theme="dark"`).
 */
export default function AttachedPdfViewerSection({
  attachedPdf,
  accentColor = '#d9a441',
  theme = 'light',
  canManage = false,
  onRemove,
  onReplace,
  sectionNumber = '05',
}) {
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const pdfDataUrl = attachedPdf?.dataUrl || '';

  const blobUrl = useMemo(() => {
    if (!pdfDataUrl) return '';
    return dataUrlToBlobUrl(pdfDataUrl);
  }, [pdfDataUrl]);

  useEffect(() => {
    return () => {
      if (blobUrl) {
        try {
          URL.revokeObjectURL(blobUrl);
        } catch {
          // ignore
        }
      }
    };
  }, [blobUrl]);

  useEffect(() => {
    if (!fullscreenOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setFullscreenOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreenOpen]);

  if (!attachedPdf || attachedPdf.showOnProposal === false) return null;

  const isDark = theme === 'dark';

  const handleDownloadPdf = () => {
    if (!attachedPdf?.dataUrl) return;
    const bytes = dataUrlToUint8(attachedPdf.dataUrl);
    if (!bytes) return;
    const blob = new Blob([bytes], { type: 'application/pdf' });
    triggerDownload(blob, attachedPdf.name || 'Attached-Official-Document.pdf');
  };

  const handleOpenNewTab = () => {
    if (!blobUrl) return;
    window.open(blobUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <section
        id="v10-attached-pdf-section"
        data-testid="v10-attached-pdf-section"
        className={`rounded-2xl border overflow-hidden ${
          isDark
            ? 'border-white/15 bg-[#0b0f18] shadow-[0_24px_80px_rgba(0,0,0,0.65)]'
            : 'border-slate-200 bg-slate-50 shadow-sm'
        }`}
        style={{ borderTop: `4px solid ${accentColor}` }}
      >
        {/* Header Bar */}
        <div
          className={`px-5 py-4 flex flex-wrap items-center justify-between gap-3 border-b ${
            isDark ? 'border-white/10 bg-white/[0.02]' : 'border-slate-200 bg-white'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-black"
              style={{
                backgroundColor: isDark ? `${accentColor}22` : '#0f172a',
                color: accentColor,
                border: `1px solid ${accentColor}55`,
              }}
            >
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div
                className={`text-[10px] font-black uppercase tracking-[0.22em] ${
                  isDark ? 'text-amber-300' : 'text-slate-500'
                }`}
              >
                {sectionNumber} · ATTACHED OFFICIAL PDF DOCUMENT
              </div>
              <div
                className={`text-sm sm:text-base font-black truncate ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                {attachedPdf.name}
              </div>
              <div
                className={`flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] mt-0.5 ${
                  isDark ? 'text-zinc-400' : 'text-slate-500'
                }`}
              >
                <span className="font-semibold">{attachedPdf.title || 'Official Client Spec / Contract Annex'}</span>
                <span>·</span>
                <span className="font-mono">{formatFileSize(attachedPdf.sizeBytes)}</span>
                <span>·</span>
                <span className="font-mono">
                  {attachedPdf.pageCount || 1} {(attachedPdf.pageCount || 1) === 1 ? 'Page' : 'Pages'}
                </span>
                {attachedPdf.sha256Short && (
                  <>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 font-mono text-emerald-600 dark:text-emerald-400">
                      <ShieldCheck className="w-3 h-3 text-emerald-500" />
                      SHA-256 {attachedPdf.sha256Short}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="print:hidden flex flex-wrap items-center gap-2 shrink-0">
            {blobUrl && (
              <button
                type="button"
                data-testid="v10-open-pdf-fullscreen-btn"
                onClick={() => setFullscreenOpen(true)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors ${
                  isDark
                    ? 'bg-white/10 hover:bg-white/15 border border-white/15 text-white'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
                <span>Open Fullscreen</span>
              </button>
            )}

            {attachedPdf.dataUrl && (
              <button
                type="button"
                data-testid="v10-download-attached-pdf-btn"
                onClick={handleDownloadPdf}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-black text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Download className="w-3.5 h-3.5" />
                <span>⬇ Download Attached PDF</span>
              </button>
            )}

            {canManage && typeof onReplace === 'function' && (
              <button
                type="button"
                onClick={onReplace}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 text-[10.5px] font-bold uppercase tracking-wider cursor-pointer"
              >
                Replace
              </button>
            )}

            {canManage && typeof onRemove === 'function' && (
              <button
                type="button"
                data-testid="v10-remove-attached-pdf-btn"
                onClick={onRemove}
                className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[10.5px] font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove PDF</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Embedded PDF Preview Area */}
        <div className="p-4">
          {blobUrl ? (
            <div
              className={`rounded-xl overflow-hidden border relative isolate ${
                isDark ? 'border-white/15 bg-black/60' : 'border-slate-300 bg-slate-900'
              }`}
            >
              <iframe
                src={`${blobUrl}#toolbar=1&navpanes=0&view=FitH`}
                title={`Live PDF preview of ${attachedPdf.name}`}
                className="w-full h-[460px] block border-0 bg-white"
              />
            </div>
          ) : (
            <div
              className={`rounded-xl border p-5 text-xs space-y-2 ${
                isDark
                  ? 'border-amber-400/30 bg-amber-500/10 text-amber-200'
                  : 'border-amber-300 bg-amber-50 text-amber-900'
              }`}
            >
              <div className="font-black uppercase tracking-wider">
                Official PDF Reference Verified ({attachedPdf.name} · {formatFileSize(attachedPdf.sizeBytes)})
              </div>
              <p className="opacity-85">
                This PDF exceeded the remote URL sync ceiling for instant inline streaming. Ask the issuing agency to share the downloadable .ZIP Proposal Bundle or attach a PDF under 600 KB for cross-device inline preview.
              </p>
              {attachedPdf.extractedText && (
                <div
                  className={`mt-2 p-3 rounded-lg font-mono text-[11px] max-h-40 overflow-y-auto whitespace-pre-wrap ${
                    isDark ? 'bg-black/50 text-zinc-300' : 'bg-white text-slate-700 border border-slate-200'
                  }`}
                >
                  {attachedPdf.extractedText.slice(0, 1200)}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Fullscreen Modal PDF Viewer */}
      {fullscreenOpen && blobUrl && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="v10-pdf-fullscreen-modal"
          className="fixed inset-0 z-[1200] bg-black/90 backdrop-blur-md flex flex-col p-3 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/15">
            <div className="flex items-center gap-2.5 min-w-0">
              <FileText className="w-5 h-5 text-amber-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-sm font-black text-white truncate">{attachedPdf.name}</div>
                <div className="text-[11px] text-zinc-400 font-mono">
                  {formatFileSize(attachedPdf.sizeBytes)} · {attachedPdf.pageCount || 1} Pages · Live Fullscreen PDF Viewer
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleOpenNewTab}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                <span>Open in Tab</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setFullscreenOpen(false)}
                aria-label="Close fullscreen PDF viewer"
                className="p-2 rounded-xl bg-white/10 hover:bg-rose-500/80 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 pt-3 min-h-0">
            <iframe
              src={`${blobUrl}#toolbar=1&view=FitH`}
              title={`Fullscreen PDF preview of ${attachedPdf.name}`}
              className="w-full h-full rounded-xl bg-white border border-white/15"
            />
          </div>
        </div>
      )}
    </>
  );
}
