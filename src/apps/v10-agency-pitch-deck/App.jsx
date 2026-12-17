import React from 'react';
import { useSearchParams } from 'react-router-dom';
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
      'Unwatermarked Executive PDF Proposals + Executed e-Sign Contracts & Pro-Forma Invoices',
      'Live shareable ?proposal= Client Deal Room with 3-Tier selector, Add-Ons & Canvas e-Signature',
      'Multi-currency (USD/EUR/GBP/CHF), Milestones, ROI calculator & Moodboard grid',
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
  const [searchParams] = useSearchParams();
  const proposalIdFromUrl = (searchParams.get('proposal') || '').trim();

  return (
    <V10StudioShell
      appName="V10 · Executive B2B Proposal, ROI & License Studio"
      appSubtitle="3-Tier Packages · Live ?proposal= Client Deal Room · Canvas e-Sign & Contract PDF"
      appPath="/apps/agency-pitch-deck"
      metaTitle="V10 · Executive B2B Proposal, ROI & License Studio | AI Tools Pro Smart"
      metaDescription="Interactive B2B agency proposal, 3-tier package architect, live shareable client deal room with HTML5 canvas e-signature, multi-currency pro-forma invoice PDF, ROI calculator, and commercial IP license studio."
      ogImage="/og/og-agency-pitch-deck.jpg"
      accentClass="from-violet-400 to-amber-400"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, isAdmin, openLicenseModal }) => (
        <AgencyPitchDeckStudio
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
          proposalIdFromUrl={proposalIdFromUrl}
        />
      )}
    </V10StudioShell>
  );
}
