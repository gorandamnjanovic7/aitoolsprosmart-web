import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import UxAuditTeardownStudio from './UxAuditTeardownStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-ux-audit-studio-pro',
    productName: 'V10 · B2B UI/UX & Conversion Teardown Studio — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 490,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      'Interactive UX teardown pin canvas (Critical Friction, High Impact, Quick Win)',
      '6-Pillar weighted B2B Conversion Scorecard with automatic A+ to D grading',
      'Live Conversion Lift, Monthly Revenue Uplift & Payback ROI Simulator',
      'Multi-page Executive UX Audit & Redesign Proposal Vector PDF + .JSON save/load',
    ],
  },
  whitelabel: {
    paketId: 'v10-ux-audit-studio-whitelabel',
    productName: 'V10 · B2B UI/UX & Conversion Teardown Studio — Agency White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1890,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite + Vector Proposal PDF UX Teardown source code',
      'Close $10K–$50K redesign retainers with branded interactive audit teardowns',
      'Deploy under your own agency domain with unlimited client audits',
      'Direct onboarding via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function UxAuditTeardownApp() {
  const entitlement = useV10AppEntitlement('ux-audit-studio', PACKAGE_IDS);

  return (
    <V10StudioShell
      appName="V10 · B2B UI/UX & Conversion Teardown Studio"
      appSubtitle="UX Friction Pins · 6-Pillar Conversion Scorecard · Revenue ROI & Proposal PDF"
      appPath="/apps/ux-audit-studio"
      metaTitle="V10 · B2B UI/UX & Conversion Teardown Studio | AI Tools Pro Smart"
      metaDescription="Audit websites and luxury apps with numbered UX friction pins, a 6-pillar weighted B2B conversion scorecard, live monthly revenue ROI simulator, and multi-page Executive UX Audit & Redesign Proposal Vector PDF."
      ogImage="/og/og-ux-audit-studio.jpg"
      accentClass="from-emerald-400 to-amber-400"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, openLicenseModal }) => (
        <UxAuditTeardownStudio isProUnlocked={isProUnlocked} openLicenseModal={openLicenseModal} />
      )}
    </V10StudioShell>
  );
}
