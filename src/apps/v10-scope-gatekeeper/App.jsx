import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import { V10_CLEAN_CAMPAIGN_COUNT } from '../shared/V10AssetLibrary';
import ScopeGatekeeperStudio from './ScopeGatekeeperStudio';

const CLEAN_SCENES_COUNT = V10_CLEAN_CAMPAIGN_COUNT.toLocaleString();

const PRODUCTS = {
  pro: {
    paketId: 'v10-scope-gatekeeper-pro',
    productName: 'V10 · Scope Creep & Change-Order Gatekeeper — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 499,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      '4 B2B Industry Presets + Start Blank Change-Order, ledger reorder/duplicate/delete & auto-save',
      'Visual Revision Token Tracker, normal TAX/VAT (%) & editable Mobilization Deposit (%)',
      `Visual Scope Attachments (Screenshot / PDF Brief + Ctrl+V Paste + ${CLEAN_SCENES_COUNT} Clean V10 Scenes)`,
      'Draft Quote PDF + Authorized/Signed Addendum Vector PDF, Canvas e-Signature Pad & Email/Slack Summary',
    ],
  },
  whitelabel: {
    paketId: 'v10-scope-gatekeeper-whitelabel',
    productName: 'V10 · Scope Creep & Change-Order Gatekeeper — Agency White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1690,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite + Vector PDF Change-Order Gatekeeper source code',
      'Deploy under your own agency domain with unlimited white-label client change orders',
      'Embed your custom Agency Logo, Canvas e-Signature & Visual Scope Proof pages in every PDF',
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
      appSubtitle="4 B2B Presets · Revision Token Lock · TAX/VAT & Deposit % · Visual Proofs · Canvas e-Sign PDF"
      appPath="/apps/scope-gatekeeper"
      metaTitle="V10 · Scope Creep & Change-Order Gatekeeper | AI Tools Pro Smart"
      metaDescription={`Eliminate unpaid agency revisions with 4 B2B industry presets, Start Blank mode, Visual Revision Token Tracker, TAX/VAT % & Mobilization Deposit %, Visual Scope Attachments (Ctrl+V / PDF / ${CLEAN_SCENES_COUNT} clean scenes), Canvas e-Signature pad, Copy Email/Slack summary & Draft/Signed Change-Order Vector PDF ($499 Pro / $1,690 White-Label).`}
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
