import { useEffect, useMemo, useState } from 'react';
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../../firebase';

export const VAULT_PRODUCTS = {
  studio: {
    paketId: 'v10-client-vault-studio',
    productName: 'V10 Client Proofing Vault — Unlimited Pro Studio Access',
    price: 99,
    licenseTier: 'standard',
    disableExclusiveBuyout: true,
    productCategory: 'software_studio',
    zipLink: '',
  },
  agency: {
    paketId: 'v10-client-vault-whitelabel',
    productName: 'V10 Client Proofing Vault — Non-Exclusive Agency White-Label & Source License',
    price: 449,
    licenseTier: 'whitelabel',
    disableExclusiveBuyout: true,
    productCategory: 'software_studio',
    zipLink: '',
  },
};

const packageIds = Object.values(VAULT_PRODUCTS).map(({ paketId }) => paketId);
const orderCollections = [
  'v8_paypal_requests', 'v8_payoneer_requests', 'v8_crypto_requests', 'v8_paypal_subscriptions',
];
const adminEmails = ['damnjanovicgoran7@gmail.com', 'aitoolsprosmart@gmail.com', 'info@aitoolsprosmart.com'];
const paidStatuses = ['PAID', 'ACTIVE', 'COMPLETED', 'PLAĆENO', 'PLACENO'];
const inactiveStatuses = ['REVOKED', 'CANCELED', 'CANCELLED', 'EXPIRED', 'REFUNDED'];
const trial = { pro: false, checking: false, source: 'trial', orderId: '', error: '' };

function paid(data) {
  return data.isPaid === true || paidStatuses.includes(data.status);
}

function activeLicense(data) {
  return data && !inactiveStatuses.includes(data.status) && data.active !== false &&
    data.revoked !== true && (data.active === true || data.pro === true || paid(data));
}

export function useEntitlement(user) {
  const [result, setResult] = useState(null);
  const uid = user?.uid;
  const admin = Boolean(user?.email && adminEmails.includes(user.email.toLowerCase().trim()));
  // Returning to a previous account still requires a fresh server snapshot.
  const session = useMemo(() => ({ uid, admin }), [uid, admin]);

  useEffect(() => {
    const { uid, admin } = session;
    if (!uid || admin) return;

    const sources = ['license', ...orderCollections];
    const grants = new Map();
    const unavailable = new Set();
    let disposed = false;

    function publish(source, grant, failed = false) {
      if (disposed) return;
      grants.set(source, grant);
      if (failed) unavailable.add(source);
      else unavailable.delete(source);

      // Prefer a direct license over a receipt, independent of listener timing.
      const match = sources.find((key) => grants.get(key));
      const checking = !match && grants.size < sources.length;
      const error = !match && !checking && unavailable.size
        ? 'Some license records could not be verified. Your free room is still available.'
        : '';
      setResult({
        session,
        access: {
          pro: Boolean(match),
          checking,
          source: match || 'trial',
          orderId: grants.get(match)?.orderId || '',
          error,
        },
      });
    }

    // A cached or locally pending receipt cannot establish a paid entitlement.
    const unsubscribers = sources.map((source) => {
      const ref = source === 'license'
        ? doc(db, 'v10_vault_licenses', uid)
        : query(collection(db, source), where('uid', '==', uid), where('paketId', 'in', packageIds));

      return onSnapshot(ref, { includeMetadataChanges: true }, (snapshot) => {
        if (snapshot.metadata.fromCache) {
          if (grants.has(source)) publish(source, null, true);
          return;
        }
        if (source === 'license') {
          const valid = !snapshot.metadata.hasPendingWrites && activeLicense(snapshot.data());
          publish(source, valid ? { orderId: '' } : null);
          return;
        }
        const match = snapshot.docs.find((order) => {
          const data = order.data();
          return !order.metadata.hasPendingWrites && data.uid === uid &&
            packageIds.includes(data.paketId) && paid(data);
        });
        publish(source, match ? { orderId: match.id } : null);
      }, () => publish(source, null, true));
    });

    // Do not leave the dashboard waiting indefinitely when starting offline.
    const timeout = setTimeout(() => {
      for (const source of sources) {
        if (!grants.has(source)) publish(source, null, true);
      }
    }, 12000);

    return () => {
      disposed = true;
      clearTimeout(timeout);
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [session]);

  if (!uid) return trial;
  if (admin) return { ...trial, pro: true, source: 'admin' };
  return result?.session === session ? result.access : { ...trial, checking: true };
}
