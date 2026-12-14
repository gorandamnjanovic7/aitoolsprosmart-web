import { Box, FileText, Vault } from 'lucide-react';

export const APPS_MENU_ITEMS = [
  {
    title: 'PDF Translator',
    subtitle: 'Enterprise AI Prevodi',
    path: '/apps/pdf',
    icon: FileText,
  },
  {
    title: 'V10 Client Proofing Vault',
    subtitle: 'Client reviews & secure delivery',
    path: '/apps/client-vault',
    icon: Vault,
  },
  {
    title: 'V10 · 3D Product Studio',
    subtitle: '4K PBR renders, 360° 60FPS video & GLB',
    path: '/apps/product-3d-studio',
    icon: Box,
    badge: 'NEW',
  },
];
