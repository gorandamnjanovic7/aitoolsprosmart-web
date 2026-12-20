import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import PrepressPreflightStudio from './PrepressPreflightStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-prepress-preflight-pro',
    productName: 'V10 · 300 DPI Large-Format & Pre-Press Preflight Studio — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 590,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      '16 print presets: OOH Billboards, Magazines, Flyers, Brochures, Posters, Business Cards & 150MP Gallery',
      'Live effective-DPI, optimal viewing distance & Bleed/Trim/Safe-Zone guide overlay',
      'CMYK FOGRA39 soft-proof + TAC >300% Ink Coverage & Out-of-Gamut Neon heatmaps',
      'Crop-marked print master PNG + Signed Pre-Press Preflight Certificate Vector PDF',
    ],
  },
  whitelabel: {
    paketId: 'v10-prepress-preflight-whitelabel',
    productName: 'V10 · 300 DPI Large-Format & Pre-Press Preflight Studio — Agency White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1990,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite + HTML5 Canvas CMYK/TAC Pre-Press Preflight source code',
      'Deploy as a branded print-check portal for print houses & OOH ad agencies',
      'Zero server uploads — 100% browser-native binary EXIF/ICC & ink inspection',
      'Direct onboarding via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function PrepressPreflightApp() {
  const entitlement = useV10AppEntitlement('prepress-preflight', PACKAGE_IDS);

  return (
    <V10StudioShell
      appName="V10 · 300 DPI Large-Format & Pre-Press Preflight Studio"
      appSubtitle="Effective DPI · Viewing Distance · CMYK TAC >300% · Crop Marks & Preflight PDF"
      appPath="/apps/prepress-preflight"
      metaTitle="V10 · 300 DPI Large-Format & Pre-Press Preflight Studio | AI Tools Pro Smart"
      metaDescription="Inspect 16 print formats (Highway Billboards, City Lights, A4/US Letter/B4 Magazines, A5/DL/A6 Flyers & Tri-Fold Brochures, B2/A3/21x21 Posters, VIP Business Cards, Packaging & 150MP Gallery) with effective DPI, viewing distance, Trim/Bleed/Safe guides, CMYK TAC >300% heatmaps, crop-marked PNG, and signed Preflight PDF."
      ogImage="/og/og-prepress-preflight.jpg"
      accentClass="from-cyan-400 to-amber-400"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, openLicenseModal }) => (
        <PrepressPreflightStudio isProUnlocked={isProUnlocked} openLicenseModal={openLicenseModal} />
      )}
    </V10StudioShell>
  );
}
