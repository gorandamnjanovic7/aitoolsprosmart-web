import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import BrandBookEngineStudio from './BrandBookEngineStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-brand-book-engine-pro',
    productName: 'V10 · Custom AI Brand Book & Prompt Engine Architect — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 590,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Unlocks full 70-Prompt Standalone Locked Client .HTML Prompt Generator export (zero watermark)',
      'Multi-page Executive AI Brand Visual Bible Vector PDF with HEX/RGB/CMYK & material light translation',
      'Deterministic Brand DNA Optical & Lighting Lock across Midjourney v7, Mystic 2.5, Flux, SDXL & GPT Image',
      'Full 70-prompt .TXT & structured .JSON Brand DNA Vault exports with strict IP-safe guardrails',
    ],
  },
  whitelabel: {
    paketId: 'v10-brand-book-engine-whitelabel',
    productName: 'V10 · Custom AI Brand Book & Prompt Engine Architect — Non-Exclusive Agency White-Label & Source License',
    shortTitle: 'Non-Exclusive Agency White-Label & Source',
    price: 1490,
    licenseTier: 'whitelabel',
    zipLink: '',
    features: [
      'Complete White-Label Agency branding across every exported Client .HTML Generator & Brand Bible PDF',
      'Rebrand & self-host React/Vite source for agency & client campaigns across unlimited retainers',
      'Non-exclusive license: creator retains full IP ownership & continues selling on aitoolsprosmart.com',
      'Resale or redistribution of raw source code on marketplaces is prohibited · Desk: info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = [
  ...Object.values(PRODUCTS).map((p) => p.paketId),
  'v10-bespoke-brand-engine-590',
  'v10-bespoke-brand-engine-1490',
];

export default function BrandBookEngineApp() {
  const entitlement = useV10AppEntitlement('brand-book-engine', PACKAGE_IDS);

  return (
    <V10StudioShell
      appId="brand-book-engine"
      appName="V10 · Custom AI Brand Book & Prompt Engine Architect"
      appSubtitle="70-Prompt Commercial Vault · HEX-to-Material DNA Lock · Client .HTML Engine & Brand Bible PDF"
      appPath="/apps/brand-book-engine"
      metaTitle="V10 · Custom AI Brand Book & Prompt Engine Architect | AI Tools Pro Smart"
      metaDescription="Lock a client's visual identity (HEX-to-material descriptors, Camera x Lens optical signature, lighting rig, surface materials & strict IP-safe guardrails) across 70 commercial English master prompts and export standalone locked Client .HTML Prompt Generators & Executive Brand Visual Bible PDFs."
      ogImage="/og/og-brand-book-engine.jpg"
      accentClass="from-amber-300 to-yellow-500"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, isAdmin, openLicenseModal, openCheckoutForProduct }) => (
        <BrandBookEngineStudio
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
          openCheckoutForProduct={openCheckoutForProduct}
        />
      )}
    </V10StudioShell>
  );
}
