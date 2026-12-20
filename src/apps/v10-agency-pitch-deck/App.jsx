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
    price: 399,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      'Unwatermarked Executive PDF Proposals + Executed e-Sign Contracts & Pro-Forma Invoices',
      'Live shareable ?proposal= Client Deal Room with 3-Tier selector, Add-Ons & Canvas e-Signature',
      'Multi-currency (USD/EUR/GBP/CHF), 4 B2B Industry Presets, Milestones, ROI & Editable License Terms',
      'Custom Moodboard photo uploads + 1,366+ Clean Luxury V10 Vault scenes & .JSON archive',
    ],
  },
  whitelabel: {
    paketId: 'v10-agency-pitch-deck-whitelabel',
    productName: 'V10 · Executive B2B Proposal, ROI & License Studio — Non-Exclusive Agency White-Label & Source License',
    shortTitle: 'Non-Exclusive Agency White-Label & Source',
    price: 1490,
    licenseTier: 'whitelabel',
    zipLink: '',
    features: [
      'Full React/Vite + Vector PDF engine source code',
      'Rebrand & self-host under your agency domain for unlimited sales reps & client proposals',
      'Non-exclusive license: creator retains full IP ownership & continues selling on aitoolsprosmart.com',
      'Resale or redistribution of raw source code on marketplaces is prohibited · Onboarding: info@aitoolsprosmart.com',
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
