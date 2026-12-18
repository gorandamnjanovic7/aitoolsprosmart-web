import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import CulinaryStudio from './CulinaryStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-culinary-studio-pro',
    productName: 'V10 · Michelin Culinary & Hospitality Menu Studio — Venue Pro License',
    shortTitle: 'Hospitality Pro License',
    price: 390,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      'Print-ready vector PDF tasting menus with embedded dish imagery',
      '6-language switcher (EN / FR / IT / DE / ES / SR)',
      '3 luxury palettes (Sunlit Ivory, Michelin Slate, Gold Orangerie)',
      'Live QR mobile preview, vector SVG QR download & JSON save',
    ],
  },
  whitelabel: {
    paketId: 'v10-culinary-studio-whitelabel',
    productName: 'V10 · Michelin Culinary & Hospitality Menu Studio — Hospitality Group White-Label',
    shortTitle: 'Group White-Label + Source',
    price: 1690,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite source code for hotel groups & yacht fleets',
      'Unlimited venues, custom fonts & seasonal menu archives',
      'Non-exclusive agency/group client campaign license with zero SaaS fees (no raw source resale)',
      'Direct onboarding via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function CulinaryStudioApp() {
  const entitlement = useV10AppEntitlement('culinary-studio', PACKAGE_IDS);

  return (
    <V10StudioShell
      appName="V10 · Michelin Culinary & Hospitality Menu Studio"
      appSubtitle="Tasting Menus · Sommelier Pairings · 6 Languages · QR & Vector PDF"
      appPath="/apps/culinary-studio"
      metaTitle="V10 · Michelin Culinary & Hospitality Menu Studio | AI Tools Pro Smart"
      metaDescription="Fine-dining tasting menu and sommelier pairing studio with multi-course editor, dish photo uploads, 3 luxury palettes, 6-language switcher, live QR mobile preview, and print-ready vector PDF export."
      ogImage="/og/og-culinary-studio.jpg"
      accentClass="from-amber-300 to-yellow-500"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, openLicenseModal }) => (
        <CulinaryStudio isProUnlocked={isProUnlocked} openLicenseModal={openLicenseModal} />
      )}
    </V10StudioShell>
  );
}
