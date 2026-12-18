// Configure the standalone studio or pass host overrides to V10Product3DStudio.
export const agencyConfig = {
  brandName: 'V10',
  accentColor: '#e4bd7a',
  whiteLabelMode: false,
  supportEmail: 'info@aitoolsprosmart.com',
}

export const tiers = [
  {
    paketId: 'v10-3d-studio-pro', name: 'Single Studio Pro License', price: 790, currency: 'USD',
    features: ['Unlimited, clean 4K PNG renders and cutouts', '1080p 360° turntable video', 'Binary .GLB model exports', '3 client storefront embeds with HTML and React code'],
  },
  {
    paketId: 'v10-3d-studio-whitelabel', name: 'Non-Exclusive Agency White-Label & Source License', price: 2490, currency: 'USD',
    features: [
      'All Studio Pro rendering and modeling tools',
      'Complete React and Three.js source — rebrand & self-host for agency/client campaigns',
      'One-file rebranding via agencyConfig.js + unlimited client configurator exports',
      'Non-exclusive license: creator retains full IP & continues selling on aitoolsprosmart.com (raw source resale prohibited)',
    ],
  },
]
export default agencyConfig
