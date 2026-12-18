import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import ScrollEngineStudio from './ScrollEngineStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-scroll-engine-pro',
    productName: 'V10 · 60FPS Scroll-Website Builder — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 590,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      '100% white-label standalone HTML & deployable ZIP exports',
      'Browser video-to-WebP 60–150 frame sequence extractor',
      'Sunlit Luxury & Obsidian 60FPS Lerp scroll themes',
      'Zero monthly hosting fees — deploy on Netlify / Vercel',
    ],
  },
  whitelabel: {
    paketId: 'v10-scroll-engine-whitelabel',
    productName: 'V10 · 60FPS Scroll-Website Builder — Agency White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 2290,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Full React/Vite studio source code & exporter engine',
      'Unlimited client 60FPS luxury portals for agency/client campaigns (non-exclusive; no raw source resale)',
      'Custom agency branding & domain deployment',
      'Direct B2B support via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function ScrollEngineStudioApp() {
  const entitlement = useV10AppEntitlement('scroll-engine-studio', PACKAGE_IDS);

  return (
    <V10StudioShell
      appName="V10 · 60FPS Scroll-Website Builder"
      appSubtitle="Video → WebP Extractor · Lerp Scrub Engine · White-Label HTML/ZIP"
      appPath="/apps/scroll-engine-studio"
      metaTitle="V10 · 60FPS Scroll-Website Builder | AI Tools Pro Smart"
      metaDescription="Extract 60–150 WebP frames from video directly in your browser, author 0–100% scroll timeline callouts in Sunlit Luxury or Obsidian themes, and export standalone white-label HTML/ZIP bundles."
      ogImage="/og/og-scroll-engine-studio.jpg"
      accentClass="from-cyan-400 to-blue-500"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, openLicenseModal }) => (
        <ScrollEngineStudio isProUnlocked={isProUnlocked} openLicenseModal={openLicenseModal} />
      )}
    </V10StudioShell>
  );
}
