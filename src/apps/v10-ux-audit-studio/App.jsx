import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import { V10_CLEAN_CAMPAIGN_COUNT } from '../shared/V10AssetLibrary';
import UxAuditTeardownStudio from './UxAuditTeardownStudio';

const CLEAN_COUNT_LABEL = V10_CLEAN_CAMPAIGN_COUNT.toLocaleString();

const PRODUCTS = {
  pro: {
    paketId: 'v10-ux-audit-studio-pro',
    productName: 'V10 · B2B UI/UX & Conversion Teardown Studio — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 499,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      `Multi-screen upload, Ctrl+V clipboard paste & ${CLEAN_COUNT_LABEL}+ clean luxury hero visuals (zero blank device mockups)`,
      'Draggable numbered UX pins (#1 Critical Blocker, #2 High-Impact Leak, #3 Quick Win) linked to editable cards',
      '6-Pillar weighted B2B Conversion Scorecard + Multi-Currency ($, €, £, CHF) Revenue ROI Simulator',
      '3-Page White-Label Executive UX Audit & Redesign Proposal Vector PDF (with Agency Logo) + .JSON save/load',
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
      'Complete React/Vite + White-Label Vector Proposal PDF UX Teardown source code',
      `Full ${CLEAN_COUNT_LABEL}+ clean luxury hero & portal vault + 6 luxury vertical presets (zero empty device frames)`,
      'Close $10K–$50K redesign retainers with branded interactive audit teardowns & Agency Logo PDFs',
      'Deploy under your own agency domain with unlimited client audits · info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function UxAuditTeardownApp() {
  const entitlement = useV10AppEntitlement('ux-audit-studio', PACKAGE_IDS);

  return (
    <V10StudioShell
      appName="V10 · B2B UI/UX & Conversion Teardown Studio"
      appSubtitle={`Draggable UX Pins · ${CLEAN_COUNT_LABEL}+ Clean Luxury Visuals · Multi-Currency ROI & White-Label Proposal PDF`}
      appPath="/apps/ux-audit-studio"
      metaTitle="V10 · B2B UI/UX & Conversion Teardown Studio | AI Tools Pro Smart"
      metaDescription={`Audit client websites and luxury portals with drag-and-drop & Ctrl+V screenshot uploads, ${CLEAN_COUNT_LABEL}+ clean luxury hero visuals (zero blank device mockups), draggable numbered UX friction pins, a 6-pillar weighted B2B scorecard, multi-currency ($, €, £, CHF) ROI simulator, and White-Label Proposal Vector PDF ($499 Pro / $1,890 White-Label).`}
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
