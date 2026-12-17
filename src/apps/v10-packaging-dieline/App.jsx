import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import PackagingDielineStudio from './PackagingDielineStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-packaging-dieline-pro',
    productName: 'V10 · Packaging Die-Line & Gold-Foil Pre-Press Studio — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 590,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      'Parametric W×H×D (mm) die-line generator across 5 luxury packaging templates',
      'Color-coded 2D Pre-Press Cut / Fold / Bleed / Glue canvas with caliper compensation',
      '24K Gold / Platinum Silver / Rose-Gold Foil & Spot-UV specular light sweep simulator',
      'Vector Die-Line PDF, separated Pre-Press .SVG layers & 3840×2160 4K Pitch Board PNG',
    ],
  },
  whitelabel: {
    paketId: 'v10-packaging-dieline-whitelabel',
    productName: 'V10 · Packaging Die-Line & Gold-Foil Pre-Press Studio — White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1990,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite parametric structural packaging & SVG/PDF generator source code',
      'Rebrand under your packaging agency domain with unlimited client packaging specs',
      'Eliminates costly Illustrator CAD freelancers & pre-press die-cut errors',
      'Direct onboarding via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function PackagingDielineApp() {
  const entitlement = useV10AppEntitlement('packaging-dieline-studio', PACKAGE_IDS);

  return (
    <V10StudioShell
      appName="V10 · Packaging Die-Line & Gold-Foil Pre-Press Studio"
      appSubtitle="Parametric W×H×D (mm) · 5 Luxury Templates · 24K Foil/Spot-UV Sweep · SVG, Vector PDF & 4K Board"
      appPath="/apps/packaging-dieline-studio"
      metaTitle="V10 · Packaging Die-Line & Gold-Foil Pre-Press Studio | AI Tools Pro Smart"
      metaDescription="Generate parametric millimeter packaging die-lines for luxury cartons, rigid magnetic boxes, cosmetic labels, boutique bags & watch sleeves with 24K Gold Foil & Spot-UV light sweep preview, separated Pre-Press .SVG, Vector PDF & 4K Presentation Board."
      ogImage="/og/og-packaging-dieline-studio.jpg"
      accentClass="from-amber-400 to-rose-400"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, isAdmin, openLicenseModal }) => (
        <PackagingDielineStudio
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
        />
      )}
    </V10StudioShell>
  );
}
