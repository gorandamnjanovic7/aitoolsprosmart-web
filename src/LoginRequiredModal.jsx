// POČETAK FAJLA: LoginRequiredModal.jsx
import React, { useState } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lock, ShieldCheck, CheckCircle, AlertTriangle, Mail, KeyRound, Loader2 } from 'lucide-react';

import { auth, provider } from './firebase';
import {
  signInWithGoogleSafe,
  signInWithGoogleRedirectSafe,
  signInWithEmailSafe,
  registerWithEmailSafe,
  sendPasswordResetSafe,
  formatFirebaseAuthError,
  PENDING_CHECKOUT_REDIRECT_KEY
} from './utils/v10Auth';

const LoginRequiredModal = ({
  isOpen,
  onClose,
  onLoginSuccess,
  packageName = "Selected Package",
  price = 0,
  pendingCheckoutPayload = null,
  mode = 'checkout' // 'checkout' | 'account'
}) => {
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authErrorCode, setAuthErrorCode] = useState('');
  const [authInfo, setAuthInfo] = useState('');
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [emailMode, setEmailMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [prevOpen, setPrevOpen] = useState(isOpen);

  if (isOpen !== prevOpen) {
    setPrevOpen(isOpen);
    if (!isOpen) {
      setLoading(false);
      setAuthError('');
      setAuthErrorCode('');
      setAuthInfo('');
    }
  }

  const finishSuccess = async (user) => {
    if (!user) return;
    if (typeof onLoginSuccess === 'function') {
      await onLoginSuccess(user);
    }
    if (typeof onClose === 'function') {
      onClose();
    }
  };

  const persistPendingCheckoutForRedirect = () => {
    if (mode !== 'checkout' || !pendingCheckoutPayload) return;
    try {
      window.sessionStorage.setItem(
        PENDING_CHECKOUT_REDIRECT_KEY,
        JSON.stringify(pendingCheckoutPayload)
      );
    } catch {
      // Ignore storage errors
    }
  };

  const handleGoogleLogin = async () => {
    if (loading) return;
    setAuthError('');
    setAuthErrorCode('');
    setAuthInfo('');
    setLoading(true);
    try {
      const { user, redirected } = await signInWithGoogleSafe(auth, provider, {
        allowRedirectFallback: false
      });
      if (redirected) return;
      if (user) {
        await finishSuccess(user);
      }
    } catch (error) {
      console.error("Google login error:", error);
      setAuthErrorCode(String(error?.code || ''));
      setAuthError(formatFirebaseAuthError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRedirectLogin = async () => {
    if (loading) return;
    setAuthError('');
    setAuthErrorCode('');
    setAuthInfo('');
    setLoading(true);
    persistPendingCheckoutForRedirect();
    try {
      await signInWithGoogleRedirectSafe(auth, provider);
    } catch (error) {
      console.error("Google redirect login error:", error);
      setAuthErrorCode(String(error?.code || ''));
      setAuthError(formatFirebaseAuthError(error));
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setAuthError('');
    setAuthErrorCode('');
    setAuthInfo('');
    setLoading(true);
    try {
      const { user } =
        emailMode === 'signup'
          ? await registerWithEmailSafe(auth, email, password, displayName)
          : await signInWithEmailSafe(auth, email, password);
      if (user) {
        await finishSuccess(user);
      }
    } catch (error) {
      console.error("Email auth error:", error);
      setAuthErrorCode(String(error?.code || ''));
      setAuthError(formatFirebaseAuthError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (loading) return;
    setAuthError('');
    setAuthErrorCode('');
    setAuthInfo('');
    if (!email.trim() || !email.includes('@')) {
      setAuthError('Enter your email address above first, then click "Forgot password?".');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetSafe(auth, email);
      setAuthInfo(`Password reset link sent to ${email.trim()}. Check your inbox and spam folder.`);
    } catch (error) {
      setAuthErrorCode(String(error?.code || ''));
      setAuthError(formatFirebaseAuthError(error));
    } finally {
      setLoading(false);
    }
  };

  const isAccountMode = mode === 'account';

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-[#02040a]/90 backdrop-blur-md overflow-y-auto"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !loading && typeof onClose === 'function') {
              onClose();
            }
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 24 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onMouseDown={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg my-auto bg-[#080d1a] border border-blue-900/60 rounded-[2rem] shadow-[0_0_80px_rgba(37,99,235,0.25)] overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-transparent to-cyan-500/5 pointer-events-none"></div>

            <button
              type="button"
              aria-label="Close login modal"
              onClick={onClose}
              disabled={loading}
              className="absolute top-4 right-4 sm:top-5 sm:right-5 z-20 text-zinc-400 hover:text-white transition-colors disabled:opacity-40 p-2 cursor-pointer"
            >
              <X size={24} strokeWidth={2.5} />
            </button>

            <div className="relative z-10 p-6 sm:p-8 text-center">
              <div className="mx-auto mb-4 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-blue-600/10 border border-blue-500/40 flex items-center justify-center shadow-[0_0_35px_rgba(37,99,235,0.35)]">
                <Lock className="w-7 h-7 text-blue-400" strokeWidth={1.8} />
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-950/50 border border-blue-500/30 text-blue-300 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.25em] mb-4">
                <ShieldCheck size={14} />
                {isAccountMode ? 'V10 Client & Agency Access' : 'Secure Account Required'}
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-widest leading-tight mb-2.5">
                {isAccountMode ? 'Sign In to V10' : 'Login Required'}
              </h2>

              <p className="text-zinc-400 text-[12px] sm:text-sm leading-relaxed max-w-md mx-auto mb-5">
                {isAccountMode
                  ? 'Access your My Vault downloads, studio entitlements, credits, and instant commercial licenses.'
                  : 'To buy this package, verify your account first. This protects your license, payment request, and My Vault access.'}
              </p>

              {!isAccountMode && (
                <div className="bg-[#050914] border border-blue-900/40 rounded-2xl p-4 mb-5 text-left shadow-inner">
                  <p className="text-[9px] sm:text-[10px] text-zinc-500 uppercase tracking-widest font-black mb-1.5">
                    Selected Package
                  </p>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-white font-black uppercase tracking-wider text-xs sm:text-sm leading-tight">
                        {packageName}
                      </h3>
                      <p className="text-zinc-500 text-[10px] sm:text-[11px] mt-0.5">
                        Secure checkout continues right after login.
                      </p>
                    </div>
                    <div className="text-blue-400 font-black text-lg sm:text-2xl whitespace-nowrap">
                      ${price}
                    </div>
                  </div>
                </div>
              )}

              <button
                type="button"
                data-testid="v10-auth-google-btn"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2.5 bg-gradient-to-r from-blue-700 to-blue-500 hover:from-blue-600 hover:to-cyan-400 text-white font-black py-3.5 sm:py-4 rounded-xl text-xs sm:text-sm tracking-widest uppercase transition-all duration-200 disabled:opacity-60 shadow-[0_0_30px_rgba(37,99,235,0.35)] hover:scale-[1.01] cursor-pointer"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
                <span>{loading ? "Connecting Google..." : "Continue with Google"}</span>
              </button>

              <div className="my-4 flex items-center gap-3">
                <div className="h-px flex-1 bg-white/10" />
                <button
                  type="button"
                  onClick={() => {
                    setShowEmailForm((prev) => !prev);
                    setAuthError('');
                    setAuthInfo('');
                  }}
                  className="text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-amber-300 transition-colors cursor-pointer"
                >
                  {showEmailForm ? 'Hide Email Sign-In' : 'Or Sign In with Email'}
                </button>
                <div className="h-px flex-1 bg-white/10" />
              </div>

              {showEmailForm && (
                <form onSubmit={handleEmailSubmit} className="space-y-3 text-left bg-[#050914] border border-white/10 rounded-2xl p-4 mb-4">
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/60 border border-white/10">
                    <button
                      type="button"
                      onClick={() => { setEmailMode('signin'); setAuthError(''); setAuthInfo(''); }}
                      className={`py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer transition-all ${
                        emailMode === 'signin'
                          ? 'bg-amber-400 text-black'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => { setEmailMode('signup'); setAuthError(''); setAuthInfo(''); }}
                      className={`py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer transition-all ${
                        emailMode === 'signup'
                          ? 'bg-amber-400 text-black'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Create Account
                    </button>
                  </div>

                  {emailMode === 'signup' && (
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400 mb-1">
                        Full Name / Agency
                      </label>
                      <input
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Your name or studio"
                        className="w-full rounded-xl bg-black/60 border border-white/15 focus:border-blue-400 px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400 mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@agency.com"
                        className="w-full rounded-xl bg-black/60 border border-white/15 focus:border-blue-400 pl-9 pr-3.5 py-2.5 text-xs text-white placeholder-zinc-500 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400">
                        Password
                      </label>
                      {emailMode === 'signin' && (
                        <button
                          type="button"
                          onClick={handleForgotPassword}
                          className="text-[10px] font-bold text-blue-400 hover:text-cyan-300 cursor-pointer normal-case tracking-normal"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="password"
                        required
                        minLength={6}
                        autoComplete={emailMode === 'signup' ? 'new-password' : 'current-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full rounded-xl bg-black/60 border border-white/15 focus:border-blue-400 pl-9 pr-3.5 py-2.5 text-xs text-white placeholder-zinc-500 outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-amber-400 hover:bg-amber-300 text-black font-black py-3 rounded-xl text-xs uppercase tracking-widest transition-all disabled:opacity-60 cursor-pointer"
                  >
                    {loading
                      ? 'Authenticating...'
                      : emailMode === 'signup'
                      ? 'Create Account & Sign In'
                      : 'Sign In with Email'}
                  </button>
                </form>
              )}

              {authInfo && (
                <div
                  role="status"
                  className="mt-3 flex items-start gap-3 bg-emerald-950/60 border border-emerald-500/60 rounded-xl p-3.5 text-left"
                >
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <p className="text-[11px] sm:text-xs text-emerald-100 font-semibold leading-relaxed">
                    {authInfo}
                  </p>
                </div>
              )}

              {authError && (
                <div
                  role="alert"
                  data-testid="v10-auth-modal-error"
                  className="mt-3 flex flex-col gap-2.5 bg-red-950/70 border border-red-500/70 rounded-xl p-3.5 text-left"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-[11px] sm:text-xs text-red-100 font-semibold leading-relaxed">
                      {authError}
                    </p>
                  </div>
                  {authErrorCode === 'auth/popup-blocked' && (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleGoogleRedirectLogin}
                      className="self-start px-3 py-1.5 rounded-lg bg-red-500/25 hover:bg-red-500/40 border border-red-400/60 text-[10px] font-black uppercase tracking-wider text-white cursor-pointer"
                    >
                      Try Google Redirect Sign-In
                    </button>
                  )}
                </div>
              )}

              {!isAccountMode && (
                <div className="mt-4 flex items-start gap-3 bg-emerald-950/20 border border-emerald-500/20 rounded-xl p-3.5 text-left">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <p className="text-[10px] sm:text-[11px] text-emerald-100/80 leading-relaxed">
                    After successful login, the secure checkout window opens automatically for this package.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default LoginRequiredModal;
// KRAJ FAJLA: LoginRequiredModal.jsx
