import { Box, Briefcase, FileText, Film, Grid3X3, Layers, Utensils, Vault, Wand2 } from 'lucide-react';

export const APPS_MENU_ITEMS = [
  {
    title: 'All V10 Browser Apps (Suite Hub)',
    subtitle: '8 zero-server B2B studios & white-label buyouts',
    path: '/apps',
    icon: Grid3X3,
    badge: '8 LIVE',
  },
  {
    title: 'V10 · Billboard & Perspective Mockup Studio',
    subtitle: '4-corner homography, curved arch warp & sRGB 4K',
    path: '/apps/mockup-composer',
    icon: Layers,
    badge: 'NEW',
  },
  {
    title: 'V10 · 60FPS Scroll-Website Builder',
    subtitle: 'Video-to-WebP extractor, Lerp preview & HTML/ZIP',
    path: '/apps/scroll-engine-studio',
    icon: Film,
    badge: 'NEW',
  },
  {
    title: 'V10 · Studio Cleanroom & Aspect Converter',
    subtitle: 'Batch 16:9 / 21:9 / 9:16 / 1:1 & EXIF/AI strip',
    path: '/apps/asset-cleanroom',
    icon: Wand2,
    badge: 'NEW',
  },
  {
    title: 'V10 · Michelin Culinary & Menu Studio',
    subtitle: 'Tasting menus, 6 languages, QR mobile & vector PDF',
    path: '/apps/culinary-studio',
    icon: Utensils,
    badge: 'NEW',
  },
  {
    title: 'V10 · Executive Proposal, ROI & License Studio',
    subtitle: 'B2B quotes, ROI calculator, moodboard & license PDF',
    path: '/apps/agency-pitch-deck',
    icon: Briefcase,
    badge: 'NEW',
  },
  {
    title: 'V10 · 3D Product Studio',
    subtitle: '15 models, 2D→3D Hero, 4K PBR & 60FPS',
    path: '/apps/product-3d-studio',
    icon: Box,
  },
  {
    title: 'V10 Client Proofing Vault',
    subtitle: 'Client reviews & secure delivery',
    path: '/apps/client-vault',
    icon: Vault,
  },
  {
    title: 'PDF Translator',
    subtitle: '160+ Languages · Any-to-Any Neural AI',
    path: '/apps/pdf',
    icon: FileText,
    badge: '160+ AI',
  },
];
