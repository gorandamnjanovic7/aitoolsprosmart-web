import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { ArrowRight, Check, Code2, Layers, Mail, X } from 'lucide-react';
import { auth } from '../../firebase';
import LoginRequiredModal from '../../LoginRequiredModal';
import V8SecureCheckout from '../../V8SecureCheckout';
import { VAULT_PRODUCTS } from './entitlements';
import './licensing.css';

const plans = [
  {
    product: VAULT_PRODUCTS.studio,
    title: 'Pro Studio SaaS Access',
    icon: Layers,
    features: ['Unlimited live client rooms', 'Up to 25 images per room', 'Agency branding without the platform footer'],
    action: 'Buy Pro Studio',
  },
  {
    product: VAULT_PRODUCTS.agency,
    title: 'Non-Exclusive Agency White-Label & Source License',
    icon: Code2,
    features: [
      'Everything in Pro Studio + Cloud Vault access',
      'Rebrand & self-host full source code for agency/client campaigns',
      'Non-exclusive license: creator retains full IP & continues selling on aitoolsprosmart.com',
      'Resale or redistribution of raw source code on marketplaces is prohibited',
    ],
    action: 'Buy Agency White-Label',
  },
];

export default function Licensing({ onClose, portalTarget }) {
  const dialog = useRef(null);
  const [purchase, setPurchase] = useState(null);

  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);

  useEffect(() => {
    if (!purchase?.uid) return;
    return onAuthStateChanged(auth, (buyer) => {
      if (buyer?.uid !== purchase.uid) onClose();
    });
  }, [purchase, onClose]);

  function buy(product) {
    // Release the browser's modal layer before mounting the site's payment UI.
    dialog.current.close();
    setPurchase({ product, uid: auth.currentUser?.uid });
  }

  if (purchase?.uid) {
    return (
      <V8SecureCheckout
        {...purchase.product}
        disableExclusiveBuyout
        productCategory="software_studio"
        isOpen
        portalTarget={portalTarget}
        onClose={onClose}
      />
    );
  }

  if (purchase) {
    return (
      <div className="cv-licensing cv-license-login">
        <LoginRequiredModal
          isOpen
          packageName={purchase.product.productName}
          price={purchase.product.price}
          onClose={() => {
            // This modal also calls onClose just before its delayed success callback.
            if (!auth.currentUser) onClose();
          }}
          onLoginSuccess={(buyer) => {
            if (!buyer?.uid || buyer.uid !== auth.currentUser?.uid) return onClose();
            setPurchase({ product: purchase.product, uid: buyer.uid });
          }}
        />
      </div>
    );
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="cv-licensing-title"
      className="cv-licensing"
      onCancel={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="cv-license-content">
        <header>
          <div>
            <div className="cv-kicker">V10 Client Proofing Vault</div>
            <h2 id="cv-licensing-title">Choose a studio license</h2>
          </div>
          <button type="button" className="cv-icon" aria-label="Close licensing" onClick={onClose}>
            <X size={18} />
          </button>
        </header>
        <p>Your first live room is free and holds up to 3 images.</p>
        <div className="cv-license-plans">
          {plans.map((plan) => (
            <article key={plan.product.paketId}>
              <h3><plan.icon size={20} aria-hidden="true" />{plan.title}</h3>
              <div className="cv-license-price">${plan.product.price} <span>USD</span></div>
              <ul>
                {plan.features.map((feature) => (
                  <li key={feature}><Check size={15} aria-hidden="true" />{feature}</li>
                ))}
              </ul>
              <button type="button" className="cv-btn primary" onClick={() => buy(plan.product)}>
                {plan.action}<ArrowRight size={16} aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
        <footer>
          <span>Enterprise and B2B inquiries</span>
          <a href="mailto:info@aitoolsprosmart.com"><Mail size={15} aria-hidden="true" />info@aitoolsprosmart.com</a>
        </footer>
      </div>
    </dialog>
  );
}
