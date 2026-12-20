import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import { V10_CLEAN_CAMPAIGN_COUNT, V10_TOTAL_VIDEOS } from '../shared/V10AssetLibrary';
import AssetCleanroomStudio from './AssetCleanroomStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-asset-cleanroom-pro',
    productName: 'V10 · Studio Cleanroom & Batch Aspect Converter — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 399,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      '4K UHD metadata-stripped sRGB image & WebM video cleanroom',
      'Exact 16:9, 21:9, 9:16, 4:5 & 1:1 batch conversion (Crop / Blur / Matte)',
      `${V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ clean commercial photos & ${V10_TOTAL_VIDEOS} HTML5 videos synced live`,
      'Zero EXIF, XMP, GPS, or AI generator tags — IP-safe audit manifest & ZIP',
    ],
  },
  whitelabel: {
    paketId: 'v10-asset-cleanroom-whitelabel',
    productName: 'V10 · Studio Cleanroom & Batch Aspect Converter — Agency White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1490,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React + Canvas sRGB + MediaRecorder WebM source code',
      'Host internally for your agency or creative ops team',
      'Unlimited seats, zero cloud upload costs (100% browser-side)',
      'Direct white-label support via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function AssetCleanroomApp() {
  const entitlement = useV10AppEntitlement('asset-cleanroom', PACKAGE_IDS);

  return (
    <V10StudioShell
      appName="V10 · Studio Cleanroom & Batch Aspect Converter"
      appSubtitle={`${V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ Photos · ${V10_TOTAL_VIDEOS} Videos · EXIF/AI Strip & WebM ZIP`}
      appPath="/apps/asset-cleanroom"
      metaTitle="V10 · Studio Cleanroom & Batch Aspect Converter | AI Tools Pro Smart"
      metaDescription={`Drag-and-drop batch image and video converter to exact 16:9, 21:9, 9:16, 4:5, or 1:1 with Smart Center Crop, Frosted Ambient Blur Fill, and Studio Matte Frame — backed by ${V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ clean visuals & ${V10_TOTAL_VIDEOS} HTML5 videos, stripping all EXIF/AI metadata cleanly.`}
      ogImage="/og/og-asset-cleanroom.jpg"
      accentClass="from-emerald-400 to-teal-400"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, openLicenseModal }) => (
        <AssetCleanroomStudio isProUnlocked={isProUnlocked} openLicenseModal={openLicenseModal} />
      )}
    </V10StudioShell>
  );
}
