import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import IpProvenanceVaultStudio from './IpProvenanceVaultStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-ip-provenance-vault-pro',
    productName: 'V10 · Agency EXIF Scrubber, IPTC Copyright & Provenance Vault — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 590,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      '100% browser-local batch binary scanner & full-res scrubber for 1–50+ PNG/JPEG/WebP masters',
      'Losslessly strips PNG tEXt/iTXt/zTXt/eXIf AI prompt leaks & JPEG APP1/EXIF/GPS headers',
      'Optional clean Agency Copyright / IPTC License embedding + Web Crypto SHA-256 digests',
      'fflate Scrubbed Masters + Auto-Bundled Commercial License PDF .ZIP (with JSON/TXT manifests) + standalone SHA-256 Certificate PDF',
    ],
  },
  whitelabel: {
    paketId: 'v10-ip-provenance-vault-whitelabel',
    productName: 'V10 · Agency EXIF Scrubber, IPTC Copyright & Provenance Vault — White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1990,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite binary PNG/JPEG scrubber & Web Crypto SHA-256 provenance source code',
      'Guarantee NDA-grade zero-cloud hygiene before delivering AI or retouched campaigns to enterprise clients',
      'Unlimited white-label SHA-256 clearance certificates for client campaigns (non-exclusive; no raw source resale)',
      'Direct onboarding via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function IpProvenanceVaultApp() {
  const entitlement = useV10AppEntitlement('ip-provenance-vault', PACKAGE_IDS);

  return (
    <V10StudioShell
      appName="V10 · Agency EXIF Scrubber, IPTC Copyright & Provenance Vault"
      appSubtitle="Batch Binary AI-Prompt & EXIF Scrubber · Clean Copyright Embed · Web Crypto SHA-256 · ZIP & PDF"
      appPath="/apps/ip-provenance-vault"
      metaTitle="V10 · Agency EXIF Scrubber, IPTC Copyright & Provenance Vault | AI Tools Pro Smart"
      metaDescription="Scan and scrub 1-50+ PNG, JPEG & WebP masters locally in your browser: strip PNG tEXt/iTXt AI prompt leaks and JPEG EXIF/GPS data at full resolution, embed clean Agency Copyright metadata, compute Web Crypto SHA-256 digests, and export Scrubbed Masters .ZIP + SHA-256 Clearance Certificate PDF."
      ogImage="/og/og-ip-provenance-vault.jpg"
      accentClass="from-emerald-400 to-cyan-400"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, isAdmin, isSimulatingBuyer, openLicenseModal }) => (
        <IpProvenanceVaultStudio
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          isSimulatingBuyer={isSimulatingBuyer}
          openLicenseModal={openLicenseModal}
        />
      )}
    </V10StudioShell>
  );
}
