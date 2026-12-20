import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import { V10_CLEAN_CAMPAIGN_COUNT } from '../shared/V10AssetLibrary';
import BeforeAfterProofingStudio from './BeforeAfterProofingStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-before-after-studio-pro',
    productName: 'V10 · Before / After Retouch & Revision Proofing Studio — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 349,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      `Drag & drop Before/After uploads, Swap, Auto-Simulate Raw & ${V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ clean luxury scenes (zero blank mockups)`,
      'Horizontal, Vertical & Onion-Skin curtains + live 2x/4x synchronized precision loupe & Pixel Diff Heatmap',
      'Draggable numbered revision pins (Approved / Needs Revision / Pending), custom Studio Logo & Client Sign-Off Stamp',
      'Clean 4K side-by-side PNG proof, White-Label Vector Sign-Off PDF & offline Standalone HTML Embed export',
    ],
  },
  whitelabel: {
    paketId: 'v10-before-after-studio-whitelabel',
    productName: 'V10 · Before / After Retouch & Revision Proofing Studio — Agency White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1290,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite + HTML5 Canvas Proofing & Standalone HTML Embed Generator source code',
      'Host branded client retouching, CGI & VFX review portals with your Studio Logo on your own domain',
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
      appSubtitle={`Drag & Drop Uploads · ${V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ Clean Luxury Scenes · 2x/4x Loupe · Draggable Pins & HTML/PDF`}
      appPath="/apps/before-after-studio"
      metaTitle="V10 · Before / After Retouch & Revision Proofing Studio | AI Tools Pro Smart"
      metaDescription={`Interactive Before/After retouching and client revision proofing studio with prominent Drag & Drop Before/After uploads, ${V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ clean luxury scenes (zero blank mockup frames), Horizontal/Vertical/Onion-Skin curtains, live 2x/4x synchronized loupe, Pixel Diff Heatmap, draggable callout pins, Studio Logo white-label branding, 4K PNG, Vector PDF & Standalone HTML Embed ($349 Pro / $1,290 White-Label).`}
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
