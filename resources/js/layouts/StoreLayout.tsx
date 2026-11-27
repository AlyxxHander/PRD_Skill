import React, { ReactNode } from 'react';
import { CatalogProvider, useCatalog } from '@/context/CatalogContext';
import { Navbar } from '@/components/Navbar';
import { FloatingCompareBar } from '@/components/FloatingCompareBar';

interface StoreLayoutProps {
  children: ReactNode;
}

const ToastContainer: React.FC = () => {
  const { toast, dismissToast } = useCatalog();

  if (!toast) return null;

  const bgColors = {
    info: 'bg-blue-900/95 border-blue-500 text-white',
    warning: 'bg-amber-900/95 border-amber-500 text-amber-50',
    success: 'bg-emerald-900/95 border-emerald-500 text-white',
  };

  return (
    <div className="fixed top-20 right-5 z-50 max-w-md transition-all duration-300 ease-out">
      <div
        className={`flex items-start gap-3 p-4 rounded-xl shadow-2xl border backdrop-blur-sm ${bgColors[toast.type]}`}
        role="alert"
      >
        <div className="flex-1 text-sm font-medium leading-relaxed">
          {toast.text}
        </div>
        <button
          onClick={dismissToast}
          className="text-white/70 hover:text-white transition-colors p-1 -mr-1"
          aria-label="Tutup notifikasi"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};

const StoreLayoutContent: React.FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased selection:bg-blue-600 selection:text-white pb-20 sm:pb-24">
      {/* Toast Notification Container */}
      <ToastContainer />

      {/* Global Sticky Header Navbar */}
      <Navbar />

      {/* Main Content Slot (Children dari Tiap Page) */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>

      {/* Persistent Floating Compare Bar (Muncul otomatis saat compareIds >= 1) */}
      <FloatingCompareBar />

      {/* Footer Toko */}
      <footer className="w-full border-t border-slate-200 bg-white py-6 mt-auto">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <p>© 2026 Calosa Laptop & Gadget Store. Katalog & Pengalaman Perbandingan Produk.</p>
          <p>Malang Pusat • Malang Suhat • Surabaya Hi-Tech Mall</p>
        </div>
      </footer>
    </div>
  );
};

export const StoreLayout: React.FC<StoreLayoutProps> = ({ children }) => {
  return (
    <CatalogProvider>
      <StoreLayoutContent>{children}</StoreLayoutContent>
    </CatalogProvider>
  );
};

export default StoreLayout;