import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import { V10_CLEAN_CAMPAIGN_COUNT } from '../shared/V10AssetLibrary';
import OnboardingValidatorStudio from './OnboardingValidatorStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-onboarding-validator-pro',
    productName: 'V10 · Smart Client Onboarding & Asset Validator — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 399,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      'Live browser intake validator: 300 DPI Print (≥2400px), 4K UHD (≥3840px) & Web HD (≥1200px) standards',
      `Batch drag & drop + Ctrl+V intake backed by ${V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ clean luxury scenes (zero blank mockups)`,
      'Per-file HEX / RGB / CMYK brand palette extraction with 1-click copy, color picker & CSS tokens',
      '4 B2B Kickoff Presets, Client Remediation Email/Slack Summary, Validated Intake .ZIP & Audit Cert Vector PDF',
    ],
  },
  whitelabel: {
    paketId: 'v10-onboarding-validator-whitelabel',
    productName: 'V10 · Smart Client Onboarding & Asset Validator — Agency White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1490,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite + Client-Side Binary Asset Validator source code',
      'White-Label Agency Name, Logo & Accent Color injected into Audit Cert PDFs & Intake .ZIP Packs',
      'Rebrand under your agency domain with unlimited client onboarding intakes & localStorage auto-save',
      'Direct onboarding via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function OnboardingValidatorApp() {
  const entitlement = useV10AppEntitlement('onboarding-validator', PACKAGE_IDS);

  return (
    <V10StudioShell
      appName="V10 · Smart Client Onboarding & Asset Validator"
      appSubtitle={`300 DPI / 4K / Web HD Gate · ${V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ Clean Scenes · Brand HEX/CMYK · Intake ZIP & Cert PDF`}
      appPath="/apps/onboarding-validator"
      metaTitle="V10 · Smart Client Onboarding & Asset Validator | AI Tools Pro Smart"
      metaDescription={`Validate client brand assets live in-browser across 300 DPI Print, 4K UHD Digital, and Web HD standards: batch & Ctrl+V uploads, ${V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ clean luxury scenes (zero blank mockups), alpha/EXIF audit, dominant HEX/RGB/CMYK palette tokens, 4 B2B kickoff presets, Client Remediation Summary & White-Label Intake .ZIP + Cert PDF ($399 Pro / $1,490 White-Label).`}
      ogImage="/og/og-onboarding-validator.webp"
      accentClass="from-emerald-400 to-cyan-400"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, isAdmin, openLicenseModal }) => (
        <OnboardingValidatorStudio
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
        />
      )}
    </V10StudioShell>
  );
}
