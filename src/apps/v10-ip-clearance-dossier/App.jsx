import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import IpClearanceDossierStudio from './IpClearanceDossierStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-ip-clearance-dossier-pro',
    productName: 'V10 · IP, AI-Metadata & Brand-Safety Clearance Dossier — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 590,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      'Binary forensic inspector for residual EXIF, PNG tEXt/iTXt & AI prompt/workflow chunks',
      'Real Web Crypto SHA-256 cryptographic file fingerprint hashing & sRGB compliance check',
      '1-Click clean sRGB pixel sanitizer stripping 100% of residual metadata chunks',
      'Signed Commercial IP & Technical Clearance Dossier Vector PDF + Sanitized Master .ZIP',
    ],
  },
  whitelabel: {
    paketId: 'v10-ip-clearance-dossier-whitelabel',
    productName: 'V10 · IP, AI-Metadata & Brand-Safety Clearance Dossier — Agency White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1990,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite + Web Crypto SHA-256 Forensic IP Clearance source code',
      'Satisfy enterprise procurement & legal brand-safety audits on every delivery',
      'Rebrand under your agency domain with unlimited commercial IP transfer certificates',
      'Direct onboarding via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function IpClearanceDossierApp() {
  const entitlement = useV10AppEntitlement('ip-clearance-dossier', PACKAGE_IDS);

  return (
    <V10StudioShell
      appName="V10 · IP, AI-Metadata & Brand-Safety Clearance Dossier"
      appSubtitle="EXIF / tEXt / iTXt Forensic Scan · Web Crypto SHA-256 · sRGB Sanitizer · Signed IP PDF & ZIP"
      appPath="/apps/ip-clearance-dossier"
      metaTitle="V10 · IP, AI-Metadata & Brand-Safety Clearance Dossier | AI Tools Pro Smart"
      metaDescription="Audit campaign assets for residual EXIF, PNG tEXt/iTXt, and AI prompt/workflow chunks, compute cryptographic SHA-256 hashes via Web Crypto, sanitize to clean sRGB, and export Signed Commercial IP Clearance Dossier PDF + Sanitized Master .ZIP."
      ogImage="/og/og-ip-clearance-dossier.jpg"
      accentClass="from-emerald-400 to-amber-400"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, isAdmin, openLicenseModal }) => (
        <IpClearanceDossierStudio
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
        />
      )}
    </V10StudioShell>
  );
}
