import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import BrandBookStudio from './BrandBookStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-brand-book-studio-pro',
    productName: 'V10 · Executive Brand Book & Identity Guidelines Studio — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 499,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      'Multi-page Executive Vector Brand Guidelines PDF export',
      '5-swatch palette with HEX, RGB, CMYK, Pantone match & WCAG 2.1 AA/AAA Matrix',
      'Geometric clear-space visualizer, Logo Do/Don\'t grid & live Glass Plaque/Wall mockups',
      'Downloadable .CSS & .JSON design tokens kit with zero server dependency',
    ],
  },
  whitelabel: {
    paketId: 'v10-brand-book-studio-whitelabel',
    productName: 'V10 · Executive Brand Book & Identity Guidelines Studio — Agency White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1990,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite + Vector PDF Brand Guidelines engine source code',
      'Deliver client brand portals under your own branding agency domain',
      'Unlimited client brand books for agency/client campaigns (non-exclusive; no raw source resale)',
      'Direct onboarding via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function BrandBookApp() {
  const entitlement = useV10AppEntitlement('brand-book-studio', PACKAGE_IDS);

  return (
    <V10StudioShell
      appName="V10 · Executive Brand Book & Identity Guidelines Studio"
      appSubtitle="WCAG 2.1 Matrix · HEX/RGB/CMYK/PMS · Clear-Space · Vector PDF & Tokens"
      appPath="/apps/brand-book-studio"
      metaTitle="V10 · Executive Brand Book & Identity Guidelines Studio | AI Tools Pro Smart"
      metaDescription="Build client brand books in the browser with luxury monogram crests, 5-swatch HEX/RGB/CMYK/Pantone & WCAG 2.1 contrast matrix, clear-space rules, live Glass Plaque & Architectural Wall previews, Vector PDF & CSS/JSON tokens."
      ogImage="/og/og-brand-book-studio.jpg"
      accentClass="from-amber-300 to-yellow-500"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, openLicenseModal }) => (
        <BrandBookStudio isProUnlocked={isProUnlocked} openLicenseModal={openLicenseModal} />
      )}
    </V10StudioShell>
  );
}
