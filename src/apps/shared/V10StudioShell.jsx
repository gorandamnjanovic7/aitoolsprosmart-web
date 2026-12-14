import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ArrowLeft, Check, Crown, ExternalLink, Grid3X3, Home, Mail, ShieldCheck, Sparkles, X, ChevronDown
} from 'lucide-react';
import { auth } from '../../firebase';
import LoginRequiredModal from '../../LoginRequiredModal';
import V8SecureCheckout from '../../V8SecureCheckout';
import { APPS_MENU_ITEMS } from '../appsRegistry';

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
  children,
}) {
  const navigate = useNavigate();
  const [licenseModalOpen, setLicenseModalOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [purchase, setPurchase] = useState(null);
  const [portalTarget, setPortalTarget] = useState(null);

  const openCheckoutForTier = useCallback((tierKey) => {
    const product = products?.[tierKey] || products?.pro;
    if (!product) return;
    setLicenseModalOpen(false);
    const current = auth.currentUser?.isAnonymous ? null : auth.currentUser;
    setPurchase({ product, uid: current?.uid || '' });
  }, [products]);

  const closePurchase = useCallback(() => setPurchase(null), []);

  useEffect(() => {
    if (!switcherOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSwitcherOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [switcherOpen]);

  const isUnlocked = Boolean(entitlement?.pro);
  const isAdmin = Boolean(entitlement?.isAdmin);

  return (
    <div ref={setPortalTarget} className="min-h-screen w-full bg-[#090b10] text-zinc-100 flex flex-col !cursor-default selection:bg-amber-500/30 selection:text-amber-100">
      <Helmet>
        <title>{metaTitle}</title>
        <meta name="description" content={metaDescription} />
      </Helmet>

      {/* Top Studio Bar */}
      <header className="sticky top-0 z-[100] h-14 border-b border-white/10 bg-[#090b10] px-3 sm:px-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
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
            title="All V10 Browser Apps"
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold tracking-wider uppercase text-zinc-300 hover:text-white transition-colors shrink-0"
          >
            <Grid3X3 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Apps Hub</span>
          </Link>

          <div className="h-5 w-px bg-white/10 hidden sm:block" />

          {/* App Switcher */}
          <div className="relative min-w-0">
            <button
              type="button"
              data-v10-switcher-btn="true"
              onClick={() => setSwitcherOpen((v) => !v)}
              className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-white/5 transition-colors min-w-0 cursor-pointer"
            >
              <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${accentClass} shrink-0`} />
              <div className="flex flex-col text-left min-w-0">
                <span className="text-xs sm:text-sm font-black tracking-tight text-white truncate">{appName}</span>
                {appSubtitle && (
                  <span className="text-[10px] text-zinc-400 truncate hidden md:block leading-none">{appSubtitle}</span>
                )}
              </div>
              <ChevronDown className={`w-3.5 h-3.5 text-zinc-400 shrink-0 transition-transform ${switcherOpen ? 'rotate-180' : ''}`} />
            </button>

            {switcherOpen && (
              <>
                <div className="fixed inset-0 z-[990] bg-black/40" onClick={() => setSwitcherOpen(false)} />
                <div
                  role="menu"
                  data-v10-switcher-menu="true"
                  style={{ backgroundColor: '#090b10' }}
                  className="fixed sm:absolute left-3 right-3 sm:left-0 sm:right-auto top-14 sm:top-full sm:mt-2 z-[1000] w-auto sm:w-[660px] max-w-[94vw] max-h-[70vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#090b10] shadow-[0_30px_90px_rgba(0,0,0,0.96)] p-3 flex flex-col gap-2.5"
                >
                  <div className="px-2 py-1 text-[10px] font-black uppercase tracking-widest text-zinc-400 flex items-center justify-between border-b border-white/10 pb-2">
                    <span>V10 Enterprise Browser Suite (19 Studios)</span>
                    <Link to="/apps" onClick={() => setSwitcherOpen(false)} className="text-emerald-400 hover:underline">
                      Open Suite Hub →
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {APPS_MENU_ITEMS.filter((item) => item.path !== '/apps').map((item) => {
                      const Icon = item.icon;
                      const active = item.path === appPath;
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setSwitcherOpen(false)}
                          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                            active
                              ? 'bg-[#1a160c] border border-amber-400/60 text-white'
                              : 'bg-[#11151f] hover:bg-[#181e2c] border border-white/10 text-zinc-200'
                          }`}
                        >
                          <span className="p-1.5 rounded-lg bg-white/5 text-amber-400 shrink-0">
                            <Icon className="w-4 h-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold truncate">{item.title.replace(/^V10 · /, '')}</div>
                            <div className="text-[10px] text-zinc-400 truncate">{item.subtitle}</div>
                          </div>
                          {item.badge && (
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-emerald-400 text-black shrink-0">
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {headerActions}

          {isAdmin ? (
            <button
              type="button"
              onClick={() => setLicenseModalOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-black uppercase tracking-wider hover:bg-emerald-500/25 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Admin Master</span>
            </button>
          ) : isUnlocked ? (
            <button
              type="button"
              onClick={() => setLicenseModalOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[10px] font-black uppercase tracking-wider hover:bg-amber-500/25 transition-colors cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Studio Pro</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setLicenseModalOpen(true)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r ${accentClass} text-black text-[10px] sm:text-xs font-black uppercase tracking-wider hover:brightness-110 transition-all shadow-lg cursor-pointer`}
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Unlock Pro / White-Label</span>
            </button>
          )}
        </div>
      </header>

      {/* Main App Body */}
      <main className="flex-1 flex flex-col min-h-0">
        {typeof children === 'function'
          ? children({
              isProUnlocked: isUnlocked,
              isAdmin,
              openLicenseModal: () => setLicenseModalOpen(true),
              openCheckoutForTier,
            })
          : children}
      </main>

      {/* License & B2B White-Label Modal */}
      {licenseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="relative w-full max-w-2xl rounded-3xl border border-white/15 bg-[#0f131b] shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-white/10 flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[10px] font-black uppercase tracking-widest mb-2">
                  <Sparkles className="w-3 h-3" />
                  <span>{isAdmin ? 'Admin Master Access Active' : isUnlocked ? 'Studio Pro Active' : 'Commercial Licensing & White-Label'}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white">{appName}</h2>
                <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                  100% browser-native production engine. One-time commercial buyout — zero recurring SaaS fees.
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
                    <span className="text-3xl font-black text-white">${products?.pro?.price || 490}</span>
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
                  Acquire Pro License · ${products?.pro?.price || 490}
                </button>
              </div>

              {/* White-Label Tier */}
              <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/[0.06] p-5 flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-1">Agency Source Buyout</div>
                  <div className="text-lg font-black text-white">{products?.whitelabel?.shortTitle || 'Agency White-Label + Source'}</div>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">${products?.whitelabel?.price || 1990}</span>
                    <span className="text-xs text-zinc-400">USD one-time</span>
                  </div>
                  <ul className="mt-4 space-y-2 text-xs text-zinc-200">
                    {(products?.whitelabel?.features || [
                      'Complete React/Vite source code & deploy bundle',
                      'Rebrand with your agency domain & client colors',
                      'Unlimited seats & commercial client resale rights',
                      'Direct onboarding via info@aitoolsprosmart.com',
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
                  onClick={() => openCheckoutForTier('whitelabel')}
                  className="mt-5 w-full py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Acquire White-Label · ${products?.whitelabel?.price || 1990}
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
          projectImage={ogImage || '/og-cover-v10.jpg'}
          isOpen
          portalTarget={portalTarget}
          onClose={closePurchase}
        />
      )}
    </div>
  );
}
