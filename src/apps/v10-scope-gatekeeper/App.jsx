import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import ScopeGatekeeperStudio from './ScopeGatekeeperStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-scope-gatekeeper-pro',
    productName: 'V10 · Scope Creep & Change-Order Gatekeeper — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 490,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      'Visual Revision Token Tracker with automatic Out-of-Scope Lock protection',
      'Itemized In-Scope vs. Billable Out-of-Scope hourly & flat-rate change calculator',
      'Rush Turnaround Multipliers (1.0x / 1.35x / 1.75x / 2.0x) & Multi-Currency (USD/EUR/GBP/CHF)',
      'White-Label Change-Order Addendum & Payment Authorization Vector PDF + .JSON save/load',
    ],
  },
  whitelabel: {
    paketId: 'v10-scope-gatekeeper-whitelabel',
    productName: 'V10 · Scope Creep & Change-Order Gatekeeper — Agency White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1890,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite + Vector PDF Change-Order Gatekeeper source code',
      'Deploy under your own agency domain with unlimited client change orders',
      'Stop unpaid revisions immediately with white-label payment authorization PDFs',
      'Direct onboarding via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function ScopeGatekeeperApp() {
  const entitlement = useV10AppEntitlement('scope-gatekeeper', PACKAGE_IDS);

  return (
    <V10StudioShell
      appName="V10 · Scope Creep & Change-Order Gatekeeper"
      appSubtitle="Revision Token Lock · Rush Multipliers · Multi-Currency · Change-Order Vector PDF"
      appPath="/apps/scope-gatekeeper"
      metaTitle="V10 · Scope Creep & Change-Order Gatekeeper | AI Tools Pro Smart"
      metaDescription="Eliminate unpaid agency revisions with a visual Revision Token Tracker, itemized In-Scope vs. Out-of-Scope change calculator, Rush Turnaround Multipliers, multi-currency totals, and formal Change-Order Addendum Vector PDF export."
      ogImage="/og/og-scope-gatekeeper.jpg"
      accentClass="from-amber-400 to-rose-500"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, isAdmin, openLicenseModal }) => (
        <ScopeGatekeeperStudio
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
        />
      )}
    </V10StudioShell>
  );
}
