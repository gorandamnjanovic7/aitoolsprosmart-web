import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import CampaignLocalizerStudio from './CampaignLocalizerStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-campaign-localizer-pro',
    productName: 'V10 · Multi-Market Campaign Localizer & Layout Stress-Tester — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 590,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      'Simultaneous 16-market live campaign rendering including Arabic (AR-AE) RTL, CJK & Serbian (SR-RS) Unicode support',
      'Real-time Typography Expansion & Per-Slot Overflow Stress Meter (flags >+25% DE/FR/PL expansion or slot overflows)',
      'Live multi-currency FX converter ($ / £ / € / CHF / AED / ¥ / ₩ / R$ / zł / kr / RSD) with per-market Custom lock',
      '1-Click 16-Market Localized PNG Banner .ZIP + Full-Unicode Localization QA PDF + .JSON save/load',
    ],
  },
  whitelabel: {
    paketId: 'v10-campaign-localizer-whitelabel',
    productName: 'V10 · Multi-Market Campaign Localizer & Layout Stress-Tester — Agency White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1990,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite + 16-Market HTML5 Canvas Localization Engine source code',
      'Stress-test international layouts before costly regional media buys break typography',
      'Deploy under your global agency domain with unlimited client localization batches',
      'Direct onboarding via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function CampaignLocalizerApp() {
  const entitlement = useV10AppEntitlement('campaign-localizer', PACKAGE_IDS);

  return (
    <V10StudioShell
      appName="V10 · Multi-Market Campaign Localizer & Layout Stress-Tester"
      appSubtitle="16 Global Markets · RTL Arabic · Overflow Stress Meter · 16-Banner ZIP & QA PDF"
      appPath="/apps/campaign-localizer"
      metaTitle="V10 · Multi-Market Campaign Localizer & Layout Stress-Tester | AI Tools Pro Smart"
      metaDescription="Preview and stress-test global luxury campaigns simultaneously across 16 markets including Arabic RTL, detect +30%–45% German/French/Polish text overflow, auto-convert local currencies, and export 16-Market Banner .ZIP + Localization QA PDF."
      ogImage="/og/og-campaign-localizer.jpg"
      accentClass="from-sky-400 to-amber-400"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, isAdmin, openLicenseModal }) => (
        <CampaignLocalizerStudio
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
        />
      )}
    </V10StudioShell>
  );
}
