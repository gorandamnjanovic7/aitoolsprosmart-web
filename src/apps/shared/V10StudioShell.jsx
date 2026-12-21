import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { V10SeoHelmet } from '../../seo/V10SeoHelmet';
import { V10_PUBLIC_SEO_BY_PATH } from '../../seo/v10SeoRegistry';
import {
  ArrowRight, BookOpen, Check, ChevronDown, ChevronUp, Crown, ExternalLink, Eye, Grid3X3,
  HelpCircle, Home, Link2, Lock, Mail, Search, ShieldCheck, Sparkles, X
} from 'lucide-react';
import { auth } from '../../firebase';
import LoginRequiredModal from '../../LoginRequiredModal';
import V8SecureCheckout from '../../V8SecureCheckout';
import { APPS_CATEGORIES, APPS_REGISTRY, getStudioByPath } from '../appsRegistry';
import { V10VipPitchBar, V10VipPitchGeneratorModal } from './V10VipPitchBar';
import { V10StudioGuideModal } from './V10StudioGuideModal';

export const B2B_SUPPORT_EMAIL = 'info@aitoolsprosmart.com';

export function V10StudioShell({
  appName,
  appSubtitle,
  appPath,
  metaTitle,
  metaDescription,
  ogImage,
  accentClass = 'from-amber-400 to-orange-500',
  products,
  entitlement,
  headerActions,
  unlockButtonLabel,
  children,
}) {
  const navigate = useNavigate();
  const [licenseModalOpen, setLicenseModalOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [switcherQuery, setSwitcherQuery] = useState('');
  const [purchase, setPurchase] = useState(null);
  const [portalTarget, setPortalTarget] = useState(null);
  const [vipModalOpen, setVipModalOpen] = useState(false);
  const [roiGuideOpen, setRoiGuideOpen] = useState(false);
  const [previewBuyerPaywall, setPreviewBuyerPaywall] = useState(false);

  const activeStudio = useMemo(() => getStudioByPath(appPath), [appPath]);
  const [guideOpen, setGuideOpen] = useState(true);
  const [prevAppPath, setPrevAppPath] = useState(appPath);

  if (appPath !== prevAppPath) {
    setPrevAppPath(appPath);
    setGuideOpen(true);
    setRoiGuideOpen(false);
    setSwitcherOpen(false);
    setSwitcherQuery('');
  }

  const openCheckoutForProduct = useCallback((product) => {
    if (!product) return;
    setLicenseModalOpen(false);
    const current = auth.currentUser?.isAnonymous ? null : auth.currentUser;
    setPurchase({ product, uid: current?.uid || '' });
  }, []);

  const openCheckoutForTier = useCallback((tierKey) => {
    const product = products?.[tierKey] || products?.pro;
    openCheckoutForProduct(product);
  }, [products, openCheckoutForProduct]);

  const closePurchase = useCallback(() => setPurchase(null), []);

  useEffect(() => {
    if (!switcherOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSwitcherOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [switcherOpen]);

  const groupedSwitcherApps = useMemo(() => {
    const q = switcherQuery.trim().toLowerCase();
    return APPS_CATEGORIES.map((cat) => {
      const items = APPS_REGISTRY.filter((item) => {
        if (item.category !== cat.id) return false;
        if (!q) return true;
        const hay = `${item.title} ${item.shortTitle} ${item.subtitle} ${item.category} ${item.problemSolved} ${item.keywords}`.toLowerCase();
        return hay.includes(q);
      });
      return { ...cat, items };
    }).filter((group) => group.items.length > 0);
  }, [switcherQuery]);

  const realIsAdmin = Boolean(entitlement?.isAdmin);
  const isSimulatingBuyer = realIsAdmin && previewBuyerPaywall;
  const isAdmin = realIsAdmin && !isSimulatingBuyer;
  const isUnlocked = isSimulatingBuyer ? false : Boolean(entitlement?.pro);
  const totalStudios = APPS_REGISTRY.length;

  const hasRegistrySeo = Boolean(appPath && V10_PUBLIC_SEO_BY_PATH[appPath]);

  return (
    <div ref={setPortalTarget} className="min-h-screen w-full bg-[#090b10] text-zinc-100 flex flex-col !cursor-default selection:bg-amber-500/30 selection:text-amber-100">
      <V10SeoHelmet
        routeKey={appPath}
        titleOverride={hasRegistrySeo ? undefined : metaTitle}
        descriptionOverride={hasRegistrySeo ? undefined : metaDescription}
      />

      {/* Top Studio Bar */}
      <header className="sticky top-0 z-[100] w-full min-h-14 border-b border-white/10 bg-[#090b10] px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 max-w-full flex-[1_1_240px] sm:flex-[1_1_380px] xl:flex-[1_1_420px]">
          <button
            type="button"
            onClick={() => navigate('/')}
            title="Return to AI Tools Pro Smart Home"
            className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white transition-colors shrink-0 cursor-pointer"
          >
            <Home className="w-4 h-4" />
          </button>

          <Link
            to="/apps"
            title={`All ${totalStudios} V10 Browser Studios`}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold tracking-wider uppercase text-zinc-300 hover:text-white transition-colors shrink-0 whitespace-nowrap"
          >
            <Grid3X3 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Apps Hub</span>
            <span className="px-1.5 py-0.5 rounded bg-emerald-400 text-black text-[9px] font-black leading-none">
              {totalStudios}
            </span>
          </Link>

          <div className="h-5 w-px bg-white/10 hidden sm:block shrink-0" />

          {/* Categorized Switch Studio Selector */}
          <div className="relative min-w-0 flex-1">
            <button
              type="button"
              data-v10-switcher-btn="true"
              data-completed-audit={activeStudio?.completedAudit ? 'true' : undefined}
              aria-expanded={switcherOpen}
              title={
                activeStudio?.completedAudit
                  ? `* ${appSubtitle ? `${appName} — ${appSubtitle}` : appName}`
                  : appSubtitle
                    ? `${appName} — ${appSubtitle}`
                    : appName
              }
              onClick={() => setSwitcherOpen((v) => !v)}
              className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-white/5 border border-transparent hover:border-white/10 transition-colors min-w-0 max-w-full overflow-hidden cursor-pointer"
            >
              <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${accentClass} shrink-0`} />
              <div className="flex flex-col text-left min-w-0 flex-1 overflow-hidden">
                <span className="block text-xs sm:text-sm font-black tracking-tight text-white truncate">
                  {activeStudio?.completedAudit && !String(appName || '').trim().startsWith('*') && (
                    <span className="text-amber-400" title="Completed & audited studio">* </span>
                  )}
                  {appName}
                </span>
                {appSubtitle && (
                  <span className="text-[10px] text-zinc-400 truncate hidden md:block leading-tight mt-0.5">{appSubtitle}</span>
                )}
              </div>
              <span className="hidden 2xl:inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[9px] font-bold uppercase tracking-wider text-zinc-300 shrink-0 whitespace-nowrap">
                Switch Studio
              </span>
              <ChevronDown className={`w-3.5 h-3.5 text-zinc-400 shrink-0 transition-transform ${switcherOpen ? 'rotate-180' : ''}`} />
            </button>

            {switcherOpen && (
              <>
                <div className="fixed inset-0 z-[990] bg-black/55" onClick={() => setSwitcherOpen(false)} />
                <div
                  role="menu"
                  data-v10-switcher-menu="true"
                  style={{ backgroundColor: '#090b10' }}
                  className="fixed sm:absolute left-3 right-3 sm:left-0 sm:right-auto top-14 sm:top-full sm:mt-2 z-[1000] w-auto sm:w-[700px] max-w-[94vw] max-h-[76vh] overflow-hidden rounded-2xl border border-white/15 bg-[#090b10] shadow-[0_30px_90px_rgba(0,0,0,0.98)] flex flex-col"
                >
                  {/* Sticky Switcher Header + Search */}
                  <div style={{ backgroundColor: '#090b10' }} className="p-3 border-b border-white/10 flex flex-col gap-2.5 shrink-0">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-black uppercase tracking-widest text-zinc-400">
                      <span>Switch Studio · V10 Suite ({totalStudios} Live Studios)</span>
                      <Link
                        to="/apps"
                        onClick={() => setSwitcherOpen(false)}
                        className="text-emerald-400 hover:text-emerald-300 hover:underline shrink-0"
                      >
                        Open All-Studios Hub →
                      </Link>
                    </div>
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={switcherQuery}
                        onChange={(e) => setSwitcherQuery(e.target.value)}
                        placeholder={`Search ${totalStudios} studios by name, category, or workflow...`}
                        data-v10-switcher-search="true"
                        autoFocus
                        className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#11151f] border border-white/15 focus:border-emerald-400/70 text-xs text-white placeholder:text-zinc-500 outline-none"
                      />
                      {switcherQuery && (
                        <button
                          type="button"
                          onClick={() => setSwitcherQuery('')}
                          aria-label="Clear studio search"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 5 Categorized Groups */}
                  <div style={{ backgroundColor: '#090b10' }} className="p-3 overflow-y-auto flex flex-col gap-4">
                    {groupedSwitcherApps.length === 0 ? (
                      <div className="py-8 text-center text-xs text-zinc-400">
                        No studios match &ldquo;{switcherQuery}&rdquo;. Try &ldquo;PDF&rdquo;, &ldquo;3D&rdquo;, &ldquo;300 DPI&rdquo;, &ldquo;CSV&rdquo;, or &ldquo;Scope&rdquo;.
                      </div>
                    ) : (
                      groupedSwitcherApps.map((group) => (
                        <div key={group.id} data-v10-switcher-group={group.id} className="flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-2 px-1">
                            <span className="text-[10px] font-black uppercase tracking-[0.16em] text-zinc-300">
                              {group.label}
                            </span>
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-zinc-400">
                              {group.items.length}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {group.items.map((item) => {
                              const Icon = item.icon;
                              const active = item.path === appPath;
                              return (
                                <Link
                                  key={item.path}
                                  to={item.path}
                                  onClick={() => setSwitcherOpen(false)}
                                  className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-colors ${
                                    active
                                      ? 'bg-[#1a160c] border border-amber-400/70 text-white'
                                      : 'bg-[#11151f] hover:bg-[#181e2c] border border-white/10 text-zinc-200'
                                  }`}
                                >
                                  <span className="p-1.5 rounded-lg bg-white/5 text-amber-400 shrink-0">
                                    <Icon className="w-4 h-4" />
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <div className="text-xs font-bold truncate">
                                      {item.completedAudit && (
                                        <span className="text-amber-400" title="Completed & audited studio">* </span>
                                      )}
                                      {item.shortTitle || item.title.replace(/^V10 · /, '')}
                                    </div>
                                    <div className="text-[10px] text-zinc-400 truncate">{item.subtitle}</div>
                                  </div>
                                  {item.badge && (
                                    <span className="text-[8.5px] font-black px-1.5 py-0.5 rounded bg-emerald-400 text-black shrink-0 uppercase">
                                      {item.badge}
                                    </span>
                                  )}
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2 min-w-0 max-w-full flex-[0_1_auto] ml-auto">
          {activeStudio && (
            <>
              <button
                type="button"
                data-v10-studio-roi-guide-btn="true"
                onClick={() => setRoiGuideOpen(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#D4AF37]/15 hover:bg-[#D4AF37] border border-[#D4AF37]/50 text-[#F3E5AB] hover:text-black text-[10px] sm:text-[11px] font-black uppercase tracking-wider transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Studio Guide &amp; ROI</span>
                <span className="sm:hidden">ROI</span>
              </button>

              <button
                type="button"
                data-v10-guide-toggle="true"
                aria-expanded={guideOpen}
                onClick={() => setGuideOpen((v) => !v)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[10px] sm:text-[11px] font-black uppercase tracking-wider transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                  guideOpen
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                    : 'bg-white/5 hover:bg-white/10 border-white/15 text-zinc-200 hover:text-white'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="hidden xl:inline">Quick Bar</span>
              </button>
            </>
          )}

          {headerActions}

          {isAdmin && (
            <button
              type="button"
              data-testid="v10-admin-vip-btn"
              onClick={() => setVipModalOpen(true)}
              title="Open Admin 1-Click VIP Pitch Link & LinkedIn DM Builder"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[#F3E5AB] text-[10px] font-black uppercase tracking-wider hover:bg-[#D4AF37] hover:text-black transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Link2 className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">VIP Pitch Link</span>
            </button>
          )}

          {realIsAdmin && (
            <div
              role="group"
              aria-label="Admin Mode vs Buyer Paywall Preview"
              data-testid="v10-admin-paywall-toggle"
              className="inline-flex items-center rounded-lg p-0.5 bg-white/[0.04] border border-white/15 shrink-0 max-w-full"
            >
              <button
                type="button"
                onClick={() => {
                  if (isSimulatingBuyer) setPreviewBuyerPaywall(false);
                  else setLicenseModalOpen(true);
                }}
                title={isSimulatingBuyer ? 'Restore full Admin Master privileges' : 'Admin Master active (click to inspect license modal)'}
                className={`flex items-center gap-1 px-2 py-1 rounded-md text-[9.5px] font-black uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
                  !isSimulatingBuyer
                    ? 'bg-emerald-500/25 border border-emerald-400/50 text-emerald-200'
                    : 'text-zinc-400 hover:text-white border border-transparent'
                }`}
              >
                <ShieldCheck className="w-3 h-3 shrink-0" />
                <span className="hidden sm:inline">Admin Master</span>
              </button>
              <button
                type="button"
                data-testid="v10-toggle-buyer-paywall-btn"
                onClick={() => setPreviewBuyerPaywall((v) => !v)}
                title="Temporarily simulate a non-paying visitor to test the buyer paywall & checkout flow without logging out"
                className={`flex items-center gap-1 px-2 py-1 rounded-md text-[9.5px] font-black uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
                  isSimulatingBuyer
                    ? 'bg-amber-400 text-black border border-amber-300 shadow'
                    : 'text-amber-300/90 hover:text-amber-200 hover:bg-amber-500/10 border border-transparent'
                }`}
              >
                {isSimulatingBuyer ? <Lock className="w-3 h-3 shrink-0" /> : <Eye className="w-3 h-3 shrink-0" />}
                <span className="hidden md:inline">Test Buyer View (Paywall)</span>
                <span className="md:hidden">Buyer View</span>
              </button>
            </div>
          )}

          {!realIsAdmin && isUnlocked ? (
            <button
              type="button"
              onClick={() => setLicenseModalOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[10px] font-black uppercase tracking-wider hover:bg-amber-500/25 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Crown className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Studio Pro</span>
            </button>
          ) : !isUnlocked ? (
            <button
              type="button"
              onClick={() => setLicenseModalOpen(true)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r ${accentClass} text-black text-[10px] sm:text-xs font-black uppercase tracking-wider hover:brightness-110 transition-all shadow-lg cursor-pointer shrink-0 whitespace-nowrap`}
            >
              <Crown className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{unlockButtonLabel || 'Unlock Pro / White-Label'}</span>
              <span className="sm:hidden">Pro</span>
            </button>
          ) : null}
        </div>
      </header>

      {/* Active Admin Buyer Paywall Simulation Ribbon */}
      {isSimulatingBuyer && (
        <div
          data-testid="v10-buyer-paywall-banner"
          className="border-b border-amber-400/40 bg-amber-500/15 px-3 sm:px-5 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-100"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="font-bold truncate">
              TEST BUYER VIEW (PAYWALL) ACTIVE — Simulating non-paying visitor checkout flow. Your Admin session stays signed in.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setPreviewBuyerPaywall(false)}
            className="px-2.5 py-0.5 rounded-md bg-emerald-400 hover:bg-emerald-300 text-black text-[10px] font-black uppercase tracking-wider shrink-0 cursor-pointer"
          >
            Restore Admin Master
          </button>
        </div>
      )}

      {/* Shared Executive VIP Client Concierge Bar (0px overlap below sticky header) */}
      <V10VipPitchBar variant="studio" />

      {/* Collapsible 3-Step Studio Onboarding Bar */}
      {activeStudio && guideOpen && (
        <section
          aria-label="How to use this studio"
          data-v10-onboarding-bar="true"
          className="border-b border-emerald-500/20 bg-gradient-to-r from-[#0c121d] via-[#0b1019] to-[#0a1414] px-3 sm:px-5 py-3"
        >
          <div className="max-w-[1600px] mx-auto flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-black uppercase tracking-[0.16em] shrink-0">
                  <Sparkles className="w-3 h-3" />
                  <span>HOW TO USE THIS STUDIO (1 → 2 → 3)</span>
                </span>
                <span className="text-[11px] text-zinc-300 font-medium truncate">
                  {activeStudio.problemSolved}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="hidden xl:flex items-center gap-1.5 text-[10px] font-bold text-zinc-300 bg-black/40 border border-white/10 rounded-full px-3 py-1">
                  <span className="text-emerald-300">1. Drop In:</span>
                  <span className="truncate max-w-[170px]">{activeStudio.ioFlow?.input}</span>
                  <ArrowRight className="w-3 h-3 text-zinc-500 shrink-0" />
                  <span className="text-amber-300">2. Auto-Process:</span>
                  <span className="truncate max-w-[170px]">{activeStudio.ioFlow?.action}</span>
                  <ArrowRight className="w-3 h-3 text-zinc-500 shrink-0" />
                  <span className="text-sky-300">3. Export:</span>
                  <span className="truncate max-w-[170px]">{activeStudio.ioFlow?.output}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setGuideOpen(false)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold uppercase tracking-wider text-zinc-300 hover:text-white cursor-pointer"
                >
                  <span>Hide Guide</span>
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {activeStudio.steps3?.map((s) => (
                <div
                  key={s.step}
                  className="rounded-xl bg-[#090b10]/85 border border-white/10 px-3 py-2 flex items-start gap-2.5 min-w-0"
                >
                  <span className="w-6 h-6 rounded-lg bg-emerald-400/15 border border-emerald-400/40 text-emerald-300 font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    {s.step}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] font-black text-white leading-snug">
                      Step {s.step}: {s.title}
                    </div>
                    <p className="text-[10.5px] text-zinc-400 leading-snug mt-0.5">
                      {s.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Main App Body */}
      <main className="flex-1 flex flex-col min-h-0">
        {typeof children === 'function'
          ? children({
              isProUnlocked: isUnlocked,
              isAdmin,
              isSimulatingBuyer,
              openLicenseModal: () => setLicenseModalOpen(true),
              openCheckoutForTier,
              openCheckoutForProduct,
              openVipGenerator: () => setVipModalOpen(true),
            })
          : children}
      </main>

      {/* License & B2B White-Label Modal */}
      {licenseModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="relative w-full max-w-2xl rounded-3xl border border-white/15 bg-[#0f131b] shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-white/10 flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[10px] font-black uppercase tracking-widest mb-2">
                  <Sparkles className="w-3 h-3" />
                  <span>{isAdmin ? 'Admin Master Access Active' : isUnlocked ? 'Studio Pro Active' : 'Commercial Licensing & White-Label'}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white">{appName}</h2>
                <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                  100% browser-native production engine. One-time commercial software license — zero recurring SaaS fees.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLicenseModalOpen(false)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Pro Tier */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 mb-1">Single Studio License</div>
                  <div className="text-lg font-black text-white">{products?.pro?.shortTitle || 'Studio Pro License'}</div>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">${(products?.pro?.price || 490).toLocaleString('en-US')}</span>
                    <span className="text-xs text-zinc-400">USD one-time</span>
                  </div>
                  <ul className="mt-4 space-y-2 text-xs text-zinc-300">
                    {(products?.pro?.features || [
                      'Unlimited high-resolution unwatermarked exports',
                      'Full commercial client production rights',
                      'Metadata-stripped sRGB & vector deliverables',
                      'JSON project save & reopen archive',
                    ]).map((f, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => openCheckoutForTier('pro')}
                  className="mt-5 w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Acquire Pro License · ${(products?.pro?.price || 490).toLocaleString('en-US')}
                </button>
              </div>

              {/* White-Label Tier */}
              <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/[0.06] p-5 flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-1">
                    Non-Exclusive Agency White-Label &amp; Source License
                  </div>
                  <div className="text-lg font-black text-white">
                    {products?.whitelabel?.shortTitle || 'Non-Exclusive Agency White-Label & Source License'}
                  </div>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">${(products?.whitelabel?.price || 1990).toLocaleString('en-US')}</span>
                    <span className="text-xs text-zinc-400">USD one-time</span>
                  </div>
                  <ul className="mt-4 space-y-2 text-xs text-zinc-200">
                    {(products?.whitelabel?.features || [
                      'Complete React/Vite source code & self-hostable deploy bundle',
                      'Rebrand with your agency domain & colors for agency/client campaigns',
                      'Non-exclusive license: creator retains full IP ownership & continues selling on aitoolsprosmart.com',
                      'Resale or redistribution of raw source code on marketplaces is prohibited · Onboarding via info@aitoolsprosmart.com',
                    ]).map((f, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 pt-2.5 border-t border-emerald-400/20 text-[10.5px] leading-relaxed text-emerald-200/85">
                    <strong className="text-emerald-300">Non-Exclusive Agency License:</strong> Rebrand &amp; self-host for agency/client campaigns. Creator retains full IP ownership and continues selling this app on aitoolsprosmart.com. Resale/redistribution of raw source code on marketplaces is prohibited.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openCheckoutForTier('whitelabel')}
                  className="mt-5 w-full py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Acquire White-Label · ${(products?.whitelabel?.price || 1990).toLocaleString('en-US')}
                </button>
              </div>
            </div>

            <div className="px-6 py-4 bg-black/40 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-zinc-400">
                Need custom enterprise deployment, multi-app bundle pricing, or pro-forma invoice?
              </span>
              <a
                href={`mailto:${B2B_SUPPORT_EMAIL}?subject=${encodeURIComponent(`V10 White-Label Inquiry — ${appName}`)}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-bold transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-amber-400" />
                <span>{B2B_SUPPORT_EMAIL}</span>
                <ExternalLink className="w-3 h-3 text-zinc-400" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Universal 100% English Studio Guide & ROI Modal */}
      {activeStudio && (
        <V10StudioGuideModal
          isOpen={roiGuideOpen}
          onClose={() => setRoiGuideOpen(false)}
          studio={activeStudio}
          isInsideStudio
          onUnlockClick={() => setLicenseModalOpen(true)}
        />
      )}

      {/* Admin-Only 1-Click VIP Pitch Generator Modal */}
      {isAdmin && (
        <V10VipPitchGeneratorModal
          isOpen={vipModalOpen}
          onClose={() => setVipModalOpen(false)}
          isAdmin={isAdmin}
        />
      )}

      {/* Auth Gate for Checkout */}
      {purchase && !purchase.uid && (
        <LoginRequiredModal
          isOpen
          packageName={purchase.product.productName}
          price={purchase.product.price}
          onClose={() => {
            if (!auth.currentUser || auth.currentUser.isAnonymous) closePurchase();
          }}
          onLoginSuccess={(buyer) => {
            const active = buyer?.uid ? buyer : auth.currentUser;
            if (!active?.uid || active.isAnonymous) return closePurchase();
            setPurchase({ product: purchase.product, uid: active.uid });
          }}
        />
      )}

      {/* V8SecureCheckout */}
      {purchase?.uid && (
        <V8SecureCheckout
          {...purchase.product}
          disableExclusiveBuyout
          productCategory="software_studio"
          projectImage={ogImage || '/og-cover-v10.jpg'}
          isOpen
          simulateBuyerView={isSimulatingBuyer}
          portalTarget={portalTarget}
          onClose={closePurchase}
        />
      )}
    </div>
  );
}
