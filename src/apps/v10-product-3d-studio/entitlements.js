import { useEffect, useMemo, useState } from 'react';
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../../firebase';
import { isV10AdminUser } from '../../dodatno/V10AdminMediaGuard';

export const STUDIO_3D_PRODUCTS = {
  pro: {
    paketId: 'v10-3d-studio-pro',
    productName: 'V10 · 3D Product Studio — Single Studio Pro License',
    price: 790,
    licenseTier: 'standard',
    disableExclusiveBuyout: true,
    productCategory: 'software_studio',
    zipLink: '',
  },
  whitelabel: {
    paketId: 'v10-3d-studio-whitelabel',
    productName: 'V10 · 3D Product Studio — Non-Exclusive Agency White-Label & Source License',
    price: 2490,
    licenseTier: 'whitelabel',
    disableExclusiveBuyout: true,
    productCategory: 'software_studio',
    zipLink: '',
  },
  customGlbSingle: {
    paketId: 'v10-custom-glb-single',
    productName: 'Commission Custom 360° .GLB Model (48h Turnkey)',
    price: 290,
    licenseTier: 'standard',
    disableExclusiveBuyout: true,
    productCategory: 'software_studio',
    zipLink: '',
  },
  customGlbBundle: {
    paketId: 'v10-custom-glb-bundle',
    productName: 'Flagship 3D .GLB + 60FPS Video + Web Embed Bundle',
    price: 690,
    licenseTier: 'enterprise',
    disableExclusiveBuyout: true,
    productCategory: 'software_studio',
    zipLink: '',
  },
};

export function resolveStudioProduct(tier) {
  if (tier?.paketId === STUDIO_3D_PRODUCTS.whitelabel.paketId) return STUDIO_3D_PRODUCTS.whitelabel;
  if (tier?.paketId === STUDIO_3D_PRODUCTS.customGlbSingle.paketId) return STUDIO_3D_PRODUCTS.customGlbSingle;
  if (tier?.paketId === STUDIO_3D_PRODUCTS.customGlbBundle.paketId) return STUDIO_3D_PRODUCTS.customGlbBundle;
  return STUDIO_3D_PRODUCTS.pro;
}

const packageIds = [
  ...Object.values(STUDIO_3D_PRODUCTS).map(({ paketId }) => paketId),
  'v10-enterprise-apps-suite-pro',
  'v10-enterprise-apps-suite-whitelabel',
  'v10-agency-retainer-monthly',
  'v10-agency-whitelabel-annual',
];
const orderCollections = [
  'v8_paypal_requests',
  'v8_payoneer_requests',
  'v8_crypto_requests',
  'v8_paypal_subscriptions',
];
const paidStatuses = ['PAID', 'ACTIVE', 'COMPLETED', 'PLAĆENO', 'PLACENO'];
const inactiveStatuses = ['REVOKED', 'CANCELED', 'CANCELLED', 'EXPIRED', 'REFUNDED'];
const demoAccess = { pro: false, checking: false, source: 'demo', orderId: '', error: '' };

function paid(data) {
  return data.isPaid === true || paidStatuses.includes(String(data.status || '').toUpperCase());
}

function activeLicense(data) {
  const status = String(data?.status || '').toUpperCase();
  return Boolean(
    data &&
      !inactiveStatuses.includes(status) &&
      data.active !== false &&
      data.revoked !== true &&
      (data.active === true || data.pro === true || paid(data))
  );
}

export function useStudio3DEntitlement(user) {
  const [result, setResult] = useState(null);
  const uid = user?.uid;
  const admin = isV10AdminUser(user);
  const session = useMemo(() => ({ uid, admin }), [uid, admin]);

  useEffect(() => {
    const { uid: activeUid, admin: isAdmin } = session;
    if (!activeUid || isAdmin) return;

    const sources = ['license', ...orderCollections];
    const grants = new Map();
    const unavailable = new Set();
    let disposed = false;

    function publish(source, grant, failed = false) {
      if (disposed) return;
      grants.set(source, grant);
      if (failed) unavailable.add(source);
      else unavailable.delete(source);

      const match = sources.find((key) => grants.get(key));
      const checking = !match && grants.size < sources.length;
      const error =
        !match && !checking && unavailable.size
          ? 'Some license records could not be verified. Demo studio remains available.'
          : '';
      setResult({
        session,
        access: {
          pro: Boolean(match),
          checking,
          source: match || 'demo',
          orderId: grants.get(match)?.orderId || '',
          error,
        },
      });
    }

    const unsubscribers = sources.map((source) => {
      const ref =
        source === 'license'
          ? doc(db, 'v10_3d_studio_licenses', activeUid)
          : query(collection(db, source), where('uid', '==', activeUid), where('paketId', 'in', packageIds));

      return onSnapshot(
        ref,
        { includeMetadataChanges: true },
        (snapshot) => {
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
            return (
              !order.metadata.hasPendingWrites &&
              data.uid === activeUid &&
              packageIds.includes(data.paketId) &&
              paid(data)
            );
          });
          publish(source, match ? { orderId: match.id } : null);
        },
        () => publish(source, null, true)
      );
    });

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

  if (!uid) return demoAccess;
  if (admin) return { ...demoAccess, pro: true, source: 'admin' };
  return result?.session === session ? result.access : { ...demoAccess, checking: true };
}
