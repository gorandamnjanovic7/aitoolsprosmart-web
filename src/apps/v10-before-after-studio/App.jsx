import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import BeforeAfterProofingStudio from './BeforeAfterProofingStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-before-after-studio-pro',
    productName: 'V10 · Before / After Retouch & Revision Proofing Studio — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 390,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      'Horizontal, Vertical & Onion-Skin comparison curtains + 2x/4x synchronized loupe',
      'Live pixel-difference thermal heatmap & numbered revision callout pins',
      '4K side-by-side PNG proof + Vector Client Sign-Off PDF export',
      '1-click Standalone Interactive HTML Embed Widget export for client websites',
    ],
  },
  whitelabel: {
    paketId: 'v10-before-after-studio-whitelabel',
    productName: 'V10 · Before / After Retouch & Revision Proofing Studio — Agency White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1690,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite + HTML5 Canvas Proofing & Embed Generator source code',
      'Host branded client retouching & VFX review portals on your own domain',
      'Unlimited client proofs & sign-offs for agency/client campaigns (non-exclusive; no raw source resale)',
      'Direct onboarding via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function BeforeAfterProofingApp() {
  const entitlement = useV10AppEntitlement('before-after-studio', PACKAGE_IDS);

  return (
    <V10StudioShell
      appName="V10 · Before / After Retouch & Revision Proofing Studio"
      appSubtitle="Split Curtain · 2x/4x Loupe · Pixel Diff Heatmap · Revision Pins & HTML Embed"
      appPath="/apps/before-after-studio"
      metaTitle="V10 · Before / After Retouch & Revision Proofing Studio | AI Tools Pro Smart"
      metaDescription="Interactive Before/After retouching and client revision proofing studio with Horizontal/Vertical/Onion-Skin curtains, 2x/4x synchronized loupe, pixel-difference heatmap, callout pins, 4K PNG/PDF proof, and standalone HTML embed export."
      ogImage="/og/og-before-after-studio.jpg"
      accentClass="from-amber-400 to-rose-400"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, openLicenseModal }) => (
        <BeforeAfterProofingStudio isProUnlocked={isProUnlocked} openLicenseModal={openLicenseModal} />
      )}
    </V10StudioShell>
  );
}
