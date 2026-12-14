import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import AgencyPitchDeckStudio from './AgencyPitchDeckStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-agency-pitch-deck-pro',
    productName: 'V10 · Executive B2B Proposal, ROI & License Studio — Agency Pro License',
    shortTitle: 'Agency Pro License',
    price: 390,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      'Unwatermarked Executive PDF Proposals + Commercial License Schedules',
      'Live ROI & payback calculator + itemized pricing & tax engine',
      'Custom agency logo branding & visual campaign moodboard grid',
      'Complete .JSON proposal brief archive save & reopen',
    ],
  },
  whitelabel: {
    paketId: 'v10-agency-pitch-deck-whitelabel',
    productName: 'V10 · Executive B2B Proposal, ROI & License Studio — White-Label Source Buyout',
    shortTitle: 'White-Label + Source Code',
    price: 1690,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Full React/Vite + Vector PDF engine source code',
      'Deploy under your agency domain for unlimited sales reps',
      'Custom legal license templates & commercial resale rights',
      'Direct onboarding via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function AgencyPitchDeckApp() {
  const entitlement = useV10AppEntitlement('agency-pitch-deck', PACKAGE_IDS);

  return (
    <V10StudioShell
      appName="V10 · Executive B2B Proposal, ROI & License Studio"
      appSubtitle="Client Proposals · ROI Forecasting · Moodboards · Commercial License PDF"
      appPath="/apps/agency-pitch-deck"
      metaTitle="V10 · Executive B2B Proposal, ROI & License Studio | AI Tools Pro Smart"
      metaDescription="Interactive B2B agency proposal, commercial license, visual moodboard, and ROI calculator studio with .JSON brief persistence and print-ready executive vector PDF export."
      ogImage="/og/og-agency-pitch-deck.jpg"
      accentClass="from-violet-400 to-amber-400"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, openLicenseModal }) => (
        <AgencyPitchDeckStudio isProUnlocked={isProUnlocked} openLicenseModal={openLicenseModal} />
      )}
    </V10StudioShell>
  );
}
