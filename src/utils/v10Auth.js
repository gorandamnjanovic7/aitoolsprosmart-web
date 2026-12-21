import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  signOut
} from 'firebase/auth';

const REDIRECT_PENDING_KEY = 'v10_auth_redirect_pending';
const REDIRECT_PENDING_MAX_AGE_MS = 10 * 60 * 1000;
export const PENDING_CHECKOUT_REDIRECT_KEY = 'v10_pending_checkout_after_redirect';

const SESSION_KEYS_TO_CLEAR = [
  'pending_v10_package',
  'v10_pending_project',
  'v10_pending_project_split',
  'v8_pending_checkout',
  'v10_vip_session',
  'v10_auth_token',
  'auth_token',
  'idToken',
  'firebaseToken',
  REDIRECT_PENDING_KEY,
  PENDING_CHECKOUT_REDIRECT_KEY
];

export const ADMIN_EMAILS = [
  'damnjanovicgoran7@gmail.com',
  'aitoolsprosmart@gmail.com',
  'info@aitoolsprosmart.com'
];

export function isAdminEmail(email) {
  if (!email) return false;
  return ADMIN_EMAILS.includes(String(email).trim().toLowerCase());
}

export function formatFirebaseAuthError(error) {
  const code = String(error?.code || '');
  const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';

  switch (code) {
    case 'auth/unauthorized-domain':
      return `Google Sign-In is blocked on "${host}" because this domain is not yet added to Firebase Authorized Domains. Add "${host}" in Firebase Console -> Authentication -> Settings -> Authorized domains.`;
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google Sign-In popup. Allow popups for this site, click "Try Google Redirect", or sign in with Email & Password below.';
    case 'auth/popup-closed-by-user':
      return 'Google Sign-In window was closed before completing login. Click "Continue with Google" to try again.';
    case 'auth/cancelled-popup-request':
      return 'Another sign-in window was already open. Please click "Continue with Google" again.';
    case 'auth/network-request-failed':
      return 'Network error while reaching Firebase Auth. Check your connection or disable strict privacy blockers for accounts.google.com and identitytoolkit.googleapis.com.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is currently disabled in Firebase Authentication settings. Please use Google Sign-In or contact info@aitoolsprosmart.com.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Contact info@aitoolsprosmart.com for support.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Double-check your credentials or use "Forgot password?" / Google Sign-In.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Switch to "Sign In" or use Google Sign-In.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a minute and try again, or use Google Sign-In.';
    case 'auth/redirect-blocked':
      return 'Browser third-party cookie blocking prevented Google redirect sign-in from completing. Please allow popups for this site and click "Continue with Google", or use Email & Password.';
    case 'auth/internal-error':
      return 'Sign-In encountered an internal error. Ensure popups/cookies are allowed or try refreshing the page.';
    default:
      if (error?.friendlyMessage) return error.friendlyMessage;
      return error?.message
        ? `Authentication failed: ${error.message}`
        : 'Authentication failed. Please try again.';
  }
}

export function createGoogleProvider() {
  const googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
  return googleProvider;
}

function wrapAuthError(error, fallbackCode = '') {
  const code = String(error?.code || fallbackCode || '');
  const friendlyMessage = formatFirebaseAuthError({ ...error, code });
  const wrapped = new Error(friendlyMessage);
  wrapped.code = code;
  wrapped.friendlyMessage = friendlyMessage;
  return wrapped;
}

export async function signInWithGoogleRedirectSafe(authInstance, providerOverride = null) {
  const activeProvider = providerOverride || createGoogleProvider();
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(REDIRECT_PENDING_KEY, String(Date.now()));
    }
    await signInWithRedirect(authInstance, activeProvider);
    return { user: null, redirected: true };
  } catch (redirectError) {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      try {
        window.sessionStorage.removeItem(REDIRECT_PENDING_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    throw wrapAuthError(redirectError);
  }
}

export async function signInWithGoogleSafe(
  authInstance,
  providerOverride = null,
  options = {}
) {
  const { allowRedirectFallback = false } = options;
  const activeProvider = providerOverride || createGoogleProvider();
  try {
    const result = await signInWithPopup(authInstance, activeProvider);
    if (typeof window !== 'undefined' && window.sessionStorage) {
      try {
        window.sessionStorage.removeItem(REDIRECT_PENDING_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    return { user: result?.user || null, redirected: false };
  } catch (error) {
    const code = String(error?.code || '');
    if (
      code === 'auth/operation-not-supported-in-this-environment' ||
      (allowRedirectFallback && code === 'auth/popup-blocked')
    ) {
      return signInWithGoogleRedirectSafe(authInstance, activeProvider);
    }

    throw wrapAuthError(error, code);
  }
}

export async function signInWithEmailSafe(authInstance, email, password) {
  const cleanEmail = String(email || '').trim();
  const cleanPassword = String(password || '');
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw wrapAuthError({ code: 'auth/invalid-email' });
  }
  if (!cleanPassword) {
    throw wrapAuthError({ code: 'auth/invalid-credential' });
  }
  try {
    const result = await signInWithEmailAndPassword(authInstance, cleanEmail, cleanPassword);
    return { user: result?.user || null };
  } catch (error) {
    throw wrapAuthError(error);
  }
}

export async function registerWithEmailSafe(authInstance, email, password, displayName = '') {
  const cleanEmail = String(email || '').trim();
  const cleanPassword = String(password || '');
  const cleanName = String(displayName || '').trim();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw wrapAuthError({ code: 'auth/invalid-email' });
  }
  if (cleanPassword.length < 6) {
    throw wrapAuthError({ code: 'auth/weak-password' });
  }
  try {
    const result = await createUserWithEmailAndPassword(authInstance, cleanEmail, cleanPassword);
    if (result?.user && cleanName) {
      try {
        await updateProfile(result.user, { displayName: cleanName });
      } catch {
        // Non-fatal profile name update failure
      }
    }
    return { user: result?.user || null };
  } catch (error) {
    throw wrapAuthError(error);
  }
}

export async function sendPasswordResetSafe(authInstance, email) {
  const cleanEmail = String(email || '').trim();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw wrapAuthError({ code: 'auth/invalid-email' });
  }
  try {
    await sendPasswordResetEmail(authInstance, cleanEmail);
    return true;
  } catch (error) {
    throw wrapAuthError(error);
  }
}

export async function consumePendingGoogleRedirect(authInstance) {
  let hadPendingRedirect = false;
  if (typeof window !== 'undefined' && window.sessionStorage) {
    try {
      const ts = Number(window.sessionStorage.getItem(REDIRECT_PENDING_KEY) || 0);
      if (ts > 0 && Date.now() - ts < REDIRECT_PENDING_MAX_AGE_MS) {
        hadPendingRedirect = true;
      }
      window.sessionStorage.removeItem(REDIRECT_PENDING_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  try {
    const result = await getRedirectResult(authInstance);
    if (result?.user) {
      return { user: result.user, error: null, code: '' };
    }
    if (hadPendingRedirect && !authInstance?.currentUser) {
      const code = 'auth/redirect-blocked';
      return { user: null, error: formatFirebaseAuthError({ code }), code };
    }
    return { user: null, error: null, code: '' };
  } catch (error) {
    const code = String(error?.code || '');
    return { user: null, error: formatFirebaseAuthError(error), code };
  }
}

export function clearAuthClientStorage() {
  if (typeof window === 'undefined') return;

  const purgeStorage = (storage) => {
    if (!storage) return;
    try {
      for (const key of SESSION_KEYS_TO_CLEAR) {
        storage.removeItem(key);
      }
      const dynamicKeys = [];
      for (let i = 0; i < storage.length; i += 1) {
        const k = storage.key(i);
        if (!k) continue;
        if (
          k.startsWith('firebase:') ||
          k.startsWith('firebaseAuth') ||
          k.startsWith('v8_auth_') ||
          k.startsWith('v10_auth_')
        ) {
          dynamicKeys.push(k);
        }
      }
      for (const k of dynamicKeys) {
        storage.removeItem(k);
      }
    } catch {
      // Ignore storage access errors in private browsing modes
    }
  };

  purgeStorage(window.localStorage);
  purgeStorage(window.sessionStorage);
}

function deleteFirebaseIndexedDbFallback() {
  if (typeof window === 'undefined' || !window.indexedDB) return;
  try {
    window.indexedDB.deleteDatabase('firebaseLocalStorageDb');
  } catch {
    // Ignore IndexedDB errors
  }
}

export async function signOutCompletely(authInstance) {
  let signOutError = null;
  try {
    await Promise.race([
      signOut(authInstance),
      new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Sign-out timed out')), 5000);
      })
    ]);
  } catch (error) {
    signOutError = error;
    if (authInstance?.currentUser) {
      deleteFirebaseIndexedDbFallback();
    }
  } finally {
    clearAuthClientStorage();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('v10:auth-logout'));
    }
  }

  if (signOutError) {
    throw wrapAuthError(signOutError);
  }
}
