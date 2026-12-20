// POČETAK FAJLA: V8ContactWidget.jsx
import React, { useState } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Mail, X, Zap, Copy, Check } from 'lucide-react'; 

const SUPPORT_EMAIL = 'info@aitoolsprosmart.com';

const V8ContactWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    try {
      navigator.clipboard?.writeText(SUPPORT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore clipboard errors */ }
  };

  return (
    // 🔥 KLJUČNA PROMENA: bottom-4 left-4 za mobilni, bottom-6 left-6 za desktop 🔥
    <div className="fixed bottom-4 left-4 md:bottom-6 md:left-6 z-[9999] flex flex-col items-start font-sans">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9, originX: 0, originY: 1 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ duration: 0.3, type: "spring", stiffness: 200 }}
            // Smanjeni padingzi i širina na telefonu
            className="bg-[#0a0a0a]/95 backdrop-blur-xl border border-orange-500/30 p-4 md:p-6 rounded-3xl shadow-[0_0_40px_rgba(234,88,12,0.2)] mb-3 md:mb-4 w-[calc(100vw-2rem)] max-w-[320px] md:w-80 flex flex-col gap-3 md:gap-4"
          >
            <div className="flex justify-between items-center border-b border-orange-500/20 pb-2 md:pb-3">
              <span className="text-white font-black uppercase tracking-widest text-[10px] md:text-[12px] flex items-center gap-2">
                <Zap className="w-3 h-3 md:w-4 md:h-4 text-orange-500" /> V8 DIRECT CONTACT
              </span>
              <button onClick={() => setIsOpen(false)} className="text-zinc-500 hover:text-white transition-colors bg-white/5 p-1 rounded-full cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* EMAIL DUGME */}
            <a 
              href={`mailto:${SUPPORT_EMAIL}?subject=V10%20B2B%20Premium%20Inquiry`} 
              className="bg-blue-600/10 border border-blue-500/30 hover:bg-blue-600 text-white p-3 md:p-4 rounded-xl flex items-center gap-3 md:gap-4 transition-all group"
            >
              <div className="bg-blue-600 p-2 md:p-3 rounded-lg group-hover:bg-white transition-colors shadow-lg">
                <Mail className="w-4 h-4 md:w-5 md:h-5 text-white group-hover:text-blue-600" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] md:text-[13px] font-black uppercase tracking-widest">Email Support</span>
                <span className="text-[9px] md:text-[10px] text-zinc-400 group-hover:text-white/90 truncate max-w-[140px] md:max-w-[175px]">{SUPPORT_EMAIL}</span>
              </div>
            </a>

            {/* VIP PREPORUKA ZA EMAIL + COPY BUTTON */}
            <div className="mt-1 md:mt-2 border-t border-orange-500/20 pt-3 md:pt-4 text-center bg-orange-500/5 rounded-xl p-3 md:p-4 border border-dashed border-orange-500/30">
              <span className="block text-[9px] md:text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-1">
                For the fastest response
              </span>
              <span className="block text-[12px] md:text-[14px] font-black text-orange-500 uppercase tracking-widest drop-shadow-[0_0_8px_rgba(234,88,12,0.8)]">
                Send an Email
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                title="Click to copy email"
                className="w-full mt-2 flex items-center justify-center gap-1.5 text-[9px] md:text-[11px] text-white font-mono bg-black/50 hover:bg-black/80 py-1.5 rounded-lg border border-white/10 hover:border-orange-500/50 px-2 transition cursor-pointer"
              >
                <span className="truncate">{copied ? 'Copied to clipboard!' : SUPPORT_EMAIL}</span>
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> : <Copy className="w-3.5 h-3.5 text-orange-400 shrink-0" />}
              </button>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

      {/* GLAVNO PLIVAJUĆE DUGME - kompaktno 48x48px na mobilnom, original na desktopu */}
      <button
        type="button"
        aria-label={isOpen ? 'Close direct contact menu' : 'Open direct contact menu'}
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 md:w-auto md:h-auto md:p-4 bg-gradient-to-r from-orange-600 to-red-600 rounded-full text-white shadow-[0_0_22px_rgba(234,88,12,0.55)] hover:scale-110 active:scale-95 transition-all flex items-center justify-center group cursor-pointer"
      >
        {isOpen ? <X className="w-5 h-5 md:w-8 md:h-8" /> : <MessageCircle className="w-5 h-5 md:w-8 md:h-8 group-hover:animate-pulse" />}
      </button>
    </div>
  );
};

export default V8ContactWidget;
// KRAJ FAJLA: V8ContactWidget.jsx