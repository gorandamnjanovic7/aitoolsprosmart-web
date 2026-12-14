import { FileText, Vault } from 'lucide-react';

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
    badge: 'NEW',
  },
];
