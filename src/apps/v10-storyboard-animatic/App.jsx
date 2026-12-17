import React from 'react';
import { V10StudioShell } from '../shared/V10StudioShell';
import { useV10AppEntitlement } from '../shared/useV10AppEntitlement';
import StoryboardAnimaticStudio from './StoryboardAnimaticStudio';

const PRODUCTS = {
  pro: {
    paketId: 'v10-storyboard-animatic-pro',
    productName: "V10 · Director's Storyboard, Animatic & Motion-Prompt Studio — Studio Pro License",
    shortTitle: 'Studio Pro License',
    price: 590,
    licenseTier: 'standard',
    zipLink: '',
    features: [
      '6–12 shot commercial & AI video workbench with camera motion, lens & 15s/30s/60s runtime checks',
      '60FPS HTML5 Canvas Live Animatic Player with interpolated camera moves, SMPTE timecode & VO subtitles',
      'Auto-compiled Runway Gen-4, Google Veo, Kling 4.0 & Luma motion prompts with zero-text guardrails',
      "Director's Treatment Vector PDF, 3840×2160 4K Contact Sheet PNG & fflate Production .ZIP",
    ],
  },
  whitelabel: {
    paketId: 'v10-storyboard-animatic-whitelabel',
    productName: "V10 · Director's Storyboard, Animatic & Motion-Prompt Studio — White-Label + Source",
    shortTitle: 'Agency White-Label + Source',
    price: 1990,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite + 60FPS Canvas Animatic & multi-model prompt engine source code',
      'Pitch high-ticket commercials & AI video campaigns under your own production studio brand',
      'Zero cloud rendering fees, unlimited commercial pitches & re-importable .JSON archives',
      'Direct onboarding via info@aitoolsprosmart.com',
    ],
  },
};

const PACKAGE_IDS = Object.values(PRODUCTS).map((p) => p.paketId);

export default function StoryboardAnimaticApp() {
  const entitlement = useV10AppEntitlement('storyboard-animatic-studio', PACKAGE_IDS);

  return (
    <V10StudioShell
      appName="V10 · Director's Storyboard, Animatic & Motion-Prompt Studio"
      appSubtitle="6–12 Shots · 60FPS Live Animatic · Runway / Veo / Kling / Luma Prompts · PDF, 4K Sheet & ZIP"
      appPath="/apps/storyboard-animatic-studio"
      metaTitle="V10 · Director's Storyboard, Animatic & Motion-Prompt Studio | AI Tools Pro Smart"
      metaDescription="Build 6-to-12-shot luxury commercial treatments with a 60FPS HTML5 Canvas Live Animatic Player, SMPTE timecode, auto-compiled Runway Gen-4, Google Veo, Kling 4.0 & Luma prompts, Director Treatment PDF, 4K Contact Sheet PNG & fflate Production ZIP."
      ogImage="/og/og-storyboard-animatic-studio.jpg"
      accentClass="from-sky-400 to-amber-400"
      products={PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, isAdmin, openLicenseModal }) => (
        <StoryboardAnimaticStudio
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
        />
      )}
    </V10StudioShell>
  );
}
