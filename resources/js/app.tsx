import { createInertiaApp } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import StoreLayout from '@/layouts/StoreLayout';

const appName = import.meta.env.VITE_APP_NAME || 'Calosa Store';

void createInertiaApp({
  title: (title) => (title ? `${title} - ${appName}` : appName),
  layout: (name) => {
    switch (true) {
      case name === 'catalog':
      case name === 'product-detail':
      case name === 'compare':
        return StoreLayout;
      case name === 'welcome':
        return null;
      default:
        return StoreLayout;
    }
  },
  strictMode: true,
  withApp(app) {
    return (
      <TooltipProvider delayDuration={0}>
        {app}
        <Toaster />
      </TooltipProvider>
    );
  },
  progress: {
    color: '#1D4ED8',
  },
});

// Inisialisasi tema
initializeTheme();