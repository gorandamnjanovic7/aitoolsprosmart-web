import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import SowProfitArchitectStudio from './SowProfitArchitectStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-sow-profit-architect-pro',
    productName: 'V10 · Agency Profit Guard & SOW Contract Architect — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 590,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      'True Agency Margin Calculator (team roles, internal cost, overhead %, 40%–75% target margin)',
      'Live underpricing alert + Commercial Multipliers (Rush, Full IP Buyout, Source Files, Exclusivity)',
      '50% / 30% / 20% Milestone Payment Schedule + 5 toggleable protective legal clauses',
      'Multi-page Ready-to-Sign Statement of Work (SOW) & Master Agency Agreement Vector PDF',
    ],
  },
  whitelabel: {
    paketId: 'v10-sow-profit-architect-whitelabel',
    productName: 'V10 · Agency Profit Guard & SOW Contract Architect — Agency White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1990,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite + Multi-Page SOW Contract Vector PDF engine source code',
      'Protect 50%+ agency net profit margins on every high-ticket B2B contract',
      'Deploy under your agency domain with unlimited client SOW & MSA contracts',
      'Direct onboarding via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function SowProfitArchitectApp() {
  const entitlement = useV10AppEntitlement('sow-profit-architect', PACKAGE_IDS);

  return (
    <V10StudioShell
      appName="V10 · Agency Profit Guard & SOW Contract Architect"
      appSubtitle="40–75% Net Margin Guard · USD/EUR/CHF/GBP · B2B Presets · 100% Milestones · Zero-Leak SOW PDF"
      appPath="/apps/sow-profit-architect"
      metaTitle="V10 · Agency Profit Guard & SOW Contract Architect | AI Tools Pro Smart"
      metaDescription="Calculate true agency profit margins across roles and overhead, trigger live underpricing alerts, configure Rush/IP/Exclusivity multipliers and 50/30/20 milestones, toggle protective legal clauses, and export a Ready-to-Sign multi-page SOW Vector PDF."
      ogImage="/og/og-sow-profit-architect.jpg"
      accentClass="from-amber-300 to-emerald-400"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, isAdmin, openLicenseModal }) => (
        <SowProfitArchitectStudio
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
        />
      )}
    </V10StudioShell>
  );
}
