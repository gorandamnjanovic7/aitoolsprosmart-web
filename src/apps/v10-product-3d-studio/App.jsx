import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { V10SeoHelmet } from '../../seo/V10SeoHelmet';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../../firebase';
import LoginRequiredModal from '../../LoginRequiredModal';
import V8SecureCheckout from '../../V8SecureCheckout';
import V10Product3DStudio from './V10Product3DStudio';
import { resolveStudioProduct, useStudio3DEntitlement } from './entitlements';

export default function Product3DStudioApp() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => (auth.currentUser?.isAnonymous ? null : auth.currentUser));
  const [purchase, setPurchase] = useState(null);
  const [portalTarget, setPortalTarget] = useState(null);
  const plan = useStudio3DEntitlement(user);

  useEffect(() => {
    return onAuthStateChanged(auth, (current) => {
      setUser(current?.isAnonymous ? null : current);
    });
  }, []);

  const handleRequestCheckout = useCallback((tier) => {
    const product = resolveStudioProduct(tier);
    const current = auth.currentUser?.isAnonymous ? null : auth.currentUser;
    setPurchase({ product, uid: current?.uid || '' });
  }, []);

  const closePurchase = useCallback(() => setPurchase(null), []);

  return (
    <div ref={setPortalTarget} className="relative min-h-screen w-full bg-[#111214] !cursor-default">
      <V10SeoHelmet routeKey="/apps/product-3d-studio" />

      <V10Product3DStudio
        isProUnlocked={plan.pro}
        isAdmin={plan.source === 'admin'}
        whiteLabelMode={false}
        onRequestCheckout={handleRequestCheckout}
        onNavigatePrevApp={() => navigate('/apps/client-vault')}
        onNavigateHome={() => navigate('/')}
      />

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

      {purchase?.uid && (
        <V8SecureCheckout
          {...purchase.product}
          disableExclusiveBuyout
          productCategory="software_studio"
          projectImage="/og/og-product-3d-studio.jpg"
          isOpen
          portalTarget={portalTarget}
          onClose={closePurchase}
        />
      )}
    </div>
  );
}
