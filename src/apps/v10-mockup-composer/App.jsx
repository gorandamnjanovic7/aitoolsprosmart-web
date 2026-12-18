import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import MockupComposerStudio from './MockupComposerStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-mockup-composer-pro',
    productName: 'V10 · Billboard & Perspective Mockup Studio — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 390,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      'Clean 4K metadata-stripped sRGB PNG, WebP & 3840×2160 Client Pitch Board exports',
      'Subdivided 4-corner perspective homography + arch warp',
      'Day/Golden/Night LED lighting & 20m–100m OOH legibility simulator',
      'Unlimited custom backdrops & .JSON project archives',
    ],
  },
  whitelabel: {
    paketId: 'v10-mockup-composer-whitelabel',
    productName: 'V10 · Billboard & Perspective Mockup Studio — Agency White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1690,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React + HTML5 Canvas Homography source code',
      'Deploy under your own agency domain & brand colors',
      'Unlimited client mockups for agency/client campaigns (non-exclusive; no raw source resale)',
      'Priority B2B setup via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function MockupComposerApp() {
  const entitlement = useV10AppEntitlement('mockup-composer', PACKAGE_IDS);

  return (
    <V10StudioShell
      appName="V10 · Billboard & Perspective Mockup Studio"
      appSubtitle="4-Corner Homography · Curved OOH Warp · sRGB Clean Export"
      appPath="/apps/mockup-composer"
      metaTitle="V10 · Billboard & Perspective Mockup Studio | AI Tools Pro Smart"
      metaDescription="Interactive HTML5 Canvas perspective and curved-billboard compositor with subdivided 4-corner homography, glass reflection & ambient shadow blend, and metadata-stripped sRGB PNG/WebP export."
      ogImage="/og/og-mockup-composer.jpg"
      accentClass="from-amber-400 to-orange-500"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, isAdmin, openLicenseModal }) => (
        <MockupComposerStudio
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
        />
      )}
    </V10StudioShell>
  );
}
