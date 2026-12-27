// ============================================================================
// FILE: src/dodatno/AppSumoActivatePage.jsx
// ROUTE: /appsumo-activate
// PURPOSE: Bind AppSumo OAuth / manual license keys to a Firebase Auth account,
//          persist entitlements in Firestore (v8_appsumo_licenses & v8_kupci),
//          and unlock all 58 AI Agents + V10 Studios for $0 direct access.
// ============================================================================
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  FileText,
  FolderOpen,
  Grid3X3,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import LoginRequiredModal from '../LoginRequiredModal';
import { V10SeoHelmet } from '../seo/V10SeoHelmet';
import { APPS_REGISTRY } from '../apps/appsRegistry';

const LIVE_STUDIO_COUNT = APPS_REGISTRY.length;
const LICENSE_STORAGE_KEY = 'v10_appsumo_license';
const ACTIVE_FLAG_KEY = 'v10_appsumo_active';
const UNLOCKED_AGENTS_KEY = 'v10_unlocked_agents';

function sanitizeLicenseKey(raw) {
  return String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '');
}

function sanitizePlanId(raw) {
  return String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_.-]/g, '');
}

function sanitizeStatus(raw) {
  const clean = String(raw || 'active')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '');
  return clean || 'active';
}

function readStoredLicensePayload() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LICENSE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.license_key) {
        return {
          license_key: sanitizeLicenseKey(parsed.license_key),
          plan_id: sanitizePlanId(parsed.plan_id || parsed.planId || ''),
          status: sanitizeStatus(parsed.status || 'active'),
          scopes: Array.isArray(parsed.scopes) ? parsed.scopes : [],
        };
      }
      if (typeof raw === 'string' && !raw.startsWith('{')) {
        const clean = sanitizeLicenseKey(raw);
        if (clean) {
          return { license_key: clean, plan_id: '', status: 'active', scopes: [] };
        }
      }
    }
    const legacyKey = sanitizeLicenseKey(localStorage.getItem('vf_v10_appsumo_license') || '');
    if (legacyKey) {
      return {
        license_key: legacyKey,
        plan_id: '',
        status: sanitizeStatus(localStorage.getItem('vf_v10_appsumo_status') || 'active'),
        scopes: [],
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function resolveLicenseFromSearch(search) {
  const params = new URLSearchParams(search || '');
  const urlKey = sanitizeLicenseKey(params.get('license_key') || '');
  const urlPlan = sanitizePlanId(params.get('plan_id') || params.get('tier') || '');
  const urlStatus = sanitizeStatus(params.get('status') || 'active');
  const stored = readStoredLicensePayload();

  if (urlKey) {
    return {
      licenseKey: urlKey,
      planId: urlPlan || stored?.plan_id || 'appsumo-tier1',
      status: urlStatus || stored?.status || 'active',
      scopes: stored?.scopes || [],
    };
  }
  if (stored?.license_key) {
    return {
      licenseKey: stored.license_key,
      planId: stored.plan_id || 'appsumo-tier1',
      status: stored.status || 'active',
      scopes: stored.scopes || [],
    };
  }
  return {
    licenseKey: '',
    planId: 'appsumo-tier1',
    status: 'active',
    scopes: [],
  };
}

function unlockAllAgentsInLocalStorage({ licenseKey, planId, status, uid, email, scopes = [] }) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ACTIVE_FLAG_KEY, 'true');
    localStorage.setItem(
      LICENSE_STORAGE_KEY,
      JSON.stringify({
        license_key: licenseKey,
        plan_id: planId || 'appsumo-lifetime',
        status: status || 'active',
        scopes,
        uid: uid || '',
        email: (email || '').toLowerCase(),
        activated_at: new Date().toISOString(),
      })
    );
    localStorage.setItem('vf_v10_appsumo_license', licenseKey);
    localStorage.setItem('vf_v10_appsumo_status', status || 'active');

    let existing = [];
    try {
      const parsed = JSON.parse(localStorage.getItem(UNLOCKED_AGENTS_KEY) || '[]');
      if (Array.isArray(parsed)) existing = parsed;
    } catch {
      existing = [];
    }
    const merged = Array.from(
      new Set([...existing, 'ALL_V10_AGENTS', 'v10-agent-all-58-master-json'])
    );
    localStorage.setItem(UNLOCKED_AGENTS_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota issues
  }
}

export default function AppSumoActivatePage() {
  const location = useLocation();
  const initial = resolveLicenseFromSearch(location.search);

  const [prevSearch, setPrevSearch] = useState(location.search);
  const [licenseKey, setLicenseKey] = useState(initial.licenseKey);
  const [planId, setPlanId] = useState(initial.planId);
  const [licenseStatus, setLicenseStatus] = useState(initial.status);
  const [licenseScopes, setLicenseScopes] = useState(initial.scopes);

  const [manualKeyInput, setManualKeyInput] = useState(initial.licenseKey);
  const [manualPlanInput, setManualPlanInput] = useState(initial.planId);
  const [manualError, setManualError] = useState('');

  const [user, setUser] = useState(() =>
    auth.currentUser && !auth.currentUser.isAnonymous ? auth.currentUser : null
  );
  const [authReady, setAuthReady] = useState(false);
  const [loginModalRequested, setLoginModalRequested] = useState(false);
  const [loginModalDismissed, setLoginModalDismissed] = useState(false);

  const [bindingState, setBindingState] = useState('idle'); // 'idle' | 'binding' | 'activated' | 'error'
  const [bindingError, setBindingError] = useState('');
  const [cloudSyncWarning, setCloudSyncWarning] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);

  const lastBoundRef = useRef('');

  // React-recommended render-time sync when URL query string changes
  if (location.search !== prevSearch) {
    setPrevSearch(location.search);
    const params = new URLSearchParams(location.search || '');
    const urlKey = sanitizeLicenseKey(params.get('license_key') || '');
    const urlPlan = sanitizePlanId(params.get('plan_id') || params.get('tier') || '');
    const urlStatus = sanitizeStatus(params.get('status') || 'active');
    if (urlKey) {
      setLicenseKey(urlKey);
      setManualKeyInput(urlKey);
      if (urlPlan) {
        setPlanId(urlPlan);
        setManualPlanInput(urlPlan);
      }
      setLicenseStatus(urlStatus);
      setLoginModalDismissed(false);
    }
  }

  // Persist URL license params to localStorage as external-system sync only
  useEffect(() => {
    const params = new URLSearchParams(location.search || '');
    const urlKey = sanitizeLicenseKey(params.get('license_key') || '');
    const urlPlan = sanitizePlanId(params.get('plan_id') || params.get('tier') || '');
    const urlStatus = sanitizeStatus(params.get('status') || 'active');
    if (!urlKey) return;
    try {
      const stored = readStoredLicensePayload();
      localStorage.setItem(
        LICENSE_STORAGE_KEY,
        JSON.stringify({
          license_key: urlKey,
          plan_id: urlPlan || stored?.plan_id || 'appsumo-tier1',
          status: urlStatus,
          scopes: stored?.scopes || [],
          received_at: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore storage write errors
    }
  }, [location.search]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (current) => {
      const signedIn = current && !current.isAnonymous ? current : null;
      setUser(signedIn);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Bind license to signed-in Firebase account (Firestore + localStorage)
  const bindLicenseToAccount = useCallback(
    async (activeUser, activeKey, activePlan, activeStatus, activeScopes) => {
      if (!activeUser?.uid || activeUser.isAnonymous || !activeKey) return;
      const bindToken = `${activeUser.uid}::${activeKey}`;
      if (lastBoundRef.current === bindToken) return;

      lastBoundRef.current = bindToken;
      setBindingState('binding');
      setBindingError('');
      setCloudSyncWarning('');

      const normalizedEmail = (activeUser.email || '').toLowerCase();
      const resolvedPlanId = activePlan || 'appsumo-tier1';

      // Always unlock localStorage immediately so reviewer/buyer never hits a paywall
      unlockAllAgentsInLocalStorage({
        licenseKey: activeKey,
        planId: resolvedPlanId,
        status: activeStatus || 'active',
        uid: activeUser.uid,
        email: normalizedEmail,
        scopes: activeScopes,
      });

      const writeFailures = [];

      // 1. Write/merge v8_appsumo_licenses/{licenseKey}
      try {
        await setDoc(
          doc(db, 'v8_appsumo_licenses', activeKey),
          {
            licenseKey: activeKey,
            planId: resolvedPlanId,
            uid: activeUser.uid,
            email: normalizedEmail,
            status: 'active',
            activatedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (err) {
        writeFailures.push(`v8_appsumo_licenses: ${err?.code || err?.message || 'write skipped'}`);
      }

      // 2. Write/merge v8_kupci/{user.uid}
      try {
        await setDoc(
          doc(db, 'v8_kupci', activeUser.uid),
          {
            uid: activeUser.uid,
            email: normalizedEmail,
            approved: true,
            isPaid: true,
            status: 'ACTIVE',
            source: 'appsumo',
            licenseKey: activeKey,
            planId: resolvedPlanId,
            allAgentsUnlocked: true,
            unlockedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (err) {
        writeFailures.push(`v8_kupci: ${err?.code || err?.message || 'write skipped'}`);
      }

      if (writeFailures.length > 0) {
        setCloudSyncWarning(
          'Local session & all 58 AI Agents unlocked immediately. Cloud ledger sync notice: ' +
            writeFailures.join(' | ')
        );
      }

      setBindingState('activated');
    },
    []
  );

  // Automatically trigger binding via microtask once both user and licenseKey exist
  useEffect(() => {
    if (!authReady || !user || !licenseKey) return undefined;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        void bindLicenseToAccount(user, licenseKey, planId, licenseStatus, licenseScopes);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [authReady, user, licenseKey, planId, licenseStatus, licenseScopes, bindLicenseToAccount]);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    setManualError('');
    const cleanedKey = sanitizeLicenseKey(manualKeyInput);
    const cleanedPlan = sanitizePlanId(manualPlanInput) || 'appsumo-tier1';
    if (!cleanedKey || cleanedKey.length < 4) {
      setManualError('Please enter a valid AppSumo License Key (at least 4 characters).');
      return;
    }

    lastBoundRef.current = '';
    setLicenseKey(cleanedKey);
    setPlanId(cleanedPlan);
    setLicenseStatus('active');
    setLicenseScopes([]);

    try {
      localStorage.setItem(
        LICENSE_STORAGE_KEY,
        JSON.stringify({
          license_key: cleanedKey,
          plan_id: cleanedPlan,
          status: 'active',
          scopes: [],
          received_at: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore storage errors
    }

    if (!user) {
      setLoginModalDismissed(false);
      setLoginModalRequested(true);
    } else {
      void bindLicenseToAccount(user, cleanedKey, cleanedPlan, 'active', []);
    }
  };

  const handleCopyLicenseKey = async () => {
    if (!licenseKey) return;
    try {
      await navigator.clipboard.writeText(licenseKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const isLoginModalOpen =
    !user &&
    (loginModalRequested || Boolean(authReady && licenseKey && !loginModalDismissed));
  const isActivated = Boolean(user && licenseKey && bindingState === 'activated');

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#04070e] via-[#070c18] to-[#04070e] text-white pt-10 pb-28 px-4 sm:px-6 relative overflow-hidden">
      <V10SeoHelmet
        titleOverride="AppSumo License Activation | Visionary Factory V10"
        descriptionOverride="Bind your AppSumo Lifetime License to your Visionary Factory V10 account to unlock all 58 AI Agents and Browser Studios."
      />

      {/* Ambient Glow */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[360px] bg-emerald-500/10 blur-[140px] rounded-full" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 w-[600px] h-[300px] bg-amber-500/10 blur-[140px] rounded-full" />

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Top Badge */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] mb-4">
            <Crown className="w-3.5 h-3.5 text-amber-300" />
            <span>AppSumo Official Partner Licensing · Visionary Factory V10</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight uppercase leading-tight">
            {isActivated ? (
              <>
                AppSumo License{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-300 to-amber-300">
                  Activated
                </span>
              </>
            ) : (
              <>
                Bind Your AppSumo License{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-400 to-emerald-400">
                  to Your V10 Account
                </span>
              </>
            )}
          </h1>
          <p className="text-sm sm:text-base text-zinc-300 mt-3 max-w-2xl mx-auto leading-relaxed">
            {isActivated
              ? 'Your Lifetime entitlement is permanently linked to your Visionary Factory V10 account. All 58 AI Agents (.ZIP & .JSON) and V10 Studios are unlocked at $0 with zero paywall.'
              : 'Sign in with Google or Email/Password to link your AppSumo License Key to your V10 account and unlock instant $0 access to all 58 AI Agents, My Vault, and Browser Studios.'}
          </p>
        </div>

        {/* Loading Auth State */}
        {!authReady ? (
          <div className="rounded-3xl border border-white/10 bg-[#0b101d]/90 p-12 text-center flex flex-col items-center justify-center gap-4 shadow-2xl">
            <Loader2 className="w-10 h-10 text-emerald-400 animate-spin" />
            <p className="text-xs font-black uppercase tracking-widest text-zinc-400">
              Verifying V10 Account &amp; AppSumo Entitlement...
            </p>
          </div>
        ) : isActivated ? (
          /* ================================================================ */
          /* ACTIVATED DASHBOARD                                              */
          /* ================================================================ */
          <div
            data-testid="v10-appsumo-activated-dashboard"
            className="rounded-3xl border-2 border-emerald-400/60 bg-[#0a101b]/95 shadow-[0_0_70px_rgba(16,185,129,0.22)] overflow-hidden"
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-400" />

            <div className="p-6 sm:p-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center shadow-[0_0_25px_rgba(16,185,129,0.35)] shrink-0">
                    <CheckCircle2 className="w-8 h-8 text-emerald-300" />
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-400 text-black text-[10px] font-black uppercase tracking-widest">
                      APPSUMO LICENSE ACTIVATED
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                      Zero-Paywall Lifetime Access Ready
                    </h2>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs font-black uppercase tracking-wider self-start sm:self-center">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>All 58 AI Agents Unlocked</span>
                </span>
              </div>

              {/* License Telemetry Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="rounded-2xl bg-black/50 border border-white/10 p-4">
                  <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">
                    Active Tier / Plan ID
                  </div>
                  <div className="text-base font-black text-amber-300 uppercase tracking-wide break-all">
                    {planId || 'appsumo-tier1'}
                  </div>
                  <div className="text-[11px] text-emerald-400 font-bold mt-1 uppercase">
                    Status: {licenseStatus || 'active'}
                  </div>
                </div>

                <div className="rounded-2xl bg-black/50 border border-white/10 p-4">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                      License Key
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyLicenseKey}
                      className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-emerald-300 hover:text-emerald-200 cursor-pointer"
                    >
                      {copiedKey ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedKey ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <div className="font-mono text-xs sm:text-sm font-bold text-emerald-300 break-all">
                    {licenseKey}
                  </div>
                </div>

                <div className="rounded-2xl bg-black/50 border border-white/10 p-4">
                  <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">
                    Bound V10 Account Email
                  </div>
                  <div className="text-sm font-black text-white break-all flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>{user.email}</span>
                  </div>
                  <div className="text-[10px] font-mono text-zinc-500 mt-1 truncate">
                    UID: {user.uid}
                  </div>
                </div>
              </div>

              {cloudSyncWarning && (
                <div className="mt-4 rounded-xl bg-amber-950/40 border border-amber-500/40 px-4 py-3 text-xs text-amber-200 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{cloudSyncWarning}</span>
                </div>
              )}

              {/* Direct Launch Buttons */}
              <div className="mt-8">
                <p className="text-[11px] font-black uppercase tracking-[0.2em] text-zinc-400 mb-3">
                  Launch Your Unlocked V10 Workspaces
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <Link
                    to="/ai-agents"
                    data-testid="v10-appsumo-launch-agents"
                    className="group flex items-center justify-between gap-3 p-4 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 text-black font-black shadow-[0_0_30px_rgba(16,185,129,0.35)] hover:brightness-110 transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="p-2.5 rounded-xl bg-black/15 shrink-0">
                        <Bot className="w-5 h-5" />
                      </span>
                      <div className="text-left min-w-0">
                        <div className="text-sm uppercase tracking-wider truncate">
                          AI Agents (58 Unlocked)
                        </div>
                        <div className="text-[11px] font-bold text-black/75 truncate">
                          $0 Direct .ZIP &amp; .JSON Downloads
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 shrink-0 group-hover:translate-x-1 transition-transform" />
                  </Link>

                  <Link
                    to="/my-vault"
                    data-testid="v10-appsumo-launch-vault"
                    className="group flex items-center justify-between gap-3 p-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 text-black font-black shadow-[0_0_25px_rgba(245,158,11,0.28)] hover:brightness-110 transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="p-2.5 rounded-xl bg-black/15 shrink-0">
                        <FolderOpen className="w-5 h-5" />
                      </span>
                      <div className="text-left min-w-0">
                        <div className="text-sm uppercase tracking-wider truncate">My Vault</div>
                        <div className="text-[11px] font-bold text-black/75 truncate">
                          Your Entitlements &amp; Downloads
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 shrink-0 group-hover:translate-x-1 transition-transform" />
                  </Link>

                  <Link
                    to="/apps"
                    data-testid="v10-appsumo-launch-apps"
                    className="group flex items-center justify-between gap-3 p-4 rounded-2xl bg-[#111827] hover:bg-[#172136] border border-emerald-400/45 text-white font-black transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-300 shrink-0">
                        <Grid3X3 className="w-5 h-5" />
                      </span>
                      <div className="text-left min-w-0">
                        <div className="text-sm uppercase tracking-wider truncate">
                          V10 Browser Studios ({LIVE_STUDIO_COUNT})
                        </div>
                        <div className="text-[11px] font-semibold text-zinc-400 truncate">
                          Zero-Server Agency &amp; Design Suite
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-emerald-300 shrink-0 group-hover:translate-x-1 transition-transform" />
                  </Link>

                  <Link
                    to="/pdf-translator"
                    data-testid="v10-appsumo-launch-pdf"
                    className="group flex items-center justify-between gap-3 p-4 rounded-2xl bg-[#111827] hover:bg-[#172136] border border-teal-400/45 text-white font-black transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="p-2.5 rounded-xl bg-teal-500/20 text-teal-300 shrink-0">
                        <FileText className="w-5 h-5" />
                      </span>
                      <div className="text-left min-w-0">
                        <div className="text-sm uppercase tracking-wider truncate">
                          Neural PDF Translator
                        </div>
                        <div className="text-[11px] font-semibold text-zinc-400 truncate">
                          160+ Languages · Layout-Locked DTP
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-teal-300 shrink-0 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ================================================================ */
          /* BIND LICENSE / SIGN-IN / MANUAL KEY FALLBACK CARD                */
          /* ================================================================ */
          <div className="rounded-3xl border border-amber-400/40 bg-[#0b101d]/95 shadow-[0_24px_80px_rgba(0,0,0,0.75)] overflow-hidden">
            <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400" />

            <div className="p-6 sm:p-10 space-y-6">
              {/* Detected License Banner (when arriving from AppSumo OAuth or stored key) */}
              {licenseKey && (
                <div className="rounded-2xl bg-emerald-950/35 border border-emerald-400/45 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 shrink-0">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-black uppercase tracking-widest text-emerald-300">
                        AppSumo License Detected
                      </div>
                      <div className="font-mono text-sm sm:text-base font-black text-white break-all mt-0.5">
                        {licenseKey}
                      </div>
                      <div className="text-xs text-zinc-300 mt-1">
                        Plan: <strong className="text-amber-300">{planId || 'appsumo-tier1'}</strong> · Status:{' '}
                        <strong className="text-emerald-300 uppercase">{licenseStatus || 'active'}</strong>
                      </div>
                    </div>
                  </div>

                  {bindingState === 'binding' && (
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-200 text-xs font-black uppercase tracking-wider shrink-0">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Binding Account...</span>
                    </div>
                  )}
                </div>
              )}

              {/* Step 1: Sign-In Gate if Visitor is NOT Signed In */}
              {!user && (
                <div className="rounded-2xl bg-blue-950/30 border border-blue-500/40 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-blue-500/20 border border-blue-400/40 text-blue-300 shrink-0">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-black uppercase tracking-wider text-white">
                        Sign In to Bind Your AppSumo License
                      </h2>
                      <p className="text-xs sm:text-sm text-zinc-300 mt-1 leading-relaxed">
                        Sign in with Google or Email/Password so we can bind your AppSumo license to your V10 profile and unlock instant $0 downloads across all 58 AI Agents.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    data-testid="v10-appsumo-signin-btn"
                    onClick={() => {
                      setLoginModalDismissed(false);
                      setLoginModalRequested(true);
                    }}
                    className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:brightness-110 text-white font-black text-xs uppercase tracking-widest shadow-lg shrink-0 cursor-pointer"
                  >
                    Sign In / Create Account
                  </button>
                </div>
              )}

              {/* Signed-In Status Row */}
              {user && (
                <div className="rounded-2xl bg-emerald-950/25 border border-emerald-500/35 px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-emerald-200 min-w-0">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="truncate">Signed in as {user.email}</span>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-emerald-300 shrink-0">
                    Ready to Bind
                  </span>
                </div>
              )}

              {bindingError && (
                <div className="rounded-xl bg-red-950/60 border border-red-500/60 px-4 py-3 text-xs text-red-100 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{bindingError}</span>
                </div>
              )}

              {/* Manual License Key Fallback Form */}
              <form onSubmit={handleManualSubmit} className="space-y-4 pt-2 border-t border-white/10">
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-amber-300 flex items-center gap-2">
                    <KeyRound className="w-4 h-4" />
                    <span>{licenseKey ? 'Use a Different AppSumo License Key' : 'Enter Your AppSumo License Key'}</span>
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    Paste your AppSumo UUID / License Key below if you arrived directly without OAuth parameters.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1.5">
                      AppSumo License Key
                    </label>
                    <input
                      type="text"
                      value={manualKeyInput}
                      onChange={(e) => {
                        setManualKeyInput(e.target.value);
                        setManualError('');
                      }}
                      placeholder="e.g. a1b2c3d4-e5f6-7890-abcd-ef1234567890"
                      className="w-full rounded-xl bg-black/60 border border-white/15 focus:border-emerald-400 px-4 py-3 text-sm font-mono text-white placeholder-zinc-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1.5">
                      Plan / Tier ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={manualPlanInput}
                      onChange={(e) => setManualPlanInput(e.target.value)}
                      placeholder="appsumo-tier1"
                      className="w-full rounded-xl bg-black/60 border border-white/15 focus:border-emerald-400 px-4 py-3 text-sm font-mono text-white placeholder-zinc-500 outline-none"
                    />
                  </div>
                </div>

                {manualError && (
                  <p className="text-xs font-bold text-red-400">{manualError}</p>
                )}

                <button
                  type="submit"
                  disabled={bindingState === 'binding'}
                  className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300 hover:brightness-110 text-black font-black text-xs uppercase tracking-widest shadow-lg transition-all cursor-pointer disabled:opacity-60"
                >
                  {bindingState === 'binding'
                    ? 'Activating License...'
                    : user
                    ? 'Activate & Unlock All 58 AI Agents'
                    : 'Continue & Sign In to Bind License'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      <LoginRequiredModal
        isOpen={isLoginModalOpen}
        onClose={() => {
          setLoginModalRequested(false);
          setLoginModalDismissed(true);
        }}
        mode="account"
        onLoginSuccess={(signedInUser) => {
          setLoginModalRequested(false);
          if (signedInUser && !signedInUser.isAnonymous) {
            setUser(signedInUser);
          }
        }}
      />
    </div>
  );
}
