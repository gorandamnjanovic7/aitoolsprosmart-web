import {
  BookOpen, Box, Briefcase, FileText, Film, Grid3X3, Layers,
  Megaphone, Printer, SlidersHorizontal, Target, Utensils, Vault, Wand2
} from 'lucide-react';

export const APPS_MENU_ITEMS = [
  {
    title: 'All V10 Browser Apps (Suite Hub)',
    subtitle: '13 zero-server B2B studios & white-label buyouts',
    path: '/apps',
    icon: Grid3X3,
    badge: '13 LIVE',
  },
  {
    title: 'V10 · 18-Format Ad Campaign Engine',
    subtitle: 'Meta, LinkedIn, Google, YouTube 4K, DOOH & 1-click ZIP',
    path: '/apps/ad-campaign-engine',
    icon: Megaphone,
    badge: 'NEW',
  },
  {
    title: 'V10 · Executive Brand Book Studio',
    subtitle: 'WCAG 2.1 matrix, HEX/CMYK/PMS, plaques & Vector PDF',
    path: '/apps/brand-book-studio',
    icon: BookOpen,
    badge: 'NEW',
  },
  {
    title: 'V10 · Before / After Proofing Studio',
    subtitle: 'Split curtain, 2x/4x loupe, diff heatmap & HTML embed',
    path: '/apps/before-after-studio',
    icon: SlidersHorizontal,
    badge: 'NEW',
  },
  {
    title: 'V10 · 300 DPI Pre-Press Preflight',
    subtitle: 'Effective DPI, CMYK TAC >300%, crop marks & Cert PDF',
    path: '/apps/prepress-preflight',
    icon: Printer,
    badge: 'NEW',
  },
  {
    title: 'V10 · B2B UI/UX & Conversion Teardown',
    subtitle: 'UX pins, 6-pillar scorecard, ROI simulator & Proposal PDF',
    path: '/apps/ux-audit-studio',
    icon: Target,
    badge: 'NEW',
  },
  {
    title: 'V10 · Billboard & Perspective Mockup Studio',
    subtitle: '4-corner homography, curved arch warp & sRGB 4K',
    path: '/apps/mockup-composer',
    icon: Layers,
  },
  {
    title: 'V10 · 60FPS Scroll-Website Builder',
    subtitle: 'Video-to-WebP extractor, Lerp preview & HTML/ZIP',
    path: '/apps/scroll-engine-studio',
    icon: Film,
  },
  {
    title: 'V10 · Studio Cleanroom & Aspect Converter',
    subtitle: 'Batch 16:9 / 21:9 / 9:16 / 1:1 & EXIF/AI strip',
    path: '/apps/asset-cleanroom',
    icon: Wand2,
  },
  {
    title: 'V10 · Michelin Culinary & Menu Studio',
    subtitle: 'Tasting menus, 6 languages, QR mobile & vector PDF',
    path: '/apps/culinary-studio',
    icon: Utensils,
  },
  {
    title: 'V10 · Executive Proposal, ROI & License Studio',
    subtitle: 'B2B quotes, ROI calculator, moodboard & license PDF',
    path: '/apps/agency-pitch-deck',
    icon: Briefcase,
  },
  {
    title: 'V10 · 3D Product Studio',
    subtitle: '15 models, 2D→3D Hero, 4K PBR & 60FPS',
    path: '/apps/product-3d-studio',
    icon: Box,
    badge: 'FLAGSHIP',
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
