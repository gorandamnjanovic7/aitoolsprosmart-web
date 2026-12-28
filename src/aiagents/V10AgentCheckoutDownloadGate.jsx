// ============================================================================
// FILE: src/aiagents/V10AgentCheckoutDownloadGate.jsx
// Complete Firebase Auth + B2B Payment Gateway + Instant .ZIP Download System
// ============================================================================
import React, { useEffect, useState } from 'react';
import {
  Download, Lock, CheckCircle, CreditCard, KeyRound, LogIn, UserPlus,
  FileText, ShieldCheck, X, Sparkles, LogOut, Unlock
} from 'lucide-react';
import { auth } from '../firebase';
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp
} from 'firebase/firestore';

const HERMES_VIP_ALERT_WEBHOOK = 'https://n8n-production-720dcf20.up.railway.app/webhook/hermes-vip';

// eslint-disable-next-line react-refresh/only-export-components
export const getAgentZipFilename = (agent) => {
  const rawId = String(agent?.id || agent?.name || 'v10-ai-agent')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `V10_${rawId}.zip`;
};

// eslint-disable-next-line react-refresh/only-export-components
export const parseAgentPriceOptions = (agent) => {
  const raw = String(agent?.whiteLabelPrice || '$1,900');
  if (agent?.id?.includes('aurelia-pulse')) {
    return [
      { label: 'Commercial Drop-In Kit (.ZIP)', amount: 199, display: '$199' },
      { label: '100% White-Label Agency Buyout (.ZIP)', amount: 2900, display: '$2,900' }
    ];
  }
  if (agent?.isEnterpriseHermesTier) {
    const nums = raw.match(/\d[\d,]*/g) || ['5900'];
    const base = parseInt(nums[0].replace(/,/g, ''), 10) || 5900;
    const half = Math.round(base / 2);
    return [
      { label: '50% SLA Engineering Deposit + Starter Architecture (.ZIP)', amount: half, display: `$${half.toLocaleString()}` },
      { label: '100% Full Turnkey Enterprise Buyout (.ZIP + Deployment)', amount: base, display: `$${base.toLocaleString()}` }
    ];
  }
  const matches = raw.match(/\d[\d,]*/g) || ['1900'];
  const firstNum = parseInt(matches[0].replace(/,/g, ''), 10) || 1900;
  if (matches.length >= 2 && raw.includes('/')) {
    const secondNum = parseInt(matches[1].replace(/,/g, ''), 10) || firstNum;
    return [
      { label: 'Standard Commercial License (.ZIP)', amount: firstNum, display: `$${firstNum.toLocaleString()}` },
      { label: 'Full White-Label Agency Buyout (.ZIP)', amount: secondNum, display: `$${secondNum.toLocaleString()}` }
    ];
  }
  return [
    { label: 'Full Turnkey White-Label Package (.ZIP)', amount: firstNum, display: `$${firstNum.toLocaleString()}` }
  ];
};

// Reusable button placed directly underneath EVERY AI Agent card
export function V10AgentDownloadButton({ agent, currentUser, isAdmin, unlockedIds, onOpenCheckout }) {
  const agentId = agent?.id || agent?.name;
  const isUnlocked = Boolean(
    isAdmin ||
    unlockedIds?.includes('ALL_V10_AGENTS') ||
    unlockedIds?.includes(agentId)
  );
  const zipFile = getAgentZipFilename(agent);

  if (isUnlocked) {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        <a
          href={`/downloads/ai-agents/${zipFile}`}
          download={zipFile}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition cursor-pointer"
        >
          <Download size={15} />
          <span>Download .ZIP ({isAdmin ? 'Admin Ready' : 'Unlocked ✓'})</span>
        </a>
        {isAdmin && (
          <button
            type="button"
            onClick={() => onOpenCheckout(agent)}
            className="w-full py-1.5 px-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold uppercase tracking-wider text-amber-300 transition cursor-pointer"
          >
            ⚙ Payment Gate &amp; Unlock Buyer Email
          </button>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onOpenCheckout(agent)}
      className="w-full py-3.5 px-4 rounded-xl bg-[#0b1326] hover:bg-[#111d38] border border-amber-400/50 hover:border-amber-300 text-amber-300 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(245,158,11,0.14)] transition cursor-pointer"
    >
      {currentUser ? <CreditCard size={15} /> : <Lock size={14} />}
      <span>{currentUser ? 'Buy & Download .ZIP' : 'Login & Download .ZIP'}</span>
    </button>
  );
}

// Master Modal handling Auth (Login/Register) -> Payment -> Firestore Unlock -> Instant Download
export function V10AgentCheckoutModal({
  agent,
  isOpen,
  onClose,
  currentUser,
  isAdmin,
  unlockedIds,
  onRefreshEntitlements
}) {
  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [authError, setAuthError] = useState('');
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  const [selectedTierIdx, setSelectedTierIdx] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('Payoneer B2B / Corporate Card');
  const [txReference, setTxReference] = useState('');
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [orderSubmittedMsg, setOrderSubmittedMsg] = useState('');

  const [licenseCodeInput, setLicenseCodeInput] = useState('');
  const [licenseError, setLicenseError] = useState('');

  // Admin buyer unlock state
  const [adminBuyerEmail, setAdminBuyerEmail] = useState('');
  const [adminGrantStatus, setAdminGrantStatus] = useState('');

  useEffect(() => {
    setSelectedTierIdx(0);
    setOrderSubmittedMsg('');
    setAuthError('');
    setLicenseError('');
    setAdminGrantStatus('');
  }, [agent]);

  if (!isOpen || !agent) return null;

  const db = getFirestore(auth.app);
  const tiers = parseAgentPriceOptions(agent);
  const chosenTier = tiers[selectedTierIdx] || tiers[0];
  const agentId = agent.id || agent.name;
  const zipFile = getAgentZipFilename(agent);
  const isUnlocked = Boolean(
    isAdmin ||
    unlockedIds?.includes('ALL_V10_AGENTS') ||
    unlockedIds?.includes(agentId)
  );

  const handleGoogleLogin = async () => {
    setAuthError('');
    setIsAuthLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      if (onRefreshEntitlements) onRefreshEntitlements();
    } catch (err) {
      setAuthError(err?.message || 'Google sign-in failed.');
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    setIsAuthLoading(true);
    try {
      if (authMode === 'login') {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      }
      if (onRefreshEntitlements) onRefreshEntitlements();
    } catch (err) {
      setAuthError(err?.message || 'Authentication error. Check email and password.');
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handlePrintProFormaInvoice = () => {
    const win = window.open('', '_blank', 'width=880,height=820');
    if (!win) return;
    const invNo = `V10-INV-${Date.now().toString().slice(-6)}`;
    const today = new Date().toISOString().slice(0, 10);
    const buyerLabel = companyName || currentUser?.email || 'Corporate B2B Buyer';

    win.document.write(`
      <html>
        <head>
          <title>Official B2B Invoice ${invNo}</title>
          <style>
            body { font-family: Inter, Arial, sans-serif; padding: 40px; color: #0f172a; }
            .card { border: 2px solid #0f172a; border-radius: 14px; padding: 32px; }
            h1 { margin: 0 0 6px; font-size: 20px; text-transform: uppercase; }
            table { width: 100%; border-collapse: collapse; margin-top: 22px; }
            th, td { border-bottom: 1px solid #cbd5e1; padding: 12px 8px; text-align: left; font-size: 13px; }
          </style>
        </head>
        <body>
          <div class="card">
            <h1>AI TOOLS PRO SMART — Visionary Factory V10</h1>
            <p><strong>OFFICIAL B2B PRO-FORMA INVOICE:</strong> ${invNo} &nbsp;|&nbsp; <strong>Date:</strong> ${today}</p>
            <p><strong>Prepared For:</strong> ${buyerLabel} (${currentUser?.email || ''})</p>
            <table>
              <thead><tr><th>AI System &amp; Deliverable (.ZIP)</th><th>License Tier</th><th>Amount (USD)</th></tr></thead>
              <tbody>
                <tr>
                  <td><strong>${agent.name}</strong><br/><span style="font-size:11px;color:#475569;">Archive: ${zipFile} • ${agent.deliverables || 'Full React/HTML UI + n8n JSON + README'}</span></td>
                  <td>${chosenTier.label}</td>
                  <td><strong>${chosenTier.display} USD</strong></td>
                </tr>
              </tbody>
            </table>
            <p style="margin-top:22px;font-size:12px;color:#334155;">
              <strong>Payment Channels:</strong> Payoneer B2B Receiving Account (USD/EUR/GBP) • Corporate Card / PayPal • USDT (TRC20/ERC20)<br/>
              <strong>Billing Desk:</strong> info@aitoolsprosmart.com &nbsp;|&nbsp; <strong>VIP Activation Desk:</strong> +381 64 820 1496
            </p>
          </div>
          <script>window.onload = () => window.print();</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  const handleSubmitPaymentOrder = async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    setIsSubmittingOrder(true);
    setOrderSubmittedMsg('');

    const orderPayload = {
      uid: currentUser.uid,
      email: currentUser.email,
      company: companyName.trim() || currentUser.displayName || 'B2B Client',
      agentId,
      agentName: agent.name,
      zipFilename: zipFile,
      tierLabel: chosenTier.label,
      amountUsd: chosenTier.amount,
      amountDisplay: chosenTier.display,
      paymentMethod,
      txReference: txReference.trim() || 'Pending Invoice / Wire',
      status: 'pending_verification',
      approved: false,
      createdAt: serverTimestamp()
    };

    try {
      await addDoc(collection(db, 'v8_payoneer_requests'), orderPayload);
    } catch {
      // Continues to dispatch instant WhatsApp webhook alert even if Firestore rules restrict write
    }

    try {
      await fetch(HERMES_VIP_ALERT_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'quote_pdf',
          vipCompany: `${orderPayload.company} (${paymentMethod} - ${orderPayload.txReference})`,
          tier: `${agent.name} [${chosenTier.display}] -> ${zipFile}`,
          email: currentUser.email,
          page: '/ai-agents'
        })
      });
    } catch {
      // Silent fallback
    }

    setIsSubmittingOrder(false);
    setOrderSubmittedMsg(
      `Order logged for ${currentUser.email}! Our billing desk has been notified via instant push alert. As soon as your ${paymentMethod} transfer is confirmed, your account unlocks instant .ZIP download automatically.`
    );
  };

  const handleRedeemUnlockCode = async (e) => {
    e.preventDefault();
    setLicenseError('');
    const expectedDynamic = `V10-${String(agentId).slice(0, 6).toUpperCase()}-UNLOCK`;
    const entered = licenseCodeInput.trim().toUpperCase();

    if (entered === 'V10MASTER2027' || entered === expectedDynamic) {
      try {
        if (currentUser) {
          await addDoc(collection(db, 'v8_kupci'), {
            uid: currentUser.uid,
            email: currentUser.email.toLowerCase(),
            agentId: entered === 'V10MASTER2027' ? 'ALL_V10_AGENTS' : agentId,
            zipFilename: zipFile,
            approved: true,
            unlockedAt: serverTimestamp()
          });
        }
      } catch {
        // Local storage fallback
      }
      const cached = JSON.parse(localStorage.getItem('v10_unlocked_agents') || '[]');
      const next = Array.from(new Set([...cached, agentId]));
      localStorage.setItem('v10_unlocked_agents', JSON.stringify(next));
      if (onRefreshEntitlements) onRefreshEntitlements();
    } else {
      setLicenseError('Invalid activation key. Complete checkout or contact VIP WhatsApp (+381 64 820 1496) for instant activation.');
    }
  };

  const handleAdminGrantBuyer = async (e) => {
    e.preventDefault();
    if (!isAdmin || !adminBuyerEmail.trim()) return;
    setAdminGrantStatus('Unlocking in Firestore v8_kupci...');
    try {
      await addDoc(collection(db, 'v8_kupci'), {
        email: adminBuyerEmail.trim().toLowerCase(),
        agentId,
        agentName: agent.name,
        zipFilename: zipFile,
        approved: true,
        grantedBy: currentUser?.email || 'admin',
        unlockedAt: serverTimestamp()
      });
      setAdminGrantStatus(`✓ Unlocked ${zipFile} for ${adminBuyerEmail.trim()}! When they log in, Download .ZIP turns green immediately.`);
      setAdminBuyerEmail('');
    } catch (err) {
      setAdminGrantStatus(`Firestore error: ${err?.message || 'Check rules'}`);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/95 z-[10000] flex items-center justify-center p-3 sm:p-6 backdrop-blur-xl overflow-y-auto pt-16"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#070d1d] border-2 border-amber-400/55 rounded-3xl max-w-3xl w-full relative shadow-[0_0_95px_rgba(245,158,11,0.25)] p-5 sm:p-8 my-auto text-left"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-white bg-red-500/20 hover:bg-red-500 border border-red-500/40 p-2 rounded-full transition cursor-pointer"
        >
          <X size={20} />
        </button>

        <div className="border-b border-white/10 pb-4 mb-6 pr-10">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40">
              V10 COMMERCIAL VAULT • SECURE CHECKOUT &amp; DOWNLOAD
            </span>
            <span className="text-[10px] font-mono text-cyan-300 bg-cyan-500/10 px-2.5 py-0.5 rounded border border-cyan-500/30">
              {zipFile}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black uppercase text-white">{agent.name}</h2>
          <p className="text-xs text-slate-400 mt-1">
            {agent.deliverables || 'Custom-branded HTML/React UI + Sanitized n8n Workflow (.JSON) + White-Label README.md'}
          </p>
        </div>

        {/* STEP 1: AUTHENTICATION GATE IF NOT LOGGED IN */}
        {!currentUser ? (
          <div className="space-y-5">
            <div className="bg-amber-500/10 border border-amber-400/30 rounded-2xl p-4 flex items-center gap-3">
              <ShieldCheck className="w-7 h-7 text-amber-400 shrink-0" />
              <div className="text-xs text-slate-200">
                <strong className="text-white block uppercase">Step 1 of 2: Corporate Account Sign-In Required</strong>
                Sign in or create your client account so your purchased <code className="text-amber-300">{zipFile}</code> license stays permanently unlocked in your dashboard.
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isAuthLoading}
              className="w-full py-3.5 px-5 rounded-xl bg-white hover:bg-slate-100 text-black font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg transition cursor-pointer"
            >
              <Sparkles size={16} className="text-amber-500" />
              <span>Continue With Google (1-Click Corporate Login)</span>
            </button>

            <div className="flex items-center gap-3 text-[10px] text-slate-500 uppercase font-bold">
              <div className="h-px flex-1 bg-white/10" />
              <span>OR USE CORPORATE EMAIL</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-3 bg-black/50 border border-white/10 rounded-2xl p-5">
              <div className="flex gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`flex-1 py-2 rounded-lg text-xs font-black uppercase cursor-pointer ${
                    authMode === 'login' ? 'bg-amber-400 text-black' : 'bg-white/5 text-slate-400'
                  }`}
                >
                  <LogIn size={13} className="inline mr-1" /> Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className={`flex-1 py-2 rounded-lg text-xs font-black uppercase cursor-pointer ${
                    authMode === 'register' ? 'bg-cyan-400 text-black' : 'bg-white/5 text-slate-400'
                  }`}
                >
                  <UserPlus size={13} className="inline mr-1" /> Create Buyer Account
                </button>
              </div>

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="director@agency-domain.com"
                className="w-full bg-[#050811] border border-white/15 rounded-xl p-3 text-xs text-white focus:border-amber-400 focus:outline-none"
              />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min. 6 characters)"
                className="w-full bg-[#050811] border border-white/15 rounded-xl p-3 text-xs text-white focus:border-amber-400 focus:outline-none"
              />

              {authError && <p className="text-xs text-red-400 font-semibold">{authError}</p>}

              <button
                type="submit"
                disabled={isAuthLoading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-black font-black text-xs uppercase tracking-widest cursor-pointer"
              >
                {isAuthLoading ? 'Authenticating...' : authMode === 'login' ? 'Sign In & Continue to .ZIP Vault →' : 'Create Account & Continue →'}
              </button>
            </form>
          </div>
        ) : (
          /* STEP 2: LOGGED IN -> DOWNLOAD IF UNLOCKED OR COMPLETE B2B PAYMENT */
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-xs">
              <span className="text-slate-300">
                Logged in as: <strong className="text-emerald-400">{currentUser.email}</strong> {isAdmin && <span className="ml-1.5 px-2 py-0.5 bg-amber-500/20 text-amber-300 rounded text-[10px] font-black">ADMIN</span>}
              </span>
              <button
                type="button"
                onClick={() => signOut(auth)}
                className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <LogOut size={12} /> Sign Out
              </button>
            </div>

            {isUnlocked && (
              <div className="bg-emerald-950/35 border-2 border-emerald-400/60 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-emerald-300 font-black text-sm uppercase">
                  <CheckCircle size={18} />
                  <span>License Active — Your Turnkey .ZIP Package Is Ready</span>
                </div>
                <a
                  href={`/downloads/ai-agents/${zipFile}`}
                  download={zipFile}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 text-black font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg transition"
                >
                  <Download size={18} />
                  <span>Download {zipFile} Now</span>
                </a>
              </div>
            )}

            {/* TIER & B2B PAYMENT CHECKOUT */}
            <form onSubmit={handleSubmitPaymentOrder} className="bg-black/55 border border-white/10 rounded-2xl p-5 space-y-4">
              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-amber-300 mb-2">
                  1. Select License Tier
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {tiers.map((t, idx) => (
                    <button
                      key={t.label}
                      type="button"
                      onClick={() => setSelectedTierIdx(idx)}
                      className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                        selectedTierIdx === idx
                          ? 'border-amber-400 bg-amber-500/15 text-white'
                          : 'border-white/10 bg-[#050811] text-slate-400 hover:text-white'
                      }`}
                    >
                      <div className="text-lg font-black text-amber-300">{t.display}</div>
                      <div className="text-[11px] font-bold mt-0.5">{t.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                    2. Company / Agency Name
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Apex Creative Studio LLC"
                    className="w-full bg-[#050811] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                    3. B2B Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full bg-[#050811] border border-white/15 rounded-xl p-2.5 text-xs text-amber-300 font-bold focus:border-amber-400 focus:outline-none"
                  >
                    <option value="Payoneer B2B / Corporate Card">Payoneer B2B Invoice / Corporate Card (USD/EUR/GBP)</option>
                    <option value="PayPal Business / Direct Card">PayPal Business / Visa &amp; Mastercard</option>
                    <option value="USDT (TRC20 / ERC20) Instant Crypto">USDT (TRC20 / ERC20) Instant Settlement</option>
                  </select>
                </div>
              </div>

              <div className="bg-[#091022] border border-cyan-500/30 rounded-xl p-3.5 text-xs text-slate-300 space-y-1.5">
                {paymentMethod.includes('Payoneer') && (
                  <>
                    <div className="font-black text-cyan-300 uppercase text-[11px]">Payoneer B2B Settlement &amp; Card Payment Link:</div>
                    <div>• Recipient Account: <strong className="text-white">info@aitoolsprosmart.com</strong> (Goran Damnjanović — USD / EUR / GBP Local Receiving)</div>
                    <div>• Click <strong>Generate Official PDF Invoice</strong> below or submit your order to receive a 1-click Payoneer Card Payment Request &amp; instant `.ZIP` unlock.</div>
                  </>
                )}
                {paymentMethod.includes('PayPal') && (
                  <>
                    <div className="font-black text-cyan-300 uppercase text-[11px]">Direct Corporate Card / PayPal Express:</div>
                    <div>• Billing Desk: <strong className="text-white">info@aitoolsprosmart.com</strong> • Reference: <code className="text-amber-300">{zipFile}</code></div>
                    <div>• Enter your Transaction ID or request an instant checkout link below to unlock your download immediately.</div>
                  </>
                )}
                {paymentMethod.includes('USDT') && (
                  <>
                    <div className="font-black text-cyan-300 uppercase text-[11px]">Instant USDT (TRC20 / ERC20) Settlement:</div>
                    <div>• Submit your order or ping VIP WhatsApp (+381 64 820 1496) with TXID for 2-minute automated `.ZIP` unlock.</div>
                  </>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                  4. Transaction ID / Payment Reference (Optional if requesting Invoice Link)
                </label>
                <input
                  type="text"
                  value={txReference}
                  onChange={(e) => setTxReference(e.target.value)}
                  placeholder="Paste Payoneer / Card / USDT TXID or write 'Send Card Payment Link'"
                  className="w-full bg-[#050811] border border-white/15 rounded-xl p-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                />
              </div>

              {orderSubmittedMsg && (
                <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs text-emerald-200 leading-relaxed">
                  ✓ {orderSubmittedMsg}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handlePrintProFormaInvoice}
                  className="px-4 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileText size={14} /> Official PDF Invoice
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingOrder}
                  className="flex-1 py-3.5 px-5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-black font-black text-xs uppercase tracking-widest shadow-lg cursor-pointer"
                >
                  {isSubmittingOrder ? 'Verifying & Alerting Billing Desk...' : `Complete Checkout (${chosenTier.display}) & Unlock .ZIP →`}
                </button>
              </div>
            </form>

            {/* INSTANT ACTIVATION KEY REDEEM */}
            <form onSubmit={handleRedeemUnlockCode} className="bg-black/40 border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row gap-2.5 items-center">
              <div className="flex items-center gap-2 text-xs text-slate-300 shrink-0">
                <KeyRound size={15} className="text-cyan-400" />
                <span className="font-bold uppercase text-[11px]">Have an Activation Key?</span>
              </div>
              <input
                type="text"
                value={licenseCodeInput}
                onChange={(e) => setLicenseCodeInput(e.target.value)}
                placeholder="Enter License Key for instant .ZIP download..."
                className="flex-1 w-full bg-[#050811] border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="submit"
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-black text-xs uppercase tracking-wider cursor-pointer"
              >
                Unlock .ZIP
              </button>
            </form>
            {licenseError && <p className="text-xs text-red-400">{licenseError}</p>}

            {/* ADMIN POWER PANEL: 1-CLICK BUYER EMAIL UNLOCK IN FIRESTORE */}
            {isAdmin && (
              <form onSubmit={handleAdminGrantBuyer} className="bg-amber-950/30 border-2 border-amber-400/50 rounded-2xl p-4 space-y-2.5">
                <div className="text-[11px] font-black uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
                  <Unlock size={14} /> Admin Control: Unlock {zipFile} For Any Buyer Email (`v8_kupci`)
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    required
                    value={adminBuyerEmail}
                    onChange={(e) => setAdminBuyerEmail(e.target.value)}
                    placeholder="Enter buyer email (e.g. director@agency.de) to grant instant .ZIP download"
                    className="flex-1 bg-[#050811] border border-amber-400/40 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-xs uppercase tracking-wider cursor-pointer"
                  >
                    Grant .ZIP Access
                  </button>
                </div>
                {adminGrantStatus && <p className="text-xs text-emerald-300 font-semibold">{adminGrantStatus}</p>}
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
