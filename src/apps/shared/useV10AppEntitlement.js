import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db } from '../../firebase';
import { isV10AdminUser } from '../../dodatno/V10AdminMediaGuard';

const ORDER_COLLECTIONS = [
  'v8_paypal_requests',
  'v8_payoneer_requests',
  'v8_crypto_requests',
  'v8_paypal_subscriptions',
];
const PAID_STATUSES = ['PAID', 'ACTIVE', 'COMPLETED', 'PLAĆENO', 'PLACENO'];
const INACTIVE_STATUSES = ['REVOKED', 'CANCELED', 'CANCELLED', 'EXPIRED', 'REFUNDED'];

function isRecordPaid(data) {
  return data?.isPaid === true || PAID_STATUSES.includes(String(data?.status || '').toUpperCase());
}

function isLicenseDocActive(data) {
  const status = String(data?.status || '').toUpperCase();
  return Boolean(
    data &&
      !INACTIVE_STATUSES.includes(status) &&
      data.active !== false &&
      data.revoked !== true &&
      (data.active === true || data.pro === true || isRecordPaid(data))
  );
}

function isLocalAppSumoActive() {
  try {
    return typeof window !== 'undefined' && localStorage.getItem('v10_appsumo_active') === 'true';
  } catch {
    return false;
  }
}

/**
 * Shared entitlement hook for V10 browser studio applications.
 * Automatically unlocks full Pro + White-Label access for isV10AdminUser accounts,
 * verifies Firestore purchases/licenses (including AppSumo) for authenticated clients,
 * and keeps interactive Demo access open for everyone else.
 */
export function useV10AppEntitlement(appSlug, packageIds = []) {
  const [user, setUser] = useState(() => (auth.currentUser?.isAnonymous ? null : auth.currentUser));
  const [result, setResult] = useState(null);

  useEffect(() => {
    return onAuthStateChanged(auth, (current) => {
      setUser(current?.isAnonymous ? null : current);
    });
  }, []);

  const uid = user?.uid || '';
  const isAdmin = isV10AdminUser(user);
  // AppSumo Browser Studios license unlocks ONLY the Browser Studios on /apps.
  const allowAppSumo = appSlug !== 'saas-protocol';
  const idsKey = packageIds.join('|');
  const session = useMemo(
    () => ({ uid, isAdmin, appSlug, idsKey, allowAppSumo }),
    [uid, isAdmin, appSlug, idsKey, allowAppSumo]
  );

  useEffect(() => {
    const { uid: activeUid, isAdmin: adminFlag, allowAppSumo: appSumoAllowed } = session;
    if (!activeUid || adminFlag) return undefined;

    const allIds = [
      ...new Set([
        ...packageIds,
        'v10-enterprise-apps-suite-pro',
        'v10-enterprise-apps-suite-whitelabel',
        'v10-agency-retainer-monthly',
        'v10-agency-whitelabel-annual',
      ]),
    ];
    const sources = appSumoAllowed ? ['license', 'appsumo', ...ORDER_COLLECTIONS] : ['license', ...ORDER_COLLECTIONS];
    const grants = new Map();
    let disposed = false;

    const publish = (source, grant) => {
      if (disposed) return;
      grants.set(source, grant);
      const match = sources.find((k) => grants.get(k));
      const checking = !match && grants.size < sources.length;
      setResult({
        session,
        access: {
          pro: Boolean(match),
          isAdmin: false,
          checking,
          source: match || 'demo',
          orderId: grants.get(match)?.orderId || '',
        },
      });
    };

    const unsubscribers = sources.map((source) => {
      const ref =
        source === 'license'
          ? doc(db, `v10_${appSlug.replace(/-/g, '_')}_licenses`, activeUid)
          : source === 'appsumo'
          ? doc(db, 'v8_kupci', activeUid)
          : query(collection(db, source), where('uid', '==', activeUid), where('paketId', 'in', allIds.slice(0, 10)));

      return onSnapshot(
        ref,
        { includeMetadataChanges: true },
        (snapshot) => {
          if (snapshot.metadata.fromCache) return;
          if (source === 'license') {
            const valid = !snapshot.metadata.hasPendingWrites && isLicenseDocActive(snapshot.data());
            publish(source, valid ? { orderId: '' } : null);
            return;
          }
          if (source === 'appsumo') {
            const data = snapshot.data();
            const valid =
              !snapshot.metadata.hasPendingWrites &&
              isLicenseDocActive(data) &&
              (data?.browserStudiosUnlocked === true ||
                data?.approved === true ||
                String(data?.source || '').toLowerCase() === 'appsumo');
            publish(source, valid ? { orderId: data?.licenseKey || '' } : null);
            return;
          }
          const match = snapshot.docs.find((order) => {
            const data = order.data();
            return (
              !order.metadata.hasPendingWrites &&
              data.uid === activeUid &&
              allIds.includes(data.paketId) &&
              isRecordPaid(data)
            );
          });
          publish(source, match ? { orderId: match.id } : null);
        },
        () => publish(source, null)
      );
    });

    const timeout = setTimeout(() => {
      sources.forEach((source) => {
        if (!grants.has(source)) publish(source, null);
      });
    }, 8000);

    return () => {
      disposed = true;
      clearTimeout(timeout);
      unsubscribers.forEach((unsub) => unsub());
    };
  }, [session, appSlug, packageIds]);

  const access = useMemo(() => {
    if (isAdmin) {
      return { pro: true, isAdmin: true, checking: false, source: 'admin', orderId: '' };
    }
    if (allowAppSumo && isLocalAppSumoActive()) {
      return { pro: true, isAdmin: false, checking: false, source: 'appsumo', orderId: '' };
    }
    if (!uid) {
      return { pro: false, isAdmin: false, checking: false, source: 'demo', orderId: '' };
    }
    if (result?.session === session) {
      return result.access;
    }
    return { pro: false, isAdmin: false, checking: true, source: 'demo', orderId: '' };
  }, [isAdmin, allowAppSumo, uid, result, session]);

  return { user, ...access };
}
