// ============================================================================
// POČETAK FAJLA: src/V8SecureCheckout.jsx (STRICT FIREBASE GATE + $99 VIP ORDER BUMP)
// ============================================================================
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { db, auth } from './firebase';
import { collection, addDoc, serverTimestamp, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck, X, CheckCircle, Bitcoin, CreditCard, Link as LinkIcon,
  Download, FileText, Radar, Crown, Briefcase, Rocket, Package, ChevronDown, Box, Lock, Clock, Sparkles, AlertTriangle,
  ArrowUpRight, FolderOpen, Mail
} from 'lucide-react';
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { isV10AdminUser } from './dodatno/V10AdminMediaGuard';
import { classifyOrderDelivery, lookupProtectedVaultUrl } from './utils/v10DeliveryResolver';
import V10CorporateQuoteGuideModal from './dodatno/V10CorporateQuoteGuideModal';
import V10IPClearancePreviewModal from './dodatno/V10IPClearancePreviewModal';
import {
  EXCLUSIVE_BUYOUT_PRICE,
  EXCLUSIVE_BUYOUT_NUMERIC,
  VIP_CROSS_SELL_PRICE,
  resolveSmartCrossSellOffer,
  resolveCrossSellDownloadUrl,
  recordExclusiveBuyoutRetirement,
  issueClearanceCertificateRecord,
  generateIPClearanceCertificatePdf,
  getLicenseTierDisplayName
} from './dodatno/V10B2BConversionEngine';

const countryList = [
  "Australia", "Austria", "Belgium", "Canada", "Denmark", "Finland", "France", "Germany", "Ireland", "Italy", "Japan", "Luxembourg", "Netherlands", "New Zealand", "Norway", "Qatar", "Saudi Arabia", "Singapore", "Spain", "Sweden", "Switzerland", "United Arab Emirates", "United Kingdom", "United States", "Other", "Serbia"
];

const getBackendUrl = () => {
  const configured = (import.meta.env.VITE_BACKEND_URL || '').trim().replace(/\/+$/, '');
  return configured || "https://aitoolsprosmart-becend-production.up.railway.app";
};
const parsePriceValue = (raw) => {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : 0;
  const cleaned = String(raw ?? '').replace(/[^0-9.-]/g, '');
  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
};
const N8N_WHATSAPP_WEBHOOK = "https://aitools-n8n.app.n8n.cloud/webhook/v10-sale-alert";
const TIER_ICONS = [Rocket, Briefcase, Crown, Package];
const VIP_ORDER_BUMP_PRICE = VIP_CROSS_SELL_PRICE;

const STOCK_MOCKUP_COLLECTIONS = new Set([
  'v8_stock_paketi',
  'v8_stock2_paketi',
  'v8_standard_mockups',
  'v8_mockup_vault_links',
  'v8_stock_vault_links'
]);

const STUDIO_ALIAS_ROUTE_RE =
  /^\/(pdf-translator|product-3d-studio|scroll-engine-studio|ad-preflight-lab|ad-campaign-engine|mockup-composer|prepress-preflight|asset-cleanroom|brand-book-engine|brand-book-studio|culinary-studio|ux-audit-studio|before-after-studio|client-vault|agency-pitch-deck|scope-gatekeeper|onboarding-validator|retainer-roi-studio|ip-clearance-dossier|campaign-localizer|sow-profit-architect|packaging-dieline-studio|storyboard-animatic-studio|client-proofing-room|ip-provenance-vault)(\/|$)/i;

const isStudioSoftwareCheckout = ({
  disableExclusiveBuyout = false,
  productCategory = '',
  paketId = '',
  productName = '',
  sourceCollection = '',
  availableTiers = []
}) => {
  if (disableExclusiveBuyout) return true;
  if (String(productCategory || '').trim().toLowerCase() === 'software_studio') return true;

  const normalizedCollection = String(sourceCollection || '').trim().toLowerCase();
  if (normalizedCollection && STOCK_MOCKUP_COLLECTIONS.has(normalizedCollection)) {
    return false;
  }

  const normalizedId = String(paketId || '').trim().toLowerCase();
  if (normalizedId.startsWith('v10-')) return true;

  if (typeof window !== 'undefined') {
    const pathname = String(window.location?.pathname || '').toLowerCase();
    if (pathname === '/apps' || pathname.startsWith('/apps/') || STUDIO_ALIAS_ROUTE_RE.test(pathname)) {
      return true;
    }
  }

  const tierText = Array.isArray(availableTiers)
    ? availableTiers.map((t) => `${t?.id || ''} ${t?.name || ''} ${t?.desc || ''}`).join(' ')
    : '';
  const combinedName = `${productName || ''} ${tierText}`;
  if (/\b(v10\s*enterprise\s*pdf\s*translator|white-?label\s*source|non-?exclusive\s*agency\s*white-?label|agency\s*all-?access|pro\s*studio\s*saas|source\s*code)\b/i.test(combinedName)) {
    return true;
  }

  return false;
};

const isFirebasePaymentConfirmed = (data) => {
  if (!data) return false;
  const statusUpper = String(data.status || '').toUpperCase();
  return (
    data.isPaid === true ||
    statusUpper === 'PAID' ||
    statusUpper === 'PLAĆENO' ||
    statusUpper === 'PLACENO' ||
    statusUpper === 'COMPLETED' ||
    statusUpper === 'ACTIVE'
  );
};

const V8SecureCheckout = ({
  isOpen,
  onClose,
  portalTarget,
  paketId = null,
  productName,
  price,
  zipLink = "",
  licenseTier = null,
  availableTiers = [],
  projectImage = "/v8-secure-blue.webp",
  selectedProjects = [],
  preselectedCrossSell = false,
  crossSellOfferOverride = null,
  quoteCode = "",
  buyerCompany = "",
  quoteItems = [],
  sourceCollection = "",
  disableExclusiveBuyout = false,
  productCategory = "",
  simulateBuyerView = false,
  onPaymentSuccess = null
}) => {
  const [user, setUser] = useState(() => (auth.currentUser && !auth.currentUser.isAnonymous ? auth.currentUser : null));

  const exclusiveBuyoutDisabled = isStudioSoftwareCheckout({
    disableExclusiveBuyout,
    productCategory,
    paketId,
    productName,
    sourceCollection,
    availableTiers
  });

  const hasMultipleTiers = availableTiers && availableTiers.length > 0;
  const defaultTierId = hasMultipleTiers ? availableTiers[0].id : 'default';

  const [selectedTier, setSelectedTier] = useState(defaultTierId);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [orderBumpSelected, setOrderBumpSelected] = useState(Boolean(preselectedCrossSell));
  const [exclusiveBuyoutUpgraded, setExclusiveBuyoutUpgraded] = useState(
    !exclusiveBuyoutDisabled && String(licenseTier || '').toLowerCase() === 'buyout'
  );

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [companyField, setCompanyField] = useState(buyerCompany || '');
  const [email, setEmail] = useState(() => auth.currentUser?.email || '');
  const [country, setCountry] = useState('');

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPayPalModal, setShowPayPalModal] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const paymentSuccessNotifiedRef = useRef(false);

  const [firebaseVerifiedPaid, setFirebaseVerifiedPaid] = useState(false);
  const [vaultLookupFinished, setVaultLookupFinished] = useState(false);
  const [verifiedDownloadUrl, setVerifiedDownloadUrl] = useState(null);
  const [verifiedCrossSellUrl, setVerifiedCrossSellUrl] = useState(null);
  const [issuedCertificate, setIssuedCertificate] = useState(null);
  const [buyoutRetiredConfirmed, setBuyoutRetiredConfirmed] = useState(false);
  const [pendingVerificationRef, setPendingVerificationRef] = useState(null);
  const [adminUnlocking, setAdminUnlocking] = useState(false);
  const [adminBypassUnlocked, setAdminBypassUnlocked] = useState(false);
  const isAdmin = !simulateBuyerView && isV10AdminUser(user);

  const activeTierObj = hasMultipleTiers ? availableTiers.find(t => t.id === selectedTier) : null;
  const rawBasePrice = hasMultipleTiers ? activeTierObj?.price : price;
  const baseActiveName = hasMultipleTiers ? activeTierObj?.name : productName;
  const activeIsMonthly = hasMultipleTiers ? Boolean(activeTierObj?.isMonthly) : false;
  const activePlanId = hasMultipleTiers ? activeTierObj?.planId : null;

  const isBuyoutLicense =
    !exclusiveBuyoutDisabled &&
    (exclusiveBuyoutUpgraded ||
      String(licenseTier || '').toLowerCase() === 'buyout' ||
      /EXCLUSIVE.*BUYOUT|RETIRE/i.test(String(baseActiveName || '')));

  const rawBasePriceNum = parsePriceValue(rawBasePrice);
  const baseActivePriceNum = isBuyoutLicense ? parsePriceValue(EXCLUSIVE_BUYOUT_PRICE) : rawBasePriceNum;

  const smartCrossSellOffer =
    crossSellOfferOverride ||
    resolveSmartCrossSellOffer({
      productName: baseActiveName,
      scenes: quoteItems,
      selectedProjects
    });

  const canShowOrderBump = !activeIsMonthly && baseActivePriceNum > 0 && Boolean(smartCrossSellOffer);
  const canToggleExclusiveBuyout =
    !exclusiveBuyoutDisabled &&
    !activeIsMonthly &&
    rawBasePriceNum > 0 &&
    rawBasePriceNum < EXCLUSIVE_BUYOUT_NUMERIC &&
    String(licenseTier || '').toLowerCase() !== 'buyout';

  const activePrice = (
    baseActivePriceNum + (canShowOrderBump && orderBumpSelected ? VIP_ORDER_BUMP_PRICE : 0)
  ).toFixed(2);
  const isWhiteLabelSoftwareTier =
    exclusiveBuyoutDisabled &&
    (/white-?label|source/i.test(`${paketId || ''} ${baseActiveName || ''} ${activeTierObj?.desc || ''}`) ||
      String(licenseTier || '').toLowerCase() === 'whitelabel');

  const effectiveLicenseTier = isBuyoutLicense
    ? 'buyout'
    : isWhiteLabelSoftwareTier
    ? 'whitelabel'
    : licenseTier && !(exclusiveBuyoutDisabled && String(licenseTier).toLowerCase() === 'buyout')
    ? licenseTier
    : (/ENTERPRISE|BESPOKE/i.test(String(baseActiveName || '')) || (!/STANDARD COMMERCIAL/i.test(String(baseActiveName || '')) && rawBasePriceNum >= 299))
    ? 'enterprise'
    : 'standard';

  const activeName =
    (isBuyoutLicense && !/EXCLUSIVE.*BUYOUT/i.test(String(baseActiveName || ''))
      ? `${baseActiveName} — [EXCLUSIVE MARKET BUYOUT — RETIRED]`
      : baseActiveName) +
    (canShowOrderBump && orderBumpSelected && smartCrossSellOffer
      ? ` + [VIP ADD-ON: ${smartCrossSellOffer.shortTitle} +$${VIP_ORDER_BUMP_PRICE}]`
      : '');

  const isEnterpriseLicense =
    effectiveLicenseTier === 'enterprise' || effectiveLicenseTier === 'whitelabel' || isBuyoutLicense;
  const resolvedLicenseName = getLicenseTierDisplayName(effectiveLicenseTier);
  const resolvedLicensePdf = isEnterpriseLicense
    ? '/PREMIUM ENTERPRISE LICENSE.pdf'
    : '/V8_COMMERCIAL_LICENSE.pdf';

  const paypalClientId = (import.meta.env.VITE_PAYPAL_CLIENT_ID || '').trim();
  const initialOptions = {
    "client-id": paypalClientId || "sb",
    currency: "USD",
    intent: activeIsMonthly ? "subscription" : "capture",
    vault: Boolean(activeIsMonthly)
  };

  const fetchProtectedZipAfterPaid = async (docData) => {
    return lookupProtectedVaultUrl(db, {
      paketId,
      docData,
      fallbackZipLink: zipLink
    });
  };

  const sendWhatsAppSaleAlert = async (methodLabel, customProductName = null, customPrice = null) => {
    try {
      const fullBuyerName = `${firstName} ${lastName}`.trim() || 'B2B Client';
      const buyerWithCountry = country ? `${fullBuyerName} (${country})` : fullBuyerName;
      const finalProduct = customProductName || (hasMultipleTiers ? `${productName} - ${activeName}` : activeName);
      const finalAmount = customPrice || activePrice;

      await fetch(N8N_WHATSAPP_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel: 'WhatsApp',
          buyer: buyerWithCountry,
          email: email || user?.email || 'Nepoznat email',
          product: finalProduct,
          license: resolvedLicenseName,
          orderBumpIncluded: Boolean(canShowOrderBump && orderBumpSelected),
          amount: String(finalAmount).startsWith('$') ? String(finalAmount) : `$${finalAmount}`,
          method: methodLabel
        })
      });
    } catch (err) {
      console.warn('WhatsApp webhook notification skipped:', err);
    }
  };

  const triggerGoogleAnalyticsPurchase = (transactionId, finalPrice) => {
    if (typeof window !== "undefined" && window.gtag) {
      window.gtag("event", "purchase", {
        transaction_id: transactionId,
        value: Number(finalPrice),
        currency: "USD",
        items: [{ item_id: paketId || selectedTier, item_name: activeName, item_variant: resolvedLicenseName, price: Number(finalPrice), quantity: 1 }]
      });
    }
  };

  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setEmail(currentUser?.email || '');
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setLoading(false);
      setSuccess(false);
      setShowPayPalModal(false);
      setCheckoutError('');
      paymentSuccessNotifiedRef.current = false;
      setOrderBumpSelected(Boolean(preselectedCrossSell));
      setExclusiveBuyoutUpgraded(!exclusiveBuyoutDisabled && String(licenseTier || '').toLowerCase() === 'buyout');
      setFirebaseVerifiedPaid(false);
      setVaultLookupFinished(false);
      setVerifiedDownloadUrl(null);
      setVerifiedCrossSellUrl(null);
      setIssuedCertificate(null);
      setBuyoutRetiredConfirmed(false);
      setPendingVerificationRef(null);
      setAdminUnlocking(false);
      setAdminBypassUnlocked(false);
      if (hasMultipleTiers) setSelectedTier(defaultTierId);
    } else {
      setOrderBumpSelected(Boolean(preselectedCrossSell));
      setExclusiveBuyoutUpgraded(!exclusiveBuyoutDisabled && String(licenseTier || '').toLowerCase() === 'buyout');
      if (buyerCompany) setCompanyField(buyerCompany);
    }
  }, [isOpen, defaultTierId, hasMultipleTiers, preselectedCrossSell, licenseTier, buyerCompany, exclusiveBuyoutDisabled]);

  const finalizePostPurchaseFulfillment = async (orderIdRef = '') => {
    const assetIdsList = [
      paketId,
      ...(Array.isArray(quoteItems) ? quoteItems.map((it) => it.uid || it.paketId).filter(Boolean) : []),
      ...(Array.isArray(selectedProjects) ? selectedProjects.map((p) => p.id).filter(Boolean) : [])
    ].filter(Boolean);

    // 1. Unlock Cross-Sell Google Drive Delivery if selected
    if (canShowOrderBump && orderBumpSelected && smartCrossSellOffer) {
      const addonUrl = await resolveCrossSellDownloadUrl(smartCrossSellOffer);
      if (addonUrl) setVerifiedCrossSellUrl(addonUrl);
    }

    // 2. Issue & Record Official IP-Safe & Legal Clearance Certificate (V10-CERT-XXXX)
    let certRecord = issuedCertificate;
    if (!certRecord) {
      certRecord = await issueClearanceCertificateRecord({
        buyerName: `${firstName} ${lastName}`.trim() || user?.displayName || 'Authorized Commercial Licensee',
        buyerCompany: companyField.trim(),
        buyerEmail: email || user?.email || '',
        productName: activeName,
        paketId: paketId || quoteCode || 'V10-ASSET',
        assetIds: assetIdsList,
        licenseTier: effectiveLicenseTier,
        orderId: orderIdRef || pendingVerificationRef?.docId || '',
        quoteCode,
        crossSellOffer: canShowOrderBump && orderBumpSelected ? smartCrossSellOffer : null
      });
      setIssuedCertificate(certRecord);
    }

    // 3. If $1,290 Exclusive Market Buyout -> Immediately Retire Asset/Bundle From Public Store
    if (isBuyoutLicense && !buyoutRetiredConfirmed) {
      await recordExclusiveBuyoutRetirement({
        paketId: paketId || quoteCode || '',
        assetIds: assetIdsList,
        productName: baseActiveName,
        buyerEmail: email || user?.email || '',
        buyerCompany: companyField.trim() || `${firstName} ${lastName}`.trim(),
        orderId: orderIdRef || pendingVerificationRef?.docId || '',
        certificateId: certRecord?.certificateId || '',
        sourceCollection
      });
      setBuyoutRetiredConfirmed(true);
    }
  };

  useEffect(() => {
    if (!pendingVerificationRef?.collectionName || !pendingVerificationRef?.docId) return;

    const targetRef = doc(db, pendingVerificationRef.collectionName, pendingVerificationRef.docId);
    const unsub = onSnapshot(targetRef, async (docSnap) => {
      if (!docSnap.exists()) return;
      const data = docSnap.data();

      if (isFirebasePaymentConfirmed(data)) {
        try {
          const safeUrl = await fetchProtectedZipAfterPaid(data);
          if (safeUrl) {
            setVerifiedDownloadUrl(safeUrl);
          }
        } finally {
          setVaultLookupFinished(true);
          setFirebaseVerifiedPaid(true);
        }
        await finalizePostPurchaseFulfillment(pendingVerificationRef.docId);
        triggerGoogleAnalyticsPurchase(pendingVerificationRef.docId, activePrice);
        if (typeof onPaymentSuccess === 'function' && !paymentSuccessNotifiedRef.current) {
          paymentSuccessNotifiedRef.current = true;
          onPaymentSuccess({ orderId: pendingVerificationRef.docId, amount: activePrice, productName: activeName });
        }
      }
    });

    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingVerificationRef, activePrice]);

  const handleAdminInstantUnlock = async () => {
    if (!isAdmin || adminUnlocking) return;
    setAdminUnlocking(true);
    try {
      const safeUrl = await fetchProtectedZipAfterPaid({});
      setVerifiedDownloadUrl(safeUrl || null);
      setVaultLookupFinished(true);
      setAdminBypassUnlocked(true);
      setFirebaseVerifiedPaid(true);
      await finalizePostPurchaseFulfillment(`ADMIN_${Date.now()}`);
      setSuccess(true);
    } finally {
      setAdminUnlocking(false);
    }
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setCheckoutError('');
    if (!user || !firstName || !lastName || !country || !email) {
      setCheckoutError("Please complete all required billing fields before continuing.");
      return;
    }
    if (Number(activePrice) <= 0) {
      setCheckoutError("Invalid package price detected. Please re-select the package and try again.");
      return;
    }

    setLoading(true);
    const finalProductName = hasMultipleTiers && productName !== baseActiveName
      ? `${productName} - ${activeName}`
      : activeName;

    try {
      if (paymentMethod === 'payoneer' || paymentMethod === 'b2b') {
        const docRef = await addDoc(collection(db, "v8_payoneer_requests"), {
          uid: user.uid,
          paketId: paketId || null,
          ime: `${firstName} ${lastName}`.trim(),
          email: email,
          clientEmail: email,
          firstName,
          lastName,
          country,
          zeliPaket: finalProductName,
          productName: finalProductName,
          licenseType: resolvedLicenseName,
          licensePdf: resolvedLicensePdf,
          orderBump99: Boolean(canShowOrderBump && orderBumpSelected),
          cenaPaketa: activePrice,
          price: activePrice,
          zipLink: zipLink || '',
          isMonthly: activeIsMonthly,
          method: "payoneer",
          handledBy: "info@aitoolsprosmart.com",
          status: "pending",
          isPaid: false,
          requestDate: serverTimestamp(),
          vreme: serverTimestamp(),
          selectedProjects: selectedProjects
        });
        void sendWhatsAppSaleAlert('Payoneer B2B Invoice Request (PENDING PAYMENT)', finalProductName, activePrice);
        setPendingVerificationRef({ collectionName: "v8_payoneer_requests", docId: docRef.id });
        setSuccess(true);
        setLoading(false);
      } else if (paymentMethod === 'crypto') {
        const docRef = await addDoc(collection(db, "v8_crypto_requests"), {
          uid: user.uid,
          paketId: paketId || null,
          clientEmail: email,
          email: email,
          firstName,
          lastName,
          country,
          productName: finalProductName,
          licenseType: resolvedLicenseName,
          licensePdf: resolvedLicensePdf,
          orderBump99: Boolean(canShowOrderBump && orderBumpSelected),
          price: activePrice,
          zipLink: zipLink || '',
          isMonthly: activeIsMonthly,
          method: "crypto",
          status: "initiating_gateway",
          isPaid: false,
          requestDate: serverTimestamp(),
          selectedProjects: selectedProjects
        });
        void sendWhatsAppSaleAlert('Crypto Checkout Initiated (WAITING BLOCKCHAIN)', finalProductName, activePrice);
        const response = await fetch(`${getBackendUrl()}/api/crypto-checkout`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: docRef.id,
            uid: user.uid,
            paketId: paketId || null,
            clientEmail: email,
            productName: finalProductName,
            licenseType: resolvedLicenseName,
            price: activePrice,
            zipLink: zipLink || ''
          })
        });
        const data = await response.json().catch(() => ({}));
        if (response.ok && data.paymentUrl) {
          window.open(data.paymentUrl, '_blank', 'noopener,noreferrer');
          setPendingVerificationRef({ collectionName: "v8_crypto_requests", docId: docRef.id });
          setSuccess(true);
          setLoading(false);
        } else {
          setCheckoutError(data?.error || `Crypto gateway error (HTTP ${response.status}). Please try Card/PayPal or B2B Link.`);
          setLoading(false);
        }
      }
    } catch (error) {
      console.error("Error:", error);
      setCheckoutError(error?.message || "An error occurred while initiating payment. Please try again.");
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <PayPalScriptProvider key={activeIsMonthly ? 'v8-paypal-sub' : 'v8-paypal-cap'} options={initialOptions}>
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[9999999] flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4 sm:p-8 font-sans">

            <motion.div
              initial={{ scale: 0.95, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 20, opacity: 0 }}
              className="bg-white w-full max-w-6xl rounded-[2.5rem] border border-slate-200 shadow-[0_20px_80px_rgba(0,0,0,0.1)] flex flex-col md:flex-row relative overflow-hidden h-auto min-h-[600px] max-h-[95vh] overflow-y-auto"
            >

              <div className="w-full md:w-2/3 flex flex-col md:flex-row p-6 sm:p-8 md:p-10 gap-8">
                {portalTarget && (
                  <button type="button" aria-label="Close checkout" onClick={onClose}
                    className="md:hidden self-end -mb-6 p-2 rounded-full bg-slate-100 text-slate-700">
                    <X size={20} />
                  </button>
                )}

                <div className="w-full md:w-1/2 flex flex-col">
                  <h2 className="text-slate-500 text-[11px] font-black uppercase tracking-widest mb-5 flex items-center gap-2">
                    <Box className="w-4 h-4 text-blue-600" /> {hasMultipleTiers ? 'Select License' : 'Selected Asset & License'}
                  </h2>

                  <div className="flex flex-col gap-4">
                    {hasMultipleTiers ? (
                      availableTiers.map((tier, idx) => {
                        const IconComponent = TIER_ICONS[idx % TIER_ICONS.length];
                        return (
                          <button
                            key={tier.id}
                            type="button"
                            onClick={() => setSelectedTier(tier.id)}
                            className={`text-left p-5 rounded-2xl border transition-all duration-300 relative overflow-hidden cursor-pointer ${
                              selectedTier === tier.id
                                ? 'bg-blue-50/50 border-blue-500 shadow-[0_10px_20px_rgba(59,130,246,0.1)] ring-1 ring-blue-500'
                                : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            {selectedTier === tier.id && <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-blue-500"></div>}
                            <div className="flex items-center gap-3 mb-1.5">
                              <IconComponent className={`w-5 h-5 ${selectedTier === tier.id ? 'text-blue-600' : 'text-slate-400'}`} />
                              <h3 className={`font-black uppercase tracking-wider text-sm ${selectedTier === tier.id ? 'text-blue-900' : 'text-slate-700'}`}>{tier.name}</h3>
                            </div>
                            <p className="text-slate-500 text-[10px] uppercase tracking-widest mb-3 ml-8">{tier.desc}</p>
                            <div className="text-slate-900 font-black text-2xl ml-8 flex items-baseline gap-1">
                              ${tier.price} {tier.isMonthly && <span className="text-xs text-slate-400 font-bold uppercase">/mo</span>}
                            </div>
                          </button>
                        );
                      })
                    ) : (
                      <div className={`text-left p-6 rounded-2xl border shadow-[0_10px_20px_rgba(59,130,246,0.05)] relative overflow-hidden ${
                        isBuyoutLicense
                          ? 'bg-gradient-to-br from-amber-100/90 via-amber-50 to-yellow-50 border-amber-500 ring-2 ring-amber-400/50'
                          : isEnterpriseLicense
                          ? 'bg-amber-50/60 border-amber-400'
                          : 'bg-blue-50 border-blue-300'
                      }`}>
                        <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${isBuyoutLicense ? 'bg-amber-600' : isEnterpriseLicense ? 'bg-amber-500' : 'bg-blue-500'}`}></div>
                        <div className="flex items-center gap-3 mb-2.5">
                          {isBuyoutLicense ? (
                            <Lock className="w-6 h-6 text-amber-700 shrink-0" />
                          ) : isEnterpriseLicense ? (
                            <Crown className="w-6 h-6 text-amber-600 shrink-0" />
                          ) : (
                            <ShieldCheck className="w-6 h-6 text-blue-600 shrink-0" />
                          )}
                          <h3 className="text-slate-900 font-black uppercase tracking-wider text-sm leading-snug">{baseActiveName}</h3>
                        </div>

                        <p className={`text-[10px] font-black uppercase tracking-widest mb-2 ml-9 ${
                          isBuyoutLicense ? 'text-amber-900' : isEnterpriseLicense ? 'text-amber-800' : 'text-blue-800'
                        }`}>
                          {resolvedLicenseName}
                        </p>

                        <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-3 ml-9">
                          <Lock className="w-3.5 h-3.5 text-emerald-600" />
                          {isBuyoutLicense ? 'Immediate Retirement From Store Upon Settlement' : 'Instant Unlock After Payment Verification'}
                        </p>

                        <div className="text-slate-900 font-black text-3xl ml-9">${activePrice}</div>
                      </div>
                    )}

                    {/* NON-EXCLUSIVE AGENCY WHITE-LABEL & SOURCE LICENSE CLARITY NOTICE */}
                    {isWhiteLabelSoftwareTier && !success && (
                      <div className="p-3.5 rounded-2xl border border-emerald-300 bg-emerald-50/70 text-left space-y-1">
                        <div className="flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-wider text-emerald-950">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          Non-Exclusive Agency White-Label &amp; Source License
                        </div>
                        <p className="text-[11px] text-slate-700 leading-snug">
                          Rebrand and self-host for your agency &amp; client campaigns. Creator retains full IP ownership and continues selling this app on aitoolsprosmart.com. Resale or redistribution of raw source code on marketplaces is prohibited.
                        </p>
                      </div>
                    )}

                    {/* EXCLUSIVE MARKET BUYOUT ($1,290 — RETIRE FROM STORE) UPGRADE OPTION */}
                    {canToggleExclusiveBuyout && !success && (
                      <label
                        className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer select-none flex items-start gap-3 ${
                          exclusiveBuyoutUpgraded
                            ? 'bg-amber-100/80 border-amber-600 shadow-md'
                            : 'bg-amber-50/40 border-amber-300 hover:border-amber-500'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={exclusiveBuyoutUpgraded}
                          onChange={(e) => setExclusiveBuyoutUpgraded(e.target.checked)}
                          className="mt-1 w-4 h-4 accent-amber-600 rounded cursor-pointer shrink-0"
                        />
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-950">
                            <Crown className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            Exclusive Market Buyout — $1,290 (Retire From Store)
                          </div>
                          <p className="text-[11px] text-slate-700 leading-snug">
                            Full Exclusive Commercial Buyout — immediately retires this asset/bundle from the public store so no competitor can buy it.
                          </p>
                        </div>
                      </label>
                    )}

                    {/* PRE-PURCHASE IP-SAFE CERTIFICATE SPECIMEN + OFFICIAL B2B QUOTE PDF */}
                    {!success && (
                      <div className="flex flex-col gap-2">
                        <V10CorporateQuoteGuideModal
                          compactButton
                          lightTheme
                          disableExclusiveBuyout={exclusiveBuyoutDisabled}
                          paketId={paketId || ''}
                          scenes={quoteItems}
                          mixCode={quoteCode}
                          defaultEmail={email || user?.email || ''}
                          defaultTier={effectiveLicenseTier}
                          priceStandard={String(rawBasePrice || 149)}
                          priceEnterprise={String(Math.max(Number(rawBasePrice || 149), 349))}
                          priceBuyout={EXCLUSIVE_BUYOUT_PRICE}
                          packageTitleOverride={baseActiveName || 'Visionary Factory V10 Bundle'}
                          previewUrl={projectImage}
                          crossSellOffer={smartCrossSellOffer}
                          crossSellSelected={orderBumpSelected}
                          buttonLabel="Download Official B2B Quote (PDF)"
                          className="w-full"
                        />
                        <V10IPClearancePreviewModal
                          productName={baseActiveName || 'Visionary Factory V10 Bundle'}
                          licenseTier={effectiveLicenseTier}
                          assetIds={paketId ? [paketId] : []}
                          compact
                          lightTheme
                          className="w-full justify-center"
                        />
                      </div>
                    )}

                    {/* SMART ONE-CLICK VIP CROSS-SELL ("ORDER BUMP" +$99) */}
                    {canShowOrderBump && !success && smartCrossSellOffer && (
                      <label
                        className={`p-4 rounded-2xl border-2 transition-all cursor-pointer select-none flex items-start gap-3 ${
                          orderBumpSelected
                            ? 'bg-emerald-50 border-emerald-500 shadow-md'
                            : 'bg-slate-50 border-dashed border-amber-400/90 hover:bg-amber-50/40'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={orderBumpSelected}
                          onChange={(e) => setOrderBumpSelected(e.target.checked)}
                          className="mt-1 w-4 h-4 accent-emerald-600 rounded cursor-pointer shrink-0"
                        />
                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-wider text-amber-900">
                              <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                              {smartCrossSellOffer.badge}
                            </span>
                            <span className="text-xs font-black text-emerald-700 shrink-0">
                              +${VIP_ORDER_BUMP_PRICE}{' '}
                              <span className="line-through text-slate-400 text-[10px]">${smartCrossSellOffer.regularPrice}</span>
                            </span>
                          </div>
                          <div className="text-xs font-black text-slate-900 leading-snug">
                            {smartCrossSellOffer.title}
                          </div>
                          <p className="text-[11px] text-slate-600 leading-snug font-medium">
                            {smartCrossSellOffer.description} Both Google Drive .ZIP packages unlock immediately upon payment.
                          </p>
                        </div>
                      </label>
                    )}

                    <AnimatePresence>
                      {paymentMethod === 'payoneer' && (
                        <motion.div
                          initial={{ opacity: 0, height: 0, y: -10 }}
                          animate={{ opacity: 1, height: 'auto', y: 0 }}
                          exit={{ opacity: 0, height: 0, y: -10 }}
                          transition={{ duration: 0.3, ease: "easeOut" }}
                          className="overflow-hidden"
                        >
                          <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-500 flex gap-3 items-start shadow-sm">
                            <div className="p-2 rounded-xl bg-amber-500 text-white flex-shrink-0 mt-0.5">
                              <Clock className="w-4 h-4" />
                            </div>
                            <div className="flex flex-col gap-1">
                              <h4 className="text-slate-950 text-xs font-black uppercase tracking-wider">
                                Payoneer B2B Protocol
                              </h4>
                              <p className="text-slate-900 text-xs font-semibold leading-relaxed">
                                Access unlocks <strong className="font-black text-amber-900 underline">strictly after balance settlement</strong> (6–12h). Your ZIP &amp; License PDF unlock automatically.
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                  </div>
                </div>

                <div className="w-full md:w-1/2 flex flex-col">
                  <h2 className="text-slate-500 text-[11px] font-black uppercase tracking-widest mb-5 flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Billing Info
                    </span>
                    <span className="text-slate-900 font-black text-sm">Total: ${activePrice}</span>
                  </h2>

                  <div className="flex gap-3 mb-6">
                    <button type="button" onClick={() => setPaymentMethod('card')} className={`flex-1 py-3.5 flex flex-col items-center justify-center gap-1.5 rounded-xl border transition-all cursor-pointer ${paymentMethod === 'card' ? 'bg-blue-50 border-blue-600 text-blue-800 ring-2 ring-blue-500/30' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'}`}>
                      <CreditCard className="w-5 h-5" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Card</span>
                    </button>
                    <button type="button" onClick={() => setPaymentMethod('payoneer')} className={`flex-1 py-3.5 flex flex-col items-center justify-center gap-1.5 rounded-xl border transition-all cursor-pointer ${paymentMethod === 'payoneer' ? 'bg-amber-50 border-amber-500 text-slate-950 ring-2 ring-amber-500/40 shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'}`}>
                      <LinkIcon className={`w-5 h-5 ${paymentMethod === 'payoneer' ? 'text-amber-600' : ''}`} />
                      <span className="text-[10px] font-black uppercase tracking-widest">B2B Link</span>
                    </button>
                    <button type="button" onClick={() => setPaymentMethod('crypto')} className={`flex-1 py-3.5 flex flex-col items-center justify-center gap-1.5 rounded-xl border transition-all cursor-pointer ${paymentMethod === 'crypto' ? 'bg-blue-50 border-blue-600 text-blue-800 ring-2 ring-blue-500/30' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'}`}>
                      <Bitcoin className="w-5 h-5" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Crypto</span>
                    </button>
                  </div>

                  {success ? (() => {
                    const deliveryInfo = classifyOrderDelivery({
                      paketId,
                      productName: activeName,
                      downloadUrl: verifiedDownloadUrl || '',
                      productCategory,
                      disableExclusiveBuyout: exclusiveBuyoutDisabled
                    });
                    const confirmedOrderId =
                      pendingVerificationRef?.docId || issuedCertificate?.orderId || 'VERIFIED';
                    const isLocalAsset = Boolean(verifiedDownloadUrl && verifiedDownloadUrl.startsWith('/'));

                    return (
                    <div className="flex flex-col items-center justify-center py-6 flex-grow">
                      {firebaseVerifiedPaid && (vaultLookupFinished || adminBypassUnlocked) ? (
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center w-full">
                          <div className={`w-16 h-16 rounded-full flex items-center justify-center border mb-4 shadow-sm ${
                            deliveryInfo.type === 'download'
                              ? 'bg-emerald-50 border-emerald-200'
                              : deliveryInfo.type === 'entitlement'
                              ? 'bg-blue-50 border-blue-200'
                              : 'bg-amber-50 border-amber-300'
                          }`}>
                            {deliveryInfo.type === 'download' ? (
                              <Download className="w-8 h-8 text-emerald-500 animate-bounce" />
                            ) : deliveryInfo.type === 'entitlement' ? (
                              <Rocket className="w-8 h-8 text-blue-600" />
                            ) : (
                              <CheckCircle className="w-8 h-8 text-amber-600" />
                            )}
                          </div>

                          <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[9.5px] font-black uppercase tracking-widest mb-2">
                            {adminBypassUnlocked ? 'ADMIN MASTER UNLOCK' : deliveryInfo.badge}
                          </span>

                          <h2 className="text-lg sm:text-xl font-black text-slate-900 uppercase tracking-wider mb-1.5 text-center leading-snug">
                            {deliveryInfo.type === 'bespoke'
                              ? 'ORDER CONFIRMED — PRIORITY 24H PRODUCTION BRIEF LOGGED'
                              : adminBypassUnlocked
                              ? 'ADMIN MASTER UNLOCK'
                              : deliveryInfo.headline}
                          </h2>

                          <p className="text-emerald-700 text-xs font-bold mb-4 text-center leading-relaxed">
                            {adminBypassUnlocked
                              ? 'Owner Bypass Active • Direct Vault & Legal Clearance Unlocked'
                              : buyoutRetiredConfirmed
                              ? 'Exclusive Market Buyout Confirmed • Asset Permanently Retired From Store'
                              : deliveryInfo.type === 'download'
                              ? 'Firebase Ledger Confirmed • Master Archive & IP Clearance Certificate Unlocked'
                              : deliveryInfo.type === 'entitlement'
                              ? 'Firebase Ledger Confirmed • Account License Unlocked Instantly'
                              : 'Firebase Ledger Confirmed • Priority Production Concierge Activated'}
                          </p>

                          {deliveryInfo.type === 'bespoke' && (
                            <div className="w-full mb-4 p-4 rounded-2xl bg-amber-50/90 border border-amber-300 text-left space-y-2">
                              <div className="flex items-center justify-between gap-2 text-[10px] font-black uppercase tracking-wider text-amber-900">
                                <span>Verified Order ID</span>
                                <span className="font-mono text-slate-900 bg-white px-2 py-0.5 rounded border border-amber-200">
                                  {confirmedOrderId}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-700 font-semibold leading-relaxed">
                                Your bespoke production brief has been logged with our executive desk. Delivery updates &amp; onboarding confirm within 24h from{' '}
                                <a href="mailto:info@aitoolsprosmart.com" className="font-mono font-black text-blue-700 underline inline-flex items-center gap-1">
                                  <Mail size={11} /> info@aitoolsprosmart.com
                                </a>.
                              </p>
                            </div>
                          )}

                          <div className="flex flex-col gap-2.5 w-full items-center">
                            {deliveryInfo.type === 'download' && verifiedDownloadUrl && (
                              <a
                                href={verifiedDownloadUrl}
                                {...(isLocalAsset ? { download: true } : {})}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full justify-center px-6 py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl font-black uppercase tracking-widest text-[11px] shadow-lg transition-all hover:brightness-110 flex items-center gap-2.5 text-center"
                              >
                                <Download size={16} className="shrink-0" />
                                <span>DOWNLOAD MASTER ARCHIVE (.ZIP)</span>
                              </a>
                            )}

                            {deliveryInfo.type === 'entitlement' && (
                              <>
                                <Link
                                  to={deliveryInfo.launchRoute}
                                  onClick={onClose}
                                  className="w-full justify-center px-6 py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 text-white rounded-xl font-black uppercase tracking-widest text-[11px] shadow-lg transition-all hover:brightness-110 flex items-center gap-2 text-center"
                                >
                                  <Rocket size={16} className="shrink-0" />
                                  <span>{deliveryInfo.launchLabel || 'ACCESS UNLOCKED — LAUNCH NOW'}</span>
                                  <ArrowUpRight size={15} className="shrink-0" />
                                </Link>

                                {deliveryInfo.secondaryRoute && (
                                  <Link
                                    to={deliveryInfo.secondaryRoute}
                                    onClick={onClose}
                                    className="w-full justify-center px-5 py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-black uppercase tracking-widest text-[10.5px] shadow-md transition-all hover:brightness-110 flex items-center gap-2 text-center"
                                  >
                                    <Sparkles size={15} className="shrink-0" />
                                    <span>{deliveryInfo.secondaryLabel}</span>
                                    <ArrowUpRight size={14} className="shrink-0" />
                                  </Link>
                                )}
                              </>
                            )}

                            <Link
                              to="/my-vault"
                              onClick={onClose}
                              className="w-full justify-center px-5 py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-black uppercase tracking-widest text-[10.5px] shadow-md transition-all flex items-center gap-2 text-center"
                            >
                              <FolderOpen size={15} className="text-amber-400 shrink-0" />
                              <span>
                                {deliveryInfo.type === 'bespoke'
                                  ? 'VIEW RECEIPT IN MY VAULT'
                                  : deliveryInfo.type === 'entitlement'
                                  ? 'VIEW IN MY VAULT'
                                  : 'OPEN IN MY VAULT (/my-vault)'}
                              </span>
                            </Link>

                            {verifiedCrossSellUrl && orderBumpSelected && smartCrossSellOffer && (
                              <a href={verifiedCrossSellUrl} target="_blank" rel="noopener noreferrer" className="w-full justify-center px-6 py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-black uppercase tracking-widest text-[10.5px] shadow-lg transition-all hover:brightness-110 flex items-center gap-2 text-center">
                                <Sparkles size={15} className="shrink-0" /> DOWNLOAD VIP +$99 ADD-ON ({smartCrossSellOffer.shortTitle})
                              </a>
                            )}

                            {issuedCertificate && (
                              <button
                                type="button"
                                onClick={() => generateIPClearanceCertificatePdf(issuedCertificate, { isSpecimen: false })}
                                className="w-full justify-center px-5 py-3 bg-[#0B111E] hover:bg-slate-800 text-[#F3E5AB] border-2 border-[#C5A059] rounded-xl font-black uppercase tracking-widest text-[10px] shadow-md transition-all flex items-center gap-2 cursor-pointer text-center"
                              >
                                <ShieldCheck size={15} className="text-emerald-400 shrink-0" />
                                <span>DOWNLOAD IP-SAFE CLEARANCE CERTIFICATE ({issuedCertificate.certificateId})</span>
                              </button>
                            )}

                            <a href={resolvedLicensePdf} download target="_blank" rel="noopener noreferrer" className="w-full justify-center px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300 rounded-xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center gap-2 text-center">
                              <FileText size={14} className="shrink-0" /> DOWNLOAD {isBuyoutLicense ? 'EXCLUSIVE BUYOUT' : isEnterpriseLicense ? 'ENTERPRISE' : 'STANDARD'} EULA PDF
                            </a>
                          </div>
                        </motion.div>
                      ) : paymentMethod === 'crypto' ? (
                        <div className="flex flex-col items-center text-center">
                          <Radar className="w-16 h-16 text-orange-500 animate-pulse mb-4" />
                          <h2 className="text-xl font-black text-slate-900 uppercase tracking-widest mb-3">WAITING BLOCKCHAIN &amp; FIREBASE</h2>
                          <p className="text-slate-600 text-xs uppercase font-bold tracking-widest leading-relaxed">
                            Complete payment in the new tab.<br />Files remain locked until Firebase confirms settlement.
                          </p>
                        </div>
                      ) : paymentMethod === 'card' ? (
                        <div className="flex flex-col items-center text-center">
                          <Radar className="w-16 h-16 text-blue-600 animate-spin mb-4" />
                          <h2 className="text-xl font-black text-slate-900 uppercase tracking-widest mb-3">VERIFYING FIREBASE LEDGER...</h2>
                          <p className="text-slate-600 text-xs uppercase font-bold tracking-widest leading-relaxed">
                            Confirming cleared funds in database.<br />Access unlocks automatically the moment payment is recorded.
                          </p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center text-center">
                          <CheckCircle className="w-16 h-16 text-blue-600 mb-4" />
                          <h2 className="text-xl font-black text-slate-900 uppercase tracking-widest mb-3">Invoice Request Logged</h2>
                          <p className="text-slate-700 text-xs uppercase font-bold tracking-widest leading-relaxed">
                            Thank you, {firstName}.<br />Your files &amp; {isEnterpriseLicense ? 'Enterprise' : 'Standard'} License will unlock on your account as soon as payment clears.
                          </p>
                        </div>
                      )}
                    </div>
                    );
                  })() : (
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4 flex-1">
                      {isAdmin && (
                        <div className="p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-400/80 flex flex-col gap-2 shadow-sm">
                          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-emerald-800">
                            <span className="flex items-center gap-1.5">
                              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Admin Master Access
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9px]">$0 OVERRIDE</span>
                          </div>
                          <button
                            type="button"
                            disabled={adminUnlocking}
                            onClick={handleAdminInstantUnlock}
                            className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md disabled:opacity-60"
                          >
                            <Download className="w-4 h-4" />
                            {adminUnlocking ? 'UNLOCKING VAULT...' : 'ADMIN: INSTANT DOWNLOAD (.ZIP) — BYPASS PAYMENT'}
                          </button>
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-700">First Name</label>
                          <input type="text" value={firstName} onChange={e => setFirstName(e.target.value)} required className="bg-slate-50 border border-slate-300 text-slate-900 p-3 rounded-xl focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition-all font-semibold" />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-700">Last Name</label>
                          <input type="text" value={lastName} onChange={e => setLastName(e.target.value)} required className="bg-slate-50 border border-slate-300 text-slate-900 p-3 rounded-xl focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition-all font-semibold" />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-700">Company / Agency Name (For Certificate)</label>
                        <input type="text" value={companyField} onChange={e => setCompanyField(e.target.value)} placeholder="Optional for individuals, recommended for B2B" className="bg-slate-50 border border-slate-300 text-slate-900 p-3 rounded-xl focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition-all font-semibold" />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-700 flex items-center justify-between">
                          <span>Verified Email</span>
                          <Lock size={12} className="text-emerald-600" />
                        </label>
                        <input type="email" value={email} readOnly className="bg-slate-100 border border-slate-300 text-slate-700 p-3 rounded-xl focus:outline-none cursor-not-allowed font-semibold" />
                      </div>

                      <div className="flex flex-col gap-1.5 mb-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-700">Country</label>
                        <div className="relative">
                          <select required value={country} onChange={e => setCountry(e.target.value)} className="w-full bg-slate-50 border border-slate-300 text-slate-900 p-3 rounded-xl focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer font-semibold">
                            <option value="">Select country</option>
                            {countryList.map((c, i) => <option key={i} value={c}>{c}</option>)}
                          </select>
                          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                            <ChevronDown className="w-4 h-4 text-slate-600" />
                          </div>
                        </div>
                      </div>

                      {checkoutError && (
                        <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-800 text-xs font-bold flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                          <span>{checkoutError}</span>
                        </div>
                      )}

                      <button
                        type={paymentMethod === 'card' ? 'button' : 'submit'}
                        onClick={() => {
                          setCheckoutError('');
                          if (paymentMethod === 'card') {
                            if (!user) {
                              setCheckoutError('Please sign in with Google before completing payment.');
                              return;
                            }
                            if (!firstName || !lastName || !country) {
                              setCheckoutError('Please enter your First Name, Last Name, and Country.');
                              return;
                            }
                            if (Number(activePrice) <= 0) {
                              setCheckoutError('Invalid package price detected.');
                              return;
                            }
                            setShowPayPalModal(true);
                          }
                        }}
                        disabled={loading || !country || !firstName || !lastName || !user}
                        className="mt-auto w-full bg-slate-900 hover:bg-blue-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-black py-4 rounded-xl text-xs tracking-widest uppercase transition-all shadow-lg hover:shadow-[0_10px_30px_rgba(37,99,235,0.3)] active:scale-95 cursor-pointer"
                      >
                        {loading
                          ? 'Processing...'
                          : paymentMethod === 'card'
                          ? `PROCEED TO SECURE PAYMENT ($${activePrice})`
                          : paymentMethod === 'crypto'
                          ? `PAY WITH CRYPTO ($${activePrice})`
                          : `REQUEST B2B INVOICE ($${activePrice})`}
                      </button>
                    </form>
                  )}
                </div>
              </div>

              <div className="relative hidden md:block md:w-1/3 bg-slate-900 overflow-hidden">
                <button onClick={onClose} className="absolute top-6 right-6 z-30 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 border border-white/20 text-white hover:bg-white hover:text-slate-900 transition-all backdrop-blur-md cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
                <div className="absolute inset-0 z-0">
                  <img src={projectImage} alt="Order Preview" className="w-full h-full object-cover opacity-80 mix-blend-luminosity hover:mix-blend-normal transition-all duration-1000" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>
                  <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-slate-900/50 to-transparent"></div>
                </div>
                <div className="absolute bottom-10 right-10 z-10 text-right">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-500/20 border border-blue-400/30 backdrop-blur-md mb-3">
                    <ShieldCheck className="w-4 h-4 text-blue-300" />
                    <span className="text-[9px] font-black tracking-widest text-blue-100 uppercase">Firebase Ledger Gate</span>
                  </div>
                  <h2 className="text-white font-black text-2xl uppercase tracking-wider leading-tight drop-shadow-lg">
                    Secure<br />Protocol
                  </h2>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPayPalModal && (
          <div className="fixed inset-0 z-[10000000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative flex flex-col md:flex-row w-full max-w-4xl bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-slate-200"
            >
              <button onClick={() => setShowPayPalModal(false)} className="absolute top-4 right-4 z-[100] w-8 h-8 flex items-center justify-center bg-slate-100 rounded-full border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-colors cursor-pointer">
                <X size={16} />
              </button>

              <div className="hidden md:flex md:w-[45%] relative bg-slate-900 border-r border-slate-200 overflow-hidden">
                <img src={projectImage} alt="Payment Screen" className="w-full h-full object-cover opacity-60 mix-blend-luminosity" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent"></div>
                <div className="absolute bottom-10 left-8 z-10 pr-8">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-500/20 border border-blue-400/30 backdrop-blur-md mb-3">
                    <ShieldCheck className="w-4 h-4 text-blue-300" />
                    <span className="text-[10px] font-bold tracking-widest text-blue-100 uppercase">Gateway Secured</span>
                  </div>
                  <h2 className="text-white font-black text-2xl uppercase tracking-wider leading-tight drop-shadow-md">Finalize<br />Transaction</h2>
                </div>
              </div>

              <div className="w-full md:w-[55%] p-8 md:p-12 flex flex-col justify-center bg-white min-h-[400px]">
                <div className="mb-8 border-b border-slate-100 pb-6">
                  <h3 className="text-slate-900 font-black text-lg uppercase tracking-wider mb-1 leading-snug">{activeName}</h3>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-blue-700 mb-2">{resolvedLicenseName}</p>
                  <p className="text-slate-900 text-2xl font-black tracking-wider">${activePrice}{activeIsMonthly ? '/mo' : ''}</p>
                </div>

                <div className="relative z-10 w-full">
                  {checkoutError && (
                    <div role="alert" className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-800 text-xs font-bold flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <span>{checkoutError}</span>
                    </div>
                  )}

                  {!paypalClientId ? (
                    <div role="alert" className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold leading-relaxed">
                      PayPal / Card gateway is missing its client configuration (`VITE_PAYPAL_CLIENT_ID`). Please configure it in Vercel Environment Variables or use B2B Link / Crypto.
                    </div>
                  ) : activeIsMonthly && activePlanId ? (
                    <PayPalButtons
                      forceReRender={[activePlanId, activeIsMonthly]}
                      style={{ layout: "vertical", color: "blue", shape: "rect", label: "subscribe" }}
                      createSubscription={(data, actions) => {
                        setCheckoutError('');
                        return actions.subscription.create({ plan_id: activePlanId });
                      }}
                      onCancel={() => {
                        setCheckoutError('Subscription window was closed before completing payment.');
                      }}
                      onError={(err) => {
                        console.error('PayPal subscription error:', err);
                        setCheckoutError('PayPal subscription failed to initialize. Please try again or choose B2B Link / Crypto.');
                      }}
                      onApprove={async (data) => {
                        try {
                          await setDoc(doc(db, "v8_paypal_subscriptions", data.subscriptionID), {
                            uid: user?.uid || null,
                            paketId: paketId || null,
                            clientEmail: email,
                            firstName,
                            lastName,
                            country,
                            productName: activeName,
                            licenseType: resolvedLicenseName,
                            licensePdf: resolvedLicensePdf,
                            zipLink: zipLink || '',
                            subscriptionId: data.subscriptionID,
                            status: "ACTIVE",
                            isPaid: true,
                            createdAt: serverTimestamp(),
                            selectedProjects: selectedProjects
                          });
                          setPendingVerificationRef({ collectionName: "v8_paypal_subscriptions", docId: data.subscriptionID });
                          setShowPayPalModal(false);
                          setSuccess(true);
                          void sendWhatsAppSaleAlert('PayPal Monthly Subscription (FIREBASE RECORDED)', activeName, `${activePrice}/mo`);
                        } catch (error) {
                          console.error("Greška:", error);
                          setCheckoutError("Subscription captured, awaiting database confirmation.");
                        }
                      }}
                    />
                  ) : (
                    <PayPalButtons
                      forceReRender={[activePrice, activeName]}
                      style={{ layout: "vertical", color: "blue", shape: "rect", label: "pay" }}
                      createOrder={(data, actions) => {
                        setCheckoutError('');
                        return actions.order.create({
                          intent: "CAPTURE",
                          purchase_units: [{
                            description: `${activeName} (${resolvedLicenseName})`.slice(0, 125),
                            amount: {
                              currency_code: "USD",
                              value: activePrice.toString()
                            }
                          }]
                        });
                      }}
                      onCancel={() => {
                        setCheckoutError('Payment popup was closed before completing checkout. Click PayPal or Debit/Credit Card to try again.');
                      }}
                      onError={(err) => {
                        console.error('PayPal order error:', err);
                        setCheckoutError('Card / PayPal gateway encountered an error. Please check your card details, allow popups, or use B2B Link / Crypto.');
                      }}
                      onApprove={async (data, actions) => {
                        try {
                          const details = await actions.order.capture();
                          const captureCompleted = details?.status === 'COMPLETED';

                          const paypalDocRef = doc(db, "v8_paypal_requests", details.id);
                          await setDoc(paypalDocRef, {
                            uid: user?.uid || null,
                            paketId: paketId || null,
                            orderId: details.id,
                            clientEmail: email,
                            email: email,
                            firstName,
                            lastName,
                            country,
                            productName: activeName,
                            licenseType: resolvedLicenseName,
                            licensePdf: resolvedLicensePdf,
                            orderBump99: Boolean(canShowOrderBump && orderBumpSelected),
                            price: activePrice,
                            zipLink: zipLink || '',
                            status: "verifying_backend",
                            isPaid: false,
                            createdAt: serverTimestamp(),
                            selectedProjects: selectedProjects
                          }, { merge: true });

                          setPendingVerificationRef({ collectionName: "v8_paypal_requests", docId: details.id });
                          setShowPayPalModal(false);
                          setSuccess(true);

                          const backendUrl = getBackendUrl();
                          const response = await fetch(`${backendUrl}/api/paypal-verify`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              orderId: details.id,
                              uid: user?.uid || null,
                              paketId: paketId || null,
                              clientEmail: email,
                              firstName,
                              lastName,
                              country,
                              productName: activeName,
                              licenseType: resolvedLicenseName,
                              licensePdf: resolvedLicensePdf,
                              price: activePrice,
                              zipLink: zipLink || '',
                              selectedProjects: selectedProjects
                            })
                          });
                          const resData = await response.json().catch(() => ({}));

                          if (response.ok && captureCompleted && resData.success) {
                            const resolvedUrlFromBackend = resData.downloadUrl || zipLink || '';
                            await setDoc(paypalDocRef, {
                              isPaid: true,
                              status: "PAID",
                              paidAt: serverTimestamp(),
                              ...(resolvedUrlFromBackend ? { downloadUrl: resolvedUrlFromBackend, zipLink: resolvedUrlFromBackend } : {})
                            }, { merge: true });

                            void sendWhatsAppSaleAlert('PayPal / Card (FIREBASE VERIFIED & PAID)', activeName, activePrice);
                          } else {
                            setCheckoutError(resData?.error || resData?.message || "Payment verification pending. Files remain locked until confirmed in Firebase.");
                          }
                        } catch (error) {
                          console.error("Greška:", error);
                          setCheckoutError("Payment captured, awaiting Firebase ledger confirmation before unlocking files.");
                        }
                      }}
                    />
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </PayPalScriptProvider>,
    portalTarget || document.body
  );
};

export default V8SecureCheckout;
// KRAJ FAJLA: src/V8SecureCheckout.jsx
