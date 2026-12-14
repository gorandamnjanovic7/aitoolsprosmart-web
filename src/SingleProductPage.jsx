// POČETAK FAJLA: SingleProductPage.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { createPortal } from 'react-dom'; 
import { Helmet } from 'react-helmet-async';
import { 
  ChevronLeft, Maximize, ChevronRight, HelpCircle, ChevronDown, 
  Loader2, CheckCircle, Zap, Award, X, PlayCircle, DownloadCloud 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// V8 REVEAL COMPONENT
import V8Reveal from './V8Reveal';
import LoginRequiredModal from './LoginRequiredModal';

// FIREBASE
import { db, auth } from './firebase';
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp, collection, addDoc } from 'firebase/firestore'; 

// DATA & GLOBAL
import * as data from './data';
import { v8Toast } from './v8Utils'; 
import mojBaner from './moj-baner.png'; 

const getRibbonStyle = (index) => {
  if (index === 0) return "bg-red-600 shadow-[0_0_15px_rgba(220,38,38,0.7)]";
  const colors = ["bg-blue-600 shadow-[0_0_15px_rgba(37,99,235,0.5)]", "bg-purple-600 shadow-[0_0_15px_rgba(147,51,234,0.5)]", "bg-emerald-600 shadow-[0_0_15px_rgba(16,185,129,0.5)]"];
  return colors[Math.max(0, index - 1) % colors.length];
};

const renderV8Description = (text) => {
  if (!text) return <p className="text-zinc-500 italic">No description available.</p>;
  
  let formattedText = text
    .replace(/🔥/g, '\n🔥')
    .replace(/WHY CHOOSE THIS\?/g, '\nWHY CHOOSE THIS?')
    .replace(/\(THE ROI FINALE\)/g, '(THE ROI FINALE)\n')
    .replace(/THE ARSENAL:/g, '\nTHE ARSENAL:\n')
    .replace(/WEAPONIZED FEATURES FOR DOMINATION/g, '\nWEAPONIZED FEATURES FOR DOMINATION\n'); 
  
  const lines = formattedText.split('\n');
  let isWhiteBoldBlock = false;

  return lines.map((line, index) => {
    const trimmed = line.trim();
    if (!trimmed) { isWhiteBoldBlock = false; return <div key={index} className="h-5"></div>; }
    const isHeading = trimmed === trimmed.toUpperCase() && trimmed.length > 3 && !trimmed.startsWith('🔥') && !trimmed.startsWith('[');
    
    if (isHeading || trimmed.includes('[DESCRIPTION]')) {
        isWhiteBoldBlock = false; 
        return <h3 key={index} className="text-white font-black uppercase tracking-widest text-[18px] md:text-[22px] mt-10 mb-5 border-l-[4px] border-[#FF8C00] pl-4 bg-gradient-to-r from-[#FF8C00]/10 to-transparent py-2">{trimmed.replace('[DESCRIPTION]', 'DESCRIPTION').replace(':', '')}</h3>;
    }
    if (trimmed.startsWith('🔥')) {
        isWhiteBoldBlock = true; 
        return <p key={index} className="text-[#FF8C00] font-black text-[15px] md:text-[18px] leading-relaxed mb-4 mt-8 drop-shadow-[0_0_10px_rgba(255,140,0,0.3)] uppercase tracking-wide">{trimmed}</p>;
    }
    if (trimmed.includes(':') && trimmed.split(':')[0].length < 40 && !trimmed.startsWith('http') && !isWhiteBoldBlock) {
        const parts = trimmed.split(':'); const boldPart = parts[0]; const rest = parts.slice(1).join(':');
        return <p key={index} className="text-zinc-300 text-[14px] md:text-[16px] leading-relaxed mb-4"><strong className="text-white font-black tracking-wide">{boldPart}:</strong>{rest}</p>;
    }
    if (isWhiteBoldBlock) { return <p key={index} className="text-white font-bold text-[14px] md:text-[16px] leading-relaxed mb-4">{trimmed}</p>; }
    return <p key={index} className="text-zinc-300 text-[14px] md:text-[16px] leading-relaxed mb-4">{trimmed}</p>;
  });
};

// 🔥 1. TVOJ ORIGINALNI LIGHTBOX (Izvučen napolje da ne ruši React) 🔥
const FullScreenLightbox = ({ imageUrl, onClose }) => {
    useEffect(() => {
        if (imageUrl) {
            document.body.style.overflow = 'hidden';
            const style = document.createElement('style');
            style.id = 'v8-sleep-protocol';
            style.innerHTML = `
                div[class*="border-[#FF8C00]"][class*="pointer-events-none"] { display: none !important; opacity: 0 !important; }
                body, .fixed, img, div { cursor: default !important; }
                button, button *, .cursor-pointer { cursor: pointer !important; }
            `;
            document.head.appendChild(style);
        } else {
            document.body.style.overflow = '';
            document.getElementById('v8-sleep-protocol')?.remove();
        }
        return () => { document.body.style.overflow = ''; document.getElementById('v8-sleep-protocol')?.remove(); };
    }, [imageUrl]);

    if (!imageUrl) return null;
    return createPortal(
        <div className="fixed inset-0 z-[999999] bg-[#0f172a]/95 flex items-center justify-center p-4" onClick={onClose}>
            <button type="button" onClick={(e) => { e.stopPropagation(); onClose(); }} className="absolute top-6 right-6 md:top-10 md:right-10 bg-[#FF8C00] text-white p-4 rounded-full hover:bg-[#e67e00] transition-all z-[1000000] shadow-[0_0_20px_rgba(255,140,0,0.5)] border-none"><X size={32} strokeWidth={3} /></button>
            <img src={imageUrl} alt="Full Screen Preview" className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-[0_0_80px_rgba(255,140,0,0.4)] border border-[#FF8C00]/30 relative z-[999999]" onClick={(e) => e.stopPropagation()} />
        </div>, document.body
    );
};

// 🔥 2. NOVI V8 CHECKOUT MODAL (Izvučen napolje kao na EnhancerPromo, 100% stabilan) 🔥
const V8ProductCheckoutModal = ({ data, onClose }) => {
  useEffect(() => {
    if (data) document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [data]);

  if (!data) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999999] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}>
      <div className="bg-[#0a0a0a] border border-orange-500/40 rounded-[2.5rem] max-w-md w-full relative text-zinc-100 font-sans shadow-[0_0_60px_rgba(234,88,12,0.15)] overflow-hidden">
        <button onClick={onClose} className="absolute top-5 right-5 bg-white/5 p-2 rounded-full text-zinc-400 hover:text-orange-500 hover:bg-orange-500/10 transition-all z-10"><X size={20} strokeWidth={3} /></button>
        <div className="p-10 flex flex-col items-center">
          <h3 className="text-[18px] font-black uppercase tracking-widest mb-2 text-orange-500 flex items-center gap-3"><DownloadCloud className="w-5 h-5" /> Digital Asset Checkout</h3>
          <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-6 text-center">Package: {data.tip}</p>
          
          <div className="w-full bg-[#050505] border border-white/10 rounded-2xl p-6 space-y-4 text-[13px] font-mono shadow-inner mb-8">
            <div className="flex justify-between border-b border-white/5 pb-3"><span className="text-zinc-500 uppercase">Provider:</span><span className="font-bold text-white text-right">V8 Digital Vault</span></div>
            <div className="flex justify-between border-b border-white/5 pb-3"><span className="text-zinc-500 uppercase">Support:</span><span className="font-bold text-white text-[11px] md:text-[13px]">aitoolsprosmart@gmail.com</span></div>
            <div className="flex justify-between pt-2"><span className="text-zinc-500 uppercase">Total (One-Time):</span><span className="font-black text-orange-500 text-[18px] drop-shadow-[0_0_8px_rgba(234,88,12,0.5)]">${data.cena}</span></div>
          </div>
          
          <div className="w-full bg-[#050505] border border-orange-500/30 rounded-2xl p-5 text-center shadow-[0_0_20px_rgba(234,88,12,0.15)] group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-orange-500/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
            <p className="text-[11px] md:text-[12px] text-zinc-400 font-black uppercase tracking-widest mb-4">Please contact us to complete your one-time purchase:</p>
            <a href="mailto:aitoolsprosmart@gmail.com" className="flex items-center justify-center gap-2 w-full bg-white/5 border border-white/10 hover:border-orange-500/50 hover:bg-orange-500/10 text-orange-400 py-3 rounded-xl font-black text-[12px] md:text-[14px] tracking-widest transition-all cursor-pointer shadow-inner">
              📧 Request Checkout Link
            </a>
            <span className="block mt-5 text-[10px] text-zinc-500 uppercase font-black tracking-widest">System unlocks your download automatically! 🚀</span>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};


// POČETAK GLAVNE KOMPONENTE
export default function SingleProductPage({ apps = [] }) {
  const { id } = useParams(); 
  const app = apps.find(a => a.id === id); 
  const [activeMedia, setActiveMedia] = useState(0); 
  const [fullScreenImage, setFullScreenImage] = useState(null); 
  const [wireModalData, setWireModalData] = useState(null); 
  const [loginRequiredData, setLoginRequiredData] = useState({
    isOpen: false,
    tip: '',
    cena: 0
  }); 
  const [hasAccess, setHasAccess] = useState(false); 
  const [isCheckingAccess, setIsCheckingAccess] = useState(true);
  const navigate = useNavigate(); 
  const mainVideoRef = useRef(null);
  
  useEffect(() => { window.scrollTo(0, 0); }, [id]);

  useEffect(() => {
    if (!app) return;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const email = user.email ? user.email.toLowerCase() : "";
        if (email === "damnjanovicgoran7@gmail.com" || email === "aitoolsprosmart@gmail.com" || email === "info@aitoolsprosmart.com") { 
          setHasAccess(true); 
        } else {
          try {
            const docRef = doc(db, "vip_users", email);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists() && docSnap.data().unlockedApps) {
              const unlocked = docSnap.data().unlockedApps;
              setHasAccess(unlocked.includes(app.id) || unlocked.includes('FULL_ACCESS'));
            } else { setHasAccess(false); }
          } catch(e) { setHasAccess(false); }
        }
      } else { setHasAccess(false); }
      setIsCheckingAccess(false);
    });
    return () => unsubscribe();
  }, [app]);
  
  
  if (!app) return <div className="min-h-screen bg-[#050505] flex items-center justify-center text-zinc-500 uppercase text-[10px] tracking-widest">Loading...</div>;
  
  const currentMedia = app.media?.[activeMedia] || { url: data.bannerUrl, type: 'image' }; 
  const isVideo = currentMedia?.type === 'video' || currentMedia?.url?.match(/\.(mp4|webm|ogg|mov)$/i); 
  const parts = (app.whopLink || "").split("[SPLIT]");
  const mainLink = parts[0] || ""; 
  const ribbonClass = getRibbonStyle([...apps].sort((a, b) => Number(b.id) - Number(a.id)).findIndex(a => a.id === id));

  const cenaStandard = app.price ? parseFloat(app.price) : 15;
  const cenaPremium = app.priceLifetime ? parseFloat(app.priceLifetime) : 89;
  
  const nastaviKupovinuPosleLogina = async (user, tip, cena) => {
    if (!user || !app) return;

    try {
      await addDoc(collection(db, "v8_kupci"), {
        ime: user.displayName || "Client",
        email: user.email,
        uid: user.uid,
        zeliPaket: tip,
        cenaPaketa: cena,
        vreme: serverTimestamp(),
        isPaid: false
      });

      await setDoc(doc(db, "posetioci", user.uid), { 
        ime: user.displayName || "Client", 
        email: user.email, 
        vremePrijave: serverTimestamp(), 
        zainteresovanZa: tip, 
        identitet: "V8-Client-Global" 
      }, { merge: true });

      const email = user.email ? user.email.toLowerCase() : "";

      if (email === "damnjanovicgoran7@gmail.com" || email === "aitoolsprosmart@gmail.com" || email === "info@aitoolsprosmart.com") {
        setHasAccess(true);
        v8Toast.success("Access already unlocked!");
        return; 
      }

      const docRef = doc(db, "vip_users", email);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists() && docSnap.data().unlockedApps && (docSnap.data().unlockedApps.includes(app.id) || docSnap.data().unlockedApps.includes('FULL_ACCESS'))) {
        setHasAccess(true);
        v8Toast.success("Access already unlocked!");
      } else {
        setWireModalData({ tip, cena });
      }
    } catch (err) {
      console.error("V8 PAYMENT ERROR:", err);
      v8Toast.error(err.message || "Sistem je blokirao kupovinu.");
    }
  };

  const handlePaymentGlobal = async (tip, cena) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const userNow = auth.currentUser;

    if (!userNow) {
      setLoginRequiredData({
        isOpen: true,
        tip,
        cena
      });
      return;
    }

    await nastaviKupovinuPosleLogina(userNow, tip, cena);
  };  
  return (
    <div className="bg-[#050505] pt-32 pb-32 px-6 font-sans text-white text-left relative">
      <Helmet>
        {(() => {
          const name = (typeof app?.name === 'string' && app.name.trim()) || 'Commercial Design Assets';
          const title = name + ' | V8 FACTORY';
          const description = [app?.description, app?.headline]
            .find(value => typeof value === 'string' && value.trim())
            ?.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180)
            || 'Explore ' + name + ' and review product details and licensing options from Visionary Factory V10.';
          const origin = 'https://aitoolsprosmart.com';
          const key = id ?? app?.id;
          const url = key != null && String(key).trim() ? origin + '/app/' + encodeURIComponent(String(key)) : origin + '/';
          const fallback = origin + '/og-cover-v10.jpg';
          const media = Array.isArray(app?.media) ? app.media : [];
          let preview = fallback;
          for (const item of media) {
            if (item?.type === 'video' || typeof item?.url !== 'string' || !item.url.trim()) continue;
            try {
              const candidate = new URL(item.url.trim(), origin);
              if (candidate.origin !== origin || candidate.username || candidate.password ||
                  candidate.pathname === '/' || /\.(mp4|webm|ogg|mov|m4v)$/i.test(candidate.pathname)) continue;
              preview = candidate.href;
              break;
            } catch {
              continue;
            }
          }
          return [
            <title key="title">{title}</title>,
            <meta key="description" name="description" content={description} />,
            <link key="canonical" rel="canonical" href={url} />,
            <meta key="og:type" property="og:type" content="website" />,
            <meta key="og:site_name" property="og:site_name" content="Visionary Factory V10" />,
            <meta key="og:title" property="og:title" content={title} />,
            <meta key="og:description" property="og:description" content={description} />,
            <meta key="og:url" property="og:url" content={url} />,
            <meta key="og:image" property="og:image" content={preview} />,
            <meta key="og:image:secure_url" property="og:image:secure_url" content={preview} />,
            preview === fallback && <meta key="og:image:type" property="og:image:type" content="image/jpeg" />,
            preview === fallback && <meta key="og:image:width" property="og:image:width" content="1200" />,
            preview === fallback && <meta key="og:image:height" property="og:image:height" content="630" />,
            <meta key="og:image:alt" property="og:image:alt" content={preview === fallback ? 'Visionary Factory V10' : name} />,
            <meta key="twitter:card" name="twitter:card" content="summary_large_image" />,
            <meta key="twitter:title" name="twitter:title" content={title} />,
            <meta key="twitter:description" name="twitter:description" content={description} />,
            <meta key="twitter:image" name="twitter:image" content={preview} />,
          ];
        })()}
      </Helmet>
      
      <div className="max-w-7xl 2xl:max-w-[1480px] mx-auto">
        <button onClick={() => navigate('/')} className="text-zinc-400 hover:text-white flex items-center gap-2 mb-10 uppercase text-[10px] font-black tracking-widest transition-all"><ChevronLeft className="w-4 h-4" /> Go Back</button>
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 xl:gap-12 items-start">
          
          <div className="w-full min-w-0 lg:flex-1">
            <V8Reveal delay={0.1} direction="up">
              {app.type && <div className={`mb-6 px-6 py-2.5 rounded-full inline-block text-white text-[13px] font-black uppercase tracking-[0.2em] shadow-xl ${ribbonClass}`}>{app.type}</div>}
              
              <div className="relative mb-6 aspect-video rounded-2xl sm:rounded-3xl overflow-hidden border border-orange-500/30 bg-black shadow-[0_16px_40px_-16px_rgba(0,0,0,0.45)] group">
                {!isVideo ? <><img src={currentMedia.url} onClick={() => setFullScreenImage(currentMedia.url)} className="w-full h-full object-cover cursor-pointer" alt="" /><button onClick={(e) => { e.stopPropagation(); setFullScreenImage(currentMedia.url); }} className="absolute top-1.5 right-1.5 sm:top-4 sm:right-4 rounded-xl z-20 flex items-center justify-center w-11 h-11 bg-black/60 backdrop-blur-md border border-white/25 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 [@media(any-pointer:coarse)]:!opacity-100 focus-visible:!opacity-100 focus-visible:ring-2 focus-visible:ring-orange-300 transition-colors duration-200 hover:bg-black/80"><Maximize className="w-5 h-5 text-white" /></button></> : <video ref={mainVideoRef} src={currentMedia.url} className="w-full h-full object-cover" controls controlsList="nodownload" autoPlay muted loop playsInline />}
                {app.media?.length > 1 && <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between px-1.5 sm:px-4 pointer-events-none z-20"><button onClick={(e) => {e.stopPropagation(); setActiveMedia((activeMedia - 1 + app.media.length) % app.media.length);}} className="rounded-full text-white pointer-events-auto hover:text-orange-300 flex items-center justify-center w-11 h-11 bg-black/60 backdrop-blur-md border border-white/25 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 [@media(any-pointer:coarse)]:!opacity-100 focus-visible:!opacity-100 focus-visible:ring-2 focus-visible:ring-orange-300 transition-colors duration-200 hover:bg-black/80"><ChevronLeft className="w-8 h-8" /></button><button onClick={(e) => {e.stopPropagation(); setActiveMedia((activeMedia + 1) % app.media.length);}} className="rounded-full text-white pointer-events-auto hover:text-orange-300 flex items-center justify-center w-11 h-11 bg-black/60 backdrop-blur-md border border-white/25 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 [@media(any-pointer:coarse)]:!opacity-100 focus-visible:!opacity-100 focus-visible:ring-2 focus-visible:ring-orange-300 transition-colors duration-200 hover:bg-black/80"><ChevronRight className="w-8 h-8" /></button></div>}
              </div>
              
              <div className="flex gap-4 overflow-x-auto px-1 pt-1 pb-4 custom-scrollbar scroll-smooth">{app.media?.map((m, idx) => <button type="button" key={idx} onClick={() => setActiveMedia(idx)} className={`relative w-28 h-16 flex-shrink-0 rounded-xl overflow-hidden border transition-[border-color,box-shadow,opacity] duration-300 ease-out ${activeMedia === idx ? 'border-orange-400 ring-2 ring-orange-400/30' : 'border-white/15 opacity-70 hover:border-orange-300/60 hover:opacity-100'}`}>{(m.type === 'video' || m.url?.match(/\.(mp4|webm|ogg|mov)$/i)) ? <><video src={`${m.url}#t=0.001`} className="w-full h-full object-cover" controlsList="nodownload" /><div className="absolute inset-0 flex items-center justify-center bg-black/40"><PlayCircle className="w-6 h-6 text-white" /></div></> : <img src={m.url} className="w-full h-full object-cover" />}</button>)}</div>
            </V8Reveal>

            <V8Reveal delay={0.2} direction="up">
              <h1 className="text-2xl sm:text-3xl xl:text-[34px] 2xl:text-4xl break-words font-black uppercase tracking-tight mt-8 mb-4 border-l-[5px] border-orange-500 pl-5 italic leading-tight">{app.name}</h1>
              <div className="flex mb-6"><div className="px-4 py-1.5 rounded-full bg-blue-600 text-white text-[11px] font-black uppercase tracking-[0.2em] shadow-xl">{app.category || 'AI ASSET'}</div></div>
              {app.headline && <p className="text-[18px] md:text-[22px] text-white font-black mb-10 border-l-[5px] border-orange-500 pl-5 italic leading-relaxed">{app.headline}</p>}
            </V8Reveal>
            
            <V8Reveal delay={0.3} direction="up">
              <div className="border-t border-white/5 pt-10 mb-12">
                 <div className="v8-smart-description">
                    {renderV8Description(app.description)}
                 </div>
              </div>
            </V8Reveal>

            <V8Reveal delay={0.4} direction="up">
              <div className="mt-14 border-t border-white/5 pt-12">
                 <details className="group">
                   <summary className="w-full flex items-center justify-between text-left cursor-pointer outline-none list-none [&::-webkit-details-marker]:hidden"><h3 className="text-[20px] md:text-[24px] font-black text-white uppercase tracking-widest border-l-[5px] border-orange-500 pl-5 italic flex items-center gap-4 transition-colors group-hover:text-orange-500 m-0"><HelpCircle className="w-6 h-6 text-orange-500" /> FREQUENTLY ASKED QUESTIONS</h3><ChevronDown className="w-8 h-8 text-zinc-500 group-hover:text-orange-500 transition-transform duration-300 group-open:rotate-180" /></summary>
                   {app.faq && app.faq.length > 0 && app.faq.some(f => f.q && f.a) && <div className="mt-10 space-y-4">{app.faq.filter(f => f.q && f.a).map((item, idx) => (<details key={idx} className="group/faq bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden shadow-inner text-left transition-all"><summary className="w-full p-6 flex justify-between items-center text-left hover:bg-white/[0.04] outline-none cursor-pointer list-none [&::-webkit-details-marker]:hidden"><h4 className="font-bold text-[15px] md:text-[18px] uppercase tracking-wider flex items-center gap-3 transition-colors duration-300 text-zinc-300 group-open/faq:text-orange-500">Q: {item.q}</h4><ChevronDown className="w-5 h-5 shrink-0 text-zinc-500 transition-transform duration-300 group-open/faq:rotate-180" /></summary><div className="p-6 pt-0 text-white font-bold text-[15px] md:text-[18px] leading-relaxed border-t border-white/5 mt-2 pt-5 tracking-wide">A: {item.a}</div></details>))}</div>}
                 </details>
              </div>
            </V8Reveal>
          </div>

          <div className="w-full lg:w-[38%] xl:w-[36%] lg:shrink-0 lg:sticky lg:top-40">
            <V8Reveal delay={0.2} direction="left">
              <div className="bg-[#0a0a0a] border border-white/10 rounded-[2.5rem] p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                <img src={mojBaner} alt="Banner" className="w-full h-40 object-cover rounded-2xl mb-8 border border-white/5" />
                
                {isCheckingAccess ? (
                   <div className="py-10 flex justify-center"><Loader2 className="w-8 h-8 text-orange-500 animate-spin" /></div>
                ) : hasAccess ? (
                  <div className="bg-[#050505] border border-green-500/50 rounded-2xl p-6 shadow-[0_0_30px_rgba(34,197,94,0.15)] text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-green-600 text-white text-[8px] font-black uppercase tracking-widest px-4 py-1.5 rounded-bl-xl z-10 shadow-lg">PREMIUM ACCOUNT</div>
                    <CheckCircle className="w-14 h-14 text-green-500 mx-auto mb-4 animate-bounce" />
                    <h3 className="text-xl font-black uppercase tracking-widest text-white mb-1">Access Granted</h3>
                    <p className="text-zinc-400 text-[10px] uppercase tracking-widest font-bold mb-8">Welcome to your VIP Vault</p>
                    <div className="flex flex-col gap-4">
                      {mainLink ? (
                        <a href={data.formatExternalLink(mainLink)} target="_blank" rel="noreferrer" className="w-full py-5 rounded-xl flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-emerald-500 text-white font-black text-[13px] uppercase tracking-widest hover:scale-105 transition-all shadow-[0_0_20px_rgba(34,197,94,0.4)]">
                          🚀 OPEN ASSET
                        </a>
                      ) : (<div className="text-zinc-500 text-[10px] uppercase font-bold p-3 border border-white/5 rounded-xl">Asset link is not configured</div>)}
                    </div>
                  </div>
                // POČETAK ZAMENE

                ) : (
                  <div
                    onMouseMove={(e) => {
                      const card = e.currentTarget;
                      const rect = card.getBoundingClientRect();
                      const x = e.clientX - rect.left - rect.width / 2;
                      const y = e.clientY - rect.top - rect.height / 2;
                      const tiltX = (y / rect.height) * -15; 
                      const tiltY = (x / rect.width) * 15;
                      card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.02, 1.02, 1.02)`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
                    }}
                    style={{ transition: 'transform 0.1s ease-out' }}
                    className="bg-[#050505] border border-orange-500/40 p-5 rounded-2xl shadow-[0_0_20px_rgba(234,88,12,0.1)] relative overflow-hidden group hover:shadow-[0_0_40px_rgba(234,88,12,0.3)] hover:border-orange-500/80 will-change-transform z-10"
                  >
                    {/* HOLOGRAFSKI SJAJ KOJI PRATI MIŠA */}
                    <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

                    <div className="absolute top-0 right-0 bg-orange-600 text-white text-[8px] font-black uppercase tracking-widest px-4 py-1.5 rounded-bl-xl z-20 shadow-lg">ONE-TIME PURCHASE 🌐</div>
                    <p className="relative z-20 text-[11px] text-zinc-300 font-bold uppercase tracking-widest mb-4 mt-2 flex items-center justify-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.8)]"></span> Secure Digital Checkout</p>
                    
                    <div className="relative z-20 flex flex-wrap justify-center gap-2 mb-6">
                        <span className="bg-white/5 border border-white/10 text-zinc-200 text-[11px] px-2 py-1 rounded uppercase font-black tracking-widest">16:9</span>
                        <span className="bg-white/5 border border-white/10 text-zinc-200 text-[11px] px-2 py-1 rounded uppercase font-black tracking-widest">9:16</span>
                        <span className="bg-white/5 border border-white/10 text-zinc-200 text-[11px] px-2 py-1 rounded uppercase font-black tracking-widest">21:9</span>
                    </div>

                    <div className="relative z-20 flex flex-col gap-3">
                      <button onClick={(e) => { e.preventDefault(); handlePaymentGlobal(`Standard Download - ${app.name}`, cenaStandard); }} className="w-full py-4 rounded-xl flex items-center justify-between px-5 bg-white/5 border border-white/10 hover:border-orange-500/50 hover:bg-orange-500/10 text-white font-black text-[11px] md:text-[12px] uppercase tracking-widest transition-all"><span className="flex items-center gap-2"><DownloadCloud className="w-4 h-4 text-orange-500" /> Standard Download</span><span className="text-orange-400">${cenaStandard}</span></button>
                      <button onClick={(e) => { e.preventDefault(); handlePaymentGlobal(`Premium Bundle - ${app.name}`, cenaPremium); }} className="w-full py-4 rounded-xl flex items-center justify-between px-5 bg-gradient-to-r from-orange-600/20 to-amber-600/20 border border-orange-500/40 hover:from-orange-600 hover:to-amber-600 text-white font-black text-[11px] md:text-[12px] uppercase tracking-widest transition-all shadow-[0_0_15px_rgba(234,88,12,0.2)] hover:shadow-[0_0_25px_rgba(234,88,12,0.6)]"><span className="flex items-center gap-2"><Award className="w-4 h-4 text-amber-400" /> Premium Bundle</span><span className="text-white drop-shadow-md">${cenaPremium}</span></button>
                    </div>
                    <p className="relative z-20 text-[11px] text-zinc-300 uppercase tracking-widest mt-6 text-center leading-relaxed font-bold px-2">After checkout, the system will automatically unlock your instant digital download access here.</p>
                  </div>
                )}
              </div>
            </V8Reveal>
          </div>
        </div>
      </div>

      {/* LOGIN MODAL PRE KUPOVINE */}
      <LoginRequiredModal
        isOpen={loginRequiredData.isOpen}
        onClose={() => setLoginRequiredData({ isOpen: false, tip: '', cena: 0 })}
        packageName={loginRequiredData.tip}
        price={loginRequiredData.cena}
        onLoginSuccess={async (user) => {
          const pendingTip = loginRequiredData.tip;
          const pendingCena = loginRequiredData.cena;
          setLoginRequiredData({ isOpen: false, tip: '', cena: 0 });
          await nastaviKupovinuPosleLogina(user, pendingTip, pendingCena);
        }}
      />

      {/* POZIVI ZA NEZAVISNE MODALE KOJI RADE BEZ GREŠKE */}
      <FullScreenLightbox imageUrl={fullScreenImage} onClose={() => setFullScreenImage(null)} />
      <V8ProductCheckoutModal data={wireModalData} onClose={() => setWireModalData(null)} />

    </div>
  );
}
// KRAJ FUNKCIJE: SingleProductPage