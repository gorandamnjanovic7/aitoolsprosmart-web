import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import AdPreflightHeatmapStudio from './AdPreflightHeatmapStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-ad-preflight-lab-pro',
    productName: 'V10 · Ad Pre-Flight & Eye-Tracking Heatmap Lab — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 490,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      'Unwatermarked 3840×2160 4K Pre-Flight Diagnostic Boards & White-Label Audit PDFs',
      'Web Worker 3-second eye-tracking saliency scanner (#1–#4 saccade peaks, Focus Score & ROI boxes)',
      '6-Channel Live UI Safe-Zone & Dead-Zone Collision Simulator + 1-Click 6-Channel Campaign ZIP',
      '300/150 DPI Print Telemetry + Top 6 HEX/RGB/CMYK & >300% TAC Ink Inspector',
    ],
  },
  whitelabel: {
    paketId: 'v10-ad-preflight-lab-whitelabel',
    productName: 'V10 · Ad Pre-Flight & Eye-Tracking Heatmap Lab — Agency White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1890,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React + Web Worker Perceptual Saliency + Vector PDF & fflate ZIP source code',
      'Deploy under your own agency domain with custom brand header & client audit exports',
      'Unlimited client ad creative scans & client campaign delivery (non-exclusive; no raw source resale)',
      'Direct B2B onboarding via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function AdPreflightLabApp() {
  const entitlement = useV10AppEntitlement('ad-preflight-lab', PACKAGE_IDS);

  return (
    <V10StudioShell
      appId="ad-preflight-lab"
      appName="V10 · Ad Pre-Flight & Eye-Tracking Heatmap Lab"
      appSubtitle="3s Saliency Scanner · #1→#4 Fixation Path · 6-Channel UI Safe-Zones · 4K Board / PDF / ZIP"
      appPath="/apps/ad-preflight-lab"
      metaTitle="V10 · Ad Pre-Flight & Eye-Tracking Heatmap Lab | AI Tools Pro Smart"
      metaDescription="Predictive 3-second visual attention & eye-tracking heatmap lab with Web Worker perceptual saliency, interactive ROI attention boxes, 6-channel live UI dead-zone collision simulator, 300 DPI print specs, CMYK TAC ink audit, 4K PNG Diagnostic Board, Executive PDF & 6-Channel ZIP."
      ogImage="/og/og-ad-preflight-lab.jpg"
      accentClass="from-amber-400 to-cyan-400"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, isAdmin, isSimulatingBuyer, openLicenseModal }) => (
        <AdPreflightHeatmapStudio
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          isSimulatingBuyer={isSimulatingBuyer}
          openLicenseModal={openLicenseModal}
        />
      )}
    </V10StudioShell>
  );
}
