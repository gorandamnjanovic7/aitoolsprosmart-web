import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut
} from 'firebase/auth';

const SESSION_KEYS_TO_CLEAR = [
  'pending_v10_package',
  'v10_pending_project',
  'v10_pending_project_split',
  'v8_pending_checkout',
  'v10_vip_session',
  'v10_auth_token',
  'auth_token',
  'idToken',
  'firebaseToken'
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
      return 'Your browser blocked the Google Sign-In popup. Please allow popups for this site and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google Sign-In window was closed before finishing. Click LOGIN to try again.';
    case 'auth/cancelled-popup-request':
      return 'Another sign-in window was already open. Please click LOGIN again.';
    case 'auth/network-request-failed':
      return 'Network error while reaching Google Sign-In. Check your connection or disable privacy blockers for accounts.google.com.';
    case 'auth/operation-not-allowed':
      return 'Google Sign-In is disabled in Firebase Authentication settings.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Contact info@aitoolsprosmart.com for support.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method.';
    case 'auth/internal-error':
      return 'Google Sign-In encountered an internal error. Ensure third-party cookies/popups are allowed or try refreshing the page.';
    default:
      if (error?.friendlyMessage) return error.friendlyMessage;
      return error?.message
        ? `Sign-In failed: ${error.message}`
        : 'Google Sign-In failed. Please try again.';
  }
}

export function createGoogleProvider() {
  const googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
  return googleProvider;
}

export async function signInWithGoogleSafe(authInstance, providerOverride = null) {
  const activeProvider = providerOverride || createGoogleProvider();
  try {
    const result = await signInWithPopup(authInstance, activeProvider);
    return { user: result?.user || null, redirected: false };
  } catch (error) {
    const code = String(error?.code || '');
    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment'
    ) {
      try {
        await signInWithRedirect(authInstance, activeProvider);
        return { user: null, redirected: true };
      } catch (redirectError) {
        const wrappedRedirect = new Error(formatFirebaseAuthError(redirectError));
        wrappedRedirect.code = redirectError?.code || code;
        wrappedRedirect.friendlyMessage = formatFirebaseAuthError(redirectError);
        throw wrappedRedirect;
      }
    }

    const wrapped = new Error(formatFirebaseAuthError(error));
    wrapped.code = code;
    wrapped.friendlyMessage = formatFirebaseAuthError(error);
    throw wrapped;
  }
}

export async function consumePendingGoogleRedirect(authInstance) {
  try {
    const result = await getRedirectResult(authInstance);
    return { user: result?.user || null, error: null };
  } catch (error) {
    return { user: null, error: formatFirebaseAuthError(error) };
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

export async function signOutCompletely(authInstance) {
  let signOutError = null;
  try {
    await signOut(authInstance);
  } catch (error) {
    signOutError = error;
  } finally {
    clearAuthClientStorage();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('v10:auth-logout'));
    }
  }

  if (signOutError) {
    const wrapped = new Error(formatFirebaseAuthError(signOutError));
    wrapped.code = signOutError?.code || '';
    wrapped.friendlyMessage = formatFirebaseAuthError(signOutError);
    throw wrapped;
  }
}
