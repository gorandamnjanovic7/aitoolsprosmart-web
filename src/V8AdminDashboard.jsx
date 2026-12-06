// POČETAK FAJLA: src/V8AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldAlert, Users, Zap, Image as ImageIcon, CheckCircle, Activity,
  PlayCircle, Loader2, UploadCloud, Trash2, DollarSign, Calendar,
  Layers, Film, Sparkles, Flame, Crown, Rocket,
  Star, Camera, Droplets, Hexagon, Globe, Bitcoin, FileText,
  PieChart, Eye, Clock, Filter, CreditCard, Palette, FileCheck2,
  Link as LinkIcon, Share2, ExternalLink, Copy
} from 'lucide-react';
import { v8Toast } from './v8Utils';

import { db, auth } from './firebase';
import {
  collection, query, onSnapshot, orderBy, doc, serverTimestamp,
  getDoc, setDoc, addDoc, getDocs, deleteDoc, limit
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

import * as data from './data';
import V8PayoneerDashboard from './V8PayoneerDashboard';
import { openV10DocumentPrint, detectOrderLicenseTier } from './dodatno/V10LicenseEngine';

// Kompaktni kontrolni blok za SVAKU porudžbinu: izbor STD/ENT + "Samo Licenca" ili "Faktura + Licenca"
const V10LicenseActionButtons = ({ order }) => {
  const [tier, setTier] = useState(() => detectOrderLicenseTier(order));

  return (
    <div className="flex flex-col items-stretch sm:items-end gap-2 mt-2">
      <div className="inline-flex items-center rounded-lg bg-black border border-white/15 p-0.5 self-start sm:self-end">
        <button
          type="button"
          onClick={() => setTier('standard')}
          className={`px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-wider cursor-pointer transition ${
            tier === 'standard'
              ? 'bg-sky-500 text-black'
              : 'text-zinc-400 hover:text-white'
          }`}
          title="Standard Commercial License (1 Client / 1 Project)"
        >
          Standard Lic.
        </button>
        <button
          type="button"
          onClick={() => setTier('enterprise')}
          className={`px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-wider cursor-pointer transition ${
            tier === 'enterprise'
              ? 'bg-amber-500 text-black'
              : 'text-zinc-400 hover:text-white'
          }`}
          title="Premium Global Enterprise License (Unlimited OOH / Multi-Client)"
        >
          Enterprise Lic.
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => openV10DocumentPrint({ orderData: order, tierOverride: tier, withInvoice: false })}
          className="bg-zinc-900 hover:bg-sky-400 text-sky-300 hover:text-black border border-sky-400/40 px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 transition-all cursor-pointer"
          title="Štampaj / sačuvaj SAMO LICENCU bez fakture"
        >
          <FileText className="w-3.5 h-3.5" /> License Only
        </button>

        <button
          type="button"
          onClick={() => openV10DocumentPrint({ orderData: order, tierOverride: tier, withInvoice: true })}
          className="bg-orange-600 hover:bg-orange-500 text-black px-3.5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 transition-all shadow-[0_0_15px_rgba(234,88,12,0.35)] cursor-pointer"
          title="Štampaj B2B FAKTURU (Strana 1) + PUNU LICENCU (Strana 2)"
        >
          <FileCheck2 className="w-3.5 h-3.5" /> Invoice + License
        </button>
      </div>
    </div>
  );
};

const V8AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('uiux_orders');
  const [sales, setSales] = useState([]);
  const [cryptoReqs, setCryptoReqs] = useState([]);
  const [paypalReqs, setPaypalReqs] = useState([]);
  const [payoneerReqs, setPayoneerReqs] = useState([]);
  const [paypalSubs, setPaypalSubs] = useState([]);

  // Nove V10 B2B kolekcije: Custom 20-Scene Mix manifesti + Client Pitch linkovi
  const [mixLeads, setMixLeads] = useState([]);
  const [pitchDecks, setPitchDecks] = useState([]);

  const [analyticsData, setAnalyticsData] = useState([]);
  const [selectedAnalyticsFilter, setSelectedAnalyticsFilter] = useState('ALL');
  const [isAuthChecking, setIsAuthChecking] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        const email = user.email.toLowerCase();
        if (
          email === 'damnjanovicgoran7@gmail.com' ||
          email === 'aitoolsprosmart@gmail.com' ||
          email === 'info@aitoolsprosmart.com'
        ) {
          setIsAuthChecking(false);
        } else {
          window.location.href = '/';
        }
      } else {
        window.location.href = '/';
      }
    });
    return () => unsubscribe();
  }, []);

  const [srTitle, setSrTitle] = useState('');
  const [srCategory, setSrCategory] = useState('UNDERWATER MARINE LIFE');
  const [srFormat, setSrFormat] = useState('16:9');
  const [srType, setSrType] = useState('video');
  const [isSrUploading, setIsSrUploading] = useState(false);

  const [catName, setCatName] = useState('');
  const [catColor, setCatColor] = useState('pink');
  const [catIcon, setCatIcon] = useState('Sparkles');
  const [img169, setImg169] = useState(0);
  const [img916, setImg916] = useState(0);
  const [vid169, setVid169] = useState(0);
  const [vid916, setVid916] = useState(0);
  const [isCatSaving, setIsCatSaving] = useState(false);

  const iconChoices = [
    { name: 'Sparkles', icon: <Sparkles size={20} /> },
    { name: 'Flame', icon: <Flame size={20} /> },
    { name: 'Zap', icon: <Zap size={20} /> },
    { name: 'Crown', icon: <Crown size={20} /> },
    { name: 'Rocket', icon: <Rocket size={20} /> },
    { name: 'Star', icon: <Star size={20} /> },
    { name: 'Camera', icon: <Camera size={20} /> },
    { name: 'Droplets', icon: <Droplets size={20} /> },
    { name: 'Hexagon', icon: <Hexagon size={20} /> },
    { name: 'Globe', icon: <Globe size={20} /> }
  ];

  const colorChoices = [
    { value: 'pink', label: 'Neon Pink', class: 'bg-pink-500' },
    { value: 'orange', label: 'V8 Orange', class: 'bg-orange-500' },
    { value: 'cyan', label: 'Ice Cyan', class: 'bg-cyan-500' },
    { value: 'emerald', label: 'Emerald Green', class: 'bg-emerald-500' },
    { value: 'fuchsia', label: 'Cyber Purple', class: 'bg-fuchsia-500' },
    { value: 'red', label: 'Blood Red', class: 'bg-red-600' },
    { value: 'yellow', label: 'Gold Amber', class: 'bg-yellow-400' }
  ];

  const handleNukePayoneer = async () => {
    if (!window.confirm('🚨 UPOZORENJE: Da li si siguran da želiš da izbrišeš sve B2B (Payoneer) zahteve iz baze, osim jednog?')) return;
    try {
      const querySnapshot = await getDocs(query(collection(db, 'v8_payoneer_requests')));
      if (querySnapshot.docs.length <= 1) return alert('Imaš samo 1 ili 0 zahteva u bazi.');
      const docsToDelete = querySnapshot.docs.slice(1);
      for (const d of docsToDelete) await deleteDoc(doc(db, 'v8_payoneer_requests', d.id));
      alert(`🔥 Obrisano ${docsToDelete.length} starih zahteva!`);
    } catch (error) {
      alert('Greška pri brisanju: ' + error.message);
    }
  };

  const handleNukeCrypto = async () => {
    if (!window.confirm('🚨 UPOZORENJE: Da li si siguran da želiš da izbrišeš sve KRIPTO zahteve iz baze, osim jednog?')) return;
    try {
      const querySnapshot = await getDocs(query(collection(db, 'v8_crypto_requests')));
      if (querySnapshot.docs.length <= 1) return alert('Imaš samo 1 ili 0 zahteva u bazi.');
      const docsToDelete = querySnapshot.docs.slice(1);
      for (const d of docsToDelete) await deleteDoc(doc(db, 'v8_crypto_requests', d.id));
      alert(`🔥 Obrisano ${docsToDelete.length} kripto zahteva!`);
    } catch (error) {
      alert('Greška pri brisanju: ' + error.message);
    }
  };

  const handleNukePayPalAndCard = async () => {
    if (!window.confirm('🚨 UPOZORENJE: Da li si siguran da želiš da izbrišeš sve PAYPAL I KARTIČNE zahteve, osim jednog?')) return;
    try {
      const querySnapshot = await getDocs(query(collection(db, 'v8_paypal_requests')));
      if (querySnapshot.docs.length <= 1) return alert('Imaš samo 1 ili 0 zahteva u bazi.');
      const docsToDelete = querySnapshot.docs.slice(1);
      for (const d of docsToDelete) await deleteDoc(doc(db, 'v8_paypal_requests', d.id));
      alert(`🔥 Obrisano ${docsToDelete.length} PayPal/Card zahteva!`);
    } catch (error) {
      alert('Greška pri brisanju: ' + error.message);
    }
  };

  const handleNukeAnalytics = async () => {
    if (!window.confirm('🚨 Da li si siguran da želiš da izbrišeš CELOKUPNU ANALITIKU?')) return;
    try {
      const querySnapshot = await getDocs(query(collection(db, 'analytics')));
      if (querySnapshot.empty) return v8Toast?.error('Baza analitike je već prazna.');
      for (const d of querySnapshot.docs) await deleteDoc(doc(db, 'analytics', d.id));
      v8Toast?.success(`🔥 Obrisano ${querySnapshot.docs.length} zapisa.`);
    } catch (error) {
      alert('Greška pri brisanju analitike: ' + error.message);
    }
  };

  const handleNukeAllOrders = async () => {
    if (!window.confirm('🚨 BURN IT ALL: Spali sve transakcije iz SVIH blagajni osim po jednog primera?')) return;
    try {
      let totalDeleted = 0;
      for (const colName of ['v8_payoneer_requests', 'v8_crypto_requests', 'v8_paypal_requests']) {
        const snap = await getDocs(query(collection(db, colName)));
        if (snap.docs.length > 1) {
          for (const d of snap.docs.slice(1)) {
            await deleteDoc(doc(db, colName, d.id));
            totalDeleted++;
          }
        }
      }
      v8Toast ? v8Toast.success(`🔥 Spaljeno ${totalDeleted} starih zahteva!`) : alert(`Spaljeno ${totalDeleted}!`);
    } catch (error) {
      alert('Greška pri brisanju: ' + error.message);
    }
  };

  const simulateDirectPurchase = async () => {
    try {
      await addDoc(collection(db, 'v8_kupci'), {
        ime: 'V8 VIP Client',
        email: 'boss@visionary.com',
        zeliPaket: 'V10 ENTERPRISE MASTERWORK',
        cenaPaketa: 399 * 117,
        vreme: serverTimestamp(),
        isPaid: true
      });
      v8Toast?.success('TEST SIGNAL: Purchase injected!');
    } catch {
      v8Toast?.error('Database injection failed!');
    }
  };

  const [promoVideo, setPromoVideo] = useState('');
  const [promoImagesArray, setPromoImagesArray] = useState([]);
  const [isUploadingPromo, setIsUploadingPromo] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'v8_kupci'), orderBy('vreme', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setSales(list.filter((z) => z.isPaid));
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubCrypto = onSnapshot(query(collection(db, 'v8_crypto_requests'), orderBy('requestDate', 'desc')), (s) =>
      setCryptoReqs(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    const unsubPaypal = onSnapshot(query(collection(db, 'v8_paypal_requests'), orderBy('requestDate', 'desc')), (s) =>
      setPaypalReqs(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    const unsubPayoneer = onSnapshot(query(collection(db, 'v8_payoneer_requests'), orderBy('requestDate', 'desc')), (s) =>
      setPayoneerReqs(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    const unsubSubs = onSnapshot(query(collection(db, 'v8_paypal_subscriptions'), orderBy('createdAt', 'desc')), (s) =>
      setPaypalSubs(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    const unsubMix = onSnapshot(query(collection(db, 'v8_b2b_sample_leads'), orderBy('createdAt', 'desc'), limit(100)), (s) =>
      setMixLeads(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    const unsubPitch = onSnapshot(query(collection(db, 'v8_client_pitch_decks'), orderBy('createdAt', 'desc'), limit(100)), (s) =>
      setPitchDecks(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );

    return () => {
      unsubCrypto();
      unsubPaypal();
      unsubPayoneer();
      unsubSubs();
      unsubMix();
      unsubPitch();
    };
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'analytics'), orderBy('timestamp', 'desc'), limit(200));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setAnalyticsData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const promoSnap = await getDoc(doc(db, 'v8_settings', 'promo10x'));
        if (promoSnap.exists()) {
          setPromoVideo(promoSnap.data().videoUrl || '');
          setPromoImagesArray(promoSnap.data().images || []);
        }
      } catch (err) {
        console.error('Database fetch error', err);
      }
    };
    fetchData();
  }, []);

  const handleUploadPromoImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsUploadingPromo(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', data.CLOUDINARY_UPLOAD_PRESET);
    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${data.CLOUDINARY_CLOUD_NAME}/upload`, { method: 'POST', body: fd });
      const resData = await res.json();
      const newImagesArray = [...promoImagesArray, resData.secure_url];
      setPromoImagesArray(newImagesArray);
      await setDoc(doc(db, 'v8_settings', 'promo10x'), { images: newImagesArray }, { merge: true });
      v8Toast?.success('Image added to 10X Strip!');
    } catch {
      v8Toast?.error('Upload failed!');
    } finally {
      setIsUploadingPromo(false);
    }
  };

  const handleDeletePromoImage = async (urlToDelete) => {
    if (window.confirm('Delete this image?')) {
      const newImagesArray = promoImagesArray.filter((url) => url !== urlToDelete);
      setPromoImagesArray(newImagesArray);
      await setDoc(doc(db, 'v8_settings', 'promo10x'), { images: newImagesArray }, { merge: true });
      v8Toast?.success('Image removed.');
    }
  };

  const handleSavePromoConfig = async () => {
    try {
      await setDoc(doc(db, 'v8_settings', 'promo10x'), { videoUrl: promoVideo, images: promoImagesArray }, { merge: true });
      v8Toast?.success('Ad Config Deployed!');
    } catch {
      v8Toast?.error('Database save error.');
    }
  };

  const handleShowroomUpload = async (e) => {
    e.preventDefault();
    const fileInput = document.getElementById('srFileInput');
    const file = fileInput.files[0];
    if (!file || !srTitle) return v8Toast?.error('Unesi naslov i izaberi fajl!');

    setIsSrUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', data.CLOUDINARY_UPLOAD_PRESET);

    try {
      const resourceType = srType === 'video' ? 'video' : 'image';
      const res = await fetch(`https://api.cloudinary.com/v1_1/${data.CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`, { method: 'POST', body: fd });
      const resData = await res.json();
      if (resData.error) throw new Error(resData.error.message);

      await addDoc(collection(db, 'v8_showroom_baza'), {
        title: srTitle,
        category: srCategory,
        format: srFormat,
        type: srType,
        url: resData.secure_url,
        createdAt: serverTimestamp()
      });

      v8Toast?.success('USPEŠNO DODATO U SHOWROOM!');
      setSrTitle('');
      fileInput.value = '';
    } catch (err) {
      console.error(err);
      v8Toast?.error('Greška pri uploadu!');
    } finally {
      setIsSrUploading(false);
    }
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return v8Toast?.error('Moraš uneti naziv kategorije!');
    setIsCatSaving(true);
    try {
      await addDoc(collection(db, 'v8_showroom_kategorije'), {
        name: catName.toUpperCase(),
        color: catColor,
        icon: catIcon,
        placeholders: { image169: img169, image916: img916, video169: vid169, video916: vid916 },
        createdAt: serverTimestamp()
      });
      v8Toast?.success('V8 DUGME KREIRANO!');
      setCatName('');
      setImg169(0); setImg916(0); setVid169(0); setVid916(0);
    } catch {
      v8Toast?.error('GREŠKA PRI ČUVANJU KATEGORIJE!');
    } finally {
      setIsCatSaving(false);
    }
  };

  const formatTimeExact = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleString('en-GB', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
  };

  const allUiUxOrders = [...payoneerReqs, ...cryptoReqs, ...paypalReqs, ...paypalSubs]
    .filter((req) => req.selectedProjects && req.selectedProjects.length > 0)
    .sort((a, b) => (b.requestDate?.toMillis() || b.createdAt?.toMillis() || 0) - (a.requestDate?.toMillis() || a.createdAt?.toMillis() || 0));

  const customMixManifests = mixLeads.filter((m) => Array.isArray(m.scenes) && m.scenes.length > 0);

  // Jedinstvena baza svih klijenata (za tab Client Database)
  const aggregatedClients = Object.values(
    [...sales, ...payoneerReqs, ...cryptoReqs, ...paypalReqs, ...mixLeads].reduce((acc, item) => {
      const em = (item.email || item.clientEmail || '').trim().toLowerCase();
      if (!em || em.includes('pending_checkout')) return acc;
      if (!acc[em]) {
        acc[em] = {
          email: em,
          name: [item.firstName || item.ime || item.klijent || '', item.lastName || ''].join(' ').trim() || item.company || 'B2B Client',
          country: item.country || '—',
          orders: 0
        };
      }
      acc[em].orders += 1;
      return acc;
    }, {})
  );

  const uniqueRegisteredUsers = Array.from(new Set(analyticsData.filter((d) => d.userEmail).map((d) => d.userEmail)));
  const filteredAnalytics = analyticsData.filter((log) => {
    if (!log.userEmail) return false;
    if (selectedAnalyticsFilter === 'ALL') return true;
    return log.userEmail === selectedAnalyticsFilter;
  });

  if (isAuthChecking) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <ShieldAlert className="w-12 h-12 text-orange-500 animate-pulse" />
          <h2 className="text-orange-500 font-black uppercase tracking-[0.3em] text-sm">Securing V8 Connection...</h2>
        </div>
      </div>
    );
  }

  const paypalOrders = paypalReqs.filter((r) => !r.paymentSource || r.paymentSource.toLowerCase() === 'paypal');
  const cardOrders = paypalReqs.filter((r) => r.paymentSource && r.paymentSource.toLowerCase() !== 'paypal');

  return (
    <div className="min-h-screen bg-[#050505] text-white flex pt-20">
      {/* SIDEBAR */}
      <div className="w-64 bg-[#0a0a0a] border-r border-orange-500/20 flex flex-col fixed h-full z-20 shadow-[10px_0_30px_rgba(234,88,12,0.05)]">
        <div className="p-6 border-b border-white/5 flex items-center gap-3">
          <ShieldAlert className="w-8 h-8 text-orange-500" />
          <div>
            <h2 className="font-black text-[14px] uppercase tracking-widest text-white">V8 MASTER</h2>
            <p className="text-[9px] font-bold text-orange-500 uppercase tracking-widest">Control Room</p>
          </div>
        </div>

        <div className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
          <button
            onClick={() => setActiveTab('uiux_orders')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all ${
              activeTab === 'uiux_orders'
                ? 'bg-orange-600 border border-orange-500 text-black shadow-[0_0_20px_rgba(234,88,12,0.4)]'
                : 'bg-orange-600/10 text-orange-500 hover:bg-orange-600/20 border border-orange-500/30'
            }`}
          >
            <Palette className="w-4 h-4" />
            UI/UX ORDERS
            {allUiUxOrders.length > 0 && (
              <span className={`ml-auto text-[9px] px-2 py-0.5 rounded-full ${activeTab === 'uiux_orders' ? 'bg-black text-orange-500' : 'bg-orange-500 text-black'}`}>
                {allUiUxOrders.length}
              </span>
            )}
          </button>

          {/* 🔥 NOVI TAB: V10 MIX (20 SCENA) & CLIENT PITCH LINKOVI 🔥 */}
          <button
            onClick={() => setActiveTab('mix_pitch_radar')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all mb-3 ${
              activeTab === 'mix_pitch_radar'
                ? 'bg-sky-400 text-black border border-sky-200 shadow-[0_0_20px_rgba(56,189,248,0.4)]'
                : 'bg-sky-500/10 text-sky-300 hover:bg-sky-500/20 border border-sky-400/30'
            }`}
          >
            <Share2 className="w-4 h-4" />
            V10 MIX &amp; PITCH
            {(customMixManifests.length + pitchDecks.length) > 0 && (
              <span className="ml-auto bg-sky-400 text-black text-[9px] px-2 py-0.5 rounded-full">
                {customMixManifests.length + pitchDecks.length}
              </span>
            )}
          </button>

          <button onClick={() => setActiveTab('payoneer_blagajna')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all ${activeTab === 'payoneer_blagajna' ? 'bg-orange-600/10 text-orange-500 border border-orange-500/30' : 'text-zinc-500 hover:text-white hover:bg-white/5 border border-transparent'}`}>
            <LinkIcon className="w-4 h-4 text-orange-500" /> B2B Blagajna
          </button>

          <button onClick={() => setActiveTab('crypto_blagajna')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all ${activeTab === 'crypto_blagajna' ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/30' : 'text-zinc-500 hover:text-white hover:bg-white/5 border border-transparent'}`}>
            <Bitcoin size={16} className="text-yellow-500" /> Kripto Blagajna
            {cryptoReqs.length > 0 && <span className="ml-auto bg-yellow-500 text-black text-[9px] px-2 py-0.5 rounded-full">{cryptoReqs.length}</span>}
          </button>

          <button onClick={() => setActiveTab('paypal_blagajna')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all ${activeTab === 'paypal_blagajna' ? 'bg-blue-600/10 text-blue-500 border border-blue-500/30' : 'text-zinc-500 hover:text-white hover:bg-white/5 border border-transparent'}`}>
            <span className="w-4 text-blue-500 font-black text-center">P</span> PayPal
            {paypalOrders.length > 0 && <span className="ml-auto bg-blue-600 text-white text-[9px] px-2 py-0.5 rounded-full">{paypalOrders.length}</span>}
          </button>

          <button onClick={() => setActiveTab('card_blagajna')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all ${activeTab === 'card_blagajna' ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/30' : 'text-zinc-500 hover:text-white hover:bg-white/5 border border-transparent'}`}>
            <CreditCard className="w-4 h-4 text-indigo-400" /> Card Pay
            {cardOrders.length > 0 && <span className="ml-auto bg-indigo-600 text-white text-[9px] px-2 py-0.5 rounded-full">{cardOrders.length}</span>}
          </button>

          <button onClick={() => setActiveTab('live_sales')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all ${activeTab === 'live_sales' ? 'bg-emerald-600/10 text-emerald-500 border border-emerald-500/30' : 'text-zinc-500 hover:text-white hover:bg-white/5 border border-transparent'}`}>
            <Activity className="w-4 h-4" /> Paid History
            {sales.length > 0 && <span className="ml-auto bg-emerald-600 text-white text-[9px] px-2 py-0.5 rounded-full">{sales.length}</span>}
          </button>

          <button onClick={() => setActiveTab('v8_analitika')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all ${activeTab === 'v8_analitika' ? 'bg-fuchsia-600/10 text-fuchsia-500 border border-fuchsia-500/30' : 'text-zinc-500 hover:text-white hover:bg-white/5 border border-transparent'}`}>
            <PieChart className="w-4 h-4" /> V8 Analitika
          </button>

          <button onClick={() => setActiveTab('showroom_cms')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all ${activeTab === 'showroom_cms' ? 'bg-pink-600/10 text-pink-500 border border-pink-500/30' : 'text-zinc-500 hover:text-white hover:bg-white/5 border border-transparent'}`}>
            <Layers className="w-4 h-4" /> Showroom CMS
          </button>

          <button onClick={() => setActiveTab('promo_10x')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all ${activeTab === 'promo_10x' ? 'bg-orange-600/10 text-orange-500 border border-orange-500/30' : 'text-zinc-500 hover:text-white hover:bg-white/5 border border-transparent'}`}>
            <Zap className="w-4 h-4" /> 10X Ad Config
          </button>

          <button onClick={() => setActiveTab('v8_alati')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all ${activeTab === 'v8_alati' ? 'bg-teal-600/10 text-teal-500 border border-teal-500/30' : 'text-zinc-500 hover:text-white hover:bg-white/5 border border-transparent'}`}>
            <Zap className="w-4 h-4" /> V8 Master Tools
          </button>

          <button onClick={() => setActiveTab('klijenti')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all ${activeTab === 'klijenti' ? 'bg-blue-600/10 text-blue-500 border border-blue-500/30' : 'text-zinc-500 hover:text-white hover:bg-white/5 border border-transparent'}`}>
            <Users className="w-4 h-4" /> Client Database
          </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="ml-64 flex-1 p-10 overflow-y-auto">
        {/* TAB 1: UI/UX ORDERS */}
        {activeTab === 'uiux_orders' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto">
            <div className="mb-8 flex items-center justify-between border-b border-orange-500/20 pb-6">
              <div>
                <h1 className="text-3xl font-black uppercase tracking-widest text-white mb-2 flex items-center gap-3">
                  <Palette className="w-8 h-8 text-orange-500" /> UI/UX DESIGN &amp; VAULT ORDERS
                </h1>
                <p className="text-zinc-500 text-[12px] font-bold tracking-widest uppercase">
                  Choose Standard or Enterprise • Print License Only or Invoice + License
                </p>
              </div>
              <button onClick={handleNukeAllOrders} className="bg-red-600/10 text-red-500 border border-red-500/50 hover:bg-red-600 hover:text-white px-6 py-3.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all flex items-center gap-2 shadow-[0_0_25px_rgba(220,38,38,0.3)] cursor-pointer">
                <Flame className="w-5 h-5" /> BURN IT ALL
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {allUiUxOrders.length === 0 ? (
                <div className="text-center py-20 opacity-50 bg-[#0a0a0a] rounded-3xl border border-white/5">
                  <Palette className="w-16 h-16 text-zinc-600 mx-auto mb-4" />
                  <p className="text-[12px] font-black uppercase tracking-widest text-zinc-500">Nema UI/UX narudžbina u sistemu.</p>
                </div>
              ) : (
                allUiUxOrders.map((req) => (
                  <div key={req.id} className="bg-[#050505] border border-orange-500/20 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between hover:border-orange-500/50 transition-all gap-6">
                    <div className="flex items-center gap-6 flex-1 w-full">
                      <div className="w-12 h-12 rounded-full bg-orange-600/10 flex items-center justify-center border border-orange-500/30 shrink-0">
                        {req.method === 'payoneer' || req.method === 'b2b' ? <LinkIcon className="w-5 h-5 text-blue-500" /> : req.method === 'crypto' ? <Bitcoin className="w-5 h-5 text-yellow-500" /> : <span className="text-blue-500 font-black text-lg">P</span>}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-[16px] font-black uppercase tracking-widest text-white">{req.firstName} {req.lastName}</h3>
                        <p className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mt-0.5 mb-2">{req.clientEmail} • {req.country}</p>
                        <div className="bg-[#0a0a0a] border border-white/5 rounded-xl p-3">
                          <span className="text-orange-400 text-[10px] font-black uppercase tracking-widest border-b border-white/10 pb-1 mb-2 block w-max">
                            Package: {req.productName}
                          </span>
                          <ul className="space-y-1">
                            {req.selectedProjects?.map((proj, idx) => (
                              <li key={idx} className="text-zinc-400 text-[11px] font-bold flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                                {proj.title} <span className="text-zinc-600 text-[9px] uppercase">({proj.engine})</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col md:items-end gap-1.5 shrink-0">
                      <div className="text-2xl font-black text-orange-500">${req.price}{req.isMonthly || req.status === 'ACTIVE' ? <span className="text-xs text-zinc-500 ml-1">/MO</span> : ''}</div>
                      <div className="text-zinc-500 text-[10px] font-bold tracking-widest uppercase flex items-center gap-1"><Clock className="w-3 h-3" /> {formatTimeExact(req.requestDate || req.createdAt)}</div>
                      <V10LicenseActionButtons order={req} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}

        {/* 🔥 NOVI TAB: V10 MIX (20 SCENA) & CLIENT PITCH LINKOVI 🔥 */}
        {activeTab === 'mix_pitch_radar' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-10">
            <div>
              <h1 className="text-3xl font-black uppercase tracking-widest text-white mb-2 flex items-center gap-3">
                <Share2 className="w-8 h-8 text-sky-400" /> V10 CUSTOM 20-SCENE MIX &amp; PITCH RADAR
              </h1>
              <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest">
                Live manifests of hand-picked 150MP scenes ($349 / $590) + Shareable Agency Pitch Boards
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-black uppercase tracking-widest text-amber-400 border-b border-white/10 pb-2">
                Custom 20-Scene Mix Orders &amp; Approved Manifests ({customMixManifests.length})
              </h2>
              {customMixManifests.length === 0 ? (
                <div className="p-10 rounded-2xl bg-[#0a0a0a] border border-white/5 text-center text-xs font-bold uppercase text-zinc-500">
                  Još nema snimljenih Custom Mix manifesta.
                </div>
              ) : (
                customMixManifests.map((m) => (
                  <div key={m.id} className="bg-[#090d16] border border-sky-400/30 rounded-2xl p-6 flex flex-col lg:flex-row justify-between gap-6">
                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-1 rounded bg-sky-500/20 border border-sky-400/40 text-sky-300 text-[10px] font-mono font-black">
                          {m.mixCode || m.pitchId || 'V10-MIX'}
                        </span>
                        <span className="px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-black uppercase">
                          {m.dispatchChannel || m.leadType || 'CHECKOUT'}
                        </span>
                        <span className="text-xs font-black text-white">{m.email || m.approverEmail}</span>
                      </div>
                      {m.notes && <p className="text-xs text-amber-200">Note: {m.notes}</p>}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                        {m.scenes?.map((sc, i) => (
                          <div key={i} className="bg-black/60 border border-white/10 rounded-lg p-1.5 flex items-center gap-2">
                            {sc.imageUrl && <img src={sc.imageUrl} alt="" className="w-9 h-9 rounded object-cover shrink-0" />}
                            <div className="min-w-0">
                              <div className="text-[9px] font-black text-amber-300 truncate">{sc.slotLabel} • {sc.storeSection}</div>
                              <div className="text-[10px] font-bold text-white truncate">{sc.paketTitle}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col lg:items-end justify-between shrink-0">
                      <div className="text-2xl font-black text-amber-400">${m.price || '349.00'}</div>
                      <div className="text-[10px] text-zinc-400 font-bold uppercase">{formatTimeExact(m.createdAt)}</div>
                      <V10LicenseActionButtons order={m} />
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-black uppercase tracking-widest text-sky-400 border-b border-white/10 pb-2">
                Generated Agency Client Pitch Links ({pitchDecks.length})
              </h2>
              {pitchDecks.map((p) => (
                <div key={p.id} className="bg-[#0a0f1a] border border-white/10 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-black text-sky-300">{p.pitchId}</span>
                      <span className="text-sm font-black uppercase text-white">{p.projectTitle}</span>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-1">
                      Agency: <strong className="text-white">{p.agencyName}</strong> • {p.sceneCount} Scenes • {formatTimeExact(p.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`/pitch/${p.pitchId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-black font-black text-[10px] uppercase tracking-wider flex items-center gap-1.5"
                    >
                      <ExternalLink size={13} /> Open Pitch Board
                    </a>
                    <V10LicenseActionButtons order={p} />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* PAYONEER BLAGAJNA */}
        {activeTab === 'payoneer_blagajna' && (
          <div>
            <div className="mb-6 flex justify-end">
              <button onClick={handleNukePayoneer} className="bg-red-600/20 text-red-500 border border-red-500/50 hover:bg-red-600 hover:text-white px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 cursor-pointer">
                <Flame className="w-4 h-4" /> Očisti bazu (Ostavi 1 primer)
              </button>
            </div>
            <V8PayoneerDashboard />
          </div>
        )}

        {/* KRIPTO BLAGAJNA */}
        {activeTab === 'crypto_blagajna' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto">
            <div className="mb-8 flex items-center justify-between border-b border-yellow-500/20 pb-6">
              <div>
                <h1 className="text-3xl font-black uppercase tracking-widest text-white mb-2 flex items-center gap-3">
                  <Bitcoin className="w-8 h-8 text-yellow-500" /> KRIPTO BLAGAJNA
                </h1>
                <p className="text-zinc-500 text-[12px] font-bold tracking-widest uppercase">Live NOWPayments Gateway Feed</p>
              </div>
              <button onClick={handleNukeCrypto} className="bg-red-600/20 text-red-500 border border-red-500/50 hover:bg-red-600 hover:text-white px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 cursor-pointer">
                <Flame className="w-4 h-4" /> Očisti bazu (Ostavi 1 primer)
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {cryptoReqs.map((req) => (
                <div key={req.id} className="bg-[#050505] border border-yellow-500/20 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 rounded-full bg-yellow-500/10 flex items-center justify-center border border-yellow-500/30"><Bitcoin className="w-5 h-5 text-yellow-500" /></div>
                    <div>
                      <h3 className="text-[14px] font-black uppercase tracking-widest text-white">{req.firstName} {req.lastName}</h3>
                      <p className="text-[10px] font-bold text-zinc-500 uppercase mt-1">{req.clientEmail} • {req.country}</p>
                      <span className="inline-block mt-2 text-blue-400 text-[10px] font-black uppercase bg-blue-600/10 px-2 py-0.5 rounded border border-blue-500/20">{req.productName}</span>
                    </div>
                  </div>
                  <div className="flex flex-col md:items-end gap-1.5">
                    <div className="text-2xl font-black text-yellow-500">${req.price}</div>
                    <div className="text-zinc-500 text-[10px] font-bold uppercase">{formatTimeExact(req.requestDate)}</div>
                    <V10LicenseActionButtons order={req} />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* PAYPAL BLAGAJNA */}
        {activeTab === 'paypal_blagajna' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto">
            <div className="mb-8 flex items-center justify-between border-b border-blue-500/20 pb-6">
              <h1 className="text-3xl font-black uppercase tracking-widest text-white">PAYPAL BLAGAJNA</h1>
              <button onClick={handleNukePayPalAndCard} className="bg-red-600/20 text-red-500 border border-red-500/50 hover:bg-red-600 hover:text-white px-5 py-3 rounded-xl text-[10px] font-black uppercase flex items-center gap-2 cursor-pointer">
                <Flame className="w-4 h-4" /> Očisti bazu
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {paypalOrders.map((req) => (
                <div key={req.id} className="bg-[#050505] border border-blue-500/20 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="text-[14px] font-black uppercase text-white">{req.firstName} {req.lastName}</h3>
                    <p className="text-[10px] font-bold text-zinc-500 uppercase mt-1">{req.clientEmail} • {req.country}</p>
                    <span className="inline-block mt-2 text-orange-400 text-[10px] font-black uppercase bg-orange-600/10 px-2 py-0.5 rounded border border-orange-500/20">{req.productName}</span>
                  </div>
                  <div className="flex flex-col md:items-end gap-1.5">
                    <div className="text-2xl font-black text-blue-500">${req.price}</div>
                    <div className="text-zinc-500 text-[10px] font-bold uppercase">{formatTimeExact(req.requestDate)}</div>
                    <V10LicenseActionButtons order={req} />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* CARD PAY BLAGAJNA */}
        {activeTab === 'card_blagajna' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto">
            <div className="mb-8 flex items-center justify-between border-b border-indigo-500/20 pb-6">
              <h1 className="text-3xl font-black uppercase tracking-widest text-white flex items-center gap-3">
                <CreditCard className="w-8 h-8 text-indigo-400" /> CARD PAY BLAGAJNA
              </h1>
              <button onClick={handleNukePayPalAndCard} className="bg-red-600/20 text-red-500 border border-red-500/50 hover:bg-red-600 hover:text-white px-5 py-3 rounded-xl text-[10px] font-black uppercase flex items-center gap-2 cursor-pointer">
                <Flame className="w-4 h-4" /> Očisti bazu
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {cardOrders.map((req) => (
                <div key={req.id} className="bg-[#050505] border border-indigo-500/20 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="text-[14px] font-black uppercase text-white">{req.firstName} {req.lastName}</h3>
                    <p className="text-[10px] font-bold text-zinc-500 uppercase mt-1">{req.clientEmail} • {req.country}</p>
                    <span className="inline-block mt-2 text-orange-400 text-[10px] font-black uppercase bg-orange-600/10 px-2 py-0.5 rounded border border-orange-500/20">{req.productName}</span>
                  </div>
                  <div className="flex flex-col md:items-end gap-1.5">
                    <div className="text-2xl font-black text-indigo-400">${req.price}</div>
                    <div className="text-zinc-500 text-[10px] font-bold uppercase">{formatTimeExact(req.requestDate)}</div>
                    <V10LicenseActionButtons order={req} />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* PAID HISTORY */}
        {activeTab === 'live_sales' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto">
            <div className="mb-8 flex items-center justify-between border-b border-emerald-500/20 pb-6">
              <div>
                <h1 className="text-3xl font-black uppercase tracking-widest text-white mb-2 flex items-center gap-3">
                  <Activity className="w-8 h-8 text-emerald-500" /> PAID CLIENTS HISTORY
                </h1>
              </div>
              <button onClick={simulateDirectPurchase} className="bg-emerald-600/20 text-emerald-500 border border-emerald-500/50 hover:bg-emerald-600 hover:text-white px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 cursor-pointer">
                <Zap className="w-4 h-4" /> INJECT TEST PURCHASE
              </button>
            </div>
            <div className="space-y-3">
              {sales.map((sale) => (
                <div key={sale.id} className="flex flex-col md:flex-row md:items-center justify-between p-6 rounded-3xl bg-[#0a0a0a] border border-emerald-500/20 gap-4">
                  <div>
                    <h3 className="text-[14px] font-black uppercase text-white">{sale.ime || sale.klijent || 'Valued Client'}</h3>
                    <p className="text-[10px] font-bold text-zinc-500 uppercase mt-1">{sale.email || 'No email'}</p>
                    <span className="inline-block mt-2 text-orange-400 text-[10px] font-black uppercase bg-orange-600/10 px-2 py-0.5 rounded border border-orange-500/20">{sale.zeliPaket || sale.film || 'V10 Digital Asset'}</span>
                  </div>
                  <div className="flex flex-col md:items-end gap-1.5">
                    <div className="text-2xl font-black text-white">${sale.cenaPaketa ? Math.ceil(sale.cenaPaketa / 117) : '0'}</div>
                    <span className="text-[9px] font-black uppercase text-zinc-500"><Calendar className="w-3 h-3 inline mr-1" />{formatTimeExact(sale.vreme)}</span>
                    <V10LicenseActionButtons order={sale} />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* V8 ANALITIKA */}
        {activeTab === 'v8_analitika' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto">
            <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between border-b border-fuchsia-500/20 pb-6 gap-4">
              <div>
                <h1 className="text-3xl font-black uppercase tracking-widest text-white mb-2 flex items-center gap-3">
                  <PieChart className="w-8 h-8 text-fuchsia-500" /> V8 LIVE RADAR
                </h1>
              </div>
              <button onClick={handleNukeAnalytics} className="bg-red-600/20 text-red-500 border border-red-500/50 hover:bg-red-600 hover:text-white px-5 py-3 rounded-xl text-[10px] font-black uppercase flex items-center gap-2 cursor-pointer">
                <Flame className="w-4 h-4" /> RESETUJ BAZU (NUKE)
              </button>
            </div>

            <div className="mb-6 flex justify-end">
              <div className="bg-[#050505] border border-white/10 rounded-xl p-2 flex items-center gap-3">
                <Filter className="w-4 h-4 text-fuchsia-500 ml-2" />
                <select value={selectedAnalyticsFilter} onChange={(e) => setSelectedAnalyticsFilter(e.target.value)} className="bg-black text-white text-[11px] font-black uppercase outline-none cursor-pointer pr-4">
                  <option value="ALL">Prikaži sve ulogovane klijente</option>
                  {uniqueRegisteredUsers.map((em) => (
                    <option key={em} value={em}>Prati klijenta: {em}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-[#0a0a0a] border border-fuchsia-500/20 rounded-[2rem] p-6 max-h-[600px] overflow-y-auto space-y-3">
              {filteredAnalytics.slice(0, 50).map((log) => (
                <div key={log.id} className="flex items-center justify-between bg-[#050505] p-4 rounded-2xl border border-white/5">
                  <div>
                    <div className="text-white text-[13px] font-black">{log.userEmail}</div>
                    <div className="text-zinc-500 text-[10px] font-bold uppercase">{log.type === 'page_view' ? `Gleda: ${log.path}` : `Klik: ${log.elementText || log.path}`}</div>
                  </div>
                  <div className="text-zinc-400 text-[10px] font-bold uppercase">{formatTimeExact(log.timestamp)}</div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* SHOWROOM CMS */}
        {activeTab === 'showroom_cms' && (
          <div className="max-w-4xl mx-auto flex flex-col gap-10">
            <div className="bg-[#0a0a0a] border border-blue-500/30 p-10 rounded-[2.5rem]">
              <h2 className="text-3xl font-black uppercase tracking-widest text-white mb-6">ASSET <span className="text-blue-500">UPLOAD</span></h2>
              <form onSubmit={handleShowroomUpload} className="flex flex-col gap-6">
                <input type="text" value={srTitle} onChange={(e) => setSrTitle(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-2xl p-4 text-[13px] text-white outline-none" placeholder="Naslov Dela" required />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <input type="text" value={srCategory} onChange={(e) => setSrCategory(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-2xl p-4 text-[13px] text-white outline-none" placeholder="Kategorija" required />
                  <select value={srFormat} onChange={(e) => setSrFormat(e.target.value)} className="w-full bg-black border border-white/10 rounded-2xl p-4 text-[13px] text-white">
                    <option value="16:9">16:9 (Landscape)</option>
                    <option value="9:16">9:16 (Vertical)</option>
                  </select>
                  <select value={srType} onChange={(e) => setSrType(e.target.value)} className="w-full bg-black border border-white/10 rounded-2xl p-4 text-[13px] text-white">
                    <option value="video">CINEMATIC VIDEO (.mp4)</option>
                    <option value="image">150MP / 33MP IMAGE</option>
                  </select>
                </div>
                <input type="file" id="srFileInput" accept={srType === 'video' ? 'video/*' : 'image/*'} className="w-full bg-black/50 border border-white/10 rounded-2xl p-4 text-[13px] text-zinc-400" required />
                <button type="submit" disabled={isSrUploading} className="self-end bg-blue-600 hover:bg-blue-500 text-white px-10 py-4 rounded-xl font-black text-[12px] uppercase cursor-pointer">
                  {isSrUploading ? 'UPLOADING...' : 'UPLOAD U SHOWROOM'}
                </button>
              </form>
            </div>

            <div className="bg-[#0a0a0a] border border-pink-500/30 p-10 rounded-[2.5rem]">
              <h2 className="text-3xl font-black uppercase tracking-widest text-white mb-6">CATEGORY <span className="text-pink-500">BUILDER</span></h2>
              <form onSubmit={handleSaveCategory} className="flex flex-col gap-6">
                <input type="text" value={catName} onChange={(e) => setCatName(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-2xl p-4 text-[13px] text-white font-black uppercase outline-none" placeholder="Ime Kategorije" required />
                <div className="flex flex-wrap gap-3">
                  {colorChoices.map((c) => (
                    <button type="button" key={c.value} onClick={() => setCatColor(c.value)} className={`px-4 py-2 rounded-xl flex items-center gap-2 border-2 text-[10px] font-black uppercase cursor-pointer ${catColor === c.value ? 'border-white bg-white/10' : 'border-transparent bg-black'}`}>
                      <span className={`w-3 h-3 rounded-full ${c.class}`} /> {c.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3">
                  {iconChoices.map((ic) => (
                    <button type="button" key={ic.name} onClick={() => setCatIcon(ic.name)} className={`w-12 h-12 rounded-2xl flex items-center justify-center border-2 cursor-pointer ${catIcon === ic.name ? 'border-pink-500 bg-pink-500/20 text-pink-400' : 'border-white/10 bg-black text-zinc-500'}`}>
                      {ic.icon}
                    </button>
                  ))}
                </div>
                <button type="submit" disabled={isCatSaving} className="self-end bg-pink-600 hover:bg-pink-500 text-white px-10 py-4 rounded-xl font-black text-[12px] uppercase cursor-pointer">
                  {isCatSaving ? 'ČUVANJE...' : 'KREIRAJ V8 DUGME'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* PROMO 10X */}
        {activeTab === 'promo_10x' && (
          <div className="max-w-4xl mx-auto bg-[#0a0a0a] border border-orange-500/30 p-8 rounded-[2rem]">
            <h2 className="text-2xl font-black uppercase tracking-widest text-orange-400 mb-6">10X Ad Configuration</h2>
            <div className="space-y-6">
              <input type="text" value={promoVideo} onChange={(e) => setPromoVideo(e.target.value)} placeholder="Hero Video URL" className="w-full bg-black border border-white/10 rounded-xl p-4 text-[13px] text-white outline-none" />
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-zinc-400">Image Strip ({promoImagesArray.length})</span>
                <label className="bg-orange-600/20 text-orange-400 px-5 py-3 rounded-xl cursor-pointer text-[10px] font-black uppercase">
                  {isUploadingPromo ? 'UPLOADING...' : 'UPLOAD NEW IMAGE'}
                  <input type="file" accept="image/*" onChange={handleUploadPromoImage} className="hidden" disabled={isUploadingPromo} />
                </label>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {promoImagesArray.map((url, i) => (
                  <div key={i} className="relative aspect-video rounded-lg overflow-hidden group">
                    <img src={url} className="w-full h-full object-cover" alt="" />
                    <button onClick={() => handleDeletePromoImage(url)} className="absolute top-2 right-2 bg-red-600 p-2 rounded-lg"><Trash2 className="w-4 h-4 text-white" /></button>
                  </div>
                ))}
              </div>
              <button onClick={handleSavePromoConfig} className="bg-orange-600 text-white px-8 py-4 rounded-xl font-black text-xs uppercase cursor-pointer">Commit Video Config</button>
            </div>
          </div>
        )}

        {/* OŽIVLJEN TAB: V8 MASTER TOOLS (RUČNI GENERATOR LICENCE / BLANKO UGOVORA ZA BILO KOG KLIJENTA) */}
        {activeTab === 'v8_alati' && (
          <V10ManualLicenseGeneratorTool />
        )}

        {/* OŽIVLJEN TAB: CLIENT DATABASE */}
        {activeTab === 'klijenti' && (
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between border-b border-blue-500/20 pb-5 mb-6">
              <div>
                <h1 className="text-3xl font-black uppercase tracking-widest text-white flex items-center gap-3">
                  <Users className="w-8 h-8 text-blue-400" /> B2B CLIENT DATABASE ({aggregatedClients.length})
                </h1>
                <p className="text-xs text-zinc-400 uppercase font-bold mt-1">All unique buyers &amp; B2B Mix leads across Visionary Factory</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const csv = ['Email,Name,Country,ActivityCount', ...aggregatedClients.map((c) => `${c.email},"${c.name}",${c.country},${c.orders}`)].join('\n');
                  navigator.clipboard.writeText(csv);
                  v8Toast?.success('CSV lista svih klijenata kopirana!');
                }}
                className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer"
              >
                <Copy size={14} /> Copy CSV Emails
              </button>
            </div>

            <div className="space-y-2.5">
              {aggregatedClients.map((c) => (
                <div key={c.email} className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-black text-white">{c.name}</div>
                    <div className="text-xs font-mono text-blue-400">{c.email}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-black uppercase text-zinc-300">{c.country}</div>
                    <div className="text-[10px] font-bold text-emerald-400 uppercase">{c.orders} Records</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Ručni generator u tabu "V8 Master Tools" — da možeš za 5 sekundi da izdaš Licencu ili Fakturu + Licencu za bilo kog LinkedIn / direktnog klijenta!
function V10ManualLicenseGeneratorTool() {
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [productName, setProductName] = useState('V10 Executive 150MP Master Bundle');
  const [price, setPrice] = useState('399.00');
  const [tier, setTier] = useState('enterprise');

  const manualOrder = { company, clientEmail: email, country, productName, price, licenseTier: tier, method: 'Direct B2B Transfer' };

  return (
    <div className="max-w-3xl mx-auto bg-[#0a0a0a] border border-teal-500/35 rounded-[2rem] p-8 space-y-6">
      <div>
        <h2 className="text-2xl font-black uppercase tracking-widest text-white flex items-center gap-2.5">
          <FileCheck2 className="w-7 h-7 text-teal-400" /> Custom B2B License &amp; Invoice Studio
        </h2>
        <p className="text-xs text-zinc-400 mt-1">
          Ručno generiši čistu <strong>Standard / Enterprise Licencu</strong> ili <strong>Fakturu + Licencu</strong> za direktne LinkedIn i B2B klijente.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Client / Agency Name (e.g. Apex Studio Ltd)" className="bg-black border border-white/15 rounded-xl p-3.5 text-xs text-white outline-none" />
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Client Email (e.g. director@agency.com)" className="bg-black border border-white/15 rounded-xl p-3.5 text-xs text-white outline-none" />
        <input value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="Subject of License / Package Name" className="bg-black border border-white/15 rounded-xl p-3.5 text-xs text-white outline-none" />
        <div className="grid grid-cols-2 gap-3">
          <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price USD (399.00)" className="bg-black border border-white/15 rounded-xl p-3.5 text-xs text-white outline-none" />
          <input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Country (USA / UK)" className="bg-black border border-white/15 rounded-xl p-3.5 text-xs text-white outline-none" />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => setTier('standard')} className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase cursor-pointer border ${tier === 'standard' ? 'bg-sky-400 text-black border-white' : 'bg-black text-zinc-400 border-white/15'}`}>
          Standard Commercial License
        </button>
        <button type="button" onClick={() => setTier('enterprise')} className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase cursor-pointer border ${tier === 'enterprise' ? 'bg-amber-400 text-black border-white' : 'bg-black text-zinc-400 border-white/15'}`}>
          Premium Enterprise License (Full PDF)
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
        <button
          type="button"
          onClick={() => openV10DocumentPrint({ orderData: manualOrder, tierOverride: tier, withInvoice: false })}
          className="px-6 py-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-black font-black text-xs uppercase tracking-widest flex items-center gap-2 cursor-pointer"
        >
          <FileText size={16} /> Print License Only (PDF)
        </button>
        <button
          type="button"
          onClick={() => openV10DocumentPrint({ orderData: manualOrder, tierOverride: tier, withInvoice: true })}
          className="px-6 py-3.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-black font-black text-xs uppercase tracking-widest flex items-center gap-2 cursor-pointer"
        >
          <FileCheck2 size={16} /> Print Invoice + License (PDF)
        </button>
      </div>
    </div>
  );
}

export default V8AdminDashboard;
// KRAJ FAJLA: src/V8AdminDashboard.jsx