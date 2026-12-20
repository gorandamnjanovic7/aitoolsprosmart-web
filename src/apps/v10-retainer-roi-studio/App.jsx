import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import { V10_CLEAN_CAMPAIGN_COUNT } from '../shared/V10AssetLibrary';
import RetainerRoiReportStudio from './RetainerRoiReportStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-retainer-roi-studio-pro',
    productName: 'V10 · Executive Retainer ROI & CSV Report Studio — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 449,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      '100% private client-side CSV / JSON parser auto-mapping Meta, Google, LinkedIn & Shopify exports',
      'Multi-currency engine (USD $, EUR €, GBP £, CHF) across KPIs, charts, scaling simulator & Vector PDF',
      `4 B2B Retainer Presets + Start Blank Report + Top Creative Winners (Drag & Drop, Ctrl+V & ${V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ clean scenes)`,
      'localStorage Auto-Save, Save/Load .JSON, Copy Email/Slack Executive Summary & White-Label Boardroom PDF',
    ],
  },
  whitelabel: {
    paketId: 'v10-retainer-roi-studio-whitelabel',
    productName: 'V10 · Executive Retainer ROI & CSV Report Studio — Agency White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1590,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite + Client-Side CSV Analytics, Multi-Currency Simulator & Boardroom PDF source code',
      'Prove ROI and defend $5K–$25K/mo retainers with zero third-party SaaS reporting bills',
      'Deploy under your agency domain with unlimited monthly client reports & custom Agency Logo PDF headers',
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
      appSubtitle={`USD/EUR/GBP/CHF · 4 B2B Presets · CSV Parser · ${V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ Clean Scenes · Scaling Simulator · Boardroom PDF`}
      appPath="/apps/retainer-roi-studio"
      metaTitle="V10 · Executive Retainer ROI & CSV Report Studio | AI Tools Pro Smart"
      metaDescription={`Turn raw Meta, Google, LinkedIn, and Shopify CSV exports into White-Label Boardroom Monthly Retainer Vector PDF reports in USD, EUR, GBP, or CHF with 4 B2B Presets, Blended ROAS, editable Top Creative Winners (${V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ clean luxury scenes), Next-Month Scaling Simulator & localStorage Auto-Save ($449 Pro / $1,590 White-Label).`}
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
