// FAJL: src/ux/V10MyVault.jsx — UNIVERSAL BUYER DELIVERY VAULT (/my-vault & /ui-ux/my-vault)
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck, Folder, Lock, Loader2, ArrowLeft, DownloadCloud,
  Play, AlertTriangle, CheckCircle, Layers, FileText, FileCheck2,
  Rocket, ArrowUpRight, Sparkles, Clock, Mail, Package, Calendar, Hash
} from 'lucide-react';
import { auth, db, provider } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, onSnapshot, query, where } from 'firebase/firestore';
import { openV10DocumentPrint, detectOrderLicenseTier } from '../dodatno/V10LicenseEngine';
import { isV10AdminUser } from '../dodatno/V10AdminMediaGuard';
import { signInWithGoogleSafe } from '../utils/v10Auth';
import { classifyOrderDelivery, lookupProtectedVaultUrl } from '../utils/v10DeliveryResolver';
import { getTimestampMs } from '../utils/v10CatalogUtils';
import { V10NoIndexHelmet } from '../seo/V10SeoHelmet';

const PAID_STATUS_SET = new Set([
  'PAID',
  'COMPLETED',
  'COMPLETED_VERIFIED',
  'ACTIVE',
  'PLAĆENO',
  'PLACENO',
]);

const ORDER_COLLECTIONS = [
  { name: 'v8_paypal_requests', methodLabel: 'Card / PayPal' },
  { name: 'v8_crypto_requests', methodLabel: 'Crypto' },
  { name: 'v8_payoneer_requests', methodLabel: 'Payoneer B2B' },
  { name: 'v8_paypal_subscriptions', methodLabel: 'PayPal Subscription' },
];

function isOrderPaidRecord(data) {
  if (!data) return false;
  if (data.isPaid === true) return true;
  const st = String(data.status || '').trim().toUpperCase();
  return PAID_STATUS_SET.has(st);
}

function formatOrderDate(rawTs) {
  const ms = getTimestampMs(rawTs);
  if (!ms) return 'Verified';
  try {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return 'Verified';
  }
}

async function fetchBuyerPaidOrders(user) {
  const uid = user?.uid || '';
  const emailRaw = String(user?.email || '').trim();
  const emailLower = emailRaw.toLowerCase();
  const emailVariants = [...new Set([emailLower, emailRaw].filter(Boolean))];

  const rawMap = new Map();

  for (const colMeta of ORDER_COLLECTIONS) {
    const colRef = collection(db, colMeta.name);
    const queries = [];
    if (uid) queries.push(query(colRef, where('uid', '==', uid)));
    for (const em of emailVariants) {
      queries.push(query(colRef, where('clientEmail', '==', em)));
      queries.push(query(colRef, where('email', '==', em)));
    }

    const snapshots = await Promise.all(
      queries.map((q) => getDocs(q).catch(() => null))
    );

    for (const snap of snapshots) {
      if (!snap) continue;
      snap.forEach((docSnap) => {
        const data = docSnap.data() || {};
        if (!isOrderPaidRecord(data)) return;
        const key = `${colMeta.name}:${docSnap.id}`;
        if (!rawMap.has(key)) {
          rawMap.set(key, {
            id: data.orderId || data.subscriptionId || docSnap.id,
            docId: docSnap.id,
            sourceCollection: colMeta.name,
            methodLabel: colMeta.methodLabel,
            paketId: data.paketId || '',
            productName: data.productName || data.selectedPackage || data.zeliPaket || 'V10 Commercial License',
            price: data.price ?? data.cenaPaketa ?? '0',
            status: data.status || 'paid',
            isPaid: true,
            createdAtMs:
              getTimestampMs(data.paidAt) ||
              getTimestampMs(data.verifiedAt) ||
              getTimestampMs(data.createdAt) ||
              getTimestampMs(data.requestDate) ||
              getTimestampMs(data.timestamp) ||
              0,
            rawDate: data.paidAt || data.verifiedAt || data.createdAt || data.requestDate || data.timestamp || null,
            selectedProjects: Array.isArray(data.selectedProjects) ? data.selectedProjects : [],
            rawData: data,
          });
        }
      });
    }
  }

  // Deduplicate orders that might share the same orderId across collections
  const deduped = [];
  const seenOrderIds = new Set();
  const sortedRaw = Array.from(rawMap.values()).sort((a, b) => b.createdAtMs - a.createdAtMs);
  for (const ord of sortedRaw) {
    const uniqueKey = `${ord.id}::${ord.paketId || ord.productName}`;
    if (seenOrderIds.has(uniqueKey)) continue;
    seenOrderIds.add(uniqueKey);
    deduped.push(ord);
  }

  // Resolve download URLs and delivery classifications for each paid order
  const resolved = await Promise.all(
    deduped.map(async (ord) => {
      const downloadUrl = await lookupProtectedVaultUrl(db, {
        paketId: ord.paketId,
        docData: ord.rawData,
      });

      let enrichedProjects = [];
      if (ord.selectedProjects.length > 0) {
        enrichedProjects = await Promise.all(
          ord.selectedProjects.map(async (proj) => {
            if ((proj.driveLink || proj.zipLink) && proj.psdLink) return proj;
            try {
              const vSnap = await getDoc(doc(db, 'v10_project_vault_links', proj.id));
              if (vSnap.exists()) {
                const vd = vSnap.data() || {};
                return {
                  ...proj,
                  driveLink: vd.driveLink || vd.zipLink || proj.driveLink || proj.zipLink || '',
                  psdLink: vd.psdLink || proj.psdLink || '',
                };
              }
            } catch {
              // ignore individual lookup error
            }
            return proj;
          })
        );
      }

      const delivery = classifyOrderDelivery({
        paketId: ord.paketId,
        productName: ord.productName,
        downloadUrl: downloadUrl || '',
      });

      return {
        ...ord,
        downloadUrl: downloadUrl || '',
        selectedProjects: enrichedProjects,
        delivery,
      };
    })
  );

  return resolved;
}

const V10MyVault = () => {
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [clientData, setClientData] = useState(null);
  const [resolvedProjects, setResolvedProjects] = useState([]);
  const [paidOrders, setPaidOrders] = useState([]);
  const [authBusy, setAuthBusy] = useState(false);

  const [isBatchActive, setIsBatchActive] = useState(false);
  const [batchProgress, setBatchProgress] = useState(0);

  useEffect(() => {
    let unsubDoc = null;
    let active = true;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubDoc) {
        unsubDoc();
        unsubDoc = null;
      }

      if (user && !user.isAnonymous) {
        setCurrentUser(user);
        const email = (user.email || '').toLowerCase().trim();
        const adminUser = isV10AdminUser(user);
        setIsAdmin(adminUser);

        // Fetch universal verified paid orders across PayPal, Crypto, Payoneer & Subscriptions
        const ordersPromise = fetchBuyerPaidOrders(user).catch((err) => {
          console.error('Universal paid orders lookup error:', err);
          return [];
        });

        if (adminUser) {
          try {
            const [linksSnap, projectsSnap, fetchedOrders] = await Promise.all([
              getDocs(collection(db, 'v10_project_vault_links')),
              getDocs(collection(db, 'v10_projects')).catch(() => null),
              ordersPromise,
            ]);
            if (!active) return;

            const titleMap = {};
            if (projectsSnap) {
              projectsSnap.forEach((d) => {
                const pd = d.data();
                titleMap[d.id] = pd.title || pd.name || d.id;
              });
            }
            const allVaultProjects = linksSnap.docs.map((d) => {
              const vd = d.data();
              return {
                id: d.id,
                title: vd.title || titleMap[d.id] || d.id,
                driveLink: vd.driveLink || vd.zipLink || '',
                psdLink: vd.psdLink || '',
              };
            });
            setClientData({
              email,
              company: 'ADMIN MASTER VAULT (FULL OWNER ACCESS)',
              selectedPackage: 'V10 MASTER VAULT — ADMIN UNLIMITED',
              productName: 'All V10 Commercial Projects & Source Archives',
              status: 'paid',
              price: '0',
              isPaid: true,
            });
            setResolvedProjects(allVaultProjects);
            setPaidOrders(fetchedOrders);
          } catch (err) {
            console.error('Admin vault load error:', err);
          } finally {
            if (active) setLoading(false);
          }
          return;
        }

        const fetchedOrders = await ordersPromise;
        if (!active) return;
        setPaidOrders(fetchedOrders);

        const docRef = doc(db, 'checkout_requests', email);
        unsubDoc = onSnapshot(
          docRef,
          async (docSnap) => {
            if (!active) return;
            if (docSnap.exists()) {
              const data = docSnap.data();
              const isPaidStatus = isOrderPaidRecord(data);
              setClientData({ email, ...data });

              if (isPaidStatus && Array.isArray(data.selectedProjects)) {
                const enriched = await Promise.all(
                  data.selectedProjects.map(async (proj) => {
                    if (proj.driveLink && proj.psdLink) return proj;
                    try {
                      const vaultSnap = await getDoc(doc(db, 'v10_project_vault_links', proj.id));
                      if (vaultSnap.exists()) {
                        const vData = vaultSnap.data();
                        return {
                          ...proj,
                          driveLink: vData.driveLink || vData.zipLink || proj.driveLink || '',
                          psdLink: vData.psdLink || proj.psdLink || '',
                        };
                      }
                    } catch (err) {
                      console.error('Vault link fetch error for', proj.id, err);
                    }
                    return proj;
                  })
                );
                if (active) setResolvedProjects(enriched);
              } else {
                setResolvedProjects(data.selectedProjects || []);
              }
            } else {
              setClientData(null);
              setResolvedProjects([]);
            }
            setLoading(false);
          },
          (error) => {
            console.error('Greška pri učitavanju trezora:', error);
            if (active) setLoading(false);
          }
        );
      } else {
        setCurrentUser(null);
        setIsAdmin(false);
        setClientData(null);
        setResolvedProjects([]);
        setPaidOrders([]);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      unsubAuth();
      if (unsubDoc) unsubDoc();
    };
  }, []);

  const handleSignIn = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    try {
      await signInWithGoogleSafe(auth, provider);
    } finally {
      setAuthBusy(false);
    }
  };

  const startBatchDownload = async () => {
    const validProjects = resolvedProjects.filter((p) => p.driveLink);
    if (validProjects.length === 0) return;

    setIsBatchActive(true);

    for (let i = 0; i < validProjects.length; i++) {
      setBatchProgress(i + 1);
      const link = document.createElement('a');
      link.href = validProjects[i].driveLink;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      if (i < validProjects.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 10000));
      }
    }

    setTimeout(() => {
      setIsBatchActive(false);
      setBatchProgress(0);
    }, 3000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#121722] flex flex-col items-center justify-center gap-4">
        <V10NoIndexHelmet title="My Vault | AI Tools Pro Smart" description="Verified buyer delivery vault." />
        <Loader2 className="w-12 h-12 text-amber-400 animate-spin" />
        <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">
          Syncing Verified Purchases &amp; Vault Links...
        </p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#121722] flex flex-col items-center justify-center p-6 font-sans text-center">
        <V10NoIndexHelmet title="Sign In — My Vault | AI Tools Pro Smart" description="Sign in to access your verified purchases." />
        <div className="max-w-md w-full bg-[#171e2c] border border-amber-400/35 rounded-3xl p-8 shadow-2xl">
          <Lock className="w-14 h-14 text-amber-400 mx-auto mb-5" />
          <h1 className="text-2xl font-black text-white uppercase tracking-widest mb-2">
            My Buyer Vault
          </h1>
          <p className="text-slate-300 text-xs font-semibold leading-relaxed mb-7">
            Sign in with the Google account you used at checkout to retrieve all verified `.ZIP` archives, unlocked V10 Studios, Passes, and Commercial Licenses anytime.
          </p>
          <button
            type="button"
            disabled={authBusy}
            onClick={handleSignIn}
            className="w-full bg-amber-400 hover:bg-amber-300 text-[#121722] font-black uppercase tracking-widest text-xs px-6 py-4 rounded-xl shadow-[0_0_25px_rgba(245,158,11,0.35)] transition-all cursor-pointer disabled:opacity-60"
          >
            {authBusy ? 'Connecting Google...' : 'Sign In With Google'}
          </button>
        </div>
      </div>
    );
  }

  const email = (currentUser.email || '').toLowerCase();
  const hasCheckoutDoc = Boolean(clientData);
  const isCheckoutDocPaid =
    isAdmin || (hasCheckoutDoc && isOrderPaidRecord(clientData));
  const hasAnyPaidRecord = isAdmin || paidOrders.length > 0 || isCheckoutDocPaid;
  const hasMultipleFiles = resolvedProjects.filter((p) => p.driveLink).length > 1;

  if (!hasCheckoutDoc && paidOrders.length === 0) {
    return (
      <div className="min-h-screen bg-[#121722] flex flex-col items-center justify-center p-6 font-sans text-center">
        <V10NoIndexHelmet title="My Vault | AI Tools Pro Smart" description="Verified buyer delivery vault." />
        <div className="max-w-xl w-full bg-[#171e2c] border border-white/10 rounded-3xl p-8 sm:p-10 shadow-2xl">
          <Package className="w-14 h-14 text-amber-400 mx-auto mb-5" />
          <h1 className="text-2xl font-black text-white uppercase tracking-widest mb-2">
            Your Buyer Vault Is Ready
          </h1>
          <p className="text-slate-300 text-xs font-semibold leading-relaxed mb-2">
            Signed in as <span className="text-amber-300 font-mono">{email}</span>
          </p>
          <p className="text-slate-400 text-xs font-medium leading-relaxed mb-8">
            No verified purchases were found under this account yet. Every Master Archive, V10 Studio License, 60FPS Portal, or Prompt Pass you acquire appears here automatically with lifetime download access.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link to="/apps" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black uppercase tracking-widest text-xs px-5 py-3.5 rounded-xl transition-all text-center">
              Explore V10 Browser Studios
            </Link>
            <Link to="/stock" className="bg-amber-400 hover:bg-amber-300 text-[#121722] font-black uppercase tracking-widest text-xs px-5 py-3.5 rounded-xl transition-all text-center">
              Explore 150MP Stock Vaults
            </Link>
            <Link to="/standard-mockup" className="bg-white/10 hover:bg-white/20 text-white border border-white/15 font-black uppercase tracking-widest text-xs px-5 py-3.5 rounded-xl transition-all text-center">
              150MP SaaS Mockups
            </Link>
            <Link to="/ui-ux/vault" className="bg-white/10 hover:bg-white/20 text-white border border-white/15 font-black uppercase tracking-widest text-xs px-5 py-3.5 rounded-xl transition-all text-center">
              UI/UX Master Vault
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const company = clientData?.company || currentUser.displayName || email;
  const selectedPackage = clientData?.selectedPackage || '';
  const productName = clientData?.productName || '';
  const price = clientData?.price || '0';
  const scenes = clientData?.scenes;

  const vaultOrderPayload = hasCheckoutDoc
    ? {
        ...clientData,
        company: company || '',
        clientEmail: email,
        productName: selectedPackage || productName || 'Visionary Factory V10 Commercial Vault',
        price: price || '0',
        selectedProjects: resolvedProjects,
        scenes: Array.isArray(scenes) ? scenes : [],
        isPaid: isCheckoutDocPaid,
      }
    : null;

  const detectedTier = vaultOrderPayload ? detectOrderLicenseTier(vaultOrderPayload) : 'standard';

  return (
    <div className="min-h-screen bg-[#121722] pt-24 pb-24 px-4 sm:px-8 relative selection:bg-amber-400 selection:text-[#121722] font-sans">
      <V10NoIndexHelmet title="My Vault (Purchases & Licenses) | AI Tools Pro Smart" description="Universal verified buyer delivery vault." />
      <div className="fixed inset-0 pointer-events-none z-0 bg-[radial-gradient(ellipse_at_top,_rgba(245,158,11,0.08)_0%,_transparent_55%)]"></div>

      <div className="max-w-5xl mx-auto relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-slate-300 hover:text-amber-400 transition-colors bg-[#171e2c] px-4 py-2.5 rounded-full border border-white/10 hover:border-amber-400/50 shadow-lg text-xs font-black uppercase tracking-widest">
            <ArrowLeft className="w-4 h-4" /> Back to Platform
          </Link>
          <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-black uppercase tracking-widest">
            <ShieldCheck className="w-4 h-4" />
            {paidOrders.length} Verified {paidOrders.length === 1 ? 'Purchase' : 'Purchases'} Synced
          </span>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-white/10 pb-6 mb-10 gap-4">
          <div>
            <h1 className="text-3xl sm:text-5xl font-black text-white uppercase tracking-widest mb-2">
              My <span className="text-amber-400">Vault</span>
            </h1>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.2em] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-400" /> Universal Verified Delivery &amp; Licensing Portal
            </p>
          </div>
          <div className="text-left md:text-right">
            <span className="block text-slate-400 text-[10px] uppercase tracking-widest mb-1">Authorized Account</span>
            <span className="block text-white font-black uppercase tracking-wider text-base sm:text-lg">{company}</span>
            <span className="block text-slate-400 font-mono text-xs">{email}</span>
          </div>
        </div>

        {/* ================================================================ */}
        {/* UNIVERSAL VERIFIED PURCHASES (PayPal, Crypto, Payoneer, Subs)    */}
        {/* ================================================================ */}
        {paidOrders.length > 0 && (
          <section className="mb-12">
            <h2 className="text-white font-black uppercase tracking-widest text-sm sm:text-base mb-5 flex items-center gap-2.5 border-b border-white/10 pb-3">
              <Package className="w-5 h-5 text-emerald-400" />
              Verified Purchases &amp; Instant Downloads ({paidOrders.length})
            </h2>

            <div className="flex flex-col gap-4">
              {paidOrders.map((order) => {
                const del = order.delivery;
                const isLocalAsset = Boolean(order.downloadUrl && order.downloadUrl.startsWith('/'));
                const orderPayloadForPdf = {
                  ...order.rawData,
                  id: order.id,
                  orderId: order.id,
                  clientEmail: email,
                  company: order.rawData?.company || company,
                  productName: order.productName,
                  price: order.price,
                  method: order.methodLabel,
                  isPaid: true,
                };
                const orderTier = detectOrderLicenseTier(orderPayloadForPdf);

                return (
                  <div
                    key={`${order.sourceCollection}:${order.docId}`}
                    className="bg-gradient-to-br from-[#182133] via-[#141c2b] to-[#0d121b] border border-emerald-400/30 hover:border-amber-400/55 rounded-3xl p-5 sm:p-7 shadow-xl transition-all"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[9.5px] font-black uppercase tracking-widest">
                            <CheckCircle className="w-3 h-3" /> VERIFIED PAID
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300 text-[9.5px] font-bold uppercase tracking-wider">
                            {order.methodLabel}
                          </span>
                          {Number(order.price) > 0 && (
                            <span className="px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/35 text-amber-300 text-[9.5px] font-black">
                              ${Number(order.price).toFixed(2)}
                            </span>
                          )}
                        </div>

                        <h3 className="text-base sm:text-lg font-black text-white uppercase tracking-wide leading-snug">
                          {order.productName}
                        </h3>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400 font-semibold">
                          <span className="inline-flex items-center gap-1.5 font-mono">
                            <Hash className="w-3.5 h-3.5 text-amber-400" /> ID: {order.id}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-sky-400" /> {formatOrderDate(order.rawDate)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 shrink-0">
                        {del.type === 'download' && order.downloadUrl && (
                          <a
                            href={order.downloadUrl}
                            {...(isLocalAsset ? { download: true } : {})}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-5 py-3.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 text-slate-950 font-black uppercase tracking-widest text-[10.5px] flex items-center justify-center gap-2 shadow-lg transition-all"
                          >
                            <DownloadCloud className="w-4 h-4 shrink-0" />
                            <span>Download Master Archive</span>
                          </a>
                        )}

                        {del.type === 'entitlement' && (
                          <>
                            <Link
                              to={del.launchRoute}
                              className="px-5 py-3.5 rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 hover:brightness-110 text-slate-950 font-black uppercase tracking-widest text-[10.5px] flex items-center justify-center gap-2 shadow-lg transition-all"
                            >
                              <Rocket className="w-4 h-4 shrink-0" />
                              <span>{del.launchLabel || 'Launch Unlocked Studio / Pass'}</span>
                              <ArrowUpRight className="w-4 h-4 shrink-0" />
                            </Link>
                            {del.secondaryRoute && (
                              <Link
                                to={del.secondaryRoute}
                                className="px-4 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-widest text-[10.5px] flex items-center justify-center gap-2 shadow-lg transition-all"
                              >
                                <Sparkles className="w-4 h-4 shrink-0" />
                                <span>{del.secondaryLabel}</span>
                              </Link>
                            )}
                          </>
                        )}

                        {del.type === 'bespoke' && (
                          <a
                            href={`mailto:info@aitoolsprosmart.com?subject=${encodeURIComponent(`Order Follow-Up: ${order.id} — ${order.productName}`)}`}
                            className="px-5 py-3.5 rounded-xl bg-amber-500/15 hover:bg-amber-400 text-amber-200 hover:text-slate-950 border border-amber-400/45 font-black uppercase tracking-widest text-[10.5px] flex items-center justify-center gap-2 transition-all"
                          >
                            <Mail className="w-4 h-4 shrink-0" />
                            <span>24h Production Desk</span>
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            openV10DocumentPrint({
                              orderData: orderPayloadForPdf,
                              tierOverride: orderTier,
                              withInvoice: true,
                              paymentOverride: 'paid',
                            })
                          }
                          className="px-4 py-3.5 rounded-xl bg-[#0f1522] hover:bg-sky-400 text-sky-300 hover:text-[#0b0e14] border border-sky-400/40 font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 transition-all cursor-pointer"
                        >
                          <FileCheck2 className="w-4 h-4 shrink-0" />
                          <span>Invoice + License PDF</span>
                        </button>
                      </div>
                    </div>

                    {/* If order includes selected UI/UX projects with resolved links, show them inline */}
                    {order.selectedProjects.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {order.selectedProjects.map((proj, pIdx) => (
                          <div
                            key={`${order.docId}-proj-${proj.id || pIdx}`}
                            className="flex items-center justify-between gap-2 bg-[#0d1320] border border-white/10 rounded-xl px-3.5 py-2.5"
                          >
                            <span className="text-xs font-bold text-white truncate">{proj.title}</span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {proj.psdLink && (
                                <a
                                  href={proj.psdLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-2.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-400 text-cyan-300 hover:text-black text-[9.5px] font-black uppercase"
                                >
                                  PSD
                                </a>
                              )}
                              {proj.driveLink && (
                                <a
                                  href={proj.driveLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-black text-[9.5px] font-black uppercase"
                                >
                                  ZIP
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ================================================================ */}
        {/* UI/UX PROJECT VAULT & PENDING PRO-FORMA SECTION                  */}
        {/* ================================================================ */}
        {hasCheckoutDoc && !isCheckoutDocPaid && !hasAnyPaidRecord && (
          <div className="bg-gradient-to-b from-[#171e2c] to-[#0d121b] border border-amber-400/30 rounded-3xl p-10 md:p-12 text-center shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
            <Clock className="w-16 h-16 text-amber-400 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(245,158,11,0.5)]" />
            <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-4">Awaiting Payment Verification</h2>
            <p className="text-slate-300 font-medium leading-relaxed max-w-lg mx-auto mb-8">
              Your request for <strong className="text-amber-400">{selectedPackage || productName}</strong> is securely logged.
              Master assets and official commercial licensing unlock automatically as soon as payment clears.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() =>
                  openV10DocumentPrint({
                    orderData: vaultOrderPayload,
                    tierOverride: detectedTier,
                    withInvoice: true,
                    paymentOverride: 'proforma',
                  })
                }
                className="px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#121722] font-black text-xs uppercase tracking-widest flex items-center gap-2 transition cursor-pointer shadow-lg"
              >
                <FileText className="w-4 h-4" /> Download B2B Pro-Forma Quote (PDF)
              </button>
            </div>
          </div>
        )}

        {hasCheckoutDoc && isCheckoutDocPaid && (resolvedProjects.length > 0 || isAdmin) && (
          <div className="flex flex-col gap-10">
            {/* Official Commercial License & Tax Invoice */}
            <div className="bg-gradient-to-br from-[#1a2233] via-[#171e2c] to-[#0d121b] border border-amber-400/35 rounded-3xl p-8 md:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.55)] relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-amber-400/[0.04] to-transparent pointer-events-none"></div>
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 relative z-10">
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-black uppercase tracking-widest mb-2">
                    ✓ Active Tier: {detectedTier === 'enterprise' ? 'Premium Global Enterprise' : 'Standard Commercial'}
                  </span>
                  <h2 className="text-xl font-black text-amber-400 uppercase tracking-widest mb-1">
                    Official Commercial License &amp; Tax Invoice
                  </h2>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">
                    Legally binds downloaded master assets to {company || email}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                  <button
                    type="button"
                    onClick={() =>
                      openV10DocumentPrint({
                        orderData: vaultOrderPayload,
                        tierOverride: detectedTier,
                        withInvoice: false,
                        paymentOverride: 'paid',
                      })
                    }
                    className="flex-1 sm:flex-initial px-5 py-3.5 rounded-xl bg-[#0f1522] hover:bg-sky-400 text-sky-300 hover:text-[#0b0e14] border border-sky-400/45 font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <FileText className="w-4 h-4" /> License Certificate Only
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      openV10DocumentPrint({
                        orderData: vaultOrderPayload,
                        tierOverride: detectedTier,
                        withInvoice: true,
                        paymentOverride: 'paid',
                      })
                    }
                    className="flex-1 sm:flex-initial px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#121722] font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-[0_0_25px_rgba(245,158,11,0.35)] cursor-pointer"
                  >
                    <FileCheck2 className="w-4 h-4" /> Invoice + Full License PDF
                  </button>
                </div>
              </div>
            </div>

            {/* Batch Download */}
            {hasMultipleFiles && (
              <div className="bg-gradient-to-b from-[#171e2c] to-[#0d121b] border border-blue-400/30 rounded-3xl p-8 shadow-xl">
                <div className="flex items-start gap-4 mb-6">
                  <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-400/30 shrink-0">
                    <AlertTriangle className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-white font-black uppercase tracking-widest mb-1">Sequential Download Protocol Active</h3>
                    <p className="text-slate-300 text-xs leading-relaxed max-w-2xl">
                      To prevent browser memory crashes from processing multiple massive 150MP Master files simultaneously, archives initiate sequentially <strong className="text-blue-400">every 10 seconds.</strong> Allow pop-ups and keep this tab open.
                    </p>
                  </div>
                </div>

                <button
                  onClick={startBatchDownload}
                  disabled={isBatchActive}
                  className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-[#121722] disabled:text-slate-500 text-white font-black uppercase tracking-widest py-5 rounded-xl flex items-center justify-center gap-3 transition-all cursor-pointer border border-blue-400/50 shadow-lg"
                >
                  {isBatchActive ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin text-blue-300" />
                      SYSTEM PROCESSING ({batchProgress} / {resolvedProjects.length})
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5" /> EXECUTE MASTER DOWNLOAD (ALL ASSETS)
                    </>
                  )}
                </button>

                {isBatchActive && (
                  <div className="w-full bg-[#121722] rounded-full h-1.5 mt-4 overflow-hidden">
                    <div
                      className="bg-blue-400 h-1.5 transition-all duration-500"
                      style={{ width: `${(batchProgress / resolvedProjects.length) * 100}%` }}
                    ></div>
                  </div>
                )}
              </div>
            )}

            {/* Individual UI/UX Vault Files */}
            <div>
              <h3 className="text-white font-black uppercase tracking-widest mb-6 flex items-center gap-3 border-b border-white/10 pb-4 mt-2">
                <Folder className="w-5 h-5 text-amber-400" /> UI/UX Project Source Archives ({resolvedProjects.length})
              </h3>

              <div className="grid grid-cols-1 gap-4">
                {resolvedProjects.map((project, index) => {
                  const isThisDownloading = isBatchActive && batchProgress === index + 1;
                  const isDone = isBatchActive && batchProgress > index + 1;

                  return (
                    <div key={project.id || index} className={`bg-gradient-to-b from-[#171e2c] to-[#0d121b] border rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 transition-all shadow-lg ${isThisDownloading ? 'border-blue-400 shadow-[0_0_25px_rgba(59,130,246,0.25)]' : 'border-white/10 hover:border-amber-400/40'}`}>
                      <div>
                        <h4 className="text-white font-black uppercase tracking-widest text-sm md:text-lg mb-1">{project.title}</h4>
                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Master 150MP &amp; PSD Archive</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                        {isThisDownloading && <span className="text-blue-400 text-[10px] font-black uppercase animate-pulse">Requesting...</span>}
                        {isDone && <CheckCircle className="w-4 h-4 text-emerald-400" />}

                        {project.psdLink && (
                          <a
                            href={project.psdLink}
                            target="_blank"
                            rel="noreferrer"
                            className="px-5 py-4 rounded-xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-2 border bg-cyan-500/10 text-cyan-400 border-cyan-400/30 hover:bg-cyan-400 hover:text-[#121722]"
                          >
                            <Layers className="w-4 h-4" /> Master PSD
                          </a>
                        )}

                        {project.driveLink ? (
                          <a
                            href={project.driveLink}
                            target="_blank"
                            rel="noreferrer"
                            className={`px-6 py-4 rounded-xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-2 shadow-lg border ${isThisDownloading ? 'bg-blue-600/20 text-blue-300 border-blue-400/50' : 'bg-[#121722] hover:bg-amber-400 text-white hover:text-[#121722] border-white/15 hover:border-amber-400'}`}
                          >
                            <DownloadCloud className="w-4 h-4" /> {isThisDownloading ? 'INITIATING' : 'Download ZIP'}
                          </a>
                        ) : (
                          <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest px-4 py-2 bg-[#121722] rounded-lg border border-white/10">
                            Link Pending
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default V10MyVault;
