import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import AdCampaignEngineStudio from './AdCampaignEngineStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-ad-campaign-engine-pro',
    productName: 'V10 · 18-Format Ad Campaign Engine — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 490,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      'Simultaneous 18-format paid-media rendering (Meta, LinkedIn, Google, YouTube 4K, X, DOOH)',
      '1-click Batch ZIP export with clean sRGB 0-EXIF PNG/WebP masters + spec manifest',
      'Focal-point smart crop, directional luxury scrim & platform safe-zone guides',
      'Unlimited custom logos, campaigns & .JSON project archives',
    ],
  },
  whitelabel: {
    paketId: 'v10-ad-campaign-engine-whitelabel',
    productName: 'V10 · 18-Format Ad Campaign Engine — Agency White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1890,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite + HTML5 Canvas 18-Format batch engine source code',
      'Rebrand under your media-buying agency domain with unlimited client seats',
      'Zero cloud rendering bills — 100% browser-native client execution',
      'Direct onboarding via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function AdCampaignEngineApp() {
  const entitlement = useV10AppEntitlement('ad-campaign-engine', PACKAGE_IDS);

  return (
    <V10StudioShell
      appName="V10 · 18-Format Ad Campaign Engine"
      appSubtitle="Meta · LinkedIn · Google Display · YouTube 4K · DOOH · 1-Click Batch ZIP"
      appPath="/apps/ad-campaign-engine"
      metaTitle="V10 · 18-Format Ad Campaign Engine | AI Tools Pro Smart"
      metaDescription="Simultaneously render and batch-export 18 paid-media ad formats from 300x250 Google Display to 3840x2160 CTV 4K and 2560x1080 DOOH billboards with focal-point smart crop, safe-zone overlays, and 1-click ZIP."
      ogImage="/og/og-ad-campaign-engine.jpg"
      accentClass="from-amber-400 to-emerald-400"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, openLicenseModal }) => (
        <AdCampaignEngineStudio isProUnlocked={isProUnlocked} openLicenseModal={openLicenseModal} />
      )}
    </V10StudioShell>
  );
}
