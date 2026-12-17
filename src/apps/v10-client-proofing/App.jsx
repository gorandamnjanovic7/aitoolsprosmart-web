import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import ClientProofingRoomStudio from './ClientProofingRoomStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-client-proofing-room-pro',
    productName: 'V10 · Client Visual Proofing & Revision Sign-Off Room — Studio Pro License',
    shortTitle: 'Studio Pro License',
    price: 490,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      'Single Master, A/B Split Wipe & Side-by-Side proofing with 4× Pixel Magnifier Loupe',
      'Spatial (x%, y%) numbered Revision Pins with category, priority & Open/Resolved/Approved status',
      'Shareable Live Client Proof Room (?proof=V10-PRF-XXXX) + HTML5 Canvas Handwritten Approval Pad',
      'Production Sign-Off Certificate Vector PDF & 3840×2160 4K Annotated Revision Board PNG',
    ],
  },
  whitelabel: {
    paketId: 'v10-client-proofing-room-whitelabel',
    productName: 'V10 · Client Visual Proofing & Revision Sign-Off Room — White-Label + Source',
    shortTitle: 'Agency White-Label + Source',
    price: 1890,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite + Firestore shareable Client Proofing Room & e-Sign source code',
      'Replace $80/seat Frame.io / Ziflow subscriptions with your own branded agency approval portal',
      'Unlimited client rooms, formal V10-APPR-XXXX approval audit logs & Vector PDF certificates',
      'Direct onboarding via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function ClientProofingRoomApp() {
  const entitlement = useV10AppEntitlement('client-proofing-room', PACKAGE_IDS);
  const [searchParams] = useSearchParams();
  const proofIdFromUrl = (searchParams.get('proof') || '').trim();

  return (
    <V10StudioShell
      appName="V10 · Client Visual Proofing & Revision Sign-Off Room"
      appSubtitle="A/B Split Wipe · 4× Loupe · Spatial Pins · Live ?proof= Room & Handwritten Sign-Off PDF"
      appPath="/apps/client-proofing-room"
      metaTitle="V10 · Client Visual Proofing & Revision Sign-Off Room | AI Tools Pro Smart"
      metaDescription="Run white-label visual proofing with Single Master, A/B Split Wipe, Side-by-Side, 4x Pixel Magnifier Loupe, spatial numbered revision pins, shareable ?proof= rooms, HTML5 Canvas handwritten approval sign-off, Certificate PDF & 4K Revision Board."
      ogImage="/og/og-client-proofing-room.jpg"
      accentClass="from-rose-400 to-amber-400"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, isAdmin, openLicenseModal }) => (
        <ClientProofingRoomStudio
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
          proofIdFromUrl={proofIdFromUrl}
        />
      )}
    </V10StudioShell>
  );
}
