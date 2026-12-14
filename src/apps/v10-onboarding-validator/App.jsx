import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import OnboardingValidatorStudio from './OnboardingValidatorStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-onboarding-validator-pro',
    productName: 'V10 · Smart Client Onboarding & Asset Validator — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 490,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      'Live browser intake validator: 300 DPI print readiness, alpha check, aspect ratio & EXIF scanner',
      'Automatic VERIFIED MASTER / WARNING / REJECTED grading with plain-English client fix instructions',
      'Automatic dominant brand HEX / RGB / CMYK color extractor from client assets',
      '1-Click Validated Production Intake .ZIP Pack + Intake Audit Certificate Vector PDF',
    ],
  },
  whitelabel: {
    paketId: 'v10-onboarding-validator-whitelabel',
    productName: 'V10 · Smart Client Onboarding & Asset Validator — Agency White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1890,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite + Client-Side Binary Asset Validator source code',
      'Eliminate low-res screenshots and unusable client logos before kickoff',
      'Rebrand under your agency domain with unlimited client onboarding portals',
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
      appSubtitle="300 DPI & Alpha Gate · EXIF Scan · Brand HEX/RGB/CMYK Extractor · Intake ZIP & Cert PDF"
      appPath="/apps/onboarding-validator"
      metaTitle="V10 · Smart Client Onboarding & Asset Validator | AI Tools Pro Smart"
      metaDescription="Validate client brand assets live in the browser: check 300 DPI print readiness, alpha transparency, aspect ratio, EXIF metadata, extract dominant HEX/RGB/CMYK palettes, and export Validated Intake .ZIP + Audit Certificate Vector PDF."
      ogImage="/og/og-onboarding-validator.jpg"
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
