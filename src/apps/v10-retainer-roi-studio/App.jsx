import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import RetainerRoiReportStudio from './RetainerRoiReportStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-retainer-roi-studio-pro',
    productName: 'V10 · Executive Retainer ROI & CSV Report Studio — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 490,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      '100% private client-side CSV / JSON parser auto-mapping Meta, Google, LinkedIn & Shopify columns',
      'Live executive KPIs (Spend, Attributed Revenue, Blended ROAS, CPA/CPL, CTR, MoM Lift %)',
      'Top Performing Creative Winners strip + Next-Month Retainer Scaling Simulator',
      'White-Label Boardroom Monthly Retainer Vector PDF Report + .JSON project persistence',
    ],
  },
  whitelabel: {
    paketId: 'v10-retainer-roi-studio-whitelabel',
    productName: 'V10 · Executive Retainer ROI & CSV Report Studio — Agency White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1890,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite + Client-Side CSV Analytics & Boardroom PDF source code',
      'Prove ROI and defend $5K–$25K/mo retainers with zero third-party SaaS reporting bills',
      'Deploy under your agency domain with unlimited monthly client reports',
      'Direct onboarding via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function RetainerRoiReportApp() {
  const entitlement = useV10AppEntitlement('retainer-roi-studio', PACKAGE_IDS);

  return (
    <V10StudioShell
      appName="V10 · Executive Retainer ROI & CSV Report Studio"
      appSubtitle="Meta/Google/LinkedIn/Shopify CSV Parser · Blended ROAS · Scaling Simulator · Boardroom PDF"
      appPath="/apps/retainer-roi-studio"
      metaTitle="V10 · Executive Retainer ROI & CSV Report Studio | AI Tools Pro Smart"
      metaDescription="Turn raw Meta, Google, LinkedIn, and Shopify CSV exports into White-Label Boardroom Monthly Retainer Vector PDF reports in the browser with Blended ROAS, CPA/CPL, Top Creative Winners, and Next-Month Scaling Simulator."
      ogImage="/og/og-retainer-roi-studio.jpg"
      accentClass="from-amber-400 to-emerald-400"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, isAdmin, openLicenseModal }) => (
        <RetainerRoiReportStudio
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
        />
      )}
    </V10StudioShell>
  );
}
